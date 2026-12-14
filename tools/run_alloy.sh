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
  if ! node -e '
const fs = require("node:fs");
const receipt = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
const cmds = receipt.commands || {};
if (Object.keys(cmds).length === 0) {
  console.error("no commands in receipt");
  process.exit(1);
}
let ok = true;
for (const [name, info] of Object.entries(cmds)) {
  const kind = info.type || "";
  const sol = info.solution || [];
  const hasSol = sol.length > 0 && sol.some((inst) => inst && typeof inst === "object" && Boolean(inst.instances));
  if (kind === "run") {
    if (!hasSol) {
      console.error(`FAIL run ${name}: expected SAT`);
      ok = false;
    } else {
      console.log(`OK  run ${name} SAT`);
    }
  } else if (kind === "check") {
    if (hasSol) {
      console.error(`FAIL check ${name}: expected UNSAT (no counterexample)`);
      ok = false;
    } else {
      console.log(`OK  check ${name} UNSAT`);
    }
  } else {
    console.log(`skip ${kind} ${name}`);
  }
}
process.exit(ok ? 0 : 1);
' "$receipt"
  then
    FAIL=1
  fi
done
exit "$FAIL"