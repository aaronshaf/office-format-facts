---
id: "iwork/pages-tswp-document"
title: "iWork Pages Document Root, TSWP Text Storage, and Word-Processing Attribute Tables"
format: "iwork"
elements: ["TP.DocumentArchive","TP.FloatingDrawablesArchive","TP.SectionArchive","TP.PageMasterArchive","TSWP.StorageArchive","TSWP.ParagraphStyleArchive","TSWP.ParagraphStylePropertiesArchive","TSWP.CharacterStyleArchive","TSWP.CharacterStylePropertiesArchive","TSWP.ListStyleArchive","TSS.StyleArchive","TSWP.LayoutStyleArchive","TSWP.ColumnsArchive","TSWP.ObjectAttributeTable","TSWP.LineSpacingArchive","TSWP.TabsArchive","TSWP.DrawableAttachmentArchive","TSWP.NumberAttachmentArchive","TSWP.FootnoteReferenceAttachmentArchive","TSWP.TOCAttachmentArchive","TSWP.HyperlinkFieldArchive","TSWP.BookmarkFieldArchive","TSWP.DateTimeSmartFieldArchive","TSWP.MergeSmartFieldArchive","TSWP.CitationSmartFieldArchive","TSWP.ChangeArchive","TSWP.ChangeSessionArchive","TSWP.HighlightArchive","TSWP.DropCapStyleArchive","TSWP.RubyFieldArchive","TSP.Reference"]
facts: ["iwork.pages.documentArchiveRoot","iwork.pages.wordProcessingVsPageLayout","iwork.pages.tswpStorageStringAndOffsets","iwork.pages.tswpControlCharacters","iwork.pages.paragraphStyleTable","iwork.pages.characterStyleTable","iwork.pages.listStyleAndLevels","iwork.pages.sectionsAndPageMasters","iwork.pages.headersFootersAndPageMaster","iwork.pages.columnsAndTextLayout","iwork.pages.attachmentsAndFloatingAnchors","iwork.pages.smartFieldsAndHyperlinks","iwork.pages.changeTrackingAndComments","iwork.pages.dropCapsAndRuby","iwork.pages.charStyleFieldNumbers","iwork.pages.listStyleNoLabelDefault","iwork.pages.paraStyleTableRunLengthOmission","iwork.pages.paraStylePropertiesFieldNumbers","iwork.pages.tswpArchiveTypeIds","iwork.pages.footnoteTableAndControlChar","iwork.pages.emptyParagraphsAndPostScriptFonts","iwork.pages.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# iWork Pages Document Root, TSWP Text Storage, and Word-Processing Attribute Tables

**What a viewer does with it:** start from the Pages document root in `Index/Document.iwa`, decide whether the document flows text or lays out fixed canvases, store each text flow as one UTF-16 string, and apply paragraph, character, list, section, attachment, and field attributes by looking them up at character offsets. Headers, footers, columns, and page masters then turn that flow into pages.

## Document root and layout modes

The Pages document root is a `TP.DocumentArchive` at archive ID `1` in `Index/Document.iwa`. Every other Pages structure is reached from its references. It points at the main body flow through a `TSP.Reference` to a `TSWP.StorageArchive` (`body_storage`), at a `TP.FloatingDrawablesArchive` for drawables anchored to pages, and at the document stylesheet. It also records the page size in 72-DPI points, the margins (`top`, `bottom`, `left`, `right`, `header`, `footer`), whether a single header and footer set is shared, and a `body_document` flag.

That flag selects one of two modes. In **word-processing mode** the body flows continuously through `body_storage`, pages are created as text overflows, and drawables sit at anchor points inside the flow. In **page-layout mode** the body storage is empty or unused, and each page is an explicit canvas of floating `TSD` drawables and textboxes placed in page coordinates. A viewer should read `body_document` before paginating so it knows whether to flow text or place drawables directly.

## Text storage and offsets

`TSWP.StorageArchive` (observed type ID `2001` in the empirical sweep) keeps all characters of one flow in a single flat `text` string. Formatting is not stored on runs. Instead, paragraph styles, character styles, list levels, breaks, footnotes, and inline objects live in parallel sparse tables, each keyed by a `char_index`. Those indexes count **UTF-16 code units** from the start of the text field. Byte offsets or code-point counts will drift as soon as the text contains non-BMP characters or multi-byte UTF-8 sequences.

Several code points inside `text` mark structure:

- `U+000A` ends a paragraph.
- `U+2028` is a soft line break inside a paragraph.
- `U+000C` is a page break.
- `U+000B` is a column break.
- `U+0004` is a section break.
- `U+0009` is a tab.
- `U+000E` is an inline footnote reference, indexed by `table_footnote`.
- `U+FFFC` is an object replacement anchor for an inline attachment or a smart field.

Every `U+000A` terminates a paragraph. Consecutive `\n\n` or a leading `\n` are real empty paragraphs that keep their paragraph style's font size, line height, and `space_after`/`space_before` (academic `.pages` documents often contain 40 to 120 or more blank paragraphs).

## Paragraph, character, and list attributes

`table_para_style` maps monotonically increasing `char_index` values, each the start of a paragraph, to `TSWP.ParagraphStyleArchive` (observed type ID `2022`). Its entries control alignment, line spacing, space before and after, first-line, left, and right indents, keep-with-next, widow and orphan control, borders, and fills.

`table_char_style` maps sparse run-start offsets to `TSWP.CharacterStyleArchive` (observed type ID `2025`). Each entry applies from its offset until the next entry. A null entry resets the run to the paragraph's base style. Character entries control font family and size, bold, italic, underline, strikethrough, foreground and background color, baseline shift, tracking, and capitalization.

Lists use three tables. `table_list_style` defines each tier's marker format (decimal, alpha, roman, or bullet), prefix, suffix, and optional custom start index. `table_para_level` gives each list paragraph an indentation level from `0` through `8`, and `table_para_start` marks where numbering restarts or continues.

### Character style field numbers and no-label list defaults

Inside `TSWP.CharacterStylePropertiesArchive`, exact protobuf field numbers distinguish visually similar properties:

- Field `10` is `superscript` (`0` = normal, `1` = superscript, `2` = subscript); field `16` is `ligatures` (commonly `1` on normal body styles, so treating field `16` as superscript turns body text into superscript).
- Field `12` is `strikethru` (`0` = none, `1` = single, `2` = double); field `13` is `capitalization`, not strikethrough.
- Field `26` is `text_background` (`TSP.Color` highlight fill, such as `#2b66c9` behind `#fff056` monospace spans), whereas field `46` mirrors the foreground color swatch (`#fff056` or `#000000`) and is not a highlight fill.

Body paragraphs also routinely reference a default `TSWP.ListStyleArchive` whose `TSS.StyleArchive.style_identifier` ends with `-None` (localized display names such as `"Ohne"` in German) and whose repeated field `11` (`label_types`) contains all `0` (`kNoLabel`). Viewers must treat `label_types[level] === 0` or a `-None` style identifier as a plain non-list paragraph rather than emitting a bullet marker.

### Paragraph style run-length omission and property field numbers

In `table_para_style` (`TSWP.StorageArchive` field `5`), `TSWP.ObjectAttributeTable` entries that omit field `2` (`object` `TSP.Reference`) **carry forward** the preceding paragraph's `ParagraphStyleArchive` reference; they do not reset to the default or null. That omission appeared in 93 of 100 sampled `.pages` documents (11,300 of 28,103 entries, 40.2%), never on entry `0`, and never outside paragraph or break boundaries. The same omission in `table_char_style` (field `8`) and `table_smartfield` (field `11`) **is** an explicit reset (`null` ends a character-style override or a hyperlink).

Inside `TSWP.ParagraphStylePropertiesArchive` (archive type `2022`), exact protobuf field numbers are:

- Field `1` is `alignment` (`0` = left, `1` = right, `2` = center, `3` = justify, `4` = natural/left).
- Field `4` is `default_tab_stops` (float, commonly `36.0pt`).
- Field `7` is `first_line_indent`; field `9` is `keep_lines_together`; field `10` is `keep_with_next`; field `11` is `left_indent`.
- Field `13` is `line_spacing` (`LineSpacingArchive`: `f1` = mode, `f2` = amount, `f3` = baselineRule). An empty `f13` (`0` bytes) in a child style does **not** reset line spacing to `1.0`; it inherits the parent's value (for example `1.20` from Default, matching FODT `fo:line-height` `120%`).
- Field `14` is `page_break_before`.
- Field `18` is `paragraph_rule_width` (float, default `1.0pt`), **not** `space_after`.
- Field `19` is `right_indent`, **not** `space_before`.
- Field `20` is `space_after`; field `21` is `space_before` (alphabetical protobuf order).
- Field `25` is `tabs` (`TabsArchive` with repeated `TabArchive { f1 = pos, f2 = alignment, f3 = leader }`).

`TSWP.CharacterStylePropertiesArchive` field `5` stores CoreText PostScript font names (`TimesNewRomanPSMT`, `TimesNewRomanPS-BoldMT`, `TimesNewRomanPS-ItalicMT`, `ArialMT`, `Arial-BoldMT`, `Arial-ItalicMT`, `HelveticaNeue`, `Helvetica-Bold`, `Calibri-Bold`, `Garamond-Italic`, `Garamond-Bold`, `Garamond-BoldItalic`, `SourceSansPro-Semibold`, `Menlo-Regular`, `Times-Roman`). Those names often imply bold or italic even when field `1` (`bold`) and field `2` (`italic`) are omitted.

## Sections, page masters, headers, and footers

`table_section` maps each `U+0004` offset to a `TP.SectionArchive`. The section names its first-page, odd-page, and even-page masters, whether it inherits the previous header and footer, its page numbering kind and start value, and whether it is suppressed in the output.

Each `TP.PageMasterArchive` holds `headers` and `footers` arrays. Every entry is three `TSWP.StorageArchive` slots arranged left, center, and right. The page master also carries background drawables shared by all pages that use it within the section.

## Columns and layout

`table_layout_style` maps offsets to `TSWP.LayoutStyleArchive` entries, which set vertical alignment (`top`, `middle`, or `bottom`) and reference a `TSWP.ColumnsArchive`. Columns are described either as an equal-width count with one gutter, or as explicit per-column widths and the gap after each.

## Attachments, fields, and annotations

`table_attachment` binds each `U+FFFC` to one attachment record. A `TSWP.DrawableAttachmentArchive` places an inline or anchored `TSD` shape, image, or table. A `TSWP.NumberAttachmentArchive` supplies a page number or page count. A `TSWP.TOCAttachmentArchive` marks a table of contents.

Inline footnotes occupy `U+000E` (not `U+FFFC`) and are indexed by `table_footnote` (`TSWP.StorageArchive` field `16`) pointing at archive type `2008` (`TSWP.FootnoteReferenceAttachmentArchive`), whose field `2` references a footnote `TSWP.StorageArchive` (type `2001`).

`table_smartfield` marks the character spans covered by smart fields: `TSWP.HyperlinkFieldArchive` (archive type `2032`, target in `url_ref`), `TSWP.BookmarkFieldArchive`, `TSWP.DateTimeSmartFieldArchive`, `TSWP.MergeSmartFieldArchive`, and `TSWP.CitationSmartFieldArchive`. Empirical IWA type IDs also include `2021` = `TSWP.CharacterStyleArchive` and `2022` = `TSWP.ParagraphStyleArchive`.

`table_change` tags ranges with `TSWP.ChangeArchive` records. Each change references a `TSWP.ChangeSessionArchive` that supplies the author, date, and whether the change is an insertion or a deletion. `table_highlight` uses `TSWP.HighlightArchive` to tie comment threads to their text ranges.

## Drop caps and ruby

`table_drop_cap_style` holds `TSWP.DropCapStyleArchive` entries giving the number of lines spanned, the character count, padding, and wrap behavior. `table_rubyfield` holds `TSWP.RubyFieldArchive` entries, which place phonetic annotation text over a base run for editorial and CJK typography.

## Viewer checklist

- Distinguish word-processing mode from page-layout mode using `body_document` before any pagination.
- Index every `TSWP` attribute table by UTF-16 code-unit `char_index`, not by UTF-8 byte offset.
- Treat each `U+FFFC` as an attachment or field anchor and resolve it through `table_attachment` or `table_smartfield`.
- Treat each `U+000E` as a footnote reference and resolve it through `table_footnote` to a type-`2008` `FootnoteReferenceAttachmentArchive`.
- Resolve paragraph and character style cascades: start from the paragraph style, then overlay character runs. Carry forward `table_para_style` when field `2` is omitted; treat the same omission in `table_char_style` as a null reset. Honor PostScript names in character-style field `5` when bold/italic booleans are absent.
- Render each `TP.PageMasterArchive` header and footer entry as three slots (left, center, right).
- Split sections at `U+0004` offsets and choose the first, odd, or even page master for each page.
