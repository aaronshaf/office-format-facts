---
id: "sml/xlsx-rich-value-web-image"
title: "SpreadsheetML web image rich values (MS-XLSX §2.3.6.1.11, §2.1.20)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["_webimage", "webImagesSrd", "CT_WebImagesSupportingRichData", "CT_WebImageSupportingRichData", "CT_WebImageSupportingRichDataRelationship"]
facts: ["sml.xlsxRichWebImage.overview","sml.xlsxRichWebImage.typeToken","sml.xlsxRichWebImage.requiredIdentifier","sml.xlsxRichWebImage.optionalAttribution","sml.xlsxRichWebImage.optionalText","sml.xlsxRichWebImage.optionalComputedImage","sml.xlsxRichWebImage.imageSizingModes","sml.xlsxRichWebImage.explicitDimensions","sml.xlsxRichWebImage.calcOrigin","sml.xlsxRichWebImage.keyFlagDefaults","sml.xlsxRichWebImage.partContentType","sml.xlsxRichWebImage.partPrerequisites","sml.xlsxRichWebImage.webImagesSrdRoot","sml.xlsxRichWebImage.supportingRecordShape","sml.xlsxRichWebImage.relationshipRoleMapping","sml.xlsxRichWebImage.identifierResolution","sml.xlsxRichWebImage.sizingBehavior","sml.xlsxRichWebImage.attributionViaSpb","sml.xlsxRichWebImage.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML web image rich values

**What a viewer does with it:** draw a picture fetched from a network location. The cell's rich value holds only an index; the locator, link and picture relationships live in a separate supporting part.

## Resolving the picture

1. Detect `structure/@t` equal to `_webimage`.
2. Read `WebImageIdentifier`, a zero-based index into the `webImagesSrd` children, in document order.
3. Follow the supporting record's `address` relationship for the source link, `blip` for picture data when present, and `moreImagesAddress` for a gallery link.

The supporting part (`application/vnd.ms-excel.rdrichvaluewebimage+xml`) is reached through an implicit relationship from the Rich Value Data part. The package must also contain Rich Value Data and Rich Value Structure parts.

## Optional keys

- `Attribution` (spb) indexes a supporting property bag with source and usage-rights data. This path differs from the r-typed SourceAttribution reference used by ImageUrl.
- `Text` is alt text. `ComputedImage` (boolean) permits on-demand generation.
- `ImageSizing` (integer): 0 fits the cell and keeps the aspect ratio; 1 fits the cell and ignores the aspect ratio; 2 keeps the original size and may overflow; 3 uses explicit dimensions.
- `ImageHeight` and `ImageWidth` (real, pixels) are meaningful only when `ImageSizing` is 3.
- `CalcOrigin` (integer enum) is producer metadata shared with the Local Image type.

## Viewer behavior

- Apply dimension hints only in sizing mode 3. Otherwise lay out by the sizing mode alone.
- Keep alt text as the accessible name even when the picture cannot load.
- When `blip` is missing and the address cannot be fetched, fall back to alt text and, if `ComputedImage` is set, on-demand generation.
- Normalize Attribution from spb and ImageUrl's SourceAttribution into one provenance model before drawing chips or footers.
- Resolve identifiers once per workbook and cache the list; each picture then costs one lookup.

## Viewer checklist

1. Detect `_webimage` on the structure token.
2. Resolve `WebImageIdentifier` against `webImagesSrd`.
3. Use `address` for the link, `blip` for image data, `moreImagesAddress` for navigation.
4. Apply `ImageSizing`, using height and width only for mode 3.
5. Keep alt text, decode Attribution as a property bag, and never write back `CalcOrigin`.
