---
id: "odf/settings-metadata"
title: "ODF metadata, application settings, compatibility flags, and default styles"
format: "OpenDocument Text"
elements: ["office:meta","meta:user-defined","meta:document-statistic","office:settings","style:default-style","config:config-item-set","text:meta"]
facts: ["odf.meta.part","odf.settings.part","odf.defaultStyle","odf.compat.config","odf.meta.readOnly","odf.meta.coreElements","odf.meta.documentStatistic","odf.meta.userDefined","odf.settings.configItemSets","odf.package.officeVersion","odf.meta.manifestRdf","odf.settingsMeta.viewer"]
tests: ["corpus/odt/t26-doc-defaults-meta.odt"]
written_from: "facts only (no spec text in writer context)"
---

# ODF metadata, settings, and default styles

**What a viewer does with it:** pull document metadata from `meta.xml`, resolve `style:default-style` as the root of every style chain, and tolerate unfamiliar producer keys inside `settings.xml`.

## Package metadata, RDF graphs, and version handling

`/meta.xml` holds Dublin Core and ODF metadata inside `office:meta`, distinguishing `meta:initial-creator` vs `dc:creator`, `meta:creation-date` vs `dc:date`, `meta:editing-cycles`/`meta:editing-duration`, `meta:document-statistic` counts (`meta:page-count`, `meta:word-count`, etc.), and typed `meta:user-defined` properties (`string`, `float`, `date`, `time`, `boolean`). Metadata values do not render in body text unless referenced by inline fields (`text:title`, `text:creator`, `text:user-defined`). Companion `/manifest.rdf` (`application/rdf+xml`) binds `pkg:MetadataFile` RDF graphs to `@xml:id` targets, while `text:meta` and `text:meta-field` carry inline RDFa attributes. Document root elements declare `@office:version` (`"1.3"` or `"1.4"`), sharing core namespaces so viewers accept both versions while skipping unknown extensions.

## Application settings and compatibility flags

`/settings.xml` stores typed `config:config-item` entries (`boolean`, `short`, `int`, `long`, `double`, `string`, `base64Binary`) inside `config:config-item-set` and map containers, separating view geometry (`ooo:view-settings` zoom and visible area) from LibreOffice layout compatibility booleans (`ooo:configuration-settings` such as `AddParaTableSpacing`, `UseFormerLineSpacing`, `TabsRelativeToIndent`, `InvertBorderSpacing`). Viewers should read recognized flags without failing on unknown config entries.

## Default styles

`style:default-style` inside `office:styles` supplies base paragraph, text, graphic, and table attributes whenever a named style and its `style:parent-style-name` chain leave a property unset.

## Viewer checklist

- Initialize each style family from `style:default-style` prior to walking parent chains.
- Ignore unrecognized entries in `settings.xml` while parsing zoom or compatibility toggles.
- Read title and creator fields from `/meta.xml`.
