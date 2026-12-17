---
id: "ms-oi29500/word-excel-extensions"
title: "MS-OI29500 Word, Excel, PowerPoint, and shared extension parts, plus equationXml fallback"
format: "shared"
elements: ["wne:tcg","wne:keymap","wne:fci","wne:acd","w:recipients","w:hash","customXml","fldSimple","DISPLAYBARCODE","gfxdata","e2oholder","downRevStg","worksheetSortMap","rowSortMap","colSortMap","legacyDiagramText","customUI","labelList","equationXml"]
facts: ["oi29500.wx.wordAdditionalParts","oi29500.wx.wordKeymapToolbarSchema","oi29500.wx.mailMergeRecipientData","oi29500.wx.wordCustomizationSimpleTypes","oi29500.wx.wordRubyInlineElements","oi29500.wx.wordAdditionalFields","oi29500.wx.wordAdditionalSimpleTypes","oi29500.wx.drawingmlPersistenceParts","oi29500.wx.drawingmlPersistenceMarkup","oi29500.wx.excelAdditionalParts","oi29500.wx.worksheetSortMap","oi29500.wx.excelFormulaDialects","oi29500.wx.powerpointAdditionalParts","oi29500.wx.sharedOfficeAdditionalParts","oi29500.wx.equationXmlFallback","oi29500.wx.equationXmlNestingLimits","oi29500.wx.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# MS-OI29500 Word, Excel, PowerPoint, and shared extension parts, plus equationXml fallback

**What a viewer does with it:** discover Office-specific extra parts (toolbars, merge exclusion lists, sort maps, legacy diagram text, ribbon XML, label XML), reconstruct DrawingML that was down-revved into VML, evaluate Excel formulas under the dialect that actually hosts them, and recover Compatibility-Mode math from `equationXml`.

## Word extra parts

Word adds three part types beyond ISO/IEC 29500 §11. Custom toolbars are a binary `CTBWRAPPER` (media `application/vnd.ms-word.attachedToolbars`), at most one, always internal, reached only from the Customizations part. Customizations themselves are XML rooted at `tcg`, at most two per package (main document and glossary). Mail-merge recipient data is a single internal part linked from Document Settings; its root is `recipients`, in either the WordprocessingML 2006 main namespace or the office/word/2006/wordml namespace.

## Key maps and toolbar XML

`tcg` may hold `keymaps`, `keymapsBad`, `toolbars`, and `acds`. A `keymap` encodes modifiers in the low byte of a KCM/CHM value (Shift, Control, Alt, Command) and fires after the primary chord, or after primary-then-secondary if both are present. The action is exactly one of `fci` (built-in command by name, else index), `acd` (FileOpenFile, Columns, Symbol, FontSize, Color, Shading, Borders, Condensed/Expanded, Raised/Lowered, with a Base64 argument truncated at 510 decoded bytes), `macro`, `wch` (eight hex digits of Unicode), or `wll`. `toolbarData/@r:id` points at the binary toolbar part. Allocated-command names are rewritten `acd0`, `acd1`, … on save; `acdManifest` maps those names onto numeric slots used inside the binary blob.

Customization simple types live in office/word/2006/wordml: `ST_OnOff` is true/false/on/off/0/1; `ST_ShortHexNumber` is two hex octets; `ST_LongHexNumber` is four.

## Mail-merge recipients

Each `recipientData` stores a 32-bit `hash` of every column of that data-source row (131 × acc + codepoint, modulo 4294967291, then the same fold across columns). The hash is the stable key because rows can move. `active` omitted means include; off/0/false means skip.

## Ruby-inline WordprocessingML and extra fields

Inside ruby base and ruby text, Word also allows inline `customXml`, `fldSimple`, `hyperlink`, `sdt`/`sdtContent`, and `moveFrom`/`moveTo` around math controls. A `customXml` URI that is not listed in `attachedSchema` makes Word refuse the file. `fldSimple/@dirty` marks a stale result; `@fldLock` freezes it. Hyperlink tooltips are capped at 260 characters; other hyperlink strings at 255.

Extra field codes include DDE/DDEAUTO (Word ignores the size-reducing switch), GLOSSARY, IMPORT, INCLUDE, the legacy SHAPE character inserter (code point 13 rejected; prefer QUOTE), DISPLAYBARCODE, and MERGEBARCODE. Barcode type names are case-insensitive (QR, EAN13, CODE128, JPPOST, …). MERGEBARCODE `\\a` builds a Japanese postal customer code from mapped address fields.

## DrawingML persistence inside VML

When Word writes a legacy shape for an OfficeArt object, `gfxdata` holds a Base64 OPC package. Editing the VML discards it. The package has one Graphic Frame Doc (`e2oholder` + `effectOffset` + `a:graphic`) and one Downrev Storage (`downRevStg`). `bounds` are page-relative when the shape floats and object-relative when it is inline; Word treats the numbers as twips. An empty `shapeCheckSum` means ignore the VML reconstruction; Office always writes an empty `textCheckSum`.

## Excel extra parts and sort maps

Excel's attached toolbars are an XCB binary linked from the workbook. A worksheet may also have one `worksheetSortMap` (Excel SP1+, shared workbooks only). `rowSortMap` / `colSortMap` list `oldVal` → `newVal` zero-based indices so shared revision logs can follow a sort. Row indices stay below 1048576; column indices below 16384. `count` must match the child count.

## Excel formula dialects

Structure references name table regions with `#All`, `#Data`, `#Headers`, `#Totals`, and `#This Row`. Conditional-formatting and data-validation formulas ban array constants, structure refs, and union/intersection; CF also bans 3-D refs. Defined names that alias a formula may use only 3-D refs. Charts must be a 3-D ref or a constant. R1C1 is the same grammar with R1C1 addresses. Pivot formulas ban cell refs, names, UDFs, and a long function list; calculated items can index by currently displayed position. An OLE-link name-reference uses four apostrophes as the `oleItem` name.

## PowerPoint extra parts

Each fragment of legacy diagram text is a binary `OfficeArtClientTextbox` related from its VML drawing. One presentation-level `DocumentTextInfoContainer` holds styling. Smart tags are one `SmartTagStore11Container` related from the presentation.

## Shared Office extra parts

ActiveX binary persistence is related with the activeXControlBinary suffix from a control part, worksheet, or slide family. QAT customizations and CustomUI share the 2006 customui namespace; CustomUI2 uses the 2007 namespace and wins if both are present. Sensitivity labels live in `labelList`; an IRM `LabelInfo` stream overrides this part.

## equationXml in Compatibility Mode

Compatibility Mode stores OMML inside a VML shape's `equationXml` as an escaped Word 2003 XML document: one paragraph, one `oMathPara`, one `oMath`, no headers/notes/text boxes. A reader may keep only Math elements, or also keep Word 2003 run properties, bookmarks, and hyperlinks. A nested `pict` makes the attribute unrecoverable; `rStyle` is dropped; bookmarks inside a QUOTE field are lost.

## Viewer checklist

- Load at most one Word toolbar blob from customizations, and match merge recipients by hash.
- Keep ruby wrappers; reconstruct DrawingML from `gfxdata` only when `shapeCheckSum` is non-empty.
- Apply sort maps only while replaying shared revisions; honor each formula dialect's bans.
- Read legacy diagram text from VML, apply CustomUI2 over CustomUI, and recover math from `equationXml` unless a `pict` is present.
