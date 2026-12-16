---
id: "pdf/acroform-calc-js"
title: "PDF AcroForm JavaScript, calculation order, formatting helpers, and XFA"
format: "pdf"
elements: ["AcroForm","CO","AA","JS","JavaScript","NeedAppearances","AP","V","DV","DA","Q","FT","Ff","Parent","T","XFA"]
facts: ["pdf.acrojs.calculationOrderArray","pdf.acrojs.additionalActionsLifecycle","pdf.acrojs.eventObjectSemantics","pdf.acrojs.afSimpleCalculateOps","pdf.acrojs.afNumberAndPercentFormat","pdf.acrojs.afDateAndSpecialFormat","pdf.acrojs.afRangeCheckValidation","pdf.acrojs.documentLevelJsNameTree","pdf.acrojs.needAppearancesVsDynamicRegen","pdf.acrojs.xfaStaticVsDynamic","pdf.acrojs.xfaDeprecationInPdf20","pdf.acrojs.jsSandboxAndNetworkRestrictions","pdf.acrojs.fieldHierarchyAndDotNames","pdf.acrojs.viewerChecklist"]
tests: ["corpus/pdf/d17-forms-fdf-calc.pdf", "corpus/pdf/d09-forms-security.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF AcroForm JavaScript, calculation order, formatting helpers, and XFA

**What a viewer does with it:** load document-level scripts from `/Names /JavaScript` before evaluating field handlers, run field `/AA` lifecycles in `K -> V -> C -> F` order using the shared `event` object and `/AcroForm /CO` sequence, keep formatted strings in `/AP /N` rather than overwriting raw `/V`, confine embedded JavaScript to a strict sandbox, and distinguish static XFA fallbacks from dynamic XFA placeholder stubs.

## Calculation order, `/AA` lifecycle, and the `event` object

- **Calculation order (`/CO`)**: `/AcroForm /CO` lists indirect field references in exact evaluation order. When any field changes, dependent fields execute their `/AA /C` scripts sequentially along `/CO`; fields omitted from `/CO` do not auto-recalculate when siblings change.
- **Additional-actions (`/AA`) lifecycle**: field value edits progress through `K` (keystroke) → `V` (validate) → `C` (calculate) → `F` (format). Widgets also support pointer/focus triggers (`E`, `X`, `D`, `U`, `Fo`, `Bl`), while documents and pages fire `WC`, `WS`, `DS`, `WP`, `DP`, `O`, and `C`.
- **Shared `event` object**: handlers inspect and mutate `event.value`, gate acceptance with `event.rc` (setting `event.rc = false` in `K` or `V` rejects the edit), read `event.change` and `event.willCommit` during keystrokes, and distinguish `event.source` (originating field) from `event.target` (current field or doc).
- **Document-level scripts & hierarchy**: `/Catalog /Names /JavaScript` runs once on document open before page/field `/AA` handlers. Field trees compose dot-separated names (`parent.child.leaf`) via `/Parent` and `/T`, inherit `/FT`, `/Ff`, `/V`, `/DV`, `/DA`, and `/Q`, and allow `getField("parent")` to act on all descendant widgets.

## Built-in `AF*` calculation, validation, and formatting helpers

- **`AFSimple_Calculate(cFunction, cFields)`**: aggregates named fields with `"SUM"`, `"AVG"`, `"PRD"`, `"MIN"`, or `"MAX"`. `SUM` and `AVG` coerce blank or non-numeric entries to `0`, whereas `MIN`, `MAX`, and `PRD` skip blanks.
- **`AFNumber_Format` & `AFPercent_Format`**: `AFNumber_Format(nDec, sepStyle, negStyle, currStyle, strCurrency, bCurrencyPrepend)` and `AFPercent_Format(nDec, sepStyle)` format display text into the widget's `/AP /N` stream without mutating raw numeric `/V`.
- **`AFDate_FormatEx` & `AFSpecial_Format`**: `AFDate_FormatEx(cFormat)` expands `yyyy`/`yy`, `mmmm`/`mmm`/`mm`/`m`, `dddd`/`ddd`/`dd`/`d`, and `HH`/`hh`/`MM`/`ss`/`tt` (note lowercase `mm` = month, uppercase `MM` = minutes); `AFSpecial_Format(psf)` maps `0` = ZIP, `1` = ZIP+4, `2` = Phone, and `3` = SSN.
- **`AFRange_Validate(bGreaterThan, nGreaterThan, bLessThan, nLessThan)`**: enforces lower/upper numeric bounds on commit and sets `event.rc = false` when input falls out of range.
- **`/NeedAppearances` vs regeneration**: ISO 32000-2 deprecates `/AcroForm /NeedAppearances` and requires writers to emit `/AP` streams; whenever a `C` script updates `/V`, interactive viewers must regenerate `/AP /N` from `/DA` and `/AA /F`.

## XFA forms and JavaScript sandboxing

- **Static vs dynamic XFA**: `/AcroForm /XFA` packages XML packets (`preamble`, `config`, `template`, `datasets`, `localeSet`, `postamble`). Static XFA pairs XML with standard AcroForm pages and widgets, while dynamic XFA relies on runtime template reflow and usually ships a 1-page placeholder PDF.
- **PDF 2.0 deprecation**: ISO 32000-2 deprecates `/XFA` in favor of standard AcroForm + Tagged PDF; static viewers render AcroForm fallback widgets for static XFA or show an unsupported-dynamic-XFA notice on placeholder stubs.
- **Sandbox boundaries**: embedded PDF JavaScript must have no arbitrary filesystem access, no host DOM leakage, bounded execution time, disabled arbitrary `eval`, and user-gesture gates on `app.launchURL` and `submitForm`.

## Viewer checklist

- Load `/Catalog /Names /JavaScript` before running any page or field `/AA` scripts.
- Execute `K -> V -> C -> F` in order and walk `/AcroForm /CO` sequentially on value changes.
- Separate formatted `/AP /N` display strings from raw `/V` values so downstream `AFSimple_Calculate` math stays numeric.
- Support `AFSimple_Calculate`, `AFNumber_Format`, `AFPercent_Format`, `AFDate_FormatEx`, `AFSpecial_Format`, and `AFRange_Validate` natively inside a bounded, network-gated sandbox.
- Detect `/AcroForm /XFA` and warn users clearly when a PDF contains only a dynamic XFA placeholder page.
