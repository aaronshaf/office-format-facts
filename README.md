# office-format-facts

A clean-room, formally verified reference of document-format facts, Lean 4 proofs, Alloy 6 structural models, cross-language conformance vectors, and differential test fixtures for building accurate, interoperable document viewers and converters.

> This repository does **not** reproduce or replace any standard. Only non-copyrightable facts (element/attribute names, enums, numeric rules, defaults, and observed behaviors) are committed, enforced by an automated similarity gate against cached normative texts. See [CONTRIBUTING.md](CONTRIBUTING.md).

## At a Glance

*(Live counts are generated in [pages/_generated_inventory.md](pages/_generated_inventory.md) and `make spec-coverage`.)*

| Layer | Current Scale | Verification |
|---|---|---|
| **Facts (`facts/`)** | **178** JSON files · **2,505** unique facts | JSON Schema (`facts.schema.json`) + similarity gate |
| **Implementer Pages (`pages/`)** | **179** Markdown guides (written from facts only) | Frontmatter 1-to-1 parity + similarity gate |
| **Mappings (`mappings/`)** | **49** cross-format bridges (OOXML ↔ ODF, → PDF, → HTML/CSS) | Schema validation + loss classification |
| **Lean 4 Proofs (`formal/lean/`)** | **60** modules · **0 `native_decide`** · **0 `sorry`** | Kernel-checked `lake build` + `SanityMustFail.lean` |
| **Conformance (`conformance/`, `harness/`)** | **58** suites · **674** vectors | TypeScript, Rust, and zero-dep Python 3 harnesses |
| **Alloy 6 Models (`formal/alloy/`)** | **50** structural invariant models (50/50 wired) | SAT/UNSAT checks + adversarial corpus generation |
| **Corpus (`corpus/`)** | **184** deterministic archives (OOXML, ODF, PDF, Alloy) | Package audit, `qpdf --check`, LibreOffice & Poppler differential |

## Format & Specification Coverage

| Family | Specifications Covered | Highlights |
|---|---|---|
| **OOXML** (`.docx`, `.xlsx`, `.pptx`) | ECMA-376 Parts 1–4 (5th ed.), MS-OI29500, MS-OE376, MS-DOCX, MS-XLSX, MS-PPTX, MS-ODRAWXML, MS-OFFCRYPTO, MS-OVBA | WML layout/tables/compat/CJK/revisions, SML cells/formulas/CF/pivots/dynamic arrays, PML slides/animations/masters, DML shapes/guides/ChartEx/3D, OPC/MCE/signatures, VML |
| **ODF** (`.odt`, `.ods`, `.odp`, `.odm`, `.odb`) | OASIS OpenDocument 1.3 & 1.4, LibreOffice ODF extensions, MS-OODF\* | Writer/Calc/Impress layout, OpenFormula calc settings, enhanced geometry/3D, indexes/TOC/bib, master docs, RDF/XMLDSig, DB/XForms |
| **PDF** (`.pdf`) | ISO 32000-1 (PDF 1.7), ISO 32000-2 (PDF 2.0), ISO 16684-1 (XMP), Arlington PDF Model | Syntax/xref, graphics/CTM/transparency/overprint, fonts/CMaps/glyph programs, AcroForm/JS/XFA, PAdES/DSS/ByteRange, Tagged PDF, PDF/A-4, PDF/UA-2, PDF/X, geospatial/portfolios |
| **OpenXPS & XPS** (`.oxps`, `.xps`) | ECMA-388 (1st ed.), MS-XPS-1.0 | OPC packaging, `FixedDocumentSequence`/`FixedPage`, 96-DPI graphics/brushes/glyphs, `.odttf` font obfuscation, XPS 1.0 ↔ OpenXPS deltas |
| **Shared & Embedded** | MS-WMF, MS-EMF, MS-EMFPLUS, MS-CFB, ISO/IEC 14496-22 (OpenType/SFNT) | Windows metafiles, OLE2 Compound File Binary objects, OpenType `cmap`/`GSUB`/`GPOS`/`OS/2`/variable/color font metrics, units & style resolution |

## Repository Layout

| Path | Purpose |
|---|---|
| `facts/` | Structured JSON fact sets + `facts.schema.json` |
| `pages/` | Clean-room Markdown implementer guides + `_generated_inventory.md` |
| `mappings/` | Cross-format correspondence tables (`mappings.schema.json`) |
| `conformance/` | Language-neutral `{ id, input, expected }` JSON vectors exported from Lean 4 |
| `formal/lean/` | Kernel-checked Lean 4 executable specifications and proofs |
| `formal/alloy/` | Alloy 6 structural models and counterexample generators |
| `corpus/` | Minimal deterministic positive fixtures, Alloy negative archives, and text-only `visual-baselines.json` |
| `harness/` | Reference conformance runners in **TypeScript**, **Rust**, and **Python 3** |
| `packages/bundle/` | Consumer package (`@office-format-facts/bundle`) with typed bundle loader & SHA-256 verification |
| `dist/` | Deterministic single-file bundle (`office-format-facts.bundle.json`) with `sources_sha256` |
| `tools/` | TypeScript/Node 22 validators, generators, query CLI, spec-coverage reporter, similarity gate, and differential checks |
| `docs/` | Viewer onboarding & architecture guides ([viewer-quickstart.md](docs/viewer-quickstart.md), [viewer-integration.md](docs/viewer-integration.md), [coverage-matrix.md](docs/coverage-matrix.md)) |

