---
id: "odf/text-paragraph-span"
title: "ODF paragraphs and spans (text:p, text:span)"
format: "ODF text"
elements: ["text:p","text:span","text:s","style:style","style:text-properties"]
facts: ["odf.ns.text","odf.p.attrs","odf.p.content","odf.span","odf.s","odf.weight","odf.style","odf.size","odf.style.resolution","odf.lo.autostyles","odf.lo.toggle-import"]
tests: ["corpus/odt/t01-two-plain-runs.odt","corpus/odt/t02-bold-italic.odt","corpus/odt/t03-onoff-values.odt","corpus/odt/t04-sizes.odt","corpus/odt/t05-toggle-styles.odt"]
license: "CC0-1.0"
written_from: "facts only (no spec text in writer context)"
writer: "poc-writer-v0"
similarity_gate: "see reports/similarity.json"
---

# ODF paragraphs and spans

ODF has no run element. A `text:p` holds plain character data directly, and any piece that needs different formatting is wrapped in `text:span`. Spans can sit inside spans.

## Pointing at styles

Neither element carries formatting attributes of its own. Each one names a style via `text:style-name`, and that style holds a `style:text-properties` child with the actual settings. LibreOffice writes one-off formatting as automatic styles with short generated names (P1, T1 and so on) inside `office:automatic-styles`, each pointing at a named parent.

To find the look of a piece of text: begin with the default style, apply each parent style from the top of the chain down, apply the paragraph's style, then apply the span's style. The closest setting wins.

## The three properties in this page

| Property | Allowed values | Script siblings |
|---|---|---|
| `fo:font-weight` | normal, bold, 100 to 900 in hundreds | `style:font-weight-asian`, `style:font-weight-complex` |
| `fo:font-style` | normal, italic, oblique | `style:font-style-asian`, `style:font-style-complex` |
| `fo:font-size` | a length such as 12pt, or a percentage of the parent's size | `style:font-size-asian`, `style:font-size-complex` |

As in Word files, each property comes in three flavors by script, and you choose the flavor by each character's script. We saw LibreOffice write a span where the Western weight was normal but the Asian weight stayed bold, so never assume the three agree.

## Spaces

Consecutive spaces in ODF text collapse to one. To keep several, a producer writes `text:s` with a count in `text:c`. Tabs and line breaks get their own empty elements.

## Viewer checklist

- Treat paragraph text as mixed content: text nodes and child elements in document order.
- Resolve percentages in `fo:font-size` against the parent style's size.
- Expand `text:s` back into the right number of spaces.
