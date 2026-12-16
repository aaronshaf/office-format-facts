---
id: "shared/customxml-characteristics"
title: "Custom XML data (storage and properties) and Additional Characteristics parts"
format: "ooxml"
elements: ["ds:datastoreItem","ds:schemaRefs","ds:schemaRef","w:sdt","w:sdtPr","w:dataBinding","ac:additionalCharacteristics","ac:characteristic"]
facts: ["shared.ds.storagePart","shared.ds.propsPart","shared.ds.itemIdentity","shared.ds.schemaRefs","shared.ds.dataBindingAttributes","shared.ds.prefixMappingSyntax","shared.ds.resolutionAndMissingParts","shared.ds.sdtScopeRule","shared.ds.officeReservedNamespaces","shared.ac.packagingPart","shared.ac.rootAndCharacteristic","shared.ac.relationEnum","shared.ac.ecmaNameSet","shared.ac.vocabularyGrammar","shared.ac.informationalStatus","shared.ac.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Custom XML data properties and Additional Characteristics

**What a viewer does with it:** load each Custom XML Data Storage part and its properties part, index the storage parts by `itemID`, and resolve each structured-tag data binding to an element. Separately, the optional Additional Characteristics part lists producer limits a consumer may use as hints. It never overrides the spec.

## Custom XML Data Storage part

- Content type `application/xml`, any root namespace.
- Linked from the main document (or workbook, presentation, handout, notes, slide, layout, or master) with a `customXml`-suffixed relationship, internal to the package.
- One or more per package.
- May have an implicit relation to a properties part. No other ECMA-376 part is related.

## Storage properties part (`itemProps`)

- Content type `application/vnd.openxmlformats-officedocument.customXmlProperties+xml`; the root element is `ds:datastoreItem`.
- The root sits in the `customXmlDataProps` namespace (PURL-style host).
- Related from its storage part with a `customXmlProps`-suffixed relationship.
- Zero or more per package. No relations to other ECMA-376 parts.

## `ds:datastoreItem` and identity

- `ds:itemID` is required and must match `ST_Guid`: braces, 8-4-4-4-12 hexadecimal groups, uppercase only.
- Each `itemID` must be unique across the document's custom XML parts. If duplicates exist, keep the first and reassign the others on save.
- The example in the spec uses a `w:` prefix on the element; the element belongs to the properties namespace.

## Schema references

- `ds:schemaRefs` is optional. Each `ds:schemaRef` has a required `ds:uri` (the target namespace of an XML Schema).
- **Present with children:** validate the storage part against exactly those schemas.
- **Present but empty:** use no schema, even if one could be found.
- **Absent:** the application may choose schemas by any means.
- A schema reference can be dropped on save when the part does not validate against it at open.

## Data binding (`w:dataBinding`)

Lives inside a structured document tag's properties.

- `w:xpath` (required by schema): the expression to evaluate against a storage part.
- `w:storeItemID`: the schema marks it required; the prose allows omission. The prose calls the identifier the `storeItemID` attribute of `datastoreItem`, but the element defines `itemID`. Treat them as the same key.
- `w:prefixMappings`: optional. Written as one or more `xmlns:prefix='namespace'` pairs separated by whitespace. When omitted, use the prefix declarations on each storage part.

### Resolution

1. `w:storeItemID` present and matched: evaluate the `xpath` only against that storage part.
2. `w:storeItemID` present but unmatched: the mapping is not connected. Do not try other parts.
3. `w:storeItemID` omitted: evaluate the `xpath` against each storage part in turn, until one resolves it.
4. Unresolved: the spec leaves the choice of closest match to the application.
5. Resolved: the element's contents replace the tag's current run content.

### Word scope rule

For a rich text or document part gallery structured tag, the binding is ignored. Word reverts the tag to plain text when a binding is present.

## Office-reserved namespaces

The standard reserves no namespace for document properties. Office reserves four Microsoft-hosted roots under the `office/2006` path: `customDocumentInformationPanel`, `customXsn`, `metadata/contentType`, and `coverPageProps`. Read a storage part with one of these roots against the matching Office schema.

## Additional Characteristics part

Informational. It describes limits and grammar of the producer, so that a consumer can make choices. It is not required reading for processing and does not override ECMA-376 value spaces.

- Content type `application/xml`, root `additionalCharacteristics` in the `officeDocument/2006` namespace.
- Zero or one per package. Related from the same set of parts as the custom XML storage part, with a `customXml` relationship that uses the `officeDocument/2006` path. The bibliography and custom XML parts use the PURL-style path instead.
- May have an implicit relation to a properties part. No other ECMA-376 part is related.

### Characteristic elements

- `ac:additionalCharacteristics` contains zero or more `ac:characteristic` children.
- Each `ac:characteristic` has four attributes: `name` (required string), `relation` (required, `ST_Relation`), `val` (required string), and `vocabulary` (optional URI; omitted means the default grammar).

### Relations

`ST_Relation` values: `eq` (equal), `ge` (greater or equal), `gt` (greater), `le` (less or equal), `lt` (less). Two characteristics with the same name, one lower-bounding and one upper-bounding, define a range. The spec example pairs `ge 0` with `le 10000` for an inclusive range.

### Defined names

ECMA-376 defines 23 spreadsheet names, all with a null vocabulary. Spell them exactly as the spec does, including `nummaxSortLevels` and `numUnqiueCellStyles`. Examples: `numColumns`, `numRows`, `functionVersion`, `precisionMantissa`, `precisionExponent`, `numFormulaNestingLevel`, `numSheetXRefArrayFormulas`.

The precision names describe allowed base-2 mantissa and exponent ranges. The spec example uses strict bounds of plus or minus 2^53 on the mantissa, and inclusive bounds of -1075 and 970 on the exponent.

### Vocabularies

A non-default `vocabulary` identifies a grammar that is unique to that producer. Skip characteristics whose vocabulary you do not recognize. Never reject a document because of one.

## Viewer checklist

1. Load the Custom XML storage parts by relationship; load each properties part by its relationship from its storage part.
2. Index storage parts by `itemID`, keeping the first of any duplicate.
3. For each structured-tag binding, resolve it using the `storeItemID` rules above; apply the Word scope rule.
4. Treat missing or empty `schemaRefs` as described above; never fail the document on a missing schema.
5. Read the Additional Characteristics part, if present, as hints: parse `name`, `vocabulary`, `relation`, and `val`, combine bounds per name, and compare only as a hint.
