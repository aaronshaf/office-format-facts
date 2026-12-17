---
id: "opc/physical-package-vocabulary"
title: "OPC physical package vocabulary (ECMA-376 Part 2 §3.3–§3.4)"
format: "OOXML OPC"
elements: ["ZIP item","piece","Media Types stream","thumbnail","signature policy"]
facts: ["opc.phys.physicalFormat","opc.phys.physicalPackage","opc.phys.physicalPackageModel","opc.phys.piece","opc.phys.logicalItem","opc.phys.physicalPackageItem","opc.phys.zipItemAndFile","opc.phys.simpleOrdering","opc.phys.interleavedOrdering","opc.phys.asciiCaseInsensitive","opc.phys.mediaTypesStreamTerm","opc.phys.signaturePolicy","opc.phys.thumbnail","opc.phys.abstractToPhysicalMapping","opc.phys.interleavedMediaTypes","opc.phys.logicalVsPhysicalAddress","opc.phys.zipAsPrimaryFormat","opc.phys.thumbnailAndCorePropsFeatures","opc.phys.viewerPhysicalOpenOrder","opc.phys.terminologyToClauses"]
tests: ["corpus/docx/t01-two-plain-runs.docx"]
written_from: "facts only (no spec text in writer context)"
---

# OPC physical package vocabulary

**What a viewer does with it:** map ZIP entries back to logical OPC parts, rebuild interleaved streams, then parse content types and relationships.

## Physical vs abstract

A **physical format** is any persistence mechanism. A **physical package** is one abstract package serialized into that format. The **physical package model** pairs a format with mapping rules; Office Open XML uses the ZIP mapping in Part 2 clause 7.

## ZIP items and ordering

A **ZIP file** holds **ZIP items** (archive entries). Under **simple ordering**, each logical part occupies one contiguous run of bytes. **Interleaved ordering** splits parts into **pieces** that alternate in the archive; readers must concatenate pieces in index order.

A **logical item** may be a whole part, a whole Media Types stream, or a single **piece** of an interleaved part or Media Types stream. Each stored blob is a **physical package item**.

## Media types, matching, signatures

The **Media Types stream** is XML listing part media types; in ZIP OPC it is `[Content_Types].xml`, and it may itself be interleaved. **ASCII case-insensitive matching** folds capital ASCII letters to lowercase when comparing part names or extensions.

A **signature policy** states which parts and relationships belong to a digital signature and how to validate it. A **thumbnail** is an optional preview image for the package or a part.

## Recommended open sequence

1. Open the ZIP and enumerate items.
2. Rebuild interleaved logical streams (including Media Types pieces).
3. Parse media types and validate part names.
4. Load `_rels/.rels`, then follow internal relationship targets.

Relationship targets always reference **logical part names**, never `.piece` storage paths.