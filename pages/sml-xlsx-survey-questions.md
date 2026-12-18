---
id: "sml/xlsx-survey-questions"
title: "SpreadsheetML Survey questions (MS-XLSX §2.6.143–§2.6.144)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["questions", "CT_SurveyQuestions", "CT_SurveyQuestion", "ST_QuestionType", "ST_QuestionFormat"]
facts: ["sml.xlsxSurveyQ.overview","sml.xlsxSurveyQ.questionsContainer","sml.xlsxSurveyQ.columnBinding","sml.xlsxSurveyQ.promptAttributes","sml.xlsxSurveyQ.numericAndChoiceHints","sml.xlsxSurveyQ.questionTypeSpace","sml.xlsxSurveyQ.questionFormatSpace","sml.xlsxSurveyQ.perQuestionChrome","sml.xlsxSurveyQ.orderVsColumns","sml.xlsxSurveyQ.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML Survey questions

**What a viewer does with it:** walk the `questions` container in XML order, map each `question` to a table column through `binding`, and render inputs from `type` / `format` while enforcing `required`, defaults, precision, and choice lists.

## Question list

`CT_SurveyQuestions` requires at least one `question` child. Optional `questionsPr` supplies list-level layout. Document order is the user-facing sequence, not necessarily left-to-right column order.

## Bindings and prompts

`binding` must match a `tableColumn` id on the paired table. Optional `text` and `helpText` label the field; `required` defaults false; `defaultValue` prefills answers.

## Types and formats

`ST_QuestionType` selects widget families (`checkBox`, `choice`, `date`, `time`, `multipleLinesOfText`, `number`, `singleLineOfText`). `ST_QuestionFormat` chooses display masks for dates, times, and numbers (including `percent` and `currency`).

## Numeric and choice constraints

`decimalPlaces` caps fractional digits for numeric answers (maximum 15). `rowSource` carries semicolon-separated allowed values, with quoting so individual tokens may include separators.

## Viewer checklist

1. Iterate `question` elements in order.
2. Resolve each `binding` to a column id.
3. Build controls from `type` and `format`.
4. Validate against `required`, `defaultValue`, `decimalPlaces`, and `rowSource`.
5. Write accepted values into the bound columns when appending a response row.