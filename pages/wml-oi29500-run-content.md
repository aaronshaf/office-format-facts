---
id: "wml/oi29500-run-content"
title: "WordprocessingML run content: MS-OI29500 notes for Word behaviour"
format: "Office Open XML WordprocessingML"
elements: ["w:contentPart","w:control","w:drawing","w:hpsRaise","w:lastRenderedPageBreak","w:lid","w:movie","w:object","w:objectEmbed","w:objectLink","w:rubyBase","w:rt","w:sym"]
facts: ["wml.oi29500RunContent.contentPartHandling","wml.oi29500RunContent.controlShapeId","wml.oi29500RunContent.drawingSingleChild","wml.oi29500RunContent.hpsRaiseDatatype","wml.oi29500RunContent.lastRenderedPageBreak","wml.oi29500RunContent.phoneticLid","wml.oi29500RunContent.movieDropped","wml.oi29500RunContent.objectDrawingChild","wml.oi29500RunContent.objectEmbedLinkIgnored","wml.oi29500RunContent.rubyPhoneticChildren","wml.oi29500RunContent.symFontLength"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# WordprocessingML run content

**What a viewer does with it:** interpret inline objects, phonetic guides, symbols, and auxiliary parts the way Word loads and roundtrips them.

## Content parts and drawings

Non-`text/xml` content parts prevent Word from opening the file. Recognized XML roots are imported; unknown namespaces are skipped without warning. Word 2013 onward treats W3C MathML and InkML roots as known.

`w:control` resolves `shapeid` against either a DrawingML object or a VML shape with a matching `id`.

Inside `w:drawing`, Word keeps a single inline or anchor child and uses the last one if several are serialized.

## Phonetic guide and symbols

`hpsRaise/@val` is a signed short, not an unsigned long.

Phonetic `lid` accepts ISO 639-1 tags but not four-digit hexadecimal language ids.

`rubyBase` may host `customXml`, `fldSimple`, `hyperlink`, and inline `sdt` children. `rt` follows the same rules, and `oMath` may wrap `hyperlink` or `smartTag` in Word.

`sym/@font` is at most 31 characters.

## Objects, video, and pagination hints

`movie` is ignored on load and dropped on save.

An `object` with a `drawing` child keeps only the static image; the OLE connection is severed.

`objectEmbed` and `objectLink` are always ignored.

Word may write an extra `lastRenderedPageBreak` at continuous section breaks (Office 2010 family).

## Viewer checklist

- Fail closed on wrong content-part media types; skip unknown XML roots quietly.
- Match controls to DrawingML or VML targets.
- Use the last drawing child when duplicates appear.
- Treat OLE metadata elements as inert and video as non-roundtripping.
- Allow extended phonetic and math inline markup Word permits.