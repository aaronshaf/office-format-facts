---
id: "ooxml/oi29500-part-notes"
title: "OOXML part packaging and relationships: MS-OI29500 notes (Part 1 §12.3, §13.3, §14.2, §15.2)"
format: "Office Open XML OPC parts and relationships across SpreadsheetML, PresentationML, DrawingML, and Shared Parts"
elements: ["Chartsheet","Custom XML Mappings","Dialogsheet","Single Cell Table Definitions","Styles","Worksheet","Handout Master","Notes Master","Notes Slide","Presentation","Presentation Properties","Slide","Slide Layout","Slide Master","Chart","Chart Drawing","Diagram Colors","Diagram Data","Custom XML Data Storage","Embedded Control Persistence","Core File Properties","Custom File Properties","Font","Image","Printer Settings"]
facts: ["oi29500.parts.smlPartSummaryAndRoots","oi29500.parts.smlChartsheetVmlAndImages","oi29500.parts.smlCustomXmlMappingsRoot","oi29500.parts.smlDialogsheetRelationships","oi29500.parts.smlSingleCellTableRoot","oi29500.parts.smlStylesPartNamespaceQuirk","oi29500.parts.smlWorksheetRelationships","oi29500.parts.pmlLegacyBinaryParts","oi29500.parts.pmlMastersAndNotesOverrides","oi29500.parts.pmlSlideHierarchyRelReversals","oi29500.parts.pmlPresentationAndPropsRels","oi29500.parts.dmlChartAndChartDrawingRels","oi29500.parts.dmlDiagramColorsAndDataRels","oi29500.parts.sharedUiAndControlParts","oi29500.parts.sharedCustomXmlReservedNamespaces","oi29500.parts.sharedCoreAndCustomProperties","oi29500.parts.sharedFontPartContentTypes","oi29500.parts.sharedImageAndPrinterSettings"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording"
---

# OOXML part packaging and relationships

**What a viewer does with it:** adjust OPC relationship discovery, root-element matching, content-type dispatch, and reserved metadata namespace handling to match Office's implementer deviations across SpreadsheetML (§12.3), PresentationML (§13.3), DrawingML (§14.2), and Shared Parts (§15.2).

## SpreadsheetML parts (§12.3)

Office extends the SpreadsheetML part set with `Attachedtoolbars` and `Worksheet Sort Map`, and moves `Custom Property` ownership from the workbook onto individual worksheets. `Comment`, `Single Cell Table Definitions`, and `Table Definition` are disallowed on `Dialogsheet` (and `Comment` is disallowed on `Chartsheet`), while `Table Definition` may target `Query Table`.

Root-element and namespace checks differ from the base text: `Dialogsheet` uses lowercase `dialogsheet`, `External Workbook References` uses `externalLink`, `Custom XML Mappings` uses `MapInfo`, `Single Cell Table Definitions` uses `singleXmlCells`, and the `Styles` part note records a `spreadhseetml` path variant. `Chartsheet` permits explicit `VML Drawing` and `Images` targets, `Dialogsheet` swaps `Embedded Control Persistence` out for explicit `VML Drawing`, and `Worksheet` adds implicit `Worksheet Sort Map` and `Query Table` plus explicit `Custom Property`.

## PresentationML parts (§13.3)

PowerPoint defines three legacy binary parts absent from the standard summary: `Legacy Diagram Text Info`, `Legacy Diagram Text`, and `SmartTags`. Across `Handout Master`, `Notes Master`, `Notes Slide`, `Slide`, `Slide Layout`, and `Slide Master`, Office reverses several relationship modes: implicit `Thumbnail` is disallowed, `VML Drawing` becomes implicit-only, `Additional Characteristics` and `Bibliography` become explicit-only, and explicit `Slide` targets are allowed. `User Defined Tags` explicit links are allowed on masters, notes, and layouts; `Slide Master` to `Slide Layout` must be explicit.

`Embedded Control Persistence` is banned on `Handout Master`, `Notes Master`, and `Notes Slide`. `Handout Master` requires explicit `Custom XML Data Storage`, and `Notes Slide` allows an implicit `Slide` link. On `Presentation`, `Comment Authors` replaces `Comments` as the implicit target, `Slide Layout` explicit links are disallowed, `Font` is explicit-only, implicit `Thumbnail` is disallowed, and `Custom XML Data Storage`, `Additional Characteristics`, and `Bibliography` gain explicit links. `Presentation Properties` adds an explicit `HTML Publish` target.

## DrawingML parts (§14.2)

`Chart` parts can explicitly target a `Theme Override` part, and `Chart Drawing` parts can explicitly target an `Image` part. `Diagram Colors` can be referenced explicitly from PresentationML `Handout Master`, `Notes Master`, `Notes Slide`, `Slide Layout`, and `Slide Master` parts as well as slides, while `Diagram Data` can explicitly link to `Hyperlinks`.

## Shared parts (§15.2)

Office adds five shared parts (`Embedded Control Persistence Binary Data`, `Quick Access Toolbar Customizations`, `Ribbon Extensibility`, `Context Menu`, and `Backstage`) and stores ActiveX XML controls under `application/vnd.ms-office.activeX+xml`. Several `Custom XML Data Storage` namespaces under `schemas.microsoft.com` (plus `office.server.policy`) are reserved for document properties and SharePoint content-type schemas.

`Core File Properties` uses the OPC `package/2006/relationships/metadata/core-properties` relationship path, and `Custom File Properties` reserves Office-defined names. Embedded fonts split by host: PowerPoint puts EOT/MTX OpenType fonts in `application/x-fontdata` and ignores `application/x-font-ttf`, whereas Word reads `application/x-font-ttf` with an all-zero `fontKey` and reads `obfuscatedFont` streams encoded per §17.8.1. `Image` parts add `image/emf`, `image/emf+`, and `image/wmf`, and `Printer Settings` parts hold host-endian binary `DEVMODE` records.
