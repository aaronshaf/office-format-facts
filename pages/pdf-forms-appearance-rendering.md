---
id: "pdf/forms-appearance-rendering"
title: "PDF AcroForm widget appearance streams (/AP, /DA, /MK, /Q), Comb fields, and XFA"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["AcroForm","NeedAppearances","AP","AS","DA","DR","Q","MK","MaxLen","Opt","RV","DS","XFA"]
facts: ["pdf.formap.needAppearancesDeprecation","pdf.formap.apNormalRolloverDownStates","pdf.formap.daInheritanceAndAutoSize","pdf.formap.quaddingAlignment","pdf.formap.mkAppearanceCharacteristics","pdf.formap.txCombMaxLenAndFlags","pdf.formap.btnRadioFlagsAndOpt","pdf.formap.choiceOptPairsAndTopIndex","pdf.formap.richTextRvAndDs","pdf.formap.drDefaultResources","pdf.formap.xfaDeprecationAndFallback","pdf.formap.widgetBBoxTransform","pdf.formap.viewerChecklist"]
tests: ["corpus/pdf/d26-forms-appearances.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF AcroForm widget appearance streams (`/AP`, `/DA`, `/MK`, `/Q`), Comb fields, and XFA

**What a viewer does with it:** render interactive form widgets accurately from `/AP /N` appearance streams (mapped via `/Matrix` and `/BBox` into `/Rect`), synthesize missing appearances from `/V`, `/DA`, `/DR`, `/Q`, and `/MK`, handle comb text boxes and multi-state buttons/choices, and detect deprecated `/XFA` forms.

## Appearance streams, `/DA`, `/Q`, and `/MK`

- **`/AP` & `/NeedAppearances`**: `/AP` holds `/N` (normal), `/R` (rollover), and `/D` (down); for multi-state widgets (checkboxes, radios), `/N` is a state dictionary indexed by `/AS`. Each appearance Form XObject maps all four `/BBox` corners through `/Matrix` (identity if omitted); the axis-aligned bounds of those corners are then fitted corner-to-corner onto the annotation `/Rect`. PDF 2.0 deprecates `/NeedAppearances` and requires writers to supply `/AP /N`.
- **`/DA`, `/DR`, `/Q`, and `/MK`**: `/DA` inherits from parent field → `/AcroForm /DA` and resolves font names (like `/Helv`, `/ZaDb`) through `/AcroForm /DR`. A `0 Tf` font size in `/DA` triggers auto-sizing to fit `/Rect`. `/Q` selects left (`0`, default), center (`1`), or right (`2`) alignment. `/MK` supplies `/R` rotation, `/BC`/`/BG` border/background colour arrays (`0`/`1`/`3`/`4` components), captions (`/CA`, `/RC`, `/AC`), and icon placement (`/TP 0..6`).

## Field-type mechanics and XFA

- **Text (`/Tx`) & Rich Text (`/RV`)**: Comb (bit 25) with `/MaxLen` (and Multiline/Password/FileSelect clear) splits the widget width into `/MaxLen` equal cells; Multiline (bit 13) enables wrapping; Password (bit 14) masks display; RichText (bit 26) carries an XHTML subset in `/RV` plus CSS2 defaults in `/DS`.
- **Buttons (`/Btn`) & Choices (`/Ch`)**: Radio flags `NoToggleToOff` (bit 15) and `RadiosInUnison` (bit 26) govern group toggling alongside `/Opt` export values. Choice `/Opt` entries may be plain strings or `[exportValue, displayText]` pairs, with `/I` selected indices and `/TI` scroll top index.
- **XFA**: `/AcroForm /XFA` XML forms are deprecated in PDF 2.0; viewers without an XFA engine fall back to static AcroForm pages or show an explicit notice.

## Viewer checklist

- Select `/AP /N` by `/AS` for multi-state widgets and map `/BBox` corners through `/Matrix` onto `/Rect` corner-to-corner.
- Synthesize appearances from `/V`, `/DA`, `/DR`, `/Q`, and `/MK` when `/AP /N` is missing or `/NeedAppearances` is true.
- Compute a positive auto-fit font size whenever `/DA` specifies `0 Tf`.
- Divide Comb `/Tx` widgets into `/MaxLen` equal-width cells and render `/Ch` `Opt[i][1]` display strings.
