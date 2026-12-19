---
id: "wml/oi29500-structured-document-tags"
title: "WordprocessingML structured document tags: MS-OI29500 notes for Word behaviour"
format: "Office Open XML WordprocessingML"
elements: ["w:dataBinding","w:date","w:docPart","w:id","w:label","w:lid","w:placeholder","w:rPr","w:sdt","w:sdtContent","w:tabIndex","w:temporary"]
facts: ["wml.oi29500Sdt.dataBinding","wml.oi29500Sdt.dateTableCells","wml.oi29500Sdt.docPartPlaceholderDisplay","wml.oi29500Sdt.idDuplicate","wml.oi29500Sdt.labelIgnored","wml.oi29500Sdt.dateLid","wml.oi29500Sdt.placeholderHidden","wml.oi29500Sdt.runProperties","wml.oi29500Sdt.rangeMarkerChildren","wml.oi29500Sdt.contentMathReference","wml.oi29500Sdt.tabIndexIgnored","wml.oi29500Sdt.temporaryRemoval"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# WordprocessingML structured document tags

**What a viewer does with it:** interpret content controls (structured document tags) the way Word binds, displays, and removes them.

## Binding and content type

A `dataBinding` on a rich text or document-part gallery control is not ignored: Word keeps the binding and converts the control to plain text.

A `date` control cannot hold a table, and cannot hold more than one table cell.

## Identifiers and labels

When several controls share an `id`, Word keeps only the last one as a control and unwraps the others, leaving their contents in place.

`label` is ignored on load.

## Placeholders and display

For an empty control backed by a `docPart`, Word does not show placeholder text until the user clicks into and out of the control.

For an empty control with a `placeholder`, Word shows neither the control nor the placeholder text.

## Language and run properties

A date picker's `lid` follows the same rules as the general `lid` element.

Run properties on control contents and on the control's end character defer to the math run-property note. No separate Word rule is given.

## Child elements

Row-level, inline-level, and cell-level `sdt` elements accept bookmark, comment, customXml insert/delete/move, and moveFrom/moveTo range start and end markers. The standard forbids range elements here, but Word accepts them.

`sdtContent` at every placement (cell, block, row, inline) defers to the math container child rules.

## Navigation and removal

`tabIndex` is ignored.

A `temporary` control is meant to disappear when its contents change. Word keeps it in limited picture-insertion cases.

## Viewer checklist

- Render bound rich text and gallery controls as plain text tied to their XML mapping.
- Keep only the last control when ids repeat; unwrap the rest.
- Do not show placeholder prompts for empty controls backed by `placeholder` or `docPart` as Word does.
- Accept range markers directly inside `sdt` wrappers as anchors, not visible content.
- Ignore `label` and `tabIndex` when computing structure or focus order.
- Expect temporary wrappers to usually vanish after edits, except for picture insertion.
- Reject date controls that wrap tables or multiple cells.
