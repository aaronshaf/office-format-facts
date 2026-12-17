---
id: "opc/abstract-package-vocabulary"
title: "OPC abstract package vocabulary (ECMA-376 Part 2 §3.2)"
format: "OOXML OPC"
elements: ["part","relationship","Relationships part","pack IRI","growth hint","core property"]
facts: ["opc.vocab.byteAndStream","opc.vocab.part","opc.vocab.abstractPackage","opc.vocab.relationshipKinds","opc.vocab.relationshipEndpoints","opc.vocab.relationshipType","opc.vocab.relationshipsPart","opc.vocab.abstractPackageModel","opc.vocab.growthHint","opc.vocab.packSchemeAndIri","opc.vocab.partName","opc.vocab.relationshipIdentifier","opc.vocab.targetMode","opc.vocab.i18nSegment","opc.vocab.abstractGraph","opc.vocab.opcConformanceClass","opc.vocab.packageImplementer","opc.vocab.corePropertyTerm"]
tests: ["corpus/docx/t01-two-plain-runs.docx"]
written_from: "facts only (no spec text in writer context)"
---

# OPC abstract package vocabulary

**What a viewer does with it:** treat an Office file as a graph of typed parts linked by relationships before worrying about ZIP layout.

## Streams, parts, and packages

A **byte** is eight bits; a **stream** is an ordered byte sequence. A **part** names one stream, assigns a MIME media type, and carries common properties. An **abstract package** is the logical container holding parts plus **relationships**.

## Relationships

A **relationship** is either a **package relationship** (from the package to an internal part or external resource) or a **part relationship** (from one part to another internal part or external resource). Each relationship has a **source** and **target**, a **relationship type** (absolute IRI naming the role), and a **relationship identifier** unique among relationships from the same source. **Target mode** tells the consumer whether to resolve the target inside the package or outside it.

Relationship XML lives in a **Relationships part**. Writers may attach a **growth hint** suggesting reserved bytes if a part will expand in place.

## Names and addressing

A **part name** uniquely identifies a part. **Pack scheme** and **pack IRI** provide a uniform URI scheme for addressing parts. Part names may contain **I18N segments** (Unicode substrings) subject to the stricter rules enforced when names are validated.

## Models and conformance

The **abstract package model** defines how parts and relationships compose. OPC **conformance** is syntactic: satisfy Part 2 structural rules. A **package implementer** performs physical I/O while honoring those rules. **Core properties** are package-level metadata fields, not inline document markup.

## Navigation graph

```
package --officeDocument--> main markup part
main part --image--> media part
main part --styles--> styles part
```

Walk package relationships first, then each part's `.rels`, matching **relationship type** values rather than guessing paths.