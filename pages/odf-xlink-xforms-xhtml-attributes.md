---
id: "odf/xlink-xforms-xhtml-attributes"
title: "ODF XForms, XHTML, XLink, XML ID, and trailing attributes (ODF 1.4 Part 3 §19.910–§19.929)"
format: "ODF 1.4 Schema"
elements: ["form:button","form:image","form:text","table:table-cell","text:bookmark-start","text:h","text:meta","text:p","anim:audio","chart:chart","db:component","db:connection-resource","db:file-based-database","draw:a","draw:applet","draw:image","draw:object","draw:enhanced-geometry","draw:handle","meta:auto-reload","meta:template","presentation:event-listener","script:event-listener","style:background-image","table:table-source","text:a","text:list-level-style-number","text:outline-level-style","text:section-source"]
facts: ["odf.xlinkXformsXhtmlAttributes.hostMap","odf.xlinkXformsXhtmlAttributes.xformsBindTargets","odf.xlinkXformsXhtmlAttributes.xhtmlRdfaMetadata","odf.xlinkXformsXhtmlAttributes.xlinkActuateTriggers","odf.xlinkXformsXhtmlAttributes.xlinkHrefPerHost","odf.xlinkXformsXhtmlAttributes.xlinkHrefSpecialResolution","odf.xlinkXformsXhtmlAttributes.xlinkShowTitleAndType","odf.xlinkXformsXhtmlAttributes.xmlIdHosts","odf.xlinkXformsXhtmlAttributes.formInputRequired","odf.xlinkXformsXhtmlAttributes.styleNumListFormatName","odf.xlinkXformsXhtmlAttributes.drawExtrusionMetalType","odf.xlinkXformsXhtmlAttributes.drawHandleCoordinates","odf.xlinkXformsXhtmlAttributes.viewerGuidance"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording"
---

# ODF XForms, XHTML, XLink, XML ID, and trailing attributes (xforms:bind–draw:handle-polar-angle)

**What a viewer does with it:** conclude the Part 3 §19 attribute catalog (§19.910–§19.929). Bind form controls to XForms models or submissions, extract inline RDFa metadata triples, resolve `xlink:*` targets and loading behavior across 36 resource hosts, track unique `xml:id` anchors, enforce required database form fields, switch to named list-number formats, and position extruded metal shapes and custom-shape handles.

## Concepts

Part 3 §19.910–§19.929 spans six attribute groups at the end of Clause 19: `xforms:bind`, four `xhtml:*` RDFa attributes, five `xlink:*` linking attributes, `xml:id`, `form:input-required`, `style:num-list-format-name`, `draw:extrusion-metal-type`, and six `draw:handle-*` coordinate attributes.

## XForms bindings

`xforms:bind` (`string`) connects OpenDocument form controls to XForms definitions. On `form:button` and `form:image`, the identifier matches a `form:xform-submission` attribute so activating the button triggers submission. On the 19 usable non-button controls (plus `form:column`, `form:item`, and `form:option` cited in the control list note), it names an `xforms:bind` element ID controlling reads and writes.

## Inline RDFa metadata

`xhtml:about` (`URIorSafeCURIE`), `xhtml:content` (`string`), `xhtml:datatype` (`CURIE`), and `xhtml:property` (`CURIEs`) share six host elements: `table:covered-table-cell`, `table:table-cell`, `text:bookmark-start`, `text:h`, `text:meta`, and `text:p`. `xhtml:about` names the RDF subject, `xhtml:property` supplies predicate CURIEs, and `xhtml:datatype` tags the literal datatype. When `xhtml:content` is omitted, the RDF object falls back to the text spanning between `text:bookmark-start` and its `text:name`-matched `text:bookmark-end`, or to the host element's own literal text.

## XLink triggers, targets, and presentation

`xlink:actuate` splits into `onRequest` (13 hosts, 12 defaulting to `onRequest`—all except `db:component`) and `onLoad` (10 hosts, all defaulting to `onLoad`).

`xlink:href` (`anyIRI`) appears on 36 host elements (`§19.916.2`–`§19.916.37`), spanning audio, charts, database connections, hyperlinks, image maps, applets, embedded objects, form actions, templates, auto-reload, event listeners, scripts, fonts, linked tables, auto-mark files, list images, and linked sections. Special resolution applies to five hosts: `chart:chart` accepts `.` (embedded table), `..` (parent document, also the default when omitted), or a package-relative IRI and sets the base for chart cell ranges; `draw:applet` defaults to `""`; `presentation:event-listener` interprets the target via `presentation:action`; `script:event-listener` permits any script-supported IRI scheme; and `text:section-source` ignores ODF IRI fragments when `text:section-name` is set.

`xlink:show` fixes/defaults to `replace` on `meta:auto-reload`, `embed` on 11 media/frame/section hosts, `new` or `replace` on 7 hyperlink/sound hosts, defaults `none` on `db:connection-resource`, and also appears on `db:component`. `xlink:title` (`string`) labels `meta:template`. `xlink:type` is always `'simple'` in ODF instances (explicitly defaulted on 29 of 31 hosts, excluding `chart:chart` and `db:component`).

## XML identifiers

`xml:id` (`ID`) provides document-part unique identifiers across 87 elements in `anim:*` (5), `chart:*` (4), `dr3d:*` (5), `draw:*` (25), `form:*` (21), `office:annotation` (1), `presentation:sound` (1), `table:*` (5), and `text:*` (20).

## Form input checks and list format names

`form:input-required` (`boolean`, default `false`) applies to 11 form controls and blocks submission when `true` and input is empty—only if the control binds a database column via `form:data-field` and `form:convert-empty-to-null` does not evaluate to `false`.

`style:num-list-format-name` (`styleNameRef`) on `text:list-level-style-number` and `text:outline-level-style` selects a named list-number format and instructs consumers to ignore `text:display-levels`, `style:num-prefix`, and `style:num-suffix`, while producers should continue writing those fallbacks for older consumers.

## Extrusion metal type and shape handles

`draw:extrusion-metal-type` (`namespacedToken`) on `draw:enhanced-geometry` is evaluated only when `draw:extrusion-metal` is `true`, defaulting to `draw:MetalODF` and permitting custom tokens outside standard ODF Part 3 §1.5 namespaces.

All six `draw:handle-*` attributes sit on `draw:handle` as `string` values obeying the `handle-parameter` grammar: `draw:handle-position-x` and `draw:handle-position-y` position XY handles; `draw:handle-polar-pole-x` and `draw:handle-polar-pole-y` set the polar origin; `draw:handle-polar-radius` and `draw:handle-polar-angle` (degrees) both default to `'0'`, with negative radius leaving the position undefined and zero radius pinning the handle to the pole regardless of angle.

## Viewer checklist

- Route `xforms:bind` to `form:xform-submission` on buttons and `xforms:bind` elements on data controls.
- Fall back from omitted `xhtml:content` to paired bookmark text or host element text.
- Load `xlink:actuate="onLoad"` assets eagerly and defer `onRequest` targets until activation.
- Default omitted `chart:chart` `xlink:href` to `..` and prefer `text:section-name` over IRI fragments.
- Treat `xlink:type` as fixed `'simple'` and preserve `xml:id` uniqueness per part.
- Enforce `form:input-required` only when `form:data-field` is bound and `form:convert-empty-to-null` is not `false`.
- Ignore `text:display-levels`, `style:num-prefix`, and `style:num-suffix` when `style:num-list-format-name` is present.
- Evaluate `draw:extrusion-metal-type` only when `draw:extrusion-metal` is `true`.
- Treat negative `draw:handle-polar-radius` as undefined and zero radius as centered on the polar pole.
