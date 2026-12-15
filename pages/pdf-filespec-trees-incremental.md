---
id: "pdf/filespec-trees-incremental"
title: "PDF File Specifications, Name/Number Trees, Object Streams, and Incremental Updates"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["Filespec","UF","EF","RF","FS","Names","Nums","Limits","Kids","Prev","ID","ObjStm"]
facts: ["pdf.tree.fileSpecPlatformPrecedence","pdf.tree.fileSpecEmbeddedEfAndRf","pdf.tree.fileSpecUrlFileSystem","pdf.tree.nameTreeLexicalOrder","pdf.tree.numberTreeIntegerOrder","pdf.tree.treeCycleAndUnsortedFallback","pdf.tree.incrementalUpdateChain","pdf.tree.incrementalIdMutation","pdf.tree.xrefFreeListLinkedChain","pdf.tree.objStmConstraints","pdf.tree.catalogNamesDictionary","pdf.tree.incrementalXrefMechanismMatch","pdf.tree.viewerChecklist"]
tests: ["corpus/pdf/d01-syntax-xref.pdf","corpus/pdf/d10-tagged-structure.pdf","corpus/pdf/d15-multimedia-portfolios-profiles.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF File Specifications, Name/Number Trees, Object Streams, and Incremental Updates

**What a viewer does with it:** resolve attachment filenames and `/EF` streams across platforms, traverse Name and Number Trees safely with cycle/unsorted guards, and read or write `/Prev`-chained incremental updates without breaking encryption or signatures.

## File Specifications and Name/Number Trees

- **File Specifications (`/UF`, `/F`, `/EF`, `/RF`, `/FS /URL`)**: resolve filenames in priority order `/UF` → `/F` → `/Unix` → `/DOS` → `/Mac` and normalize backslash escapes to `/`. `/EF` holds `/Type /EmbeddedFile` streams (with MIME `/Subtype` and `/Params` size/dates/MD5), `/RF` links related files, and `/FS /URL` points to remote URLs that viewers must never auto-fetch without user consent.
- **Name & Number Trees**: Name Trees (`/Names`, `/Kids`, `/Limits`) sort strictly by unsigned raw bytes (used by catalog `/Names` for `/Dests`, `/EmbeddedFiles`, `/AP`, `/JavaScript`, etc.); Number Trees (`/Nums`, `/Kids`, `/Limits`) sort by ascending signed integers (used by `/PageLabels` and `/ParentTree`). Readers guard `/Kids` with a visited-ref set and fall back to linear scan if `/Limits` is malformed.

## Incremental updates, free lists, and `/ObjStm`

- **Incremental `/Prev` chain & `/ID`**: incremental updates append modified objects + a matching xref section/stream (`/Prev` pointing to the prior xref, `/Size = maxObjNum + 1`) without touching earlier bytes so digital signatures stay intact. Trailer `/ID[0]` stays permanent (critical for V=1..4 encryption key derivation) while `/ID[1]` updates on every save.
- **Free list & `/ObjStm`**: object `0` is always free at generation `65535` as the head of the circular free list. `/Type /ObjStm` streams only hold generation-`0` non-stream objects (never streams, `/Encrypt`, or their own `/Length`).

## Viewer checklist

- Resolve FileSpec filenames via `/UF` → `/F` → `/Unix` → `/DOS` → `/Mac` and never auto-fetch `/FS /URL`.
- Compare Name Tree keys by raw unsigned bytes, guard `/Kids` with a visited-ref set, and fall back to linear scan on bad `/Limits`.
- Preserve `/ID[0]` verbatim on incremental saves while updating `/ID[1]` and matching the file's xref-stream vs xref-table format.
- Enforce generation `0` for `/ObjStm` members and keep object `0` free at generation `65535`.
