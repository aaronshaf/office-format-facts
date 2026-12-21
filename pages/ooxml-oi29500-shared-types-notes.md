---
id: "ooxml/oi29500-shared-types-notes"
title: "OOXML shared types, bibliography, and custom XML schema: MS-OI29500 notes (Part 1 §22.4, §22.6, §22.9, §23.2.1)"
format: "Office Open XML Shared MLs (Document Properties Variants, Bibliography, Shared Simple Types, Custom XML Schema References)"
elements: ["array","clsid","date","filetime","null","ostorage","storage","vstream","ST_Error","Author","Guid","LCID","Person","Source","Tag","YearAccessed","ST_CalendarType","ST_Lang","ST_OnOff","ST_TwipsMeasure","ST_UnsignedDecimalNumber","ST_Xstring","schema"]
facts: ["oi29500.sharedTypes.arrayBoundsListSyntax","oi29500.sharedTypes.clsidNoOuterWhitespace","oi29500.sharedTypes.dateAndFiletimeIso8601","oi29500.sharedTypes.nullWhitespaceTags","oi29500.sharedTypes.storageAndOstorageCfb","oi29500.sharedTypes.vstreamVersionRequired","oi29500.sharedTypes.stErrorHexAndWhitespace","oi29500.sharedTypes.bibliographySingleChildInstances","oi29500.sharedTypes.bibliographyGuidDeduplication","oi29500.sharedTypes.bibliographyLcidFormatting","oi29500.sharedTypes.bibliographyTagAndYearAccessed","oi29500.sharedTypes.stCalendarTypeFolding","oi29500.sharedTypes.stLangConstraintsAndTable","oi29500.sharedTypes.stOnOffElementDefault","oi29500.sharedTypes.stTwipsAndUnsignedIntBounds","oi29500.sharedTypes.stXstringEscapeRules","oi29500.sharedTypes.customXmlSchemaElementLimits"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording"
---

# OOXML shared types, bibliography, and custom XML schema

**What a viewer does with it:** enforce Office's stricter lexical syntax, payload formats, element cardinality, and field bounds across variant property types (§22.4), bibliography sources (§22.6), shared simple types (§22.9), and custom XML schema references (§23.2.1).

## Variant property types (§22.4)

`array` bounds (`lbound` and `ubound`) hold comma-separated integer lists (`#, #, ... #`) rather than single `int` values. `clsid` disallows leading or trailing whitespace. `date` and `filetime` conform to ISO 8601 XML Schema `dateTime` rather than RFC 3339.

`null` is serialized by Office as paired start and end tags containing whitespace instead of a self-closing empty element. `ostorage` and `storage` base64 payloads must decode to MS-CFB Compound File Binary containers. `vstream` requires the `version` attribute. `ST_Error` restricts hex letters to `A`–`F` (not `A`–`Z`) and forbids whitespace.

## Bibliography sources (§22.6)

Word reads only the first occurrence in document order of each child inside `Author`, `Person`, and `Source`, and requires `Author` children to follow schema order. When copying a source into another document, matching either `Tag` plus `Guid` or `Guid` alone causes Word to treat the entry as already present and skip insertion.

Word uses `LCID` as the formatting locale whenever the active bibliography style is language-dependent. `Tag` is narrowed from 0–255 characters to 1–32 characters, and `YearAccessed` stores the access year rather than the month.

## Shared simple types (§22.9)

For `ST_CalendarType`, Word maps `gregorianUs`, `gregorianMeFrench`, and `gregorianArabic` to `gregorian`, while Excel maps `saka` to `none`. `ST_Lang` is capped at 84 characters, rejects hex language codes, uses context-interpreted ISO 639-1 / ISO 3166-1 (and enumerated script/UN region) BCP 47 tags, and ignores any tag missing from Word's supported locale table.

`ST_OnOff` defers to the enclosing element's declared default when one exists rather than assuming `true`/`1`. `ST_TwipsMeasure` is capped at 31,680 in Math elements, and `ST_UnsignedDecimalNumber` narrows from `unsignedLong` to `unsignedInt`. In `ST_Xstring`, carriage return (`0x000D`) is always escaped, line feed (`0x000A`) and tab (`0x0009`) are escaped only inside attributes (disallowed in element text), and `_x005f_` is reserved for escaping a literal leading underscore in `_xHHHH_` sequences (enforced strictly by Excel).

## Custom XML schema references (§23.2.1)

On the `schema` element, Word caps `uri` at 255 characters and `manifestLocation` / `schemaLocation` at 2083 characters, ignores `schemaLanguage`, and may drop `schema` and `schemaLibrary` metadata during validation or security checks.
