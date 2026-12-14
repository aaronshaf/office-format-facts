---
id: "omml/math"
title: "OOXML Office Math (OMML) equations, fractions, scripts, and delimiters"
format: "OOXML WordprocessingML / OMML"
elements: ["m:oMathPara","m:oMath","m:f","m:rad","m:sSup","m:sSub","m:sSubSup","m:sPre","m:nary","m:m","m:d","m:acc","m:bar","m:box","m:borderBox","m:func","m:limLow","m:limUpp","m:r"]
facts: ["omml.ns","omml.fraction","omml.scripts","omml.delimiters","omml.runs","omml.paraAndJustification","omml.radical","omml.scriptVariantsAndPre","omml.naryOperators","omml.matrix","omml.accentsFunctionsLimitsBoxes","omml.runStyleAndNormalText","omml.eqArr","omml.math.viewer"]
tests: ["corpus/docx/t27-math-equation.docx"]
written_from: "facts only (no spec text in writer context)"
---

# Office Math Markup Language (OMML)

**What a viewer does with it:** distinguish `m:oMathPara` display blocks (`m:jc`) from inline `m:oMath` (`http://schemas.openxmlformats.org/officeDocument/2006/math`), default omitted `m:fPr/m:type` to `"bar"`, keep `m:r/m:t` separate from `w:t` prose, lay out `m:eqArr` equation arrays, and enforce balanced delimiter nesting.

## Equation containers, run styles, and leaf text

OMML equations live inside `w:p`: `m:oMathPara` formats one or more `m:oMath` children as a display block (justified by `m:oMathParaPr/m:jc`: `left`, `right`, `center`, or default `centerGroup`, which aligns stacked equations relative to each other while centering the group box), whereas bare `m:oMath` beside `w:r` flows inline.

Leaf math runs (`m:r`) store characters in `m:t` instead of `w:t` so plain body extractors ignore equation tokens unless parsing `m:oMath`. On `m:r/m:rPr`, `m:sty` chooses `p` (plain upright), `b` (bold upright), `i` (italic), or `bi` (bold italic); `m:scr` selects `roman`, `script`, `fraktur`, `double-struck`, `sans-serif`, or `monospace`; and `m:nor` marks normal prose inside an equation (disabling math auto-italics and math spacing so sibling `w:rPr` applies).

## Fractions, radicals, scripts, n-ary operators, matrices, and equation arrays

- **Fractions (`m:f`):** stacks `m:num` over `m:den` with `m:fPr/m:type` in `bar` (default horizontal bar), `skw`, `lin`, or `noBar`.
- **Radicals (`m:rad`):** child order `m:radPr`, `m:deg`, `m:e`. When `m:radPr/m:degHide` is present (and not `false`/`0`), the required `m:deg` child is hidden to render a plain square root; otherwise `m:deg` renders as an nth-root index.
- **Scripts:** `m:sSub` (`[m:e, m:sub]`), `m:sSup` (`[m:e, m:sup]`), `m:sSubSup` (`[m:e, m:sub, m:sup]`), and pre-script `m:sPre` (`[m:sub, m:sup, m:e]`, where `m:sPrePr` holds only optional `m:ctrlPr` so unused slots serialize as empty `m:sub`/`m:sup`).
- **N-ary operators (`m:nary`):** `m:naryPr/m:chr` defaults to `∫` (commonly `∫`, `∑`, `∏`, `⋃`, `⋂`), `m:limLoc` sets `undOvr` or `subSup`, and `m:subHide`/`m:supHide` suppress empty limit placeholders beside `m:e`.
- **Delimiters (`m:d`):** wraps `m:e` children in `m:dPr/m:begChr` and `m:dPr/m:endChr` (defaulting to `(` and `)`) with balanced nesting.
- **Matrices (`m:m`):** optional `m:mPr` plus `m:mr` rows holding `m:e` cells. `m:mPr/m:mcs` groups `m:mc` column descriptors (`m:mcPr/m:count`, `m:mcPr/m:mcJc` in `left`, `center`, `right`), `m:mPr/m:baseJc` anchors the vertical baseline (`top`, `bottom`, or default `center` per `ST_YAlign`), and enclosing fences come from an outer `m:d`.
- **Equation arrays (`m:eqArr`):** vertically stacks one or more `m:e` rows for multi-line aligned equations and piecewise definitions; `&` tokens inside `m:e/m:r/m:t` alternate alignment anchor points and column separators across rows, configured by `m:eqArrPr` (`m:baseJc` `'top'|'center'|'bottom'`, `m:maxDist`, `m:objDist`, `m:rSpRule`, `m:rSp`).
- **Accents, bars, boxes, functions, limits:** `m:acc` stretches combining glyph `m:accPr/m:chr` (default `U+0302`) over `m:e`; `m:bar` draws over/underlines via `m:barPr/m:pos` (`top` | `bot`); `m:box` groups operator/break rules (`m:opEmu`, `m:noBreak`) while `m:borderBox` adds box borders and strikes (`m:strikeH`, `m:strikeV`, `m:strikeBLTR`, `m:strikeTLBR`); `m:func` pairs upright `m:fName` with `m:e`; `m:limLow` and `m:limUpp` center `m:lim` beneath or above `m:e`.

## Viewer checklist

- Keep `m:r/m:t` equation tokens separate from body `w:t` paragraph extraction.
- Default omitted `m:fPr/m:type` to `bar`, honor `m:radPr/m:degHide`, and handle `m:sPre` child ordering `[m:sub, m:sup, m:e]`.
- Verify balanced delimiter nesting and align `m:mPr/m:mcs` / `m:eqArr` rows using `&` alignment tokens.
