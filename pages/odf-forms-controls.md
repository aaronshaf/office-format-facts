---
id: "odf/forms-controls"
title: "ODF Writer Form Models, Controls, and Visual Anchors"
format: "ODF Writer"
elements: ["office:forms","form:form","form:text","form:checkbox","form:radio","form:listbox","form:combobox","draw:control","text:text-input","loext:content-control"]
facts: ["odf.forms.container","odf.forms.checkboxState","odf.forms.listSelection","odf.forms.textInput","odf.forms.controlAnchor","odf.forms.hostAttrsAndModes","odf.forms.controlCatalog","odf.forms.drawControlGeometryLink","odf.forms.radioAndComboValues","odf.forms.tabOrderAndPrintFlags","odf.forms.inlineTextInputAndContentControls","odf.formsControls.viewer"]
tests: ["corpus/odt/t29-form-controls.odt"]
written_from: "facts only (no spec text in writer context)"
---

# ODF Writer Form Models, Controls, and Visual Anchors

**What a viewer does with it:** collect logical widget models from `office:forms/form:form`, pair visual `draw:control` frames via `@draw:control` (`xml:id` or deprecated `form:id`), resolve runtime `form:current-*` attributes ahead of static defaults, honor `@form:printable` and `form:is-tristate`, and handle inline `text:text-input` and `loext:content-control` runs.

## Form containers, widget catalog, and visual anchoring

`office:forms/form:form` may live inside `office:text` (Writer), `table:table` (Calc), `draw:page` (Impress/Draw), or `style:master-page`. `office:forms` defaults `@form:apply-design-mode` to `true` (`false` opens in live interactive completion mode) and `@form:automatic-focus` to `false`. Logical widgets span text controls (`form:text`, `form:textarea`, `form:password`, `form:formatted-text`), choice controls (`form:checkbox`, `form:radio`, `form:listbox`, `form:combobox`), and action/range controls (`form:button`, `form:image`, `form:image-frame`, `form:file`, `form:fixed-text`, `form:value-range`, `form:frame`, `form:grid`), with optional toolkit hints in `@form:control-implementation` while consumers dispatch on element local names.

Visual widgets anchor in text or page flow via `draw:control` carrying layout attributes (`text:anchor-type`, `svg:x/y/width/height`, `draw:z-index`, `draw:style-name`, `draw:text-style-name`), linked by `draw:control/@draw:control` (`IDREF`) to `@xml:id` (and matching deprecated `@form:id`) on the `form:*` model. Controls default `@form:tab-index` to `0`, `@form:tab-stop` to `true`, `@form:printable` to `true` (`false` omits the widget from print/PDF), `@form:readonly` to `false`, and `@form:disabled` to `false`.

## Runtime state precedence and inline content controls

Runtime attributes take precedence over design-time defaults across all widgets:

- `form:checkbox`: `@form:current-state` overrides `@form:state` (`unchecked` default, `checked`, `unknown`); `unknown` applies only when `form:is-tristate="true"`.
- `form:listbox`: `form:option` stores `form:label` and `form:value`, with `@form:current-selected` overriding `@form:selected`.
- `form:radio` and `form:combobox`: sibling `form:radio` elements sharing `@form:name` form a mutually exclusive group where `@form:current-selected` overrides `@form:selected` (default `false`) and `@form:value` supplies the submitted token; `form:combobox` stores text in `@form:current-value` (overriding `@form:value`) and lists suggestions in `form:item/@form:label`.
- `form:text`: `@form:current-value` overrides `@form:value`, capped by positive `@form:max-length`.

Lightweight inline fill-ins also exist outside `office:forms`: normative `text:text-input[@text:description]` inside `text:p` renders its element text directly, while LibreOffice Writer maps inline OOXML `w:sdt` controls to `loext:content-control` (`urn:org:documentfoundation:names:experimental:office:xmlns:loext:1.0`) with `@loext:alias`, `@loext:tag`, `@loext:id`, `@loext:showing-place-holder`, `@loext:plain-text`, `@loext:checkbox`/`@loext:checked`, `@loext:date`/`@loext:date-format`, and `loext:list-item[@loext:display-text, @loext:value]`.

## Viewer checklist

- Pair `draw:control` identifiers against `office:forms` child controls by `form:id` or `xml:id`.
- Resolve runtime `@form:current-state`, `@form:current-selected`, and `@form:current-value` ahead of default design-time attributes.
- Collapse `unknown` checkbox states to `unchecked` unless `form:is-tristate="true"`, and omit `form:printable="false"` controls from print output.
