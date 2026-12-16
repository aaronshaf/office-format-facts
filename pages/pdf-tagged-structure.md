---
id: "pdf/tagged-structure"
title: "PDF tagged logical structure, marked content MCIDs, role maps, and PDF 2.0 structure namespaces"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["/MarkInfo","/StructTreeRoot","/StructElem","/ParentTree","/RoleMap","/Namespaces","/NS","BDC/BMC/EMC","/Artifact","/ActualText"]
facts: ["pdf.tagged.markInfoAndCatalogSetup","pdf.tagged.markedContentOperators","pdf.tagged.structTreeRootAndElem","pdf.tagged.mcidAndParentTree","pdf.tagged.artifacts","pdf.tagged.standardTypesPdf17","pdf.tagged.roleMapCycleSafety","pdf.tagged.pdf20Namespaces","pdf.tagged.pdf20StructureTypesDelta","pdf.tagged.textExtractionAndAltPrecedence","pdf.tagged.tableAndListAttributes","pdf.tagged.refAndPronunciationPdf20","pdf.tagged.viewer"]
tests: ["corpus/pdf/d10-tagged-structure.pdf", "corpus/pdf/alloy-pdf-dangling-parent-tree.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF tagged structure, marked content, and namespaces

**What a viewer does with it:** walk `/StructTreeRoot /K` in pre-order (skipping `/Artifact` sequences), bind integer `/MCID`, `/MCR`, and `/OBJR` items bidirectionally through `/ParentTree`, map custom roles through cycle-guarded `/RoleMap` and PDF 2.0 `/Namespaces`, and apply `/ActualText`, `/Alt`, `/Lang`, and `/Table` attributes.

## Catalog flags, marked content, and `ParentTree` linkage

`/Root` attaches `/StructTreeRoot`, `/MarkInfo` (`/Marked`, `/UserProperties`, and `/Suspects` all default to `false`; PDF 2.0 deprecates `/Suspects`), and inherited BCP 47 `/Lang`. Inside page or Form XObject streams, `MP`/`DP` mark points and balanced `BMC`/`BDC`...`EMC` bracket content sequences (`corpus/pdf/d10-tagged-structure.pdf` wraps text inside `/P << /MCID 0 >> BDC ... EMC`) without crossing stream boundaries or pushing graphics state.

`/StructTreeRoot` links root `/K`, `/ParentTree`, `/ParentTreeNextKey`, `/IDTree`, `/RoleMap`, `/ClassMap`, and PDF 2.0 `/Namespaces`. Each `/StructElem` requires `/S` (type) and `/P` (parent), optionally adding `/K`, `/Pg`, `/ID`, `/A`, `/C`, `/R` (`0` default), `/T`, `/Lang`, `/Alt`, `/E`, `/ActualText`, plus PDF 2.0 `/NS`, `/Ref`, `/AF`, `/Phoneme`, and `/PhoneticAlphabet`.

Bidirectional item resolution works in both directions:

- **Top-down (`/K`):** holds child `/StructElem` dictionaries, non-negative integer MCIDs resolved against `/Pg`, `/Type /MCR` (`/Pg`, optional `/Stm`, `/MCID`), or `/Type /OBJR` (`/Obj` annotation/XObject, `/Pg`).
- **Bottom-up (`/ParentTree`):** maps plural `/StructParents` (on pages/streams) to an MCID-indexed `/StructElem` array and singular `/StructParent` (on annotations/XObjects) directly to one `/StructElem`.

Non-semantic headers, footers, page numbers, watermarks, backgrounds, and decorative rules live outside `/StructTreeRoot` inside `/Artifact` `BMC`/`BDC` (`/Type` in `/Pagination|/Layout|/Page|/Background`, optional `/Subtype`, `/Attached`, `/BBox`), which accessibility trees and reflow skip.

## Standard types, cycle-safe `RoleMap`, and PDF 2.0 namespaces

PDF 1.7 defines grouping (`/Document`, `/Part`, `/Art`, `/Sect`, `/Div`, `/BlockQuote`, `/Caption`, `/TOC`, `/TOCI`, `/Index`, `/NonStruct`, `/Private`), block (`/P`, `/H`, `/H1`..`/H6`, `/L`/`/LI`/`/Lbl`/`/LBody`, `/Table`/`/THead`/`/TBody`/`/TFoot`/`/TR`/`/TH`/`/TD`), inline (`/Span`, `/Quote`, `/Note`, `/Reference`, `/BibEntry`, `/Code`, `/Link`, `/Annot`, `/Ruby`, `/Warichu`), and illustration (`/Figure`, `/Formula`, `/Form`) types. `/RoleMap` resolves custom `/S` names transitively while tracking visited names to terminate cyclic definitions safely.

PDF 2.0 adds `/StructTreeRoot /Namespaces` containing `/Type /Namespace` dictionaries (`/NS` URI string, optional `/Schema`, and `/RoleMapNS` targeting a 1.7 type or `[targetType targetNamespaceRef]`):

- **Standard URIs:** omitting `/StructElem /NS` defaults to `"http://iso.org/pdf/ssn"` (PDF 1.7). `"http://iso.org/pdf2/ssn"` selects PDF 2.0 structure types, and `"http://www.w3.org/1998/Math/MathML"` embeds MathML 3.0.
- **PDF 2.0 type delta:** `"http://iso.org/pdf2/ssn"` adds `/DocumentFragment`, `/Aside`, `/Title`, `/FENote`, `/Sub`, `/Em`, `/Strong`, and unbounded `/Hn` (`n >= 1`), requires a single `/Document` or `/DocumentFragment` top-level element, and drops `/Art`, `/BlockQuote`, `/TOC`, `/TOCI`, `/Index`, and `/Note`.

## Text extraction, attributes, `/Ref`, and pronunciation

- **Text & assistive overrides:** `/ActualText` replaces painted glyphs for copy/paste and search, `/Alt` provides assistive spoken descriptions without overriding copyable glyphs when `/ActualText` is absent, and `/E` records abbreviation expansions. Tagged text uses explicit word spaces and discards soft hyphens (`U+00AD`) across line breaks.
- **Structure attributes (`/A` and `/C -> /ClassMap`):** keyed by `/O` (or PDF 2.0 `/NSO`), `/O /Table` provides `/RowSpan` (`1`), `/ColSpan` (`1`), `/Headers`, `/Scope` (`/Row`, `/Column`, `/Both`), and `/Summary`; `/O /List` provides `/ListNumbering` (`/None` default plus PDF 2.0 `/Ordered`, `/Unordered`, `/ContinuedList`, `/ContinuedFrom`); `/O /Layout` adds `/Placement`, `/WritingMode` (plus PDF 2.0 `/TbLr`), and `/BBox`.
- **PDF 2.0 cross-links & speech:** `/Ref` links `/FENote`, `/Caption`, `/TH`, or `/Aside` elements to targets, while `/Phoneme` + `/PhoneticAlphabet` (`/ipa` default, `/x-sampa`, `/zh-Latn-pinyin`, `/zh-Latn-wadegile`) guide speech engines.

## Viewer checklist

- Derive logical reading order from pre-order `/StructTreeRoot /K` traversal while omitting `/Artifact` sequences.
- Maintain bidirectional MCID/`/MCR`/`/OBJR` and `/ParentTree` (`/StructParents` vs `/StructParent`) mappings.
- Resolve `/RoleMap` and PDF 2.0 `/NS` + `/RoleMapNS` across `"http://iso.org/pdf/ssn"`, `"http://iso.org/pdf2/ssn"`, and MathML 3.0 with cycle guards.
- Apply `/ActualText` to text extraction vs `/Alt` to accessibility output, and honor `/Table` `/RowSpan`, `/ColSpan`, `/Headers`, and `/Scope`.
