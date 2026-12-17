---
id: "opc/pack-iri-resolution"
title: "OPC pack IRI resolution and equivalence (ECMA-376 Part 2 §6.3.3–6.3.5)"
format: "OOXML OPC"
elements: ["pack IRI resolution","composition","equivalence","part name"]
facts: ["opc.packIri.resolve.algorithm","opc.packIri.resolve.parse","opc.packIri.resolve.commasToSlashes","opc.packIri.resolve.unescapeAuthority","opc.packIri.resolve.validateOuterLocator","opc.packIri.resolve.emptyPath","opc.packIri.resolve.nonemptyPathMustBePartName","opc.packIri.resolve.partInPackage","opc.packIri.compose.algorithm","opc.packIri.compose.dropFragment","opc.packIri.compose.encodeReservedInLocator","opc.packIri.compose.slashToComma","opc.packIri.compose.packPrefixAndSlash","opc.packIri.compose.mergePartName","opc.packIri.equiv.overview","opc.packIri.equiv.schemeLowercase","opc.packIri.equiv.authorityViaDecode","opc.packIri.equiv.pathPartNames","opc.packIri.equiv.withoutFullResolution","opc.packIri.relativeToAbsolute"]
tests: ["corpus/docx/t01-two-plain-runs.docx"]
written_from: "facts only (no spec text in writer context)"
---

# OPC pack IRI resolution and equivalence

**What a viewer does with it:** turn pack-scheme strings into a concrete package locator plus an optional part name, or build pack IRIs from known inputs.

## Resolution pipeline

1. Parse scheme, authority, path, and optional fragment (fragment does not change the selected part).
2. Replace commas in the authority with slashes.
3. Percent-decode ASCII escapes in the authority to recover the outer package locator.
4. Reject the pack IRI if that locator is invalid.
5. If the path is empty, the resource is the whole package.
6. Otherwise require a valid abstract part name; on success, select that part inside the located package.

Relative pack IRIs found inside markup must be absolutized against the current part base before running these steps.

## Composition pipeline

1. Remove any fragment from the outer package locator.
2. Percent-encode percent signs, question marks, at signs, colons, and commas in the locator.
3. Swap slashes for commas to form the authority body.
4. Prefix the pack scheme literal and append a slash to create a base pack IRI with an empty path.
5. Merge the desired part name as a relative reference against that base to obtain the final path.

## Equivalence without fetching bytes

Two pack IRIs are equivalent when lowercased schemes match, decoded authorities are equivalent under their outer scheme rules, and paths denote the same part name. Use this test when caching, deduplicating aliases, or rewriting packages without opening every target.