---
id: "sml/xlsx-rich-value-image-url-local"
title: "SpreadsheetML ImageUrl and Local Image rich values (MS-XLSX §2.3.6.1.6, §2.3.6.1.8)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["_imageurl", "_localImage", "CT_RichValueStructure", "CT_RichValueRelRelationship"]
facts: ["sml.xlsxRichImageUrl.overview","sml.xlsxRichImageUrl.typeToken","sml.xlsxRichImageUrl.requiredAddress","sml.xlsxRichImageUrl.optionalAttributionSize","sml.xlsxRichImageUrl.optionalAttributionRef","sml.xlsxRichImageUrl.optionalText","sml.xlsxRichImageUrl.optionalMoreImagesAddress","sml.xlsxRichImageUrl.optionalComputedImage","sml.xlsxRichImageUrl.keyFlagDefaults","sml.xlsxRichImageUrl.attributionThreshold","sml.xlsxRichImageUrl.nestedAttributionIndex","sml.xlsxRichImageUrl.altTextFallback","sml.xlsxRichImageUrl.computedRecovery","sml.xlsxRichImageUrl.moreImagesHint","sml.xlsxRichLocalImage.overview","sml.xlsxRichLocalImage.typeToken","sml.xlsxRichLocalImage.requiredRelIdentifier","sml.xlsxRichLocalImage.rvRelPrefixRule","sml.xlsxRichLocalImage.relationshipShape","sml.xlsxRichLocalImage.calcOriginEnum","sml.xlsxRichLocalImage.calcOriginProducerRule","sml.xlsxRichLocalImage.calcOriginFormulaMapping","sml.xlsxRichLocalImage.optionalText","sml.xlsxRichLocalImage.flagDefaults","sml.xlsxRichLocalImage.inCellRelationship","sml.xlsxRichLocalImage.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML ImageUrl and Local Image rich values

**What a viewer does with it:** draw a picture inside a cell from one of two sources. An ImageUrl record names a remote picture by address; a Local Image record names a picture packaged inside the workbook.

## Choosing the picture source

Branch on `structure/@t`. `_imageurl` records fetch from `Address`. `_localImage` records resolve `_rvRel:LocalImageIdentifier` through the Rich Value Rels part and draw the packaged media. Keep the two paths separate; they share the alt-text slot and the provenance model, nothing else.

## ImageUrl keys

- `Address` (string) is the only required key and the primary locator.
- `Attribution` (r) points at a nested SourceAttribution record. Decode it as `_sourceattribution`, not as a property bag.
- `Attribution Size` (integer, pixels) is the threshold at which attribution must be shown.
- `Text` is alt text. `More Images Address` is a secondary gallery link. `ComputedImage` (boolean) permits on-demand generation as a fallback.
- Keys not in this list use the §2.3.6.3 flag defaults: visible in card view, dot notation and autocomplete.

## Local Image keys

- `_rvRel:LocalImageIdentifier` (integer, zero-based) is required. It indexes a CT_RichValueRelRelationship entry. The `_rvRel` prefix rule applies to any key with that prefix.
- `CalcOrigin` (integer enum) records how the picture was created for the accessibility checker. Producers set it at creation; viewers keep it as metadata. `Formula` covers pictures produced by `IMAGE()`; `Standalone` covers pictures stored directly in a cell; `StandaloneDecorative` marks pictures the author set as decorative.
- `Text` is the alt text, shared with ImageUrl.

## Viewer behavior

- A missing or dangling rels index degrades to a placeholder picture; it must not stop the workbook from opening.
- Treat `CalcOrigin` as provenance for accessibility reports, not as a rendering switch.
- Alt text is the accessible name. Do not derive it from the `Address` string.
- When the `Attribution` reference does not decode to a source record, drop the provenance chip and keep the picture.
- When an ImageUrl has `ComputedImage` set and its address cannot be retrieved, on-demand generation is a permitted recovery path. The address still comes first.

## Viewer checklist

1. Detect `_imageurl` or `_localImage` on the structure token.
2. For ImageUrl: read `Address`, then the optional keys.
3. For Local Image: resolve the zero-based rels index and follow its `r:id`.
4. Keep alt text, record `CalcOrigin` as provenance, and fall back cleanly on any dangling reference.
