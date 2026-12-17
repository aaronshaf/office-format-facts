---
id: "ecma/pml-slide-synchronization"
title: "Slide synchronization data and server location (PresentationML)"
format: "pptx"
elements: ["p:sldSyncPr","slideUpdateInfo","slideUpdateUrl"]
facts: ["ecma.pmlSync.chapterRole","ecma.pmlSync.partCardinality","ecma.pmlSync.partContentType","ecma.pmlSync.slideImplicitRel","ecma.pmlSync.internalOnly","ecma.pmlSync.serverLocationRel","ecma.pmlSync.allowedRelationships","ecma.pmlSync.sldSyncPrRole","ecma.pmlSync.serverSldId","ecma.pmlSync.serverSldModifiedTime","ecma.pmlSync.clientInsertedTime","ecma.pmlSync.identityPairing","ecma.pmlSync.typicalZipLayout","ecma.pmlSync.applicationDefinedBehavior","ecma.pmlSync.distinctFromHtmlPub","ecma.pmlSync.dateTimeDatatype","ecma.pmlSync.slidePartInGraph","ecma.pmlSync.noEcma376OtherRels","ecma.pmlSync.zeroOrOnePerSlide","ecma.pmlSync.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Slide synchronization data and server location

**What a viewer does with it:** preserve optional per-slide sync metadata that links a copied slide in the deck to a canonical slide on a server. Rendering uses the Slide part only; sync parts matter for round-trip and for applications that refresh copies.

## Packaging graph

- Each slide may have **zero or one** Slide Synchronization Data part (`slideUpdateInfo` content type, root `p:sldSyncPr`).
- The **Slide part** holds an **implicit internal** relationship to that sync part (`slideUpdateInfo` relationship type).
- The sync part may have **one implicit external** relationship to a **Slide Synchronization Server Location** (`slideUpdateUrl`), pointing outside the package.
- Sync parts must stay **internal**; server locations are **external** only.

## `p:sldSyncPr` attributes

The root element has **no child elements** — only:

| Attribute | Role |
|---|---|
| `serverSldId` | Opaque server slide id; pairs with the external URL to identify the original |
| `serverSldModifiedTime` | ISO 8601 dateTime when the server original last changed |
| `clientInsertedTime` | ISO 8601 dateTime when this copy was last updated in the deck |

Compare timestamps only when implementing sync policy, not for layout.

## Distinctions

- **Not** deck-level HTML publish (`presProps` → `htmlPubSaveAs`).
- **Not** slide layout, masters, or media — only copy-update bookkeeping.
- Auto-refresh behavior is **application-defined**; ECMA-376 specifies storage and identifiers.

## Viewer checklist

- Do not strip `slideUpdateInfo` on save.
- Resolve sync via Slide-part relationships, not guessed ZIP paths.
- Treat `(external target, serverSldId)` as a composite key.
- Omit sync parts for slides that were never server-linked.