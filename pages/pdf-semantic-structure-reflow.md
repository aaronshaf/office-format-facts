---
id: "pdf/semantic-structure-reflow"
title: "PDF 2.0 semantic document structure, namespaces, pronunciation, and reflow"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["Title","Aside","DocumentFragment","Sub","Hn","Em","Strong","FENote","NS","RoleMapNS","Phoneme","Ref","Caption","THead","TBody","TFoot","Artifact"]
facts: ["pdf.sem.pdf20GroupingElements","pdf.sem.pdf20UnlimitedHeadings","pdf.sem.pdf20InlineEmphasis","pdf.sem.feNoteFootnotesEndnotes","pdf.sem.standardNamespacesPdf20","pdf.sem.roleMapNsPerNamespace","pdf.sem.phonemePronunciationPdf20","pdf.sem.refCrossLinksPdf20","pdf.sem.captionPlacementRules","pdf.sem.artifactTypesAndAttached","pdf.sem.tableRowGroupsTheadTbodyTfoot","pdf.sem.tocAndIndexStructure","pdf.sem.readingOrderVsPaintOrder"]
tests: ["corpus/pdf/d24-semantic-structure-reflow.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF 2.0 semantic document structure, namespaces, pronunciation, and reflow

**What a viewer does with it:** map PDF 2.0 semantic structure types (`/Title`, `/Aside`, `/Hn`, `/Em`, `/Strong`, `/FENote`, `/THead`/`/TBody`/`/TFoot`) via `/NS` and `/RoleMapNS`, walk `/StructTreeRoot` in depth-first pre-order for normative reading order, filter `/Artifact` pagination/Bates/line-number runs, and surface `/Phoneme` and `/Ref` links.

## PDF 2.0 semantic vocabulary and namespaces

- **Grouping & headings**: adds `/DocumentFragment`, `/Aside`, `/Title`, `/Sub`, and unlimited `/Hn` heading depths while deprecating `/Art`, `/BlockQuote`, `/TOC`, `/TOCI`, `/Index`, and `/Private`.
- **Inline & notes**: adds `/Em` and `/Strong` alongside `/Code`, `/Quote`, and `/Span`; replaces `/Note` with `/FENote` (`/NoteType` `/Footnote`, `/Endnote`, `/None`) linked via `/Ref`.
- **Namespaces (`/NS`)**: distinguishes `http://iso.org/pdf2/ssn`, `http://iso.org/pdf/ssn`, MathML, and XHTML with per-namespace `/RoleMapNS` role resolution.

## Tables, captions, artifacts, pronunciation, and reading order

- **Tables & captions**: `/THead`, `/TBody`, and `/TFoot` group `/TR` rows; `/Caption` sits as first or last child of `/Table`, `/Figure`, `/Formula`, or `/Sect`.
- **Artifacts & pronunciation**: `/Artifact` supports `/Pagination`, `/Layout`, `/Page`, `/Background`, PDF 2.0 subtypes (`/PageNum`, `/Bates`, `/LineNum`), and `/Attached` edges; `/Phoneme` + `/PhoneticAlphabet` (`/ipa`, `/x-sampa`, Pinyin) guide TTS engines.
- **Normative reading order**: depth-first pre-order traversal of `/StructTreeRoot` overrides content-stream paint order.

## Viewer checklist

- Walk `/StructTreeRoot` in depth-first pre-order for screen readers and reflow mode.
- Resolve `/RoleMapNS` (with cycle guards) before falling back to `/StructTreeRoot /RoleMap`.
- Filter `/Artifact` pagination, Bates, and line-number runs out of flowing body text.
- Map `/Title`, `/Hn`, `/Em`, `/Strong`, `/THead`, and `/FENote` cleanly when exporting or reflowing to HTML/EPUB.