## Quickstart & Common Commands

Requires **Node 22+**. Optional for full verification: **Rust** (Rust harness), **Python 3** (Python harness), **elan / Lean 4.20** (`formal/lean/lean-toolchain`), **Java 17+** (Alloy 6), **LibreOffice / Poppler / `qpdf`** (differential checks).

```bash
# Install TypeScript tooling dependencies
npm --prefix harness/typescript install

# Fast selective checks for working-tree changes (~1–3s; same logic as pre-commit)
make check-fast
make hooks               # install .githooks/pre-commit

# Query facts in memory (no DB required) or stream JSONL on demand
make tools-build
node tools/dist/query-facts.js --tag /ByteRange --count
node tools/dist/query-facts.js --spec ECMA-388 --limit 3 --jsonl

# Run conformance harnesses (TypeScript, Rust, Python 3)
make conformance

# Measure clause-level spec coverage against cached normative texts
make fetch-specs         # downloads 18 declared specs into gitignored spec-cache/
make spec-coverage

# Heavy verification (also run automatically post-merge on main)
make lean                # kernel-checked Lean 4 build
make alloy               # Alloy 6 structural model checks
make fuzz                # TS / Rust / Python property & differential fuzzing
make visual-baselines    # zero-binary text perceptual hash check
make check-all           # full local verification suite
```

## CI & Verification Workflow

- **Pre-commit (`make hooks` / `make check-fast`):** Inspects changed paths and runs only matching fast checks (tools unit tests, schema validation, selective similarity gate, harness checks), keeping commits under a few seconds.
- **Pull requests ([`.github/workflows/pr-fast.yml`](.github/workflows/pr-fast.yml)):** Runs fast validation, package audits, and TypeScript / Rust / Python conformance harnesses.
- **Post-merge on `main` ([`.github/workflows/post-merge-heavy.yml`](.github/workflows/post-merge-heavy.yml)):** Runs heavy verification jobs in parallel — Lean 4 `lake build` + conformance export diff, Alloy 6, LibreOffice & Poppler differential checks + visual baselines, cross-language fuzzing, and the full similarity gate against all 18 manifest-verified normative sources (`tools/spec-manifest.json`).

## Upstream Normative Sources

Normative PDFs/HTMLs are **never committed**; `tools/src/fetch-specs.ts` downloads all 18 declared sources into gitignored `spec-cache/` and verifies SHA-256 digests against [tools/spec-manifest.json](tools/spec-manifest.json) for the similarity gate and spec-coverage report:

- **OOXML:** [ECMA-376 (5th ed.)](https://www.ecma-international.org/publications-and-standards/standards/ecma-376/) + Microsoft Open Specifications ([MS-OI29500], [MS-OE376], [MS-DOCX], [MS-XLSX], [MS-PPTX], [MS-ODRAWXML], [MS-OFFCRYPTO], [MS-OODF\*] on [Microsoft Learn](https://learn.microsoft.com/en-us/openspecs/office_standards/))
- **ODF:** [OASIS OpenDocument 1.3](https://docs.oasis-open.org/office/OpenDocument/v1.3/os/) & [1.4](https://docs.oasis-open.org/office/OpenDocument/v1.4/) + [LibreOffice ODF extensions](https://git.libreoffice.org/core/tree/schema/libreoffice)
- **PDF:** ISO 32000-1 (PDF 1.7) & ISO 32000-2 (PDF 2.0) + ISO 16684-1 (XMP) + PDF Association Arlington Model
- **OpenXPS:** [ECMA-388 (1st ed.)](https://www.ecma-international.org/publications-and-standards/standards/ecma-388/) + MS-XPS-1.0

## Contributing

Contributions are welcome across all layers — add or verify format facts (`facts/`), cross-format mappings (`mappings/`), Lean 4 proofs & conformance vectors (`formal/lean/`, `harness/`), Alloy models (`formal/alloy/`), or empirical compatibility findings from real documents (without committing copyrighted spec prose or binary files). Fork the repo, run `make check-fast` on your branch, and open a pull request — see [CONTRIBUTING.md](CONTRIBUTING.md) for the clean-room rules and full workflow.

## License

The entire repository (facts, pages, mappings, formal models, corpus fixtures, conformance vectors, and tooling) is licensed under the **Apache License, Version 2.0** (`Apache-2.0`) — see [LICENSE](LICENSE). Individual files intentionally omit per-file license headers or metadata fields.
