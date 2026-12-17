---
id: "shared/variant-types-relationships"
title: "File Properties Variant Types and Office Document Relationships"
format: "ooxml"
elements: ["vt:i4","vt:ui4","vt:r8","vt:cy","vt:lpstr","vt:lpwstr","vt:bstr","vt:date","vt:filetime","vt:bool","vt:error","vt:empty","vt:null","vt:blob","vt:vector","vt:array","vt:variant","vt:vstream","r:id","r:embed","r:link"]
facts: ["shared.vt.namespace","shared.vt.signedIntegers","shared.vt.unsignedIntegers","shared.vt.realDecimalCurrency","shared.vt.stringEscapes","shared.vt.temporal","shared.vt.sentinelsBoolErrorClsid","shared.vt.binaryOle","shared.vt.vstreamAndCf","shared.vt.vector","shared.vt.array","shared.vt.arrayIndexing","shared.vt.variantWrapper","shared.vt.cyAndErrorPatterns","shared.rel.stRelationshipId","shared.rel.resolveAgainstRels","shared.rel.attributeCatalog","shared.rel.contextTypedKind","shared.rel.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Variant types and explicit relationship IDs

**What a viewer does with it:** type-dispatch every `vt:*` child used by custom and extended properties, and resolve every `r:id` / `r:embed` / sibling attribute against the owning part's `.rels`. There is no standalone variant-types part.

## Variant vocabulary

The File Properties Variant Types live in `officeDocument/docPropsVTypes`. Extended properties import the vector and blob wrappers; custom properties import the full choice of scalars, composites, and OLE envelopes.

### Integers

Signed: `i1` (`xsd:byte`), `i2` (`xsd:short`), `i4` (`xsd:int`), `i8` (`xsd:long`), `int` (also `xsd:int`). Unsigned: `ui1`, `ui2`, `ui4`, `ui8`, `uint` with the matching unsigned XML Schema widths. `int` / `uint` may appear as array members and as custom-property children, but they are not vector base types.

### Floats, decimal, currency

`r4` is `xsd:float`, `r8` is `xsd:double`, `decimal` is `xsd:decimal` (array and scalar only). `cy` is a currency string: optional space, digits, a period, **exactly four** fraction digits, optional space. Keep `cy` as a four-fraction decimal; do not coerce it to binary float.

### Strings and `_xHHHH_`

`lpstr`, `lpwstr`, and `bstr` are all `xsd:string` in XML. Code points that XML 1.0 cannot carry are stored as `_xHHHH_`. A stored text that already looks like an escape is written with the leading underscore encoded as `_x005F_`. Unescape after reading. `lpstr` versus `lpwstr` is not a distinct encoding in the XML form.

### Date and file time

`date` and `filetime` are both `xsd:dateTime`. ECMA cites RFC 3339; Office writers follow ISO 8601 for the XML Schema lexical space. `date` is an array base type; `filetime` is a vector base type.

### Sentinels, boolean, error, class ID

- `empty`: no attributes, children, or text.
- `null`: a null sentinel. Office often writes a start/end pair with whitespace.
- `bool`: `xsd:boolean`.
- `error`: `0x` plus eight hex digits (`ST_Error`). The schema allows surrounding space and A–Z; Office forbids space and limits letters to A–F.
- `clsid`: braced `ST_Guid`. Office rejects surrounding space.

### Binary and OLE envelopes

All of `blob`, `oblob`, `stream`, `ostream`, `storage`, `ostorage` are `xsd:base64Binary` in markup.

- `blob`: 32-bit length counting only the following bytes, then that payload. Length 0 is empty.
- `oblob`: same prefix; payload is a class identifier plus initialization bytes (ostream layout).
- `stream` / `ostream`: structured-storage stream; `ostream` starts with a class identifier.
- `storage` / `ostorage`: structured storage. `ostorage` must hold a loadable object. Office requires a compound-file image for both.

`vstream` is stream bytes plus a `version` GUID. The schema marks `version` optional; Office requires it.

A clipboard-format `cf` member is **not** in the 5th-edition vocabulary. Do not look for `vt:cf`.

### Vector

Required `baseType` (`ST_VectorBaseType`) and `size` (`xsd:unsignedInt`). Children must be uniform and should match `size`. Allowed bases cover `variant` wrappers, signed and unsigned integers through `i8`/`ui8` (not `int`/`uint`), both binary floats, `lpstr`/`lpwstr`/`bstr`, `date`/`filetime`, `bool`, `cy`, `error`, and `clsid`. Not allowed: `int`, `uint`, `decimal`, sentinels, OLE binaries.

### Array

Required `baseType` (`ST_ArrayBaseType`), `lBounds`, and `uBounds`. Compared with vectors, arrays gain `int`, `uint`, and `decimal`, and lose `i8`, `ui8`, the LPSTR-style strings, `filetime`, and `clsid`.

Annex A types the bounds as `xsd:int`, but the prose and Office files use a comma-separated integer per dimension. Split on commas. Rank is the length of each list.

Children fill with the **first index moving fastest**. Unfilled cells stay null; nothing is defaulted.

### `variant` wrapper

Exactly one nested `vt:*` child. Legal as a slot of a vector or array whose `baseType` is `variant`, so a homogeneous container can still carry mixed inner types.

## Office Document Relationships

The `officeDocument/relationships` vocabulary exists only to declare explicit-relationship attributes and `ST_RelationshipId`. It is not a part.

`ST_RelationshipId` is a string that names `Relationship/@Id` in the **owning part's** `.rels`. The simple type does not encode the relationship kind; the parent element does. Office caps the token at 255 characters and treats it as an XML Schema ID.

Resolve the token only in that source part's relationships item, then check that `Type` matches what the parent requires. `TargetMode` comes from the `Relationship`, not from the token. A hit with the wrong `Type` is a broken explicit relationship.

### Attribute catalog

Unprefixed names, typically bound with an `r:` prefix:

`id`, `embed`, `link`, `dm`, `lo`, `qs`, `cs`, `blip`, `pict`, `href`, `topLeft`, `topRight`, `bottomLeft`, `bottomRight`.

`dm`, `lo`, `qs`, `cs`, and `blip` default to empty, meaning "no relationship". `id` is the general pointer (sheets, headers, hyperlinks, drawings). `embed` versus `link` distinguishes contained versus linked media.

## Viewer checklist

1. Dispatch a property or vector child by its `vt:` local name.
2. Unescape `_xHHHH_` on strings. Keep `cy` at four fraction digits. Parse `error` as `0x` plus eight hex digits.
3. Walk vectors by `baseType` and child count. Walk arrays first-index-fastest using comma-split bounds.
4. Decode blob/oblob length prefixes. Hand storage/ostorage to a compound-file reader.
5. Resolve every `r:id`, `r:embed`, `r:link`, and sibling against the owning part's `.rels`, then verify `Type`.
