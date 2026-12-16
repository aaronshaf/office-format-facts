---
id: "pml/media-smartart-effects"
title: "PowerPoint media, SmartArt fallbacks, 3D/WordArt, table styles, and text-box insets"
format: "OOXML PresentationML (PPTX)"
elements: ["a:blipFill","a:srcRect","a:tile","p:nvPr","dgm:relIds","dsp:drawing","a:scene3d","a:sp3d","a:prstTxWarp","p14:sectionLst","p159:morph","a:tblPr","a:tr","a:tcPr","p:style","a:bodyPr","a:tabLst","p:oleObj"]
facts: ["pml.media.blipFillCropAndTile","pml.pic.blipFillOpacityCropFlip","pml.media.audioVideoPosterFrame","pml.smartart.relIdsAndFallbackDrawing","pml.effects.scene3dAndSp3d","pml.text.wordArtWarpAndTextEffects","pml.sections.p14SectionLst","pml.transitions.morphAndExclamationNaming","pml.table.styleFlagsAndTableStylesXml","pml.table.rowHeightAndCellMargins","pml.table.cellBordersAndUnstyledFallback","pml.style.shapeStyleRefsAndPhClr","pml.bodyPr.verticalTextAnchorAndInsets","pml.pPr.tabsHangingIndentsAndRtl","pml.ole.embeddedObjectsAndFallbackPic","pml.mediaVisuals.viewer"]
tests: ["corpus/pptx/p01-title-body-slide.pptx", "corpus/pptx/p03-shapes-group-table.pptx", "corpus/pptx/p04-theme-colors-gradients.pptx", "corpus/pptx/p06-hidden-hf-bullets.pptx", "corpus/pptx/p09-fmtscheme-sysclr-geom.pptx", "corpus/pptx/alloy-dgm-dangling-cxn.pptx"]
written_from: "facts only (no spec text in writer context)"
---

# PowerPoint media, SmartArt fallbacks, 3D/WordArt, table styles, and text-box insets

**What a viewer does with it:** crop and tile `a:blipFill` images, render `dsp:drawing` SmartArt fallbacks and `p:pic` poster frames for audio/video/OLE objects, resolve `p:style` `phClr` references and `tableStyles.xml` flags, and apply default `a:bodyPr` insets, vertical text modes, and hanging bullet indents.

## Images, media, SmartArt, and OLE fallbacks

- **Image fills (`a:blipFill`)**: `a:srcRect` (`l`, `t`, `r`, `b` in 1/1000th %) crops inward (positive) or pads outward (negative) before `a:stretch/a:fillRect` (non-uniform `100% x 100%` fill, `preserveAspectRatio="none"`, NOT aspect-preserving `cover`/`slice`, on both slide and chart backgrounds) or `a:tile`; `a:blip` supports `a:alphaModFix`, `a:grayscl`, `a:biLevel`, `a:duotone`, and `a:clrChange`. On **`p:pic`**, `a:alphaModFix/@amt` (1/100000ths opacity), `a:srcRect` crop, and `pic:spPr/a:xfrm/@flipH`/`@flipV` compose through placeholder and group transforms with `@rot` applied once about the picture center (not doubled on outer shape vs inner blip).
- **Audio, video & OLE**: `p:pic` wraps media references (`a:audioFile`, `a:videoFile`, `p14:media`) with a static poster `a:blipFill`; `p:oleObj` pairs embedded binaries with a static `p:pic` fallback inside `mc:AlternateContent`.
- **SmartArt**: `dgm:relIds` links diagram data/layout/style/color parts, while `ppt/diagrams/drawing*.xml` (`dsp:drawing`) provides a pre-computed DrawingML shape tree for viewers without a SmartArt layout engine.

## 3D, WordArt, sections, Morph, tables, and `p:style`

- **3D & WordArt**: `a:scene3d`/`a:sp3d` configure camera, light rig, bevels, and extrusion (degrading to 2-D + `a:effectLst` on 2-D renderers); `a:prstTxWarp` warps text, and `a:rPr` accepts `a:gradFill`, `a:ln`, and `a:effectLst`.
- **Deck sections & Morph**: `p14:sectionLst` groups slide IDs into named collapsible sections; `p159:morph` pairs shapes across slides (explicitly matched when `p:cNvPr/@name` starts with `!!`).
- **Tables & `p:style`**: `a:tblPr` toggles `firstRow`, `lastRow`, `firstCol`, `lastCol`, `bandRow`, and `bandCol` over `tableStyles.xml`; `a:tr/@h` sets the required minimum row height in EMU, while `a:tcPr` defaults omitted margins to `91440` EMU left/right (`0.10 in = 7.2 pt`) and `45720` EMU top/bottom (`0.05 in = 3.6 pt`), aligns vertically via `@anchor` (`t`, `ctr`, `b`), and overrides borders with `a:lnL`/`a:lnR`/`a:lnT`/`a:lnB`/`a:lnTlToBr`/`a:lnBlToTr` (when both `a:tableStyleId` and `a:ln*` are omitted, PowerPoint renders no borders or applies `tableStyles.xml/@def`, whereas LibreOffice Impress draws thin grid lines). `p:style` (`a:lnRef`, `a:fillRef`, `a:effectRef`, `a:fontRef`) indexes `fmtScheme` (`1..999`, or `1001+` for `bgFillStyleLst`) with `phClr` substitution.

## Text-box insets, vertical text, tabs, and hanging indents

- **`a:bodyPr`**: `@vert` selects horizontal or vertical text flow (`horz`, `vert`, `vert270`, `eaVert`, `wordArtVert`, etc.); `@anchor` (`t`, `ctr`, `b`, `just`, `dist`) aligns vertically; omitted insets default to `91440` EMU left/right (0.10 in) and `45720` EMU top/bottom (0.05 in).
- **`a:pPr`**: `a:tabLst/a:tab` defines tab stops (`@defTabSz` default `914400` EMU = 1 in); hanging bullets combine positive `@marL` with negative `@indent`; `@rtl` sets right-to-left paragraph direction.

## Viewer checklist

- Apply `a:srcRect` cropping (1/1000th %) before stretching or tiling `a:blipFill`.
- Render `dsp:drawing` for SmartArt and `p:pic` fallback frames for audio, video, and OLE objects.
- Resolve `p:style` `lnRef`/`fillRef`/`effectRef` with `phClr` substitution when `p:spPr` omits explicit styling.
- Apply default `a:bodyPr` insets (`91440` EMU L/R, `45720` EMU T/B) and negative `a:pPr/@indent` for hanging bullets.
