# Pending Microsoft Word observations (do not edit)

Generated from `facts/*.json` entries with `needs` and linked page `tests:`.
Regenerate with `node tools/dist/facts-to-pages.js`; the triage log below is maintained in `tools/src/facts-to-pages.ts`.

## Resolved in Wave 6C triage (4 items)

Resolved by Open Specifications text in `spec-cache/gate-text`; `needs` removed from the fact.

| Fact ID | Evidence | Rule recorded |
|---|---|---|
| `wml.toggle.xor` | MS-OI29500 §2.1.230(a) | Word toggle-property resolution across style levels; document default true flips on even count of false levels. |
| `wml.field.locked` | MS-OI29500 fldLock attribute text | Locked field contents remain the cached result regardless of recalculation. |
| `wml.drawing.srcRect` | MS-OI29500 §2.1.1307(a) | Negative srcRect percentage is an outset in Office only when the blip is not tiled. |
| `sml.xf.styleInheritance` | MS-OI29500 §2.1.721(e) | Omitted apply* flag on cellXfs defaults to false, so the xf follows its cellStyleXfs parent. |

## Remaining Microsoft Word-Only Proprietary Ambiguities (24 items)

Behavior that only Word desktop/web builds can confirm; neither MS-OI29500, MS-OE376, MS-DOCX, ECMA-376 nor LibreOffice settles it.

