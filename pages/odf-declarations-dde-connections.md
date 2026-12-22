---
id: "odf/declarations-dde-connections"
title: "ODF document declarations, DDE, and event listeners (ODF 1.4 Part 3 §5.7, §8.8.3, §14.5, §14.7)"
format: "ODF 1.4 Schema"
elements: ["text:variable-decls","text:variable-decl","text:user-field-decls","text:user-field-decl","text:sequence-decls","text:sequence-decl","text:dde-connection","text:alphabetical-index-auto-mark-file","text:dde-connection-decls","text:dde-connection-decl","table:dde-links","table:dde-link","office:dde-source","office:event-listeners","script:event-listener"]
facts: ["odf.declarationsDde.documentDeclarationList","odf.declarationsDde.fieldDeclarationContainers","odf.declarationsDde.alphabeticalIndexAutoMarkFile","odf.declarationsDde.ddeConnectionGeneralRules","odf.declarationsDde.ddeConnectionDeclElements","odf.declarationsDde.ddeSourceAndTableLink","odf.declarationsDde.inlineDdeConnectionField","odf.declarationsDde.eventListenerTableModel","odf.declarationsDde.scriptEventListenerElement","odf.declarationsDde.eventTypesAndMacroLocation","odf.declarationsDde.viewerGuidance"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ODF document declarations, DDE, and event listeners

**What a viewer does with it:** read declaration blocks before body content, show DDE fields and links from cached text when live refresh is unavailable, and skip event listener execution while preserving macro bindings.

## Document declarations (§5.7)

Before main content, documents may carry:

| Declaration | Purpose |
|-------------|---------|
| `text:variable-decl` | simple variables |
| `text:user-field-decl` | user-defined fields |
| `text:sequence-decl` | sequence counters |
| `text:dde-connection` | DDE field or section hook |
| `text:alphabetical-index-auto-mark-file` | external term list for auto index marks |

In the schema, variable, user, and sequence declarations are grouped under `text:variable-decls`, `text:user-field-decls`, and `text:sequence-decls` respectively. Those wrappers share parents with other office roots and page headers or footers.

`text:alphabetical-index-auto-mark-file` is empty, carries `xlink:href` and `xlink:type`, and points at an auto mark file whose format is implementation-defined.

## DDE connections (§14.7)

A DDE connection names application, file, and command parameters, requires a unique name, and records whether updates are automatic. Content that relies on DDE must still embed displayable fallback data, and consumers should preserve connection metadata even when DDE is unsupported.

Text documents declare connections in `text:dde-connection-decls` / `text:dde-connection-decl` (`office:name`, `office:dde-application`, `office:dde-topic`, `office:dde-item`, `office:automatic-update`). Several inline `text:dde-connection` fields can share one declaration name.

`office:dde-source` appears under `table:table` (table linked via DDE), `text:section` (section linked via DDE), or inside `table:dde-link` (spreadsheet formula links). A `table:dde-link` pairs `office:dde-source` with a cache `table:table` whose cell attributes may hold values while cells stay empty.

Inline `text:dde-connection` fields use `text:connection-name` and keep character data as the last-known value when the link cannot be reached.

## Event listener tables (§14.5)

`office:event-listeners` holds one row per binding. `script:event-listener` attaches macros or scripts; `presentation:event-listener` covers presentation actions.

`script:event-listener` attributes include `script:event-name`, `script:language`, `script:macro-name`, and xlink actuation attributes. Event type strings are implementation-defined. Macro code may be named with `script:macro-name` or referenced through `xlink:href`, depending on language.

## Viewer checklist

- Parse declaration wrappers before resolving inline fields or generated indexes.
- Render DDE-backed content from stored text or cached table cell attributes when live DDE is absent.
- Keep DDE declaration and source elements for round-trip even if refresh is unsupported.
- Do not run macros from listener tables during passive display.
- Treat `script:event-name` values as opaque, implementation-specific identifiers.