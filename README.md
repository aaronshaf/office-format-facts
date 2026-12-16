# office-format-facts

A public-domain, clean-room, formally verified body of OOXML, ODF, and PDF facts, Lean/Alloy models, conformance vectors, and differential test fixtures.

Coverage targets **OOXML** (**ECMA-376** + Microsoft Open Specifications implementation notes), **ODF** (**OASIS OpenDocument 1.3/1.4** + LibreOffice producer behavior), and **PDF** (**ISO 32000-1 (PDF 1.7)** + **ISO 32000-2 (PDF 2.0)** + Poppler differential verification) across Wordprocessing (`docx`/`odt`), Spreadsheets (`xlsx`/`ods`), Presentations (`pptx`/`odp`), and Fixed-Layout Documents (`pdf`). This repository does **not** reproduce or replace the standards; it records viewer-oriented facts checked against formal models and a similarity gate.

## Clean room

Only non-copyrightable material is committed: element names, attribute names, enum values, numeric rules, and observed behaviors. No spec prose, no `.xsd`/`.rng`, no third-party spec PDFs. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Layout

| Path | Purpose |
|---|---|
| `facts/` | Structured JSON facts + `facts.schema.json` |
| `pages/` | Original Markdown for implementers (from facts only) |
| `mappings/` | OOXML ↔ ODF correspondence and what each direction loses |
| `corpus/` | Paired DOCX/ODT, XLSX/ODS, and PPTX/ODP differential fixtures + Alloy counterexamples |
| `conformance/` | Language-neutral JSON vectors (generated from Lean) |
| `formal/lean/` | Units, OPC, style resolution, layout, spreadsheets, presentations, and mapping proofs |
| `formal/alloy/` | Structural invariants across OPC, Writer, Calc, and Impress models |
| `tools/` | TypeScript/Node 22 tooling (`tools/src/`): validation, generators, similarity gate, differential checks, `check-all` |
| `harness/` | Rust / TypeScript harnesses dynamically loading conformance JSON |
| `dist/` | Deterministic single-file bundle (`office-format-facts.bundle.json`) with `sources_sha256` |
| `docs/coverage-matrix.md` | Matrix of domains across facts, pages, Lean, Alloy, and corpus fixtures |
| `docs/viewer-integration.md` | How external Rust & TS viewer repos consume this |
| `docs/viewer-quickstart.md` | Step-by-step Rust/TS onboarding guide for bundle, vectors, and corpus |

Priorities: **packaging → units → style resolution →** text/run basics.

## Local checks

```bash
npm --prefix harness/typescript install
curl https://raw.githubusercontent.com/leanprover/elan/master/elan-init.sh | sh -s -- -y
make check-fast         # selective checks for working-tree changes (pre-commit equivalent)
make check-all          # full suite
make lean               # proofs only
make similarity         # needs specs in spec-cache/ (via fetch-specs)
make hooks              # enable .githooks/pre-commit (staged checks)
```

Requires **Node 22+**, **Java 17+** (Alloy), **elan/Lean 4.20** (see `formal/lean/lean-toolchain`). **Rust** optional/recommended for the Rust harness (`harness/rust/`).

**Pre-commit** (optional, fast): `make hooks` sets `core.hooksPath` to `.githooks/`. On commit, only fast checks keyed off **staged** paths run (`make check-fast` uses the working tree). Lean, Alloy, LibreOffice, and corpus rebuilds are deferred to `make check-all` / post-merge CI. If `spec-cache/` is missing, the hook prints `make fetch-specs` and skips the similarity step with a warning.

Pull requests run [`.github/workflows/pr-fast.yml`](.github/workflows/pr-fast.yml). Heavy Lean / Alloy / LibreOffice / similarity jobs run on `main` via [`.github/workflows/post-merge-heavy.yml`](.github/workflows/post-merge-heavy.yml).

## Upstream specifications

Use these authoritative public sources for reading sessions (not copied into the repo). **ISO/IEC 29500** (OOXML) and **ISO/IEC 26300** (ODF) exist but are **not** sources here.

### ECMA-376 (OOXML, 5th edition)

