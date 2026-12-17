---
id: "ms-oi29500/office-metadata-signatures"
title: "MS-OI29500 well-defined custom XML, ActiveX property bags, Office signatures, shared simple types, embeddings, and reserved properties"
format: "shared"
elements: ["CoverPageProperties","contentTypeSchema","customPropertyEditors","customXsn","LongProperties","Agreements","ax:ocx","ax:font","ax:picture","idOfficeObject","SignatureInfoV1","SignatureType","ST_Fraction","ST_ObjID","ST_SpId","ST_ShapeType"]
facts: ["oi29500.oms.coverPageProperties","oi29500.oms.contentTypeSchemas","oi29500.oms.contentTypeMetadataAttrs","oi29500.oms.customDip","oi29500.oms.customXsn","oi29500.oms.longProperties","oi29500.oms.highValueContentSolution","oi29500.oms.activexOcxPersistence","oi29500.oms.activexFontPictureBag","oi29500.oms.signatureInfoV1","oi29500.oms.signatureLineAndProvider","oi29500.oms.signatureSimpleTypes","oi29500.oms.sharedFractionMacro","oi29500.oms.sharedObjIdAndShapeId","oi29500.oms.sharedShapeType","oi29500.oms.embeddedPackageActivation","oi29500.oms.reservedCustomFileProperties","oi29500.oms.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# MS-OI29500 well-defined custom XML, ActiveX property bags, Office signatures, shared simple types, embeddings, and reserved properties

**What a viewer does with it:** recognize Office's well-defined custom XML parts by their schema short names, parse ActiveX property bags without hosting the control, read signature-line extras off `idOfficeObject`, decode shared VML identifier types, and leave reserved custom properties and sensitivity-label fields alone.

## Cover page properties

A Custom XML Data Storage part whose schema is office/2006/coverPageProps is rooted at `CoverPageProperties`. Children are `PublishDate` (date, dateTime, or free string), then `Abstract`, `CompanyAddress`, `CompanyPhone`, `CompanyFax`, and `CompanyEmail`. They are cover-page copy, not core Dublin Core.

## Content type schemas and metadata attributes

office/2006/metadata/contentType stores `contentTypeSchema`. One child schema is marked `ma:root`, targets office/2006/metadata/properties, and wraps `properties/documentManagement`. SharePoint fields become elements except Computed, Calculated, WorkflowStatus, and a denylist of system names. Extra schemas are grouped by Field `SourceID`. `ma:index` orders the editor; missing index hides the field. `ma:hidden` hides it too. Taxonomy fields need `anchorId` / `fieldId` / `termSetId`. `versionID` is an MD5 of the ContentType XML from GetListContentType.

## Custom document information panel and Custom XSN

office/2006/customDocumentInformationPanel stores `customPropertyEditors`: `showOnOpen`, a default namespace, and one or more editor pairs (`XMLNamespace` + `XSNLocation`). This panel need not be bound to a SharePoint type. office/2006/metadata/customXsn stores `customXsn` with `xsnLocation`, `cached`, `openByDefault`, and `xsnScope`. `cached` true means do not use that XSN. Together with the content-type schema, Custom XSN defines the SharePoint document-information panel.

## Long properties and high-value content

office/2006/metadata/longProperties keeps server properties that a binary round-trip would clip at 255 characters. If the first 255 characters of `LongProp` still match the custom property of the same name, `LongProp` is the full value; otherwise the custom property is treated as newer. sharepoint/2024/highvaluecontentsolution stores `Agreements` with template/snippet/document mode, contract states (draft through published, approval, execution, amendment, expiry, termination), field answers, and approval flags. None of this changes layout.

## ActiveX property bags

`ax:ocx` always has `classid` and `persistence`. `persistPropertyBag` uses child `ocxPr` entries (names unique; values are VT_BSTR). The three stream/storage modes use `r:id` to a binary part instead, and `r:id` is mutually exclusive with `ocxPr`. Nested `font` is StdFont (Name, Size, Charset, Weight, Underline, Italic, Strikethrough, or binary). Nested `picture` is StdPicture via `r:id`. `value` is omitted when a font or picture child is present.

## Office digital signature extras

Office reserves XML-DSig Object id `idOfficeObject`. Its `SignatureProperty` child is `SignatureInfoV1`. `SignatureType` 1 is invisible; type 2 is a signature line whose `SetupID` matches the line's GUID and which also carries `idValidSigLnImg` and `idInvalidSigLnImg`. `SignatureText` is at most 100 characters. The default provider GUID is all zeros; the East Asian provider is `{000CD6A4-0000-0000-C000-000000000046}`. `SignatureProviderDetails` is a bitmask (UI-only, invisible-only, visible-only, Office UI, stamp UI). The Office provider hashes with the W3C XML-DSig SHA-1 algorithm name. Setup and provider ids are braced GUIDs, or empty.

## Shared simple types

`ST_Fraction` is a decimal in ±32768, or a 16.16 fixed-point integer with a trailing `f` (`65536f` is 1.0), or the same encoding with trailing `fd` for angles. `ST_Macro` is a name-reference 0–256 characters. `ST_ObjID` is either a unique object name (scoped to sheet, slide, Word body, or Word header) or an `ST_SpId`. References may prefix a hash. Shape ids look like `_x0000_s1025`, start at 1025, cluster in groups of 1024, and may change on save. `ST_ShapeType` is 0–202 (0 is user-defined; 201 host control; 202 text box; connectors, callouts, flowcharts, and action buttons occupy documented ranges).

## Activating embedded packages

On activate, Office reads the embedding's content type, maps it to an OS extension and CLSID, refuses three listed CLSIDs, optionally checks that the package's single officeDocument relationship target matches a registered MainPartContentType, then OLE-activates. On save, `IPersistStorageType` 2 requires a `Package` stream that is copied into a part whose suffix and media type come from the CLSID's DefaultExtension and the extension's Content Type. A viewer that does not OLE-activate should keep the fallback picture.

## Reserved custom file properties

Office reserves names that ISO/IEC 29500 leaves free, including the MS-OSHARED list. A MIP label may write `Sensitivity` as the label GUID plus Classification* header/footer/watermark FontProps, ShapeIds (with overflow suffixes), and Text. PowerPoint stores Locations as design-name colon shape-id, joining masters with backslash. Do not treat these as user-authored custom properties.

## Viewer checklist

- Find well-defined custom XML by schema short name; prefer `LongProp` only when the 255-character prefix still matches.
- Parse `ax:ocx` bags versus binary `r:id`, and nested StdFont / StdPicture.
- Read signature extras from `idOfficeObject`; paint a line only for type 2.
- Decode `ST_Fraction` trailing `f` as 16.16; resolve object refs after an optional hash.
- Skip OLE activation when the content type cannot be mapped; leave `Sensitivity` and Classification* properties untouched.
