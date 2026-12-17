---
id: "odf/openformula-rounding-functions"
title: "OpenFormula rounding functions (ODF 1.4 §6.17)"
format: "ods"
elements: ["CEILING","FLOOR","INT","TRUNC","ROUND","ROUNDDOWN","ROUNDUP","MROUND","ODD","EVEN"]
facts: ["odf.of.round.ceilingSemantics","odf.of.round.floorSemantics","odf.of.round.intTrunc","odf.of.round.roundHalfAway","odf.of.round.roundDirected","odf.of.round.mround","odf.of.round.parity","odf.of.round.significancePairs","odf.of.round.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# OpenFormula rounding functions

**What a viewer does with it:** round scalars per §6.17—multiples of significance, decimal digit precision, parity nudging, and toward-zero versus toward-infinity direction—without silently importing legacy two-parameter CEILING or FLOOR behavior.

## CEILING and FLOOR (§6.17.1, §6.17.3)

`odf.of.round.ceilingSemantics`: default CEILING moves toward positive infinity on multiples of Significance; nonzero Mode rounds magnitude away from zero then restores sign.

`odf.of.round.floorSemantics`: default FLOOR moves toward negative infinity; nonzero Mode rounds magnitude toward zero, mirroring CEILING’s Mode switch.

`odf.of.round.significancePairs`: nonzero N and Significance share sign for CEILING and FLOOR; zero parameters collapse to zero.

## Integer truncation (§6.17.2, §6.17.8)

`odf.of.round.intTrunc`: INT floors toward negative infinity; TRUNC cuts fractions toward zero with optional decimal digit precision.

## Decimal precision (§6.17.5–§6.17.7)

`odf.of.round.roundHalfAway`: ROUND uses 10^(-Digits) precision and breaks ties away from zero.

`odf.of.round.roundDirected`: ROUNDDOWN and ROUNDUP apply the same digit precision toward zero or away from zero respectively.

## Multiples and parity (§6.17.4, §6.16.30, §6.16.44)

`odf.of.round.mround`: MROUND snaps to the nearest multiple of B, preferring the larger multiple on ties.

`odf.of.round.parity`: ODD and EVEN nudge away from zero to the nearest odd or even integer.

## Viewer checklist

`odf.of.round.viewerChecklist`: five checks covering Mode defaults, ROUND ties, INT versus TRUNC on negatives, legacy CEILING/FLOOR shims, and parity direction.