- [ECMA-376 standard page](https://www.ecma-international.org/publications-and-standards/standards/ecma-376/) — all parts; current edition listed on site (5th as of verification)

### Microsoft Office Open Specifications

Implementation notes and file formats (current revisions on Learn):

| Document | Landing page |
|---|---|
| [MS-OI29500] | https://learn.microsoft.com/en-us/openspecs/office_standards/ms-oi29500/ |
| [MS-OE376] | https://learn.microsoft.com/en-us/openspecs/office_standards/ms-oe376/ |
| [MS-DOCX] | https://learn.microsoft.com/en-us/openspecs/office_standards/ms-docx/ |
| [MS-XLSX] | https://learn.microsoft.com/en-us/openspecs/office_standards/ms-xlsx/ |
| [MS-PPTX] | https://learn.microsoft.com/en-us/openspecs/office_standards/ms-pptx/ |
| [MS-ODRAWXML] | https://learn.microsoft.com/en-us/openspecs/office_standards/ms-odrawxml/ |
| [MS-OFFCRYPTO] | https://learn.microsoft.com/en-us/openspecs/office_file_formats/ms-offcrypto/ |
| [MS-OODF] | https://learn.microsoft.com/en-us/openspecs/office_standards/ms-oodf/ |
| [MS-OODF2] | https://learn.microsoft.com/en-us/openspecs/office_standards/ms-oodf2/ |
| [MS-OODF3] | https://learn.microsoft.com/en-us/openspecs/office_standards/ms-oodf3/ |
| [MS-OODF13] | https://learn.microsoft.com/en-us/openspecs/office_standards/ms-oodf13/ |
| [MS-OODF14] | https://learn.microsoft.com/en-us/openspecs/office_standards/ms-oodf14/ |

### OASIS OpenDocument

| Version | Landing page |
|---|---|
| ODF 1.3 | https://docs.oasis-open.org/office/OpenDocument/v1.3/os/ |
| ODF 1.4 | https://docs.oasis-open.org/office/OpenDocument/v1.4/ |
| OASIS Office TC | https://www.oasis-open.org/committees/tc_home.php?wg_abbrev=office |

### LibreOffice ODF extensions

- Extension RNG schemas: [LibreOffice `core/schema/libreoffice`](https://git.libreoffice.org/core/tree/schema/libreoffice)
- Release notes documenting extensions (e.g. ODF 1.2 extensions in 7.0): [ReleaseNotes/7.0](https://wiki.documentfoundation.org/ReleaseNotes/7.0)

`tools/src/fetch-specs.ts` downloads all 17 declared normative sources (ECMA-376 Parts 1–3 PDFs, ODF 1.3/1.4 Parts 2–4 HTML, [MS-OI29500]/[MS-DOCX]/[MS-OE376]/[MS-XLSX]/[MS-PPTX]/[MS-ODRAWXML]/[MS-OFFCRYPTO] PDFs, and LibreOffice 7.0 release notes) into gitignored `spec-cache/` for the similarity gate only. It records each source URL in `spec-cache/.manifest.json`, re-fetches any source whose URL changed, and prunes `gate-text/*.txt` files that are no longer declared.

## Formal status (Lean)

Proved in `formal/lean/`:

- Half-point, eighth-point, twip, EMU, and OOXML percent value round-trips, plus EMU-per-point/inch/twip consistency (`Units.lean`)
- OPC part-name validity rules (including trailing dots, backslashes, whitespace, `#`/`?`, `%2F`/`%5C`) and `Override`-beats-`Default` content-type resolution (`OPC.lean`)
- Toggle cancellation and direct formatting (`StyleResolution.lean`, `Mapping.lean`)
- Page box bounds, header/footer slot selection, and section inheritance (`PageLayout.lean`)
- Hanging indent precedence, line-height percentages, and vertical gap rules (`ParagraphLayout.lean`)
- Hyperlink target/anchor composition, separator note filtering, and restart rules (`LinksNotes.lean`)
- EMU-to-pixel scaling, crop bounds clamping, and anchor/wrap mappings (`Drawings.lean`)
- Border eighth-point clamping, highlight precedence over shading, RGB hex normalization, and vertical alignment (`DecorationsBorders.lean`)
- Tracked-revision view modes (`final`, `original`, `allMarkup`) and comment-range balance (`RevisionsComments.lean`)
- Tab stop clearing/default advancement (`TabsBreaks.lean`)
- Character script routing and theme-vs-literal font precedence (`FontsScripts.lean`)
- Equal column widths, BiDi section direction, and SDT wrappers (`ColumnsBidiSdt.lean`)
- Legacy `w:ffData` checkbox/dropdown state resolution, SDT edit vs delete lock modes, ODF tri-state normalization, and max-length truncation (`FormControls.lean`)
- Bijective A1 cell coordinates and 1900/1904 spreadsheet epoch conversions (`Spreadsheets.lean`)
- Built-in vs custom number formats, 4-section format selectors, shared formula A1 coordinate round-trips, defined name scope visibility, and freeze split bounds (`SpreadsheetFormats.lean`)
- Spreadsheet structured table row slicing, filtered/collapsed row visibility, `stopIfTrue` CF rule chains, and clamped print scale (`SpreadsheetTablesFilters.lean`)
- Formula error literal membership, left-to-right error precedence, matrix array counts, worksheet quoting, and 1904/1900 epoch alignment (`FormulaSemantics.lean`)
- Data validation type counts, list formula token parsing, inclusive/exclusive numeric range complementation, cell lock/protection defaults, and bounded comment author lookup (`SpreadsheetValidation.lean`)
- PivotTable subtotal normalization, OOXML ↔ ODF axis mapping, four-way grand total encoding, and synthetic `-2` Values field resolution (`PivotTables.lean`)
- Spreadsheet zoom `[10, 400]` clamping, `0..7` outline level ceiling, ODF group depth capping, and custom row height precedence (`SpreadsheetViewsOutlines.lean`)
- Spreadsheet break-after to break-before shift, print page order bijection, paper size names, first-page gating, and `&L`/`&C`/`&R` header parsing (`SpreadsheetPageSetup.lean`)
- Presentation transition speed bounds, 4:3/16:9 aspect classification, click-group reveals, and slide-jump target bounds (`PresentationTransitions.lean`)
- Presentation hidden slide visibility, header/footer slot defaults, bounded autofit scaling, outline level clamping, and bullet override precedence (`PresentationTextLayout.lean`)
- Slide comment author lookup by ID, custom show slide ordering/filtering, `kiosk` loop precedence, and bounded slide range selection (`PresentationCommentsShows.lean`)
- DrawingML hundredth-point conversions and slide/layout/master inheritance (`Presentations.lean`)
- DrawingML modular angle wrapping, flip involution, and group coordinate transforms (`DrawingTransforms.lean`)
- DrawingML/ODF default (`9525` EMU) & bounded line widths, stroke-linecap mapping, connector routing bijection, arrowhead presence, and endpoint ID validation (`ConnectorsLines.lean`)
- Chart series cache priority, axis orientation flip involution, and CW/CCW pie start angle conversions (`Charts.lean`)
- OMML ↔ MathML node round-trips, fraction style defaults, and balanced delimiter scanning (`MathEquations.lean`)
- Container encryption detection, external fetch policy gating, and ZIP traversal safety (`SecurityPackaging.lean`)
- Markup Compatibility `AlternateContent`/`Choice`/`Fallback`, ODF `office:process-content`, and `draw:frame` child fallback bounds (`MarkupCompat.lean`)
- Theme `clrMap` lookup, `[0, 255]` bounded channel tint/shade scaling, and gradient stop clamping (`ThemeColors.lean`)
- Table edge border conflict resolution, exact/atLeast row heights, leading repeating header counts, and `tblLook` band priority (`AdvancedTables.lean`)
- Full `docDefaults` style cascade, positive default tab-stop fallback, compatibility mode >= 15, and zoom clamping (`SettingsMetadata.lean`)
- ODF/OOXML neutral mapping round-trips and formatting preservation (`Mapping.lean`)
- Generated on/off lexical counts, default tab stops, spreadsheet epochs/number-format/print-scale/error/zoom/outline/page-setup counts, DrawingML full turns, presentation canvas/show counts, connector/line/arrow counts, and theme slot counts match `facts/` JSON (`FactsGenerated.lean`)

`SanityMustFail.lean` states an intentionally false toggle theorem; `check-all` requires it **not** to compile.

## Conformance vectors

`conformance/*.json` (50 suites, 521 cases across Wordprocessing, Spreadsheets, Presentations, PDF 1.7/2.0, Charts, Connectors/Lines, Math, Security, Themes, Compatibility, Formula semantics, Form controls, Data validation/comments, PivotTables, Sheet views/outlines/page-setup, and Slide transitions/text layout/comments/shows — see [docs/viewer-quickstart.md](docs/viewer-quickstart.md), [docs/viewer-integration.md](docs/viewer-integration.md), and [docs/coverage-matrix.md](docs/coverage-matrix.md)) lists `{ id, input, expected }` cases emitted from the Lean reference model—shared by Rust and TypeScript viewers via the `ViewerOracle` harness trait/interface. Regenerate with `make generate`; verify with `make conformance` or `tools/check-all`.

## License

The entire repository (facts, pages, mappings, formal models, corpus fixtures, conformance vectors, and tooling) is licensed under the **Apache License, Version 2.0** (`Apache-2.0`) — see [LICENSE](LICENSE). Individual files intentionally omit per-file license headers or metadata fields.