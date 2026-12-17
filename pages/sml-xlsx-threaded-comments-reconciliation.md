---
id: "sml/xlsx-threaded-comments-reconciliation"
title: "SpreadsheetML threaded comment legacy placeholder reconciliation (MS-XLSX §2.3.7.3)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["comment", "threadedComment", "guid", "authors"]
facts: ["sml.xlsxTcRec.chapterRole","sml.xlsxTcRec.placeholderVisibility","sml.xlsxTcRec.uidCorrespondence","sml.xlsxTcRec.authorTcMarker","sml.xlsxTcRec.refAgreement","sml.xlsxTcRec.loadOrder","sml.xlsxTcRec.stepOneScope","sml.xlsxTcRec.moveCase","sml.xlsxTcRec.deleteCase","sml.xlsxTcRec.stepTwoScope","sml.xlsxTcRec.copyCase","sml.xlsxTcRec.orphanCase","sml.xlsxTcRec.situationTable","sml.xlsxTcRec.topLevelOnlyStepOne","sml.xlsxTcRec.firstPlaceholderWins","sml.xlsxTcRec.compatWarningText","sml.xlsxTcRec.crossSheetThreads","sml.xlsxTcRec.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Threaded comment legacy placeholder reconciliation

**What a viewer does with it:** after all workbook parts load, align threaded comment anchors with synthesized legacy comment placeholders so moves, deletes, copies, and orphans made in older Excel builds normalize before display.

## Placeholder role

Each top-level thread may have a legacy `comments` placeholder. Placeholders SHOULD stay hidden in threaded-capable UI. Link rows by matching legacy `guid` to `threadedComment/@id` and by parsing author strings of the form `tc={uid}`.

## Two-step reconciliation

**Step 1 (threads):** For every top-level threaded comment in the workbook, if a placeholder moved, rewrite all `ref` values in the thread to the placeholder cell; if no placeholder exists, delete the whole thread.

**Step 2 (placeholders):** When multiple placeholders reference one thread, copy the thread for each extra placeholder and assign fresh ids to every copied comment including replies. Drop placeholders that lack a threaded partner.

## Situation summary

| Situation | Action |
| --- | --- |
| Move | Placeholder at different `ref` → move threaded refs |
| Delete | Placeholder missing → delete thread |
| Copy | Multiple placeholders → clone thread with new ids |
| Orphan | Placeholder without thread → remove placeholder |

## Viewer checklist

- Index placeholders by `guid` and `tc=` author tokens workbook-wide.
- Run step 1 before step 2.
- Show `threadedComment` text, not placeholder compatibility warnings.
- Reconcile before placing callouts in the sheet view.