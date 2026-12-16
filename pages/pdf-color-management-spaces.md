---
id: "pdf/color-management-spaces"
title: "PDF colour spaces, spot inks, default remapping, and colour management"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["CalGray","CalRGB","Lab","ICCBased","DefaultGray","DefaultRGB","DefaultCMYK","Separation","DeviceN","Indexed","CS","cs","SCN","scn","ri","UseBlackPtComp"]
facts: ["pdf.cspace.calGrayAndCalRgb","pdf.cspace.labSpace","pdf.cspace.labAlternateToDisplayRgb","pdf.cspace.iccBasedAndAlternate","pdf.cspace.defaultColorSpaceRemapping","pdf.cspace.separationAllAndNone","pdf.cspace.tintTransformEvaluation","pdf.cspace.deviceNAndNChannel","pdf.cspace.indexedPaletteLookup","pdf.cspace.operatorFamiliesAndReset","pdf.cspace.initialPageColorDefaults","pdf.cspace.renderingIntents","pdf.cspace.blackPointCompensationPdf20","pdf.cspace.cmykToRgbFallbackFormula","pdf.cspace.outputIntentBlendingFallbackPdf20"]
tests: ["corpus/pdf/d23-color-management-spaces.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF colour spaces, spot inks, default remapping, and colour management

**What a viewer does with it:** resolve calibrated `/CalGray`, `/CalRGB`, `/Lab`, and `/ICCBased` spaces, apply `/DefaultGray`/`/DefaultRGB`/`/DefaultCMYK` remapping, evaluate `/Separation` (`/All`, `/None`) and `/DeviceN` spot tints, decode `/Indexed` palettes (`hival <= 255`), and apply rendering intents, black point compensation, and ICC CMYK conversion.

## Calibrated, ICC, and remapped colour spaces

- **`/CalGray`, `/CalRGB`, `/Lab`, `/ICCBased`**: CIE-based spaces transform through XYZ to display RGB; `/Lab` alternates clamp `L*` to `[0, 100]`, clip `a*`/`b*` to `/Range` (default `[-100, 100, -100, 100]`), and chromatically adapt from document `/WhitePoint` (often D50) to display D65 before sRGB; `/ICCBased` falls back to `/Alternate` (or `Device*` by `/N` 1/3/4) if the ICC stream is unsupported (PDF 2.0 supports ICC v4.3).
- **Default remapping**: `/Resources /ColorSpace` keys `/DefaultGray`, `/DefaultRGB`, and `/DefaultCMYK` transparently redirect plain `g`/`rg`/`k` operators to calibrated spaces.
- **Intents & BPC**: `ri` selects `AbsoluteColorimetric`, `RelativeColorimetric` (default), `Saturation`, or `Perceptual`; PDF 2.0 adds `/UseBlackPtComp` (`/ON`, `/OFF`, `/Default`) and `/OutputIntents` page blending-space fallback.

## Spot inks, palettes, operators, and CMYK conversion

- **Spot & multi-ink**: `/Separation` and `/DeviceN` evaluate `tintTransform` (Type 0 sampled, Type 2 exponential with default `/C0=[0]` `/C1=[1]`, Type 3 stitching, Type 4 PostScript calculator) into `alternateSpace` — not a `1 - tint` DeviceGray shortcut (`/All` paints all inks, `/None` paints nothing); `/DeviceN` / `/NChannel` mixes multiple spot and process inks.
- **`/Indexed`**: `[/Indexed base hival lookup]` with `hival <= 255` and `base` not `/Indexed` or `/Pattern`.
- **Operators & defaults**: uppercase (`G`, `RG`, `K`, `CS`, `SC`, `SCN`) sets stroking colour and lowercase sets fill/text colour; page start defaults to `/DeviceGray` `0.0`; `CS`/`cs` resets the active colour to the new space's default.
- **CMYK conversion**: prefer ICC CMYK profiles over the naive `1 - min(1, C + K)` fallback.

## Viewer checklist

- Reset the active colour to the space's default whenever `CS`/`cs` switches colour spaces.
- Remap `g`/`rg`/`k` when `/DefaultGray`/`/DefaultRGB`/`/DefaultCMYK` exists in `/Resources /ColorSpace`.
- Skip painting `/Separation /None` and paint registration black for `/Separation /All`.
- Prefer ICC profiles over naive `1 - min(1, C + K)` when previewing `DeviceCMYK`.
