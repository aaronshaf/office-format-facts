# office-format-facts

Public facts, tests, and formal models for building **office document viewers** (read/layout, not authoring). Coverage targets **OOXML** as standardized in **ECMA-376** with **Microsoft Office behavior** from the Open Specifications implementation notes, and **ODF** as **OASIS OpenDocument 1.3/1.4** with **LibreOffice** producer behavior where it matters for rendering.

This repository does **not** reproduce or replace the standards. It records viewer-oriented facts in our own words, checked against formal models and a similarity gate.

## Clean room

Only non-copyrightable material is committed: element names, attribute names, enum values, numeric rules, and observed behaviors. No spec prose, no `.xsd`/`.rng`, no third-party spec PDFs. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Layout

| Path | Purpose |
|---|---|
| `facts/` | Structured JSON facts + `facts.schema.json` |
| `pages/` | Original Markdown for implementers (from facts only) |
| `mappings/` | OOXML ↔ ODF correspondence and what each direction loses |
| `corpus/` | Tiny hand-authored DOCX/ODT fixtures |
| `conformance/` | Language-neutral JSON vectors (generated from Lean) |
| `formal/lean/` | Units, OPC, style resolution, mapping proofs |
| `formal/alloy/` | Structural invariants (relationships, bookmarks, …) |
| `tools/` | Fetch specs, generators, similarity gate, `check-all` |
| `harness/` | Optional Rust / TypeScript stubs loading conformance JSON |
| `docs/viewer-integration.md` | How external Rust & TS viewer repos consume this |

Priorities: **packaging → units → style resolution →** text/run basics.

## Local checks (no GitHub Actions)

```bash
pip install -r requirements-dev.txt
curl https://raw.githubusercontent.com/leanprover/elan/master/elan-init.sh | sh -s -- -y
make check-all          # full suite
make lean               # proofs only
make similarity         # needs specs in spec-cache/ (via fetch-specs)
make hooks              # enable .githooks/pre-commit (staged checks)
```

Requires **Python 3.10+**, **Java 17+** (Alloy), **elan/Lean 4.20** (see `formal/lean/lean-toolchain`). Node 18+ / Rust optional for harness stubs.

**Pre-commit** (optional, fast): `make hooks` sets `core.hooksPath` to `.githooks/`. On commit, checks run based on **staged** paths only. If `spec-cache/` is missing, the hook prints `make fetch-specs` and skips the similarity step with a warning.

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

`tools/fetch_specs.py` downloads the normative sources (ECMA-376 Parts 1–2 PDFs, ODF 1.3/1.4 Parts 2–3 HTML, [MS-OI29500]/[MS-DOCX]/[MS-OE376] PDFs, LibreOffice 7.0 release notes) into gitignored `spec-cache/` for the similarity gate only. It records each source URL in `spec-cache/.manifest.json`, re-fetches any source whose URL changed, and prunes `gate-text/*.txt` files that are no longer declared.

## Formal status (Lean)

Proved in `formal/lean/`:

- Half-point, eighth-point, twip, EMU, and OOXML percent value round-trips, plus EMU-per-point/inch/twip consistency (`Units.lean`)
- OPC part-name validity examples (`OPC.lean`)
- Toggle cancellation and direct formatting (`StyleResolution.lean`, `Mapping.lean`)
- Page box bounds, header/footer slot selection, and section inheritance (`PageLayout.lean`)
- Hanging indent precedence, line-height percentages, and vertical gap rules (`ParagraphLayout.lean`)
- Hyperlink target/anchor composition, separator note filtering, and restart rules (`LinksNotes.lean`)
- EMU-to-pixel scaling, crop bounds clamping, and anchor/wrap mappings (`Drawings.lean`)
- Border eighth-point clamping, highlight precedence over shading, RGB hex normalization, and vertical alignment (`DecorationsBorders.lean`)
- Tracked-revision view modes (`final`, `original`, `allMarkup`) and comment-range balance (`RevisionsComments.lean`)
- ODF/OOXML neutral mapping round-trips and formatting preservation (`Mapping.lean`)
- Generated on/off lexical counts and unit constants (`twips`, `EMU`, `eighths`) match `facts/` JSON (`FactsGenerated.lean`)

`SanityMustFail.lean` states an intentionally false toggle theorem; `check-all` requires it **not** to compile.

## Conformance vectors

`conformance/*.json` (twelve suites: units, OPC, style-resolution, tables, fields, numbering, page-layout, paragraph-layout, links-notes, drawings, decorations-borders, revisions-comments) lists `{ id, input, expected }` cases emitted from the Lean reference model—shared by Rust and TypeScript viewers via the `ViewerOracle` harness trait/interface. Regenerate with `make generate`; verify with `make conformance` or `tools/check-all`.

## License

The entire repository (facts, pages, mappings, formal models, corpus fixtures, conformance vectors, and tooling) is dedicated to the public domain under **CC0 1.0 Universal** — see [LICENSE](LICENSE). Individual files intentionally omit per-file license headers or metadata fields.