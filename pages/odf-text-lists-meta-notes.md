---
id: "odf/text-lists-meta-notes"
title: "ODF list style cascades, list headers, numbered paragraphs, inline meta/number, and note bodies (ODF 1.4 Part 3 §5.3.2–§5.3.3, §5.3.5–§5.3.7, §6.1.9–§6.1.10, §6.3.1–§6.3.4)"
format: "ODF 1.4 Schema"
elements: ["text:list","text:list-header","text:list-item","text:numbered-paragraph","text:meta","text:number","text:note","text:note-citation","text:note-body"]
facts: ["odf.textLists.defaultListStyleCascade","odf.textLists.listHeaderElement","odf.textLists.listItemStyleRules","odf.textLists.numberedParagraphContextsAndGrouping","odf.textLists.numberedParagraphStyleRules","odf.textLists.metaElement","odf.textLists.numberElement","odf.textLists.notesGeneralAndAnchorModel","odf.textLists.noteBodyElement","odf.textLists.viewerGuidance"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ODF list style cascades, list headers, numbered paragraphs, inline meta/number, and note bodies

**What a viewer does with it:** cascade missing list styles from outer lists and paragraph styles, lay out `text:list-header` and empty sublist-wrapper items without markers, group deprecated `text:numbered-paragraph` items by `text:list-id` or style continuity, pass through `text:meta` and skip cached `text:number` labels when numbering automatically, and split `text:note-citation` from `text:note-body` across every inline container.

## Default list style and list-item rules (§5.3.2, §5.3.3, §5.3.5)

When a `text:list` omits `text:style-name` (referred to in §5.3.2 prose as `style:name`), pick the effective list style in three steps:

1. If nested inside another `text:list`, adopt the enclosing list's style.
2. Otherwise, if paragraphs inside the list carry paragraph styles bound to a list style, use that style.
3. Otherwise, apply a viewer-chosen default list style.

Combine the list depth with that style name to find formatting rules. If an applied list style lacks a definition for the item's depth, nested lists borrow that depth from the enclosing list's style before falling back to the default list style.

- **`text:list-header`:** optional leading child of `text:list` carrying `xml:id` and allowing `text:h`, `text:list`, `text:number`, `text:p`, and `text:soft-page-break`. Format its paragraphs at the current list depth, but omit bullets, numbers, and counter increments.
- **Empty wrapper suppression:** a `text:list-item` that opens a nested `text:list` without carrying its own text displays no bullet or number marker.

## Deprecated numbered paragraphs (§5.3.6–§5.3.7)

`text:numbered-paragraph` is a deprecated flat alternative equivalent to a `text:list` nested to `text:level` (default `1`) with one single-paragraph item. It may sit under `draw:text-box`, `office:text`, `table:covered-table-cell`, `table:table-cell`, `text:deletion`, `text:index-body`, `text:index-title`, `text:note-body`, or `text:section`, accepts `text:continue-numbering`, `text:level`, `text:list-id`, `text:start-value`, `text:style-name`, and `xml:id`, and allows `text:h`, `text:number`, and `text:p` children.

- **Counter grouping:** `text:list-id` (an `NCName`) groups entries across levels into one counter scope where the earliest entry at each depth provides that level's start value. On legacy ODF 1.0/1.1 files without `text:list-id`, adjacent entries with matching list styles share one list; mismatched styles begin a new list.
- **Style inheritance:** an entry omitting `text:style-name` inherits from the prior numbered paragraph in the same list or sublist, else from the prior entry at a shallower level, else from paragraph-style bindings or the default list style. Missing level styles fall back via the §5.3.5 item rules.

## Inline metadata spans and cached numbers (§6.1.9–§6.1.10)

| Element | Allowed parents | Attributes | Content | Handling rule |
|---------|-----------------|------------|---------|---------------|
| `text:meta` | `text:a`, `text:h`, `text:meta`, `text:meta-field`, `text:p`, `text:ruby-base`, `text:span` | `xhtml:about`, `xhtml:content`, `xhtml:datatype`, `xhtml:property`, `xml:id` | mixed text plus full inline paragraph markup | Transparent wrapper for RDFa metadata; carries no `text:style-name` and leaves visual flow and text extraction unchanged |
| `text:number` | `text:h`, `text:list-header`, `text:list-item`, `text:numbered-paragraph` | none | plain string | Cached numeric label; ignore when generating numbering automatically, or display as a fallback otherwise |

## Inline notes and note bodies (§6.3.1–§6.3.4)

`text:note` anchors inline inside the same seven inline parents as `text:meta` (`text:a`, `text:h`, `text:meta`, `text:meta-field`, `text:p`, `text:ruby-base`, and `text:span`). It carries `text:id` (targeted by `text:note-ref`) and `text:note-class` (`footnote` or `endnote`), and wraps two children: `text:note-citation` (plain text with optional `text:label` override) and `text:note-body`. Numbering and placement are governed globally by `text:notes-configuration` inside `office:styles`.

`text:note-body` has no attributes and holds block, table, index, change-mark, and drawing children (`text:p`, `text:h`, `text:list`, `text:numbered-paragraph`, `text:section`, `text:soft-page-break`, `table:table`, change marks, all seven index/bibliography blocks, `dr3d:scene`, `draw:a`, `draw:frame`, `draw:g`, `draw:control`, `draw:page-thumbnail`, `draw:custom-shape`, and primitive shapes). Its text is excluded from the host paragraph's character content. Although the schema structurally allows nested `text:note` descendants inside note bodies, readers do not need to support footnotes or endnotes inside other notes.

## Viewer checklist

- Cascade omitted list styles from enclosing `text:list` nodes to member paragraph styles and then to a built-in default style.
- Indent `text:list-header` paragraphs like items with no marker or counter bump, and suppress markers on wrapper items holding only a sublist.
- Group `text:numbered-paragraph` counters by `text:list-id` (or style continuity on legacy files lacking `text:list-id`) and carry active styles forward by list and depth.
- Unwrap `text:meta` transparently during rendering and text extraction, and skip `text:number` whenever automatic numbering is enabled.
- Scan all seven inline containers for `text:note`, display `text:note-citation` inline, place `text:note-body` outside host paragraph text, and handle nested note descendants defensively.
