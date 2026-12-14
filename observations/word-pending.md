# Pending Microsoft Word observations (do not edit)

Generated from `facts/*.json` entries with `needs` and linked page `tests:`.

| Fact ID | Fact Set | Subject | Needs | Linked Corpus Tests | Word build | Observed result |
|---|---|---|---|---|---|---|
| `dml.chart.pieAngles` | `dml-charts` | `c:firstSliceAng, c:explosion` | confirm default firstSliceAng and 3D pie tilt defaults in Microsoft Excel | `corpus/xlsx/alloy-dangling-chart.xlsx` |  |  |
| `dml.color.tintShade` | `dml-theme-colors` | `a:tint, a:shade` | confirm OOXML a:tint factor vs HLS luminance behavior across Word, Excel, and PowerPoint | `corpus/pptx/p04-theme-colors-gradients.pptx` |  |  |
| `mce.processContent` | `mce-compat` | `mc:ProcessContent, mc:MustUnderstand` | confirm mc:ProcessContent unwrap order around nested DrawingML shape wrappers in Microsoft Word | `corpus/docx/alloy-dup-fallback.docx`, `corpus/docx/t28-mc-alternate-content.docx` |  |  |
| `odf.draw.transformList` | `odf-draw-shapes-tables` | `draw:transform` | confirm combined rotation + flip sign equivalence against PowerPoint OOXML import in LibreOffice Impress | `corpus/odp/p03-shapes-group-table.odp` |  |  |
| `odf.math.fenced` | `odf-math` | `mfenced, mrow, annotation` | confirm StarMath annotation vs MathML tree edit precedence in LibreOffice Math round-trips | `corpus/odt/t27-math-equation.odt` |  |  |
| `opc.security.externalRels` | `opc-security-encryption` | `Relationship/@TargetMode='External'` | confirm enterprise Trust Center ExternalContent behavior in Microsoft Word and Excel | `corpus/docx/alloy-traversal-part.docx` |  |  |
| `pml.transition.advTm` | `pml-transitions-timing` | `p:transition/@advTm, p:transition/@advClick` | confirm interaction between p:transition/@advTm and manual click override in Microsoft PowerPoint | `corpus/pptx/alloy-dangling-slide-jump.pptx`, `corpus/pptx/p05-transitions-size-links.pptx` |  |  |
| `sml.validation.listFormula` | `sml-comments-validation` | `dataValidation[@type='list']/formula1, quoted list vs range` | confirm comma vs locale list separator handling in dataValidation formula1 in Microsoft Excel | `corpus/xlsx/alloy-bad-comment-author.xlsx`, `corpus/xlsx/s07-comments-validation-links.xlsx` |  |  |
| `sml.numFmt.sections` | `sml-formats-formulas` | `numFmt/@formatCode` | confirm locale currency bracket overrides in Microsoft Excel | `corpus/xlsx/s03-number-formats.xlsx`, `corpus/xlsx/s04-shared-formulas-names.xlsx` |  |  |
| `sml.formula.errorPropagation` | `sml-formulas-errors-arrays` | `left-to-right error precedence, IF/IFERROR suppression` | confirm short-circuit IFERROR and volatile evaluation order against circular references in Microsoft Excel | `corpus/xlsx/s06-errors-arrays-1904.xlsx` |  |  |
| `sml.cf.priorityStopIfTrue` | `sml-tables-filters-print` | `conditionalFormatting, cfRule/@priority, cfRule/@stopIfTrue` | confirm tie-breaking precedence in Microsoft Excel when distinct conditionalFormatting blocks assign identical priority integers to cfRule entries | `corpus/xlsx/s05-tables-filters-print.xlsx` |  |  |
| `sml.dates.epoch` | `sml-workbook-cells` | `workbookPr/@date1904` | confirm legacy serial 59/60 rendering outside Excel compatibility tests in Microsoft Excel | `corpus/xlsx/alloy-bad-sst-index.xlsx`, `corpus/xlsx/s01-cells-strings-formulas.xlsx`, `corpus/xlsx/s02-dates-booleans-merges.xlsx` |  |  |
| `wml.rPr.shd.precedence` | `wml-decorations-borders` | `w:highlight, w:shd` | confirm w:highlight vs w:shd precedence in Microsoft Word | `corpus/docx/t20-decorations-borders.docx` |  |  |
| `wml.drawing.srcRect` | `wml-drawings-images` | `a:srcRect` | confirm negative srcRect expansion padding in Microsoft Word | `corpus/docx/t19-inline-image-drawing.docx` |  |  |
| `wml.field.locked` | `wml-fields-basic` | `w:fldLock` | confirm locked-field display in Microsoft Word | `corpus/docx/t08-fldSimple.docx`, `corpus/docx/t10-complex-nested-field.docx` |  |  |
| `wml.rFonts.themePrecedence` | `wml-fonts-scripts` | `w:rFonts` | confirm w:rFonts theme vs literal precedence edge cases in Microsoft Word | `corpus/docx/alloy-missing-theme.docx`, `corpus/docx/t23-fonts-scripts.docx` |  |  |
| `wml.bookmark.internal` | `wml-links-notes` | `w:bookmarkStart` | confirm hidden underscore bookmark visibility in Microsoft Word | `corpus/docx/t17-hyperlinks-bookmarks.docx`, `corpus/docx/t18-footnotes-endnotes.docx` |  |  |
| `wml.lvl.start` | `wml-numbering-basic` | `w:start` | confirm omitted w:start default in Microsoft Word | `corpus/docx/t09-numbered-list.docx`, `corpus/docx/t12-numbering-override.docx` |  |  |
| `wml.numRestart` | `wml-numbering-basic` | `w:numRestart` | confirm footnote/endnote boundary restart behavior in Microsoft Word | `corpus/docx/t09-numbered-list.docx`, `corpus/docx/t12-numbering-override.docx` |  |  |
| `wml.pPr.spacing.collapse` | `wml-paragraph-layout` | `w:spacing, w:contextualSpacing` | confirm contextualSpacing with borders in Microsoft Word | `corpus/docx/t15-paragraph-indents-spacing.docx`, `corpus/docx/t16-page-break-keep.docx` |  |  |
| `wml.szCs.independent` | `wml-paragraph-run-basic` | `w:szCs` | confirm in Microsoft Word | `corpus/docx/t02-bold-italic.docx`, `corpus/docx/t03-onoff-values.docx`, `corpus/docx/t04-sizes.docx`, `corpus/docx/t05-toggle-styles.docx` |  |  |
| `wml.toggle.xor` | `wml-paragraph-run-basic` | `w:b, w:i` | confirm in Microsoft Word | `corpus/docx/t02-bold-italic.docx`, `corpus/docx/t03-onoff-values.docx`, `corpus/docx/t04-sizes.docx`, `corpus/docx/t05-toggle-styles.docx` |  |  |
| `wml.del.paraBreak` | `wml-revisions-comments` | `w:pPr/w:rPr/w:del` | confirm deleted paragraph-mark merge rendering in Microsoft Word | `corpus/docx/t21-revisions-comments.docx` |  |  |
| `wml.headerFooter.inherit` | `wml-sections-pages` | `w:headerReference, w:footerReference` | confirm empty-header inheritance break in Microsoft Word | `corpus/docx/t13-page-layout-landscape.docx`, `corpus/docx/t14-headers-footers-titlepg.docx` |  |  |
| `wml.compat.mode` | `wml-settings-metadata` | `w:compat/w:compatSetting[@w:name='compatibilityMode']` | confirm compatibilityMode 11 vs 12 vs 15 edge behavior in Microsoft Word | `corpus/docx/t26-doc-defaults-meta.docx` |  |  |
| `wml.trPr.tblHeader` | `wml-tables-advanced` | `w:trPr/w:tblHeader` | confirm non-contiguous tblHeader handling in Microsoft Word | `corpus/docx/t25-advanced-tables.docx` |  |  |
| `wml.sym` | `wml-tabs-breaks` | `w:sym` | confirm Private Use Area F0xx remapping for Symbol/Wingdings in Microsoft Word | `corpus/docx/t22-tabs-breaks-spaces.docx` |  |  |
