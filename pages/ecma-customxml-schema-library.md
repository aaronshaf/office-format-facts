---
id: "ecma/customxml-schema-library"
title: "Custom XML schema library (Document Settings)"
format: "ooxml"
elements: ["sl:schemaLibrary","sl:schema","w:attachedSchema","w:settings"]
facts: ["ecma.sl.chapterRole","ecma.sl.settingsPlacement","ecma.sl.distinctFromDatastoreRefs","ecma.sl.schemaLibraryContainer","ecma.sl.oneEntryPerNamespace","ecma.sl.schemaElementRole","ecma.sl.uriAttribute","ecma.sl.schemaLocationAttribute","ecma.sl.manifestLocationAttribute","ecma.sl.schemaLanguageAttribute","ecma.sl.noMandatedSchemaLanguage","ecma.sl.strictConformanceNote","ecma.sl.attachedSchemaContrast","ecma.sl.validationToggle","ecma.sl.informativeResolutionFlow","ecma.sl.relatedSaveFlags","ecma.sl.complexTypeSchema","ecma.sl.complexTypeLibrary","ecma.sl.multiNamespaceExample","ecma.sl.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Custom XML schema library in document settings

**What a viewer does with it:** read the optional `sl:schemaLibrary` block in the Document Settings part (and any `w:attachedSchema` namespace hints) to learn which XML namespaces appear in custom markup and where to fetch schemas or supplementary manifests. This is separate from per-part `ds:schemaRefs` on storage properties parts.

## Placement and scope

- Chapter 23 defines the schema library namespace (`sl`) embedded in settings via an optional `sl:schemaLibrary` child (at most one per settings root).
- The library indexes namespaces used in custom XML across the package; it does not store the custom XML payload itself.

## `sl:schemaLibrary` and `sl:schema`

- The library root contains zero or more `sl:schema` children.
- **One row per namespace:** even when several schema documents define the same namespace (for example five cross-imported modules), only one `sl:schema` element is stored for that namespace.
- Each `sl:schema` carries optional discovery metadata:
  - **uri** — target namespace (match against extracted custom XML roots).
  - **schemaLocation** — string path or location of the schema file to download on load.
  - **manifestLocation** — optional supplementary XML with application-defined contents.
  - **schemaLanguage** — token naming the schema language (XSD, RELAX NG, Schematron, NVDL, etc.).
- ECMA-376 does not mandate a particular schema language. The schema element must not be used to smuggle transitional-only schema into strict conformance.

## Contrast with other schema hooks

| Mechanism | Role |
|---|---|
| `sl:schemaLibrary` / `sl:schema` | Document-wide library with optional fetch locations per namespace |
| `w:attachedSchema` | Simple namespace list (`val`) to associate on load when schemas are available locally |
| `ds:schemaRefs` / `ds:schemaRef` | Per storage properties part; mandates validation targets for that part only |

Applications may load additional schemas beyond every explicit list.

## Validation behavior

- Locating a schema via the library does not force validation: honor `doNotValidateAgainstSchema` in settings before treating validation failures as fatal.
- Informative annex material suggests: extract custom XML, match `uri`, follow `schemaLocation`, then validate unless disabled. Any equivalent algorithm is acceptable.
- Related settings (`saveInvalidXml`, `ignoreMixedContent`, `saveXmlDataOnly`, `showXMLTags`) influence how strictly to enforce schema results in the editing pipeline.

## Viewer checklist

1. Parse Document Settings for `sl:schemaLibrary` and `w:attachedSchema`.
2. For each storage part, read `ds:schemaRefs` when present.
3. Match custom XML namespace to `sl:schema/@uri`.
4. Resolve `schemaLocation` / `manifestLocation` only when validating.
5. Respect `doNotValidateAgainstSchema` and per-part `schemaRefs` mandates.