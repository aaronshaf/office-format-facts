---
id: "pdf/halftones-transfer-overprint"
title: "PDF halftones, transfer curves, black generation, and overprint control"
format: "pdf"
elements: ["ExtGState","OP","op","OPM","CompatibleOverprint","HT","HalftoneType","Frequency","Angle","SpotFunction","TR","TR2","BG","BG2","UCR","UCR2","HTP","UseBlackPtComp","SA","FL","SM"]
facts: ["pdf.halftone.overprintFlags","pdf.halftone.opm1NonZeroRule","pdf.halftone.overprintTransparencyInteraction","pdf.halftone.halftoneDictTypes","pdf.halftone.type1SpotFunctions","pdf.halftone.type5MultiColorant","pdf.halftone.transferFunctions","pdf.halftone.blackGeneration","pdf.halftone.undercolorRemoval","pdf.halftone.halftoneOriginPdf20","pdf.halftone.blackPointCompensationPdf20","pdf.halftone.strokeAdjustment","pdf.halftone.flatnessAndSmoothness","pdf.halftone.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# PDF halftones, transfer curves, black generation, and overprint control

**What a viewer does with it:** resolve `/OP`, `/op`, and `/OPM` overprint modes (including `CompatibleOverprint` inside CMYK transparency groups), honor PDF 2.0 `/UseBlackPtComp` and rasterization parameters (`/SA`, `/FL`, `/SM`), and reserve device-specific `/HT` halftones, `/TR2` transfer curves, `/BG2`, and `/UCR2` for separation RIPs rather than standard RGB screen viewing.

## Overprint flags, `/OPM 1`, and transparency

`ExtGState` controls overprinting through `/OP` (stroking overprint, default `false`), `/op` (non-stroking overprint), and `/OPM` (overprint mode `0` or `1`, default `0`). Whenever `/op` is omitted from an `ExtGState` dictionary, non-stroking overprint inherits the current value of `/OP`.

Under `/OPM 1` (non-zero overprint mode), painting in `/DeviceCMYK`, four-component `ICCBased` CMYK, `/Separation`, or `/DeviceN` preserves the backdrop color in every component whose source value is `0.0`, while components greater than `0.0` overwrite the backdrop. Under `/OPM 0`, even `0.0` channels knock out the backdrop. Inside transparency groups, overprint interacts with the `CompatibleOverprint` blend behavior so CMYK plates compose consistently with opaque output; opaque `/DeviceRGB` and `/DeviceGray` paints always knock out CMYK and spot channels regardless of `/OP` or `/op`.

## Halftones (`/HT` and `/HTP`)

`/ExtGState /HT` selects either `/Default` or a halftone dictionary/stream keyed by `/HalftoneType`:

- **Type 1**: single screen defined by `/Frequency`, `/Angle`, and `/SpotFunction` (either a PDF/PostScript function or standard names such as `SimpleDot`, `InvertedSimpleDot`, `DoubleDot`, `CosineDot`, `Line`, `Round`, `Ellipse`, or `Diamond`).
- **Type 5**: multi-colorant wrapper mapping ink names (`/Cyan`, `/Magenta`, `/Yellow`, `/Black`, spot names) and a mandatory `/Default` entry to Type 1, 6, 10, or 16 sub-halftones.
- **Types 6, 10, and 16**: stream-based threshold arrays (8-bit zero-angle, angled two-square cell, and 16-bit non-square grid).

PDF 2.0 adds `/ExtGState /HTP`, a two-number `[x y]` user-space origin that locks halftone dot phase across repeated or tiled artwork.

## Transfer curves, black generation, and undercolor removal

`/TR` (deprecated) and `/TR2` specify per-component dot-gain calibration as one 1-in/1-out function, a four-element `[C M Y K]` function array, `/Identity`, or (for `/TR2`) `/Default`. For legacy RGB-to-CMYK conversion, `/BG` / `/BG2` computes black ink `k = BG(min(1 - r, 1 - g, 1 - b))`, and `/UCR` / `/UCR2` subtracts `UCR(k)` from cyan, magenta, and yellow (`c = min(1, max(0, 1 - r - UCR(k)))`, clamped to `[0.0, 1.0]`). ISO 32000-2 deprecates `/BG`, `/BG2`, `/UCR`, `/UCR2`, `/TR`, and `/TR2` in favor of ICC profiles and output intents.

## Black-point compensation and rasterization tolerances

PDF 2.0 `/ExtGState /UseBlackPtComp` accepts `/ON`, `/OFF`, or `/Default` (implicit default when absent) to control black-point mapping across CIE/ICC conversions. Rasterization precision uses `/SA` (automatic stroke adjustment boolean, default `false`), `/FL` (flatness tolerance in device pixels `[0..100]`, default `1.0`, also set by the `i` operator), and `/SM` (shading colour smoothness tolerance in `[0.0..1.0]`).

## Viewer checklist

- Inherit `/op` from `/OP` when omitted, and simulate CMYK/spot overprint preview for print-intent documents.
- Restrict `/OPM 1` zero-channel preservation to CMYK, `Separation`, and `DeviceN` spaces, keeping RGB/Gray knockouts intact.
- Use `CompatibleOverprint` blending inside CMYK transparency groups when overprint preview is active.
- Ignore device-specific `/HT`, `/HTP`, `/TR`/`/TR2`, `/BG`/`/BG2`, and `/UCR`/`/UCR2` in continuous-tone RGB screen viewers unless emulating a target press RIP.
- Honor PDF 2.0 `/UseBlackPtComp` in ICC transforms alongside `/SA`, `/FL`, and `/SM` during rasterization.
