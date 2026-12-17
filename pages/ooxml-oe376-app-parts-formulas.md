---
id: "ooxml/oe376-app-parts-formulas"
title: "MS-OE376 Appendix A additional parts, keyboard and mail merge schemas, Excel sort maps, and formula rules (§3.1–§3.4)"
format: "OOXML Word, Excel, PowerPoint, and shared additional parts (MS-OE376)"
elements: ["tcg","keymaps","keymapsBad","keymap","fci","macro","wch","wll","acd","acds","acdManifest","acdEntry","toolbars","toolbarData","recipients","recipientData","active","hash","worksheetSortMap","rowSortMap","colSortMap","row","col","customUI"]
facts: ["ooxml.oe376.wordAttachedToolbarsPart","ooxml.oe376.wordCustomizationsPart","ooxml.oe376.wordMailMergeRecipientDataPart","ooxml.oe376.wordTcgSchemaTree","ooxml.oe376.wordKeymapEntrySchema","ooxml.oe376.wordKeymapActionChoices","ooxml.oe376.wordAllocatedCommands","ooxml.oe376.wordMailMergeRecipientSchema","ooxml.oe376.wordMailMergeHashAlgorithm","ooxml.oe376.wordKeyboardSimpleTypes","ooxml.oe376.excelAttachedToolbarsAndSortMapParts","ooxml.oe376.excelSortMapSchema","ooxml.oe376.excelSortMapSemantics","ooxml.oe376.excelStructureReferenceGrammar","ooxml.oe376.excelCfDvFormulaRestrictions","ooxml.oe376.excelNameChartR1C1OleFormulas","ooxml.oe376.excelPivotFormulaRules","ooxml.oe376.pptLegacyDiagramAndSmartTagParts","ooxml.oe376.sharedEmbeddedControlBinaryPart","ooxml.oe376.sharedCustomUiParts"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# MS-OE376 Appendix A: additional parts, keyboard and mail merge schemas, Excel sort maps, and formula rules

**What a reader does with it:** Appendix A of MS-OE376 describes, for each application, the extra parts and XML vocabulary that Office writes beyond the ECMA-376 base. This page covers the Word, Excel, PowerPoint, and shared sections (§3.1 to §3.4). Each part is found by its relationship from a known owner part, and each vocabulary is read by element name under its own namespace label. The companion page `ooxml/oe376-customxml-signatures-math` covers §3.5 to §3.9.

## Word additional parts (§3.1.1)

`ooxml.oe376.wordAttachedToolbarsPart` describes the binary attached-toolbar blob. A package holds at most one, and the customizations part is its only referrer. The blob is binary, so a reader locates it through the relationship and never by filename.

`ooxml.oe376.wordCustomizationsPart` is the keyboard and toolbar customization part. Its root is `tcg`, and a package holds up to two: one reached from the main document and one reached from the glossary document. Those two sets stay separate. Its only permitted outgoing relationship goes to the attached toolbars blob.

`ooxml.oe376.wordMailMergeRecipientDataPart` holds the mail merge recipient list. It has the root `recipients`, a package holds at most one, and the Document Settings part must reach it through a direct relationship entry. Two content types and two root namespace labels exist for the same tree, so a reader should accept both and match on the element names.

## Word keyboard and toolbar schema (§3.1.2.1)

`ooxml.oe376.wordTcgSchemaTree` fixes the child order of the `tcg` root. Its optional children are `keymaps`, `keymapsBad`, `toolbars`, and `acds`, in that sequence. Inside `toolbars`, `acdManifest` comes before `toolbarData`, and `toolbarData` carries a relationship identifier that points at the binary blob.

`ooxml.oe376.wordKeymapEntrySchema` covers each `keymap`. A key combination is written either as a primary and secondary keycode pair (`kcmPrimary`, `kcmSecondary`) or as a character pair (`chmPrimary`, `chmSecondary`). Modifier flags occupy the high byte, in the order Shift, Control, Alt, Command, starting from the least significant bit. A `mask` flag blocks a built-in mapping, and in that case the action child is ignored. Placement under `keymaps` or `keymapsBad` depends on whether the current keyboard can produce the combination, and writers re-sort entries on save.

`ooxml.oe376.wordKeymapActionChoices` lists the actions a keymap can trigger. `fci` runs a fixed command by name or by two-byte index, with an optional numeric argument; the name wins when both are given. `macro` runs a named macro, `wll` runs one from a legacy add-in library, `wch` inserts a Unicode character from an eight-digit value, and `acd` runs an allocated command declared in the same part.

`ooxml.oe376.wordAllocatedCommands` covers the declared allocated commands. `acds` holds one or more `acd` entries, each with a name, a Base64 argument of which only the first 510 bytes count, and a fixed command it wraps. `acdManifest` maps the numeric indices used by the binary blob to friendly names, and the position of each `acdEntry` is that index. Word renumbers the names as `acd0`, `acd1`, and so on when it saves.

`ooxml.oe376.wordKeyboardSimpleTypes` gives the value spaces used across this schema. Decimal numbers are signed integers, long hex values are exactly eight digits, short hex values are exactly four digits, and on/off values accept on, 1, or true for on and off, 0, or false for off. Strings take their meaning from the element that holds them.

## Word mail merge schema (§3.1.2.2)

`ooxml.oe376.wordMailMergeRecipientSchema` describes the entries. A `recipients` root repeats `recipientData` children, and each child carries an optional `active` flag and a `hash`. An omitted `active` means the record is merged, and a false value excludes it. Entries are keyed by hash, so a record keeps its exclusion when the data source changes order.

`ooxml.oe376.wordMailMergeHashAlgorithm` gives the hash procedure. Each column's text is folded into a 32-bit value: every step multiplies the running value by 131, adds the next code unit, and subtracts the prime 4294967291 once if the result has reached it, all in signed arithmetic. Zero column results are skipped, and the non-zero ones are folded into the record value in column order. A reader can recompute the hash from the columns when it needs to match a moved record.

## Excel additional parts (§3.2.1)

`ooxml.oe376.excelAttachedToolbarsAndSortMapParts` groups two parts. The Excel attached toolbars blob is binary, appears at most once, and is reached from the workbook. The worksheet sort map is an XML part with the root `worksheetSortMap`; a worksheet may have zero or one of them, and it has no outgoing relationships.

## Excel sort map schema and semantics (§3.2.2)

`ooxml.oe376.excelSortMapSchema` defines the XML. A `worksheetSortMap` may hold a `rowSortMap` and then a `colSortMap`. Each map has a `ref` range and a `count` that defaults to 20 and must equal its entry total. Each entry carries `newVal` and `oldVal`, with row indices below 1048576 and column indices below 16384. The count type is an unsigned integer capped at 536870910.

`ooxml.oe376.excelSortMapSemantics` explains what a map is for. It records how a sort moved rows or columns, so that a shared workbook can re-point the cells and formulas that depended on the old order when revision information is applied. Row maps come from vertical sorts and column maps from horizontal sorts. Each entry says that the item formerly at `oldVal` now sits at `newVal`, using zero-based indices.

## Excel formula rules (§3.2.3.1)

`ooxml.oe376.excelStructureReferenceGrammar` defines table structure references. The form is an optional table identifier followed by one intra-table reference. The keywords `#All`, `#Data`, `#Headers`, `#Total Row`, and `#This Row` select regions, and only certain keyword pairs may combine. `#This Row` combines with none of the others and addresses the cell in the formula's own row. Column names may need escapes for apostrophe, brackets, and hash.

`ooxml.oe376.excelCfDvFormulaRestrictions` lists what a conditional-formatting or data-validation formula may not contain. Both forbid array constants, structure references, and the union and intersection operators. Conditional formatting also forbids 3-D references, which data validation does not list. A reader should therefore keep the two checks separate.

`ooxml.oe376.excelNameChartR1C1OleFormulas` covers the remaining formula families. A name that aliases a formula must hold only 3-D references. External name formulas use a same-book sheet prefix with an A1 reference, or the error constant. A chart formula is one 3-D reference or one constant, and a series list is a parenthesized, comma-separated group of them. R1C1 formulas use R1C1 reference style throughout. An OLE link formula is a name reference to an `oleItem` in an external link part, and that item's name is four apostrophe characters.

`ooxml.oe376.excelPivotFormulaRules` sets the rules for calculated fields and calculated items. Both ban user-defined names, array constants, cell references, structure references, user-defined functions, and a set of worksheet functions that depend on the sheet or on volatile state. A calculated field may name only fields of its own PivotTable. A calculated item may name fields and items, and an item can be selected by its position in the current sort. The words All and Blank cannot appear as unquoted field names, so a field with either name must be written in quotes.

## PowerPoint additional parts (§3.3.1)

`ooxml.oe376.pptLegacyDiagramAndSmartTagParts` covers three binary parts. A legacy diagram text part holds one portion of text and is reached from its VML drawing part. The legacy diagram text info part holds the styling for all legacy text, appears at most once, and is reached from the presentation part. The smart tag store is also binary, appears at most once, and is reached from the presentation part. All three use older PowerPoint binary record formats and have no outgoing relationships.

## Shared additional parts (§3.4.1)

`ooxml.oe376.sharedEmbeddedControlBinaryPart` holds the persisted state of an embedded control, a standard picture, or a standard font. Its content is opaque, and the content type alone decides its layout. It is reached from an embedded control persistence part or from a host part such as a worksheet, a slide, or a master, and it uses one of the storage or stream persistence methods. A reader hands the bytes back to the owning control.

`ooxml.oe376.sharedCustomUiParts` covers the quick access toolbar part and the ribbon extensibility part. Both are XML with the root `customUI` in the Office 2006 custom UI namespace, and each appears at most once, reached from a package-level relationship. The quick access part holds per-user toolbar additions and has no outgoing relationships. The ribbon part holds overrides such as tab visibility and may reference image parts only.
