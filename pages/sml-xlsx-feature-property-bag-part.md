---
id: "sml/xlsx-feature-property-bag-part"
title: "SpreadsheetML Feature Property Bag part (MS-XLSX §2.1.22)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["FeaturePropertyBags", "CT_FeaturePropertyBags", "CT_FeaturePropertyBag", "CT_ArrayFeatureProperty", "CT_BagFeatureProperty"]
facts: ["sml.xlsxFeatureBag.overview","sml.xlsxFeatureBag.partPackaging","sml.xlsxFeatureBag.presenceRule","sml.xlsxFeatureBag.bagsContainer","sml.xlsxFeatureBag.kvpModel","sml.xlsxFeatureBag.knownTypes","sml.xlsxFeatureBag.arrayAndBagId","sml.xlsxFeatureBag.roundTrip","sml.xlsxFeatureBag.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML Feature Property Bag part

**What a viewer does with it:** detect complements on the style sheet, open the workbook Feature Property Bag relationship, index every `CT_FeaturePropertyBag`, and interpret typed key-value children without discarding unknown bags.

## Packaging

The part uses the featurepropertybag+xml content type and roots at `FeaturePropertyBags`. Its presence is mandatory whenever xfs or dxfs publish complement extensions.

## Bag model

Each bag carries a `type` token plus keyed children (`a`, `bagId`, `i`, `s`, `b`, `d`, `rel`). Arrays such as `MappedFeaturePropertyBags` hold `bagId` indices into sibling bags.

## Viewer checklist

1. Notice complement extensions on styles.
2. Load the bag part.
3. Build the bag index table.
4. Locate XFComplements and DXFComplements roots.
5. Hand per-control resolution to the XF controls page.