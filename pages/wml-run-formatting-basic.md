---
id: "wml/run-formatting-basic"
title: "Word runs and basic character formatting (w:r, w:b, w:i, w:sz)"
format: "OOXML WordprocessingML"
elements: ["w:r","w:rPr","w:t","w:b","w:bCs","w:i","w:iCs","w:sz","w:szCs"]
facts: ["wml.r.children","wml.t.space","wml.b.type","wml.onoff.lexical","wml.b.scope","wml.sz.unit","wml.sz.lexical","wml.szCs.independent","wml.toggle.xor","wml.default.size","wml.r.attrs"]
tests: ["corpus/docx/t02-bold-italic.docx","corpus/docx/t03-onoff-values.docx","corpus/docx/t04-sizes.docx","corpus/docx/t05-toggle-styles.docx"]
open_questions: ["Confirm szCs and toggle results in Microsoft Word (needs Microsoft Word)"]
written_from: "facts only (no spec text in writer context)"
---

# Word runs and basic character formatting

A run (`w:r`) is a sequence sharing one set of character properties. Its content sequence is an optional `w:rPr` (`0..1`) followed by zero or more run-content elements: `w:t`, `w:tab`, `w:br`, `w:sym`, `w:drawing`, `w:fldChar`, and `w:instrText`. Like paragraphs, `w:r` carries revision-session stamps (`w:rsidRPr`, `w:rsidDel`, `w:rsidR`—4-byte `ST_LongHexNumber` identifiers) that viewers can ignore.

## Text and spaces

Put `xml:space="preserve"` on `w:t` whenever text begins or ends with spaces; without it, XML consumers may trim leading or trailing whitespace.

## Bold and italic

`w:b`, `w:bCs`, `w:i`, and `w:iCs` are `CT_OnOff` switches. Writing the element with no `@w:val` means `true`. In Transitional documents, `ST_OnOff` accepts six lexical spellings (Strict permits only `true`, `false`, `1`, and `0`):

| Means on | Means off |
|---|---|
| `true`, `1`, `on` | `false`, `0`, `off` |

`w:b` and `w:i` apply to Latin and East Asian characters, whereas `w:bCs` and `w:iCs` govern complex-script text independently.

## Size

`w:sz` and `w:szCs` use `ST_HpsMeasure` (half-points, so `points = val / 2`; e.g., `21` = `10.5pt`, `28` = `14pt`), or a positive decimal number with an `ST_PositiveUniversalMeasure` suffix (`mm`, `cm`, `in`, `pt`, `pc`, `pi`). `w:szCs` is independent of `w:sz`—when absent it does not copy `w:sz`, instead resolving through styles to `w:docDefaults/w:rPrDefault` and then to the implicit default of `20` half-points (`10pt`) in both Microsoft Word and LibreOffice Writer.

## The toggle trap

`w:b` and `w:i` behave as toggle properties across style layers: when `true` in both the paragraph style chain and the character style chain, the effective value flips (canceling out), whereas direct formatting on `w:rPr` sets an absolute on or off.

## Viewer checklist

- Resolve style chains first, apply the XOR toggle rule across paragraph/character styles, and let direct `w:rPr` override outright.
- Ignore `w:rsidRPr`, `w:rsidDel`, and `w:rsidR` on `w:r`, and honor `xml:space="preserve"` on `w:t`.
- Track four separate flags (`w:b`, `w:bCs`, `w:i`, `w:iCs`) and two independent sizes (`w:sz`, `w:szCs`) parsed as half-points or universal-measure units.