| Fact ID | Fact Set | Subject | Needs | Linked Corpus Tests | Word build | Observed result |
|---|---|---|---|---|---|---|
| `mce.processContent` | `mce-compat` | `mc:ProcessContent, mc:MustUnderstand` | confirm mc:ProcessContent unwrap order around nested DrawingML shape wrappers in Microsoft Word | `corpus/docx/alloy-dup-fallback.docx`, `corpus/docx/t28-mc-alternate-content.docx` |  |  |
| `wml.rFonts.themePrecedence` | `wml-fonts-scripts` | `w:rFonts` | confirm w:rFonts theme vs literal precedence edge cases in Microsoft Word | `corpus/docx/alloy-missing-theme.docx`, `corpus/docx/t23-fonts-scripts.docx` |  |  |
| `wml.sdt.locking` | `wml-forms-controls` | `w:sdtPr/w:lock, w:sdtPr/w:showingPlcHdr` | confirm w14:checkbox glyph fallback and showingPlcHdr styling precedence in Microsoft Word | `corpus/docx/alloy-dup-sdt-id.docx`, `corpus/docx/t29-form-controls.docx` |  |  |
| `wml.bookmark.internal` | `wml-links-notes` | `w:bookmarkStart` | confirm hidden underscore bookmark visibility in Microsoft Word | `corpus/docx/t17-hyperlinks-bookmarks.docx`, `corpus/docx/t18-footnotes-endnotes.docx` |  |  |
| `wml.docxExt.stylesWithEffectsPart` | `wml-modern-sdt-conflicts-settings` | `stylesWithEffects part, Style Definitions part` | Confirm the content type string, relationship type, and target name from MS-OI29500 or from Word-produced output before a writer emits this part. | — |  |  |
| `wml.docxExt.sdtPrExtensionChildren` | `wml-modern-sdt-conflicts-settings` | `w:sdtPr extension children` | Check which spelling Word writes before relying on either form. | — |  |  |
| `wml.docxExt.webExtensionCreatedVsLinked` | `wml-modern-sdt-conflicts-settings` | `w15:webExtensionCreated, w15:webExtensionLinked` | The web extension definition is referenced from MS-DOCX but lives outside the cached text, so its structure is not covered here. | — |  |  |
| `wml.docxExt.storeItemChecksum` | `wml-modern-sdt-conflicts-settings` | `w:dataBinding/w16sdtdh:storeItemChecksum` | The staleness reading is an inference from the checksum definition, not a rule stated in the spec. | — |  |  |
| `wml.lvl.start` | `wml-numbering-basic` | `w:start` | confirm omitted w:start default in Microsoft Word | `corpus/docx/t09-numbered-list.docx`, `corpus/docx/t12-numbering-override.docx` |  |  |
| `wml.numRestart` | `wml-numbering-basic` | `w:numRestart` | confirm footnote/endnote boundary restart behavior in Microsoft Word | `corpus/docx/t09-numbered-list.docx`, `corpus/docx/t12-numbering-override.docx` |  |  |
| `wml.pPr.spacing.collapse` | `wml-paragraph-layout` | `w:spacing, w:contextualSpacing` | confirm contextualSpacing with borders in Microsoft Word | `corpus/docx/t15-paragraph-indents-spacing.docx`, `corpus/docx/t16-page-break-keep.docx` |  |  |
| `wml.pPr.lineHeight.fontMetrics` | `wml-paragraph-layout` | `w:spacing/@w:line, w:spacing/@w:lineRule` | confirm OS/2 vs hhea metric selection across macOS and Windows Word builds | `corpus/docx/t15-paragraph-indents-spacing.docx`, `corpus/docx/t16-page-break-keep.docx` |  |  |
| `wml.pPr.lineHeight.leadingDistribution` | `wml-paragraph-layout` | `w:spacing/@w:lineRule='auto', w:spacing/@w:lineRule='exact'` | confirm exact baseline offset vs font descent across Word 2016+ and Word for the Web | `corpus/docx/t15-paragraph-indents-spacing.docx`, `corpus/docx/t16-page-break-keep.docx` |  |  |
| `wml.pPr.lineHeight.inlineAndVertAlign` | `wml-paragraph-layout` | `wp:inline, w:vertAlign, w:position, w:spacing/@w:lineRule` | confirm inline image extra-leading addition under w:lineRule='auto' (>240) in Microsoft Word | `corpus/docx/t15-paragraph-indents-spacing.docx`, `corpus/docx/t16-page-break-keep.docx` |  |  |
| `wml.szCs.independent` | `wml-paragraph-run-basic` | `w:szCs` | confirm in Microsoft Word whether an absent w:szCs inherits w:sz for runs using cs or rtl (MS-OI29500 §2.1.99(a) covers only which runs use the complex-script size) | `corpus/docx/t02-bold-italic.docx`, `corpus/docx/t03-onoff-values.docx`, `corpus/docx/t04-sizes.docx`, `corpus/docx/t05-toggle-styles.docx` |  |  |
| `wml.del.paraBreak` | `wml-revisions-comments` | `w:pPr/w:rPr/w:del` | confirm deleted paragraph-mark merge rendering in Microsoft Word | `corpus/docx/t21-revisions-comments.docx` |  |  |
| `wml.headerFooter.inherit` | `wml-sections-pages` | `w:headerReference, w:footerReference` | confirm in Microsoft Word whether a present but empty header/footer part breaks inheritance (omitted-slot and titlePg fallback to the previous section are documented in MS-OI29500 §2.1.298(b) and §2.1.299(b)) | `corpus/docx/t13-page-layout-landscape.docx`, `corpus/docx/t14-headers-footers-titlepg.docx` |  |  |
| `wml.compat.mode` | `wml-settings-metadata` | `w:compat/w:compatSetting[@w:name='compatibilityMode']` | confirm compatibilityMode 11 vs 12 vs 15 edge behavior in Microsoft Word | `corpus/docx/t26-doc-defaults-meta.docx` |  |  |
| `wml.sym` | `wml-tabs-breaks` | `w:sym` | confirm Private Use Area F0xx remapping for Symbol/Wingdings in Microsoft Word | `corpus/docx/t22-tabs-breaks-spaces.docx` |  |  |
| `wml.wordExt.compatUsePre2018iOSMacLayout` | `wml-word-extensions-2015-2026` | `w:compat/w:compatSetting[name=usePre2018iOSMacLayout]` | The element name says pre-2018 while the body text describes pre-2025 metrics. Confirm the intended year before implementing. | — |  |  |
| `wml.wordExt.numFmtStringExtensions` | `wml-word-extensions-2015-2026` | `w:numFmt/@w:val extension strings` | The cached text extraction does not cleanly separate the two columns of the first table. Confirm token-to-sample pairs against the source document before implementing. | — |  |  |
| `wml.wordExt.durableIdOnNumbering` | `wml-word-extensions-2015-2026` | `w16cid:durableId` | The spec types the same attribute on the same host twice, once as hexadecimal and once as decimal. Confirm which form Word writes before choosing a parser. | — |  |  |
| `wml.wordExt.textFillAndOutlineEffects` | `wml-word-extensions-2015-2026` | `w14:textFill, w14:textOutline, CT_FillTextEffect, CT_TextOutlineEffect` | The spec states that an empty textOutline uses a bevel join. Verify that default against Word output. | — |  |  |
| `wml.wordExt.commentEntityInfo` | `wml-word-extensions-2015-2026` | `w16cei:commentEntityInfo, CT_CommentEntityInfo` | The cached MS-DOCX text does not name the parent element of commentEntityInfo and does not list entityType values. Confirm placement against a Word-produced sample before writing. | — |  |  |

