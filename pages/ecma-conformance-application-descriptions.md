---
id: "ecma/conformance-application-descriptions"
title: "Application conformance and descriptions (ECMA-376 Part 1 §2.2–§2.3)"
format: "OOXML"
elements: ["conforming consumer","conforming producer","Base description","Full description"]
facts: ["ecma.conformance.app.syntaxAndSemantics","ecma.conformance.app.consumerNonRejection","ecma.conformance.app.producerCapability","ecma.conformance.app.partialProcessingAllowed","ecma.conformance.app.viewerSemantics","ecma.conformance.app.editorSemantics","ecma.conformance.app.backendSemantics","ecma.conformance.app.classWmlStrict","ecma.conformance.app.classSmlStrict","ecma.conformance.app.classPmlStrict","ecma.conformance.app.descriptionOrthogonal","ecma.conformance.app.descriptionZeroOrMore","ecma.conformance.app.builtinBase","ecma.conformance.app.builtinFull","ecma.conformance.app.baseSemanticFloor","ecma.conformance.app.fullSemanticCeiling","ecma.conformance.app.descriptionInnovation","ecma.conformance.app.semanticUnderstandingDef","ecma.conformance.app.additionalDescriptions","ecma.conformance.app.descriptionsNotSubsets","ecma.conformance.app.customDescriptionSchema","ecma.conformance.app.noInDocumentMechanism","ecma.conformance.app.metadataRecommendation","ecma.conformance.app.accessibilityNote"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Application conformance and descriptions

**What a viewer does with it:** separate *document* conformance from *application* claims, honour semantics for every feature you implement, and treat Base/Full labels as product capability metadata—not as on-disk package markers.

## Application conformance roles

**Application conformance** blends syntax and semantics:

| Role | Requirement |
|------|----------------|
| Consumer | Must not reject conforming documents of at least one document class |
| Producer | Must be able to emit conforming documents of at least one class |
| Any app | May ignore unneeded markup, but processed features must follow ECMA-376 semantics |

Illustrative profiles—**viewers**, **editors**, and **back-end processors**—must respect feature semantics when they render, edit, or transform that feature.

Application classes mirror documents: **WML Strict**, **SML Strict**, and **PML Strict** apply to software that consumes or produces the matching strict document class.

## Application descriptions

Descriptions are orthogonal to whether saved files are conforming:

- An app may claim **zero or more** descriptions within a class.
- **Base** means semantic understanding of **at least one** feature in the class (registered Base description URI in the ooxml descriptions namespace).
- **Full** means understanding **every** feature in the class (registered Full description URI in the same namespace).
- Descriptions **label** interoperability targets; they do not block extra innovation.
- Additional maintenance or third-party descriptions may appear, each with its own URI, enumerated feature list, and preferably a machine-processable schema (for example ISO/IEC 19757).
- Descriptions are **not** required to nest; one product may claim several at once.

UI-bearing apps that claim Base are **strongly encouraged** to support relevant **accessibility** features.

## Representation in packages

There is **no normative XML hook** for embedding an application description inside a document. Capability claims belong in product documentation. If implementers still record a description in a package, use standard **Office Open XML metadata** parts rather than ad hoc markup.