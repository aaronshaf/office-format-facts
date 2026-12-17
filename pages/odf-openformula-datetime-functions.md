---
id: "odf/openformula-datetime-functions"
title: "OpenFormula date and time functions (ODF 1.4 §6.10)"
format: "ods"
elements: ["DATE","TIME","DATEVALUE","TIMEVALUE","DAY","MONTH","YEAR","DAYS","DATEDIF","DAYS360","EASTERSUNDAY","EDATE","EOMONTH","HOUR","MINUTE","SECOND","NOW","TODAY","WEEKDAY","WEEKNUM","ISOWEEKNUM","NETWORKDAYS","WORKDAY"]
facts: ["odf.of.dt.serialEpoch","odf.of.dt.dateFunction","odf.of.dt.timeFunction","odf.of.dt.dateValueFn","odf.of.dt.timeValueFn","odf.of.dt.dayMonthYear","odf.of.dt.yearParsing","odf.of.dt.daysDifference","odf.of.dt.datedif","odf.of.dt.days360","odf.of.dt.easterSunday","odf.of.dt.edate","odf.of.dt.eomonth","odf.of.dt.hourMinuteSecond","odf.of.dt.weekdayTypes","odf.of.dt.weeknum","odf.of.dt.isoWeekNum","odf.of.dt.networkdays","odf.of.dt.workday","odf.of.dt.nowToday","odf.of.dt.dateTimeVolatility","odf.of.dt.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# OpenFormula date and time functions

**What a viewer does with it:** map calendar dates, serial epochs, clock fractions, and work-week calendars per §6.10 while honoring ISO literals, volatile NOW/TODAY, and host null-year settings.

## Serial model (§4.3.3, §6.10.1–§6.10.2, §6.10.18)

`odf.of.dt.serialEpoch`: dates are integer day counts from a host epoch with required and recommended ranges.

`odf.of.dt.dateFunction`: DATE rolls excess months and days forward on the Gregorian calendar.

`odf.of.dt.timeFunction`: TIME returns a day fraction from hour, minute, and second operands.

## Parsing (§6.10.4, §6.10.19)

`odf.of.dt.dateValueFn`: DATEVALUE parses locale text and shall accept ISO calendar forms.

`odf.of.dt.timeValueFn`: TIMEVALUE parses locale time text and shall accept ISO clock forms.

## Calendar parts (§6.10.5, §6.10.14, §6.10.24)

`odf.of.dt.dayMonthYear`: DAY, MONTH, and YEAR extract components from date serials.

`odf.of.dt.yearParsing`: two-digit years use HOST-NULL-YEAR; ancient or three-digit years may error.

## Differences (§6.10.3, §6.10.6–§6.10.8)

`odf.of.dt.daysDifference`: DAYS subtracts with end date first.

`odf.of.dt.datedif`: DATEDIF format codes y, m, d, md, ym, yd.

`odf.of.dt.days360`: US versus European 30/360 conventions.

`odf.of.dt.easterSunday`: EASTERSUNDAY with optional year and TODAY-relative selection.

## Month arithmetic (§6.10.9–§6.10.10)

`odf.of.dt.edate`: EDATE shifts months with end-of-month clamping.

`odf.of.dt.eomonth`: EOMONTH returns the last day of the shifted month.

## Clock and weeks (§6.10.11–§6.10.13, §6.10.17, §6.10.21–§6.10.22, §6.10.12)

`odf.of.dt.hourMinuteSecond`: HOUR, MINUTE, SECOND with rounding carry on seconds.

`odf.of.dt.weekdayTypes`: WEEKDAY Type tables 1–17.

`odf.of.dt.weeknum`: WEEKNUM Mode selects partial-week or ISO numbering.

`odf.of.dt.isoWeekNum`: ISOWEEKNUM is ISO week without a Mode argument.

## Work calendars (§6.10.15, §6.10.23)

`odf.of.dt.networkdays`: NETWORKDAYS counts workdays with optional Holidays and Workdays mask.

`odf.of.dt.workday`: WORKDAY offsets by workdays; all-non-work weeks error when Offset is nonzero.

## Volatile clocks (§6.10.16, §6.10.20, §3.5)

`odf.of.dt.nowToday`: NOW returns date-time; TODAY returns date only.

`odf.of.dt.dateTimeVolatility`: NOW and TODAY are typically volatile on recalculation.

## Viewer checklist

`odf.of.dt.viewerChecklist`: epoch, ISO construction, argument order, DATEDIF and DAYS360 coverage, null-year parsing, and shared work-week handling.