---
id: "ooxml/oe376-customxml-signatures-math"
title: "MS-OE376 well defined custom XML parts, ActiveX persistence, digital signature records, equation XML, and simple types (§3.5–§3.9)"
format: "OOXML Office custom XML, ActiveX, digital signature, Word equation, and simple type records (MS-OE376)"
elements: ["CoverPageProperties","contentTypeSchema","customPropertyEditors","customPropertyEditor","customXsn","LongProperties","LongProp","ocx","ocxPr","font","picture","SignatureInfoV1","SignatureProperty","SetupID","SignatureType","SignatureProviderDetails","equationXml","shape","oMathPara","oMath","ctrlPr","rPr","pict"]
facts: ["ooxml.oe376.customxml.coverPageProperties","ooxml.oe376.customxml.contentTypeSchemaPart","ooxml.oe376.customxml.contentTypeMetadataAttributes","ooxml.oe376.customxml.customPropertyEditorsPart","ooxml.oe376.customxml.customXsnPart","ooxml.oe376.customxml.longPropertiesPart","ooxml.oe376.activex.ocxAndPropertyElements","ooxml.oe376.activex.persistenceModes","ooxml.oe376.activex.fontAndPictureObjects","ooxml.oe376.signature.setupAndVisualElements","ooxml.oe376.signature.environmentElements","ooxml.oe376.signature.providerAndDelegateElements","ooxml.oe376.signature.infoV1Root","ooxml.oe376.signature.simpleTypes","ooxml.oe376.equation.xmlWrapperFormat","ooxml.oe376.equation.containmentRules","ooxml.oe376.equation.mathWord2003Interleaving","ooxml.oe376.equation.wordLimitations","ooxml.oe376.simpleTypes.fractionMacroObjectIds","ooxml.oe376.simpleTypes.shapeTypeAndShapeId"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# MS-OE376 custom XML parts, ActiveX persistence, signature records, equation XML, and simple types

**What a reader does with it:** Office stores several small XML records in custom XML data parts, stores ActiveX control state in property bags or binary parts, attaches a signature record to a document, embeds equations as a Word 2003 XML payload, and constrains a set of simple types. Each record is recognized by its root element or its reserved identifier, and each value is checked against the limit given for its type. This page covers §3.5 to §3.9. The companion page `ooxml/oe376-app-parts-formulas` covers §3.1 to §3.4.

## Well defined custom XML parts (§3.5)

`ooxml.oe376.customxml.coverPageProperties` is the cover page record. It is a custom XML data storage part with the root `CoverPageProperties`, and it holds the abstract, the company address, e-mail, fax, and phone fields, and the publish date. The publish date may be a date, a date-time, or plain text, so a reader parses it and falls back to text.

`ooxml.oe376.customxml.contentTypeSchemaPart` defines the document-information form for a content type. Its root is `contentTypeSchema`, and it wraps a schema that declares a `properties` element with a `documentManagement` group. Each field of the content type becomes one element, indexed by its position. Computed, calculated, and workflow-status fields are left out, as are the built-in names for creator, modifier, title, subject, keywords, comments, category, and the content-type field. A field is nullable when it is not required or when it is a multi-choice or multi-lookup field.

`ooxml.oe376.customxml.contentTypeMetadataAttributes` lists the attributes that the content-type schema uses. The root and field-list identifier and the field index are shared attributes. A set of display, format, and behavior attributes applies to each field. The content-type name, version, and description must match the content type. The `versionID` value is a digest of the content-type element, so a different digest signals that the definition changed.

`ooxml.oe376.customxml.customPropertyEditorsPart` registers editors for a custom document information panel. Its root is `customPropertyEditors`, and each `customPropertyEditor` pairs an XML namespace with the location of a form template file. A default editor namespace picks the editor shown first, and a show-on-open flag decides whether the editing surface appears when the document opens. If the default does not match any editor, the viewer falls back to core properties.

`ooxml.oe376.customxml.customXsnPart` is the custom form record. Its root is `customXsn`, and it carries a cached flag, an open-by-default flag, the form template location, and a scope path for relative references inside that template. A true cached flag forbids using the template to edit the document's properties, even when a location is present.

`ooxml.oe376.customxml.longPropertiesPart` stores the full text of custom server properties that exceed 255 characters. Its root is `LongProperties`, and each `LongProp` names the property it belongs to. When the first 255 characters of the stored text match the live property, the stored text is the full value. When they differ, the live property has been edited since, and it wins.

## ActiveX supplemental information (§3.6)

`ooxml.oe376.activex.ocxAndPropertyElements` describes the control element and its property entries. An `ocx` carries the class identifier, a persistence method, a relationship to a binary control part, and a key string from the control's class factory. Its `ocxPr` children each hold one named property, stored as a string converted from the control's variant type. A value attribute is allowed only when the entry has no nested font or picture.

`ooxml.oe376.activex.persistenceModes` lists the four persistence methods. The property-bag method requires `ocxPr` children. The storage, stream, and stream-with-initialization methods require the `id` attribute to point at a binary relationship that holds the state. A reader therefore chooses its path from the persistence value before it looks for anything else.

`ooxml.oe376.activex.fontAndPictureObjects` covers the two nested COM objects. A `font` is a standard font object held in a property bag, with its own persistence attribute, optional binary relationship, and `ocxPr` entries for properties such as name, size, weight, and the text styles. A `picture` is a standard picture object whose binary data is reached through a relationship. The property formats are documented in the Office forms binary format sections.

## Office digital signature (§3.7)

`ooxml.oe376.signature.infoV1Root` locates the signature record. Office reserves the object identifier `idOfficeObject` for its signature. Its `SignatureProperty` child holds one `SignatureInfoV1` element, whose children are the fields described in the remaining signature facts. The schema groups these children, but the text does not list which group each belongs to, so a reader should read each child by name.

`ooxml.oe376.signature.setupAndVisualElements` covers the signature-line fields. `SetupID` is a braced GUID matching the signature line in the body. `SignatureText` holds up to 100 characters, and `SignatureComments` up to 255. `SignatureImage` holds the picture shown for the signature. `SignatureType` is either 1 for an invisible signature or 2 for a visible signature line, and a signature line also needs two extra objects, one for a valid signature image and one for an invalid one.

`ooxml.oe376.signature.environmentElements` records the machine that made the signature. `ApplicationVersion`, `OfficeVersion`, and `WindowsVersion` are strings of up to 64 characters. `ColorDepth`, `HorizontalResolution`, `VerticalResolution`, and `Monitors` are positive integers that describe the signing display. These fields are provenance, so a mismatch with the viewer's display is not a broken signature.

`ooxml.oe376.signature.providerAndDelegateElements` covers the provider and delegation fields. `SignatureProviderId` is a braced GUID, with reserved values for Office's default provider and one further Office provider. `SignatureProviderUrl` holds up to 2083 characters. `SignatureProviderDetails` is a bitmask in which 0x08 selects the Office user interface and 0x10 selects the Office stamp interface. `ManifestHashAlgorithm` names the hash algorithm, and the Office provider uses the SHA-1 identifier. The three delegate fields hold a name, a title, and an e-mail address, and a reader shows them as text.

`ooxml.oe376.signature.simpleTypes` sets the value spaces. A positive integer is an int above zero. The comment, text, provider URL, and version types each have a maximum length. The signature type is an int limited to 1 or 2. The braced identifier type follows the 8-4-4-4-12 hexadecimal form, although its published pattern also accepts an empty value. A value outside these limits marks the record as malformed.

## Equation XML (§3.8)

`ooxml.oe376.equation.xmlWrapperFormat` describes the payload. Word 2007, Word 2010, and earlier Word versions with the Compatibility Pack store an equation in an `equationXml` attribute on the picture's shape, so that older Word versions still show the picture. The attribute holds a Word 2003 XML document, escaped for use inside an attribute. That document has no comments, headers, footers, endnotes, footnotes, or text boxes, and it has exactly one paragraph holding one `oMathPara` with one `oMath`.

`ooxml.oe376.equation.containmentRules` covers how the payload is read. A reader that only wants the math keeps the Office Open XML Math children and discards the rest, which drops font colors and bookmarks. A reader that wants a faithful copy keeps everything. The `hlink` and AML content elements can hold any of a long list of math runs, functions, and objects, including fractions, radicals, n-ary operators, and sub- and superscripts.

`ooxml.oe376.equation.mathWord2003Interleaving` sets the mixed-content rules. A `ctrlPr` may hold an AML annotation or a Word 2003 run property. Math argument elements (`deg`, `den`, `e`, `fName`, `lim`, `num`, `sub`, `sup`, and `oMath` itself) may hold foreign XML, annotations, hyperlinks, and permission markers, placed after any `argPr` and before any `ctrlPr`. A math run holds at most one Word 2003 run property, after its math run property if it has one, and may also hold field characters, non-breaking hyphens, page numbers, or picture elements.

`ooxml.oe376.equation.wordLimitations` lists what Word cannot recover. Character styles are ignored when the payload converts back to math. A payload containing a Word 2003 picture element cannot be recovered at all. When the picture sits inside a QUOTE field, bookmarks written as AML annotations are lost on recovery.

## Simple types (§3.9)

`ooxml.oe376.simpleTypes.fractionMacroObjectIds` covers four types. `ST_Fraction` takes a decimal from -32768 to 32767, or an integer with an `f` suffix where 65536 equals one, or the same integer with an `fd` suffix for angles. `ST_Macro` is a name of up to 256 characters. `ST_ObjID` is either an object name or a shape identifier number; an object name must be unique within its scope, must not be an embedded object in Excel or Word, and is limited to 255 characters, with non-ASCII characters written as escaped code points. `ST_ObjIDRef` is an object identifier with an optional leading hash.

`ooxml.oe376.simpleTypes.shapeTypeAndShapeId` covers the last two types. `ST_ShapeType` is an integer from 0 to 202, where 0 is a user-defined shape and the other values name standard shapes such as rectangles, ellipses, arrows, and callouts. `ST_SpId` is a prefix, a one-character kind code, and a number. The kind code is `t` or `m` for shape types, `s` for shapes, and also `i` for inline shapes in Word. Numbers start at 1025, each cluster holds 1024 values, and Office does not promise to keep a loaded identifier when it saves.
