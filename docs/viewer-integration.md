# Viewer integration (Rust and TypeScript)

This repository is **viewer-neutral**: the same conformance vectors and corpus files are meant for two independent viewer implementations (for example a Rust renderer and a TypeScript renderer in separate repositories).

## Conformance vectors (`conformance/`)

JSON files list `{ id, input, expected }` cases for:

| File | Covers |
|---|---|
| `units.json` | Half-points, twips, on/off lexical tokens (including invalid → `null`) |
| `opc.json` | Part-name validity (`..`, trailing dot, `\`, whitespace, `%2F`/`%5C`), ASCII case-insensitive equivalence, `Override`-over-`Default` content-type resolution, relationship id uniqueness |
| `style-resolution.json` | Toggle XOR, direct formatting, `basedOn` cycle, inheritance, and missing-parent handling |
| `tables.json` | Grid span slots, vertical-merge visibility (`vMerge: null` → hidden) |
| `fields.json` | Simple/complex field display text (nested complex fields via result stack; orphan `end` markers are ignored) |
| `numbering.json` | Start overrides (`overrideStart: 0` allowed), ODF level indexing (saturates at 0), bump |
| `page-layout.json` | Page content box bounds, header/footer slot selection (`titlePg`, `evenAndOddHeaders`), section inheritance |
| `paragraph-layout.json` | Hanging vs first-line indent, auto/exact line spacing, OOXML collapse vs ODF additive vertical gaps, alignment mapping |
| `links-notes.json` | Hyperlink target + anchor resolution, `_` internal bookmark detection, separator note filtering, note restarts |
| `drawings.json` | EMU-to-pixel conversion at DPI, `a:srcRect` crop extent bounds, wrap & anchor mode mappings |
| `decorations-borders.json` | Border eighth-point clamping `[2, 96]` and decimal point conversion, hex/auto color normalization, `highlight` vs `shd` precedence, `nil` border clearing |
| `revisions-comments.json` | Revision view-mode filtering (`final`, `original`, `allMarkup`) and paired comment start/end balance |
| `tabs-breaks.json` | Custom/cleared tab stop lookup, default tab stop advance (`w:defaultTabStop`), repeated space preservation |
| `fonts-scripts.json` | Unicode script slot routing (`ascii`, `hAnsi`, `eastAsia`, `cs`), theme-vs-literal font selection, fallback chain |
| `columns-bidi-sdt.json` | Equal column width math (`w:cols`), BiDi direction precedence (`w:rtl` over `w:bidi`), heading outline levels, SDT text unfolding |
| `spreadsheet-cells.json` | A1 column decoding (`A`..`XFD`), cell type/cached value resolution, 1900 fake leap-day & 1904 (+1462d) epoch mapping |
| `presentation-slides.json` | `sldIdLst` ordering, DrawingML hundredth-point conversions, slide → layout → master placeholder fallback, paint-order `z-index` sorting |
| `tables-advanced.json` | Cell/table border precedence (`nil` clearing), `exact`/`atLeast`/`auto` row heights, contiguous leading `tblHeader` prefix, conditional `tblLook` priority |
| `settings-metadata.json` | Cascade with `docDefaults`, default tab stop positive fallback (720), compatibility mode >= 15 gating, zoom `[10, 500]` clamping |
| `spreadsheet-formats.json` | Built-in vs custom `numFmtId`, 4-section positive/negative/zero/text selector, relative vs `$`-anchored shared formula shifts, workbook vs local sheet name scoping, freeze split clamping |
| `drawing-transforms.json` | Modular 60,000ths-degree rotation wrapping (`21600000`), `flipH`/`flipV` XOR involution, group `(off, ext, chOff, chExt)` scaling with zero-extent fallback |
| `charts.json` | Cached `strCache`/`numCache` literal priority, `minMax`/`maxMin` reverse axis boolean mapping & involution, pie `firstSliceAng` modulo 360 and `(90 - deg) mod 360` conversion |
| `math-equations.json` | Bijective OMML ↔ MathML tag mapping round-trip, default `bar` fraction fallback, balanced parenthesis/delimiter scanning |
| `security-packaging.json` | Encrypted container classification, external-link default-deny policy, ZIP/OPC traversal (`..`, `\`, leading `/`) rejection |
| `theme-colors.json` | Master `clrMap` slot aliasing (`bg1`→`lt1`), `[0, 255]` bounded fixed-point tint/shade channel math, `[0, 100000]` gradient stop clamping |
| `markup-compat.json` | First-match `mc:Choice/@Requires` selection with `mc:Fallback`, ODF `office:process-content` defaults, ordered `draw:frame` child selection with bounds proof |
| `spreadsheet-tables-filters.json` | OOXML/ODF row visibility & filter/collapse skipping, CF rule chains stopping on matching `stopIfTrue`, table header/totals slicing, `[10, 400]` clamped print scale |
| `formula-semantics.json` | Canonical `#` error literal membership, left-to-right error precedence, matrix array counts, sheet quoting rules, 1904/1900 serial offset alignment |
| `spreadsheet-validation.json` | Validation types/list tokens, `between`/`notBetween` range complement, cell lock/protection defaults, comment author bounds lookup |
| `presentation-transitions.json` | Transition speed millisecond mapping, `16:9`/`4:3`/`custom` aspect classification, click-group reveal bounds, slide jump target bounds |
| `presentation-text-layout.json` | Hidden slide `@show` flags, `p:hf` slot defaults, bounded autofit `fontScale` scaling, 0–8 outline level mapping, bullet override precedence |
| `spreadsheet-pivottables.json` | PivotTable subtotal normalization (`sum` default), OOXML ↔ ODF axis mapping, four-way grand total encoding, `-2` Values field sentinel |
| `form-controls.json` | Legacy `ffData` checkbox/dropdown state resolution, ODF tri-state collapse, SDT edit vs delete locks, max-length input truncation |
| `spreadsheet-views-outlines.json` | Sheet zoom `[10, 400]` clamping, `0..7` outline level validation, ODF group depth clamping, gridline/RTL defaults, explicit row height resolution |
| `presentation-comments-shows.json` | Keyed comment author ID lookup, custom show slide ordering/filtering, show mode/`kiosk` loop precedence, clamped `sldRg` slide subsets |
| `spreadsheet-page-setup.json` | Break-after vs break-before coordinate offset, print page order bijection, paper enum lookup, first-page gating, `&L`/`&C`/`&R` header parsing |
| `connectors-lines.json` | Line width `9525` EMU default and clamping, stroke-linecap SVG mapping, OOXML ↔ ODF connector routing, arrowhead markers, and connector endpoint ID validation |

They are emitted from the Lean reference model (`make generate` / `lake exe exportConformance`). Both the Rust and TypeScript conformance harnesses (`bash tools/run_harness_stubs.sh` / `make conformance`) mirror the Lean semantics for local verification.

### `ViewerOracle` (Rust + TypeScript)

External viewers can reuse the same contract:

- **Rust** (`harness/rust/src/lib.rs`): `pub trait ViewerOracle { fn evaluate(&self, suite: &str, input: &Value) -> Value; }` with `ReferenceOracle` as the checked implementation. Numeric JSON values compare mathematically (`12 == 12.0`).
- **TypeScript** (`harness/typescript/src/run.ts`): `export interface ViewerOracle` plus `referenceOracle` and key-order-independent `deepEqual`; `tools/run_harness_stubs.sh` compiles offline via `tsc` (`npm run build`), runs `node --test dist/run.test.js`, and runs `npm run check`.

Point your viewer’s unit tests at the same JSON files (or load the single-file `dist/office-format-facts.bundle.json` containing `sources_sha256`, `facts`, `mappings`, and `conformance`); swap in your implementation behind `ViewerOracle` while keeping `ReferenceOracle` tests and the built-in 500-trial PRNG property sweeps in both harnesses green.

### Rust viewer

1. Load the JSON suites in tests (see `harness/rust/`).
2. Map each case to your parser/resolver API.
3. **Property tests:** use [proptest](https://docs.rs/proptest) for round-trip laws proven in Lean (half-point ×2÷2, twips×20÷20, on/off token families).
4. **Proof-assisted parsers (optional):** [Kani](https://model-checking.github.io/kani/) or [Verus](https://verus-lang.github.io/) for bounded `parse_onoff` / unit conversions on `no_std` paths.
5. **Mutation testing:** [cargo-mutants](https://mutants.rs/) on the units and OPC modules — mutants should fail conformance + proptest.

### TypeScript viewer

1. Import suites as JSON (or copy into `test/fixtures` in your repo).
2. **Property tests:** [fast-check](https://fast-check.dev/) for the same round-trip invariants as Rust.
3. **Optional oracles:** [@tanstack/oracles](https://github.com/TanStack/oracles) can wrap conformance cases as labeled oracles in Vitest/Jest.
4. Run vectors on every PR in *your* repo’s CI (this repo has no GitHub Actions).

### Alloy counterexamples → corpus

When `formal/alloy/` finds a violating instance (`corpus_*` runs), `tools/src/alloy-to-corpus.ts` parses Alloy 6.2 XML solutions (the JSON export omits atoms) and materializes deterministic minimal packages under `corpus/docx/`, `corpus/xlsx/`, and `corpus/pptx/` (fixed ZIP timestamps). `make generate` runs it; `make check-all` verifies tracked corpus bytes are not stale. For paired corpus fixtures, `tools/src/libreoffice-differential.ts` verifies `t01`–`t29` against headless LibreOffice Writer (`fodt`), cross-verifies `s01`–`s10` XLSX ↔ ODS and `p01`–`p09` PPTX ↔ ODP pairs, and optionally runs `fods`/`fodp` when `localc`/`loimpress` are installed.

### Word observation queue

`observations/word-pending.md` is regenerated with `make generate` alongside `pages/_generated_inventory.md`. Viewer teams can mirror that queue in their issue tracker; entries should cite fact ids, not spec prose.

## Clean boundary

- **Here:** facts, prose pages, formal models, vectors, tiny corpus.
- **In viewer repos:** UI, layout engine, fonts, PDF export, and your own CI.

Do not copy spec prose into viewers; cite fact ids from this repo instead.