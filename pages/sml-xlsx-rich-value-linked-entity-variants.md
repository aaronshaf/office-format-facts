---
id: "sml/xlsx-rich-value-linked-entity-variants"
title: "SpreadsheetML linked-entity generations (MS-XLSX §2.3.6.1.7.1–§2.3.6.1.7.2)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["_linkedentity", "_linkedentitycore", "_linkedentity2", "_linkedentity2core", "CT_RichValueStructure"]
facts: ["sml.xlsxRichLe2.overview","sml.xlsxRichLe2.v1WrapperType","sml.xlsxRichLe2.v1CoreType","sml.xlsxRichLe2.v1CoreOptionalKeys","sml.xlsxRichLe2.v2WrapperType","sml.xlsxRichLe2.v2CoreType","sml.xlsxRichLe2.v2CoreOptionalKeys","sml.xlsxRichLe2.identityComposite","sml.xlsxRichLe2.cviRequiredVsOptional","sml.xlsxRichLe2.refreshFlagSemantics","sml.xlsxRichLe2.providerLinkFields","sml.xlsxRichLe2.tooltipArrays","sml.xlsxRichLe2.outdatedReason","sml.xlsxRichLe2.domainStringSupplement","sml.xlsxRichLe2.retrievedTimestamp","sml.xlsxRichLe2.keyFlagDefaults","sml.xlsxRichLe2.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML linked-entity generations

**What a viewer does with it:** distinguish generation-1 and generation-2 connected entities, resolve nested core rows through `%cvi`, and build refresh keys from culture, entity id, and service domain (plus optional domain string).

## Generation-1 (`_linkedentity`)

The wrapper type is `_linkedentity` and always points at a `_linkedentitycore` row through required `%cvi`. The core row carries `%EntityCulture`, `%EntityId`, and `%EntityServiceId` plus optional provider links, refresh flags, and service tokens.

## Generation-2 (`_linkedentity2`)

The `_linkedentity2` wrapper inlines the identity triple and may optionally reference `_linkedentity2core` through `%cvi`. The generation-2 core repeats identity fields and may add tooltip arrays, retrieval timestamps, classification ids, and outdated-reason integers.

## Viewer pipeline

Pick the generation from `structure/@t`, follow `%cvi` when required or present, zip parallel tooltip arrays by index, and honor default key flags so ancillary provider fields stay visible in cards and dot notation.