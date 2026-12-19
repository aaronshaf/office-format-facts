---
id: "sml/oi29500-lookup-text-functions"
title: "SpreadsheetML lookup, text, and info functions: MS-OI29500 notes for Excel behaviour (Part 1 §18.17.7)"
format: "Office Open XML SpreadsheetML (predefined worksheet functions)"
elements: ["f"]
facts: ["sml.oi29500LookupTextFunctions.addressBoundsErrors","sml.oi29500LookupTextFunctions.areasEmptyReference","sml.oi29500LookupTextFunctions.cellCategoryExtras","sml.oi29500LookupTextFunctions.cleanControlRanges","sml.oi29500LookupTextFunctions.dollarDecimalCap","sml.oi29500LookupTextFunctions.errorTypeGettingData","sml.oi29500LookupTextFunctions.findSearchStartMinimum","sml.oi29500LookupTextFunctions.fixedNumericFormatting","sml.oi29500LookupTextFunctions.hlookupRowIndex","sml.oi29500LookupTextFunctions.ifNestingAndIferror","sml.oi29500LookupTextFunctions.indexIndirectReference","sml.oi29500LookupTextFunctions.infoSystemQueries","sml.oi29500LookupTextFunctions.byteTextMeasureDbcs","sml.oi29500LookupTextFunctions.midSubstringBounds","sml.oi29500LookupTextFunctions.matchLookupShape","sml.oi29500LookupTextFunctions.nCoercion","sml.oi29500LookupTextFunctions.offsetAndRowsRefs","sml.oi29500LookupTextFunctions.replaceStartMinimum","sml.oi29500LookupTextFunctions.substituteOccurrence","sml.oi29500LookupTextFunctions.typeValueVlookup"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# Lookup, reference, info, logical, and text functions

**What a viewer does with it:** mirror Excel when evaluating common lookup, reference, information, conditional, and text builtins. Match Office error codes, 1-based text indexes, byte-aware B-suffix functions, and the extra categories and constants Excel recognizes beyond the base function definitions.

## Lookup and reference

ADDRESS surfaces #VALUE! for bad row, column, or type inputs. AREAS on an empty reference yields #NULL!. INDEX treats a lone array row as column-oriented indexing. INDIRECT rejects ref text over 255 characters and accepts structure references. MATCH needs a one-row or one-column lookup vector, returns #N/A when nothing matches, and HLOOKUP truncates its row index. OFFSET allows negative height and width; ROWS on a disjoint union returns #REF!. VLOOKUP requires sorted left columns only when approximate match is requested (TRUE or omitted).

## Logical, info, and error helpers

IF branches may nest without the seven-level cap. IFERROR also catches #GETTING_DATA. ERROR.TYPE maps that token to code 8. INFO always returns #N/A for memory probes, supports mode (1), ostreturncode (0), and setlang locale text, and may return numbers or text. TYPE rejects bare references. VALUE needs recognizable number, currency, date, or time text or else #VALUE!.

## Text, bytes, and cleanup

FIND, SEARCH, REPLACE, and their B variants require start positions of at least 1. FIND is case-sensitive; SEARCH allows wildcards. Office uses the non-B forms on any language; B-suffix functions measure bytes and apply double-byte counting (2 bytes per DBCS code unit, 1 per single-byte) in Japanese, Chinese, and Korean UI languages, otherwise 1 byte per character. MID and MIDB return empty text when start is past the string and tails when length overruns; MIDB positions are byte-based. CLEAN strips controls in U+0000–001F and U+0080–009F. SUBSTITUTE errors when the occurrence index is zero or negative.

## Formatting and CELL metadata

DOLLAR and USDOLLAR return #VALUE! when decimal places exceed 127 and localize separators. FIXED keeps fractional numbers, truncates decimal-place count, and toggles grouping symbols. CELL adds coord and sheet categories, optional translated category tokens on listed locales, and format tags derived from the referenced cell number-format code.

## Viewer checklist

- Map ADDRESS, MATCH, and related validation failures to Excel's #VALUE!, #N/A, #NULL!, and #REF! choices.
- Enforce 1-based text positions and DBCS byte math for B-suffix functions.
- Include #GETTING_DATA in ERROR.TYPE and IFERROR handling.
- Honor INDEX, INDIRECT, OFFSET, and VLOOKUP shape and sorting rules above.
- Implement CELL coord, sheet, and format categories plus INFO's extra system queries.