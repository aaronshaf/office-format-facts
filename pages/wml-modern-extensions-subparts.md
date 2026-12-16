---
id: "wml/modern-extensions-subparts"
title: "OOXML WordprocessingML modern extensions and sub-parts"
format: "docx"
elements: ["w15:commentsEx","w15:commentEx","w16cid:commentId","w16cex:commentExtensible","w15:people","w15:person","ds:datastoreItem","w:dataBinding","w:glossaryDocument","w:docPart","w:mailMerge","w:rPrChange","w:tblPrChange","w14:textFill","w14:ligatures","w15:collapsed","w14:paraId","mc:AlternateContent"]
facts: ["wml.modern.commentsExtendedThreading","wml.modern.commentsIdsAndExtensible","wml.modern.peoplePartAndAuthors","wml.modern.customXmlPartsAndItemProps","wml.modern.dataBindingXpathAndGuid","wml.modern.glossaryDocumentPart","wml.modern.mailMergeSettingsAndFields","wml.modern.trackedFormattingPrecedence","wml.modern.trackedTableRevisions","wml.modern.w14TextEffects","wml.modern.w14OpenTypeFeatures","wml.modern.w15CollapsedHeadings","wml.modern.w14ParaIdAndTextId","wml.modern.mcAlternateContentInWord","wml.modern.viewerChecklist"]
tests: ["corpus/docx/modern-comments-rprchange.docx", "corpus/odt/modern-comments-rprchange.odt", "corpus/docx/alloy-dangling-comment-paraid.docx", "corpus/docx/alloy-dangling-customxml-binding.docx"]
written_from: "facts only (no spec text in writer context)"
---

# OOXML WordprocessingML modern extensions and sub-parts

**What a viewer does with it:** load Microsoft Word extension parts beside ECMA-376 baseline markup, resolve extended comment threading and durable IDs, bind structured document tags to custom XML payloads, apply tracked table/formatting precedence rules, and gate optional w14/w15 effects through markup-compatibility branches.

## Extended comments, identities, and people

`/word/commentsExtended.xml` (`w15:commentsEx` / `w15:commentEx`, Word 2012 extension namespace) links each row to a base comment by matching `@w15:paraId` with `@w14:paraId` on that comment's final `w:p`. Replies set `@w15:paraIdParent` to the parent's `@w14:paraId`. Resolved threads carry `@w15:done="1"`; absent or `"0"` means open.

`/word/commentsIds.xml` maps `@w16cid:paraId` to durable `@w16cid:durableId` values via `w16cid:commentId` (Word 2016 cid namespace). `/word/commentsExtensible.xml` stores per-comment `@w16cex:dateUtc` and `@w16cex:intelligentPlaceholder` on `w16cex:commentExtensible` rows keyed by `@w16cex:durableId` (Word 2018 cex namespace).

`/word/people.xml` lists `w15:person` entries with `@w15:author` plus `w15:presenceInfo` (`@w15:providerId`, `@w15:userId`) so revision and comment attribution can be tied to co-author accounts beyond plain author strings.

## Custom XML, data binding, and glossary building blocks

Custom payloads live in `/customXml/itemN.xml` with metadata in `/customXml/itemPropsN.xml`: `ds:datastoreItem/@ds:itemID` is a GUID and `ds:schemaRefs` may list XSD targets. This keeps arbitrary XML out of the main story part.

`w:sdtPr/w:dataBinding` binds a content control to a custom XML node using `@w:xpath`, optional `@w:prefixMappings`, and `@w:storeItemID` matched case-insensitively (with or without braces) to the datastore GUID.

The glossary document part (`/word/glossary/document.xml`, `w:glossaryDocument` / `w:docParts` / `w:docPart` with `w:docPartPr` and `w:docPartBody`) stores AutoText, cover pages, reusable headers/footers, and equation blocks, with sibling `styles.xml`, `fontTable.xml`, and `numbering.xml` under the glossary root.

## Mail merge

`word/settings.xml` `w:mailMerge` holds `w:mainDocumentType`, `w:dataType`, `w:dataSource`, `w:query`, and `w:odso` field mappings. Merge execution pairs those settings with field instructions such as `MERGEFIELD`, `NEXT`, `NEXTIF`, `SKIPIF`, `ADDRESSBLOCK`, and `GREETINGLINE` embedded in the story.

## Tracked formatting and table revisions

For `w:rPrChange`, `w:pPrChange`, and `w:sectPrChange`, the enclosing `w:rPr`, `w:pPr`, or `w:sectPr` carries accepted (final) formatting; the nested `*Change` child snapshots the prior state before the revision. Final view reads the outer container only.

Table tracking adds `w:tblPrChange`, `w:tblGridChange`, `w:trPrChange`, and `w:tcPrChange`, plus `w:trPr/w:ins` and `w:trPr/w:del` for row insert/delete and `w:tcPr/w:cellIns`, `w:tcPr/w:cellDel`, and `w:tcPr/w:cellMerge` for cell-level events (including vertical merge via `@w:vMerge` / `@w:vMergeOrig`).

## Word 2010–2012 run and structure extensions

Inside `w:rPr`, the w14 prefix adds DrawingML-backed text effects (`w14:textFill`, `w14:textOutline`, `w14:shadow`, `w14:reflection`, `w14:glow`, `w14:scene3d`, `w14:props3d`) and OpenType controls (`w14:ligatures`, `w14:numForm`, `w14:numSpacing`, `w14:stylisticSets`, `w14:cntxtAlts`) that drive GSUB/GPOS shaping.

`w:pPr/w15:collapsed` (`@w15:val` default true) collapses outline-level sections in interactive views; content remains in the stream for print unless separately filtered.

`w14:paraId` (range `00000001`..`7FFFFFFF`, never `00000000` or `>= 80000000`) and `w14:textId` on `w:p`, `w:tr`, `w:tc`, and `w:tbl` supply stable anchors for extended comments and co-authoring.

## Markup compatibility and viewer checklist

`mc:AlternateContent` chooses between `mc:Choice` (extension markup such as wps text boxes or w14/w15 properties) and `mc:Fallback` (for example VML `v:shape`). The document root may declare `mc:Ignorable` prefix tokens for optional namespaces. Render the first supported Choice, never both branches.

- Read accepted formatting from outer `*Pr` containers; use `*PrChange` only for markup/diff views.
- Thread comments via `commentsExtended.xml` `@w15:paraIdParent` chains on `@w14:paraId`.
- Treat `@w15:done="1"` as resolved in comment UI.
- Populate bound `w:sdt` content through `w:dataBinding` into the matching customXml part.
- Evaluate each `mc:AlternateContent` block once; do not merge Choice and Fallback.
- Ignore `w15:collapsed` when laying out print or PDF; it affects interactive outline collapse only.