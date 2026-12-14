---
id: "omml/math"
title: "OOXML Office Math (OMML) equations, fractions, scripts, and delimiters"
format: "OOXML WordprocessingML / OMML"
elements: ["m:oMathPara","m:oMath","m:f","m:sSup","m:d","m:r"]
facts: ["omml.ns","omml.fraction","omml.scripts","omml.delimiters","omml.runs","omml.math.viewer"]
tests: ["corpus/docx/t27-math-equation.docx"]
written_from: "facts only (no spec text in writer context)"
---

# Office Math Markup Language (OMML)

**What a viewer does with it:** distinguish `m:oMathPara` display blocks from inline `m:oMath`, default omitted `m:fPr/m:type` to horizontal `"bar"`, keep `m:r/m:t` tokens separate from `w:t` prose, and ensure delimiter nesting remains balanced.

## Equation containers and leaf text

OMML equations live inside `w:p` alongside regular text runs, storing symbol strings in `m:t` rather than `w:t`. Block display equations wrap `m:oMath` inside `m:oMathPara`.

## Fractions, scripts, and fences

`m:f` structures `m:num` over `m:den` (`bar`, `skw`, `lin`, `noBar`), while `m:sSup`, `m:sSub`, `m:sSubSup`, and `m:nary` model exponents and integral limits. `m:d` fences expressions with `begChr`/`endChr` defaulting to `(` and `)`.

- Keep `m:r/m:t` outside plain body paragraph string joins.
- Apply `"bar"` fraction rendering when `m:fPr/m:type` is absent.
- Check delimiter fence balance across equation children.
