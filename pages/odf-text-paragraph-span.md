---
id: "odf/text-paragraph-span"
title: "ODF paragraphs and spans (text:p, text:span)"
format: "ODF text"
elements: ["text:p","text:span","text:s","style:style","style:text-properties"]
facts: ["odf.ns.text","odf.p.attrs","odf.p.content","odf.span","odf.s","odf.weight","odf.style","odf.size","odf.style.resolution","odf.lo.autostyles","odf.lo.toggle-import","odf.p.whitespaceCollapse"]
tests: ["corpus/odt/t01-two-plain-runs.odt","corpus/odt/t02-bold-italic.odt","corpus/odt/t03-onoff-values.odt","corpus/odt/t04-sizes.odt","corpus/odt/t05-toggle-styles.odt"]
written_from: "facts only (no spec text in writer context)"
---

# ODF paragraphs and spans

**What a viewer does with it:** resolve paragraph and nested span styles down the inheritance chain, map font weight/style/size by character script, and apply ODF whitespace folding while expanding `text:s` counts.

## Structure and style resolution

ODF uses the `text` namespace (`urn:oasis:names:tc:opendocument:xmlns:text:1.0`) and has no run wrapper element. `text:p` accepts `text:style-name`, `text:class-names`, `text:cond-style-name`, `xml:id`, `text:id`, and RDFa attributes (`xhtml:about`, `xhtml:content`, `xhtml:datatype`, `xhtml:property`), containing mixed content: character data interleaved with `text:span`, `text:s`, `text:tab`, `text:line-break`, `text:a`, fields, and frames. Nestable `text:span` (`text:style-name`, `text:class-names`) shares the same mixed content model.

Neither element embeds formatting attributes directly. Each points via `text:style-name` to a `style:style` whose `style:text-properties` carries formatting. LibreOffice emits direct formatting as automatic styles (`P1`, `T1`) in `office:automatic-styles`. Effective formatting resolves defaults, then the parent-style chain root-to-leaf, then the element's automatic style, with spans overriding the enclosing paragraph.

## Script-specific font properties

| Property | Allowed values | Script siblings |
|---|---|---|
| `fo:font-weight` | `normal`, `bold`, `100`..`900` | `style:font-weight-asian`, `style:font-weight-complex` |
| `fo:font-style` | `normal`, `italic`, `oblique` | `style:font-style-asian`, `style:font-style-complex` |
| `fo:font-size` | `positiveLength` or `percent` (common styles relative to parent; automatic styles use absolute lengths; XSL keywords excluded) | `style:font-size-asian`, `style:font-size-complex` |

Each property splits into Western, Asian, and complex script slots, so select the variant matching each character's script. During DOCX import, LibreOffice toggle resolution can set `fo:font-weight` to `normal` while keeping `style:font-weight-asian` at `bold`, so never assume the three slots match.

## Whitespace collapsing and spaces

Inside `text:p`, `text:h`, and `text:span`, ODF strips non-inline subtrees (such as notes and annotations) before collapsing whitespace: raw `U+0009`, `U+000D`, and `U+000A` convert to `U+0020`, adjacent spaces shrink to one `U+0020`, and leading/trailing spaces at paragraph edges drop. Explicit `text:s` (with `text:c` count), `text:tab`, and `text:line-break` survive collapsing.

## Viewer checklist

- Walk paragraph and nested `text:span` mixed content in document order while stripping non-inline subtrees first during whitespace folding.
- Resolve percentage `fo:font-size` values in common styles against the parent style's font height and select weight/style/size by character script.
- Expand `text:s` back into `text:c` spaces after folding raw XML whitespace.
