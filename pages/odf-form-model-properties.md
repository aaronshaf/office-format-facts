---
id: "odf/form-model-properties"
title: "ODF form model and form properties (ODF 1.4 Part 3 §13)"
format: "ODF 1.4 Schema"
elements: ["office:forms","form:form","xforms:model","form:properties","form:property","form:list-property","form:list-value"]
facts: ["odf.formModelProperties.formGeneralRules","odf.formModelProperties.dataAwareForms","odf.formModelProperties.formVersusXformsModel","odf.formModelProperties.xformsModelElement","odf.formModelProperties.eventListenerNames","odf.formModelProperties.propertiesContainer","odf.formModelProperties.propertyElement","odf.formModelProperties.listPropertyAndListValue"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ODF form model and form properties

**What a viewer does with it:** find the form tree under `office:forms`, decide whether it is a native `form:form` tree or an embedded `xforms:model`, attach event listeners by name, and read the typed property bags that controls carry.

## Forms in general (§13.1)

Every control must sit inside a form. Controls that are not hidden need a position, expressed through drawing shapes that reference the control. Forms may nest, and the outer form gives context to the inner one. Forms do not take part in the text flow or layout of the document. A control is identified by a name, and names need not be unique within a form.

A form is data-aware when its control values are filled from and written back to a database. The controls of a data-aware form act on one row at a time from the result set named by `form:datasource`, `form:command`, and `form:command-type`.

## Two kinds of form container (§13.2–§13.4)

`office:forms` holds either `form:form` or `xforms:model` children.

| Kind | Behavior |
|------|----------|
| `form:form` | Native form. The format defines submission and data-source connection behavior for it. |
| `xforms:model` | Embeds an XForms model (logic plus data). The format does not define form behavior here; it defers to the XForms specification. |

Controls can bind to an XForms model through `xforms:bind`. Viewer rule: dispatch on the child tag, use OpenDocument form semantics for `form:form`, and hand `xforms:model` subtrees to an XForms processor.

## Event listeners (§13.6)

Forms and controls carry event listeners in an event-listener element inside the form or control. Names come from the `script:event-name` value and fall into groups:

- **Buttons and images:** `form:approveaction` (veto point) and `form:performaction`.
- **Text and toggles:** `form:textchange` for text input; `form:itemstatechange` for check boxes and radio buttons.
- **Bound controls:** `form:approveupdate` (veto) and `form:update`.
- **Forms:** load, reload, and unload pairs (`form:load`, `form:startreload`, `form:reload`, `form:startunload`, `form:unload`), row and cursor events (`form:approverowchange`, `form:rowchange`, `form:approvecursormove`, `form:cursormove`), plus `form:confirmdelete` and `form:supplyparameter`.
- **Errors and ranges:** `form:error` (forms, combo boxes, list boxes) and `form:adjust` (value ranges).

Names prefixed with `approve` run before the action and can cancel it. Other specific events apply only to the control kinds the table lists.

## Form properties (§13.7–§13.10)

`form:properties` carries implementation-dependent settings that the standard does not define on the control itself. It has no attributes and holds `form:property` and `form:list-property` children. It is allowed on `form:form` and on most control elements, including `form:text`, `form:checkbox`, `form:combobox`, `form:grid`, `form:button`, `form:frame`, and `form:generic-control`.

- **`form:property`:** a single named value. `form:property-name` is the key; `office:value-type` selects which `office:*-value` attribute holds the content (`office:boolean-value`, `office:currency`, `office:date-value`, `office:string-value`, `office:time-value`, or `office:value`). It has no children.
- **`form:list-property`:** a named list. `office:value-type` on the list constrains the value attributes its children may carry. Children are `form:list-value` entries.
- **`form:list-value`:** one entry in a list, carrying one of the same `office:*-value` attributes. No children.

Because these values are implementation-dependent, a viewer may honor or ignore them.

## Viewer checklist

- Confirm each control has an enclosing form and a shape-based position.
- Use database cursor semantics only for `form:form` trees; skip them for `xforms:model`.
- Dispatch `xforms:model` subtrees to an XForms processor and resolve `xforms:bind` links from controls.
- Match `script:event-name` against the catalogue above, running `approve*` handlers first so a veto can cancel the action.
- Read `form:properties` after standard attributes; for each `form:property` pick the `office:*-value` attribute indicated by `office:value-type`, and for each `form:list-property` apply the same rule to every `form:list-value`.
