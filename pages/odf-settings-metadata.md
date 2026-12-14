---
id: "odf/settings-metadata"
title: "ODF metadata, application settings, compatibility flags, and default styles"
format: "OpenDocument Text"
elements: ["office:meta","office:settings","style:default-style","config:config-item-set"]
facts: ["odf.meta.part","odf.settings.part","odf.defaultStyle","odf.compat.config","odf.meta.readOnly","odf.settingsMeta.viewer"]
tests: ["corpus/odt/t26-doc-defaults-meta.odt"]
written_from: "facts only (no spec text in writer context)"
---

# ODF metadata, settings, and default styles

**What a viewer does with it:** pull document metadata from `meta.xml`, resolve `style:default-style` as the root of every style chain, and tolerate unfamiliar producer keys inside `settings.xml`.

## Package metadata and settings

`/meta.xml` holds Dublin Core and ODF statistics inside `office:meta`. Its values do not render in body text unless referenced by inline metadata fields such as title or author fields.

`/settings.xml` stores named `config:config-item-set` blocks covering zoom hints and LibreOffice compatibility booleans under `ooo:configuration-settings`. Viewers should read recognized flags without failing on unknown config entries.

## Default styles

`style:default-style` inside `office:styles` supplies base paragraph, text, graphic, and table attributes whenever a named style and its `style:parent-style-name` chain leave a property unset.

## Viewer checklist

- Initialize each style family from `style:default-style` prior to walking parent chains.
- Ignore unrecognized entries in `settings.xml` while parsing zoom or compatibility toggles.
- Read title and creator fields from `/meta.xml`.
