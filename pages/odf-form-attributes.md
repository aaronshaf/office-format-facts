---
id: "odf/form-attributes"
title: "ODF form attributes (ODF 1.4 Part 3 §19.247–§19.320)"
format: "ODF 1.4 Schema"
elements: ["office:forms","form:form","form:button","form:image","form:listbox","form:combobox","form:checkbox","form:value-range"]
facts: ["odf.formAttributes.hostMap","odf.formAttributes.booleanFlags","odf.formAttributes.enumeratedValues","odf.formAttributes.listAndDataBinding","odf.formAttributes.numericRanges","odf.formAttributes.buttonAndImage","odf.formAttributes.tabFocusOrder","odf.formAttributes.deprecatedIdAndGrddl","odf.formAttributes.viewerGuidance"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording"
---

# ODF form attributes (form:allow-deletes–grddl:transformation)

**What a viewer does with it:** route each `form:` attribute in this slice by its host element. Flags on `office:forms` set design mode and load-time focus. Attributes on `form:form` describe data-aware commands, filters, and tab wrapping. Controls carry list and cell bindings, typed min/max/value, button and image chrome, and tab indexes. `form:id` is a legacy identifier beside `xml:id`. `grddl:transformation` on the document roots names RDF extraction links.

## Concepts

Part 3 §19.247–§19.320 covers the `form:` attributes plus `grddl:transformation`. Many names are legal on several elements, and the datatype or enumeration depends on the host, so a viewer should resolve the enclosing element first. Data-aware forms fill controls from a result set; unbound forms still use the same control attributes for values, lists, and focus.

## Host routing

- `office:forms` — `form:apply-design-mode` (editable versus completed) and `form:automatic-focus` (whether load-time focus lands on a control).
- `form:form` — record mutation flags, filter, command and command-type, datasource, master/detail fields, method, enctype, navigation-mode, sort `form:order`, and `form:tab-cycle`.
- Combo and list boxes — list-source, list-source-type, bound-column, list-linkage-type, source-cell-range; `form:linked-cell` also appears on other inputs.
- Buttons and image controls — button-type, default-button, toggle, focus-on-click, image-data, image-align, image-position.
- Date, time, number, formatted-text, and value-range — typed min, max, and value, plus step sizes on value-range.
- If `form:control-implementation` names a drawing the consumer does not have, drop it and draw the control locally.

## Boolean flags

All of these are boolean (§18.3.3).

**Data-aware form (default true).** `form:allow-deletes`, `form:allow-inserts`, and `form:allow-updates` say whether the form may remove, add, or rewrite records. They apply only when the form is data-aware.

**Office forms container.** `form:apply-design-mode` defaults to true (editable). `form:automatic-focus` defaults to false (focus stays on the document view).

**Query toggles.** `form:apply-filter` defaults to false. `form:escape-processing` defaults to true. `form:ignore-result` defaults to false and, when true, discards fetched rows so only inserts remain possible.

**Control interaction.** Disabled controls are skipped in tab traversal and cannot take focus. Read-only controls stay in the tab sequence. `form:tab-stop` defaults to true. `form:printable` defaults to true. `form:is-tristate` admits the checkbox `unknown` state. `form:multiple` lets a list box keep several selections. `form:toggle` latches a button. Several `form:default-button` trues leave which button wins implementation-dependent. In a same-name radio group, only one `form:selected` may be true.

## Enumerated values

- `form:button-type` — `push` (default; no built-in action), `reset`, `submit`, `url` (opens `xlink:href`). Hosts: `form:button`, `form:image`.
- `form:command-type` — `command` (default; SQL in `form:command`), `query` (named query; useful only with a named data source or database front-end), `table` (read every row of the named table).
- `form:state` / `form:current-state` — `unchecked` (state default), `checked`, `unknown` (only if `form:is-tristate` is true). `current-state` is the live checkbox value and is submitted when checked.
- `form:image-align` — `start`, `center` (default), `end`.
- `form:image-position` — `bottom`, `center` (default), `end`, `start`, `top`.
- `form:list-linkage-type` — `selection` or `selection-indices`.
- `form:list-source-type` — `table`, `query`, `sql`, `sql-pass-through`, `value-list` (list boxes only), `table-fields`.
- `form:method` — `get` (default), `post`, or any string; letter case is ignored.
- `form:navigation-mode` — `none`, `current`, `parent`.
- `form:orientation` — `horizontal` or `vertical` on `form:value-range`.
- `form:tab-cycle` — `records`, `current`, `page`.
- `form:visual-effect` — `flat` or `3d` on checkbox and radio.

## List and data binding

`form:datasource` on `form:form` is a connection IRI, a data-source name, or an IRI of an OpenDocument database front-end. How a name maps to a document is implementation-defined. `form:command` is interpreted through `form:command-type`.

`form:list-source` plus `form:list-source-type` fill combo and list boxes:

- `value-list` — ignore `form:list-source`; take `form:value` from child `form:option` elements (list boxes only).
- `table-fields` — `form:list-source` names a table; driver-order column names become the entries.
- `sql` / `sql-pass-through` — `form:list-source` is the SQL text.
- `query` — `form:list-source` names a query object and that object's SQL is used.
- `table` — select every row of the named table, escaping the name if the driver requires it.

For `sql-pass-through`, or for `query` when the referred query has `db:escape-processing` false, send the SQL to the driver without rewriting. Otherwise run it and take the first column as the entry list. On a list box, `form:bound-column` picks which result-set column fills the bound data-field values.

`form:linked-cell` is a cell address or a named range. A multi-cell named range binds the top-left cell. If the spelling matches both, treat it as the named range. `form:list-linkage-type` of `selection` copies labels; `selection-indices` copies a 1-based index. `form:data-field` names the result-set column a control loads and writes. `form:source-cell-range` keeps an item list in sync with a rectangular range. Nested forms join parent and child through comma-separated `form:master-fields` and `form:detail-fields`. `form:filter` is AND-ed onto any existing WHERE and is used only while `form:apply-filter` is true.

## Numeric ranges by host

`form:min-value` and `form:max-value`:

- `form:date` — date.
- `form:formatted-text` — string.
- `form:number` and `form:value-range` — double.
- `form:time` — time.

`form:value` is the default; `form:current-value`, when present, overrides it as the live contents. Value types follow the host (boolean-as-string on buttons; date; double on number and value-range; string on most text-like controls; time). `form:step-size` (default 1) and `form:page-step-size` are positive integers on `form:value-range`. `form:max-length` caps typed characters. `form:size` is how many combo or list rows are visible. `form:delay-for-repeat` is a duration (default `PT0.050S`) and is ignored unless `form:repeat` is true.

## Buttons, images, and labels

On press, branch on `form:button-type`. Return in an input fires the default button. `form:toggle` latches pressed/unpressed. `form:xforms-submission` names an `xforms:submission` id. `form:image-data` locates image bytes. Align and position the image relative to the control text. `form:label` is the caption. `form:title` is extra description, often a hover hint. `form:echo-char` masks password input (default asterisk, U+002A). `form:for` is a comma-separated `xml:id` list of target controls on fixed-text and frame.

## Tab, focus, and sort order

`form:tab-index` is a non-negative integer, default 0. Walk order: skip disabled controls; equal indexes use document order; start at the smallest non-zero index; climb; then visit missing or zero indexes. `form:tab-stop` false keeps a control out of that walk. `form:tab-cycle` wraps within the form (`current`, no row change), to the next form (`page`), or within the form while advancing the data-aware row (`records`). `form:navigation-mode` chooses navigator UI on this form, none (Tab still works), or the parent form. `form:order` is result-set sort criteria, not the tab sequence.

## Deprecated `form:id` and `grddl:transformation`

`form:id` is deprecated in favour of `xml:id`. A consumer skips `form:id` when `xml:id` is already present. A producer may still write both; the two values must match.

`grddl:transformation` sits on `office:document` and the split content, meta, settings, and styles parts. Its value is a space-delimited list of IRIs, which may be empty. The named transforms extract RDF for processors that do not understand OpenDocument markup: they should turn `office:meta` children into RDF and harvest RDFa from content and styles. This is not form-control behaviour.

## Viewer checklist

- Route each `form:` name by host before interpreting it.
- Honour mutation flags only on data-aware forms, and attach `form:filter` only while `form:apply-filter` is true.
- Fill combo and list entries from `form:list-source-type`; keep `form:linked-cell` equal to the control.
- Parse min, max, value, and current-value with the host's type; prefer current-value; use step sizes on value-range.
- Branch buttons on `form:button-type`; paint `form:image-data`; mask passwords with `form:echo-char`.
- Build tab order from `form:tab-index`, `form:tab-stop`, and `form:disabled`; wrap with `form:tab-cycle`; treat `form:order` as a sort, not a tab index.
- Prefer `xml:id` over deprecated `form:id`; treat `grddl:transformation` as RDF extraction links on the document roots.
