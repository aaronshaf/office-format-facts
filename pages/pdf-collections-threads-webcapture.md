---
id: "pdf/collections-threads-webcapture"
title: "PDF collections (portfolios), article threads, and web capture"
format: "pdf"
elements: ["Collection","View","Schema","CollectionSchema","CollectionField","Sort","CollectionSort","CI","CollectionItem","CollectionSubitem","Folders","Folder","Threads","Thread","Bead","SpiderInfo","SpiderContentSet","SPS","SIS","ID"]
facts: ["pdf.collweb.collectionCatalogView","pdf.collweb.collectionInitialDocAndCover","pdf.collweb.collectionSchemaFields","pdf.collweb.collectionFieldDisplay","pdf.collweb.collectionSortOrder","pdf.collweb.collectionItemSubitem","pdf.collweb.collectionFoldersPdf20","pdf.collweb.articleThreadsCatalog","pdf.collweb.threadBeadLinkedList","pdf.collweb.spiderInfoCatalog","pdf.collweb.spiderContentSets","pdf.collweb.webCapturedPageId","pdf.collweb.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# PDF collections (portfolios), article threads, and web capture

**What a viewer does with it:** switch from stub cover pages into embedded portfolio payloads via `/Collection`, sort and display attachment metadata columns and PDF 2.0 `/Folders` trees, step cleanly through circular `/Threads` bead rings, and ignore legacy `/SpiderInfo` capture records during page painting.

## Collections and PDF portfolios

When the document catalog includes `/Collection` (optionally typed `/Collection`), the file is a PDF portfolio whose payload attachments live in `/Names /EmbeddedFiles`. The `/View` entry sets the initial layout: `/D` for details (default), `/T` for tiles, `/H` to start hidden, or `/C` for a custom navigator. `/D` inside `/Collection` names the initial key in `/EmbeddedFiles`; if `/D` is missing or absent from the name tree, the viewer displays the document's normal cover sheet pages instead.

`/Schema` (`/Type /CollectionSchema`) maps field keys to `/Type /CollectionField` dictionaries. Custom fields use `/Subtype` values `/S` (string), `/D` (date), or `/N` (number), while file-derived fields use `/F` (file name), `/Desc` (description), `/ModDate`, `/CreationDate`, `/Size`, and in PDF 2.0 `/CompressedSize`. Each field controls presentation through `/N` (display label), `/O` (integer column order), `/V` (initial visibility, default `true`), and `/E` (editable flag, default `false`).

Default row ordering comes from `/Sort` (`/Type /CollectionSort`), where `/S` names one field or an array of fields and `/A` gives matching ascending booleans (default `true`). Individual file specifications attach per-column values in `/CI` (`/Type /CollectionItem`), storing either raw typed values or `/Type /CollectionSubitem` dictionaries pairing a typed `/D` value with a display prefix `/P`. In PDF 2.0, `/Collection /Folders` points to a root `/Type /Folder` tree linked by `/ID`, `/Name`, `/Parent`, `/Child`, `/Next`, and optional `/CI` folder metadata.

## Article threads and bead rings

Catalog `/Threads` holds an array of `/Type /Thread` dictionaries representing multi-column reading flows. Each thread points to its first `/Type /Bead` via `/F` and may carry an `/I` article info dictionary (`/Title`, `/Author`, `/Subject`, `/Keywords`).

Every `/Bead` participates in a circular doubly-linked list: `/T` references the parent thread, `/N` points to the next bead, `/V` points to the previous bead, `/P` references the containing `/Page`, and `/R` gives the column fragment rectangle in default user space. Interactive viewers should record visited bead object numbers while stepping so malformed cycles cannot hang navigation.

## Web Capture (`SpiderInfo`) and page IDs

Legacy PDF 1.3–1.7 files created from web pages may carry catalog `/SpiderInfo` (version `/V` `1.0` and command array `/C`), along with `/Type /SpiderContentSet` objects typed `/SPS` (Page Set) or `/SIS` (Image Set). Each content set stores a 16-byte MD5 `/ID`, an `/O` array of generated pages or Image XObjects, and `/SI` source metadata (`/AU` ASCII locator string and `/TS` timestamp). Captured pages may also carry a single 16-byte `/Page /ID` matching their content set, which parsers must keep separate from the two-element trailer `/ID` array. ISO 32000-2 deprecates Web Capture, and screen viewers skip these structures when rendering.

## Viewer checklist

- Open `/Collection /D` from `/Names /EmbeddedFiles` when `/Collection` is present, falling back to cover sheet pages only when absent.
- Order `/CollectionSchema` columns by `/O`, respect `/V` visibility, and apply single or multi-key `/CollectionSort` `/S` and `/A`.
- Compare `/CollectionSubitem /D` for sorting while prepending `/P` for display, and build `/Folders` hierarchies via `/Child` and `/Next`.
- Guard `/Threads` traversal against broken `/Bead` loops and pan/zoom to `/R` on `/P`.
- Ignore deprecated `/SpiderInfo`, `/SpiderContentSet`, and `/Page /ID` during painting without confusing `/Page /ID` with trailer `/ID`.
