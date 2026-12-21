---
id: "sml/oi29500-date-time-functions"
title: "SpreadsheetML date and time functions: MS-OI29500 notes for Excel behaviour (Part 1 §18.17.7)"
format: "Office Open XML SpreadsheetML (predefined worksheet functions)"
elements: ["f"]
facts: ["sml.oi29500DateTimeFunctions.datePositiveYearAndRoll","sml.oi29500DateTimeFunctions.datevalueDropsTime","sml.oi29500DateTimeFunctions.dayZeroMonthFollowsDate","sml.oi29500DateTimeFunctions.days360NasdFebruaryStart","sml.oi29500DateTimeFunctions.edateClampToMonthEnd","sml.oi29500DateTimeFunctions.hourRangeZeroToTwentyThree","sml.oi29500DateTimeFunctions.networkdaysInclusiveWeekend","sml.oi29500DateTimeFunctions.timeSerialHalfOpen","sml.oi29500DateTimeFunctions.timevalueRange","sml.oi29500DateTimeFunctions.workdayHolidayErrorAndWeekend","sml.oi29500DateTimeFunctions.yearfracFebEndBasis","sml.oi29500DateTimeFunctions.yearfracActualAverageAndRange","sml.oi29500DateTimeFunctions.dateArgsAllowRanges"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# Date, time, and day-count functions

**What a viewer does with it:** mirror Excel when evaluating SpreadsheetML date, time, workday, and year-fraction builtins. Apply Office calendar roll, half-open time serials, weekend conventions, and YEARFRAC basis tables beyond the base function definitions.

## DATE, DATEVALUE, DAY, and EDATE

DATE requires a positive year, rolls surplus months and days on the Gregorian calendar (a day past December, a thirteenth month, and the next January 1 share a serial), and returns #NUM! only when year sits outside the active date base. DATEVALUE yields a date serial, dropping any clock part and returning 0 for time-only text. DAY of DATE(2006,0,2) is 2, following DATE's month roll. EDATE clamps an oversize start day onto the last day of the landing month.

## Clock values

HOUR returns 0 through 23. TIME and TIMEVALUE both produce a fraction that is at least 0 and strictly less than 1.

## Workdays and 30/360 starts

NETWORKDAYS counts whole working days inclusive of both ends, ignores clock portions, and treats Saturday and Sunday as the weekend. WORKDAY uses the same weekend and maps holiday serials outside the date base to #VALUE!. DAYS360's US path (method-flag FALSE or omitted) rewrites a Feb 28 start (Feb 29 in a leap year) onto day 30 of that February.

## YEARFRAC basis

YEARFRAC truncates basis. Codes 0 and 4 treat months as 30-day and rewrite Feb 28/29 to Feb 30 and 31 to 30. Codes 1–3 count actual days with year lengths 366-if-leap-day, 360, or 365. Under actual/actual, year size is the mean of every calendar year the interval spans. Serials outside the date base yield #NUM!. There is no extra day-count-basis parameter besides this integer.

## Viewer checklist

- Roll DATE months and days; keep year positive and inside the date base.
- Strip time from DATEVALUE; keep TIME/TIMEVALUE in [0, 1) and HOUR in 0–23.
- Count NETWORKDAYS inclusively with Sat–Sun weekends; map WORKDAY holiday range failures to #VALUE!.
- Apply YEARFRAC's February-to-30 table and averaged actual/actual year lengths.
- Skip implicit intersection on EDATE and YEARFRAC arguments and on NETWORKDAYS/WORKDAY holiday lists.
