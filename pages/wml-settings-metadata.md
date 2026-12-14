---
id: "wml/settings-metadata"
title: "Word settings, compatibility modes, document metadata, and style defaults"
format: "OOXML WordprocessingML"
elements: ["w:settings","w:compat","w:compatSetting","w:defaultTabStop","w:view","w:attachedTemplate","w:docDefaults","w:style","dc:title"]
facts: ["wml.docProps.core","wml.docProps.app","wml.settings.part","wml.compat.mode","wml.styles.docDefaults","wml.styles.defaultFlag","wml.docProps.coreDetails","wml.docProps.appStats","wml.docProps.customVt","wml.settings.layoutFlags","wml.compat.legacyFlags","wml.settings.viewAndTemplate","wml.settingsMeta.viewer","wml.settings.clrSchemeAndDocVars"]
tests: ["corpus/docx/t26-doc-defaults-meta.docx"]
written_from: "facts only (no spec text in writer context)"
---

# Word settings, metadata, and defaults

**What a viewer does with it:** initialize document-wide flags, theme color remapping, and `w:docVars` from `/word/settings.xml`, seed the formatting cascade with `w:docDefaults` beneath default `w:style[@w:default="1"]` styles, and keep `/docProps/*` metadata separate from page body flow.

## Packaging metadata (`docProps/`)

- **`/docProps/core.xml` (`cp:coreProperties`):** discovered via relationship suffix `metadata/core-properties`. Holds Dublin Core elements (`dc:title`, `dc:subject`, `dc:creator`, `dc:description`, `dc:identifier`, `dc:language`), OPC properties (`cp:category`, `cp:contentStatus`, `cp:keywords`, `cp:lastModifiedBy`, `cp:lastPrinted`, `cp:revision`, `cp:version`), and `dcterms:created` / `dcterms:modified` requiring `xsi:type="dcterms:W3CDTF"` ISO 8601 timestamps.
- **`/docProps/app.xml` (`Properties`):** caches producer info (`Application`, `AppVersion`, `Template`, `Company`, `DocSecurity`) and statistics (`Pages`, `Words`, `Characters`, `CharactersWithSpaces`, `Lines`, `Paragraphs`, `TotalTime`) for document info panels and unpaginated `NUMPAGES`/`NUMWORDS` fallbacks; paginated viewers recompute actual counts.
- **`/docProps/custom.xml` (`Properties/property`):** discovered via `officeDocument/2006/relationships/custom-properties`. Each `property` carries `fmtid` (UUID), `pid` (`>= 2`), case-insensitive `name`, and a variant payload (`vt:lpwstr`, `vt:i4`, `vt:r8`, `vt:bool`, `vt:filetime`) resolved inline by `DOCPROPERTY` fields.

## Document settings, theme mapping, compatibility, and `docDefaults`

`/word/settings.xml` (`w:settings`) holds global layout and compatibility state:

- **Layout & display flags:** `w:defaultTabStop` (defaults to `720` twips when unset or zero), `w:evenAndOddHeaders`, `w:mirrorMargins`, `w:trackRevisions` (existing `w:ins`/`w:del` markup still renders regardless), `w:autoHyphenation` (`w:hyphenationZone`, `w:consecutiveHyphenLimit`), `w:displayBackgroundShape` (must be true for `w:document/w:background` or VML watermarks to paint in print layout), `w:themeFontLang` (`@w:val`, `@w:eastAsia`, `@w:bidi` BCP-47 locales), `w:view/@w:val` (`none`, `print`, `outline`, `masterPages`, `normal`, `web`), and `w:zoom/@w:percent`.
- **Theme mapping, doc variables, and templates:** `w:clrSchemeMapping` (`w:bg1`, `w:t1`, `w:bg2`, `w:t2`, `w:accent1`..`w:accent6`, `w:hyperlink`, `w:followedHyperlink`) remaps WordprocessingML `themeColor` tokens onto DrawingML `a:clrScheme` slots; `w:docVars` stores `w:docVar[@w:name, @w:val]` pairs for `DOCVARIABLE` fields. External `w:attachedTemplate/@r:id` (`TargetMode="External"` in `word/_rels/settings.xml.rels`) must never be fetched automatically by offline/sandboxed viewers even when `w:linkStyles` is set.
- **Compatibility (`w:compat`):** `w:compatSetting[@w:name="compatibilityMode"]` (URI `http://schemas.microsoft.com/office/word`) maps `11` (Word 2003), `12` (Word 2007, default when omitted), `14` (Word 2010), and `15` (Word 2013+), alongside `overrideTableStyleFontSizeAndJustification`, `doNotFlipMirrorIndents`, `enableOpenTypeFeatures`, `differentiateMultirowTableHeaders`, and legacy flags (`w:doNotExpandShiftReturn`, `w:spaceForUL`, `w:ulTrailSpace`, `w:balanceSingleByteDoubleByteWidth`, `w:adjustLineHeightInTable`, `w:useFELayout`).

Inside `/word/styles.xml`, `w:docDefaults` (`w:rPrDefault`, `w:pPrDefault`) establishes base formatting beneath `w:style[@w:default="1"]` per family (paragraph, character, table, numbering) and direct formatting.

## Viewer checklist

- Seed run and paragraph cascades from `w:docDefaults` beneath `w:style[@w:default="1"]` and direct formatting.
- Read `w:evenAndOddHeaders`, `w:trackRevisions`, `w:defaultTabStop`, `w:clrSchemeMapping`, and `w:compat` from `/word/settings.xml` before layout.
- Keep `/docProps/core.xml` and `/docProps/app.xml` outside page body rendering and never auto-fetch external `w:attachedTemplate` links.
