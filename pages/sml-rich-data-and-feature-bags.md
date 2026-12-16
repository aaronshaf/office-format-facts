---
id: "sml/rich-data-and-feature-bags"
title: "Rich Data, supporting bags, Feature Property Bags, and Python in Excel (MS-XLSX §2.1.10–§2.1.16, §2.1.20–§2.1.23, §2.3.6, §2.3.9–§2.3.10)"
format: "ooxml"
facts: ["sml.richData.partGraph","sml.richData.rvDataModel","sml.richData.arrayAndEntityTypes","sml.richData.errorTypes","sml.richData.formattedNumberHyperlink","sml.richData.imageTypes","sml.richData.linkedEntityAttribution","sml.richData.supportingPropertyBags","sml.richData.specialKeysAndFlags","sml.richData.richStyles","sml.richData.webImageAndRels","sml.richData.featurePropertyBagPart","sml.richData.xfComplementChain","sml.richData.checkboxDefault","sml.richData.pythonPart","sml.richData.pythonCallEncoding","sml.richData.valueSimpleTypes","sml.richData.filterAndAggregationTypes"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Rich Data, supporting bags, Feature Property Bags, and Python in Excel

**What a viewer does with it:** from Metadata follow the rich-value data and structure parts, decode typed key/value rows (with fallbacks, images, and supporting bags), walk Feature Property Bags for checkbox cell controls, and keep Python scripts bound to `PY` even when the runtime is missing.

This page goes past the high-level `@vm` / `XLRICHVALUE` note in the modern Excel extensions set. It records the part graph, reserved types, and later Feature Property Bag / Python machinery.

## Part graph

`sml.richData.partGraph` is the skeleton. Metadata points at `rvData`. That part points at `rvStructures`. Arrays, type info, supporting bags, styles, web-image metadata, and rich-value rels hang off the same pair when needed.

| Part | Media type | Incoming | Root |
|------|------------|----------|------|
| Rich Value Data | `application/vnd.ms-excel.rdRichValue+xml` | implicit from Metadata | `rvData` |
| Rich Value Structure | `application/vnd.ms-excel.rdRichValueStructure+xml` | implicit from data | `rvStructures` |
| Rich Value Array | `application/vnd.ms-excel.rdArray+xml` | implicit from data | `arrayData` |
| Rich Value Types | `application/vnd.ms-excel.rdRichValuetypes+xml` | optional, from structure | `rvTypesInfo` |
| Supporting Property Bag Data | `application/vnd.ms-excel.rdSupportingPropertyBag+xml` | implicit from data | `supportingPropertyBags` |
| Supporting Property Bag Structure | `application/vnd.ms-excel.rdSupportingPropertyBagStructure+xml` | implicit from bag data | `spbStructures` |
| Rich Styles | `application/vnd.ms-excel.richStyles+xml` | implicit from bag data | `richStyleSheet` |
| Web Image Supporting Rich Data | `application/vnd.ms-excel.rdrichvaluewebimage+xml` | implicit from data | `webImagesSrd` |
| Rich Value Rels | `application/vnd.ms-excel.richvaluerel+xml` | implicit from data | `richValueRels` |

Vocabulary for values and structures is `office/spreadsheetml/2017/richdata`. Bags, arrays, and styles use `…/richdata2`.

## Typed payloads

Each record is a type token (`CT_RichValueStructure/@t`), a key list, and an optional fallback (`sml.richData.rvDataModel`). Names that start with `_` may demand fixed keys. Extra keys are still legal.

- **`_array`** (`sml.richData.arrayAndEntityTypes`): required `array` (type `a`) is a 0-based slot in `arrayData`. Other keys default to visible in cards, dot notation, and autocomplete.
- **`_entity`**: open bag, no mandated keys.
- **`_error`** (`sml.richData.errorTypes`): required `errorType` integer. Optional `subType` picks help text. Codes: `4` `#NAME?`, `8` `#SPILL!` (with `colOffset`/`rwOffset`), `9` `#CONNECT!`, `10` `#BLOCKED!`, `11` `#UNKNOWN!`, `12` `#FIELD!` (plus `field`), `13` `#CALC!`, `14`/`17` `#BUSY!` (`17` also has `targetValue`), `18` service failure (token depends on the host language), `19` `#TIMEOUT!`.
- **`_formattednumber`** / **`_hyperlink`** (`sml.richData.formattedNumberHyperlink`): the number sits on the fallback; `_Format` points at a style bag. Hyperlinks need `Address`; `Text` is the caption. Extra hyperlink keys default to hidden.
- **Images** (`sml.richData.imageTypes`): `_imageurl` stores `Address`; `_localImage` stores `_rvRel:LocalImageIdentifier`; `_webimage` stores `WebImageIdentifier` into `webImagesSrd` (`sml.richData.webImageAndRels`).
- **Linked entities** (`sml.richData.linkedEntityAttribution`): `_linkedentity` holds `%cvi` into `_linkedentitycore`. `_sourceattribution` needs `Source` (string or nested hyperlink). `_stockhistorycache` is optional and may vanish on save.

## Supporting bags, reserved keys, styles

`sml.richData.supportingPropertyBags` splits keys (`spbStructures`) from values (`supportingPropertyBags`). A rich-value slot typed `spb` or `spba` is an index into that pair.

`sml.richData.specialKeysAndFlags` names the underscore keys (`_Display`, `_DisplayString`, `_Flags`, `_Format`, `_Icon`, `_Provider`, `_CRID`, and the rest), the `_rvRel` prefix, and `^Order` for display order. Flags `ShowInCardView`, `ShowInDotNotation`, `ShowInAutoComplete`, `ExcludeFromFile`, and `ExcludeFromCalcComparison` default to false when omitted unless the type says otherwise.

`sml.richData.richStyles` loads `richStyleSheet` only when bags are present. `_Format` maps keys onto `CT_RichStyle` rows. `IsHeroFlag` / `IsTitleFlag` mark the featured picture and title.

## Feature Property Bags

`sml.richData.featurePropertyBagPart` is `application/vnd.ms-excel.featurepropertybag+xml`, root `FeaturePropertyBags`. Each bag has a type token and keyed children.

`sml.richData.xfComplementChain` walks `xfComplement/@i` → `XFComplements.MappedFeaturePropertyBags` → `XFComplement.XFControls` → `XFControls.CellControl` → `Checkbox`. `DXFComplement` uses the same map for a `dxf`. The `xfComplement` / `DXFComplement` elements also force the part to exist.

`sml.richData.checkboxDefault`: `default` `0` writes FALSE, `1` writes TRUE, `2` clears the cell. Missing `default` is `0`.

## Python

`sml.richData.pythonPart` appears once any `PY` call exists. Root `python` holds environment plus scripts (`office/spreadsheetml/2023/python`).

`sml.richData.pythonCallEncoding`: first `PY` argument is a 0-based script index; second is `0` or `1`; later arguments are optional. Script text refers to them as `%Px%` (`%P2%` is the third argument). The environment carries a GUID, bootstrap code, and an optional “user edited the bootstrap” flag. If the runtime is unknown, keep the cached cell value.

## Simple types

`sml.richData.valueSimpleTypes` is the letter table: `d`/`n` real, `i` int, `b` bool, `e` error, `s` text, `r` nested rich value, `a` nested array, `spb` bag, `spba` bag array. Fallback and format-property types are the smaller subsets.

`sml.richData.filterAndAggregationTypes`: `ST_RichFilterKey` is either a bare key or `#N#key` (required when the key starts with `#`; nestable; inner key ≤ 255 chars). `ST_AggregationType` (`distinctCount`, `median`, `distinctDuplicates`, `countValuesDuplicated`, `countRepeatValues`) sits at the end of the MS-XLSX simple-type list and names extra Pivot reductions.

## Gaps

- CalcOrigin integers on `_localImage` are a producer stamp; do not rewrite them after first write.
- External error display tokens other than `#PYTHON!` are not enumerated.
- Feature Property Bag types beyond the XF/DXF/Checkbox chain are not listed here.
