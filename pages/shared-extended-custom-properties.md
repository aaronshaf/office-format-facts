---
id: "shared/extended-custom-properties"
title: "Extended File Properties and Custom File Properties"
format: "ooxml"
elements: ["Properties","Application","AppVersion","DocSecurity","HeadingPairs","TitlesOfParts","HLinks","DigSig","Pages","Words","property","vt:lpwstr","vt:i4","vt:vector","vt:blob"]
facts: ["shared.ep.packagingPart","shared.ep.propertiesRoot","shared.ep.applicationAndVersion","shared.ep.docSecurity","shared.ep.headingPairs","shared.ep.titlesOfParts","shared.ep.headingTitlesContract","shared.ep.hlinks","shared.ep.digSig","shared.ep.countStatistics","shared.ep.booleanFlags","shared.ep.identityAndTime","shared.cp.packagingPart","shared.cp.propertiesRoot","shared.cp.propertyAttributes","shared.cp.variantChild","shared.cp.linkTarget","shared.cp.oleFmtidPid","shared.ep.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Extended and custom file properties

**What a viewer does with it:** load at most one Extended File Properties part and at most one Custom File Properties part from the package relationships, treat the first as cached producer statistics and flags, and treat the second as a named dictionary of typed values. Neither part participates in page layout.

## Extended File Properties part

- Media type: vendor `officedocument` token `extended-properties+xml`.
- Root `Properties` in the `officeDocument/extendedProperties` vocabulary (PURL-style host).
- Linked from the package-relationship item with an `extendedProperties` suffix. Target is internal.
- At most one per package. Producers often store it as `docProps/app.xml`; find it by relationship type, not by path.
- It has no relationships of its own to other ECMA-376 parts.
- Every child is optional and appears at most once (`xsd:all`). If nothing would be written, omit the part.
- String children encode XML-illegal code points with the `_xHHHH_` form.

### Producer identity

- `Application` is a free string naming the writer.
- `AppVersion` must be two digits, a period, then four digits (`NN.NNNN`). It only qualifies `Application`; it is not a product SKU. Ill-formed tokens fail conformance; missing tokens do not.

### `DocSecurity`

Integer flags:

| Value | Meaning |
| --- | --- |
| 0 | Office writers use this for "none"; the ECMA table omits it |
| 1 | password gate |
| 2 | suggest read-only |
| 4 | require read-only |
| 8 | lock comments |

Office may combine bits. Excel ignores 4 and 8. Mask bits individually.

### Heading pairs and titles

`HeadingPairs` wraps one `vt:vector`. Office requires `baseType="variant"` and a repeating pair: a string (`lpstr` or `lpwstr`) naming a conceptual group, then an `i4` member count. Groups are themes, slide-title lists, sheet kinds, and the like — not OPC parts.

`TitlesOfParts` wraps one `vt:vector` of `lpstr` captions. Office zips that list onto the group sizes in order. The title count must not exceed the sum of the `i4` values. Walk titles sequentially, assigning each group its count. Drop overflow; leave unlabeled slots when titles run short.

### Hyperlink snapshot (`HLinks`)

`HLinks` wraps one variant vector of hyperlinks as of last save. Office stores six variants per link, so `size` is a multiple of six:

0–2. private `i4` fields
3. packed `i4`: low 16 bits = attachment class (0 background graphic … 6 spreadsheet range); high 16 bits = pending action (0 none, 1 replace, 2 detach)
4. `lpwstr` target
5. `lpwstr` location

### Digital signature blob

`DigSig` is a `vt:blob` leftover from signing a binary image of the file. New files should use the OPC signature parts instead. Ignore this blob when validating modern signatures.

### Cached counts

Optional `xsd:int` snapshots: `Pages`, `Words`, `Characters`, `CharactersWithSpaces`, `Lines`, `Paragraphs`, `Slides`, `Notes`, `HiddenSlides`, `MMClips`. They are producer statistics, not live layout. Recompute pagination.

### Flags and identity strings

- `ScaleCrop`: true scales the thumbnail; false crops it.
- `LinksUpToDate`: true if hyperlinks are current.
- `SharedDoc`: several writers share the file; be careful on save. Not a lock.
- `HyperlinksChanged`: this part's hyperlinks were rewritten here only; the next writer must copy them into relationships.
- `HyperlinkBase`: prefix for relative hyperlinks.
- `Template`, `Manager`, `Company`: names.
- `TotalTime`: cumulative edit duration, default unit minutes.
- `PresentationFormat`: intended delivery medium.

## Custom File Properties part

- Media type: vendor `officedocument` token `custom-properties+xml`.
- Root `Properties` in the `officeDocument/customProperties` vocabulary.
- Linked from the package-relationship item with a `customProperties` suffix. Target is internal.
- At most one per package. Common path `docProps/custom.xml`. No outgoing ECMA-376 relationships.
- Children are zero or more `property` elements. Omit the part when the list would be empty.

### `property` attributes

- `fmtid` (required `ST_Guid`): OLE format identifier, braces and 8-4-4-4-12 uppercase hex.
- `pid` (required int): OLE property identifier. Office requires `pid >= 2` and uniqueness with `fmtid`.
- `name` (optional string): user-visible key. Unique among user-defined entries; Office compares without regard to case.
- `linkTarget` (optional string): a Word bookmark, or a spreadsheet table / named cell. When present, the typed child is a cache. On save, replace the cache from the live target if it still exists; otherwise keep the cache and treat the link as broken.

The customary user-defined `fmtid` is the D5CDD505 OLE bag. Office forbids the two reserved OLE bags (summary-info ending `b3d9`, document-summary ending `f9ae`) on custom entries.

### Single typed child

Each `property` has exactly one child from the File Properties Variant Types vocabulary (`vt:i4`, `vt:lpwstr`, `vt:bool`, `vt:filetime`, `vt:r8`, vectors, blobs, and the rest). Two children or none are schema-invalid. For the customary user-defined `fmtid`, Office accepts only `lpwstr`, `i4`, `r8`, `bool`, `filetime`, `empty`, and `lpstr`.

## Viewer checklist

1. Resolve at most one extended part and at most one custom part from the package relationships.
2. Show `Application` / `AppVersion` as metadata; check the `NN.NNNN` shape when `AppVersion` is present.
3. Mask `DocSecurity` bits. Do not drive layout from `Pages` or `Words`.
4. Zip `HeadingPairs` with `TitlesOfParts`. Parse `HLinks` in six-slot records. If `HyperlinksChanged` is true, rebuild relationship targets before trusting `.rels`.
5. Ignore `DigSig` for OPC signature checks.
6. Index custom entries by `name`. Treat `linkTarget` as a cache. When writing, use `pid >= 2` unique within `fmtid`.
