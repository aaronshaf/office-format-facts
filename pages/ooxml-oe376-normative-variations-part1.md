---
id: "ooxml/oe376-normative-variations-part1"
title: "MS-OE376 §2.1 normative variations — application rules through SpreadsheetML packaging (§2.1.1–§2.1.17)"
format: "Office vs ECMA-376 deltas (MS-OE376)"
elements: ["conformance","whitespace","float","comment authors","VML","oMath","signature","document setting","customizations","dialogsheet","externalLink","sort map","chartsheet","MapInfo","styles"]
facts: ["ooxml.oe376.conf.atomicWhitespaceNormalization","ooxml.oe376.conf.floatNonFiniteRejected","ooxml.oe376.conf.pmlCommentAuthorsPartModel","ooxml.oe376.conf.vmlShapeWithoutShapeData","ooxml.oe376.conf.mathOfficeRoots","ooxml.oe376.conf.signatureOfficeObjectId","ooxml.oe376.conf.wordDocumentSettingDefinition","ooxml.oe376.conf.wordSupplementalParts","ooxml.oe376.conf.wordMainDocumentContentType","ooxml.oe376.conf.smlToolbarAndCommentTargets","ooxml.oe376.conf.smlCustomPropertyOnWorksheet","ooxml.oe376.conf.smlDialogsheetPartRules","ooxml.oe376.conf.smlExternalLinkRoot","ooxml.oe376.conf.smlSortMapAndQueryOnTable","ooxml.oe376.conf.chartsheetVmlAndImages","ooxml.oe376.conf.customXmlMapInfoCasing","ooxml.oe376.conf.dialogsheetVmlAllowed","ooxml.oe376.conf.singleXmlCellsRoot","ooxml.oe376.conf.stylesPartNamespaceTypo","ooxml.oe376.conf.workbookContentTypeSuffix","ooxml.oe376.conf.worksheetImplicitSortAndQuery"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# MS-OE376 §2.1 normative variations (Part 1 fundamentals through SpreadsheetML)

**What a reader does with it:** Section 2.1 of MS-OE376 lists places where Word, Excel, and PowerPoint deviate from ECMA-376 Part 1. These facts summarize the packaging and markup rules that affect interoperability testing, validators, and viewers that must accept Office-produced OPC packages.

## Application conformance (§2.1.1)

`ooxml.oe376.conf.atomicWhitespaceNormalization` states that Office loads atomic attribute and element values as already trimmed. Consumers should not rewrite interior or edge whitespace on the assumption that Office will normalize it later.

`ooxml.oe376.conf.floatNonFiniteRejected` records that infinity and not-a-number tokens are rejected for double and float fields even though schema types allow them symbolically.

## Markup families (§2.1.2–§2.1.6)

Presentation comment storage keeps author metadata in a dedicated authors part (`ooxml.oe376.conf.pmlCommentAuthorsPartModel`). VML shape definitions omit the shapeData wrapper (`ooxml.oe376.conf.vmlShapeWithoutShapeData`). Equations use `oMath` and `oMathPara` roots (`ooxml.oe376.conf.mathOfficeRoots`). Digital signatures reserve the `idOfficeObject` object id (`ooxml.oe376.conf.signatureOfficeObjectId`). Word treats document settings as live document state, not only template defaults (`ooxml.oe376.conf.wordDocumentSettingDefinition`).

## Word supplemental parts (§2.1.7–§2.1.8)

`ooxml.oe376.conf.wordSupplementalParts` names the customization, attached-toolbar, and mail-merge recipient parts that Word adds beyond the base part inventory. `ooxml.oe376.conf.wordMainDocumentContentType` notes the longer `document.main` content type string used for the main document body in older Office builds.

## SpreadsheetML part graph (§2.1.9–§2.1.17)

Excel-specific toolbar parts, stricter dialogsheet targets, and per-worksheet custom property parts appear in `ooxml.oe376.conf.smlToolbarAndCommentTargets`, `ooxml.oe376.conf.smlCustomPropertyOnWorksheet`, and `ooxml.oe376.conf.smlDialogsheetPartRules`. External links use the `externalLink` root (`ooxml.oe376.conf.smlExternalLinkRoot`). Sort-map and query-table relationships have extra owners (`ooxml.oe376.conf.smlSortMapAndQueryOnTable`, `ooxml.oe376.conf.worksheetImplicitSortAndQuery`).

Chartsheets may relate to VML drawings and images (`ooxml.oe376.conf.chartsheetVmlAndImages`). Custom XML maps require the `MapInfo` root spelling (`ooxml.oe376.conf.customXmlMapInfoCasing`). Dialogsheets may still host VML overlays (`ooxml.oe376.conf.dialogsheetVmlAllowed`). Single-cell XML tables use the `singleXmlCells` root (`ooxml.oe376.conf.singleXmlCellsRoot`).

Office also keeps historical quirks: the styles part namespace typo (`ooxml.oe376.conf.stylesPartNamespaceTypo`) and the `sheet.main` workbook content type (`ooxml.oe376.conf.workbookContentTypeSuffix`).