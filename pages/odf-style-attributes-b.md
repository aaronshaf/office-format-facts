---
id: "odf/style-attributes-b"
title: "ODF style attributes B (ODF 1.4 Part 3 §19.513–§19.522)"
format: "ODF 1.4 Schema"
elements: ["draw:frame","style:column","style:footnote-sep","style:column-sep","style:background-image","style:background-fill","text:alphabetical-index-source","text:bibliography-configuration","text:index-entry-tab-stop","style:drop-cap","style:tab-stop","number:time-style","number:text-style","number:percentage-style","number:number-style","number:date-style","number:currency-style","number:boolean-style"]
facts: ["odf.styleAttributesB.relativeFrameSizing","odf.styleAttributesB.columnAndFootnoteWidths","odf.styleAttributesB.backgroundRepeat","odf.styleAttributesB.rfcLanguageTagFallback","odf.styleAttributesB.columnSeparatorLine","odf.styleAttributesB.dropCapStyleReference","odf.styleAttributesB.tabStopType","odf.styleAttributesB.volatileDataStyles","odf.styleAttributesB.viewerGuidance"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording"
---

# ODF style attributes B (style:rel-height–style:width)

**What a viewer does with it:** size drawing frames relative to their anchor, weigh column and footnote dimensions, tile or stretch background images, pick a language tag for indexes, draw column rules, resolve drop-cap and tab-stop formatting, and decide whether unused number styles survive a load.

## Concepts

Part 3 §19.513–§19.522 covers the attributes from `style:rel-height` through `style:width`. Several names are shared by more than one host element, and the meaning and unit change with the host: `style:rel-width` is a percentage on a frame, a weight on a column, and a percentage of the body area on a footnote separator; `style:width` is a column gap on a column separator but a line thickness on a footnote separator; `style:type` is either a two-value or four-value enumeration depending on the tab-stop host.

## Relative frame sizing

`style:rel-height` and `style:rel-width` apply only to `draw:frame`. Each takes `scale`, `scale-min`, or a percentage. `scale` derives the other dimension so the original aspect ratio holds; `scale-min` uses the same rule but treats the result as a floor rather than a fixed size.

A percentage is measured against whatever container holds the frame's anchor: a table, a text box, or else the page or window width. For consumers that ignore relative sizing, writers also emit fixed `svg:width`/`svg:height` and minimum-size attributes from the `fo:` namespace.

## Column, footnote, and separator widths

- `style:rel-width` on `style:column` is a `relativeLength`: a number followed by `*`. Column space is divided in proportion to these weights.
- `style:rel-width` on `style:footnote-sep` is a percentage of the body-text area.
- `style:width` on `style:column-sep` is the gap for a column separation; on `style:footnote-sep` it is the thickness of the rule.

## Background repetition

`style:repeat` on `style:background-fill` and `style:background-image` takes `no-repeat`, `repeat`, or `stretch`. The default on `style:background-image` is `repeat`. The section's closing summary also lists `scale`, which no definition describes, so treat it as undefined.

## Language tag fallback

`style:rfc-language-tag` (datatype `language`) belongs on `text:alphabetical-index-source` and `text:bibliography-configuration`. It is needed only when the tag cannot be expressed through a valid combination of `fo:language`, `fo:script`, and `fo:country`. Producers may write an otherwise invalid triple as a best-effort fallback, which consumers interpret in an implementation-dependent way.

## Column separators

On `style:column-sep`, `style:style` selects `none`, `dashed`, `dot-dashed`, `dotted`, or `solid` (default `solid`). `style:vertical-align` places the rule at `top`, `middle`, or `bottom` of the columned area (default `top`).

## Drop caps and tab stops

- `style:style-name` on `style:drop-cap` (`styleNameRef`) names the text style for the drop-cap characters.
- `style:type` on `text:index-entry-tab-stop` accepts `left` or `right`. When it is `left`, `style:position` must also appear; when it is `right`, `style:type` is omitted entirely.
- `style:type` on `style:tab-stop` accepts `left` (default), `center`, `right`, or `char`.

## Number style volatility

`style:volatile` (`boolean`) sits on the seven `number:*` data-style elements. `false` lets consumers discard the style when unused; `true` asks them to keep it.

## Viewer checklist

- Resolve frame `rel-height`/`rel-width` against the anchor container, falling back to absolute `svg:*` values.
- Treat column `rel-width` as proportional weights and footnote `rel-width` as a body-area percentage.
- Restrict `style:repeat` to `no-repeat`, `repeat`, and `stretch`; default background images to `repeat`.
- Use `style:rfc-language-tag` only on index and bibliography configurations where the `fo:*` triple cannot express the tag.
- Draw column rules solid and top-aligned unless `style:style` or `style:vertical-align` says otherwise.
- Keep unused number styles when `style:volatile` is `true`.
