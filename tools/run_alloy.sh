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
  base="$(basename "$als")"
  echo "==> $base"
  if java -jar "$JAR" exec -f -q -t none -c 'run*' "$base" 2>/dev/null; then
    echo "OK  $base"
  else
    echo "FAIL $base"
    FAIL=1
  fi
done
exit "$FAIL"