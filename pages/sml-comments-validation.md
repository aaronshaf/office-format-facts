---
id: "sml/comments-validation"
title: "OOXML SpreadsheetML Comments, Data Validation, Protection, and Hyperlinks"
format: "OOXML SpreadsheetML"
elements: ["comments","legacyDrawing","threadedComment","dataValidations","dataValidation","sheetProtection","xf/protection","hyperlinks","hyperlink"]
facts: ["sml.comments.part","sml.validation.types","sml.validation.operators","sml.protection.cellLockDefault","sml.hyperlinks.sheetRels","sml.validation.listFormula","sml.comments.vmlAnchorShape","sml.comments.threadedAndPersons","sml.validation.alertStylesAndPrompts","sml.protection.passwordHashAndPermissions","sml.hyperlinks.attributesAndTargets","sml.commentsValidation.viewer"]
tests: ["corpus/xlsx/s07-comments-validation-links.xlsx","corpus/xlsx/alloy-bad-comment-author.xlsx"]
written_from: "facts only (no spec text in writer context)"
---

# OOXML SpreadsheetML Comments, Data Validation, Protection, and Hyperlinks

**What a viewer does with it:** resolve worksheet comments via `xl/comments*.xml` (bounds-checked `@authorId`), VML `legacyDrawing` anchors, and modern `threadedComments`/`person.xml` parts; enforce `dataValidation` types, operators, inverted `showDropDown`, and alerts; evaluate `sheetProtection` permissions and `xf/protection/@locked`; and follow `hyperlinks` targets.

## Classic VML comments and modern threaded comments

Each worksheet binds classic notes via `sheetN.xml.rels` to `xl/comments*.xml`, where `comments/commentList/comment[@ref, @authorId, @guid, @shapeId]/text` stores `CT_Rst` (`t` or `r` runs) and zero-based `@authorId` indexes `comments/authors/author` (out-of-bounds example modeled in [sheet_comments.als](../formal/alloy/sheet_comments.als)). Companion `worksheet/legacyDrawing/@r:id` links `/xl/drawings/vmlDrawing*.vml`, where `v:shape/x:ClientData[@ObjectType='Note']` records 0-based `x:Row` and `x:Column`, optional `x:Visible`, and 8-integer `x:Anchor` `[leftCol, leftOffsetPx, topRow, topOffsetPx, rightCol, rightOffsetPx, bottomRow, bottomOffsetPx]`.

Modern threaded comments (namespace `http://schemas.microsoft.com` + `office/spreadsheetml/2018/threadedcomments`) live in `/xl/threadedComments/threadedComment*.xml` (`ThreadedComments/threadedComment[@id, @parentId, @personId, @ref, @dT, @done]` with plain text and `@mentions`; replies target the root thread `@id` via `@parentId` and `@done='1'` marks resolution), paired with workbook `/xl/persons/person.xml` (`personList/person[@id, @displayName, @userId, @providerId]`). Excel often co-writes a synthesized legacy `commentsN.xml` fallback warning alongside `threadedCommentN.xml`.

## Input validation, protection, and hyperlinks

`dataValidations/dataValidation` defines eight `@type` values (`none` default, `whole`, `decimal`, `list`, `date`, `time`, `textLength`, `custom`) and eight `@operator` values (`between` default and `notBetween` with `formula1`+`formula2`, plus `equal`, `notEqual`, `lessThan`, `lessThanOrEqual`, `greaterThan`, `greaterThanOrEqual`). On `list` validations, inline items appear as a single quoted comma-separated string in `formula1`, whereas unquoted entries denote a range or defined name; note that `showDropDown="0"` (default `false`) shows the dropdown arrow while `showDropDown="1"` suppresses it. `@errorStyle` chooses `stop` (default), `warning`, or `information`; `@allowBlank`, `@showInputMessage`, and `@showErrorMessage` all default to `false`, displaying `promptTitle`/`prompt` and `errorTitle`/`error` across space-separated `@sqref` ranges.

Cell locking activates only when `worksheet/sheetProtection/@sheet` is `true` (default `false`); omitted `xf/protection/@locked` defaults to `true`, so unlocked cells must opt out explicitly. Salted password verifiers use `algorithmName`, base64 `hashValue`, base64 `saltValue`, and `spinCount` (transitional saves may instead store a 4-hex-digit legacy hash). Once `sheet="1"`, permission flags have inverted polarity (`true` = locked/blocked, `false` = permitted): `objects`, `scenarios`, `selectLockedCells`, and `selectUnlockedCells` default to `false`, whereas `formatCells`, `formatColumns`, `formatRows`, `insertColumns`, `insertRows`, `insertHyperlinks`, `deleteColumns`, `deleteRows`, `sort`, `autoFilter`, and `pivotTables` default to `true`.

`worksheet/hyperlinks/hyperlink` requires `@ref` and accepts optional `@r:id` (External `TargetMode` `hyperlink` relationship in `sheetN.xml.rels`), `@location` (direct jump such as `"Sheet2!A1"` or fragment combined with `@r:id`), `@tooltip`, and metadata `@display` (rendered text remains the cell text in `sheetData/c`).

## Viewer checklist

- Guard comment `@authorId` lookups against `comments/authors` bounds.
- Treat cells as unlocked whenever `sheetProtection/@sheet` is false or omitted.
- Resolve hyperlink `@r:id` targets from worksheet `.rels` and preserve `@location` fragments.
- Strip outer quotes cleanly when splitting inline list `dataValidation/formula1` choices.
