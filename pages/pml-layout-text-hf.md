---
id: "pml/layout-text-hf"
title: "OOXML PresentationML Hidden Slides, Masters/Layouts, Headers/Footers, Text Autofit, and Bullets"
format: "OOXML PresentationML"
elements: ["p:sld","p:ph","p:txStyles","p:hf","a:bodyPr","a:normAutofit","a:lstStyle","a:pPr","a:buNone","a:buChar","a:buAutoNum"]
facts: ["pml.slide.hidden","pml.layoutMaster.rels","pml.headerFooter.flags","dml.bodyPr.autofit","dml.text.bullets","pml.master.txStyles","dml.lstStyle.nineLevelCascade","dml.bullets.autoNumSchemes","dml.bullets.appearance","dml.bodyPr.autofitModes","pml.ph.inheritanceChain","pml.layoutTextHf.viewer"]
tests: ["corpus/pptx/p06-hidden-hf-bullets.pptx","corpus/pptx/alloy-missing-layout.pptx"]
written_from: "facts only (no spec text in writer context)"
---

# OOXML PresentationML Hidden Slides, Masters/Layouts, Headers/Footers, Text Autofit, and Bullets

**What a viewer does with it:** filter hidden slides (`show="0"`) during presentation playback, verify intact slide → slideLayout → slideMaster relationship chains, apply `p:hf` slot visibility defaults, compute `a:normAutofit` scaling and `a:bodyPr` insets, and resolve 0-based paragraph outline levels and bullet overrides.

## Slide visibility, placeholders, and master/layout links

Omitted `p:sld/@show` defaults to visible, whereas `show="0"` marks the slide hidden in show mode while preserving its index inside `p:sldIdLst`. Each slide links via `slideLayout` relationship to a layout part that in turn links via `slideMaster` relationship to a master part (missing-layout case modeled in [slide_masters.als](../formal/alloy/slide_masters.als)). Slide `p:ph` slots match layout placeholders by `@idx` first then singleton `@type` (`sz`=`full`/`half`/`quarter`), while layout placeholders pair to master placeholders by `@type` (`ctrTitle` → `title`, `subTitle`/`obj` → `body`) for omitted `a:xfrm` geometry.

## Master `txStyles`, `a:lstStyle` cascade, and bullet styling

`p:sldMaster/p:txStyles` supplies three 9-level style buckets: `p:titleStyle`, `p:bodyStyle`, and `p:otherStyle`. Paragraph typography (`@lvl` `0..8` → `a:lvl1pPr`..`a:lvl9pPr`) cascades from inline `a:pPr`/`a:rPr` through shape `a:lstStyle`, layout placeholder, master placeholder, master `txStyles`, and `p:defaultTextStyle`. Bullet markers choose among `a:buNone`, literal `a:buChar`, `a:buBlip` images, and `a:buAutoNum` schemes (`arabicPeriod`, `alphaLcParenR`, `romanUcPeriod`, `@startAt` `1..32767`), styled via `a:buFont`, `a:buSzPct`/`a:buSzPts`, and `a:buClr` (or `*Tx` inheritance).

## Headers/footers, text auto-fit, and checklist

Omitted flags on `p:hf` (`sldNum`, `hdr`, `ftr`, `dt`) default to `true`. DrawingML `a:bodyPr` selects among `noAutofit` (fixed box, clip/overflow), `normAutofit` (`fontScale` bounded to `[1000, 100000]` and `lnSpcReduction`), and `spAutoFit` (auto-expanding box height), inheriting omitted autofit modes from layout then master and defaulting margins to `91440` EMU left/right and `45720` EMU top/bottom.

- Honor `a:buNone` so explicit bullet suppression clears inherited master markers.
- Clamp `@lvl` to `0..8` when resolving outline typography.
- Default `a:buAutoNum/@startAt` to `1` when omitted.
