---
id: "pdf/parser-recovery-resilience"
title: "PDF parser recovery, stream boundaries, inline image EI, and cycle resilience"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["%PDF-","startxref","%%EOF","stream","endstream","Contents","Resources","q","Q","BI","ID","EI","BT","ET"]
facts: ["pdf.parse.headerScan1024Bytes","pdf.parse.startxrefScanTail1024","pdf.parse.xrefBruteForceRebuild","pdf.parse.streamLengthVsEndstream","pdf.parse.duplicateDictKeys","pdf.parse.contentsArrayWhitespaceBoundary","pdf.parse.qQStackImbalanceAndDepth","pdf.parse.inlineImageEiDisambiguation","pdf.parse.unclosedBtEtRecovery","pdf.parse.resourcesInheritanceUpPagesTree","pdf.parse.circularObjectCycleGuard","pdf.parse.indirectLengthAndDanglingNull","pdf.parse.viewerChecklist"]
tests: ["corpus/pdf/d01-syntax-xref.pdf","corpus/pdf/d02-pages-boxes.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF parser recovery, stream boundaries, inline image `EI`, and cycle resilience

**What a viewer does with it:** open real-world PDFs with junk preambles or shifted xref offsets, concatenate `/Contents` arrays safely, disambiguate binary inline-image `EI` terminators, grow the `q`/`Q` stack dynamically, and guard against circular object graphs.

## File structure and stream recovery

- **Header, trailer & xref recovery**: scan the first 1,024 bytes for `%PDF-` (shifting xref offsets by the header offset) and the last 1,024 bytes for `startxref` / `%%EOF`. If xref offsets are corrupted, fall back to sequential `<objNum> <genNum> obj` scanning.
- **Streams, `/Length`, and dictionaries**: `stream` must be followed by `CRLF` or `LF` (never bare `CR`); `/Length` may be an indirect reference, and mismatched `/Length` values fall back to scanning for `endstream`. Duplicate keys in one dictionary are invalid (undefined in ISO 32000; most modern viewers overwrite with last-wins). Dangling indirect references evaluate strictly to `null`.

## Content-stream boundaries and graph safety

- **`/Contents` & `/Resources`**: concatenating a `/Contents` array inserts an implicit whitespace byte between streams so adjacent tokens never fuse. Missing `/Page /Resources` inherits whole-dictionary from the nearest ancestor `/Pages` node.
- **State stacks & inline images**: PDF 2.0 removes the historic 28-level `q`/`Q` limit; clamp extra `Q` at depth 0, unwind unclosed `q` at stream end, and close unclosed `BT` blocks cleanly. Locate inline-image `EI` terminators using preceding whitespace, following whitespace/delimiter, and operator lookahead rather than raw substring search.
- **Cycle guards**: track visited `(objNum, genNum)` pairs across `/Pages`, recursive Form `Do`, `/Outlines`, and `/StructTreeRoot` to prevent infinite recursion.

## Viewer checklist

- Scan the first 1,024 bytes for `%PDF-` (shifting xref offsets) and the last 1,024 bytes for `startxref`/`%%EOF`.
- Insert implicit whitespace between concatenated `/Contents` array streams and support dynamic `q`/`Q` stack depth.
- Disambiguate inline image `EI` with whitespace and token lookahead rather than raw byte search.
- Resolve dangling indirect references to `null` and guard all tree/XObject traversals with a visited-object set.
