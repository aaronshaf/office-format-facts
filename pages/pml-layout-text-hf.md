---
id: "pml/layout-text-hf"
title: "OOXML PresentationML Hidden Slides, Masters/Layouts, Headers/Footers, Text Autofit, and Bullets"
format: "OOXML PresentationML"
elements: ["p:sld","p:hf","a:bodyPr","a:normAutofit","a:pPr","a:buNone"]
facts: ["pml.slide.hidden","pml.layoutMaster.rels","pml.headerFooter.flags","dml.bodyPr.autofit","dml.text.bullets","pml.layoutTextHf.viewer"]
tests: ["corpus/pptx/p06-hidden-hf-bullets.pptx","corpus/pptx/alloy-missing-layout.pptx"]
written_from: "facts only (no spec text in writer context)"
---

# OOXML PresentationML Hidden Slides, Masters/Layouts, Headers/Footers, Text Autofit, and Bullets

**What a viewer does with it:** filter hidden slides (`show="0"`) during presentation playback, verify intact slide → slideLayout → slideMaster relationship chains, apply `p:hf` slot visibility defaults, compute `a:normAutofit` scaling and `a:bodyPr` insets, and resolve 0-based paragraph outline levels and bullet overrides.

## Slide visibility and master/layout links

Omitted `p:sld/@show` defaults to visible, whereas `show="0"` marks the slide hidden in show mode while preserving its index inside `p:sldIdLst`. Each slide links via `slideLayout` relationship to a layout part that in turn links via `slideMaster` relationship to a master part (missing-layout case modeled in [slide_masters.als](../formal/alloy/slide_masters.als)).

## Headers/footers, text auto-fit, and outline bullets

Omitted flags on `p:hf` (`sldNum`, `hdr`, `ftr`, `dt`) default to `true`. DrawingML `a:bodyPr` selects among `noAutofit`, `normAutofit` (`fontScale` bounded to `[1000, 100000]`), and `spAutoFit`, defaulting margins to `91440` EMU left/right and `45720` EMU top/bottom.

- Honor `a:buNone` so explicit bullet suppression clears inherited master markers.
- Clamp `@lvl` to `0..8` when resolving outline typography.
- Default `a:buAutoNum/@startAt` to `1` when omitted.
