---
id: "pml/oi29500-presentation"
title: "PresentationML presentation and view properties: MS-OI29500 notes (Part 1 §19.2)"
format: "Office Open XML PresentationML (presentation part and view properties)"
elements: ["presentation","custShow","custShowLst","sldRg","embeddedFontLst","embeddedFont","font","ext","kinsoku","modifyVerifier","notesSz","sldSz","photoAlbum","present","smartTags","guide","normalViewPr","origin","restoredLeft","restoredTop","scale"]
facts: ["pml.oi29500Presentation.custShowIdLinkage","pml.oi29500Presentation.embeddedFontTypefaceUniqueAndUsed","pml.oi29500Presentation.extUriRequired","pml.oi29500Presentation.kinsokuLangValues","pml.oi29500Presentation.modifyVerifierAlgIdExt","pml.oi29500Presentation.modifyVerifierHashProcedure","pml.oi29500Presentation.modifyVerifierCryptAlgSid","pml.oi29500Presentation.modifyVerifierAttributeForm","pml.oi29500Presentation.slideSizeCoordinates","pml.oi29500Presentation.sldSzTypeAttribute","pml.oi29500Presentation.photoAlbumState","pml.oi29500Presentation.presenterModeSingleMonitor","pml.oi29500Presentation.presentationAttributeRanges","pml.oi29500Presentation.presentationUiFlagsAndIgnored","pml.oi29500Presentation.sldRgRangeRules","pml.oi29500Presentation.smartTagsStorePart","pml.oi29500Presentation.guidePositionOrigin","pml.oi29500Presentation.normalViewBarStateSwap","pml.oi29500Presentation.normalViewRestoredChildrenIgnored","pml.oi29500Presentation.viewOriginCrossReference","pml.oi29500Presentation.restoredSizeMeaning","pml.oi29500Presentation.scaleRatioAndIntegerBounds"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# PresentationML presentation and view properties

**What a viewer does with it:** open the presentation part and the view-properties part the way Office does. Resolve custom show and embedded font references, check the modify-password verifier with Office's hashing chain, size the slide and notes surfaces, and restore the editor's view geometry, including the places where Office swaps the meaning of a base-standard attribute.

## Custom shows and embedded fonts

Custom show ids must be unique across the presentation, and each one must resolve to an entry in the custom show list. Office writes them as consecutive integers. Embedded font entries must each name a distinct typeface, and every listed font is expected to be used somewhere in the deck, so an unused entry is stale rather than required. The font name inside an embedded entry follows the same rules as a latin typeface reference.

The ext element's uri attribute is optional in the base schema but Office treats it as required. Kinsoku line-breaking settings take one of five Office language tags, compared case-insensitively: Japanese, Korean, simplified Chinese (including the Yi tag), and traditional Chinese.

## Modify-password verifier

The algIdExt attribute is only meaningful for a hash implemented by a CryptoAPI provider, and when it appears the provider type must also be named. The hashing chain is: an initial digest of the password and salt, then spinCount rounds, each hashing the previous digest with a little-endian counter that starts at zero. The initial digest does not count toward spinCount. The salt is Base64 text, normally 16 bytes, and the decoded bytes are what feed the hash. cryptAlgorithmSid accepts only 1, 2, 3, 4, 12, 13, and 14.

Office writes the attribute-named variant (algorithmName, hashValue, saltValue, spinCount) only when the per-user UseIsoPasswordVerifier registry flag is 1. Reserved algorithm names include MD2, MD4, MD5, RIPEMD-128, RIPEMD-160, SHA-1, SHA-256, SHA-384, SHA-512, and WHIRLPOOL. MD2, MD4, MD5, and RIPEMD-128 are flagged as legacy for new hash storage.

## Slide and notes sizes

On notesSz and sldSz, cx is the width and cy is the height of the extents rectangle in EMUs. Both use the slide-size coordinate type. When sldSz is missing, the surface defaults to 9144000 by 6858000 EMUs. The type label on sldSz only matters when the dimensions match more than one named size.

## Photo albums, presenter mode, and presentation flags

Album pictures are those whose nvPr isPhoto flag is true. The album's bw, frame, layout, and showCaptions values remember the last dialog state rather than describing how each slide renders. Presenter mode keeps the show on one display; notes and controls are not split onto a second monitor.

firstSlideNum must fall between 0 and 9999 inclusive. serverZoom must be a positive percentage. showSpecialPlsOnTitleSld restores the last user choice about header and footer placeholders on title slides. strictFirstAndLastChars is ignored for ja-jp kinsoku. The conformance attribute is ignored altogether. sldRg uses the same slide range rules as pRg.

## Smart tags and view properties

The smartTags id points to a legacy binary smart-tag store part that has no record header; parse it as a bare container. Guide positions are measured from the top-left corner of the slide.

In normal view, Office swaps the base standard's meanings for two bar-state attributes: vertBarState controls the side content region, while horzBarState controls the slide region. While either bar is minimized or maximized, the matching restored offset (restoredTop for horzBarState, restoredLeft for vertBarState) is ignored. restoredLeft/@sz gives the slide region's width, restoredTop/@sz its height, and restoredTop/@autoAdjust sizes the slide region rather than the side panel. The origin element follows the same child-offset arithmetic as chOff. Scale ratios of sx to sy must fall between 0.03 and 5 inclusive, and the n and d attributes use the 32-bit int range.

## Viewer checklist

- Deduplicate custom show and embedded font entries; resolve custom show ids against custShowLst.
- Write and read ext uri attributes; normalise kinsoku lang values case-insensitively.
- Verify modify passwords with the decoded salt, a zero-started counter, and spinCount rounds after the initial digest.
- Read cx as width and cy as height for notesSz and sldSz; default sldSz to 9144000 by 6858000.
- Clamp firstSlideNum to 0–9999 and require a positive serverZoom.
- Apply the Office bar-state swap in normalViewPr, and ignore restoredTop or restoredLeft while the matching bar is minimized or maximized.
- Enforce scale ratios between 0.03 and 5.
