---
id: "odf/attribute-element-contexts-3"
title: "ODF attribute meanings that change with the host element (text strings, form bounds, database types and styles, SVG centers)"
format: "ODF 1.4 Schema"
elements: ["text:string-value","form:min-value","db:type","db:style-name","svg:cx","svg:cy"]
facts: ["odf.textStringValue.general","odf.textStringValue.indexMarks","odf.textStringValue.hiddenAndContinuation","odf.formMinValue.general","odf.formMinValue.numericAndRange","odf.formMinValue.dateAndTime","odf.formMinValue.formattedText","odf.dbType.general","odf.dbType.key","odf.dbType.serverDatabase","odf.dbType.tableDefinition","odf.dbStyleName.general","odf.dbStyleName.column","odf.dbStyleName.queryAndTable","odf.svgCxCy.general","odf.svgCxCy.shapesAndHotspots","odf.svgCxCy.radialGradient","odf.attrContexts3.viewer"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ODF attribute-per-element contexts (text strings, form bounds, database types and styles, SVG centers)

**What a viewer does with it:** inspect the enclosing element before parsing `text:string-value`, `form:min-value`, `db:type`, `db:style-name`, `svg:cx`, or `svg:cy` — fallback rules, bound datatypes, token namespaces, style families, and percentage defaults all change with the host.

## Display strings (`text:string-value`)

`text:string-value` always carries a `string` (§18.2), yet its role differs between empty point-marks and inline text fields.

On `text:alphabetical-index-mark`, `text:toc-mark`, and `text:user-index-mark`, it supplies the explicit entry text collected into the alphabetical index, table of contents, or user-defined index, because point-marks carry no body text of their own.

On `text:hidden-text`, `text:string-value` holds the replacement string shown when `text:condition` evaluates to `false`; if omitted, the viewer renders the element's child text instead. On `text:page-continuation`, `text:string-value` supplies the continuation label, again falling back to the element's text content when absent.

## Lower input bounds (`form:min-value`)

`form:min-value` constrains the lowest value a user can enter or select, with a host-dependent datatype (§18.2):

- `form:number` and `form:value-range` use `double` values for numeric input validation and slider or spin-button track floors.
- `form:date` and `form:time` use ISO `date` and `time` values so bounds are compared chronologically rather than numerically.
- `form:formatted-text` stores `form:min-value` as an unparsed `string` whose interpretation depends on the control's attached formatting pattern.

## Database object types (`db:type`)

`db:type` switches across three distinct value spaces depending on the database front-end host:

- `db:key` restricts `db:type` to a closed three-value enumeration: `primary` (row identifier), `unique` (unique across non-null tuples while allowing `NULL`), or `foreign` (referencing another table's key).
- `db:server-database` uses `namespacedToken` (§18.3.20) so the database engine or driver kind carries an XML namespace prefix.
- `db:table-definition` uses a `string` (§18.2) covering `table`, `view`, and `system-table` alongside implementation-defined provider tokens.

## Database styles (`db:style-name`)

`db:style-name` is a `styleNameRef` (§18.3.33) whose required `style:family` depends on the host element: `db:column` expects a `table-column` style, whereas `db:query` and `db:table-representation` expect a `table` family style.

## Center coordinates (`svg:cx`, `svg:cy`)

`svg:cx` and `svg:cy` specify horizontal and vertical center positions, but geometric shapes and paint servers follow different typing and default rules.

On `draw:area-circle`, `draw:circle`, and `draw:ellipse`, both attributes accept only `coordinate` (§18.3.10) lengths with no default, giving the center of a circular image-map hotspot or an SVG-modeled circle or ellipse shape.

On `svg:radialGradient`, both attributes accept either `coordinate` (§18.3.10) or `percent` (§18.3.24) and default to `50%`, positioning the center of the outermost gradient circle.

## Viewer checklist

- Read `text:string-value` as the entry text on index/TOC point-marks, and fall back to child text when omitted on `text:hidden-text` (gated by `text:condition=false`) and `text:page-continuation`.
- Parse `form:min-value` per control: `double` on `form:number`/`form:value-range`, `date`/`time` on temporal controls, and format-dependent `string` on `form:formatted-text`.
- Validate `db:type` by host: closed `primary`/`unique`/`foreign` on `db:key`, prefix-qualified `namespacedToken` on `db:server-database`, and `table`/`view`/`system-table` or custom strings on `db:table-definition`.
- Resolve `db:style-name` to `table-column` styles on `db:column` and to `table` styles on `db:query` and `db:table-representation`.
- Restrict `svg:cx`/`svg:cy` to `coordinate` on `draw:area-circle`, `draw:circle`, and `draw:ellipse`, while supporting `percent` values and the `50%` default on `svg:radialGradient`.
