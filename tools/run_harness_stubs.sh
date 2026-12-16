#!/usr/bin/env bash
# Optional: Rust + TypeScript + Python harness against reference semantics.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
FAIL=0

if command -v cargo >/dev/null 2>&1; then
  echo "→ harness/rust (reference evaluator)"
  ( cd "$ROOT/harness/rust" && cargo test -q && cargo run -q ) || FAIL=1
else
  echo "SKIP harness/rust (cargo not found)"
fi

if command -v node >/dev/null 2>&1 && [[ -f "$ROOT/harness/typescript/package.json" ]]; then
  echo "→ harness/typescript (reference evaluator)"
  if [[ ! -d "$ROOT/harness/typescript/node_modules" ]]; then
    ( cd "$ROOT/harness/typescript" && npm install --silent 2>/dev/null ) || true
  fi
  if ( cd "$ROOT/harness/typescript" && npm run build && node --test dist/run.test.js && npm run check ); then
    :
  else
    FAIL=1
  fi
else
  echo "SKIP harness/typescript (node not found)"
fi

if command -v python3 >/dev/null 2>&1 && [[ -f "$ROOT/harness/python/run.py" ]]; then
  echo "→ harness/python (reference evaluator)"
  ( cd "$ROOT" && python3 harness/python/run.py && python3 -m unittest discover -s harness/python ) || FAIL=1
else
  echo "SKIP harness/python (python3 not found)"
fi

exit "$FAIL"