---
id: "wml/forms-controls"
title: "OOXML WordprocessingML Form Fields and Structured Document Tag Controls"
format: "OOXML WordprocessingML"
elements: ["w:sdt","w:sdtPr","w:sdtEndPr","w:sdtContent","w:ffData","w:textInput","w:checkBox","w:ddList","w:dropDownList","w:control","ax:ocx"]
facts: ["wml.ffData.legacyFields","wml.ffData.checkBoxState","wml.ffData.ddListIndex","wml.sdt.controls","wml.sdt.uniqueId","wml.sdt.locking","wml.sdt.structuralLevels","wml.sdt.widgetTypesDetail","wml.sdt.metadataAndDataBinding","wml.ffData.textInputAndProps","wml.control.activeXOcx","wml.formsControls.viewer"]
tests: ["corpus/docx/t29-form-controls.docx","corpus/docx/alloy-dup-sdt-id.docx"]
written_from: "facts only (no spec text in writer context)"
---

# OOXML WordprocessingML Form Fields and Structured Document Tag Controls

**What a viewer does with it:** resolve legacy `FORMTEXT`/`FORMCHECKBOX`/`FORMDROPDOWN` field state inside `w:fldChar[@w:fldCharType='begin']/w:ffData`, render `w:sdt` content controls across block/inline/row/cell levels while validating unique positive `w:sdtPr/w:id` values and `w:lock` modes, and fall back to VML shapes for embedded ActiveX `w:control` parts.

## Legacy form fields (`w:ffData`)

Legacy `FORMTEXT`, `FORMCHECKBOX`, and `FORMDROPDOWN` fields store `w:ffData` inside the `begin` `w:fldChar`, sharing common children (`w:name/@w:val`, `w:enabled` default `true`, `w:calcOnExit` default `false`, `w:helpText[@w:type, @w:val]`, `w:statusText[@w:type, @w:val]`, `w:entryMacro`, `w:exitMacro`):

- `w:textInput`: `w:type` (`regular` default, `number`, `date`, `currentTime`, `currentDate`, `calculated`), `w:default/@w:val`, `w:maxLength/@w:val` (`0` or omitted = unlimited), and `w:format/@w:val`
- `w:checkBox`: explicit `w:checked` overrides `w:default` (omitting both yields unchecked `false`); `w:size/@w:val` (half-points) pairs with `w:sizeAuto` (default `true`)
- `w:ddList`: `w:result/@w:val` overrides `w:default/@w:val` (default `0`) as a 0-based index into `w:listEntry/@w:val` items (out-of-bounds resolves to none)

## Modern `w:sdt` content controls and ActiveX controls

`w:sdt` wraps `w:sdtPr`, optional `w:sdtEndPr`, and `w:sdtContent` at four structural levels: `block` (`w:p`/`w:tbl`/nested `w:sdt`), `inline` (`w:r`/`w:hyperlink`/`w:fldSimple` inside `w:p`), `row` (`w:tr` in `w:tbl`), and `cell` (`w:tc` in `w:tr`). Each `w:sdtPr/w:id/@w:val` must be a unique positive 32-bit integer (duplicates modeled in [sdt_controls.als](../formal/alloy/sdt_controls.als)). `w:sdtPr/w:lock` selects `sdtLocked`, `contentLocked`, `sdtContentLocked`, or `unlocked`, while `w:showingPlcHdr` (paired with `w:placeholder/w:docPart/@w:val`) marks `w:sdtContent` as prompt text. Metadata and XML synchronization use `w:alias`, `w:tag`, `w:temporary`, `w:tabIndex`, and two-way `w:dataBinding[@w:xpath, @w:prefixMappings, @w:storeItemID]` targeting `/customXml/itemN.xml`.

When `w:sdtPr` omits all widget type elements, the control defaults to `w:richText`; explicit types include `w:text[@w:multiLine]`, `w:date[@w:fullDate]` (with `w:dateFormat`, `w:lid`, `w:storeMappedDataAs`, `w:calendar`), `w:dropDownList` and `w:comboBox` (`w:listItem[@w:displayText, @w:value]`), `w:picture`, `w:docPartObj`/`w:docPartList`, `w:group` (read-only container allowing edits in nested SDTs), and Word 2010 `w14:checkbox` (`w14:checked/@w14:val`, `w14:checkedState`, `w14:uncheckedState` with `@w14:val` hex glyph code and `@w14:font`). Embedded ActiveX controls use `w:control[@r:id, @w:name, @w:shapeid]` inside `w:r` or `w:object` (referencing a VML fallback picture via `@w:shapeid`), targeting `word/activeX/activeX*.xml` (`ax:ocx` with `@ax:classid`, `@ax:persistence`, and `@r:id` to `word/activeX/activeX*.bin`).

## Viewer checklist

- Resolve legacy form control values from `w:ffData` before falling back to field result runs.
- Evaluate `w:checked` ahead of `w:default` on legacy checkboxes and bounds-check `w:ddList` indices.
- Track `w:sdtPr/w:lock` modes cleanly (distinguishing deletion lock `sdtLocked` from editing lock `contentLocked`).
