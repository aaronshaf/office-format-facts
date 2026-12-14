# Viewer quickstart

This guide gets an external **Rust** or **TypeScript** document viewer wired up to `office-format-facts` in a few minutes.

## 1. Pick your consumption mode

1. **Single-file bundle** (`dist/office-format-facts.bundle.json`):
   - Contains `bundle_version`, `sources_sha256`, `counts`, plus every JSON document from `facts/`, `mappings/`, and `conformance/`.
   - Verify `sources_sha256` by hashing sorted `facts/`, `mappings/`, and `conformance/` JSON streams (`"${relPath}\0" + bytes + "\n"`) as shown in `harness/rust/src/lib.rs` and `harness/typescript/src/run.test.ts`.
2. **Direct directories**:
   - Read individual files from `conformance/*.json` (36 suites, 300 Lean-emitted vectors), `facts/*.json` (71 sets, 513 facts), and `mappings/*.json` (35 cross-format tables).

## 2. Wire `ViewerOracle`

Implement `ViewerOracle` in your own test suite and run all 36 conformance suites plus the 500-trial PRNG property sweeps (`make conformance`):

- **Rust**: implement `office_format_facts_harness::ViewerOracle::evaluate(&self, suite: &str, input: &Value) -> Value` alongside `ReferenceOracle` in [harness/rust/src/lib.rs](../harness/rust/src/lib.rs).
- **TypeScript**: implement `ViewerOracle` in [harness/typescript/src/run.ts](../harness/typescript/src/run.ts) and validate numerical/object parity with `deepEqual`.

## 3. Run paired corpus and negative Alloy fixtures

- **Positive paired corpus** (`92` archives in `corpus/`):
  - Writer: `t01`–`t29` (`docx` ↔ `odt`, including math equations `t27`, MCE/foreign elements `t28`, nested/advanced tables `t25`, metadata `t26`, and form controls `t29`) verified against LibreOffice FODT via `tools/dist/libreoffice-differential.js`.
  - Spreadsheets: `s01`–`s10` (`xlsx` ↔ `ods`, including shared formulas, defined names, 4-section formats, structured tables, filtered rows, print ranges, errors, CSE/matrix arrays, 1904 dates, comments, data validation, sheet protection, hyperlinks, PivotTables/DataPilot, sheet views/outlines/embedded bar charts, and landscape page setup/margins/headers/repeating print titles/manual page breaks).
  - Presentations: `p01`–`p07` (`pptx` ↔ `odp`, including grouped shapes, slide tables, theme `clrMap`/shade/tint, gradients, 16:9 widescreen transitions, slide-jump links, hidden slides, footers, autofit, outline bullets, slide comments, custom shows, and playback loop settings).
- **Adversarial / invalid containers** (`19` Alloy-synthesized `alloy-*.{docx,xlsx,pptx}` packages):
  - Feed these into your parser to assert graceful errors on duplicate relationship ids/SDT ids, lonely bookmarks, missing headers/themes/slides/layouts/charts/pivot-caches, dangling footnotes/comments, dangling slide-jump hyperlinks, duplicate `mc:Fallback`, out-of-bounds shared-string indices, out-of-bounds comment author IDs (`alloy-bad-comment-author.xlsx`, `alloy-bad-slide-comment-author.pptx`), outline levels exceeding 7 (`alloy-invalid-outline-level.xlsx`), inverted row break spans (`alloy-invalid-break-span.xlsx`), and `../` ZIP traversal paths (`alloy-traversal-part.docx`).

## 4. Verify locally and inspect open observations

```bash
export PATH="$HOME/.local/bin:$HOME/.elan/bin:$PATH"
make check-all
```

Review `observations/word-pending.md` (currently 33 open Word confirmation checks) before assuming unverified Edge/Word quirks, and consult [docs/coverage-matrix.md](coverage-matrix.md) and [docs/viewer-integration.md](viewer-integration.md) for the full domain map.
