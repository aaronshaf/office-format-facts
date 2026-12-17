---
id: "wml/docx-glow-stylistic-structure-examples"
title: "Word extension structure examples (MS-DOCX §3.1–§3.2)"
format: "OOXML WordprocessingML (MS-DOCX)"
elements: ["document","body","p","r","rPr","t","glow","schemeClr","alpha","satMod","ligatures","stylisticSets","styleSet","Ignorable"]
facts: ["wml.docxGlowStyEx.chapterRole","wml.docxGlowStyEx.glowSampleScope","wml.docxGlowStyEx.glowParentChain","wml.docxGlowStyEx.glowRadiusSample","wml.docxGlowStyEx.glowColorChildren","wml.docxGlowStyEx.glowIgnorableW14","wml.docxGlowStyEx.glowPlainSiblingRun","wml.docxGlowStyEx.stylisticSampleScope","wml.docxGlowStyEx.ligaturesToken","wml.docxGlowStyEx.stylisticSetsWrapper","wml.docxGlowStyEx.stylisticSetIdsSample","wml.docxGlowStyEx.stylisticIgnorableW14","wml.docxGlowStyEx.sharedMainDocumentEnvelope","wml.docxGlowStyEx.clause2CrossLink","wml.docxGlowStyEx.glowVsTypographySplit","wml.docxGlowStyEx.distinctFromStylesWithEffects","wml.docxGlowStyEx.viewerGlowChecklist","wml.docxGlowStyEx.viewerStylisticChecklist","wml.docxGlowStyEx.sampleLiteralStrings","wml.docxGlowStyEx.xsdVsStructureExample"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Word extension structure examples (glow and stylistic sets)

**What a viewer does with it:** parse each sample as a full Main Document Part, honor `Ignorable` for the Word 2010 extension prefix, then apply either DrawingML-style glow on one run or OpenType ligature and stylistic-set toggles on another.

Clause 3 walks through two small stories that reuse the ISO document envelope and only decorate `rPr` with `w14` children. Normative element definitions remain in clause 2; this page captures the worked wiring from §3.1 and §3.2.

## §3.1 Glowing text

`wml.docxGlowStyEx.glowSampleScope`: one run carries glow; a sibling run holds trailing plain text with preserved spacing.

`wml.docxGlowStyEx.glowParentChain`: glow nests under `rPr` on the decorated run only.

`wml.docxGlowStyEx.glowRadiusSample`: sample **`rad`** is `228600` EMU for the halo radius.

`wml.docxGlowStyEx.glowColorChildren`: **`schemeClr`** selects accent slot six with **`alpha`** and **`satMod`** children tuning opacity and saturation.

`wml.docxGlowStyEx.glowIgnorableW14`: root **`Ignorable`** lists the extension prefix so ISO-only consumers may skip glow markup.

`wml.docxGlowStyEx.glowPlainSiblingRun`: the second run uses default `rPr` and `xml:space="preserve"` on text so the space before plain words survives.

`wml.docxGlowStyEx.viewerGlowChecklist`: integration order for theme resolution, modifiers, EMU scaling, and per-run effect scope.

## §3.2 Stylistic sets and ligatures

`wml.docxGlowStyEx.stylisticSampleScope`: a single run enables ligatures plus two stylistic sets inside one paragraph.

`wml.docxGlowStyEx.ligaturesToken`: **`ligatures/@val`** is `standardContextual` in the sample.

`wml.docxGlowStyEx.stylisticSetsWrapper` and `wml.docxGlowStyEx.stylisticSetIdsSample`: **`stylisticSets`** contains **`styleSet`** children with **`id`** 1 and 4 enabled.

`wml.docxGlowStyEx.stylisticIgnorableW14`: the same Ignorable pattern applies because typography extensions also live in the extension namespace.

`wml.docxGlowStyEx.viewerStylisticChecklist`: shape once per run, combining ligature settings with enabled ss features.

## Cross-cutting notes

`wml.docxGlowStyEx.sharedMainDocumentEnvelope`: both samples use standard document and body roots from ISO WordprocessingML.

`wml.docxGlowStyEx.clause2CrossLink`: defer to §2.2.1 r Extensions for authoritative complex types.

`wml.docxGlowStyEx.glowVsTypographySplit`: glow is a paint-time effect; ligatures and stylistic sets are shaping-time features.

`wml.docxGlowStyEx.distinctFromStylesWithEffects`: these examples style inline runs directly, not through the stylesWithEffects auxiliary part.

`wml.docxGlowStyEx.xsdVsStructureExample`: treat §3 as illustrative attribute values; validate cardinality against clause 5 schemas.