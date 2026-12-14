---
id: "odf/spreadsheet-annotations-validation"
title: "ODF Calc Cell Annotations, Content Validations, Protection, and Hyperlinks"
format: "ODF Spreadsheet (ODS)"
elements: ["office:annotation","table:content-validations","table:content-validation","table:help-message","table:error-message","table:table/@table:protected","style:cell-protect","text:a"]
facts: ["odf.calc.annotation","odf.calc.contentValidations","odf.calc.sheetProtection","odf.calc.cellHyperlink","odf.calc.validationErrorDisplay","odf.calc.annotationMetadataAndResolved","odf.calc.validationConditionGrammar","odf.calc.validationHelpErrorMacro","odf.calc.tableProtectionDigest","odf.calc.cellProtectTokens","odf.calc.hyperlinkAnchorAttrs","odf.calcAnnotationsValidation.viewer"]
tests: ["corpus/ods/s07-comments-validation-links.ods"]
written_from: "facts only (no spec text in writer context)"
---

# ODF Calc Annotations, Validations, Sheet Protection, and Hyperlinks

**What a viewer does with it:** extract inline `office:annotation` notes (with metadata, geometry, and LibreOffice `loext:resolved`) separately from cell values, evaluate `@table:content-validation-name` condition predicates and help/error/macro alerts, combine `table:protected` with `style:cell-protect` tokens and digest attributes, and capture inline `text:a` hyperlinks.

## Inline annotations and cell hyperlinks

Unlike external OOXML comment parts, ODF embeds `<office:annotation>` directly inside `<table:table-cell>` with metadata (`dc:creator`, ISO 8601 `dc:date`, `meta:date-string`, `meta:creator-initials`), note body (`text:p`, `text:list`), visibility/geometry (`@office:display`, `svg:x`, `svg:y`, `svg:width`, `svg:height`, `draw:caption-point-x`, `draw:caption-point-y`), and LibreOffice Extended `@loext:resolved` (`'true'|'false'`).

Cell hyperlinks sit inline inside `table:table-cell/text:p` as one or more `<text:a>` anchors (`@xlink:type="simple"`, `@xlink:href` target IRI or internal fragment such as `'#Sheet2.A1'` or `'#NamedRange'`, optional `@office:title` hover tooltip, and `@office:target-frame-name` `_blank`/`_self`/`_parent`/`_top`/frame), taking display labels from character data and `text:span` descendants.

## Content validations, protection, and digests

`<table:content-validations>/<table:content-validation>` declares named rules referenced by cells via `@table:content-validation-name`. Rules evaluate `@table:condition` (default OpenFormula namespace `urn:oasis:names:tc:opendocument:xmlns:of:1.2`, prefix `of:`) relative to `@table:base-cell-address`, using type guards (`cell-content-is-whole-number()`, `cell-content-is-decimal-number()`, `cell-content-is-date()`, `cell-content-is-time()`), value comparisons (`cell-content() OP value`, `cell-content-is-between(v1, v2)`, `cell-content-is-not-between(v1, v2)`), text-length predicates (`cell-content-text-length() OP value`, `cell-content-text-length-is-between/not-between(v1, v2)`), `cell-content-is-in-list(...)`, and `is-true-formula(expr)`. `@table:allow-empty-cell` defaults to `true`, and `@table:display-list` defaults to `unsorted` (also `none`, `sort-ascending`). Sibling children supply focus tooltips (`table:help-message[@table:title, @table:display]` default `false`), alerts (`table:error-message[@table:title, @table:display, @table:message-type]` with `stop` default, `warning`, `information`), and failure scripts (`table:error-macro[@table:name, @table:execute]` default `true`).

Sheet locking sets `table:table/@table:protected="true"` (default `false`), while `office:spreadsheet/@table:structure-protected` (default `false`) locks workbook tabs against insertion, deletion, moving, or renaming. Password hashes live in base64 `@table:protection-key` over UTF-8 bytes using `@table:protection-key-digest-algorithm` (`http://www.w3.org/2000/09/xmldsig#sha1` consumer default; `#sha256` recommended). When the sheet is protected, `style:table-cell-properties/@style:cell-protect` selects `none`, `protected`, `formula-hidden`, `hidden-and-protected` (hides formula and evaluated result), or whitespace-separated `'protected formula-hidden'` (locks edits and hides formula while still displaying the result).

## Viewer checklist

- Collect `office:annotation` creator and `text:p` bodies separately from displayed cell values.
- Require both `table:protected="true"` and non-`none` `style:cell-protect` before treating a cell as locked.
- Extract `text:a/@xlink:href` per cell coordinate so external and internal targets align with OOXML hyperlinks.
