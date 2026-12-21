---
id: "odf/database-schema-definition"
title: "ODF database schema definition (ODF 1.4 Part 3 §12.36–§12.48)"
format: "ODF 1.4 Schema"
elements: ["db:schema-definition","db:table-definitions","db:table-definition","db:column-definitions","db:column-definition","db:keys","db:key","db:key-columns","db:key-column","db:indices","db:index","db:index-columns","db:index-column"]
facts: ["odf.dbSchemaDef.nestingHierarchy","odf.dbSchemaDef.tableDefinitionElement","odf.dbSchemaDef.columnDefinitionElement","odf.dbSchemaDef.columnSqlDataTypeEnum","odf.dbSchemaDef.columnConstraintsAndNumericBounds","odf.dbSchemaDef.columnDefaultValueAttributes","odf.dbSchemaDef.keyElementAndTypeEnum","odf.dbSchemaDef.foreignKeyRulesAndKeyColumns","odf.dbSchemaDef.indicesAndIndexColumns","odf.dbSchemaDef.viewerGuidance"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ODF database schema definition

**What a viewer does with it:** ignore the `db:schema-definition` subtree when displaying text, spreadsheet, or presentation documents; it stores passive catalog metadata for database front-ends and must never trigger SQL execution.

## Concepts

Under `office:database`, an optional `db:schema-definition` branch records the logical structure of relational tables, columns, keys, and indexes. Seven attribute-free wrapper elements organize the tree, while individual table, column, key, and index entries hold descriptive attributes. None of these nodes carry visual document flow or live executable commands.

## Elements

| Element | Parent | Role |
|---------|--------|------|
| `db:schema-definition` | `office:database` | Attribute-free root wrapping only `db:table-definitions` |
| `db:table-definitions` | `db:schema-definition` | Attribute-free list of `db:table-definition` entries |
| `db:table-definition` | `db:table-definitions` | Declares one table or view; wraps `db:column-definitions`, `db:keys`, and `db:indices` |
| `db:column-definitions` | `db:table-definition` | Attribute-free list of `db:column-definition` leaves |
| `db:column-definition` | `db:column-definitions` | Empty leaf describing one column's SQL type, bounds, flags, and optional default |
| `db:keys` | `db:table-definition` | Attribute-free list of `db:key` entries |
| `db:key` | `db:keys` | Declares a primary, unique, or foreign key; wraps `db:key-columns` |
| `db:key-columns` | `db:key` | Attribute-free list of `db:key-column` leaves |
| `db:key-column` | `db:key-columns` | Empty leaf naming one column participating in a key |
| `db:indices` | `db:table-definition` | Attribute-free list of `db:index` entries |
| `db:index` | `db:indices` | Declares one table index; wraps `db:index-columns` |
| `db:index-columns` | `db:index` | Attribute-free list of `db:index-column` leaves |
| `db:index-column` | `db:index-columns` | Empty leaf naming an indexed column and its sort direction |

`db:column-definition`, `db:key-column`, and `db:index-column` permit no child elements. All seven container wrappers (`db:schema-definition`, `db:table-definitions`, `db:column-definitions`, `db:keys`, `db:key-columns`, `db:indices`, and `db:index-columns`) carry no attributes.

## Attributes

### `db:table-definition`

- `db:catalog-name` — string identifying the owning catalog.
- `db:schema-name` — string identifying the owning schema namespace.
- `db:name` — string naming the table or view object.
- `db:type` — string labeling the object category, such as a base table, view, or provider-defined kind.

### `db:column-definition`

- `db:name` — string naming the column.
- `db:type-name` — string holding the database engine's native type label.
- `db:data-type` — closed 29-token SQL type enumeration grouped below:

| Category | Allowed tokens |
|----------|----------------|
| Flags and integers | `bit`, `boolean`, `tinyint`, `smallint`, `integer`, `bigint` |
| Floating and exact numbers | `float`, `real`, `double`, `numeric`, `decimal` |
| Character text | `char`, `varchar`, `longvarchar` |
| Dates and times | `date`, `time`, `timestmp` (normative spelling without `a`) |
| Binary streams | `binary`, `varbinary`, `longvarbinary` |
| Null, generic, and structured types | `sqlnull`, `other`, `object`, `distinct`, `struct`, `array` |
| Large objects and references | `blob`, `clob`, `ref` |

- `db:precision` — positive integer giving total decimal digits.
- `db:scale` — positive integer giving digits after the decimal separator.
- `db:is-nullable` — either `no-nulls` or `nullable`.
- `db:is-empty-allowed` — boolean stating whether empty strings are permitted.
- `db:is-autoincrement` — boolean indicating automatic sequential value generation.
- Default-value attributes — `office:value-type` selects which matching typed attribute encodes the column's default: `office:boolean-value`, `office:currency`, `office:date-value`, `office:string-value`, `office:time-value`, or `office:value`.

### `db:key` and `db:key-column`

- `db:name` (on `db:key`) — string naming the key constraint.
- `db:type` — `primary`, `unique` (null entries remain allowed), or `foreign`.
- `db:referenced-table-name` — string identifying the target table; valid on `foreign` keys only.
- `db:delete-rule` and `db:update-rule` — foreign-key-only referential actions chosen from `cascade`, `restrict`, `set-null`, `no-action`, or `set-default`; omitted attributes default to `no-action`.
- `db:name` (on `db:key-column`) — string naming the participating column in the enclosing table.
- `db:related-column-name` (on `db:key-column`) — foreign-key-only string naming the paired column in the referenced table.

### `db:index` and `db:index-column`

- `db:name` (on `db:index`) — string naming the index.
- `db:catalog-name` — string identifying the catalog that owns the index.
- `db:is-unique` — boolean indicating whether duplicate index entries are disallowed.
- `db:is-clustered` — boolean marking whether physical row storage tracks the index order.
- `db:name` (on `db:index-column`) — string identifying an indexed column.
- `db:is-ascending` — boolean choosing ascending order (`true`) or descending order (`false`).

## Viewer checklist

- Treat `db:schema-definition` strictly as metadata for database front-end tools under `office:database`.
- Skip the entire subtree when rendering text, spreadsheet, or presentation files.
- Never run SQL statements, enforce constraints, or initialize database drivers from schema metadata.
- Accept the exact `timestmp` token when reading `db:data-type`.
- Restrict `db:referenced-table-name`, `db:delete-rule`, `db:update-rule`, and `db:related-column-name` to foreign keys, defaulting omitted delete and update rules to `no-action`.
