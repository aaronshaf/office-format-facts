#!/usr/bin/env bash
# Fast checks keyed off changed files (used by .githooks/pre-commit and `make check-fast`).
# Never runs LibreOffice differentials, corpus rebuilds, full Alloy, or full `lake build`.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
export PATH="${HOME}/.local/bin:${HOME}/.elan/bin:${PATH}"

WORKING_TREE=0
for arg in "$@"; do
  case "$arg" in
    --working-tree) WORKING_TREE=1 ;;
  esac
done

if [[ "$WORKING_TREE" -eq 1 ]]; then
  CHANGED="$(git diff --name-only HEAD --diff-filter=ACMR || true)"
else
  CHANGED="$(git diff --cached --name-only --diff-filter=ACMR || true)"
fi
[[ -z "$CHANGED" ]] && exit 0

match() { echo "$CHANGED" | grep -qE "$1" || false; }

echo "[pre-commit] office-format-facts"
ran=0

if match '^tools/src/.*\.ts$'; then
  make -s tools-build
  echo "→ tools unit tests"
  node --test tools/dist/tools.test.js
  ran=1
elif match '^(facts/|mappings/|pages/)'; then
  if [[ ! -f tools/dist/validate-facts.js ]] || [[ ! -f tools/dist/similarity-gate.js ]]; then
    make -s tools-build
  fi
fi

if match '^(facts/|mappings/|pages/)'; then
  if match '^(facts/facts\.schema\.json|mappings/mappings\.schema\.json)$'; then
    echo "→ validating all JSON (schema changed)"
    node tools/dist/validate-facts.js
    ran=1
  else
    mapfile -t VAL_FILES < <(
      echo "$CHANGED" | grep -E '^(facts/.*\.json|mappings/.*\.json|pages/.*\.md)$' \
        | grep -v '_generated_inventory\.md$' \
        | grep -v 'facts\.schema\.json$' \
        | grep -v 'mappings\.schema\.json$' || true
    )
    if [[ ${#VAL_FILES[@]} -gt 0 ]]; then
      echo "→ validating changed facts/mappings/pages"
      node tools/dist/validate-facts.js "${VAL_FILES[@]}"
      ran=1
    fi
  fi

  mapfile -t SIM_PATHS < <(
    echo "$CHANGED" | grep -E '^(pages/.*\.md|facts/.*\.json|mappings/.*\.json)$' \
      | grep -v '_generated_inventory\.md$' \
      | grep -v 'facts\.schema\.json$' \
      | grep -v 'mappings\.schema\.json$' || true
  )
  if [[ ${#SIM_PATHS[@]} -gt 0 ]]; then
    if [[ ! -d spec-cache/gate-text ]] || [[ -z "$(ls -A spec-cache/gate-text 2>/dev/null)" ]]; then
      echo "WARNING: spec-cache/ not ready — skipping similarity gate for changed paths." >&2
      echo "         Run: make fetch-specs   then re-commit to verify prose." >&2
    else
      echo "→ similarity gate (changed paths only)"
      sim_rc=0
      node tools/dist/similarity-gate.js --files "${SIM_PATHS[@]}" || sim_rc=$?
      if [[ $sim_rc -eq 2 ]]; then
        echo "WARNING: spec-cache/ incomplete — similarity gate skipped. Run: make fetch-specs" >&2
      elif [[ $sim_rc -ne 0 ]]; then
        exit "$sim_rc"
      fi
      ran=1
    fi
  fi
fi

if match '^harness/typescript/'; then
  echo "→ TypeScript harness"
  npm --prefix harness/typescript run build
  npm --prefix harness/typescript run check
  ran=1
fi

if match '^harness/rust/'; then
  echo "→ Rust harness (cargo check)"
  cargo check --manifest-path harness/rust/Cargo.toml
  ran=1
fi

if match '^harness/python/'; then
  echo "→ Python harness"
  python3 harness/python/run.py
  ran=1
fi

if match '^formal/lean/'; then
  echo "NOTE: Lean lake build is deferred to post-merge / CI (make lean)."
  ran=1
fi

if match '^formal/alloy/'; then
  echo "NOTE: Alloy solver is deferred to post-merge / via make alloy."
  ran=1
fi

if [[ "$ran" -eq 0 ]]; then
  echo "[pre-commit] no fast-check triggers for changed paths"
fi

echo "[pre-commit] OK"
exit 0
