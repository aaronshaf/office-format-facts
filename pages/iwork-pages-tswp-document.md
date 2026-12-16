---
id: "iwork/pages-tswp-document"
title: "iWork Pages Document Root, TSWP Text Storage, and Word-Processing Attribute Tables"
format: "iwork"
elements: ["TP.DocumentArchive","TP.FloatingDrawablesArchive","TP.SectionArchive","TP.PageMasterArchive","TSWP.StorageArchive","TSWP.ParagraphStyleArchive","TSWP.CharacterStyleArchive","TSWP.CharacterStylePropertiesArchive","TSWP.ListStyleArchive","TSS.StyleArchive","TSWP.LayoutStyleArchive","TSWP.ColumnsArchive","TSWP.DrawableAttachmentArchive","TSWP.NumberAttachmentArchive","TSWP.FootnoteReferenceAttachmentArchive","TSWP.TOCAttachmentArchive","TSWP.HyperlinkFieldArchive","TSWP.BookmarkFieldArchive","TSWP.DateTimeSmartFieldArchive","TSWP.MergeSmartFieldArchive","TSWP.CitationSmartFieldArchive","TSWP.ChangeArchive","TSWP.ChangeSessionArchive","TSWP.HighlightArchive","TSWP.DropCapStyleArchive","TSWP.RubyFieldArchive","TSP.Reference"]
facts: ["iwork.pages.documentArchiveRoot","iwork.pages.wordProcessingVsPageLayout","iwork.pages.tswpStorageStringAndOffsets","iwork.pages.tswpControlCharacters","iwork.pages.paragraphStyleTable","iwork.pages.characterStyleTable","iwork.pages.listStyleAndLevels","iwork.pages.sectionsAndPageMasters","iwork.pages.headersFootersAndPageMaster","iwork.pages.columnsAndTextLayout","iwork.pages.attachmentsAndFloatingAnchors","iwork.pages.smartFieldsAndHyperlinks","iwork.pages.changeTrackingAndComments","iwork.pages.dropCapsAndRuby","iwork.pages.charStyleFieldNumbers","iwork.pages.listStyleNoLabelDefault","iwork.pages.viewerChecklist"]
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
- `U+FFFC` is an object replacement anchor for an inline attachment, a footnote reference, or a smart field.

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

## Sections, page masters, headers, and footers

`table_section` maps each `U+0004` offset to a `TP.SectionArchive`. The section names its first-page, odd-page, and even-page masters, whether it inherits the previous header and footer, its page numbering kind and start value, and whether it is suppressed in the output.

Each `TP.PageMasterArchive` holds `headers` and `footers` arrays. Every entry is three `TSWP.StorageArchive` slots arranged left, center, and right. The page master also carries background drawables shared by all pages that use it within the section.

## Columns and layout

`table_layout_style` maps offsets to `TSWP.LayoutStyleArchive` entries, which set vertical alignment (`top`, `middle`, or `bottom`) and reference a `TSWP.ColumnsArchive`. Columns are described either as an equal-width count with one gutter, or as explicit per-column widths and the gap after each.

## Attachments, fields, and annotations

`table_attachment` binds each `U+FFFC` to one attachment record. A `TSWP.DrawableAttachmentArchive` places an inline or anchored `TSD` shape, image, or table. A `TSWP.NumberAttachmentArchive` supplies a page number or page count. A `TSWP.FootnoteReferenceAttachmentArchive` points into `footnote_storage`, and a `TSWP.TOCAttachmentArchive` marks a table of contents.

`table_smartfield` marks the character spans covered by smart fields: `TSWP.HyperlinkFieldArchive` (target in `url_ref`), `TSWP.BookmarkFieldArchive`, `TSWP.DateTimeSmartFieldArchive`, `TSWP.MergeSmartFieldArchive`, and `TSWP.CitationSmartFieldArchive`.

`table_change` tags ranges with `TSWP.ChangeArchive` records. Each change references a `TSWP.ChangeSessionArchive` that supplies the author, date, and whether the change is an insertion or a deletion. `table_highlight` uses `TSWP.HighlightArchive` to tie comment threads to their text ranges.

## Drop caps and ruby

`table_drop_cap_style` holds `TSWP.DropCapStyleArchive` entries giving the number of lines spanned, the character count, padding, and wrap behavior. `table_rubyfield` holds `TSWP.RubyFieldArchive` entries, which place phonetic annotation text over a base run for editorial and CJK typography.

## Viewer checklist

- Distinguish word-processing mode from page-layout mode using `body_document` before any pagination.
- Index every `TSWP` attribute table by UTF-16 code-unit `char_index`, not by UTF-8 byte offset.
- Treat each `U+FFFC` as an attachment or field anchor and resolve it through `table_attachment` or `table_smartfield`.
- Resolve paragraph and character style cascades: start from the paragraph style, then overlay character runs, honoring null resets.
- Render each `TP.PageMasterArchive` header and footer entry as three slots (left, center, right).
- Split sections at `U+0004` offsets and choose the first, odd, or even page master for each page.
