#!/usr/bin/env bash
# Fast checks keyed off staged files (used by .githooks/pre-commit).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
export PATH="${HOME}/.local/bin:${HOME}/.elan/bin:${PATH}"

STAGED="$(git diff --cached --name-only --diff-filter=ACMR || true)"
[[ -z "$STAGED" ]] && exit 0

match() { echo "$STAGED" | grep -qE "$1" || false; }

echo "[pre-commit] office-format-facts"

# --- facts JSON ---
if match '^facts/.*\.json$'; then
  echo "→ validating staged facts JSON"
  mapfile -t FACT_FILES < <(echo "$STAGED" | grep -E '^facts/.*\.json$' | grep -v 'facts\.schema\.json$' || true)
  if [[ ${#FACT_FILES[@]} -gt 0 ]]; then
    python3 tools/validate_facts.py "${FACT_FILES[@]}"
  fi
  if match '^facts/facts\.schema\.json$'; then
    python3 tools/validate_facts.py
  fi
fi

# --- similarity on staged prose sources ---
if match '^(pages/|facts/|mappings/).*'; then
  mapfile -t SIM_PATHS < <(
    echo "$STAGED" | grep -E '^(pages/.*\.md|facts/.*\.json|mappings/.*\.json)$' \
      | grep -v '_generated_inventory\.md$' | grep -v 'facts\.schema\.json$' | grep -v 'mappings\.schema\.json$' || true
  )
  if [[ ${#SIM_PATHS[@]} -gt 0 ]]; then
    if [[ ! -d spec-cache/gate-text ]] || [[ -z "$(ls -A spec-cache/gate-text 2>/dev/null)" ]]; then
      echo "WARNING: spec-cache/ not ready — skipping similarity gate for staged paths." >&2
      echo "         Run: make fetch-specs   then re-commit to verify prose." >&2
    else
      echo "→ similarity gate (staged paths only)"
      sim_rc=0
      python3 tools/similarity_gate.py --only "${SIM_PATHS[@]}" || sim_rc=$?
      if [[ $sim_rc -eq 2 ]]; then
        # exit 2 = corpus missing/incomplete (not a similarity failure)
        echo "WARNING: spec-cache/ incomplete — similarity gate skipped. Run: make fetch-specs" >&2
      elif [[ $sim_rc -ne 0 ]]; then
        exit "$sim_rc"
      fi
    fi
  fi
fi

# --- generated freshness ---
if match '^(facts/|tools/facts_to_lean\.py|tools/facts_to_pages\.py|formal/lean/ExportConformance\.lean)'; then
  echo "→ checking generated artifacts are fresh"
  make -s generate
  STALE_PATHS=(
    pages/_generated_inventory.md
    formal/lean/OfficeFormatFacts/FactsGenerated.lean
    conformance/units.json
    conformance/opc.json
    conformance/style-resolution.json
    conformance/tables.json
    conformance/fields.json
    conformance/numbering.json
    conformance/page-layout.json
    conformance/paragraph-layout.json
    conformance/links-notes.json
    conformance/drawings.json
  )
  if git ls-files --error-unmatch observations/word-pending.md >/dev/null 2>&1; then
    STALE_PATHS+=(observations/word-pending.md)
  fi
  if ! git diff --quiet -- "${STALE_PATHS[@]}"; then
    echo "FAIL: generated files are stale. Run: make generate && git add ${STALE_PATHS[*]}" >&2
    git diff --stat -- "${STALE_PATHS[@]}" >&2 || true
    exit 1
  fi
fi

# --- Lean ---
if match '^(formal/lean/|conformance/|facts/|tools/facts_to_)'; then
  echo "→ Lean build"
  ( cd formal/lean && lake build )
fi

# --- Alloy ---
if match '^formal/alloy/.*\.als$'; then
  echo "→ Alloy (staged models)"
  mapfile -t ALS < <(echo "$STAGED" | grep -E '^formal/alloy/.*\.als$' || true)
  for f in "${ALS[@]}"; do
    bash tools/run_alloy.sh "$ROOT/$f"
  done
fi

echo "[pre-commit] OK"
exit 0