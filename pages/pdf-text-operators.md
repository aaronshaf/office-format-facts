---
id: "pdf/text-operators"
title: "PDF text objects, text state, and text-showing operators"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["BT","ET","Tf","Td","TD","Tm","T*","TL","Tj","TJ","'","\"","Tc","Tw","Tz","Tr","Ts"]
facts: ["pdf.text.objectBoundary","pdf.text.stateDefaults","pdf.text.setFont","pdf.text.positioningOps","pdf.text.showOps","pdf.text.tjAdjustment","pdf.text.glyphDisplacement","pdf.text.renderingMatrix","pdf.text.renderingModes","pdf.text.clipAccumulate","pdf.text.leadingRise","pdf.text.toUnicodeExtraction","pdf.text.undefinedFontOp","pdf.text.delta20Operators","pdf.text.lineAdvanceOperators","pdf.tagged.lineHeightAttr","pdf.text.fontBBoxAndAscentDescent","pdf.text.verticalWritingLineAdvance","pdf.text.trStrokeAndSyntheticBold"]
tests: ["corpus/pdf/d05-text-operators.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF text objects, text state, and text-showing operators

**What a viewer does with it:** inside each `BT`…`ET` pair, track a text matrix and a line matrix, apply the text state (font, size, spacing, scale, rise, leading, rendering mode) to each glyph advance, and map every glyph through the text rendering matrix into device space.

## Text objects and persistence

`BT` resets the text matrix and text line matrix to identity; `ET` closes the object. Text state parameters persist across `ET`, so a font set earlier still applies to later text objects. The matrices do not persist.

## Defaults

`Tc` 0, `Tw` 0, `Tz` 100 (percent), `TL` 0, `Tr` 0 (fill), `Ts` 0. No font is set until `Tf` runs.

## Font selection

`Tf` takes a font resource name and a size. The size is in text space and scales every later glyph advance and outline. Showing text before any `Tf`, or after a `Tf` that failed to load, is an error in the content. Poppler 24.02 skips those glyphs and does not advance the text position, so the next showing operator keeps the pre-error origin.

## Positioning

`Td tx ty` moves the line matrix by `(tx, ty)` relative to the start of the current line, not the last glyph. `TD` does the same and sets `TL` to `-ty`. `Tm` replaces both matrices. `T*` moves down by `TL`. Accumulating from the glyph position instead of the line start misplaces every line after the first.

## Showing text

`Tj` shows one string. `TJ` shows an array of strings and numbers. `'` is `T*` followed by `Tj`. `"` sets `Tw` and `Tc` from its first two operands, then acts as `'`.

In `TJ`, a number `n` moves the next glyph by `-n/1000` times the font size, scaled by `Tz`. A positive value moves horizontal text left, so kerning written as positive numbers tightens the line.

## Advances

For each glyph the horizontal advance is `((w0 - Tj/1000) × Tfs + Tc + Tw) × Th`, where `Th` is `Tz/100`. `Tw` applies only to the single-byte code 32, so applying it to a two-byte space code in a composite font gives wrong word spacing.

## Rendering matrix and modes

The matrix that places an outline is `[Tfs×Th 0 0 Tfs 0 Trise]` multiplied by `Tm` and then by the CTM. `Tr` selects fill (0), stroke (1), fill then stroke (2), invisible (3), and the same three with a clip added (4 to 6), plus clip-only (7). Modes 2 and 6 thicken glyph stems with the stroking colour and line width (commonly used for synthetic bold), modes 1 and 5 draw hollow glyph outlines solely with the stroking colour, and modes 3 and 7 draw nothing but still matter for search and clipping.

For clip-adding modes, glyph outlines accumulate into one path during the text object and are intersected with the current clip at `ET`; applying each glyph clip individually leaves an empty clip in many viewers.

## Leading, line advance, and rise

`TL` sets text leading `T_l` in unscaled text-space units (default `0`). `T*` executes `0 (-T_l) Td`, `tx ty TD` sets `T_l = -ty` and executes `tx ty Td`, `'` runs `T*` then `Tj`, and `aw ac str "` sets `T_w` and `T_c` before running `'`. Unlike OOXML and ODF, PDF content streams have no automatic line-box height; vertical spacing comes strictly from text matrices and `T_l`. For text selection highlights, carets, and visual line grouping, viewers derive visual line height from the font descriptor's `/Ascent` and `|/Descent|` (or `/FontBBox` y-span) scaled by `T_fs / 1000` and active `T_m` vertical scale. In vertical CJK writing mode (`/WMode 1` on Type 0 CMaps), glyphs advance vertically along `-y` using `/DW2` and `/W2` (`vy`, `w1y`), while line steps advance across columns horizontally. `Ts` raises the baseline by a text-space amount without changing the font size. For reflow and accessibility in Tagged PDF, `/O /Layout /LineHeight` accepts `/Normal` (default), `/Auto`, or a positive number in default user-space units.

## Text extraction

Search and copy map each code through the font's `ToUnicode` CMap when present, and otherwise through the encoding and glyph names. Extraction follows `ToUnicode`, not the drawn glyphs, so a wrong map gives copy errors on correctly rendered pages.

## Undefined font use

A text-showing operator used with no font, or with a font that failed to load, is an error. Viewers either skip the glyphs or draw with a default face. Whether the text position still advances after a skip needs confirming per viewer.

## Version note

PDF 2.0 keeps the text object, text state, and text-showing operator set from PDF 1.7. The differences sit in the font and text-string clauses rather than the operators, and the section numbers need a diff before the unchanged claim is final.

## Viewer checklist

- Reset the text and line matrices at `BT`; keep the text state across `ET`.
- Position lines from the line start with `Td`, `TD`, and `T*`.
- Apply `Tw` only to single-byte code 32 and `TJ` adjustments with the correct sign.
- Compose the rendering matrix from `Tfs`, `Tz`, `Ts`, `Tm`, and the CTM.
- Accumulate clip-adding glyphs and apply the clip at `ET`.
