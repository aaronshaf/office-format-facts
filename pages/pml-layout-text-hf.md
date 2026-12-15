---
id: "pml/layout-text-hf"
title: "OOXML PresentationML Hidden Slides, Masters/Layouts, Headers/Footers, Text Autofit, and Bullets"
format: "OOXML PresentationML"
elements: ["p:sld","p:ph","p:txStyles","p:hf","p:notes","p:notesMaster","p:handoutMaster","a:bodyPr","a:normAutofit","a:lstStyle","a:pPr","a:buNone","a:buChar","a:buAutoNum"]
facts: ["pml.slide.hidden","pml.layoutMaster.rels","pml.headerFooter.flags","dml.bodyPr.autofit","dml.text.bullets","pml.master.txStyles","dml.lstStyle.nineLevelCascade","dml.bullets.autoNumSchemes","dml.bullets.appearance","dml.bodyPr.autofitModes","pml.ph.inheritanceChain","pml.notesHandout.masterHf","dml.rPr.typefaceAndThemeTokens","pml.embeddedFontLst","pml.embeddedFont.eotHeaderAndFlags","dml.pPr.lnSpc","dml.pPr.spcBefAftAndFontAlgn","pml.layoutTextHf.viewer"]
tests: ["corpus/pptx/p06-hidden-hf-bullets.pptx","corpus/pptx/alloy-missing-layout.pptx"]
written_from: "facts only (no spec text in writer context)"
---

# OOXML PresentationML Hidden Slides, Masters/Layouts, Headers/Footers, Text Autofit, and Bullets

**What a viewer does with it:** filter hidden slides (`show="0"`) during presentation playback, verify intact slide → slideLayout → slideMaster relationship chains, apply `p:hf` slot visibility defaults (on slide, notes, and handout masters), compute `a:normAutofit` scaling and `a:bodyPr` insets, and resolve 9-level `a:lstStyle` cascades and bullet overrides.

## Slide visibility, placeholders, and master/layout links

Omitted `p:sld/@show` defaults to `true` (visible), whereas `show="0"` or `"false"` marks the slide hidden during slide-show playback while preserving its index inside `p:sldIdLst`. Each slide part links via a `slideLayout` relationship to a layout part, which in turn links via `slideMaster` to a master part (missing-layout error modeled in [slide_masters.als](../formal/alloy/slide_masters.als)).

On `p:nvSpPr/p:nvPr/p:ph`, `@type` defaults to `'obj'`, `@idx` defaults to `0`, `@sz` accepts `full`/`half`/`quarter`, `@orient` accepts `horz`/`vert`, and `@hasCustomPrompt` defaults to `false`. Slide placeholders match `p:sldLayout` placeholders by `@idx` first, falling back to singleton `@type` (`title`, `ctrTitle`, `dt`, `ftr`, `sldNum`), while layout placeholders match `p:sldMaster` placeholders by `@type` (mapping `ctrTitle` → `title` and `subTitle`/`obj` → `body`) to inherit omitted `a:xfrm` and `p:spPr`.

## Master `txStyles`, `a:lstStyle` cascade, and bullet styling

`p:sldMaster/p:txStyles` holds three 9-level buckets: `p:titleStyle` (`title`, `ctrTitle`), `p:bodyStyle` (`body`, `subTitle`, content/`obj`), and `p:otherStyle` (freeform shapes, table cells, `dt`/`ftr`/`sldNum` utility boxes). Paragraph `a:pPr/@lvl` (`0..8`, default `0`) indexes `a:lvl1pPr`..`a:lvl9pPr` (plus `a:defPPr`) along a six-tier cascade:

1. inline run/paragraph (`a:rPr`, `a:p/a:pPr`)
2. slide shape `p:txBody/a:lstStyle`
3. `p:sldLayout` matching placeholder `a:lstStyle`
4. `p:sldMaster` matching placeholder `a:lstStyle`
5. `p:sldMaster/p:txStyles` bucket (`titleStyle`/`bodyStyle`/`otherStyle`)
6. `presentation.xml/p:defaultTextStyle`

