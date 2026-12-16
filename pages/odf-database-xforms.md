---
id: "odf/database-xforms"
title: "ODF Database Front-End (.odb), Data-Bound Forms, and XForms Models"
format: "odf"
elements: ["office:database","db:data-source","db:connection-data","db:login","db:queries","db:forms","db:reports","db:table-representations","db:column-definitions","office:forms","form:form","form:connection-resource","xforms:model","xforms:instance","xforms:bind"]
facts: ["odf.dbxf.odbPackageAndRootBody","odf.dbxf.dataSourceConnection","odf.dbxf.loginAndDriverSettings","odf.dbxf.queriesAndCollections","odf.dbxf.formsAndReportsSubdocuments","odf.dbxf.tableRepresentationsAndColumns","odf.dbxf.officeFormsAndDataBinding","odf.dbxf.formConnectionResource","odf.dbxf.xformsModelInstanceAndBind","odf.dbxf.controlToXformsBinding","odf.dbxf.submissionAndDriverSecurityInvariant","odf.dbxf.embeddedDatabaseBinaryStreams","odf.dbxf.viewerChecklist"]
written_from: "facts only (no spec text in writer context)"
---

# ODF Database Front-End (`.odb`) and XForms Bindings

**What a viewer does with it:** open `.odb` archives as metadata containers plus embedded `forms/` and `reports/` ODF subdocuments, render XForms-linked controls from cached `@form:current-value`/`@form:current-state` attributes or read-only `xforms:instance` XML, and never execute SQL commands, ODBC/JDBC drivers, embedded database engines, or network submissions.

## `.odb` container, connections, queries, and embedded subdocuments

Database packages (`.odb`, MIME `application/vnd.oasis.opendocument.database`) store `<office:body>/<office:database>` inside `content.xml`, holding `<db:data-source>`, `<db:forms>`, `<db:reports>`, `<db:queries>`, `<db:table-representations>`, and optional `<db:schema-definition>`.

- **Connection setup (`<db:data-source>`):** `<db:connection-data>` specifies either `<db:connection-resource @xlink:href>` or structured `<db:database-description>` children (`<db:file-based-database>` with `@xlink:href`, `@db:media-type`, `@db:extension`, or `<db:server-database>` with `@db:type`, `@db:hostname`, `@db:port`, `@db:database-name`, `@db:local-socket`). Companion `<db:login>` (`@db:user-name`, `@db:is-password-required`, `@db:use-system-user`), `<db:driver-settings>`, and `<db:application-connection-settings>` record driver and SQL tuning flags.
- **Queries (`<db:queries>`):** `<db:query>` elements (`@db:name`, `@db:command` SQL text, `@db:escape-processing` default `true`, plus `<db:order-statement>`, `<db:filter-statement>`, and `<db:columns>`) and nested `<db:query-collection>` folders store saved query definitions.
- **Forms & reports (`<db:forms>`, `<db:reports>`):** `<db:component>` entries (and `<db:component-collection>` folders) point via `@xlink:href` to standalone ODF Text/Spreadsheet sub-packages inside `forms/` and `reports/` directories registered in `META-INF/manifest.xml`.
- **Tables & embedded binary engines:** `<db:table-representations>/<db:table-representation>` stores grid defaults and `<db:column>` overrides (`@db:visible`, `@db:default-value`), while `<db:column-definitions>/<db:column-definition>` stores column types and nullability. Embedded HSQLDB (`database/properties`, `database/script`, `database/data`, `database/backup`) or Firebird (`database/firebird.fdb`) binary blobs sit under `database/` outside ODF layout scope.

## Data-bound forms and `<xforms:model>` integration

`<office:forms>` (`@form:automatic-focus` default `false`, `@form:apply-design-mode` default `true`) hosts `<form:form>` blocks whose database binding attributes include `@form:datasource`, `@form:command-type` (`table`, `query`, or `command`), `@form:command`, `@form:filter`, and `@form:order`, alongside an optional `<form:connection-resource @xlink:href>` child.

Inside `<office:forms>`, `<xforms:model>` holds `<xforms:instance>` XML payload trees and `<xforms:bind>` XPath property rules (`@id`, `@nodeset`, `@calculate`, `@readonly`, `@required`, `@relevant`, `@constraint`, `@type`). Form widgets (`<form:text>`, `<form:checkbox>`, `<form:listbox>`, `<form:combobox>`) bind via `@xforms:bind` (and `@form:xforms-list-source` for list items), while retaining `@form:current-value` and `@form:current-state` for static fallback display.

## Security invariant for static viewers

All submission definitions (`<xforms:submission>`/`<form:submission>` with `@action` and `@method`, `@form:xforms-submission`, `<form:form @form:href @form:method>`) and connection locators must remain strictly inert: static viewers must never invoke ODBC/JDBC drivers, execute `@db:command` or `@form:command` SQL statements, run embedded HSQLDB/Firebird engines, or issue HTTP/network XForms requests.

## Viewer checklist

- Identify `.odb` packages via `application/vnd.oasis.opendocument.database` and `<office:body>/<office:database>`.
- Render embedded `forms/` and `reports/` ODF subdocuments normally while skipping `database/*` binary streams.
- Expose `<db:queries>` and `<db:table-representations>`/`<db:column-definitions>` strictly as read-only inspection metadata.
- Render `@xforms:bind` controls from cached `@form:current-value`/`@form:current-state` or read-only `<xforms:instance>` snapshots.
- Block SQL query execution, ODBC/JDBC driver loading, embedded database engines, and HTTP `<xforms:submission>` network requests.
