---
id: "odf/settings-metadata"
title: "ODF metadata, application settings, compatibility flags, and default styles"
format: "OpenDocument Text"
elements: ["office:meta","meta:user-defined","meta:document-statistic","office:settings","style:default-style","config:config-item-set","text:meta"]
facts: ["odf.meta.part","odf.settings.part","odf.defaultStyle","odf.compat.config","odf.meta.readOnly","odf.meta.coreElements","odf.meta.documentStatistic","odf.meta.userDefined","odf.settings.configItemSets","odf.package.officeVersion","odf.meta.manifestRdf","odf.settingsMeta.viewer","odf.package.singleXmlDocument"]
tests: ["corpus/odt/t26-doc-defaults-meta.odt"]
written_from: "facts only (no spec text in writer context)"
---

# ODF metadata, settings, and default styles

**What a viewer does with it:** pull metadata from `/meta.xml` (or inline `office:document/office:meta` in flat XML files), resolve `style:default-style` as the base of each family cascade, tolerate unfamiliar keys in `settings.xml`, and handle packaged and single-XML documents uniformly.

## Package versions, single-XML files, and metadata (`meta.xml`, `manifest.rdf`)

ODF 1.2, 1.3, and 1.4 share identical core XML namespace URIs (`@office:version` `"1.2"`, `"1.3"`, or `"1.4"` on `office:document-content`, `office:document-styles`, `office:document-meta`, `office:document-settings`, and `office:document`). Viewers handle 1.3 and 1.4 packages uniformly while applying ODF foreign-extension rules.

Flat single-XML ODF files (`.fodt`, `.fods`, `.fodp`) consolidate the entire document under root `office:document` (requiring `@office:mimetype` and `@office:version`) with no ZIP container or `META-INF/manifest.xml`, bundling `office:meta`, `office:settings`, `office:scripts`, `office:font-face-decls`, `office:styles`, `office:automatic-styles`, `office:master-styles`, and `office:body` alongside inline base64 `office:binary-data` payloads.

`/meta.xml` (`office:document-meta/office:meta`) stores:

- **Descriptive & authorship tags:** `dc:title`, `dc:description`, `dc:subject`, `dc:language`, `meta:keyword`, `meta:generator`, `meta:initial-creator` (original author) vs `dc:creator` (latest modifier), `meta:creation-date` vs `dc:date` (ISO 8601 dateTime), `meta:editing-cycles`, and `meta:editing-duration` (`PnDTnHnMnS`).
- **Cached statistics (`meta:document-statistic`):** `meta:cell-count`, `meta:character-count`, `meta:draw-count`, `meta:frame-count`, `meta:image-count`, `meta:non-whitespace-character-count`, `meta:object-count`, `meta:ole-object-count`, `meta:page-count`, `meta:paragraph-count`, `meta:row-count`, `meta:sentence-count`, `meta:syllable-count`, `meta:table-count`, and `meta:word-count` for info panels and static `text:page-count`/`text:word-count` snapshots.
- **Custom properties (`meta:user-defined`):** `@meta:name` and `@meta:value-type` (`string` default, `float`, `date`, `time`, `boolean`), resolved inline by `text:user-defined[@text:name]`.

Metadata never renders in body text unless referenced by fields such as `text:title` or `text:creator`. `/manifest.rdf` (`application/rdf+xml` in `META-INF/manifest.xml`) links `pkg:Document` / `pkg:MetadataFile` RDF graphs to `@xml:id` nodes, while `text:meta` and `text:meta-field` carry inline RDFa attributes (`xhtml:about`, `xhtml:property`, `xhtml:content`, `xhtml:datatype`) without disrupting inline text output.

## Application settings and default styles

`/settings.xml` (`office:document-settings/office:settings`) groups typed `config:config-item` entries (`boolean`, `short`, `int`, `long`, `double`, `string`, `base64Binary`) inside `config:config-item-set`, `config:config-item-map-indexed`, and `config:config-item-map-named`. `ooo:view-settings` holds `ZoomType`, `ZoomFactor`, and `VisibleAreaTop`/`Left`/`Width`/`Height`; `ooo:configuration-settings` stores LibreOffice compatibility booleans (`AddParaTableSpacing`, `UseFormerLineSpacing`, `TabsRelativeToIndent`, `InvertBorderSpacing`, `CollapseEmptyCellPara`, `ClippedPictures`, `BackgroundParaOverDrawings`).

`style:default-style` inside `office:styles` supplies per-`style:family` defaults underneath every named style and `style:parent-style-name` chain.

## Viewer checklist

- Resolve `style:default-style` for each `style:family` before walking `style:parent-style-name` chains.
- Read zoom/compatibility flags from `settings.xml` while ignoring unfamiliar `config-item` keys.
- Read title/creator/user-defined metadata from `/meta.xml` only when surfacing info panels or resolving inline fields.
