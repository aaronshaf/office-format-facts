---
id: "odf/number-attributes"
title: "ODF number attributes (ODF 1.4 Part 3 §19.340–§19.369)"
format: "ODF 1.4 Schema"
elements: ["number:currency-style","number:date-style","number:time-style","number:number-style","number:number","number:fraction","number:scientific-number"]
facts: ["odf.numberAttributes.hostMap","odf.numberAttributes.booleanFlags","odf.numberAttributes.localeLanguageCountryScript","odf.numberAttributes.transliteration","odf.numberAttributes.calendarsAndFormatSource","odf.numberAttributes.shortLongStyle","odf.numberAttributes.decimalGroupingAndScale","odf.numberAttributes.fractionAndScientific","odf.numberAttributes.timeComponentOverflow","odf.numberAttributes.viewerGuidance"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording"
---

# ODF number attributes (number:automatic-order–number:truncate-on-overflow)

**What a viewer does with it:** route each `number:` attribute by its host style or child format token. Style roots carry locale, transliteration, automatic field order, and titles. Inner `number:number`, `number:fraction`, and `number:scientific-number` tokens control digits, grouping, and scaling. Date parts pick a calendar; time styles choose whether overflowing hours or minutes wrap modulo their nominal range.

## Concepts

Part 3 §19.340–§19.369 defines `number:` attributes that parameterize data styles in the styles part. Many names appear only on specific style families (`currency-style`, `date-style`, `time-style`, and so on) or on individual format children such as `number:month` or `number:embedded-text`. Consumers should resolve the enclosing element before reading a value.

## Host routing

- **Style shells** — `number:language`, `number:country`, `number:script`, `number:rfc-language-tag`, `number:title`, and the transliteration quartet on boolean, currency, date, number, percentage, text, and time styles; `number:country` also tags `number:currency-symbol`.
- **Currency and date order** — `number:automatic-order` on `number:currency-style` and `number:date-style`; `number:format-source` on `number:date-style` and `number:time-style`.
- **Numeric tokens** — decimal width, grouping, scaling, and embedded text on `number:number`, `number:scientific-number`, and `number:fraction`.
- **Date pieces** — `number:calendar` on day, month, year, era, quarter, week-of-year, and day-of-week; `number:textual` and `number:possessive-form` on `number:month`.
- **Time styles** — `number:truncate-on-overflow` only on `number:time-style`.

## Boolean flags

All listed flags use boolean (§18.3.3).

- `number:automatic-order` (default false) on currency and date styles — when true, order fields the way the style locale normally would.
- `number:grouping` (default false) on number, fraction, and scientific tokens — when true, insert locale-dependent group separators in the integer part.
- `number:forced-exponent-sign` (default true) on `number:scientific-number` — always show an exponent sign, or only for negative exponents when false.
- `number:textual` (default false) on `number:month` — names instead of numeric months; `number:possessive-form` tweaks inflection when textual is true.
- `number:truncate-on-overflow` (default true) on `number:time-style` — modulo 24 or 60 versus allowing wider hour, minute, or second fields.

## Locale and script

`number:language`, `number:country`, and `number:script` choose separators, names, and grouping. Omitted values fall back to system settings. `number:rfc-language-tag` carries a BCP 47 tag when the trio cannot express the locale; producers may duplicate approximate language, country, and script values for older readers but must keep them consistent with the tag.

`number:title` is a plain string title on each named data style root.

## Transliteration

On the same style roots, `number:transliteration-language` and `number:transliteration-country` pick the locale for digit mapping (defaulting to the data style locale). `number:transliteration-format` names a Unicode decimal digit one character; default `1` keeps ASCII digits and ignores other transliteration attributes. `number:transliteration-style` is `short`, `medium`, or `long` with locale-specific semantics (default `short`).

## Calendars and format source

`number:calendar` on date components selects gregorian, buddhist, hijri, jewish, hanja, gengou, ROC, and other named calendars, or an arbitrary string; missing calendar uses the style locale default.

`number:format-source` on date and time styles is `fixed` (default) or `language`. Fixed mode uses this standard's tables for `short` versus `long` on child parts; language mode defers to the style locale or consumer default locale.

## Decimal layout and embedded text

- `number:decimal-places` — fraction digits on `number:number` and `number:scientific-number`; on `number:seconds`, zero (default) hides fractional seconds.
- `number:min-decimal-places` — cannot exceed `number:decimal-places`; trailing zeros after the minimum may be dropped; interacts with `number:decimal-replacement` for integer values.
- `number:display-factor` (default 1) divides the value before formatting on `number:number`.
- `number:min-integer-digits` pads the integer run on number, scientific, and optional fraction integer portions.
- `number:position` on `number:embedded-text` counts digits from the right in the integer part; text inserts before that digit or prepends when the index is past the width.

## Fractions and scientific notation

Fraction tokens accept a fixed `number:denominator-value`, or an automatic denominator capped by `number:max-denominator-value` (for example 99 allows two-digit denominators). Minimum numerator and denominator digit counts pad the vulgar fraction. Grouping and optional integer width follow the same rules as plain numbers.

Scientific tokens add `number:min-exponent-digits`, `number:exponent-interval` (default 1) for valid exponent steps, and reuse decimal and grouping controls from plain numbers.

## Time overflow

On `number:time-style`, `number:truncate-on-overflow` decides whether an hour, minute, or second field that exceeds 23 or 59 is wrapped with modulo arithmetic or shown in full. The rule applies to the coarsest time component present in the style. Fractional seconds still follow `number:decimal-places` on `number:seconds`.

## Viewer checklist

- Route each `number:` name by host style or format child.
- Build locale context from language, country, script, and optional RFC language tag before formatting.
- Apply transliteration only when `number:transliteration-format` is not the default digit one.
- Convert dates through the calendar on each date part; interpret `short` and `long` via `number:format-source`.
- Scale, pad, and round using decimal, min-decimal, replacement, and min-integer attributes on number tokens.
- Format fractions and scientific notation with their dedicated denominator and exponent controls.
- Wrap or extend time fields per `number:truncate-on-overflow` on time styles.