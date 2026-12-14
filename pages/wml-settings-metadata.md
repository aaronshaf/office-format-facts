---
id: "wml/settings-metadata"
title: "Word settings, compatibility modes, document metadata, and style defaults"
format: "OOXML WordprocessingML"
elements: ["w:settings","w:compatSetting","w:defaultTabStop","w:docDefaults","w:style","dc:title"]
facts: ["wml.docProps.core","wml.docProps.app","wml.settings.part","wml.compat.mode","wml.styles.docDefaults","wml.styles.defaultFlag","wml.settingsMeta.viewer"]
tests: ["corpus/docx/t26-doc-defaults-meta.docx"]
written_from: "facts only (no spec text in writer context)"
---

# Word settings, metadata, and defaults

**What a viewer does with it:** initialize document-wide flags from `/word/settings.xml`, seed the formatting cascade with `w:docDefaults` beneath the default `Normal` style, and surface `/docProps/core.xml` metadata separately from page body content.

## Packaging metadata (`docProps/`)

`/docProps/core.xml` carries Dublin Core title, creator, subject, keywords, and timestamps via the core-properties package relationship. `/docProps/app.xml` caches producer summary statistics such as page count and word count; read-only viewers should compute rendered layout directly instead of relying on stale counts.

## Document settings and `docDefaults`

`/word/settings.xml` sets package-wide controls including `w:defaultTabStop` (defaulting to 720 twips when omitted or zero), `w:evenAndOddHeaders`, `w:trackRevisions`, `w:zoom`, and `w:compatSetting[@w:name="compatibilityMode"]` (mode >= 15 selects modern Word spacing rules; confirmation queued).

Inside `/word/styles.xml`, `w:docDefaults` provides baseline `w:rPrDefault` and `w:pPrDefault` attributes beneath any `w:style[@w:default="1"]` paragraph, character, table, or numbering defaults.

## Viewer checklist

- Seed run and paragraph cascades from `w:docDefaults` before resolving `Normal` or named styles.
- Read `w:evenAndOddHeaders` and `w:defaultTabStop` from `/word/settings.xml`.
- Keep `/docProps/core.xml` metadata outside the page body stream.
