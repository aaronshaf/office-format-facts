---
id: "pml/masters-view-ink"
title: "PowerPoint master visibility, background cascade, print/view props, ink, and animation primitives"
format: "OOXML PresentationML (PPTX)"
elements: ["showMasterSp","p:notesSz","p:prnPr","p:viewPr","p:contentPart","p:cNvPr","p:tags","p:bg","p:bgRef","p:bldLst","p:animMotion","p:animClr","p:hlinkClick"]
facts: ["pml.master.showMasterSpAndPhAnim","pml.master.notesSzAndHandoutMaster","pml.props.presPropsPrint","pml.props.viewPropsAndGuides","pml.ink.contentPartInkMl","pml.a11y.cNvPrAltHiddenDecorative","pml.meta.custDataLstTags","pml.bg.cascadeAndBgRef","pml.anim.bldLstAndParagraphBuilds","pml.anim.motionPathNormalized","pml.anim.colorScaleRotPrimitives","pml.action.ppactionVerbs","pml.mastersAnimInk.viewer"]
tests: ["corpus/pptx/p01-title-body-slide.pptx", "corpus/pptx/p02-notes-zorder.pptx", "corpus/pptx/p04-theme-colors-gradients.pptx", "corpus/pptx/p05-transitions-size-links.pptx"]
written_from: "facts only (no spec text in writer context)"
---

# PowerPoint master visibility, background cascade, print/view props, ink, and animation primitives

**What a viewer does with it:** honor `showMasterSp` and `p:cNvPr/@hidden`, resolve the `sld` → `sldLayout` → `sldMaster` background cascade (`p:bgPr` and `p:bgRef` 1001+), support `ppaction://` slide-show navigation while blocking external program execution, and interpret `p:bldLst`, `p:animMotion`, `p:notesSz`, and InkML fallbacks.

## Master visibility, backgrounds, notes/handouts, and accessibility

- **Visibility & backgrounds**: `showMasterSp="0"` hides master decorative shapes on a slide/layout; `p:cNvPr/@hidden="1"` hides individual shapes (while `@descr`, `@title`, and `adec:decorative` inform screen readers). Backgrounds cascade `sld` → `sldLayout` → `sldMaster` → white via `p:bgPr` or `p:bgRef` (`idx` 1001+ into `bgFillStyleLst`).
- **Notes, handouts & properties**: `p:notesSz` defaults to `6858000 × 9144000` EMU (7.5 × 10 in); `presProps.xml` (`p:prnPr`) sets print layout (`slides`, `handouts1..9`, `notes`, `outline`) and color mode (`clr`, `gray`, `pureBw`); `viewProps.xml` stores view state, grid spacing, and guides; `ppt/tags/*` stores key-value metadata; `p:contentPart` links InkML strokes with optional vector fallbacks.

## Animation builds, motion paths, and `ppaction://` verbs

- **Builds & motion**: `p:bldLst` (`p:bldP`, `p:bldGraphic`) splits paragraphs and charts into sequential steps; `p:animMotion` uses normalized `[0..1]` slide-fraction coordinates; `p:animClr` interpolates `rgb`/`hsl`; `p:animScale` uses 1/1000th % and `p:animRot` uses 1/60000th deg.
- **Navigation actions**: `ppaction://hlinkshowjump`, `hlinksldjump`, and `customshow` navigate internally; `ppaction://program` must be blocked in sandboxed viewers.

## Viewer checklist

- Hide master decorative shapes when `p:sld/@showMasterSp="0"` and skip any shape with `p:cNvPr/@hidden="1"`.
- Resolve slide background via `sld` → `sldLayout` → `sldMaster` → white, handling both `p:bgPr` and `p:bgRef` (`idx` 1001+).
- Allow `ppaction://hlinkshowjump` and `hlinksldjump` navigation while blocking `ppaction://program`.
- Scale `p:animMotion` coordinates by `p:sldSz` `cx`/`cy` and size notes pages to `p:notesSz`.
