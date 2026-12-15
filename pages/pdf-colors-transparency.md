---
id: "pdf/colors-transparency"
title: "PDF color spaces, patterns, shadings, blend modes, and transparency groups"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["/ColorSpace","/ICCBased","/Indexed","/Pattern","/Shading","/ExtGState","/BM","/SMask","/Group"]
facts: ["pdf.color.operatorsAndDefaults","pdf.color.deviceAndDefaultSpaces","pdf.color.cieSpaces","pdf.color.iccBasedAndPdf20","pdf.color.indexedSpace","pdf.color.separationAndDeviceN","pdf.color.tilingPatterns","pdf.color.shadings","pdf.color.renderingIntents","pdf.color.blendModes","pdf.color.opacityAndAlphaShape","pdf.color.softMaskDict","pdf.color.transparencyGroups","pdf.color.viewer"]
tests: ["corpus/pdf/d06-colors-transparency.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF color spaces, patterns, and transparency

**What a viewer does with it:** maintain separate stroking and nonstroking colour state starting at `/DeviceGray` `0.0`, remap device operators through `/Default*` spaces when supplied, anchor tiling/shading `/Matrix` to page or form space, and composite `/BM`, `/CA`/`/ca`, `/SMask`, and `/Group` transparency layers inside the active blending space.

## Colour operators, device remapping, and CIE/ICC spaces

Graphics state starts with both stroking and nonstroking spaces set to `/DeviceGray` and colour components at `0.0`. `CS`/`cs` bind a space and reset that channel's colour value to black/`0.0`, `SC`/`sc` set numeric components, `SCN`/`scn` additionally accept `/Pattern`, `/Separation`, `/DeviceN`, and `/ICCBased` operands, and `G`/`g`, `RG`/`rg`, and `K`/`k` switch space and components in one step.

Device channels (`1` gray, `3` RGB, `4` CMYK) clamp to `[0.0, 1.0]`. Whenever `/Resources /ColorSpace` defines `/DefaultGray`, `/DefaultRGB`, or `/DefaultCMYK`, viewers substitute that CIE-based space for device operators, images, and shadings with matching channel counts. Rendering intent defaults to `/RelativeColorimetric` (`ri`, `/ExtGState /RI`, or image `/Intent`), falling back to `/RelativeColorimetric` if an intent name is unknown among `/RelativeColorimetric`, `/AbsoluteColorimetric`, `/Saturation`, and `/Perceptual`.

Calibrated and ICC spaces parameterize XYZ conversions:

- `/CalGray` & `/CalRGB`: require positive `/WhitePoint [Xw 1.0 Zw]`; `/BlackPoint` defaults to `[0.0 0.0 0.0]`, `/Gamma` defaults to `1.0` or `[1.0 1.0 1.0]`, and `/CalRGB /Matrix` defaults to identity `[1 0 0 0 1 0 0 0 1]`.
- `/Lab`: clamps `L*` to `[0, 100]` and `a*`/`b*` to `/Range` (default `[-100 100 -100 100]`).
- `/ICCBased`: requires `/N` in `{1, 3, 4}`, optional `/Alternate` fallback (`/DeviceGray|RGB|CMYK` if omitted), and `/Range` (`[0.0 1.0 ...]` default). PDF 2.0 expands support from ICC `4.2.0.0` to `4.3.0` (`ICC.1:2010`) and adds `/ExtGState /UseBlackPtComp` (`/ON`, `/OFF`, `/Default`).

## Indexed, Separation, DeviceN, tiling patterns, and shadings

`[/Indexed base hival lookup]` (`0 <= hival <= 255`) clamps integer index `i` to `[0, hival]` and unpacks `m * (hival + 1)` bytes onto `base`'s component range (`base` cannot be `/Pattern` or `/Indexed`). `[/Separation name alternateSpace tintTransform]` and `[/DeviceN names alternateSpace tintTransform attributes]` map `[0.0, 1.0]` subtractive tints via `tintTransform` into `alternateSpace` on composite viewers; `/Separation /None` paints nothing while `/All` marks every plate.

Pattern and shading fills anchor `/Matrix` (default identity) to the enclosing page or Form XObject space rather than current CTM:

- **Tiling (`/PatternType 1`):** `/PaintType 1` carries internal colour operators, whereas `/PaintType 2` acts as an uncoloured mask tinted by `SCN`/`scn` operands; requires `/BBox`, nonzero `/XStep`/`/YStep`, `/Resources`, and `/TilingType` `1..3`.
- **Shadings (`/PatternType 2` and `sh`):** support `/ShadingType` `1` (Function), `2` (Axial `/Coords [x0 y0 x1 y1]`), `3` (Radial `/Coords [x0 y0 r0 x1 y1 r1]`), `4` (Free-form Gouraud), `5` (Lattice Gouraud), `6` (Coons patch), and `7` (Tensor-product patch). Defaults are `/Domain [0.0 1.0]`, `/Extend [false false]`, and `/AntiAlias false`; `/Background` paints unreached pattern area under `/PatternType 2` only and is ignored by `sh`.

## Transparency blending, soft masks, and 1.7 to 2.0 deltas

`/ExtGState` (`gs`) governs object alpha and compositing (`corpus/pdf/d06-colors-transparency.pdf` exercises `/ca 0.5`):

- **Constant alpha & shape:** `/CA` (stroking) and `/ca` (nonstroking) default to `1.0` independently inside `[0.0, 1.0]`—omitting `/ca` preserves prior nonstroking alpha. `/AIS` (default `false`) switches `/CA`, `/ca`, and `/SMask` from opacity to shape modulation when `true`.
- **Blend modes (`/BM`):** 12 separable modes (`/Normal` default, `/Multiply`, `/Screen`, `/Overlay`, `/Darken`, `/Lighten`, `/ColorDodge`, `/ColorBurn`, `/HardLight`, `/SoftLight`, `/Difference`, `/Exclusion`) plus 4 HSL modes (`/Hue`, `/Saturation`, `/Color`, `/Luminosity`). PDF 2.0 deprecates `/Compatible` and `/BM` name arrays in favor of a single standard blend name.
- **Soft masks (`/SMask`):** defaults to `/None`, or `/Type /Mask` with `/S /Alpha` (group alpha, ignoring `/BC`) or `/S /Luminosity` (composites `/G` over `/BC` backdrop, default black, and extracts grayscale luminance). Non-`/Identity` `/TR` functions are deprecated in PDF 2.0.
- **Transparency groups (`/Group`):** `/S /Transparency` sets blending `/CS` (device/CIE Gray, RGB, or CMYK), `/I` isolated (`false` default; `true` starts from a zero-alpha backdrop), and `/K` knockout (`false` default; `true` composites direct children against the group's initial backdrop). When Page `/Group /CS` is omitted, PDF 2.0 resolves the destination ICC profile from `/OutputIntents` before falling back to device space, and deprecates `/TR`, `/TR2`, and `/HTP`.

## Viewer checklist

- Apply `/DefaultGray`, `/DefaultRGB`, and `/DefaultCMYK` overrides before interpreting device colour values.
- Keep `/CA` and `/ca` independent in `[0.0, 1.0]`, and reset active colour components whenever `CS` or `cs` changes colour space.
- Anchor `/Pattern` `/Matrix` transforms to the enclosing page or Form XObject space instead of composing with the current CTM.
- Composite `/I` isolated and `/K` knockout `/Group` layers using `/Group /CS` (or `/OutputIntents` fallback in PDF 2.0) and single-name `/BM` modes.
