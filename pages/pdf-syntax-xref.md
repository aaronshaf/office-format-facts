---
id: "pdf/syntax-xref"
title: "PDF file structure, cross-reference tables, and recovery"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["header","xref","startxref","trailer","Size","Root","Prev","XRefStm","XRef","W","Index","ObjStm","N","First","Length","endstream"]
facts: ["pdf.syntax.header","pdf.syntax.xrefEntryLayout","pdf.syntax.startxref","pdf.syntax.trailerKeys","pdf.syntax.freeListHead","pdf.syntax.incrementalPrev","pdf.syntax.xrefStream","pdf.syntax.hybridXRefStm","pdf.syntax.objectStreamEntries","pdf.syntax.streamLengthRecovery","pdf.syntax.repairScan","pdf.syntax.utf8TextStrings20","pdf.syntax.headerVersionDelta20"]
tests: ["corpus/pdf/d01-syntax-xref.pdf", "corpus/pdf/alloy-pdf-bad-xref.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF file structure, cross-reference tables, and recovery

**What a viewer does with it:** read the tail of the file for `startxref`, jump to the newest cross-reference section, follow `Prev` links back through any incremental updates, and resolve each object through the first entry found. When that chain is broken, fall back to scanning the body for object headers and trailers.

## Header and entry layout

The first line is `%PDF-` followed by a major and minor version. A second-line comment with several high-bit bytes marks the file as binary. Each classic xref entry is exactly 20 bytes: a 10-digit offset, a 5-digit generation, `n` or `f`, and a two-byte end-of-line. Object 0 is always free with generation 65535, and free entries chain through their offset fields.

## Trailer, startxref, and incremental updates

The trailer carries `Size` (one more than the highest object number), `Root` (the catalog), and optionally `Info`, `ID`, `Encrypt`, and `Prev`. The trailer is read from the end of the file, where the last `startxref` gives the byte offset of the newest section. Each incremental update appends changed objects and a new section; the newest definition of an object number wins.

## Cross-reference streams and object streams

A `/Type /XRef` stream encodes each entry as three binary fields whose widths come from `W`. Field 1 selects free, direct, or compressed; compressed objects live in `/Type /ObjStm` streams with `N` and `First` and always have generation 0. A hybrid-reference trailer points at an `XRefStm` stream for objects stored inside object streams; a PDF 1.5+ reader merges `XRefStm` with the main table and lets the main table win if an object number appears in both, whereas a legacy reader ignores `XRefStm`.

## Stream length and recovery

`/Length` may be direct or indirect. When the declared length disagrees with the position of `endstream`, qpdf 11.9 and Poppler 24.02 recover by scanning to the keyword (qpdf exit 3 with a recovered length). When the cross-reference data is unusable, a rebuild scan for `N G obj` headers and trailers, with later definitions winning, recovers most files. Rebuild rules differ between implementations (`alloy-pdf-bad-xref` is a dangling Metadata ref, not a broken xref table) and still need a two-viewer stale-`startxref` comparison.

## Text strings and version deltas

PDF 1.7 text strings are PDFDocEncoding or UTF-16BE with a byte-order mark (`0xFE 0xFF`). PDF 2.0 adds UTF-8 with its three-byte BOM (`0xEF 0xBB 0xBF`), so a 2.0-aware reader sniffs the BOM before decoding. PDF 2.0 files carry header `%PDF-2.0` (overridden only by a higher catalog `/Version`), and the trailer `/ID` is strongly recommended for all files and required when encrypted or when using file identifiers.

## Viewer checklist

- Locate the last `startxref` and validate that it points at an `xref` keyword or an indirect stream object.
- Read entries at fixed 20-byte offsets, and treat the first definition found for each object number as authoritative.
- Walk `Prev` chains and merge `XRefStm` data for hybrid files.
- If the chain fails, rebuild from object headers and the last trailer that carries `Root`.
- Honour `/Length` but verify it against `endstream` before trusting it.
