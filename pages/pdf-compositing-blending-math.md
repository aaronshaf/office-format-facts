---
id: "pdf/compositing-blending-math"
title: "PDF transparency compositing equations, blend modes, soft masks, and groups"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["BM","CA","ca","AIS","SMask","Group","I","K","CS","BC","TR","OP","OPM"]
facts: ["pdf.comp.sourceOverBasicEquation","pdf.comp.separableBlendFormulas","pdf.comp.contrastBlendFormulas","pdf.comp.nonSeparableHslLuminosity","pdf.comp.blendingColorSpaceCmykVsRgb","pdf.comp.shapeVsOpacityAis","pdf.comp.softMaskLuminosityConversion","pdf.comp.softMaskAlphaExtraction","pdf.comp.nonIsolatedBackdropRemoval","pdf.comp.knockoutGroupSemantics","pdf.comp.overprintAndTransparency","pdf.comp.pageTransparencyGroup","pdf.comp.zeroAlphaGuard"]
tests: ["corpus/pdf/d06-colors-transparency.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF transparency compositing equations, blend modes, soft masks, and groups

**What a viewer does with it:** evaluate ISO 32000 Source-Over compositing, separable and non-separable blend modes, `/Alpha` vs `/Luminosity` soft masks, isolated/non-isolated backdrop removal, knockout groups, and `CompatibleOverprint` without divide-by-zero NaN artifacts.

## Compositing and blend mode equations

- **Basic Source-Over**: `alpha_r = alpha_b + alpha_s - alpha_b * alpha_s`, guarding `alpha_r == 0` to avoid divide-by-zero NaNs.
- **Separable modes**: `Normal`, `Multiply` (`cb*cs`), `Screen` (`cb+cs-cb*cs`), `Darken`, `Lighten`, `Difference` (`|cb-cs|`), `Exclusion`, plus contrast modes `HardLight`, `Overlay`, `ColorDodge`, `ColorBurn`, and `SoftLight` (PDF 1.5+ piecewise `D(cb)`).
- **Non-separable HSL modes**: `Hue`, `Saturation`, `Color`, `Luminosity` use exact PDF luminance weights `0.30*R + 0.59*G + 0.11*B`.
- **Blending colour space**: subtractive `DeviceCMYK` complements channels (`1 - c`) around separable blend modes so `Multiply` still darkens.

## Soft masks, groups, `/AIS`, and overprint

- **Soft masks**: `/S /Luminosity` composites `/G` over `/BC`, computes luminance `Y`, and applies `/TR`; `/S /Alpha` ignores `/BC` and extracts group alpha `alpha_g` directly.
- **Groups & `/AIS`**: non-isolated (`/I false`) groups remove initial backdrop `C_0` before blending back; knockout (`/K true`) groups composite each child against `C_0`; `/AIS true` treats `/CA`/`/ca`/`/SMask` as shape rather than opacity.
- **Page group & overprint**: omitted `/Page /Group` defaults to non-isolated, non-knockout over opaque white; `CompatibleOverprint` preserves untouched backdrop inks under `/BM /Normal` + `/OPM 1`.

## Viewer checklist

- Guard `alpha_r == 0` and `alpha_g == 0` to prevent NaN black blocks in soft-masked regions.
- Use `0.30*R + 0.59*G + 0.11*B` for non-separable HSL modes and `/Luminosity` soft masks.
- Remove initial backdrop `C_0` when compositing non-isolated (`/I false`) transparency groups.
- Complement CMYK channels before applying separable blend formulas in CMYK blending spaces.
