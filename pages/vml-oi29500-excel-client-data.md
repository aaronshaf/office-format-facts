---
id: "vml/oi29500-excel-client-data"
title: "VML Excel ClientData attached objects: MS-OI29500 notes (Part 4 §19.4.2)"
format: "Office Open XML VML Excel namespace (x:ClientData child elements, form controls, anchors, and camera shapes)"
elements: ["x:ClientData","x:Accel","x:Accel2","x:Anchor","x:AutoFill","x:AutoLine","x:AutoScale","x:Camera","x:CF","x:ColHidden","x:Colored","x:DDE","x:DefaultSize","x:DropLines","x:DropStyle","x:Dx","x:FmlaGroup","x:FmlaMacro","x:FmlaRange","x:FmlaTxbx","x:Horiz","x:Inc","x:LCT","x:ListItem","x:Max","x:Min","x:MoveWithCells","x:NoThreeD","x:Page","x:RecalcAlways","x:RowHidden","x:SizeWithCells","x:TextVAlign","x:UIObj","x:Val","x:ValidIds","x:WidthMin"]
facts: ["vml.oi29500ExcelClientData.keyboardAccelerators","vml.oi29500ExcelClientData.anchorCoordinatesAndTuple","vml.oi29500ExcelClientData.autoFillAndAutoLine","vml.oi29500ExcelClientData.autoScaleDropped","vml.oi29500ExcelClientData.cameraLivePicture","vml.oi29500ExcelClientData.clipboardFormatPictOnly","vml.oi29500ExcelClientData.clientDataUnsupportedObjectTypes","vml.oi29500ExcelClientData.commentRowAndColHiddenIndicators","vml.oi29500ExcelClientData.coloredDropdownArrow","vml.oi29500ExcelClientData.ddeEmbeddedOnly","vml.oi29500ExcelClientData.defaultSizeIgnoredOnLoad","vml.oi29500ExcelClientData.dropdownLinesStyleAndMinWidth","vml.oi29500ExcelClientData.dxScrollBarWidthHosts","vml.oi29500ExcelClientData.fmlaGroupRadioMigration","vml.oi29500ExcelClientData.fmlaMacroScopeAndType","vml.oi29500ExcelClientData.listAndDropdownSourcePrecedence","vml.oi29500ExcelClientData.fmlaTxbxFirstCellRef","vml.oi29500ExcelClientData.scrollAndSpinnerControlFlags","vml.oi29500ExcelClientData.scrollBarRangeAndStepCaps","vml.oi29500ExcelClientData.valPositionBoundsAndHosts","vml.oi29500ExcelClientData.moveAndSizeWithCellsInvertedBooleans","vml.oi29500ExcelClientData.recalcAlwaysAndValidIdsStripped","vml.oi29500ExcelClientData.textVAlignVerticalAxis","vml.oi29500ExcelClientData.uiObjNonInteractiveGraphic"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# VML Excel ClientData (Part 4 §19.4.2)

**What a viewer does with it:** interpret Excel VML `x:ClientData` anchors, flipped boolean flags, control bounds, camera views, and formula links with Office semantics instead of literal Part 4 prose.

## Object types, cell anchors, and movement flags

`ObjectType` excludes `Movie`, `LineA`, and `RectA` in Excel, and neither `LineA` nor `RectA` is emitted during save. `x:Anchor` requires eight comma-delimited non-negative integers; `TopRow` and `BottomRow` index zero-based worksheet rows (0 at the top), and `BottomOffset` runs downward from the top edge of the bottom anchor row to the shape bottom edge. Both `x:MoveWithCells` and `x:SizeWithCells` carry flipped `true`/`false` polarity compared with Part 4 text. `x:DefaultSize` is written when a control starts at default bounds but skipped on load. `x:UIObj` marks a graphic shape as non-interactive chrome that users cannot manipulate.

## Pictures, camera views, comments, and text alignment

`x:Camera` paints a live, formatted view of the cell region named by mandatory `x:FmlaPict` (§19.4.2.28), scaling both axes to fit a rectangular VML shape; an empty element implies `true`, and only `ObjectType="Pict"` honors it. `x:CF` is likewise restricted to `Pict` hosts, while `x:DDE` applies strictly to embedded objects. `x:AutoFill` and `x:AutoLine` request application-default interior and outline styling without custom overrides. `x:AutoScale` is ignored and dropped on save. `x:TextVAlign` controls vertical text alignment despite Part 4 prose naming the horizontal axis. `x:ColHidden` and `x:RowHidden` only mirror whether a comment target's column or row is hidden; actual hiding lives on worksheet `col/@hidden` and `row/@hidden`.

## Form controls, dropdowns, and scroll bars

`x:Accel` and `x:Accel2` constrain accelerator codes to unsigned bytes (`0..255`). `x:Colored` tints only a dropdown button's downward arrow. `x:DropLines` is capped to `0..30000`, `x:DropStyle` remains unconstrained `xsd:string` at schema level, and `x:WidthMin` applies solely to dropdowns. `x:Dx` and `x:Val` cover combo-box and list-box scroll bars in addition to standalone scroll bars and spinners. `x:Horiz` applies only to scroll bars (not spinners), whereas `x:NoThreeD` extends flat rendering to spinners in addition to scroll bars, group boxes, radio buttons, and checkboxes. `x:Inc`, `x:Max`, `x:Min`, `x:Page`, and `x:Val` are each limited to integers in `0..30000`.

## Linked formulas, macros, and stripped elements

On save, `x:FmlaGroup` is removed and its cell link migrates onto `x:FmlaLink` of the group's first radio button, or disappears if the group lacks radio buttons. `x:FmlaMacro` applies to all `ST_ObjectType` values except `LineA`, `Note`, and `RectA` and uses `ST_Macro` (§3.9.2). `x:FmlaRange` and `x:LCT` extend from list boxes to dropdowns, and `x:FmlaRange` overrides static `x:ListItem` children. `x:FmlaTxbx` expects SpreadsheetML cell-reference syntax (Part 1 §18.17.2.3), taking only the first cell from a range. Office ignores `x:RecalcAlways` and `x:ValidIds` and strips both when saving.

## Viewer checklist

- Parse `x:Anchor` as eight non-negative integers using zero-based row indices and top-edge `BottomOffset`.
- Flip `x:MoveWithCells` and `x:SizeWithCells` polarity, and ignore `x:DefaultSize`, `x:AutoScale`, `x:RecalcAlways`, and `x:ValidIds`.
- Gate `x:Camera` and `x:CF` to `ObjectType="Pict"`, `x:DDE` to embedded objects, and reject `Movie`, `LineA`, and `RectA`.
- Clamp `x:Accel`/`x:Accel2` to `0..255` and `x:DropLines`, `x:Inc`, `x:Max`, `x:Min`, `x:Page`, and `x:Val` to `0..30000`.
- Apply `x:FmlaRange` precedence over `x:ListItem`, take the first cell of `x:FmlaTxbx`, and read group links from the first radio button's `x:FmlaLink`.
