---
id: "sml/xlsx-rich-value-service-custom-function-types"
title: "SpreadsheetML Python, primitive metadata, and JavaScript function rich values (MS-XLSX §2.3.6.1.12–§2.3.6.1.14)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["_python", "_primitivewithmetadata", "_javascriptcustomfunctionreference", "externalCodeService", "CT_RichValueFallback"]
facts: ["sml.xlsxRichSvc.overview","sml.xlsxRichSvc.pythonObjectType","sml.xlsxRichSvc.pythonRequiredKeys","sml.xlsxRichSvc.pythonOptionalKeys","sml.xlsxRichSvc.pythonKeyFlags","sml.xlsxRichSvc.externalCodeServiceExt","sml.xlsxRichSvc.primitiveWithMetadataType","sml.xlsxRichSvc.primitiveFallbackBinding","sml.xlsxRichSvc.primitiveKeyFlags","sml.xlsxRichSvc.jsCustomFunctionType","sml.xlsxRichSvc.jsRequiredId","sml.xlsxRichSvc.jsOptionalNamespace","sml.xlsxRichSvc.jsKeyFlags","sml.xlsxRichSvc.pythonVsWorkbookPythonPart","sml.xlsxRichSvc.imageAsInputExt","sml.xlsxRichSvc.crossTypeViewerPipeline","sml.xlsxRichSvc.timeoutBehavior"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML service and add-in rich values

**What a viewer does with it:** decode `_python` object summaries, keep primitive cells on `CT_RichValueFallback` while reading side metadata, resolve JavaScript custom-function handles through add-in ids, and honor external code service timeouts from the data model.

## `_python` objects

Required keys capture display text, runtime type, and class name. Optional `preview` references another rich value for thumbnails; `basicValue` supplies a scalar fallback. Evaluation still depends on the workbook Python part and `externalCodeService` timeout settings.

## Primitives with metadata

`_primitivewithmetadata` stores the visible scalar in fallback markup. Additional keys are exploratory metadata defaulting to visible in cards and autocomplete.

## JavaScript custom functions

`_javascriptcustomfunctionreference` rows require an `Id` string and may add `Namespace` to disambiguate add-ins. Invoke only through the host add-in registry.

## Integration

Load data-model `externalCodeService` (and optional image-input extension) before running formulas that materialize these rich values.