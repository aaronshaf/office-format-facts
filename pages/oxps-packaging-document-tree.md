---
id: "oxps/packaging-document-tree"
title: "OpenXPS and XPS 1.0 OPC Packaging, 96-DPI Document Tree, Structure, and Signatures"
format: "oxps"
elements: ["FixedDocumentSequence","DocumentReference","FixedDocument","PageContent","PageContent.LinkTargets","LinkTarget","FixedPage","ResourceDictionary","DiscardControl","Discard","DocumentStructure","DocumentStructure.Outline","DocumentOutline","OutlineEntry","Story","StoryFragmentReference","StoryFragments","StoryFragment","StoryBreak","SectionStructure","ParagraphStructure","TableStructure","TableRowGroupStructure","TableRowStructure","TableCellStructure","ListStructure","ListItemStructure","FigureStructure","NamedElement","SignatureDefinitions","SignatureDefinition","SpotLocation","Intent","SignBy","SigningLocation"]
facts: ["oxps.pkg.opcContainerAndStartPart","oxps.pkg.namespacesAndRelationshipDeltas","oxps.pkg.threeLevelDocumentTree","oxps.pkg.pageCoordinateSpace96Dpi","oxps.pkg.xmlLangInheritanceRules","oxps.pkg.contentBoxAndBleedBox","oxps.pkg.interleavingAndDiscardControl","oxps.pkg.documentStructureAndStoryFragments","oxps.pkg.documentOutlineBookmarks","oxps.pkg.resourceDictionaryScoping","oxps.pkg.printTicketHierarchy","oxps.pkg.digitalSignaturesAndSpotDefinitions","oxps.pkg.corePropertiesAndThumbnails","oxps.pkg.rasterImageFormatsAndJpegXr","oxps.pkg.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# OpenXPS and XPS 1.0 OPC Packaging, 96-DPI Document Tree, Structure, and Signatures

**What a viewer does with it:** reassemble any interleaved OPC ZIP pieces, follow `StartPart` (`fixedrepresentation`) to `FixedDocumentSequence`, walk `FixedDocument` -> `FixedPage` in a 96-DPI Y-down frame across both OpenXPS and XPS 1.0 namespaces, resolve scoped dictionaries and accessibility trees, and enforce raster and signature policy rules.

## OPC Container, StartPart, and OpenXPS vs XPS 1.0 Namespaces

Both formats package fixed-layout pages inside an Open Packaging Conventions ZIP container with `/[Content_Types].xml` (exact lowercase MIME strings with no semicolon parameters) and `/_rels/.rels`. OpenXPS uses `.oxps` (`application/oxps`) and forbids producing `.xps` filenames or `application/vnd.ms-xpsdocument`, whereas Microsoft XPS 1.0 uses `.xps` (`application/vnd.ms-xpsdocument`). Package `/_rels/.rels` carries a mandatory `StartPart` (`/fixedrepresentation`) relationship to the single `FixedDocumentSequence` root (conventionally `/FixedDocSeq.fdseq`, `application/vnd.ms-package.xps-fixeddocumentsequence+xml`), even for single-document packages.

Viewers dispatch both XML and relationship vocabularies structurally:

- **OpenXPS (`ECMA-388`)**: host `schemas.openxps.org` under `/oxps/v1.0` for core markup, `/oxps/v1.0/resourcedictionary-key`, `/oxps/v1.0/documentstructure`, `/oxps/v1.0/discardcontrol` (unhyphenated XML namespace vs hyphenated `/discard-control` relationship suffix), `/oxps/v1.0/signature-definitions`, and `/oxps-3d/v1.0` for optional X3D graphics, plus relationship suffixes `/fixedrepresentation`, `/required-resource`, `/restricted-font`, `/printticket`, `/documentstructure`, `/storyfragments`, `/signature-definitions`, and `/discard-control`.
- **XPS 1.0 (`MS-XPS-1.0`)**: host `schemas.microsoft.com` under `/xps/2005/06` with matching sub-paths and relationship suffixes, sharing identical `application/vnd.ms-package.xps-*+xml` part MIME types and OPC namespaces on `schemas.openxmlformats.org`.

XML parts permit only UTF-8 or UTF-16, forbid DTD declarations and `xml:space`, ban external package-asset targets, and preprocess Markup Compatibility (`mc:*`) per part before schema checks.

## Three-Level Spine, 96-DPI Page Space, Boxes, and `xml:lang`

The document tree has three fixed spine levels:

1. **`FixedDocumentSequence`**: ordered `<DocumentReference Source="..."/>` children targeting distinct `FixedDocument` parts (`/Documents/{n}/FixedDocument.fdoc`).
2. **`FixedDocument`**: ordered `<PageContent Source="..."/>` children targeting globally unique `FixedPage` parts (`/Documents/{n}/Pages/{p}.fpage`), with optional advisory `@Width`/`@Height` (`>= 1.0`, superseded by `<FixedPage>`) and optional `<PageContent.LinkTargets>/<LinkTarget Name="..."/>` pre-indexed hyperlink anchors. `FixedDocument` adds `Restricted Font` relationships for preview-and-print fonts.
3. **`FixedPage`**: page visual root requiring `Required Resource` relationships to every direct or transitive font, image, ICC profile, and remote dictionary. OpenXPS requires relative `@Source` URIs on `DocumentReference` and `PageContent`, whereas XPS 1.0 producers often emit leading-slash `/Documents/...` paths.

Page geometry places `(0,0)` at the top-left of `FixedPage`, `+X` right and `+Y` down, with 1 logical unit = `1/96` inch (`816 x 1056` for US Letter) and required `@Width`, `@Height >= 1.0`. Transformed coordinates map to device pixels via `(x' * RX / 96, y' * RY / 96)` with single-precision floats quantized to 28.4 fixed-point (`ROUND(coord * 16.0) / 16`), supporting magnitudes up to `+/-10^12` down to `+/-10^-12`.

- **`ContentBox` & `BleedBox`**: comma-separated `originX,originY,width,height` tuples defaulting to `0,0,Width,Height` (which also serves as default clip). `ContentBox` requires `0 <= originX < Width`, `0 <= originY < Height`, `width <= Width - originX`, and `height <= Height - originY`; `BleedBox` requires `originX <= 0`, `originY <= 0`, `width >= Width + |originX|`, and `height >= Height + |originY|`. Invalid boxes fall back to `0,0,Width,Height`.
- **`xml:lang`**: mandatory RFC 3066 tag (`"und"` when undetermined) on `<FixedPage>` and `<DocumentOutline>`, optional on `<Canvas>`, `<Path>`, `<Glyphs>`, and `<OutlineEntry>`, and forbidden elsewhere; inherited for search, spell-checking, copy/paste script variants, and screen readers without altering layout.

## `ResourceDictionary` Scoping, Interleaving, and `PrintTicket` Cascade

- **`ResourceDictionary` scoping**: `<FixedPage.Resources>` and `<Canvas.Resources>` each wrap one `<ResourceDictionary>` whose child elements require unique `x:Key` attributes (`@x:Key` is forbidden outside dictionaries, and `@Name` is forbidden inside). `{StaticResource key}` resolves lexically from innermost `<Canvas>` outward to `<FixedPage>` on the same page, allowing forward references only to earlier siblings or shadowed outer keys in definition context. Remote dictionaries (`<ResourceDictionary Source="..."/>`, `.dict`) must be empty of inline children, cannot chain to another remote dictionary, resolve internal asset URIs relative to the `.dict` part, and require `Required Resource` links directly from the referencing `FixedPage`.
- **Interleaving & `DiscardControl`**: physical ZIP streams may chunk parts (including `[Content_Types].xml`, `.rels`, `FixedDocument`, `FixedPage`, and `DiscardControl`) into `{part}/[0].piece` .. `{part}/[N].last.piece` without aligning XML boundaries; consumers concatenate pieces `0..N` in order. A single package-level `DiscardControl` part (`application/vnd.ms-package.xps-discard-control+xml`, never targeting itself) emits `<Discard SentinelPage="..." Target="..."/>` hints telling streaming consumers when `Target` can be freed.
- **`PrintTicket` cascade**: at most one `PrintTicket` part attaches to `FixedDocumentSequence` (job), each `FixedDocument` (document), and each `FixedPage` (page), cascading downward with narrower scope winning conflicts. XPS 1.0 specified Microsoft Print Schema merging and `PageScaling` box rules, whereas OpenXPS leaves `PrintTicket` XML implementation-defined and allows sharing one empty ticket in interleaved packages.

## `DocumentStructure`, `StoryFragments`, Bookmarks, Signatures, and Raster Parts

- **Structure & reading order**: `FixedDocument` may link a `DocumentStructure` part holding `<Story StoryName="...">` sequences of `<StoryFragmentReference Page="1..N" FragmentName="..."/>`, paired with per-page `StoryFragments` parts containing `<StoryFragment FragmentType="Content|Header|Footer">` blocks optionally bounded by `<StoryBreak/>`. Tree nodes (`SectionStructure`, `ParagraphStructure`, `FigureStructure`, `ListStructure`/`ListItemStructure`, `TableStructure`/`TableRowGroupStructure`/`TableRowStructure`/`TableCellStructure`) bind `<NamedElement NameReference="..."/>` pointers to fixed-page `@Name` visuals (excluding `VisualBrush`), supplemented by `AutomationProperties.Name` and `AutomationProperties.HelpText`. Explicit reading order overrides layout heuristics, appending unreferenced page visuals in markup order.
- **Bookmarks**: `<DocumentStructure.Outline>/<DocumentOutline xml:lang="...">` holds flat `<OutlineEntry>` nodes with `@OutlineLevel` (`>= 1`, default `1`), `@Description`, and `@OutlineTarget` (`FixedDoc.fdoc#Anchor`, `#page`, or external URI).
- **Digital signatures & spots**: OPC `Digital Signature Origin`, XMLDsig parts, and embedded X.509 certificates (remote cert stores disallowed) must sign `<SignedInfo>`, `FixedDocumentSequence`, every `FixedDocument` and `FixedPage`, all `Required Resource` targets, `DocumentStructure`, `StoryFragments`, `SignatureDefinitions`, `Thumbnail` parts, and mandatory relationships (optional parts: `CoreProperties`, `PrintTicket`, `DiscardControl`; signing all Origin `signature` relationships locks co-signing). Verification yields `incompliant`, `broken`, `questionable`, or `valid`. Optional `SignatureDefinitions` on `FixedDocument` defines `<SignatureDefinition SpotID="..." SignerName="..."/>` (`@SpotID` matching `Signature/@Id`), `<SpotLocation PageURI="..." StartX="..." StartY="..."/>`, mandatory-display `<Intent>`, UTC `<SignBy>`, and `<SigningLocation>`.
- **Properties, thumbnails & rasters**: `CoreProperties` holds Dublin Core metadata for the whole sequence; `Thumbnail` parts (`image/jpeg` or `image/png` only) attach solely to the package root or `FixedPage` (max 1 per page). Raster assets support:
  - **PNG**: honor `tRNS` and `iCCP`; ignore `sRGB`, `cHRM`, `gAMA`, `sBIT`.
  - **JPEG**: honor EXIF `APP1` color space, prefer ICC `APP2` over `APP13`, and resolve DPI as `EXIF > JFIF > other APPn > 96 DPI`.
  - **TIFF**: read **first IFD only** (Baseline 6.0 + CCITT, LZW+predictor, JPEG mode `7`, CMYK, ICC `34675`, EXIF `34665`), map `ResolutionUnit=1` to inches (`2`), and treat `ExtraSamples` `0/1/2` as ignore / premultiplied / straight alpha.
  - **JPEG XR / HD Photo**: XPS 1.0 specified `.wdp` HD Photo (`image/vnd.ms-photo`), while OpenXPS adopted ITU-T T.832 `.jxr` JPEG XR (still retaining `image/vnd.ms-photo` in ECMA-388 Table D-4 prior to `image/jxr`, so viewers accept both MIME types).

## Viewer checklist

- Reassemble `[0].piece`..`[N].last.piece` streams, require parameter-free MIME strings, follow `StartPart`, and dispatch both `schemas.openxps.org` (`/oxps/v1.0`) and `schemas.microsoft.com` (`/xps/2005/06`) vocabularies.
- Traverse `FixedDocumentSequence` -> `FixedDocument` -> `FixedPage` supporting both relative and XPS-1.0 rooted URIs, 96-DPI top-left Y-down coordinates, clamped `ContentBox`/`BleedBox` rules, and `FixedPage/@xml:lang` inheritance.
- Resolve `{StaticResource key}` lexically per page, rebase remote `.dict` asset URIs to the dictionary part, and release `DiscardControl` targets only after `SentinelPage`.
- Honor explicit `DocumentStructure`/`StoryFragments` reading order, `DocumentOutline` bookmarks, and `AutomationProperties` descriptions over layout guessing.
- Enforce OpenXPS signature policy with embedded certificates, ignore XML DTDs, and apply PNG chunk, first-IFD TIFF, JPEG marker, and dual `image/vnd.ms-photo` / `image/jxr` rules.
