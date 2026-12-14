---
id: "odf/forms-controls"
title: "ODF Writer Form Models, Controls, and Visual Anchors"
format: "ODF Writer"
elements: ["office:forms","form:form","form:text","form:checkbox","form:listbox","draw:control"]
facts: ["odf.forms.container","odf.forms.checkboxState","odf.forms.listSelection","odf.forms.textInput","odf.forms.controlAnchor","odf.formsControls.viewer"]
tests: ["corpus/odt/t29-form-controls.odt"]
written_from: "facts only (no spec text in writer context)"
---

# ODF Writer Form Models, Controls, and Visual Anchors

**What a viewer does with it:** collect logical widget definitions from `office:text/office:forms/form:form`, pair them to visual `draw:control` frames in paragraphs, resolve runtime `form:current-*` state/value attributes ahead of design defaults, and restrict indeterminate tri-state values unless `form:is-tristate="true"`.

## Decoupled widget definitions and state resolution

ODF groups logical form elements inside `office:forms` and places visual shapes via `draw:control/@draw:control` pointing to `form:id` or `xml:id`. Runtime state attributes (`form:current-state`, `form:current-selected`, `form:current-value`) take precedence over static design defaults.

- Pair visual `draw:control` frames against `office:forms` widget identifiers.
- Prefer runtime `form:current-*` attributes over initial design-time defaults.
- Reject or normalize indeterminate `"unknown"` checkbox states when `form:is-tristate` is false.
