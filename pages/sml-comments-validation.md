---
id: "sml/comments-validation"
title: "OOXML SpreadsheetML Comments, Data Validation, Protection, and Hyperlinks"
format: "OOXML SpreadsheetML"
elements: ["comments","dataValidations","dataValidation","sheetProtection","xf/protection","hyperlinks"]
facts: ["sml.comments.part","sml.validation.types","sml.validation.operators","sml.protection.cellLockDefault","sml.hyperlinks.sheetRels","sml.validation.listFormula","sml.commentsValidation.viewer"]
tests: ["corpus/xlsx/s07-comments-validation-links.xlsx","corpus/xlsx/alloy-bad-comment-author.xlsx"]
written_from: "facts only (no spec text in writer context)"
---

# OOXML SpreadsheetML Comments, Data Validation, Protection, and Hyperlinks

**What a viewer does with it:** resolve worksheet comments via linked `xl/comments*.xml` parts with bounds-checked `authorId` indexes, enforce `dataValidation` rule constraints, evaluate `sheetProtection/@sheet` combined with `xf/protection/@locked` (default `true`), and follow `hyperlinks` relationship targets.

## Comments and hyperlinks

Each worksheet stores cell comments in an external part bound through `sheet1.xml.rels`. Comment entries index zero-based into the `authors` array (out-of-bounds example modeled in [sheet_comments.als](../formal/alloy/sheet_comments.als)). Worksheet hyperlinks bind cell references to `.rels` external URLs or internal `@location` fragments.

## Protection and input validation

SpreadsheetML lists eight `dataValidation/@type` categories and eight relational operators (`between`/`notBetween` take both bounds). Cells only become locked when `sheetProtection/@sheet` is active, with omitted `@locked` defaulting to `true`.

- Bounds-check comment `@authorId` before indexing into `authors`.
- Gate cell lock status on `sheetProtection/@sheet` before reading style defaults.
- Strip surrounding quotes when splitting inline list `formula1` choices.
