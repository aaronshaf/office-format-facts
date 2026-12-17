---
id: "odf/openformula-logical-functions"
title: "OpenFormula logical functions (ODF 1.4 §6.15)"
format: "ods"
elements: ["TRUE","FALSE","AND","OR","NOT","XOR","IF","IFERROR","IFNA"]
facts: ["odf.of.logic.familyRole","odf.of.logic.constants","odf.of.logic.andOr","odf.of.logic.notXor","odf.of.logic.ifShortCircuit","odf.of.logic.ifArityCases","odf.of.logic.iferrorIfna","odf.of.logic.errorOutcomes","odf.of.logic.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# OpenFormula logical functions

**What a viewer does with it:** evaluate boolean coercion, short-circuit IF, and single-evaluation error guards per §6.15 without treating AND/OR as bitwise operators.

## Family role (§6.15.1)

`odf.of.logic.familyRole`: constants, converters, IF, and IFERROR/IFNA live here; bit-operation functions are separate.

`odf.of.logic.errorOutcomes`: logical calls may return Error when operands carry spreadsheet errors.

## Constants and converters (§6.15.2–§6.15.3, §6.15.7–§6.15.10)

`odf.of.logic.constants`: TRUE() and FALSE() return logical values with numeric coercion rules in numeric contexts.

`odf.of.logic.andOr`: AND requires all TRUE; OR requires any TRUE; zero-argument forms are evaluator-defined; array context folds scalars like SUM.

`odf.of.logic.notXor`: NOT inverts one logical; XOR returns TRUE on an odd TRUE count.

## Conditional selection (§6.15.4–§6.15.6)

`odf.of.logic.ifShortCircuit`: IF evaluates only the taken branch.

`odf.of.logic.ifArityCases`: one-, two-, and three-parameter IF forms with empty semicolon slots map to 0, FALSE, or TRUE per the arity table.

`odf.of.logic.iferrorIfna`: IFERROR guards any error; IFNA guards #N/A only; both evaluate the tested expression once.

## Viewer checklist

`odf.of.logic.viewerChecklist`: short-circuiting, semicolon placeholders, bitwise separation, array folding, and Error propagation.