---
id: "odf/openformula-financial-functions"
title: "OpenFormula financial functions (ODF 1.4 §6.12)"
format: "ods"
elements: ["ACCRINT","ACCRINTM","AMORLINC","COUPDAYBS","COUPDAYS","COUPDAYSNC","COUPNCD","COUPNUM","COUPPCD","CUMIPMT","CUMPRINC","DB","DDB","VDB","SLN","SYD","FV","PV","NPER","PMT","RATE","RRI","FVSCHEDULE","PDURATION","IPMT","ISPMT","PPMT","IRR","NPV","MIRR","XIRR","XNPV","EFFECT","NOMINAL","DOLLARDE","DOLLARFR","DURATION","MDURATION","DISC","PRICEDISC","YIELDDISC","INTRATE","RECEIVED","TBILLEQ","TBILLPRICE","TBILLYIELD","PRICE","YIELD","PRICEMAT","YIELDMAT","ODDFPRICE","ODDFYIELD","ODDLPRICE","ODDLYIELD"]
facts: ["odf.of.fin.generalConventions","odf.of.fin.sharedBasisFrequency","odf.of.fin.accruedInterest","odf.of.fin.amortlinc","odf.of.fin.couponSchedule","odf.of.fin.loanSchedule","odf.of.fin.decliningDepreciation","odf.of.fin.straightLineSumOfYears","odf.of.fin.annuityBalance","odf.of.fin.growthAndPeriods","odf.of.fin.periodicCashFlows","odf.of.fin.nonperiodicCashFlows","odf.of.fin.rateConversions","odf.of.fin.dollarFractions","odf.of.fin.duration","odf.of.fin.discountAndZeroCoupon","odf.of.fin.treasuryBills","odf.of.fin.bondPricingYield","odf.of.fin.oddPeriodSecurities","odf.of.fin.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# OpenFormula financial functions

**What a viewer does with it:** evaluate §6.12 financial functions so annuity, depreciation, coupon, bond, and treasury-bill results in ODS formulas match OpenFormula semantics, including the cash-flow sign convention, the shared day-count basis, and the date-ordering rules that decide which coupon or odd-period helper applies.

## Conventions and shared inputs (§6.12.1, §4.11.7)

`odf.of.fin.generalConventions`: outgoing cash flows are negative and incoming cash flows are positive, periods are numbered from 1, and the section heading names the function where a syntax line prints a neighbour's name.

`odf.of.fin.sharedBasisFrequency`: `Basis` values 0 through 4 select five day-count conventions, with 0 as the default; coupon frequencies are 1, 2 or 4, and `ACCRINT` also accepts 12.

## Accrued interest and amortisation (§6.12.2, §6.12.3, §6.12.4)

`odf.of.fin.accruedInterest`: `ACCRINT` sums accrued interest per coupon period, starting from the issue date by default or from the first interest date when `CalcMethod` is FALSE. `ACCRINTM` is simple interest over the issue-to-maturity span for securities that pay at maturity.

`odf.of.fin.amortlinc`: `AMORLINC` applies the French linear method. Period 0 is a stub charged on the partial year, full periods charge `Cost` times `Rate`, and the last period is capped by `Salvage`; periods past the asset's life return zero.

## Coupon schedules (§6.12.5 through §6.12.10)

`odf.of.fin.couponSchedule`: the six coupon functions share the requirement that `Settlement` precede `Maturity`. They return day counts (`COUPDAYBS`, `COUPDAYS`, `COUPDAYSNC`), the coupon dates on either side of settlement (`COUPNCD`, `COUPPCD`), and the remaining coupon count (`COUPNUM`), all anchored on maturity.

## Loan and depreciation schedules (§6.12.11 through §6.12.14, §6.12.23, §6.12.25, §6.12.37, §6.12.45, §6.12.46, §6.12.50)

`odf.of.fin.loanSchedule`: `IPMT`, `PPMT`, and `ISPMT` split one period's payment into interest and principal. `CUMIPMT` and `CUMPRINC` sum those parts over a range of periods, with `Type` 0 for end-of-period and 1 for beginning-of-period payments.

`odf.of.fin.decliningDepreciation`: `DB` uses a fixed rate rounded to three decimals with an optional first-year month count. `DDB` uses a declination factor that defaults to 2 and never depreciates below `Salvage`. `VDB` covers a fractional period range and can switch to straight-line unless `NoSwitch` is TRUE.

`odf.of.fin.straightLineSumOfYears`: `SLN` is straight-line depreciation and `SYD` is sum-of-the-years'-digits, both closed-form per period.

## Time value of money (§6.12.20, §6.12.21, §6.12.29, §6.12.35, §6.12.36, §6.12.41, §6.12.42, §6.12.44)

`odf.of.fin.annuityBalance`: `FV`, `PV`, `NPER`, `PMT`, and `RATE` solve one unknown from the others, with `Fv` defaulting to 0 and `PayType` to 0. Zero-rate inputs take a linear branch, `PMT` needs a positive `Nper`, and `RATE` errors on a non-positive `Nper`.

`odf.of.fin.growthAndPeriods`: `RRI` gives the constant growth rate between two values, `FVSCHEDULE` accumulates a principal through a sequence of per-period rates, and `PDURATION` counts the periods needed to reach a target value.

## Discounted and periodic cash flows (§6.12.24, §6.12.27, §6.12.30, §6.12.51, §6.12.52)

`odf.of.fin.periodicCashFlows`: `NPV` discounts values in the order given, `IRR` finds the rate that zeroes `NPV` and may fail to converge, and `MIRR` separates financing and reinvestment rates for the negative and positive entries.

`odf.of.fin.nonperiodicCashFlows`: `XIRR` and `XNPV` take dated flows. The first date anchors the series, `XNPV` needs a rate above -1, and every date must fall on or after the first.

## Rate conversions and dollar fractions (§6.12.16, §6.12.17, §6.12.19, §6.12.28)

`odf.of.fin.rateConversions`: `EFFECT` converts a nominal rate with a payment count into an annual effective rate, and `NOMINAL` inverts that for a given compounding count.

`odf.of.fin.dollarFractions`: `DOLLARDE` and `DOLLARFR` convert between decimal and fractional dollar quotations over a positive denominator. The spec does not spell out the digit convention for fractional quotations, so a viewer should document the one it implements.

## Duration (§6.12.18, §6.12.26)

`odf.of.fin.duration`: `DURATION` is the Macaulay duration in years. `MDURATION` divides it by one plus yield over frequency, and both need non-negative yield and coupon, a settlement on or before maturity, and frequency 1, 2 or 4.

## Discount securities and zero-coupon returns (§6.12.15, §6.12.22, §6.12.39, §6.12.43, §6.12.54)

`odf.of.fin.discountAndZeroCoupon`: `DISC`, `PRICEDISC`, and `YIELDDISC` work on a discount basis for discounted securities, `INTRATE` gives the return from buying and selling with no coupons, and `RECEIVED` gives the maturity amount of a zero-coupon bond from its discount rate.

## Treasury bills (§6.12.47 through §6.12.49)

`odf.of.fin.treasuryBills`: `TBILLPRICE`, `TBILLEQ`, and `TBILLYIELD` apply only when maturity is less than one year after settlement. Days are counted on the 360-day basis, and `TBILLEQ` converts the discount quote to a bond-equivalent yield.

## Bond pricing and yield (§6.12.38, §6.12.40, §6.12.53, §6.12.55)

`odf.of.fin.bondPricingYield`: `PRICE` and `YIELD` handle periodic-coupon bonds, using day counts within the coupon period. `PRICEMAT` and `YIELDMAT` handle securities that pay at maturity, and `PRICEMAT` returns exactly 100 when both its rate and yield are zero.

## Odd first and last coupon periods (§6.12.31 through §6.12.34)

`odf.of.fin.oddPeriodSecurities`: `ODDFPRICE` and `ODDFYIELD` handle an irregular first coupon and need the issue and first-coupon dates in order. `ODDLPRICE` and `ODDLYIELD` handle an irregular last coupon and need the last interest date before settlement.

## Viewer checklist

`odf.of.fin.viewerChecklist` (inferred): apply the sign convention and 1-based periods; validate `Basis` and frequency before date arithmetic; keep settlement before maturity; build coupon schedules backward from maturity; pair each price function with its yield function; and surface convergence failures rather than guessed rates.
