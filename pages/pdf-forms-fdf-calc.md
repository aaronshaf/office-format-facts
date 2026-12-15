---
id: "pdf/forms-fdf-calc"
title: "PDF AcroForm field flags, widget characteristics, FDF, and PDF 2.0 form deltas"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["AcroForm","Ff","Opt","I","MaxLen","Q","RV","DS","MK","CO","SigFlags","SubmitForm","ResetForm","ImportData","FDF","XFA","NeedAppearances"]
facts: ["pdf.forms.fieldFlagsBitmask","pdf.forms.choiceOptAndIndices","pdf.forms.combAndMaxLen","pdf.forms.quaddingAndRichText","pdf.forms.mkAppearanceCharacteristics","pdf.forms.radioGroupAndOffState","pdf.forms.calculationOrder","pdf.forms.sigFlags","pdf.forms.submitFormFlags","pdf.forms.resetAndImportActions","pdf.forms.fdfStructure","pdf.forms.xfaDeprecationPdf20","pdf.forms.needAppearancesPdf20"]
tests: ["corpus/pdf/d17-forms-fdf-calc.pdf", "corpus/pdf/alloy-pdf-orphan-widget.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF AcroForm field flags, widget characteristics, FDF, and PDF 2.0 form deltas

**What a viewer does with it:** decode 1-indexed `/Ff` bitmasks to distinguish checkboxes, radio buttons, pushbuttons, comb text fields, and choice lists, render widget `/MK` and `/AP /N` states (including `/Off`), honor `/CO` calculation order and `/SigFlags`, and handle FDF, deprecated `/XFA`, and deprecated `/NeedAppearances`.

## Field flags (`/Ff`), choice options, comb layout, and rich text

- **1-indexed `/Ff` flags**: common (1 ReadOnly, 2 Required, 3 NoExport), Button (15 NoToggleToOff, 16 Radio, 17 Pushbutton, 26 RadiosInUnison), Text (13 Multiline, 14 Password, 21 FileSelect, 23 DoNotSpellCheck, 24 DoNotScroll, 25 Comb, 26 RichText), Choice (18 Combo, 19 Edit, 20 Sort, 22 MultiSelect, 27 CommitOnSelChange).
- **Choice fields**: `/Opt` entries may be plain strings or `[exportValue, displayText]` pairs; `/I` tracks sorted 0-based selected indices; `/TI` sets top visible index.
- **Comb & Rich Text**: bit 25 (`Comb`) with `/MaxLen` splits the field rect into equal-width character cells; `/Q` sets alignment (0 left, 1 center, 2 right); `/RV`/`/DS` hold XHTML rich text with plain-text fallback in `/V`.

## Widget `/MK`, radio groups, `/CO`, and `/SigFlags`

- **Widget `/MK`**: defines `/R` rotation, `/BC`/`/BG` border and fill colours, `/CA`/`/RC`/`/AC` captions, `/I`/`/RI`/`/IX` icons, and `/TP` icon/caption placement (0..6).
- **Radio groups & `/Off`**: `/Off` is the standard unselected state; parent `/V` holds the selected on-state name while each child widget's `/AS` matches its on-state or `/Off` (`RadiosInUnison` syncs matching names).
- **AcroForm `/CO` & `/SigFlags`**: `/CO` orders field recalculations; `/SigFlags` bit 1 (`SignaturesExist`) and bit 2 (`AppendOnly`) govern signature-preserving saves.

## Form actions, FDF, and PDF 2.0 deprecations

- **Actions**: `SubmitForm` `/Flags` control HTML/FDF/XFDF/PDF encoding and field filtering; `ResetForm` restores `/DV`; `ImportData` merges an FDF file.
- **FDF (`%FDF-1.2`)**: uses PDF object syntax without requiring an xref table to transport `/Fields` and `/Annots`.
- **PDF 2.0 deltas**: ISO 32000-2 deprecates both `/XFA` and `/NeedAppearances` (requiring explicit `/AP /N` streams on widgets).

## Viewer checklist

- Classify `/Btn` widgets using `/Ff` bits 16 (`Radio`) and 17 (`Pushbutton`), and honor `/Off` vs child `/AS` keys in `/AP /N`.
- Lay out `/Comb` text fields in `/MaxLen` equal-width cells when Multiline, Password, and FileSelect are clear.
- Gate `SubmitForm` and `ImportData` actions behind user confirmation.
- Detect `/AcroForm /XFA` and notify the user if the PDF contains only a placeholder cover page.
