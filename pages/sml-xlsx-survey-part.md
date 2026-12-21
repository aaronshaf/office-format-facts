---
id: "sml/xlsx-survey-part"
title: "SpreadsheetML Survey part (MS-XLSX §2.1.9)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["survey", "CT_Survey", "CT_SurveyElementPr", "ST_SurveyPosition"]
facts: ["sml.xlsxSurvey.overview","sml.xlsxSurvey.partPackaging","sml.xlsxSurvey.tableAssociation","sml.xlsxSurvey.rootLayout","sml.xlsxSurvey.identityAttributes","sml.xlsxSurvey.elementPrRole","sml.xlsxSurvey.elementPrLayout","sml.xlsxSurvey.positionEnumeration","sml.xlsxSurvey.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML Survey part

**What a viewer does with it:** reach the Survey part through the Table that owns the `office/2010/relationships/Survey` link, parse `CT_Survey`, then pair layout hints with the question definitions in the nested `questions` block.

## Packaging

Content type `application/vnd.ms-excel.Survey+xml`, root element `survey`, vocabulary `office/spreadsheetml/2010/11/main` on the Microsoft schema host. The part does not float at workbook scope; only the bound table points at it.

## Survey root

Required attributes: numeric `id` (unique per workbook) and `guid`. Optional shared-string `title` and `description`. Child sequence: optional `surveyPr`, `titlePr`, `descriptionPr`; required `questions`; optional `extLst`.

## Layout chrome

`CT_SurveyElementPr` can decorate the whole survey, headings, the question list, or individual prompts (the latter via the questions fact set). Optional pixel bounds (`top`, `left`, `right`, `bottom`, `width`, `height`), `cssClass`, and `position` (`absolute`, `fixed`, `relative`, `static`, `inherit`) guide form designers rather than worksheet grid metrics.

## Viewer checklist

1. Open from the Table part relationship.
2. Read survey identity fields.
3. Apply optional survey-level and heading layout properties.
4. Delegate to question facts for bindings and controls.
5. Validate bindings against table column ids before persisting answers.