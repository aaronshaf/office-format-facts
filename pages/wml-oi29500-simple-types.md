---
id: "wml/oi29500-simple-types"
title: "WordprocessingML simple types: MS-OI29500 notes for Word behaviour"
format: "Office Open XML WordprocessingML"
elements: ["ST_Border","ST_BrClear","ST_CaptionPos","ST_CharacterSpacing","ST_DecimalNumber","ST_DisplacedByCustomXml","ST_DocGrid","ST_DocPartBehavior","ST_Em","ST_FFHelpTextVal","ST_FFName","ST_FFStatusTextVal","ST_FrameLayout","ST_FtnPos","ST_HdrFtr","ST_Hint","ST_HpsMeasure","ST_Jc","ST_MailMergeDataType","ST_Merge","ST_NumberFormat","ST_PageBorderDisplay","ST_PointMeasure","ST_ProofErr","ST_RubyAlign","ST_Shd","ST_SignedHpsMeasure","ST_SignedTwipsMeasure","ST_TabJc","ST_TblStyleOverrideType","ST_TextDirection","ST_TextEffect","ST_TextScale","ST_VerticalJc","ST_View","ST_Wrap"]
facts: ["wml.oi29500SimpleTypes.borderThinThickAndInsetOutset","wml.oi29500SimpleTypes.borderCustomCorrupts","wml.oi29500SimpleTypes.brClearWebVsPrint","wml.oi29500SimpleTypes.captionPosAboveBelowOnly","wml.oi29500SimpleTypes.characterSpacingFullWidthPunct","wml.oi29500SimpleTypes.decimalNumberAsInt","wml.oi29500SimpleTypes.displacedByCustomXmlMayDropParent","wml.oi29500SimpleTypes.docGridSnapToChars","wml.oi29500SimpleTypes.docPartBehaviorPg","wml.oi29500SimpleTypes.emMarkLanguageAndGlyphs","wml.oi29500SimpleTypes.ffHelpTextValMaxLength","wml.oi29500SimpleTypes.ffNameMaxLength","wml.oi29500SimpleTypes.ffStatusTextValMaxLength","wml.oi29500SimpleTypes.frameLayoutNoneShowsOne","wml.oi29500SimpleTypes.ftnPosDocEndAndSectEnd","wml.oi29500SimpleTypes.hdrFtrOddEvenFromSectionNumbering","wml.oi29500SimpleTypes.hintCsMissingFromElectronicSchema","wml.oi29500SimpleTypes.hpsMeasureUnsignedIntRange","wml.oi29500SimpleTypes.jcBothSkipsLowKashida","wml.oi29500SimpleTypes.mailMergeDataTypeAccepted","wml.oi29500SimpleTypes.mergeContinueWithoutRestart","wml.oi29500SimpleTypes.numberFormatRemaps","wml.oi29500SimpleTypes.numberFormatRestartAndCaps","wml.oi29500SimpleTypes.numberFormatMarksAndCodepoints","wml.oi29500SimpleTypes.pageBorderNotFirstMeansRest","wml.oi29500SimpleTypes.pointMeasureRange","wml.oi29500SimpleTypes.proofErrGramStartEnd","wml.oi29500SimpleTypes.rubyAlignSwapsInRtl","wml.oi29500SimpleTypes.shdNilIgnoredOrClear","wml.oi29500SimpleTypes.signedMeasures32Bit","wml.oi29500SimpleTypes.tabJcDecimalLeftRight","wml.oi29500SimpleTypes.tblStylePrWholeTableDropped","wml.oi29500SimpleTypes.textDirectionInTables","wml.oi29500SimpleTypes.textDirectionSectionIgnored","wml.oi29500SimpleTypes.textEffectColorsWhenBackgroundClose","wml.oi29500SimpleTypes.textScaleRange","wml.oi29500SimpleTypes.verticalJcMultiSectionDefaultsTop","wml.oi29500SimpleTypes.viewNormalIsDraft","wml.oi29500SimpleTypes.wrapNoneBlocksSideFill"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# WordprocessingML simple types

**What a viewer does with it:** apply Word's narrower ranges, remapped tokens, and layout exceptions for the WordprocessingML enumerations and measures in Part 1 §17.18, rather than the wider readings in the clause text.

## Borders, breaks, captions, and spacing

`thinThickLargeGap`, `thinThickMediumGap`, and `thinThickSmallGap` paint a thin stroke nested inside a thick one. `inset` and `outset` collapse to a single line off-table or when row `tblCellSpacing` is nil; otherwise they follow CSS level-2 inset/outset. The `custom` token makes the file damaged.

`ST_BrClear` `clear` works in web layout and is unreliable in print layout. Auto captions accept only `above` and `below`. Character-spacing compression hits full-width punctuation, not ordinary spaces.

## Numeric measures and form-field strings

`ST_DecimalNumber` is an XML Schema int. Half-point measures are unsignedInt in 2..3277. Point measures sit in 0..31. Text scale is 1..600. Signed half-point and signed twip values are 32-bit ints.

Form-field help text is at most 255 characters, names 20, and status text 138.

## Grid, building blocks, emphasis, and notes

`snapToChars` is not an alias of `linesAndChars`. Each line is cut into character-pitch cells: East Asian glyphs take one centered cell; ascii/hAnsi runs center across as many cells as they need; complex-script runs start-align across as many cells as they need. Extra `docGrid` line pitch still applies.

Building-block `pg` wraps the entry with a leading and a trailing page break; the preceding paragraph need not be empty. Emphasis marks follow the run's East Asian language, with Korean/Traditional Chinese glyph and placement exceptions. Footnote `docEnd` is unused; `sectEnd` paints like beneath-text on the reference page.

## Headers, hints, alignment, merge, and mail merge

Odd/even headers follow the section's page-number settings. Accept `ST_Hint` `cs` even if a strict schema file omits it. Justification `both` does not turn on low kashida. Mail-merge source types are `textFile`, `database`, `spreadsheet`, `query`, `odbc`, and `native`; anything else is `textFile`. Vertical `continue` is still read when no earlier cell has `restart`. `displacedByCustomXml` on comments, headers, or footers may drop the parent.

`frameLayout` `none` shows one frame. `notFirstPage` paints every page except the first.

## Numbering formats

Hindi consonant/vowel labels are swapped. `bahtText` and `dollarText` paint as decimal. Circled ideographs get parentheses, and the Chinese circled-decimal style uses ten circled digits then decimal. Several alphabetic styles wrap instead of stretching, and long-form counting styles go blank past Word's per-format ceilings (with a global cap of 217483647). Extra joiners, dashes-with-spaces, and substitute codepoints apply to the Arabic, Hebrew, Chinese, Japanese, and Korean legal styles.

## Shading, tabs, ruby, proofing, and table styles

`gramStart` begins a grammar error and `gramEnd` ends it. Ruby `left`/`right` swap in RTL. `nil` shading is ignored on paragraphs and runs, and means no shading on tables, cells, and rows. Decimal tabs pin content to the first decimal mark, or to a pretend mark just past the trailing digit of the earliest number; `left`/`right` mean `start`/`end`; a cell with one decimal tab gets an implicit tab. `tblStylePr` with type `wholeTable` is dropped.

## Text flow, effects, view, and wrap

In tables, the direction tokens are not aliases of `lr`/`tb`/`tbV`/`lrV`/`rl`; each has its own fill and rotation. At section scope, `btLr`, `rlV`, and `lrV` are skipped. Animation colours may change when the page background is close to the system background. `normal` view is draft, not outline. Mixed vertical alignments on one page fall back to `top`. Wrap `none` is distinct from `notBeside` and does not fill leftover space beside the frame.

## Viewer checklist

- Reject `ST_Border` `custom`; paint thinThick*Gap as thin-inside-thick; collapse inset/outset off-table.
- Parse measures as 32-bit ints with Word's ranges; cap form-field strings at 255/20/138.
- Lay out `snapToChars` in character-pitch cells; wrap `pg` building blocks with breaks on both sides.
- Remap numbering formats, wrap alphabets, and blank counters past Word's ceilings.
- Treat `notFirstPage` as skip-first; `normal` as draft; wrap `none` as no side fill.
- Ignore `wholeTable` conditional table properties; mirror ruby in RTL; map decimal tabs onto the separator.
