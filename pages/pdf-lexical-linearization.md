---
id: "pdf/lexical-linearization"
title: "PDF lexical rules, core object syntax, linearization, and Type 4 functions"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["whitespace","delimiter","literal-string","hex-string","name","dict","obj","Linearized","H","L","O","E","N","T","FunctionType 4"]
facts: ["pdf.lex.charClasses","pdf.lex.comments","pdf.lex.literalStrings","pdf.lex.hexStrings","pdf.lex.nameEscaping","pdf.lex.numbersAndBooleans","pdf.lex.dictNullAndDuplicates","pdf.lex.indirectObjects","pdf.lex.implementationLimits","pdf.linear.dictKeys","pdf.linear.hintStreams","pdf.func.postscriptCalculator","pdf.lex.whitespaceAndEolMarkers"]
tests: ["corpus/pdf/d11-lexical-linearization.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF lexical rules, core object syntax, linearization, and Type 4 functions

**What a viewer does with it:** tokenize PDF bytes using exact whitespace and delimiter classes, decode escaped literal/hex strings and `#XX` names consistently, detect whether a `/Linearized` header still matches the file length before attempting progressive fetch, and evaluate bounded Type 4 PostScript calculator functions for tint transforms and shadings.

## Lexical character classes, comments, and EOL rules

Six bytes act as whitespace (`0x00`, `0x09`, `0x0A`, `0x0C`, `0x0D`, `0x20`) and ten characters act as delimiters (`( ) < > [ ] { } / %`). Outside strings and streams, `%` starts a comment running to the next CR, LF, or CRLF and acts as a single whitespace separator. End-of-line markers may be CR, LF, or CRLF, except that the `stream` keyword must be followed by CRLF or LF (never a lone CR) so the first payload byte is unambiguous.

## Strings, names, numbers, dictionaries, and indirect objects

- **Literal strings `(...)`**: balanced unescaped parentheses are allowed; standard backslash escapes, 1–3 digit octal escapes (`\ddd` mod 256), and backslash line continuations are decoded; unescaped CR or CRLF normalizes to LF.
- **Hex strings `<...>`**: whitespace inside `<...>` is ignored, and an odd trailing hex digit is right-padded with `0`.
- **Names `/...`**: `#XX` decodes two hex digits to a non-zero UTF-8 byte (`#00` is invalid); lookups must compare unescaped bytes.
- **Numbers & booleans**: `true`, `false`, `null`, signed integers, and decimal reals (no scientific notation in strict syntax).
- **Dictionaries & indirect objects**: an entry whose value is `null` (or an indirect reference to a missing object) is equivalent to an omitted key; duplicate dictionary keys are invalid; stream objects must always be indirect (`N G obj ... endobj` with `N >= 1`).
- **Limits**: ISO 32000-1 Annex C recorded legacy 32-bit caps (e.g. 127-byte names, 28 `q`/`Q` levels, 3–14,400 pt page bounds); ISO 32000-2 removes fixed architectural caps in favor of resource-driven limits.

## Linearized PDF and hint streams

A linearized file places a `/Linearized 1.0` dictionary as the first indirect object within the first 1,024 bytes (never inside an object stream) carrying `/L` (total byte length), `/H` (hint stream offset/length), `/O` (first page object), `/E` (end of first page), `/N` (page count), `/T` (main xref offset), and optional `/P` (first page index, default 0). If `/L` does not match the actual file size (for example after an incremental update), the viewer must ignore linearization hints and read from the tail `startxref`.

## Type 4 PostScript calculator functions

A `FunctionType 4` stream holds a single `{ ... }` procedure restricted to arithmetic, relational/bitwise, conditional (`if`/`ifelse`), and stack operators (no loops or dictionaries, guaranteeing termination). Inputs are clamped to `/Domain` before execution and outputs are clamped to `/Range` afterward.

## Viewer checklist

- Treat `0x00` and `0x0C` as whitespace and split tokens at all 10 delimiter characters.
- Right-pad odd-length hex strings with `0`, normalize bare CR/CRLF inside literal strings to LF, and unescape `#XX` in names before dictionary lookup.
- Verify `/L` against actual file byte length before trusting `/Linearized` hint tables.
- Clamp Type 4 calculator inputs to `/Domain` and outputs to `/Range`, rejecting any operator outside the allowed subset.
