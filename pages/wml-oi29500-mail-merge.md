---
id: "wml/oi29500-mail-merge"
title: "WordprocessingML mail merge: MS-OI29500 notes for Word behaviour"
format: "Office Open XML WordprocessingML"
elements: ["w:odso","w:activeRecord","w:checkErrors","w:colDelim","w:column","w:doNotSuppressBlankLines","w:dynamicAddress","w:fHdr","w:fieldMapData","w:headerSource","w:lid","w:linkToQuery","w:mailMerge","w:name","w:query","w:recipientData","w:src","w:table","w:udl","w:uniqueTag"]
facts: ["wml.oi29500MailMerge.includeExcludeInRecipientDataPart","wml.oi29500MailMerge.odsoMapsBuiltInFields","wml.oi29500MailMerge.activeRecordPastEndRefusesLoad","wml.oi29500MailMerge.mergeFieldsBindColumnsDirectly","wml.oi29500MailMerge.checkErrorsOnlyOneTwoThree","wml.oi29500MailMerge.colDelimUnsignedInt","wml.oi29500MailMerge.columnIndexUnsignedInt","wml.oi29500MailMerge.doNotSuppressBlankLinesFalseDropsSource","wml.oi29500MailMerge.dynamicAddressDefaultsOff","wml.oi29500MailMerge.fHdrExcelWorkbooksOnly","wml.oi29500MailMerge.fieldMapDataFixedOrderCatalogue","wml.oi29500MailMerge.headerSourcePresenceRefusesLoad","wml.oi29500MailMerge.lidRejectsHexLanguageCodes","wml.oi29500MailMerge.linkToQueryWrittenThenIgnored","wml.oi29500MailMerge.mainDocumentTypeOptional","wml.oi29500MailMerge.nameCachesColumnColumnPicksIndex","wml.oi29500MailMerge.odsoRecipientDataAtMostOne","wml.oi29500MailMerge.queryForbidsMutatingSql","wml.oi29500MailMerge.recipientDataRelationshipKind","wml.oi29500MailMerge.srcPathNeverConsulted","wml.oi29500MailMerge.tableNameOnlyWithoutQuery","wml.oi29500MailMerge.udlStringNeverConsulted","wml.oi29500MailMerge.uniqueTagValBase64AndSourceDoc","wml.oi29500MailMerge.uniqueTagBlankColumnSynthesizedHash"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# WordprocessingML mail merge

**What a viewer does with it:** connect a mail-merge document to its source the way Word does, including fatal open rules, built-in field slots, and which path elements Word actually consults.

## ODSO, recipients, and field maps

Keep-or-drop flags live in the `recipientData` part, not in `odso` inside settings. Word binds at most one `recipientData` child under `odso`, using the office-document relationships `recipientData` kind.

`odso` and `fieldMapData` wire source columns to a fixed thirty-slot built-in catalogue. Sibling order under `odso` picks the slot; `mappedName` is ignored. Merge instructions then look up source columns by name, not through those maps.

`name` is a cached column title from connect time. The `column` index is what actually selects the source column. Both column indexes and `colDelim` are unsigned 32-bit integers.

## Open rules and source connection

An `activeRecord` past the last source row is fatal. A present `headerSource` is also fatal. `checkErrors` keeps only 1, 2, and 3.

`doNotSuppressBlankLines` with val false drops the source connection instead of toggling blank-line removal. Country-aware address order defaults to off. `fHdr` is honoured only for Excel workbooks.

`mailMerge` may omit `mainDocumentType`. Four-digit hex codes on `lid` are ignored. `linkToQuery` is written and then ignored. Query text that would mutate the source is refused.

## Paths Word does not use

`src` and `udl` are never consulted. `table` is used only when `query` is absent.

`uniqueTag` carries a binary-in-base64 `val` that keys a source row to the source document. When the unique-value column is empty, Word synthesizes that tag from a 32-bit fingerprint of the whole row.

## Viewer checklist

- Read include and exclude flags from the recipientData part; keep a single recipientData child.
- Map fieldMapData by order onto the thirty built-in slots; resolve MERGEFIELD names against source columns.
- Refuse `activeRecord` past the last row and any `headerSource`; keep `checkErrors` in {1,2,3}.
- Treat `doNotSuppressBlankLines` false as a dropped connection; default `dynamicAddress` off; honour `fHdr` only for Excel.
- Ignore `src`, `udl`, `linkToQuery`, and hex `lid` codes; use `table` only without `query`.
- Read `uniqueTag` as binary-in-base64; expect a synthesized fingerprint when the unique column is blank.
