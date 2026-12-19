---
id: "sml/oi29500-securities-functions"
title: "SpreadsheetML securities and cash-flow functions: MS-OI29500 notes for Excel behaviour (Part 1 §18.17.7)"
format: "Office Open XML SpreadsheetML (predefined worksheet functions)"
elements: ["f"]
facts: ["sml.oi29500SecuritiesFunctions.accrintCalcMethodAndParDefault","sml.oi29500SecuritiesFunctions.accrintmParAndAccrualSpan","sml.oi29500SecuritiesFunctions.amordegrcAmorlincRejectBasis2","sml.oi29500SecuritiesFunctions.nasdCouponDayCountBasis","sml.oi29500SecuritiesFunctions.coupnumIntegerDatesAndEpoch","sml.oi29500SecuritiesFunctions.discRedemptionDenomAndUnits","sml.oi29500SecuritiesFunctions.durationIntrateSemantics","sml.oi29500SecuritiesFunctions.oddPeriodRedemptionPriceGuards","sml.oi29500SecuritiesFunctions.priceFamilyCurrencyNeutral","sml.oi29500SecuritiesFunctions.tbillSettlementMaturity","sml.oi29500SecuritiesFunctions.yieldFebEndBasisAndUnits","sml.oi29500SecuritiesFunctions.yieldmatIssueAndRateGuards","sml.oi29500SecuritiesFunctions.annuityPaymentTypeRules","sml.oi29500SecuritiesFunctions.cumipmtCumprincPeriodBounds","sml.oi29500SecuritiesFunctions.depreciationPeriodGuards","sml.oi29500SecuritiesFunctions.xirrXnpvCashFlowRules","sml.oi29500SecuritiesFunctions.npvAndIspmt","sml.oi29500SecuritiesFunctions.bondArgsAllowRanges"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# Bond, coupon, and cash-flow functions

**What a viewer does with it:** mirror Excel when evaluating SpreadsheetML securities, coupon, depreciation, and annuity builtins. Apply Office day-count tables, currency-neutral face-value scaling, payment-type rules, and the error codes Excel uses beyond the base function definitions.

## Accrual, coupons, and day counts

ACCRINT adds calc-method (TRUE from issue through settlement, FALSE from first-interest; omitted TRUE) and defaults par to 0.001. ACCRINTM uses the same par default and measures A from issue to settlement. AMORDEGRC and AMORLINC accept basis 0, 1, 3, and 4 only. Coupon helpers, DISC, DURATION, INTRATE, MDURATION, odd-period price/yield, PRICE family, RECEIVED, and YIELDMAT share the NASD 30/360 table with last-of-February rewrites; YIELD and YIELDDISC instead use YEARFRAC-style Feb 28/29-to-30 rewrites. COUPNUM truncates settlement and maturity and returns #NUM! on a near-epoch coupon-count edge case.

## Price, yield, and duration

DISC, YIELD, YIELDDISC, and YIELDMAT scale price and redemption per 100 face units of the active currency; DISC divides by redemption rather than par. PRICE, PRICEDISC, PRICEMAT, odd-period helpers, T-bill helpers, and DURATION are not US-dollar-only. T-bill helpers error when settlement is on or after maturity. Odd-period price helpers reject non-positive redemption; odd-period yield helpers reject negative rate or non-positive quoted price. YIELDMAT also errors when issue is not strictly before settlement. DURATION is present-value-weighted average life; INTRATE redemption is maturity proceeds; MDURATION maps frequency, yld, and a nested DURATION call.

## Annuities, depreciation, and cash flows

Annuity type is untruncated: omitted 0, any nonzero value means beginning-of-period. FV returns 0 when both pmt and pv are missing. PMT errors on nper 0; IPMT and PPMT police the per window; CUMIPMT and CUMPRINC truncate period indexes and error when the window runs past nper. DB, DDB, and VDB map oversize periods and cost/salvage mismatches to #NUM! or zero. NPV keeps numbers and numeric text only. XIRR needs mixed cash-flow signs, maps bad dates to #VALUE!, and allows dates before the first; XNPV rejects non-positive rates. IRR, RATE, and XIRR need not iterate.

## Viewer checklist

- Apply the NASD coupon basis table to coupon/price/duration helpers and the February-to-30 table to YIELD and YIELDDISC.
- Default ACCRINT/ACCRINTM par to 0.001 and honor ACCRINT calc-method.
- Scale quoted price and redemption per 100 face units; keep helpers currency-neutral.
- Treat annuity type as 0 versus nonzero; enforce the per, nper, redemption, and settlement-maturity error cases above.
- Skip implicit intersection on the listed bond and cash-flow range arguments.
