---
id: "odf/text-database-fields"
title: "ODF text database fields (ODF 1.4 Part 3 §7.6)"
format: "ODF 1.4 Schema"
elements: ["text:database-display","text:database-next","text:database-row-select","text:database-row-number","text:database-name","form:connection-resource"]
facts: ["odf.dbFields.selectionAndCurrentRow","odf.dbFields.inlineParentContexts","odf.dbFields.childAndCharacterDataModel","odf.dbFields.connectionResource","odf.dbFields.databaseDisplay","odf.dbFields.databaseNext","odf.dbFields.databaseRowSelect","odf.dbFields.databaseRowNumber","odf.dbFields.rowNumberDatabaseVsSelection","odf.dbFields.databaseNameElement","odf.dbFields.dataSourceTargetAttrs","odf.dbFields.tableTypeEnum","odf.dbFields.columnNameAttr","odf.dbFields.conditionSyntaxAndSemantics","odf.dbFields.displayDataStyleName","odf.dbFields.rowNumberFormattingAttrs","odf.dbFields.viewerGuidance"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ODF text database fields

**What a viewer does with it:** paint the cached inline text stored in the output-producing database fields, draw nothing for the two cursor-control fields, and never open a database connection.

## Concepts

Database fields work on a *current selection* (the rows of one table or one query result, fetched once per document and data source) and a *current row* inside it. Field elements either display data from the current row or move the row cursor.

## Elements

| Element | Role | Cached text? |
|---------|------|--------------|
| `text:database-display` | shows one column of the current row | yes |
| `text:database-next` | moves to the following row, optionally gated by `text:condition` | no |
| `text:database-row-select` | jumps to the row given by `text:row-number`, gated by `text:condition` | no |
| `text:database-row-number` | shows the database-level row number | yes |
| `text:database-name` | shows database and table labels of the last used table | yes |

All five are inline and may sit in `text:a`, `text:h`, `text:meta`, `text:meta-field`, `text:p`, `text:ruby-base`, or `text:span`. Each may hold a single `form:connection-resource` child, whose `xlink:href` locates the source database; that child is empty.

## Shared attributes

- `text:database-name` (attribute) and `text:table-name` name the source database and the table, query, or command text.
- `text:table-type` selects how `text:table-name` is read: `table`, `query`, or `command` (raw SQL, so treat as untrusted text).
- The element `text:database-name` shares its qualified name with the attribute; dispatch on context.

## Per-element attributes

- `text:database-display`: `text:column-name` and `style:data-style-name`.
- `text:database-next` and `text:database-row-select`: `text:condition`; the latter also `text:row-number`.
- `text:database-row-number`: `text:value`, `style:num-format`, `style:num-letter-sync`.

`text:value` (database row) and `text:row-number` (position within the selection) are both non-negative integers but can differ after filtering or sorting; do not mix them.

## Viewer checklist

- Render inline character data of display, row-number, and name fields; ignore the connection child.
- Emit nothing for next and row-select.
- Never follow `xlink:href`, load drivers, or run `command` text.
- Fall back to `text:value` formatted with `style:num-format` only when cached text is empty.
