---
id: "odf/spreadsheet-annotations-validation"
title: "ODF Calc Cell Annotations, Content Validations, Protection, and Hyperlinks"
format: "ODF Spreadsheet (ODS)"
elements: ["office:annotation","table:content-validations","table:content-validation","table:table/@table:protected","style:cell-protect","text:a"]
facts: ["odf.calc.annotation","odf.calc.contentValidations","odf.calc.sheetProtection","odf.calc.cellHyperlink","odf.calc.validationErrorDisplay","odf.calcAnnotationsValidation.viewer"]
tests: ["corpus/ods/s07-comments-validation-links.ods"]
written_from: "facts only (no spec text in writer context)"
---

# ODF Calc Annotations, Validations, Sheet Protection, and Hyperlinks

**What a viewer does with it:** extract inline `office:annotation` notes separately from cell values, resolve `@table:content-validation-name` rules and error display severities, check both `table:protected` and `style:cell-protect`, and capture cell `text:a/@xlink:href` links.

## Annotations and cell hyperlinks

Unlike external OOXML comment parts, ODF embeds `<office:annotation>` directly inside `<table:table-cell>` alongside Dublin Core creator/date elements and `<text:p>` note text. Cell hyperlinks sit inline inside `<text:p>/<text:a>` elements.

## Content validations and protection

`<table:content-validations>` stores named validation conditions referenced by cell attributes (`@table:content-validation-name`), with alert modes `stop`, `warning`, or `information`. Sheet protection requires `table:protected="true"` paired with a locking `style:cell-protect` value (`protected`, `formula-hidden`, or `hidden-and-protected`).

- Exclude `office:annotation` paragraphs when reading displayed cell text.
- Require active sheet protection and a non-`none` `style:cell-protect` value to treat a cell as locked.
