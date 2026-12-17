---
id: "ecma/supporting-ml-shared-services"
title: "Supporting ML: metadata, math, bibliography (ECMA-376 Part 1 §8.7.2–§8.7.5)"
format: "OOXML"
elements: ["Custom XML","core properties","extended properties","custom properties","Office Math","Bibliography"]
facts: ["ecma.supportingMl.customXml.role","ecma.supportingMl.customXml.schemaCompanion","ecma.supportingMl.fileProps.corePurpose","ecma.supportingMl.fileProps.coreHostAgnostic","ecma.supportingMl.fileProps.extendedPurpose","ecma.supportingMl.fileProps.extendedWordExamples","ecma.supportingMl.fileProps.extendedSheetExamples","ecma.supportingMl.fileProps.extendedPresentationExamples","ecma.supportingMl.fileProps.customDefinition","ecma.supportingMl.fileProps.customTypedValues","ecma.supportingMl.math.purpose","ecma.supportingMl.math.oMathRoot","ecma.supportingMl.math.oMathParaRoot","ecma.supportingMl.math.outermostChoice","ecma.supportingMl.bibliography.purpose","ecma.supportingMl.bibliography.citationLink","ecma.supportingMl.bibliography.listAssembly","ecma.supportingMl.sharedVsHostMl","ecma.supportingMl.fileProps.threeTiers","ecma.supportingMl.services.informativeBoundary"]
tests: ["corpus/docx/t01-two-plain-runs.docx"]
written_from: "facts only (no spec text in writer context)"
---

# Supporting ML: shared services

**What a viewer does with it:** read custom XML property descriptors, the three metadata tiers, equation roots, and bibliography stores without assuming a single host vocabulary.

## Custom XML data properties

Packages may hold **arbitrary XML** payloads with companion schema metadata so solutions can validate business records alongside the main document.

## File properties (three tiers)

| Tier | Scope |
|------|--------|
| Core | Portable fields such as creator, creation time, title, and description—shared across Word, Excel, PowerPoint, and other OPC uses |
| Extended | Office-specific summaries: word counts and page stats for documents, sheet titles for workbooks, slide and note counts (plus hidden-slide flags) for presentations |
| Custom | User-defined name–value pairs (client, milestones, document numbers, flags) each with an explicit **typed** value |

Pick the correct properties part before editing metadata in place.

## Office Math

**Math** markup formats equations inside documents. A lone equation uses an **oMath** root. Multiple equations grouped in one math paragraph use **oMathPara** containing one or more nested **oMath** children.

## Bibliography

**Bibliography** structures store reference records reused by in-body **citations** and by the formatted reference list at document end—not from ad hoc plain text alone.

## Relation to host markup

Wordprocessing, Spreadsheet, and Presentation languages model each primary artifact; clause **8.7** introduces these shared services. Subclauses 8.7.2–8.7.5 are informative—confirm element rules in the normative Part 1 chapters for each feature.