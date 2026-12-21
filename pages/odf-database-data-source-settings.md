---
id: "odf/database-data-source-settings"
title: "ODF database data-source settings (ODF 1.4 Part 3 §12.6–§12.24)"
format: "ODF 1.4 Schema"
elements: ["db:server-database","db:connection-resource","db:login","db:driver-settings","db:auto-increment","db:delimiter","db:character-set","db:table-settings","db:table-setting","db:application-connection-settings","db:table-filter","db:table-include-filter","db:table-exclude-filter","db:table-filter-pattern","db:table-type-filter","db:table-type","db:data-source-settings","db:data-source-setting","db:data-source-setting-value"]
facts: ["odf.dbDataSource.serverDatabase","odf.dbDataSource.connectionResource","odf.dbDataSource.login","odf.dbDataSource.driverSettings","odf.dbDataSource.autoIncrement","odf.dbDataSource.delimiter","odf.dbDataSource.characterSet","odf.dbDataSource.tableSettings","odf.dbDataSource.applicationConnectionSettings","odf.dbDataSource.tableFilterFamily","odf.dbDataSource.tableTypeFilter","odf.dbDataSource.dataSourceSettings","odf.dbDataSource.viewerGuidance"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ODF database data-source settings

**What a viewer does with it:** treat the connection, login, driver, and application-setting trees under `db:data-source` as inert metadata; never open hosts or sockets, follow locators, prompt for passwords, load drivers, or run stored SQL.

## Concepts

A database package describes how a front-end would connect, then how that front-end should consume the connection. Server endpoints and IRI locators sit beside login flags that never store a password. Driver options add auto-number SQL, text-table separators, encodings, and per-table overrides. Application settings add query-construction flags, table-name filters, engine table-type tokens, and named typed settings. None of these nodes participate in document layout.

## Elements

| Element | Parent | Role |
|---------|--------|------|
| `db:server-database` | `db:database-description` | Empty leaf naming a networked engine, host, port, logical database, and optional local socket |
| `db:connection-resource` | `db:connection-data` | Empty leaf locating a database or encoding connection data as an IRI |
| `db:login` | `db:connection-data` | Empty leaf for account, system-user, password-required, and timeout flags |
| `db:driver-settings` | `db:data-source` | Driver options plus children for auto-number SQL, delimiters, encoding, and per-table settings |
| `db:auto-increment` | `db:driver-settings` | Empty leaf holding two SQL strings for column creation and generated-key fetch |
| `db:delimiter` | `db:driver-settings` or `db:table-setting` | Empty leaf of decimal, field, string, and thousand separators |
| `db:character-set` | `db:driver-settings` or `db:table-setting` | Empty leaf naming the text encoding |
| `db:table-settings` | `db:driver-settings` | Attribute-free list of `db:table-setting` |
| `db:table-setting` | `db:table-settings` | Per-table header-row and deleted-row flags plus optional delimiter and encoding |
| `db:application-connection-settings` | `db:data-source` | Front-end consumption flags plus filter and setting children |
| `db:table-filter` | `db:application-connection-settings` | Attribute-free pair of include and exclude pattern lists |
| `db:table-include-filter` | `db:table-filter` | Attribute-free list of inclusion patterns |
| `db:table-exclude-filter` | `db:table-filter` | Attribute-free list of exclusion patterns |
| `db:table-filter-pattern` | include or exclude filter | String pattern; `%` is the wildcard |
| `db:table-type-filter` | `db:application-connection-settings` | Attribute-free list of engine table-kind tokens |
| `db:table-type` | `db:table-type-filter` | String token whose vocabulary is engine-specific |
| `db:data-source-settings` | `db:application-connection-settings` | Attribute-free list of named settings |
| `db:data-source-setting` | `db:data-source-settings` | Named typed setting, optionally a list |
| `db:data-source-setting-value` | `db:data-source-setting` | String payload interpreted by the setting type |

`db:server-database`, `db:connection-resource`, `db:login`, `db:auto-increment`, `db:delimiter`, `db:character-set`, `db:table-filter-pattern`, `db:table-type`, and `db:data-source-setting-value` permit no child elements.

## Attributes

### `db:server-database`

- `db:type` — namespaced token identifying the server engine kind.
- `db:hostname` — string naming the host.
- `db:port` — positive integer; omitted means the engine's usual port.
- `db:database-name` — string selecting one logical database on a multi-database server.
- `db:local-socket` — string path; a present empty value means the engine's usual local socket.

### `db:connection-resource`

- `xlink:href` — IRI of the database or of encoded connection data.
- `xlink:type` — always `simple` in OpenDocument instances; omitted here defaults to `simple`.
- `xlink:actuate` — `onRequest` when present; omitted here defaults to `onRequest`.
- `xlink:show` — omitted here defaults to `none`.

### `db:login`

- `db:user-name` — authentication account string.
- `db:use-system-user` — boolean; true authenticates as the client operating-system account.
- If both account attributes are omitted and the server demands a name, a consumer would prompt — static viewers never do.
- `db:is-password-required` — boolean, default `false`.
- `db:login-timeout` — positive integer; omitted means the server's own timeout. The schema stores no password.

### `db:driver-settings`

- `db:system-driver-settings` — engine-specific option string.
- `db:base-dn` — LDAP distinguished-name string.
- `db:parameter-name-substitution` — boolean, default `true`; true rewrites named parameters to `?`.
- `db:is-first-row-header-line` — boolean, default `true`.
- `db:show-deleted` — boolean, default `false`.

### `db:auto-increment`

- `db:additional-column-statement` — engine-specific auto-number clause (keyword and optional start).
- `db:row-retrieving-statement` — SQL that fetches generated keys after an insert.

### `db:delimiter`

- `db:decimal` — default `.`
- `db:field` — default `;`
- `db:string` — default `.`
- `db:thousand` — default `,`

### `db:character-set`

- `db:encoding` — text-encoding token, default `utf-8`.

### `db:table-setting`

- `db:is-first-row-header-line` and `db:show-deleted` — same booleans and defaults as on `db:driver-settings`.
- May wrap per-table `db:delimiter` and `db:character-set`.

### `db:application-connection-settings`

- `db:append-table-alias-name` — boolean, default `true`.
- `db:boolean-comparison-mode` — `equal-boolean`, `equal-integer` (default), `equal-use-only-zero`, or `is-boolean`.
- `db:enable-sql92-check` — boolean, default `false`.
- `db:ignore-driver-privileges` — boolean, default `true`.
- `db:is-table-name-length-limited` — boolean, default `true` (eight-character cap).
- `db:max-row-count` — integer ceiling on result-set rows.
- `db:suppress-version-columns` — boolean, default `true`.
- `db:use-catalog` — boolean, default `false`.

### Table-name filters

A table name is offered when it matches at least one include pattern and no exclude pattern. Pattern text uses `%` as a wildcard.

### `db:data-source-setting`

- `db:data-source-setting-name` — setting identifier.
- `db:data-source-setting-is-list` — boolean; true means several value children.
- `db:data-source-setting-type` — `boolean`, `short`, `int`, `long`, `double`, or `string`.
- Child `db:data-source-setting-value` holds the string payload.

## Viewer checklist

- Treat the entire `db:data-source` settings tree as catalog metadata, not live connection configuration.
- Never follow `xlink:href`, open host or socket endpoints, prompt for passwords, or load drivers.
- Never execute auto-number or generated-key SQL, or any SQL implied by application-connection flags.
- Apply the listed defaults when attributes are omitted.
- Skip include/exclude table-name filters and engine table-type tokens during static rendering.
