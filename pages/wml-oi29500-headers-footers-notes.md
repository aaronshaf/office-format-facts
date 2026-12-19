---
id: "wml/oi29500-headers-footers-notes"
title: "WordprocessingML headers, footers, and notes: MS-OI29500 notes for Word behaviour"
format: "Office Open XML WordprocessingML"
elements: ["w:evenAndOddHeaders","w:footerReference","w:ftr","w:hdr","w:headerReference","w:titlePg","w:endnote","w:endnoteReference","w:footnote","w:footnoteReference","w:numFmt","w:numStart","w:pos"]
facts: ["wml.oi29500HdrFtrNotes.evenOddParityFromPageStart","wml.oi29500HdrFtrNotes.missingHeaderInheritsPriorSection","wml.oi29500HdrFtrNotes.footerRelationshipType","wml.oi29500HdrFtrNotes.missingOddFooterInheritsPrior","wml.oi29500HdrFtrNotes.headerRelationshipType","wml.oi29500HdrFtrNotes.missingOddHeaderInheritsPrior","wml.oi29500HdrFtrNotes.titlePgFirstPageVariant","wml.oi29500HdrFtrNotes.titlePgMissingFirstHeaderCascade","wml.oi29500HdrFtrNotes.endnoteContentIdRange","wml.oi29500HdrFtrNotes.specialEndnoteIdAndReferenceElements","wml.oi29500HdrFtrNotes.endnoteReferenceIdRange","wml.oi29500HdrFtrNotes.endnoteReferenceIgnoredInAnnotations","wml.oi29500HdrFtrNotes.footnoteContentUsesReferenceElements","wml.oi29500HdrFtrNotes.footnoteReferenceIgnoredInAnnotations","wml.oi29500HdrFtrNotes.endnoteNumFmtDefaultLowerRoman","wml.oi29500HdrFtrNotes.endnoteNumFmtBulletMapsToDecimal","wml.oi29500HdrFtrNotes.separateFootEndNumFmt","wml.oi29500HdrFtrNotes.footnoteNumFmtBulletMapsToDecimal","wml.oi29500HdrFtrNotes.numStartUnsignedShort","wml.oi29500HdrFtrNotes.footnotePosSectionWins"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# WordprocessingML headers, footers, and notes

**What a viewer does with it:** wire header and footer parts across sections, resolve note references, and format footnote and endnote streams like Word.

## Even, odd, and first-page headers

With `evenAndOddHeaders`, Word decides whether the opening sheet is even or odd from the section `pgNumType` page-number start, not from page count alone.

After the first section, a missing header type reuses the same type from the previous section instead of inserting a blank part.

`headerReference` and `footerReference` resolve through the relationships header and footer relationship types Word uses. When an odd-page reference is missing, Word inherits the odd-page part from the prior section, not the even-page part.

`titlePg` without a dedicated first-page reference still follows odd or even slots according to `pgNumType` when even and odd headers are enabled. In later sections, a missing first-page header with `titlePg` on cascades the previous section first-page header rather than a blank first-page part.

## Footnote and endnote identity

Endnote and footnote ids must stay between negative 2147483648 and 32767. List entries use the same window. Word pairs note bodies with `footnoteReference` and `endnoteReference` markers in body text, not `footnoteRef` or `endnoteRef`.

`endnoteReference` and `footnoteReference` inside comments or text boxes are ignored.

## Note numbering and placement

Word defaults omitted endnote `numFmt` to lower Roman numerals. Bullet `numFmt` for either footnotes or endnotes is rendered as decimal. Footnote and endnote `numFmt` settings apply independently to each stream.

`numStart` values behave as unsigned 16-bit integers (0..65535). Footnote `pos` is read per section; document-wide placement settings are ignored.

## Viewer checklist

- Resolve header and footer relationship types the way Word packages them; cascade missing odd and first-page parts from the prior section.
- Use `pgNumType` start to choose even versus odd on the first sheet when alternating headers are on.
- Match note ids to `footnoteReference` and `endnoteReference`; skip references in comments and text boxes.
- Default endnotes to lower Roman; map bullet note formats to decimal; clamp `numStart`; honour section-level footnote position.