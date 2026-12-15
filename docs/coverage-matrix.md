# Coverage Matrix

Current coverage summary across **OOXML** (`docx`, `xlsx`, `pptx`), **ODF** (`odt`, `ods`, `odp`), and **PDF** (`pdf`, ISO 32000-1/2), aligned with `pages/_generated_inventory.md` (**101 fact sets / 1,315 facts / 36 mappings / 102 pages / 46 conformance suites (493 cases) / 40 Alloy models / 116 positive corpus fixtures (96 OOXML/ODF + 20 PDF) + 40 Alloy fixtures**).

## Domain matrix

| Domain | OOXML facts & page | ODF facts & page | Mapping | Lean module & suite | Alloy model | Corpus fixtures |
|---|---|---|---|---|---|---|
| Foundations: packaging & units | `opc-packaging`, `units-measures` | `opc-packaging`, `units-measures` | `opc-packaging` | `Units.lean` (`units.json`), `OPC.lean` (`opc.json`) | `packaging.als`, `odf_manifest.als` | `t01`, `t03`, `t04`, `alloy-dup-relids.docx`, `alloy-odf-missing-manifest.odt` |
| Styles & basic runs | `style-resolution`, `wml-paragraph-run` | `odf-text-p-span` | `run-formatting` | `StyleResolution.lean` (`style-resolution.json`), `Mapping.lean` | `styles.als` | `t01`–`t05`, `alloy-dangling-basedon.docx` |
| Word tables (core) | `wml-tables` | `odf-tables` | `tables` | `Tables.lean` (`tables.json`) | `word_tables.als` | `t06`, `t07`, `t11`, `alloy-table-grid-overflow.docx` |
| Word tables (advanced) | `wml-tables-advanced` | `odf-tables-advanced` | `tables-advanced` | `AdvancedTables.lean` (`tables-advanced.json`) | — | `t25` |
| Settings, metadata & defaults | `wml-settings-metadata` | `odf-settings-metadata` | `settings-metadata` | `SettingsMetadata.lean` (`settings-metadata.json`) | — | `t26` |
| Word fields | `wml-fields` | `odf-fields` | `fields` | `Fields.lean` (`fields.json`) | `fields.als` | `t08`, `t10`, `alloy-unclosed-field.docx` |
| Word numbering & lists | `wml-numbering` | `odf-numbering` | `numbering` | `Numbering.lean` (`numbering.json`) | `numbering.als` | `t09`, `t12`, `alloy-dangling-abstractnum.docx` |
| Page layouts & headers/footers | `wml-sections-pages` | `odf-page-layout` | `page-layout` | `PageLayout.lean` (`page-layout.json`) | `sections.als` | `t13`, `t14`, `alloy-missing-header-target.docx` |
| Paragraph layout & pagination | `wml-paragraph-layout` | `odf-paragraph-layout` | `paragraph-layout` | `ParagraphLayout.lean` (`paragraph-layout.json`) | — | `t15`, `t16` |
| Links, bookmarks & notes | `wml-links-notes` | `odf-links-notes` | `links-notes` | `LinksNotes.lean` (`links-notes.json`) | `bookmarks.als`, `notes.als` | `t17`, `t18`, `alloy-lonely-bookmark.docx`, `alloy-dangling-footnote.docx` |
| Drawings & frames | `wml-drawings-images` | `odf-frames-images` | `drawings-images` | `Drawings.lean` (`drawings.json`) | `drawings.als` | `t19`, `alloy-dangling-blip.docx` |
| Decorations, colors & borders | `wml-decorations-borders` | `odf-decorations-borders` | `decorations-borders` | `DecorationsBorders.lean` (`decorations-borders.json`) | — | `t20` |
| Revisions & comments | `wml-revisions-comments` | `odf-revisions-comments` | `revisions-comments` | `RevisionsComments.lean` (`revisions-comments.json`) | `comments.als` | `t21`, `alloy-dangling-comment.docx` |
| Tabs, spaces, hyphens & breaks | `wml-tabs-breaks` | `odf-tabs-breaks` | `tabs-breaks` | `TabsBreaks.lean` (`tabs-breaks.json`) | — | `t22` |
| Fonts, themes & scripts | `wml-fonts-scripts` | `odf-fonts-scripts` | `fonts-scripts` | `FontsScripts.lean` (`fonts-scripts.json`) | `fonts.als` | `t23`, `alloy-missing-theme.docx` |
| Columns, BiDi, headings & SDTs | `wml-columns-bidi-sdt` | `odf-columns-bidi-sections` | `columns-bidi-sdt` | `ColumnsBidiSdt.lean` (`columns-bidi-sdt.json`) | — | `t24` |
| Forms, `ffData` & SDT content controls | `wml-forms-controls` | `odf-forms-controls` | `forms-controls` | `FormControls.lean` (`form-controls.json`) | `sdt_controls.als` | `t29`, `alloy-dup-sdt-id.docx` |
| Spreadsheets: workbook & cells | `sml-workbook-cells` | `odf-spreadsheet-cells` | `spreadsheet-cells` | `Spreadsheets.lean` (`spreadsheet-cells.json`) | `spreadsheets.als`, `sheet_merges.als` | `s01`, `s02`, `alloy-bad-sst-index.xlsx`, `alloy-overlapping-merges.xlsx` |
| Spreadsheets: formats, formulas & panes | `sml-formats-formulas` | `odf-spreadsheet-formats` | `spreadsheet-formats` | `SpreadsheetFormats.lean` (`spreadsheet-formats.json`) | `sheet_styles.als` | `s03`, `s04`, `alloy-bad-cellxf-index.xlsx` |
| Spreadsheets: tables, filters, CF & print | `sml-tables-filters-print` | `odf-spreadsheet-tables-filters` | `spreadsheet-tables-filters` | `SpreadsheetTablesFilters.lean` (`spreadsheet-tables-filters.json`) | `sheet_tables.als` | `s05`, `alloy-dup-table-column-id.xlsx` |
| Spreadsheets: OpenFormula errors, arrays & 1904 | `sml-formulas-errors-arrays` | `odf-openformula-errors-arrays` | `formulas-errors-arrays` | `FormulaSemantics.lean` (`formula-semantics.json`) | — | `s06` |
| Spreadsheets: comments, validation, protection & links | `sml-comments-validation` | `odf-spreadsheet-annotations-validation` | `spreadsheet-validation-comments` | `SpreadsheetValidation.lean` (`spreadsheet-validation.json`) | `sheet_comments.als` | `s07`, `alloy-bad-comment-author.xlsx` |
| Spreadsheets: PivotTables & DataPilot | `sml-pivottables` | `odf-datapilot` | `spreadsheet-pivottables` | `PivotTables.lean` (`spreadsheet-pivottables.json`) | `pivot_caches.als` | `s08`, `alloy-missing-pivot-cache.xlsx` |
| Spreadsheets: views, outlines & sizing | `sml-views-outlines` | `odf-spreadsheet-views-outlines` | `spreadsheet-views-outlines` | `SpreadsheetViewsOutlines.lean` (`spreadsheet-views-outlines.json`) | `sheet_outlines.als` | `s09`, `alloy-invalid-outline-level.xlsx` |
| Spreadsheets: page setup, headers & breaks | `sml-page-setup-breaks` | `odf-spreadsheet-page-setup-breaks` | `spreadsheet-page-setup-breaks` | `SpreadsheetPageSetup.lean` (`spreadsheet-page-setup.json`) | `sheet_breaks.als` | `s10`, `alloy-invalid-break-span.xlsx` |
| Presentations: slides & placeholders | `pml-slides-placeholders` | `odf-presentation-slides` | `presentation-slides` | `Presentations.lean` (`presentation-slides.json`) | `presentations.als` | `p01`, `p02`, `alloy-dangling-slide.pptx` |
| Presentations: transitions, timing & jumps | `pml-transitions-timing` | `odf-presentation-transitions` | `presentation-transitions` | `PresentationTransitions.lean` (`presentation-transitions.json`) | `slide_links.als` | `p05`, `alloy-dangling-slide-jump.pptx` |
| Presentations: hidden slides, H/F, autofit & bullets | `pml-layout-text-hf` | `odf-presentation-layout-text-hf` | `presentation-layout-text` | `PresentationTextLayout.lean` (`presentation-text-layout.json`) | `slide_masters.als` | `p06`, `alloy-missing-layout.pptx` |
| Presentations: comments, custom shows & playback | `pml-comments-shows` | `odf-presentation-comments-shows` | `presentation-comments-shows` | `PresentationCommentsShows.lean` (`presentation-comments-shows.json`) | `slide_comments.als` | `p07`, `alloy-bad-slide-comment-author.pptx` |
| Presentations: transforms, groups & slide tables | `dml-shapes-transforms` | `odf-draw-shapes-tables` | `drawing-transforms` | `DrawingTransforms.lean` (`drawing-transforms.json`) | `slide_tables.als` | `p03`, `alloy-mismatched-tblgrid.pptx` |
| Presentations: connectors, lines & arrowheads | `dml-connectors-lines` | `odf-draw-connectors-lines` | `connectors-lines` | `ConnectorsLines.lean` (`connectors-lines.json`) | `slide_connectors.als` | `p08`, `alloy-dangling-connector.pptx` |
| Theme colors, tint/shade & gradients | `dml-theme-colors` | `odf-colors-gradients` | `theme-colors` | `ThemeColors.lean` (`theme-colors.json`) | `theme_colors.als` | `p04`, `p09`, `alloy-missing-clrmap-slot.pptx` |
| Charts: caches, axes & pie orientation | `dml-charts` | `odf-charts` | `charts` | `Charts.lean` (`charts.json`) | `charts.als` | `s09`, `alloy-dangling-chart.xlsx` |
| Math: OMML ↔ MathML equations | `omml-math` | `odf-math` | `math-equations` | `MathEquations.lean` (`math-equations.json`) | `math_delims.als` | `t27`, `alloy-empty-omml-frac.docx` |
| Security, encryption & path traversal | `opc-security-encryption` | `odf-security-encryption` | `security-packaging` | `SecurityPackaging.lean` (`security-packaging.json`) | `encryption.als` | `alloy-traversal-part.docx` |
| Markup compatibility & foreign fallback | `mce-compat` | `odf-foreign-fallback` | `markup-compat` | `MarkupCompat.lean` (`markup-compat.json`) | `markup_compat.als` | `t28`, `alloy-dup-fallback.docx` |

