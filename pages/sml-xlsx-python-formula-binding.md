---
id: "sml/xlsx-python-formula-binding"
title: "PY formula binding to Python scripts (MS-XLSX §2.3.10)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["PY", "CT_PythonScript", "parameter placeholders"]
facts: ["sml.xlsxPyBind.overview","sml.xlsxPyBind.pyArity","sml.xlsxPyBind.scriptIndexContract","sml.xlsxPyBind.secondArgSemantics","sml.xlsxPyBind.implicitWorksheetLink","sml.xlsxPyBind.placeholderEncoding","sml.xlsxPyBind.environmentExecution","sml.xlsxPyBind.crossDocNote","sml.xlsxPyBind.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# PY formula binding to Python scripts

**What a viewer does with it:** parse PY's required script index and binary second flag, bounds-check against `pythonScripts`, follow worksheet implicit relationships, and expand `%Px%` placeholders from optional arguments without requiring a live runtime.

## Argument contract

The first parameter selects a script row; the second is strictly 0 or 1. Additional parameters feed the script through percent-encoded placeholders indexed from zero.

## Execution policy

Unknown environment GUIDs should not block load—display the last calculated cell value and retain script XML for editors.

## Viewer checklist

1. Find PY formulas.
2. Validate arity and second argument.
3. Index into pythonScripts.
4. Reconcile implicit worksheet links.
5. Substitute Px tokens for previews.
6. Gate execution on environment GUID.
7. Fall back to cached values.