## Remaining ambiguities in other applications and viewers (21 items)

Excel, PowerPoint, ODF/LibreOffice and PDF viewer questions. Not Word-specific; listed here so they are not mistaken for Word-only items.

| Fact ID | Fact Set | Subject | Needs | Linked Corpus Tests | Word build | Observed result |
|---|---|---|---|---|---|---|
| `dml.chart.pieAngles` | `dml-charts` | `c:firstSliceAng, c:explosion` | confirm 3D pie view3D tilt defaults in Microsoft Excel | `corpus/xlsx/alloy-dangling-chart.xlsx`, `corpus/xlsx/s09-views-outlines-chart.xlsx` |  |  |
| `dml.line.arrows` | `dml-connectors-lines` | `a:headEnd, a:tailEnd` | confirm exact arrowhead geometry scaling multipliers for sm/med/lg in Microsoft PowerPoint | `corpus/pptx/alloy-dangling-connector.pptx`, `corpus/pptx/p08-connectors-lines-arrows.pptx` |  |  |
| `dml.oi29500TextBody.tblDimensionAndRowCellCounts` | `dml-oi29500-text-body` | `tbl (row count), tblGrid/gridCol (column count), tr/tc (cells per row)` | confirm whether Office accepts a one-column table; the tr note's lower bound reads greater than 1, while the tbl and tblGrid notes allow greater than 0 | — |  |  |
| `dml.group.nestedComposition` | `dml-shapes-transforms` | `p:grpSp/p:grpSpPr/a:xfrm, wpg:grpSp/wpg:grpSpPr/a:xfrm, xdr:grpSp/xdr:grpSpPr/a:xfrm` | confirm stroke width scaling under anisotropic parent group stretch in PowerPoint | `corpus/pptx/p03-shapes-group-table.pptx` |  |  |
| `dml.color.tintShade` | `dml-theme-colors` | `a:tint, a:shade` | confirm OOXML a:tint factor vs HLS luminance behavior across Word, Excel, and PowerPoint | `corpus/pptx/p04-theme-colors-gradients.pptx`, `corpus/pptx/p09-fmtscheme-sysclr-geom.pptx` |  |  |
| `dml.color.modifierPipeline` | `dml-theme-colors` | `a:lumMod, a:lumOff, a:satMod, a:alphaMod, a:comp, a:inv` | confirm a:inv/a:comp space in Office apps | `corpus/pptx/p04-theme-colors-gradients.pptx`, `corpus/pptx/p09-fmtscheme-sysclr-geom.pptx` |  |  |
| `opc.security.externalRels` | `opc-security-encryption` | `Relationship/@TargetMode='External'` | confirm enterprise Trust Center ExternalContent behavior in Microsoft Word and Excel | `corpus/docx/alloy-traversal-part.docx` |  |  |
| `pdf.fonts.danglingResourceName` | `pdf-fonts-encoding` | `Tf, Resources /Font` | record Acrobat and pdf.js fallback for a missing Tf font (Poppler 24.02 skips the run without substituting a face) | `corpus/pdf/alloy-pdf-dangling-resource.pdf`, `corpus/pdf/d04-fonts-encoding.pdf` |  |  |
| `pdf.graphics.initialCTM` | `pdf-graphics-ctm` | `initial CTM, UserUnit, Rotate` | confirm Acrobat and pdf.js CropBox vs MediaBox initial CTM (Poppler 24.02 pdfinfo reports CropBox as page size; pdftoppm rasters MediaBox) | `corpus/pdf/d03-graphics-ctm.pdf` |  |  |
| `pdf.syntax.repairScan` | `pdf-syntax-xref` | `N G obj, trailer, startxref` | compare rebuild rules across at least two viewers on a stale-startxref file before recommending one behavior | `corpus/pdf/alloy-pdf-bad-xref.pdf`, `corpus/pdf/d01-syntax-xref.pdf` |  |  |
| `pml.comments.authorKey` | `pml-comments-shows` | `p:cm/@authorId, p:cmAuthor/@id, p:pos` | confirm PowerPoint p:pos coordinate scaling (eighth-point vs EMU) across revisions | `corpus/pptx/alloy-bad-slide-comment-author.pptx`, `corpus/pptx/p07-comments-customshow.pptx` |  |  |
| `dml.bodyPr.autofit` | `pml-layout-text-hf` | `a:bodyPr, a:noAutofit, a:normAutofit, a:spAutoFit` | confirm a:normAutofit fontScale floor and line-spacing reduction clamping in Microsoft PowerPoint | `corpus/pptx/alloy-missing-layout.pptx`, `corpus/pptx/p06-hidden-hf-bullets.pptx` |  |  |
| `pml.transition.advTm` | `pml-transitions-timing` | `p:transition/@advTm, p:transition/@advClick` | confirm interaction between p:transition/@advTm and manual click override in Microsoft PowerPoint | `corpus/pptx/alloy-dangling-slide-jump.pptx`, `corpus/pptx/p05-transitions-size-links.pptx` |  |  |
| `sml.validation.listFormula` | `sml-comments-validation` | `dataValidation[@type='list']/formula1, quoted list vs range` | confirm comma vs locale list separator handling in dataValidation formula1 in Microsoft Excel | `corpus/xlsx/alloy-bad-comment-author.xlsx`, `corpus/xlsx/s07-comments-validation-links.xlsx` |  |  |
| `sml.numFmt.sections` | `sml-formats-formulas` | `numFmt/@formatCode` | confirm locale currency bracket overrides in Microsoft Excel | `corpus/xlsx/s03-number-formats.xlsx`, `corpus/xlsx/s04-shared-formulas-names.xlsx` |  |  |
| `sml.formula.errorPropagation` | `sml-formulas-errors-arrays` | `left-to-right error precedence, IF/IFERROR suppression` | confirm short-circuit IFERROR and volatile evaluation order against circular references in Microsoft Excel | `corpus/xlsx/s06-errors-arrays-1904.xlsx` |  |  |
| `sml.headerFooter.sections` | `sml-page-setup-breaks` | `headerFooter, oddHeader, oddFooter, evenHeader, firstHeader` | confirm Microsoft Excel parsing order when &L, &C, or &R section markers repeat within one headerFooter string | `corpus/xlsx/alloy-invalid-break-span.xlsx`, `corpus/xlsx/s10-page-setup-breaks.xlsx` |  |  |
| `sml.pivot.cachedGrid` | `sml-pivottables` | `sheetData materialized cells, pivotCacheRecords` | confirm refreshOnLoad cache invalidation and missing-record fallback behavior in Microsoft Excel | `corpus/xlsx/alloy-missing-pivot-cache.xlsx`, `corpus/xlsx/s08-pivottable-datapilot.xlsx` |  |  |
| `sml.cf.priorityStopIfTrue` | `sml-tables-filters-print` | `conditionalFormatting, cfRule/@priority, cfRule/@stopIfTrue` | confirm tie-breaking precedence in Microsoft Excel when distinct conditionalFormatting blocks assign identical priority integers to cfRule entries | `corpus/xlsx/s05-tables-filters-print.xlsx` |  |  |
| `sml.sizing.columns` | `sml-views-outlines` | `col/@min, col/@max, col/@width, col/@customWidth` | confirm Normal-font zero-digit width rounding and defaultRowHeight auto-sizing in Microsoft Excel | `corpus/xlsx/alloy-invalid-outline-level.xlsx`, `corpus/xlsx/s09-views-outlines-chart.xlsx` |  |  |
| `sml.dates.epoch` | `sml-workbook-cells` | `workbookPr/@date1904` | confirm legacy serial 59/60 rendering outside Excel compatibility tests in Microsoft Excel | `corpus/xlsx/alloy-bad-sst-index.xlsx`, `corpus/xlsx/s01-cells-strings-formulas.xlsx`, `corpus/xlsx/s02-dates-booleans-merges.xlsx` |  |  |
