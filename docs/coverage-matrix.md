# Coverage Matrix

Current coverage summary across **OOXML** (`docx`, `xlsx`, `pptx`) and **ODF** (`odt`, `ods`, `odp`), aligned with `pages/_generated_inventory.md` (**73 fact sets / 922 facts / 36 mappings / 74 pages / 37 conformance suites (418 cases) / 32 Alloy models / 96 paired corpus fixtures + 32 Alloy fixtures**).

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

## Cross-check automation

- **Schema, bundle, package & referential integrity**: `node tools/dist/validate-facts.js` (`make validate-json`) validates every JSON/mapping/frontmatter file, checks Alloy `.gitignore` rules, zero orphaned facts/corpus files, and doc hygiene; `--check-bundle` verifies `dist/office-format-facts.bundle.json` SHA-256 and counts; `validate-corpus-packages.js` audits all 96 paired OOXML/ODF archives (`[Content_Types].xml`, `.rels` targets, uncompressed `mimetype`, and ODF `manifest.xml`).
- **Lean proofs**: `cd formal/lean && lake build` compiles all Lean modules plus checks `SanityMustFail.lean` rejection.
- **Harnesses**: Rust (`cargo test` + `cargo run`) and TypeScript (`tsc` + `node --test` + `npm run check`) both dynamically load every suite in `conformance/*.json`.
- **Differential verification**: `node tools/dist/libreoffice-differential.js` verifies `t01`–`t29` (`docx` + `odt`) against headless LibreOffice Writer (`fodt`), cross-verifies paired `s01`–`s10` (`xlsx` ↔ `ods`) and `p01`–`p09` (`pptx` ↔ `odp`), and optionally checks `fods`/`fodp` when LibreOffice Calc/Impress are installed.
