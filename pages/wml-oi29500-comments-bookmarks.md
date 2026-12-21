---
id: "wml/oi29500-comments-bookmarks"
title: "WordprocessingML comments, glossary entries, bookmarks, and range permissions: MS-OI29500 notes for Word behaviour"
format: "Office Open XML WordprocessingML"
elements: ["w:bookmarkStart","w:comment","w:commentRangeEnd","w:commentRangeStart","w:commentReference","w:docPartPr","w:docParts","w:permStart"]
facts: ["wml.oi29500CommentsBookmarks.docPartPrLastChildWins","wml.oi29500CommentsBookmarks.docPartsEmptyAllowed","wml.oi29500CommentsBookmarks.commentInitialsMaxLength","wml.oi29500CommentsBookmarks.commentAuthorMaxLength","wml.oi29500CommentsBookmarks.commentNoRevisionChildren","wml.oi29500CommentsBookmarks.commentDateUtcSignifierIgnored","wml.oi29500CommentsBookmarks.commentRangeEndAloneIsAnchor","wml.oi29500CommentsBookmarks.commentRangeIgnoredInAnnotations","wml.oi29500CommentsBookmarks.commentRangeStartCountLimit","wml.oi29500CommentsBookmarks.commentRangeStartOrphanIsAnchor","wml.oi29500CommentsBookmarks.commentReferenceIgnoredInAnnotations","wml.oi29500CommentsBookmarks.bookmarkMathObjectSpan","wml.oi29500CommentsBookmarks.bookmarkCountLimit","wml.oi29500CommentsBookmarks.bookmarkNameMaxLength","wml.oi29500CommentsBookmarks.bookmarkDuplicateNameLastWins","wml.oi29500CommentsBookmarks.bookmarkColumnRangeClamp","wml.oi29500CommentsBookmarks.permIdInt32","wml.oi29500CommentsBookmarks.permRangeCountLimit","wml.oi29500CommentsBookmarks.permColumnsUnpredictable","wml.oi29500CommentsBookmarks.permEdGrpIgnoredWhenEd"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# WordprocessingML comments, glossary entries, bookmarks, and range permissions

**What a viewer does with it:** attach comments to anchored ranges, load glossary entry properties, index bookmarks and range permissions, and apply the same limits and tie-breaks Word uses when a file is out of spec.

## Glossary document entries

When `docPartPr` repeats a child element, Word keeps only the last occurrence. A `docParts` list may be empty; Word writes such lists with no `docPart` entries, so an empty list is not a sign of a broken glossary.

## Comment content

`initials` is limited to nine characters and `author` to 255 characters in Word, even though the standard sets no length. The `date` value carries a UTC marker that Word ignores on load; the stored wall-clock time is read as the local time.

Revision markup (insertions, deletions, moves, property changes, and the cell and custom XML range markers) should not appear inside comment content. Word does not support revisions there.

## Comment anchor ranges

A `commentRangeEnd` without a matching start, or a `commentRangeStart` without a matching end, does not define a span. The position of the `commentReference` becomes the single anchor point.

Word accepts at most 32767 comment ranges per document, though the standard allows an unbounded count. Range start and end markers, and `commentReference` marks, are ignored when they sit inside headers, footers, text boxes, footnotes, or endnotes.

## Bookmarks

A bookmark may not begin inside a math object and end outside it, or the reverse. The bookmark count ceiling is 16380 when `uiCompat97to2003` is present and 2147483647 otherwise.

Bookmark names are capped at 40 characters. When several bookmarks share a name, Word keeps the last one and drops the rest, which is the opposite of the standard's first-wins rule.

Table-column bookmarks clamp rather than fail. If `colFirst` is greater than `colLast`, Word treats `colFirst` as `colLast`. A `colLast` past the last column makes the bookmark run from `colFirst` beyond the row end; when both indices are past the last column, the bookmark sits beyond the row end.

## Range permissions

`permStart` and `permEnd` ids must be 32-bit integers in Word, although the standard allows any string. The range permission count ceiling is 32752 with `uiCompat97to2003` and 2147483647 otherwise.

Column indices past the table width are not ignored as the standard says. Word's behaviour there is unpredictable, so do not rely on it. When both `ed` and `edGrp` are present, Word uses `ed` and drops `edGrp`.

## Viewer checklist

- Keep the last repeated child in `docPartPr`; accept empty `docParts`.
- Truncate or flag comment `initials` over nine characters and `author` over 255; ignore the UTC marker on comment dates.
- Anchor orphan comment ranges at the `commentReference`; skip all comment markers inside notes, text boxes, headers, and footers.
- Enforce the 32767 comment-range and bookmark and range-permission count ceilings, selected by `uiCompat97to2003`.
- Cap bookmark names at 40 characters; keep the last duplicate name; clamp table-column spans as Word does.
- Treat non-integer `permStart` and `permEnd` ids as unusable; prefer `ed` over `edGrp`.
