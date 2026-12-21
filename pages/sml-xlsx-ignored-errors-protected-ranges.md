---
id: "sml/xlsx-ignored-errors-protected-ranges"
title: "SpreadsheetML ignored errors and protected ranges (MS-XLSX §2.4.10, §2.4.11, §2.6.53–§2.6.56)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["protectedRanges", "protectedRange", "ignoredErrors", "ignoredError", "sqref"]
facts: ["sml.xlsxIgnProt.chapterRole","sml.xlsxIgnProt.extPlacement","sml.xlsxIgnProt.vocabNamespace","sml.xlsxIgnProt.protectedRangesContainer","sml.xlsxIgnProt.protectedRangeLocation","sml.xlsxIgnProt.protectedRangeName","sml.xlsxIgnProt.passwordAttribute","sml.xlsxIgnProt.hashAttributes","sml.xlsxIgnProt.securityDescriptorAttribute","sml.xlsxIgnProt.editingBehavior","sml.xlsxIgnProt.localizationNote","sml.xlsxIgnProt.ignoredErrorsContainer","sml.xlsxIgnProt.ignoredErrorLocation","sml.xlsxIgnProt.ignoredErrorBaseEquivalence","sml.xlsxIgnProt.evalErrorFlag","sml.xlsxIgnProt.contentErrorFlags","sml.xlsxIgnProt.formulaErrorFlags","sml.xlsxIgnProt.flagScope","sml.xlsxIgnProt.attributeDefaultsSummary"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Ignored errors and protected ranges

**What a viewer does with it:** read two worksheet metadata lists after the cell grid is loaded. `protectedRanges` decides which locked cells accept a range credential when sheet protection is on. `ignoredErrors` decides which error indicators are hidden for which cells.

## Where the data lives

| List | Element type | Ext identifier (worksheet `extLst`) |
|------|--------------|-------------------------------------|
| Protected ranges | `CT_ProtectedRanges` | `{FC87AEE6-9EDD-4A0A-B7FB-166176984837}` |
| Ignored errors | `CT_IgnoredErrors` | `{01252117-D84E-4E92-8308-4BE1C098FCBB}` |

Both use the 2009 Excel extension namespace (`office/spreadsheetml/2009/9/main`).

## Protected ranges

The container holds one or more `protectedRange` children. Each child has:

- a required `name` label, used to identify the range to the user;
- a required location (`xm:sqref`) listing the covered cells, which may be disjoint;
- optional credential attributes: `password` (short hex value), `algorithmName`, `hashValue`, `saltValue`, `spinCount`;
- an optional `securityDescriptor` string whose content this element does not define.

Editing rule: a locked cell inside a protected range can be changed with the range password or proper credentials while sheet protection is on. The element says nothing about cells outside every range, so those follow the normal protection rules.

The `name` field carries locale-dependent meaning, so do not treat labels from different locales as interchangeable strings.

## Ignored errors

The container holds zero or more `ignoredError` children, followed by an optional extension list. Each entry has one required location (`xm:sqref`) naming the cells it covers, plus boolean flags that all default to `false`.

| Group | Flags | Effect |
|-------|-------|--------|
| Calculation | `evalError` | suppresses calculation-error indicators |
| Content | `twoDigitTextYear`, `numberStoredAsText`, `emptyCellReference`, `listDataValidation` | suppress content-level indicators |
| Formula consistency | `formula`, `formulaRange`, `unlockedFormula`, `calculatedColumn` | suppress formula-consistency indicators |

A flag applies only to the cells listed by its own entry. Cells outside every listed range keep all indicators. A bare entry with no flags set suppresses nothing.

The location list on an ignored-error entry may hold 8,192 or more references, which is the one relaxation relative to the base-standard ignored-error type. Index these lists rather than scanning them per cell.
