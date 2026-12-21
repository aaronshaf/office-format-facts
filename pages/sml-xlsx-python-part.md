---
id: "sml/xlsx-python-part"
title: "SpreadsheetML Python part (MS-XLSX §2.1.23)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["python", "CT_Python", "CT_PythonEnvironmentDefinition", "CT_PythonInitialization", "CT_PythonScripts", "CT_PythonScript"]
facts: ["sml.xlsxPython.overview","sml.xlsxPython.partPackaging","sml.xlsxPython.incomingImplicitLinks","sml.xlsxPython.rootStructure","sml.xlsxPython.environmentGuid","sml.xlsxPython.initializationBlock","sml.xlsxPython.scriptsContainer","sml.xlsxPython.scriptElement","sml.xlsxPython.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML Python part

**What a viewer does with it:** open the workbook Python relationship when PY formulas exist, parse `CT_Python` for environment bootstrap code, index `pythonScripts` in order, and follow worksheet implicit links to individual `CT_PythonScript` bodies.

## Packaging

The part uses the python+xml content type, roots at `python`, and appears once any worksheet hosts a PY call. Worksheet parts emit implicit relationships into script elements here rather than embedding source inline.

## Environment and scripts

`environmentDefinition` carries the runtime GUID plus optional initialization source. `pythonScripts` lists every program referenced through PY's first argument.

## Viewer checklist

1. Detect PY on worksheets.
2. Load python.xml.
3. Read environment + initialization.
4. Build ordered script table.
5. Resolve implicit worksheet targets.
6. Match GUID to host capability.
7. Keep cached results if execution is unavailable.