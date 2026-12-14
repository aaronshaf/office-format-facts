---
id: "wml/run-formatting-basic"
title: "Word runs and basic character formatting (w:r, w:b, w:i, w:sz)"
format: "OOXML WordprocessingML"
elements: ["w:r","w:rPr","w:t","w:b","w:bCs","w:i","w:iCs","w:sz","w:szCs"]
facts: ["wml.r.children","wml.t.space","wml.b.type","wml.onoff.lexical","wml.b.scope","wml.sz.unit","wml.sz.lexical","wml.szCs.independent","wml.toggle.xor","wml.default.size"]
tests: ["corpus/docx/t02-bold-italic.docx","corpus/docx/t03-onoff-values.docx","corpus/docx/t04-sizes.docx","corpus/docx/t05-toggle-styles.docx"]
open_questions: ["Confirm szCs and toggle results in Microsoft Word (needs Microsoft Word)"]
license: "CC0-1.0"
written_from: "facts only (no spec text in writer context)"
writer: "poc-writer-v0"
similarity_gate: "see reports/similarity.json"
---

# Word runs and basic character formatting

A run is a stretch of text that shares one set of character settings. `w:r` holds an optional `w:rPr` followed by its content, most often `w:t` text, but also tabs, breaks, symbols, drawings and field codes.

## Text and spaces

Put `xml:space="preserve"` on `w:t` whenever the text starts or ends with a space. Without it, a reader is allowed to trim those spaces, so "Hello, " followed by "viewer." could come out as "Hello,viewer.".

## Bold and italic

`w:b` and `w:i` are on/off switches. Writing the element with no `w:val` means on. In files Office writes (the transitional flavor), the value can be any of these:

| Means on | Means off |
|---|---|
| `true`, `1`, `on` | `false`, `0`, `off` |

The strict flavor only uses true, false, 1 and 0. In our tests LibreOffice read all six spellings the same way.

There are two switches for each style: `w:b` and `w:i` cover Latin and East Asian characters, while `w:bCs` and `w:iCs` cover complex scripts such as Arabic and Hebrew. Pick the switch by the script of each character, not by the run.

## Size

`w:sz` is measured in half points, so divide by two: 24 is 12 pt, 28 is 14 pt and 21 is 10.5 pt. `w:szCs` is the complex-script size and is separate. If it is missing, it does not copy `w:sz`; it falls back through styles to the document default. When no run or style gives a size, use `w:docDefaults`, then the application's own default.

## The toggle trap

Bold and italic behave as toggles inside styles. If the paragraph's style turns bold on and the run's character style also turns it on, the two cancel out and the text shows as regular weight. Only settings inherited from styles toggle; a `w:b` written directly on the run sets the value outright. LibreOffice follows this rule on import (test t05). We still need to confirm it in Word.

## Viewer checklist

- Resolve style chains first, then apply the toggle rule, then apply direct run settings.
- Keep four separate flags (b, bCs, i, iCs) and two sizes (sz, szCs).
- Parse sizes as half points; also accept a number with a unit suffix such as `12pt`.