## PDF 1.7 / PDF 2.0 (ISO 32000-1 / ISO 32000-2) matrix

| Domain | PDF facts & page | Lean module & suite | Alloy model | Corpus fixtures |
|---|---|---|---|---|
| Syntax, xref & incremental updates | `pdf-syntax-xref` | `PdfSyntaxXref.lean` (`pdf-syntax-xref.json`) | `pdf_xref.als` | `d01`, `alloy-pdf-bad-xref.pdf` |
| Page tree, boxes, rotation & UserUnit | `pdf-pages-boxes` | `PdfPagesBoxes.lean` (`pdf-pages-boxes.json`) | `pdf_pagetree.als` | `d02`, `alloy-pdf-cyclic-pages.pdf` |
| Graphics state, paths & CTM | `pdf-graphics-ctm` | `PdfGraphicsCtm.lean` (`pdf-graphics-ctm.json`) | — | `d03` |
| Fonts, encodings & ToUnicode CMaps | `pdf-fonts-encoding` | `PdfFontsSecurity.lean` (`pdf-fonts-security.json`) | `pdf_resources.als` | `d04`, `alloy-pdf-dangling-resource.pdf` |
| Text operators & extraction | `pdf-text-operators` | `PdfFontsSecurity.lean` (`pdf-fonts-security.json`) | — | `d05` |
| Colors, ICC & transparency/blend modes | `pdf-colors-transparency` | `PdfGraphicsCtm.lean` (`pdf-graphics-ctm.json`) | — | `d06` |
| Streams, filters, predictors & images | `pdf-streams-filters-images` | `PdfGraphicsCtm.lean` (`pdf-graphics-ctm.json`) | — | `d07` |
| Annotations, outlines & navigation | `pdf-annotations-navigation` | — | — | `d08` |
| AcroForms & encryption/permissions | `pdf-forms-security` | `PdfFontsSecurity.lean` (`pdf-fonts-security.json`) | `pdf_encrypt.als` | `d09`, `alloy-pdf-invalid-encrypt.pdf` |
| Tagged PDF & structure tree | `pdf-tagged-structure` | — | — | `d10` |
| Document metadata, trees & file specs | `pdf-document-metadata-files` | `PdfPatternsOcgSig.lean` (`pdf-patterns-ocg-sig.json`) | — | `d01`, `d08` |
| Patterns, shadings, Form XObjects & OCG | `pdf-patterns-shadings-ocg` | `PdfPatternsOcgSig.lean` (`pdf-patterns-ocg-sig.json`) | `pdf_ocg.als` | `d06`, `alloy-pdf-dangling-ocg.pdf` |
| Digital signatures, DocMDP & DSS/LTV | `pdf-signatures-dss` | `PdfPatternsOcgSig.lean` (`pdf-patterns-ocg-sig.json`) | — | `d09` |
| Prepress, OutputIntents & print production | `pdf-prepress-outputintents` | — | — | `d06`, `d10` |

