---
id: "odf/openformula-bytetext-external-numconv"
title: "OpenFormula byte-position text, external access, and number conversions (ODF 1.4 §6.7, §6.11, §6.19)"
format: "ods"
elements: ["FINDB","LEFTB","LENB","MIDB","REPLACEB","RIGHTB","SEARCHB","DDE","HYPERLINK","ARABIC","BASE","BIN2DEC","BIN2HEX","BIN2OCT","DEC2BIN","DEC2HEX","DEC2OCT","DECIMAL","HEX2BIN","HEX2DEC","HEX2OCT","OCT2BIN","OCT2DEC","OCT2HEX","ROMAN"]
facts: ["odf.openformula.bytetext.encodingDependency","odf.openformula.bytetext.extractAndMeasure","odf.openformula.bytetext.searchAndReplace","odf.openformula.external.dde","odf.openformula.external.hyperlink","odf.openformula.numconv.familyOverview","odf.openformula.numconv.arabic","odf.openformula.numconv.roman","odf.openformula.numconv.base","odf.openformula.numconv.decimal","odf.openformula.numconv.fixedWidthInputCoercion","odf.openformula.numconv.fixedWidthSignedLimits","odf.openformula.numconv.fixedWidthDigitsParam","odf.openformula.numconv.binConverters","odf.openformula.numconv.octHexConverters"]
tests: []
written_from: "facts/odf-openformula-bytetext-external-numconv.json, paraphrased"
---

# OpenFormula byte-position text, external access, and number conversions

**What a viewer does with it:** handle encoding-dependent byte-position text functions (§6.7), gate and display external `DDE` and `HYPERLINK` calls (§6.11), and implement Roman, general-radix, and two's-complement fixed-width number conversions (§6.19).

## Byte-position text functions (§6.7)

`odf.openformula.bytetext.encodingDependency`: the seven Large-group byte-position functions (`FINDB`, `LEFTB`, `LENB`, `MIDB`, `REPLACEB`, `RIGHTB`, `SEARCHB`) use `ByteLength` and `BytePosition` (`Integer` subtypes whose byte units depend on host encoding, reducing portability).

`odf.openformula.bytetext.extractAndMeasure`: `LEFTB(T [; Length])` and `RIGHTB(T [; Length])` return `Text`; `MIDB(T; Start; Length)` requires `Length >= 0` and returns `Text`; `LENB(T)` returns `ByteLength`.

`odf.openformula.bytetext.searchAndReplace`: `FINDB(Search; T [; Start])` and `SEARCHB(Search; T [; Start])` return `BytePosition`; `REPLACEB(T; Start; Len; New)` takes four required arguments and returns `Text`.

## External access functions (§6.11)

`odf.openformula.external.dde`: Large-group `DDE(Server; Topic; Item [; Mode = 0])` returns `Number|Text`. Mode `0`/omitted parses via `VALUE` in the default table cell style's locale, Mode `1` uses `en_US`, and Mode `2` keeps raw `Text`. Evaluation runs on load when security policy allows and results may be cached.

`odf.openformula.external.hyperlink`: Large-group `HYPERLINK(IRI [; FunctionResult])` returns `FunctionResult` when given or `IRI` when omitted, may create a host hyperlink, and is commonly volatile.

## Number representation conversions (§6.19)

`odf.openformula.numconv.familyOverview`: covers 16 functions—`ROMAN` (Medium group) and 15 Large-group functions (`ARABIC`, `BASE`, `DECIMAL`, plus 12 `xxx2yyy` converters). `ARABIC`, `DECIMAL`, and `*2DEC` return `Number`; the others return `Text`.

`odf.openformula.numconv.arabic`: `ARABIC(Text X)` parses Roman numerals (`M`, `D`, `C`, `L`, `X`, `V`, `I`, case-insensitive) with subtractive left-hand placement, returns `0` for empty text, and inverts `ROMAN`.

`odf.openformula.numconv.roman`: `ROMAN(Integer N [; Integer Format = 0])` requires `0 <= N < 4000` and `Format` in `0..4` (legacy hosts may accept `TRUE`/`FALSE` as `0`/`4`); `N = 0` yields `""` by standard rule (or `"0"` in extensions).

`odf.openformula.numconv.base`: `BASE(Integer X; Integer Radix [; Integer MinimumLength])` formats `X >= 0` in base `2..36` (`0`–`9`, `A`–`Z`) and left-pads with `"0"` only when shorter than `MinimumLength`.

`odf.openformula.numconv.decimal`: `DECIMAL(Text X; Integer Radix)` parses base `2..36` case-insensitively after trimming leading spaces/tabs, stripping base-16 `0x`/`x` prefixes and `h` suffixes or base-2 `b` suffixes.

`odf.openformula.numconv.fixedWidthInputCoercion`: the 12 `xxx2yyy` functions accept `TextOrNumber X` (numeric `X` must satisfy `INT(X) = X` and its base-10 digits are reinterpreted in the source radix; `Logical` is implementation-defined; binary empty-string input is Error or `0`).

`odf.openformula.numconv.fixedWidthSignedLimits`: two's-complement widths are 10-bit binary (`[-512, 511]`), 30-bit octal (`[-2^29, 2^29 - 1]`), and 40-bit hex (`[-2^39, 2^39 - 1]`).

`odf.openformula.numconv.fixedWidthDigitsParam`: optional `Digits` on the nine `*2BIN`/`*2OCT`/`*2HEX` functions is ignored for negative inputs, zero-pads shorter non-negative outputs, and is implementation-defined if too small.

`odf.openformula.numconv.binConverters`: `BIN2DEC`, `BIN2OCT`, `BIN2HEX`, `DEC2BIN`, `OCT2BIN`, and `HEX2BIN` reject digits `2`–`9` on binary inputs and enforce `[-512, 511]` when targeting binary.

`odf.openformula.numconv.octHexConverters`: `DEC2OCT`, `DEC2HEX`, `OCT2DEC`, `OCT2HEX`, `HEX2DEC`, and `HEX2OCT` accept case-insensitive hex inputs and should output uppercase `A`–`F` hex digits.
