---
id: "opc/pack-iri-scheme"
title: "OPC pack IRI scheme (ECMA-376 Part 2 §6.3.2)"
format: "OOXML OPC"
elements: ["pack IRI","pack scheme","authority","path","query","fragment"]
facts: ["opc.packIri.purpose","opc.packIri.schemePrefix","opc.packIri.packIriTerm","opc.packIri.authorityRole","opc.packIri.pathRole","opc.packIri.missingPathMeansPackage","opc.packIri.queryNotForPartPick","opc.packIri.fragmentOnResolvedResource","opc.packIri.noNestedPackageAuthority","opc.packIri.authorityCharSet","opc.packIri.embeddedLocatorColonEncoding","opc.packIri.ianaRegistrationCaveat","opc.packIri.absoluteFromOutside","opc.packIri.relativeFromInside","opc.packIri.pathSegmentShape","opc.packIri.wholePackageSlashVariants","opc.packIri.percentInPath","opc.packIri.syntaxOverview","opc.packIri.commaPlaceholderForSlash"]
tests: ["corpus/docx/t01-two-plain-runs.docx"]
written_from: "facts only (no spec text in writer context)"
---

# OPC pack IRI scheme

**What a viewer does with it:** interpret pack-scheme links that wrap an outer package locator plus an optional part path before touching ZIP entries.

## Why pack IRIs exist

Pack internationalized resource identifiers address either an entire abstract package or one part inside it. They complement ZIP-relative relationship targets when a uniform URI scheme is required across hosts.

## Syntax building blocks

A **pack IRI** uses the pack scheme prefix, an **authority** that embeds an encoded outer package locator, and an optional slash-led **path** naming a part. Omitting the path identifies the whole package. A **query** may be present but does not choose the part. A **fragment** applies to whichever resource is selected.

The authority allows IRI unreserved characters, sub-delimiters, and percent escapes. Raw colons inside the authority are forbidden unless percent-encoded; embedded locator colons use a dedicated escape. Commas in the authority represent slashes in the outer locator during composition and must be expanded before decoding.

## Reference rules

Pack IRIs referenced from outside the package are absolute. Inside the package, relative pack IRIs resolve to absolute ones. The authority must not point at a package nested inside another package.

Early registry examples showed unescaped colons; production code should follow the normative escaping rules, not the historical registration wording.

## Quick shape

```
pack-scheme-prefix + encoded-outer-locator + optional /part/name
```

Trailing slash variants that leave the path empty are equivalent when naming only the package.