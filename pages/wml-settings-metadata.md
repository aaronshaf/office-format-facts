---
id: "wml/settings-metadata"
title: "Word settings, compatibility modes, document metadata, and style defaults"
format: "OOXML WordprocessingML"
elements: ["w:settings","w:compat","w:compatSetting","w:defaultTabStop","w:view","w:attachedTemplate","w:docDefaults","w:style","dc:title"]
facts: ["wml.docProps.core","wml.docProps.app","wml.settings.part","wml.compat.mode","wml.styles.docDefaults","wml.styles.defaultFlag","wml.docProps.coreDetails","wml.docProps.appStats","wml.docProps.customVt","wml.settings.layoutFlags","wml.compat.legacyFlags","wml.settings.viewAndTemplate","wml.settingsMeta.viewer"]
tests: ["corpus/docx/t26-doc-defaults-meta.docx"]
written_from: "facts only (no spec text in writer context)"
---

# Word settings, metadata, and defaults

**What a viewer does with it:** initialize document-wide flags from `/word/settings.xml`, seed the formatting cascade with `w:docDefaults` beneath the default `Normal` style, and surface `/docProps/core.xml` metadata separately from page body content.

## Packaging metadata (`docProps/`)

`/docProps/core.xml` carries Dublin Core properties (`dc:title`, `dc:subject`, `dc:creator`), OPC properties (`cp:lastModifiedBy`, `cp:revision`, `cp:keywords`), and `dcterms:W3CDTF` timestamps (`dcterms:created`, `dcterms:modified`). `/docProps/app.xml` caches producer identity (`Application`, `AppVersion`, `Template`) and summary statistics (`Pages`, `Words`, `Paragraphs`, `TotalTime`); paginated viewers compute rendered layout directly rather than relying on stale counts. Optional `/docProps/custom.xml` stores typed variant custom properties (`vt:lpwstr`, `vt:i4`, `vt:r8`, `vt:bool`, `vt:filetime`) keyed by `@name` for `DOCPROPERTY` fields.

## Document settings, compatibility, and `docDefaults`

`/word/settings.xml` sets package-wide viewer and layout controls including `w:defaultTabStop` (default 720 twips when omitted or zero), `w:evenAndOddHeaders`, `w:mirrorMargins`, `w:trackRevisions`, `w:autoHyphenation`, `w:displayBackgroundShape`, `w:themeFontLang`, `w:view/@w:val` (`print`, `web`, `outline`, etc.), `w:zoom`, and external `w:attachedTemplate/@r:id` (which offline viewers must not fetch automatically even with `w:linkStyles`). Under `w:compat`, `compatibilityMode` maps `11`/`12`/`14`/`15` (defaulting to `12` when omitted; confirmation queued), alongside legacy layout toggles (`w:doNotExpandShiftReturn`, `w:useFELayout`, `w:spaceForUL`, `w:ulTrailSpace`, `w:balanceSingleByteDoubleByteWidth`).

Inside `/word/styles.xml`, `w:docDefaults` provides baseline `w:rPrDefault` and `w:pPrDefault` attributes beneath any `w:style[@w:default="1"]` paragraph, character, table, or numbering defaults.

## Viewer checklist

- Seed run and paragraph cascades from `w:docDefaults` before resolving `Normal` or named styles.
- Read `w:evenAndOddHeaders` and `w:defaultTabStop` from `/word/settings.xml`.
- Keep `/docProps/core.xml` metadata outside the page body stream.
