#!/usr/bin/env bash
# Deterministic cross-language fuzzing (post-merge CI; deliberately not in pre-commit or PR checks).
#
#   1. TypeScript property fuzz      (harness/typescript/src/fuzz.ts)
#   2. Rust property fuzz            (harness/rust/src/lib.rs: fuzz_algebraic_invariants)
#   3. TypeScript emits FUZZ_DIFF_CASES randomized JSONL cases; Python and Rust
#      check the identical cases against their reference oracles.
#
# Env: FUZZ_ITERS (iterations per property, default 10000), FUZZ_DIFF_CASES (default 2000),
#      FUZZ_SEED (applies to the TypeScript generators).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ITERS="${FUZZ_ITERS:-10000}"
DIFF_CASES="${FUZZ_DIFF_CASES:-2000}"

for tool in node npm python3 cargo; do
  if ! command -v "$tool" >/dev/null 2>&1; then
    echo "run-fuzz: required tool not found: $tool" >&2
    exit 1
  fi
done

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
JSONL="$WORK/differential.jsonl"

echo "→ TypeScript property fuzz (FUZZ_ITERS=$ITERS)"
FUZZ_ITERS="$ITERS" npm --prefix "$ROOT/harness/typescript" run fuzz

echo "→ Generating $DIFF_CASES differential cases (TypeScript oracle)"
node "$ROOT/harness/typescript/dist/fuzz.js" --emit-differential "$DIFF_CASES" > "$JSONL"
GOT="$(wc -l < "$JSONL")"
if [[ "$GOT" -ne "$DIFF_CASES" ]]; then
  echo "run-fuzz: expected $DIFF_CASES differential cases, emitted $GOT" >&2
  exit 1
fi

echo "→ Python reference oracle on the same $DIFF_CASES cases"
python3 "$ROOT/harness/python/run.py" --check-jsonl "$JSONL"

echo "→ Rust property fuzz and reference oracle on the same cases"
FUZZ_ITERS="$ITERS" FUZZ_JSONL="$JSONL" cargo test --manifest-path "$ROOT/harness/rust/Cargo.toml" \
  -- --ignored fuzz_algebraic_invariants --nocapture

echo "run-fuzz: all properties and TypeScript/Python/Rust differential checks passed"
