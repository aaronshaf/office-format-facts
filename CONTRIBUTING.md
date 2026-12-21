# Contributing (clean room)

We never commit copyrighted spec prose, schema files (`.xsd`/`.rng`), or copied examples from standards.

## Two roles (never mixed in one session)

| Role | May read | Must produce |
|---|---|---|
| **Reader** | Official specs, Microsoft implementation notes, permissive OSS (for IDs only) | `facts/*.json` |
| **Writer** | Facts JSON, `corpus/`, `observations/`, mappings | `pages/*.md` |

Writers must **not** have spec text in context (human or model). Readers must **not** paste spec sentences into facts—only names, numbers, enums, and behaviors in fresh wording.

## Fact format

Each fact in `facts/` includes:

- `provenance[]` with `spec`, optional `edition`, and `ref` (section/element id — never quoted text)
- `confidence`: `spec-stated`, `observed-in-LibreOffice`, `observed-in-Word`, or `inferred`

Validate with `make validate-json`.

## Regenerating derived files

```bash
make generate
```

This refreshes:

- `formal/lean/OfficeFormatFacts/FactsGenerated.lean`
- `pages/_generated_inventory.md`
- `conformance/*.json` (from the Lean reference model)

Commit regenerated files together with fact changes. `make check-all` fails if they are stale.

## Similarity gate

After `make fetch-specs`, `make similarity` compares `pages/`, `facts/`, and `mappings/` prose against text extracted from the normative sources (HTML and PDF) into `spec-cache/gate-text/`. Identifier-only JSON metadata (`id`, `kind`, `confidence`, `provenance`, …) is skipped; every prose, `value`, `note`, `viewer_relevance`, `rule`, and `loss_detail` string is checked. The gate refuses to run if any declared source is missing from the corpus:

- ≤ **2%** 8-word shingle overlap (allow-listed technical tokens exempt)
- No shared run of **13+** words

Flagged pages need a human writer review even if metrics pass.

## Local verification

```bash
npm --prefix harness/typescript install
make check-fast   # selective pre-commit / PR-style checks
make check-all    # full suite (Lean, Alloy, differentials, similarity)
```

PRs run `.github/workflows/pr-fast.yml`. Lean, Alloy, LibreOffice/PDF differentials, and the full similarity gate run on push to `main` via `.github/workflows/post-merge-heavy.yml`.

Enable the shared **pre-commit** hook (staged-file checks only):

```bash
make hooks    # git config core.hooksPath .githooks
```

The hook compiles `tools/` and runs unit tests when `tools/src/*.ts` changes, validates changed `facts/` / `mappings/` / `pages/` plus a **selective** similarity gate when those paths change, `cargo check`s the Rust harness when it changes, and skips full Lean / Alloy / LibreOffice / corpus rebuilds (those stay in `make check-all` and post-merge CI). If `spec-cache/gate-text/` is missing, the similarity step **warns** and skips.

### Toolchain

| Tool | Purpose |
|---|---|
| Node 22+ | Validation, generators, corpus/differential checks, similarity gate, TS harness |
| Rust toolchain (optional) | Rust conformance harness |
| [elan](https://github.com/leanprover/elan) + Lean 4 (version in `formal/lean/lean-toolchain`) | `formal/lean` proofs |
| Java 17+ | Alloy analyzer |

## Corpus

Author minimal packages yourself or generate via `tools/` helpers. Do not import spec example files. Alloy counterexamples (when scripted) land in `corpus/` as regression fixtures.

## Pull requests

1. Fact change → reader session  
2. Page change → writer session → similarity pass  
3. `make check-all` output clean  
4. Note provenance for anything `observed-*` or `inferred`