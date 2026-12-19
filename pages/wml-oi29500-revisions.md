---
id: "wml/oi29500-revisions"
title: "WordprocessingML tracked revisions: MS-OI29500 notes for Word behaviour"
format: "Office Open XML WordprocessingML"
elements: ["w:cellDel","w:customXmlDelRangeStart","w:customXmlInsRangeStart","w:customXmlMoveFromRangeStart","w:customXmlMoveToRangeStart","w:del","w:ins","w:moveFrom","w:moveFromRangeStart","w:moveTo","w:moveToRangeEnd","w:sectPrChange","w:trPrChange"]
facts: ["wml.oi29500Revisions.cellDelIdNotNegativeOne","wml.oi29500Revisions.customXmlDelRangeAppliesToSdt","wml.oi29500Revisions.customXmlDelRangeNoOverlap","wml.oi29500Revisions.customXmlInsRangeSdtAndStartSemantics","wml.oi29500Revisions.customXmlInsRangeNoOverlap","wml.oi29500Revisions.customXmlMoveFromSdtAndMathUnsupported","wml.oi29500Revisions.customXmlMoveToSdtAndContainer","wml.oi29500Revisions.customXmlMoveNoOverlap","wml.oi29500Revisions.delMathPrChildNotPrevious","wml.oi29500Revisions.insMathPrChildNotPrevious","wml.oi29500Revisions.delRunNoNesting","wml.oi29500Revisions.insRunNoNesting","wml.oi29500Revisions.insAuthorRequired","wml.oi29500Revisions.insParagraphMarkMeaningReversed","wml.oi29500Revisions.moveFromParagraphIgnored","wml.oi29500Revisions.moveFromRunNoNesting","wml.oi29500Revisions.moveMathTrackedAsInsDel","wml.oi29500Revisions.moveFromRangeStartCountLimit","wml.oi29500Revisions.moveToNoNesting","wml.oi29500Revisions.moveToParagraphIgnored","wml.oi29500Revisions.moveToRangeEndFirstWins","wml.oi29500Revisions.sectPrChangePreviousIsRelative","wml.oi29500Revisions.trPrChangeNotInTableStyles"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# WordprocessingML tracked revisions

**What a viewer does with it:** show insertions, deletions, moves, and property revisions the way Word displays them, and reject or flatten the nesting and overlap patterns Word does not support.

## Cell and custom XML ranges

`cellDel` ids of -1 are rejected by Word. Custom XML and structured document tag ranges use the same markers: the deletion, insertion, and move-source and move-destination pairs apply to both custom XML elements and content controls.

Custom XML deletion, insertion, and move ranges may not overlap other ranges of the same kind. For insertion, Word reads only the start marker's semantics and ignores the combined rules the standard places on it.

A move destination marker nested inside a move source container is ignored. Word always writes move destination markers inside a move destination container.

A move range that begins inside, ends inside, or contains an `oMathPara` gives unpredictable results in Word.

## Deleted and inserted content

Nested deletions and nested insertions are not supported; Word does not build nested revision state. Word requires `author` on `ins`, following the schema rather than the prose default.

For a deleted or inserted math control character, the run properties child is the current `rPr`, not the previous-properties form. The `rPr` on an inserted math control character is optional in Word.

An inserted paragraph mark marks a split: the text before it was moved into a new paragraph. It does not mark a deleted mark that merges with the next paragraph.

## Moves

The paragraph-level `moveFrom` and `moveTo` elements are ignored by Word. Move source content may not nest inside another move source, and a move destination may not sit inside another move destination.

Tracked moves inside math objects and functions are shown as insertion and deletion pairs rather than as moves.

Word accepts at most 32751 move ranges when `uiCompat97to2003` is set and 2147483647 otherwise. When several move destination ends share an id, the first one in document order sets the container end.

## Property revisions

Previous section properties in `sectPrChange` are applied relative to the current section properties, not read as a complete standalone set.

Table style definitions may not contain row property revisions; Word does not accept `trPrChange` there.

## Viewer checklist

- Reject `cellDel` id -1; keep custom XML and content control ranges of each kind non-overlapping.
- Read the start marker alone for custom XML insertion; ignore move destination markers inside move sources.
- Flatten or reject nested `del`, `ins`, `moveFrom`, and `moveTo`; require `author` on `ins`.
- Treat paragraph-level move markers as no-ops; render moves inside math as insert and delete pairs.
- Pick the first `moveToRangeEnd` by id; apply `sectPrChange` on top of current section properties.
- Ignore row property revisions in table styles; read `rPr` under math control characters as current.
