---
id: "odf/text-name-contexts"
title: "ODF text:name scopes for indexes, bookmarks, sections, and field variables"
format: "OpenDocument Text"
elements: ["text:name","text:bookmark","text:reference-mark","text:section","text:variable-decl","text:sequence-decl"]
facts: ["odf.textName.general","odf.textName.indexStructures","odf.textName.bookmarks","odf.textName.referenceMarks","odf.textName.sections","odf.textName.sequenceVariables","odf.textName.documentVariables","odf.textName.userFields","odf.textName.userDefinedMeta","odf.textName.formAndMacroFields","odf.textName.datatypeSplit","odf.textName.viewer"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ODF text:name contexts

**What a viewer does with it:** classify each `text:name` by its parent—unique index or section id, paired bookmark/reference endpoints, forward-declared `variableName` keys, metadata bridges, or form/macro hooks—before resolving hyperlinks, fields, or index refresh jobs.

## Indexes, sections, and anchor names

Index and TOC elements (`text:alphabetical-index`, `text:bibliography`, `text:illustration-index`, `text:object-index`, `text:table-index`, `text:user-index`, `text:table-of-content`, `text:index-title`) require document-unique string `text:name` values (§8.x). `text:section` (§5.4) also uses a unique string `text:name` for section identity.

Point bookmarks (`text:bookmark`, §6.2.1.2) label a zero-width target with string `text:name`. Ranged bookmarks pair `text:bookmark-start` and `text:bookmark-end` (§6.2.1.3–6.2.1.4) on one shared `text:name`, each matching exactly one counterpart. Reference marks mirror that pattern: unique `text:reference-mark` point names (§6.2.2.2) and paired `text:reference-mark-start` / `text:reference-mark-end` strings (§6.2.2.3–6.2.2.4).

## Field variables, user fields, and metadata

`text:sequence-decl` (§7.4.12) declares a unique `variableName` `text:name`; `text:sequence` (§7.4.13) must reference a declared sequence name. Document variables follow the same declare-before-use rule: `text:variable-decl` (§7.4.3) is unique, while `text:variable-set`, `text:variable-get`, and `text:variable-input` (§7.4.4–7.4.6) reuse those `variableName` tokens. User-defined fields repeat the pattern with `text:user-field-decl` (§7.4.8) and `text:user-field-get` / `text:user-field-input` (§7.4.9–7.4.10).

`text:user-defined` (§7.5.6) binds string `text:name` to the `meta:name` on a `meta:user-defined` metadata node. `text:drop-down` (§7.4.16) needs a unique string name per dropdown field; `text:execute-macro` (§7.7.10) stores the macro identifier to run on activation.

## Datatypes and viewer checklist

String datatype (§18.2) covers bookmarks, reference marks, sections, indexes, metadata bridges, drop-downs, and macro fields. `variableName` (§18.3.40) covers sequence and variable/user-field declaration families—apply NCName-style validation only on those hosts.

- Pair bookmark and reference-mark start/end markers on equal `text:name` strings.
- Enforce uniqueness on section and index `text:name` values.
- Walk body markup in document order so variable and user-field uses see a preceding declaration.
- Load `text:user-defined` values from `meta:user-defined` entries with matching `meta:name`.