## Cross-check automation

- **Schema, bundle, package & referential integrity**: `node tools/dist/validate-facts.js` (`make validate-json`) validates every JSON/mapping/frontmatter file, checks Alloy `.gitignore` rules, zero orphaned facts/corpus files, and doc hygiene; `--check-bundle` verifies `dist/office-format-facts.bundle.json` SHA-256 and counts; `validate-corpus-packages.js` audits all 96 paired OOXML/ODF archives (`[Content_Types].xml`, `.rels` targets, uncompressed `mimetype`, and ODF `manifest.xml`).
- **Lean proofs**: `cd formal/lean && lake build` compiles all Lean modules plus checks `SanityMustFail.lean` rejection.
- **Harnesses**: Rust (`cargo test` + `cargo run`) and TypeScript (`tsc` + `node --test` + `npm run check`) both dynamically load every suite in `conformance/*.json`.
- **Differential verification**: `node tools/dist/libreoffice-differential.js` verifies `t01`–`t29` (`docx` + `odt`) against headless LibreOffice Writer (`fodt`), cross-verifies paired `s01`–`s10` (`xlsx` ↔ `ods`) and `p01`–`p09` (`pptx` ↔ `odp`), and optionally checks `fods`/`fodp` when LibreOffice Calc/Impress are installed.
