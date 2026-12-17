---
id: "ecma/conformance-document-strict"
title: "Office Open XML Strict document conformance (ECMA-376 Part 1 §2.1)"
format: "OOXML"
elements: ["OPC package","MCE","conformance attribute","Appendix A schemas"]
facts: ["ecma.conformance.strict.documentRole","ecma.conformance.strict.opcPrerequisite","ecma.conformance.strict.categoryTriad","ecma.conformance.strict.partTypeScopes","ecma.conformance.strict.mceAllowed","ecma.conformance.strict.mceStripThenValidate","ecma.conformance.strict.aliasWml","ecma.conformance.strict.aliasSml","ecma.conformance.strict.aliasPml","ecma.conformance.strict.part1Constraints","ecma.conformance.strict.sharedMlParts","ecma.conformance.strict.hostPartTables","ecma.conformance.strict.appendixASchemas","ecma.conformance.strict.mceProcessorRole","ecma.conformance.strict.transitionalDistinction","ecma.conformance.strict.stConformanceStrictLiteral","ecma.conformance.strict.stConformanceTransitionalLiteral","ecma.conformance.strict.workbookExampleSignal","ecma.conformance.strict.opcRelationshipIntegrity","ecma.conformance.strict.validatorPipeline"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Strict document conformance

**What a viewer does with it:** classify a package as WML, SML, or PML Strict, run OPC checks, strip Markup Compatibility extensions, then validate against Appendix A before applying semantic rules.

## Strict document definition

An **Office Open XML Strict** document is an **OPC** package that already satisfies Part 2 packaging rules, obeys Part 1 constraints for its **Wordprocessing**, **Spreadsheet**, or **Presentation** category, and limits strict validation to host parts listed in clauses **11.3**, **12.3**, and **13.3** plus shared parts in **14.2** and **15.2**.

## MCE and schema validation

Eligible parts may carry **Markup Compatibility** markup per Part 3. After an **MCE processor** removes extensions, each checked part must validate against the **strict W3C XML Schemas** in **Appendix A**. Viewers should run that pipeline before claiming a file is strict.

## Category aliases

| Category | Strict alias |
|----------|----------------|
| Wordprocessing | WML Strict |
| Spreadsheet | SML Strict |
| Presentation | PML Strict |

## Declared conformance on host roots

Host roots can advertise intent with the shared **conformance** attribute: **strict** selects Office Open XML Strict class rules; **transitional** selects the transitional document class. Transitional migration details live outside this clause, but the attribute tells tools which schema and semantics set to apply first.

## Practical validation order

1. OPC relationship and content-type audit (Part 2).
2. Per-part MCE preprocessing (Part 3).
3. Appendix A XSD validation.
4. Residual Part 1 semantic constraints for each part type.

Skipping MCE stripping produces false failures when packages use Ignorable compatibility wrappers.