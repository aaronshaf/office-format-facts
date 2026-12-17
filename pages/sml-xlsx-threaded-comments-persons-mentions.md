---
id: "sml/xlsx-threaded-comments-persons-mentions"
title: "SpreadsheetML threaded comments, persons, and mentions (MS-XLSX §2.3.7)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["threadedComment", "person", "mention", "personList", "ThreadedComments"]
facts: ["sml.xlsxTc.chapterRole","sml.xlsxTc.threadShape","sml.xlsxTc.packaging","sml.xlsxTc.threadedCommentAttrs","sml.xlsxTc.personsLazyAuthor","sml.xlsxTc.personIdBinding","sml.xlsxTc.personDisplayFields","sml.xlsxTc.mentionLazyPerson","sml.xlsxTc.mentionPersonBinding","sml.xlsxTc.mentionProviderId","sml.xlsxTc.mentionRange","sml.xlsxTc.replyParentLink","sml.xlsxTc.doneFlag","sml.xlsxTc.legacyCoexistence","sml.xlsxTc.dTTimestamp","sml.xlsxTc.cellRefAnchor","sml.xlsxTc.worksheetRel","sml.xlsxTc.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML threaded comments, persons, and mentions

**What a viewer does with it:** load workbook-scoped `personList` and worksheet-scoped `ThreadedComments` parts, bind authorship and @mention spans, and render reply threads anchored on `ref` without relying on inline cell markup.

## Packaging and thread shape

Thread bodies live outside `sheetData`. Each cell thread has one top-level `threadedComment` and replies linked through `parentId`. Workbook `persons/person.xml` supplies display metadata; worksheet relationships point at `threadedComments` parts using the 2018 threaded-comments extension namespace (host `schemas.microsoft.com`, path `office/spreadsheetml/2018/threadedcomments`).

## Authors and mentions

`personId` on a comment MUST match `person/@id`. Authors gain a `person` row on first comment; mentions gain rows on first mention with `providerId` set to `PeoplePicker`. Each `mention` uses zero-based `startIndex` and `length` into the plain `text` child. Replies reference the root id via `parentId`; `done` marks resolved threads.

## Legacy coexistence

Capable hosts prefer threaded parts when both threaded and ISO comment parts exist. Parse legacy `comments` for anchors and migration placeholders even when threaded XML is authoritative.

## Viewer checklist

- Load `personList` before any `threadedComment`.
- Verify every `personId` and mention `personId`.
- Group replies under root ids; style mention ranges from indices.
- Honor `done` for resolved threads.
- Use threaded text for display when threaded parts are present.