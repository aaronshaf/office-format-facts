#!/usr/bin/env bash
# Run Alloy checks; download parser jar locally if needed.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
JAR="$ROOT/tools/.cache/org.alloytools.alloy.dist-6.2.0.jar"
ALLOY_VERSION="6.2.0"
mkdir -p "$ROOT/tools/.cache"
if [[ ! -f "$JAR" ]]; then
  URL="https://repo1.maven.org/maven2/org/alloytools/org.alloytools.alloy.dist/${ALLOY_VERSION}/org.alloytools.alloy.dist-${ALLOY_VERSION}.jar"
  echo "downloading Alloy $ALLOY_VERSION from Maven Central"
  curl -fsSL "$URL" -o "$JAR"
fi
FAIL=0
shopt -s nullglob
FILES=("$@")
if [[ ${#FILES[@]} -eq 0 ]]; then
  FILES=("$ROOT"/formal/alloy/*.als)
fi
cd "$ROOT/formal/alloy"
for als in "${FILES[@]}"; do
  base="$(basename "$als" .als)"
  echo "==> $base"
  if ! java -jar "$JAR" exec -f -t json "$base.als"; then
    echo "FAIL $base (Alloy exec)"
    FAIL=1
    continue
  fi
  receipt="$ROOT/formal/alloy/${base}/receipt.json"
  if [[ ! -f "$receipt" ]]; then
    echo "FAIL $base (missing receipt.json)" >&2
    FAIL=1
    continue
  fi
  if ! python3 - "$receipt" <<'PY'
import json, sys
path = sys.argv[1]
receipt = json.load(open(path, encoding="utf-8"))
cmds = receipt.get("commands") or {}
if not cmds:
    print("no commands in receipt", file=sys.stderr)
    sys.exit(1)
ok = True
for name, info in cmds.items():
    kind = info.get("type", "")
    sol = info.get("solution") or []
    has_sol = len(sol) > 0 and any(
        inst.get("instances") for inst in sol if isinstance(inst, dict)
    )
    if kind == "run":
        if not has_sol:
            print(f"FAIL run {name}: expected SAT", file=sys.stderr)
            ok = False
        else:
            print(f"OK  run {name} SAT")
    elif kind == "check":
        if has_sol:
            print(f"FAIL check {name}: expected UNSAT (no counterexample)", file=sys.stderr)
            ok = False
        else:
            print(f"OK  check {name} UNSAT")
    else:
        print(f"skip {kind} {name}")
sys.exit(0 if ok else 1)
PY
  then
    FAIL=1
  fi
done
exit "$FAIL"