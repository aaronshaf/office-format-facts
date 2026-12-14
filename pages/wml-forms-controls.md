---
id: "wml/forms-controls"
title: "OOXML WordprocessingML Form Fields and Structured Document Tag Controls"
format: "OOXML WordprocessingML"
elements: ["w:sdt","w:sdtPr","w:ffData","w:checkBox","w:ddList","w:dropDownList"]
facts: ["wml.ffData.legacyFields","wml.ffData.checkBoxState","wml.ffData.ddListIndex","wml.sdt.controls","wml.sdt.uniqueId","wml.sdt.locking","wml.formsControls.viewer"]
tests: ["corpus/docx/t29-form-controls.docx","corpus/docx/alloy-dup-sdt-id.docx"]
written_from: "facts only (no spec text in writer context)"
---

# OOXML WordprocessingML Form Fields and Structured Document Tag Controls

**What a viewer does with it:** read legacy field metadata inside `w:fldChar[@w:fldCharType='begin']/w:ffData` alongside structured `w:sdt` content controls, validate positive unique `w:sdtPr/w:id` identifiers, resolve checkbox/dropdown states cleanly, and distinguish delete vs edit lock modes.

## Legacy form fields and content controls

Legacy `FORMTEXT`, `FORMCHECKBOX`, and `FORMDROPDOWN` fields embed `w:ffData` inside the `begin` field character, where `w:checked` overrides `w:default` and `w:result` overrides `w:default` for zero-based `w:listEntry` indexing. Modern `w:sdt` content controls require unique positive 32-bit `w:sdtPr/w:id` integers (duplicate IDs modeled in [sdt_controls.als](../formal/alloy/sdt_controls.als)).

- Resolve `w:checked` before `w:default`, defaulting omitted checkboxes to unchecked.
- Bounds-check zero-based `w:ddList` selection indices before indexing entries.
- Separate deletion locking (`sdtLocked`) from content editing locks (`contentLocked`).
