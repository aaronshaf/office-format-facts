---
id: "odf/openformula-matrix-bit-functions"
title: "OpenFormula matrix and bit operation functions (ODF 1.4 §6.5–§6.6)"
format: "ods"
elements: ["MDETERM","MINVERSE","MMULT","MUNIT","TRANSPOSE","BITAND","BITOR","BITXOR","BITLSHIFT","BITRSHIFT"]
facts: ["odf.of.matrix.familyRole","odf.of.matrix.mdeterm","odf.of.matrix.minverse","odf.of.matrix.mmult","odf.of.matrix.munit","odf.of.matrix.transpose","odf.of.bit.unsigned48","odf.of.bit.logicalOps","odf.of.bit.shiftLeft","odf.of.bit.shiftRight","odf.of.bit.negativeShiftFlip","odf.of.matrix.viewerChecklist"]
tests: []
written_from: "spec-cache section text (§6.5–§6.6), paraphrased"
---

# OpenFormula matrix and bit operation functions

**What a viewer does with it:** enforce the matrix shape constraints of §6.5, and implement the 48-bit integer bit operations and their shift-direction rules of §6.6.

## Matrix family (§6.5.1–6.5.6)

`odf.of.matrix.familyRole`: matrices are M by N; square means equal counts; the dimension subscript is optional in context.

`odf.of.matrix.mdeterm`: MDETERM(ForceArray Array A) returns a Number for square input; the value is the permutation-signed sum of products.

`odf.of.matrix.minverse`: MINVERSE(ForceArray Array A) returns an Array for square input; a singular matrix should yield Error.

`odf.of.matrix.mmult`: MMULT(ForceArray Array A; ForceArray Array B) requires COLUMNS(A) = ROWS(B) and returns an M-by-N product.

`odf.of.matrix.munit`: MUNIT(Integer N) returns the N-by-N identity for N greater than zero.

`odf.of.matrix.transpose`: TRANSPOSE(Array A) has no constraints and swaps rows and columns.

## Bit operations (§6.6.1–6.6.6)

`odf.of.bit.unsigned48`: evaluators must handle unsigned values up to 2^48 - 1; larger values are implementation-defined.

`odf.of.bit.logicalOps`: BITAND, BITOR and BITXOR take non-negative integers and combine them bit by bit; they are not the logical AND/OR/XOR functions.

`odf.of.bit.shiftLeft`: BITLSHIFT(X; N) with X >= 0 gives X * 2^N for positive N, X for zero, and a right shift for negative N.

`odf.of.bit.shiftRight`: BITRSHIFT(X; N) with X >= 0 gives INT(X / 2^N) for positive N, X for zero, and a left shift for negative N.

`odf.of.bit.negativeShiftFlip`: a negative shift count reverses the direction of the shift rather than raising an error.

## Viewer checklist

`odf.of.matrix.viewerChecklist`: shape constraints, singular-input Error, unsigned 48-bit range, bitwise versus logical separation, and shift-direction routing.
