---
id: "wml/modern-sdt-conflicts-settings"
title: "Content control extensions, co-authoring conflict markup, and settings identifiers (MS-DOCX §2.1–§2.6, §2.11, §2.13)"
format: "ooxml"
facts: ["wml.docxExt.stylesWithEffectsPart","wml.docxExt.settingsExtensionElements","wml.docxExt.anchorIdAndNoSpellErr","wml.docxExt.sectPrFootnoteColumns","wml.docxExt.sdtPrExtensionChildren","wml.docxExt.conflictInsDelWrappers","wml.docxExt.customXmlConflictRanges","wml.docxExt.conflictModeSetting","wml.docxExt.imageSaveSettings","wml.docxExt.docIdPair","wml.docxExt.entityPickerBinding","wml.docxExt.chartTrackingRefBased","wml.docxExt.webExtensionCreatedVsLinked","wml.docxExt.sdtAppearanceValues","wml.docxExt.repeatingSectionBinding","wml.docxExt.w15DataBindingRichText","wml.docxExt.storeItemChecksum","wml.docxExt.formattingAllowedLock"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Content control extensions, co-authoring conflict markup, and settings identifiers

**What a viewer does with it:** read the optional styles copy, honor the settings flags that steer chart, image, and co-authoring behavior, place conflicting co-author spans as tracked changes when there is no native conflict view, and bind structured document tags (content controls) to custom XML, including repeating sections, appearance, web-extension links, and content-lock formatting.

## Parts

| Part | Role | Facts |
|------|------|-------|
| `stylesWithEffects` | Snapshot of the Style Definitions part; a package holds at most two | `wml.docxExt.stylesWithEffectsPart` |

The content type, relationship type, and target of this part are not stated in the cached MS-DOCX section 2.1.1 text, so this page does not give them. Check them against MS-OI29500 or Word output before writing the part.

## Settings and paragraph or object identifiers

- **Settings children** from the `w15` (2012) and `w14` (2010) namespaces are listed in `wml.docxExt.settingsExtensionElements`. Each prefix must be declared in an Ignorable list. The `docId` element appears in both namespaces with different value types.
- **`w15:chartTrackingRefBased`** (`wml.docxExt.chartTrackingRefBased`): a boolean choosing whether datapoint formatting and data labels follow their reference or their position in the chart.
- **`w14:defaultImageDpi`** and **`w14:discardImageEditingData`** (`wml.docxExt.imageSaveSettings`): the save resolution is a `val` of `CT_DefaultImageDpi` and is ignored for images that carry their own local DPI or when automatic picture compression is off. The discard flag, when on, stores the cropped result rather than the full original.
- **`w14:conflictMode`** (`wml.docxExt.conflictModeSetting`): records that conflicts were being resolved when the file was saved. It does not list the remaining conflicts.
- **`w14:docId`** is a long hex scope for paragraph identifiers, and **`w15:docId`** is a braced GUID that names a family of documents with a common origin (`wml.docxExt.docIdPair`). Paragraphs that share a `w14:docId`, `paraId`, and `textId` should carry identical text.
- **`w14:anchorId`** on `w:object` and `w:pict`, and **`w14:noSpellErr`** on `w:p` (`wml.docxExt.anchorIdAndNoSpellErr`). The second is a spell-check status hint, not content.
- **`w15:footnoteColumns`** on `w:sectPr` (`wml.docxExt.sectPrFootnoteColumns`): a non-zero count sets the number of columns in that section's footnote area. Zero or absent follows the page's body columns.

## Structured document tag properties

`wml.docxExt.sdtPrExtensionChildren` lists the extension children allowed on `w:sdtPr`:

| Namespace | Children |
|-----------|----------|
| `w14` | `entityPicker`, `checkbox` |
| `w15` | `repeatingSection`, `repeatingSectionItem`, `appearance`, `color`, `dataBinding`, `webExtensionsLinked` (spelling as written in §2.2.3), `webExtensionCreated` |

The linked flag is spelled `webExtensionsLinked` in §2.2.3 and `webExtensionLinked` in its element definition. Accept both.

**Appearance** (`wml.docxExt.sdtAppearanceValues`): `w15:appearance` takes one `val`. `boundingBox` draws a frame or shading when a cue is needed, `tags` keeps the delimiters visible, and `hidden` draws nothing.

**Repeating sections** (`wml.docxExt.repeatingSectionBinding`): a `w15:repeatingSection` holds only `w15:repeatingSectionItem` controls at block, row, or cell level. `sectionTitle` gives a display name. `doNotAllowInsertDeleteSection` blocks adding or removing items, except as needed to keep the item count equal to the number of XML elements the binding matches.

**Web extension binding** (`wml.docxExt.webExtensionCreatedVsLinked`): `w15:webExtensionCreated` means the control was created by and is bound to a web extension. `w15:webExtensionLinked` means only that it is bound. When both are present, created wins and linked is ignored. Neither is set by default.

**Entity picker** (`wml.docxExt.entityPickerBinding`): `w14:entityPicker` on a text-compatible control with a `dataBinding`. It requires two customXml parts, one for the metadata-properties namespace and one holding an XML Schema for the content-type namespace. The schema fixes the system instance, entity namespace, entity name, and field. The picker writes an instance identifier to a sibling element and any extra field values to further siblings. Those sibling names are packed into one escaped string.

**Content lock formatting** (`wml.docxExt.formattingAllowedLock`): `w16sdtfl:formattingAllowed` (2024 namespace) restricts a content-locked control to formatting edits when on. It applies only together with `contentLocked` or `sdtContentLocked`.

## Data binding

- **`w15:dataBinding`** (`wml.docxExt.w15DataBindingRichText`): behaves like the standard binding for plain content. For rich-text controls, the bound XML element stores an escaped string containing a flattened WordprocessingML fragment, which must be unescaped and parsed.
- **`w16sdtdh:storeItemChecksum`** (`wml.docxExt.storeItemChecksum`, 2020 namespace): a base64 CRC of the uncompressed, unencrypted bytes of the bound custom XML part, computed with `MsoCrc32Compute`. Comparing it with a fresh value is a reasonable staleness test. That use is inferred, not stated by the spec.

## Co-authoring conflict markup

Conflict spans are marked with `w14` elements that a consumer may show as tracked changes:

| Element | Shape | Covers |
|---------|-------|--------|
| `w14:conflictIns` / `w14:conflictDel` (run level) | `CT_RunTrackChange` | Inline content inserted or deleted in conflict |
| `w14:conflictIns` / `w14:conflictDel` (object level) | `CT_TrackChange` | A parent object (paragraph, row, cell, and similar) inserted or deleted in conflict |
| `w14:customXmlConflictInsRangeStart` / `DelRangeStart` | `CT_TrackChange` | Start of a span of custom XML markup changed in conflict |
| `w14:customXmlConflictInsRangeEnd` / `DelRangeEnd` | `CT_Markup` | End of that span |

The custom XML range markers may be ignored. Detail is in `wml.docxExt.conflictInsDelWrappers` and `wml.docxExt.customXmlConflictRanges`.

## Gaps and verification

- **Stored part metadata:** content type, relationship type, and target for `stylesWithEffects` are missing from the cached spec text (see the Parts section above).
- **Element spelling:** the linked flag is spelled two ways in the spec text.
- **Conflict flag meaning:** the conflict-mode fact is marked inferred. The spec only says that the flag is true when a resolution was in progress.
- **Checksum use:** the staleness reading of `storeItemChecksum` is an inference.
- **Section numbering in the existing set:** `wml/modern-extensions-subparts` cites §2.6.1.1–§2.6.1.8 for the text-effect elements. In this spec those section numbers belong to checkbox and the conflict elements, so the citation there should be checked.