Bullet marker nodes are mutually exclusive: `a:buNone` clears inherited markers, `a:buChar/@char` draws a literal glyph, `a:buBlip/a:blip` draws an image, and `a:buAutoNum` sequences across schemes (`arabicPeriod`, `arabicParenR`, `arabicParenBoth`, `alphaLcParenR`, `alphaLcPeriod`, `alphaUcParenR`, `alphaUcPeriod`, `romanLcPeriod`, `romanUcPeriod`) with `@startAt` bounded to `1..32767` (default `1`), resetting after an enclosing shallower `@lvl` paragraph. Bullet styling selects `a:buFont/@typeface` vs `a:buFontTx`, `a:buSzPct/@val` (`25000..400000` thousandths of a percent of first run size) vs `a:buSzPts/@val` (`100..400000` hundredths of a point) vs `a:buSzTx`, and `a:buClr` vs `a:buClrTx`.

## Headers/footers, notes/handouts, and text auto-fit

Omitted boolean flags on `p:hf` (`sldNum`, `hdr`, `ftr`, `dt`) default to `true`. `ppt/notesSlides/notesSlideN.xml` pairs reciprocally with `slideN.xml` via `notesSlide`/`slide` relationships using placeholders (`sldImg`, `body`, `hdr`, `ftr`, `dt`, `sldNum`); `p:notesMaster` and `p:handoutMaster` each carry their own `p:hf` flags (all defaulting to `true`) and `p:notesStyle`/default formatting independent of `p:sldMaster`.

DrawingML `a:bodyPr` selects among `a:noAutofit` (fixed shape `a:xfrm` and font size; clip/overflow per `@vertOverflow`/`@horzOverflow`), `a:normAutofit` (`@fontScale` bounded to `[1000, 100000]` thousandths of a percent, default `100000`; `@lnSpcReduction` default `0`), and `a:spAutoFit` (auto-expanding shape height). When `a:bodyPr` omits all three autofit children, placeholders inherit from layout then master before defaulting to `noAutofit`, and omitted body insets default to `91440` EMU left/right and `45720` EMU top/bottom.

Paragraph line height (`a:pPr/a:lnSpc`) and vertical paragraph gaps (`a:spcBef`, `a:spcAft`) each choose between `a:spcPct/@val` (thousandths of a percent of the largest run's single-line height, `100000 = 100%`, bounds `0..13200000`) and `a:spcPts/@val` (hundredths of a point fixed height, `1400 = 14pt`, bounds `0..158400`); active `a:normAutofit/@lnSpcReduction` subtracts from `a:spcPct`. `a:pPr/@fontAlgn` (`auto`, `t`, `ctr`, `base`, `b`) aligns mixed-height runs vertically inside the line box.

## DrawingML run fonts, theme tokens, and embedded fonts

Inside `a:rPr` and `a:defRPr`, font selection uses `a:latin`, `a:ea`, `a:cs`, and `a:sym` (`@typeface`, `@panose`, `@pitchFamily`, `@charset`). Any `@typeface` beginning with `+mj-` or `+mn-` (`+mj-lt`, `+mn-lt`, `+mj-ea`, `+mn-ea`, `+mj-cs`, `+mn-cs`) resolves dynamically against the active slide/master theme `a:fontScheme`, while all other strings name literal families. At the presentation level, `p:presentation/p:embeddedFontLst/p:embeddedFont` pairs a `p:font` descriptor with `p:regular`, `p:bold`, `p:italic`, and `p:boldItalic` relationships targeting `/ppt/fonts/*.fntdata`, governed by `@embedTrueTypeFonts` and `@saveSubsetFonts`. Embedded `.fntdata` EOT headers store `Version` at `8..12`, `Flags` at `12..16`, and magic `0x504C` at `34..36`: `TTEMBED_SUBSET` (`0x00000001`) is an uncompressed subsetted SFNT (accept), `TTEMBED_TTCOMPRESSED` (`0x00000004`) is MicroType Express (MTX) compressed (do not pass raw to SFNT parsers), and `TTEMBED_XORENCRYPTDATA` (`0x10000000`) XORs `FontData` with `0x50`.

## Viewer checklist

- Skip slides whose `p:sld/@show` evaluates false during show mode while keeping their `p:sldIdLst` deck position.
- Apply omitted `p:hf` flags and omitted `a:bodyPr` insets using spec defaults rather than zero.
- Honor `a:buNone` on slide paragraphs so empty bullet overrides clear inherited master markers.
