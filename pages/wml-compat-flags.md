---
id: "wml/compat-flags"
title: "Word compatibility flags (w:compat and w:compatSetting)"
format: "docx"
elements: ["w:settings","w:compat","w:compatSetting","w:useSingleBorderforContiguousCells","w:suppressTopSpacing","w:doNotExpandShiftReturn","w:adjustLineHeightInTable","w:footnoteLayoutLikeWW8"]
facts: ["wml.compat.compatBlock","wml.compat.compatSettingRow","wml.compat.compatibilityModeValues","wml.compat.compatibilityModeDefault","wml.compat.overrideTableStyleFontSizeAndJustification","wml.compat.openTypeMirrorAndHeaderFlags","wml.compat.namedSettingsUri","wml.compat.useWord2013TrackBottomHyphenation","wml.compat.singleBorderAndTopSpacing","wml.compat.shiftReturnTableLineHeight","wml.compat.tableAutofitAndSpacingRaises","wml.compat.htmlParagraphAutoSpacing","wml.compat.useWord2002TableStyleRules","wml.compat.ww8FootnoteAndShapeLayout","wml.compat.viewerChecklist"]
tests: ["corpus/docx/t26-doc-defaults-meta.docx"]
written_from: "facts only (no spec text in writer context)"
---

# Word compatibility flags

**What a viewer does with it:** read `/word/settings.xml` `w:compat` before table border sharing, paragraph spacing at page tops, hyphenation placement, and legacy WW8 footnote or shape layout.

## `w:compat` container and `w:compatSetting` rows

`w:compat` bundles legacy boolean children with named `w:compatSetting` rows. Each setting carries `@w:name`, `@w:uri` (office word URI on schemas.microsoft.com/office/word), and `@w:val` interpreted per name. Duplicate name+uri rows should be treated last-wins in Word.

`w:compatSetting[@w:name="compatibilityMode"]` maps `@w:val` `11` (Word 2003), `12` (Word 2007), `14` (Word 2010), and `15` (Word 2013 and newer). When the row is omitted, mode **12** applies—not mode 15.

Named settings called out for viewers include `overrideTableStyleFontSizeAndJustification`, `enableOpenTypeFeatures`, `doNotFlipMirrorIndents`, `differentiateMultirowTableHeaders`, and `useWord2013TrackBottomHyphenation` (bottom-edge hyphen placement).

## Legacy boolean toggles

| Element | Effect |
| --- | --- |
| `w:useSingleBorderforContiguousCells` | Single shared border between adjacent cells |
| `w:suppressTopSpacing` / `w:suppressTopSpacingWP` | Trim top-of-page line spacing (WP variant) |
| `w:doNotExpandShiftReturn` | Soft breaks skip expanded auto line height |
| `w:adjustLineHeightInTable` | Cell-specific line metrics |
| `w:splitPgBreakAndParaMark` | Detach page break from paragraph mark metrics |
| `w:autofitToFirstFixedWidthCell` | Autofit anchored on first fixed column |
| `w:noSpaceRaiseLower` | Suppress mixed-script raise/lower tweaks |
| `w:suppressSpBfAfterPgBrk` | Zero `w:spacing/@w:before` after soft page breaks |
| `w:doNotUseHTMLParagraphAutoSpacing` | Disable HTML import margin collapsing |
| `w:useWord2002TableStyleRules` | Older table style band precedence |
| `w:footnoteLayoutLikeWW8` / `w:shapeLayoutLikeWW8` | WW8 footnote and shape collision boxes |

## Viewer checklist

- Read `w:compat` before spacing collapse, grid lines, and hyphenation.
- Default missing `compatibilityMode` to val `12` unless targeting Word 2013+ fidelity.
- Honor `w:suppressSpBfAfterPgBrk` and `w:suppressTopSpacing` at soft page breaks.
- Paint table edges with `w:useSingleBorderforContiguousCells` when set.
- Prefer `w:compatSetting` rows over similarly named legacy booleans when both exist.