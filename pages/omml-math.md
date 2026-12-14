---
id: "omml/math"
title: "OOXML Office Math (OMML) equations, fractions, scripts, and delimiters"
format: "OOXML WordprocessingML / OMML"
elements: ["m:oMathPara","m:oMath","m:f","m:rad","m:sSup","m:sSub","m:sSubSup","m:sPre","m:nary","m:m","m:d","m:acc","m:bar","m:box","m:borderBox","m:func","m:limLow","m:limUpp","m:r"]
facts: ["omml.ns","omml.fraction","omml.scripts","omml.delimiters","omml.runs","omml.paraAndJustification","omml.radical","omml.scriptVariantsAndPre","omml.naryOperators","omml.matrix","omml.accentsFunctionsLimitsBoxes","omml.runStyleAndNormalText","omml.math.viewer"]
tests: ["corpus/docx/t27-math-equation.docx"]
written_from: "facts only (no spec text in writer context)"
---

# Office Math Markup Language (OMML)

**What a viewer does with it:** distinguish `m:oMathPara` display blocks (with `m:jc` alignment) from inline `m:oMath`, default omitted `m:fPr/m:type` to horizontal `"bar"`, keep `m:r/m:t` tokens separate from `w:t` prose, and ensure delimiter nesting remains balanced.

## Equation containers, run styles, and leaf text

OMML equations live inside `w:p` alongside regular text runs, storing symbol strings in `m:t` rather than `w:t`. Block display equations wrap `m:oMath` inside `m:oMathPara` (`m:jc`: `left`, `right`, `center`, or default `centerGroup`). On `m:r/m:rPr`, `m:sty` picks `p`, `b`, `i`, or `bi` face styles, `m:scr` selects math alphabets, and `m:nor` switches back to normal non-italic prose text.

## Fractions, radicals, scripts, n-ary operators, and matrices

- `m:f` structures `m:num` over `m:den` (`bar`, `skw`, `lin`, `noBar`); `m:rad` renders `(m:deg, m:e)` with `m:degHide` collapsing nth roots to square roots.
- `m:sSup`, `m:sSub`, `m:sSubSup`, and `m:sPre` model post- and pre-scripts; `m:nary` (`m:chr` default `∫`, `m:limLoc` `undOvr` or `subSup`, plus `m:subHide`/`m:supHide`) sets integrals, sums, and products.
- `m:m` builds matrices from `m:mr`/`m:e` grids with `m:mPr/m:mcs` column alignment (`left`/`center`/`right`).
- `m:d` fences expressions with `begChr`/`endChr` defaulting to `(` and `)`.
- `m:acc`, `m:bar`, `m:box`, `m:borderBox`, `m:func`, `m:limLow`, and `m:limUpp` encode accents, bars, boxes/strikes, named functions, and stacked limits.

## Viewer checklist

- Keep `m:r/m:t` outside plain body paragraph string joins.
- Apply `"bar"` fraction rendering when `m:fPr/m:type` is absent and respect `m:degHide` on `m:rad`.
- Check delimiter fence balance and `m:nary`/`m:mPr/m:mcs` layout across equation children.
