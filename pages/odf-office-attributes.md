---
id: "odf/office-attributes"
title: "ODF office attributes (ODF 1.4 Part 3 §19.370–§19.390)"
format: "ODF 1.4 Schema"
elements: ["office:document","office:dde-source","table:table-cell","text:variable-set","office:annotation","text:a"]
facts: ["odf.officeAttributes.hostMap","odf.officeAttributes.ddeAutomaticUpdate","odf.officeAttributes.ddeConnectionFields","odf.officeAttributes.conversionMode","odf.officeAttributes.typedValueCarriers","odf.officeAttributes.valueTypeDispatch","odf.officeAttributes.documentVersionAndMimetype","odf.officeAttributes.hyperlinkFramesAndTitles","odf.officeAttributes.annotationDisplayAndNames","odf.officeAttributes.viewerGuidance"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording"
---

# ODF office attributes (office:automatic-update–office:version)

**What a viewer does with it:** treat `office:` attributes as cross-cutting document infrastructure. Root parts declare the OpenDocument edition. Cells, fields, and form properties pair `office:value-type` with typed payload attributes. DDE elements name external links and how often they refresh. Hyperlinks and forms choose target frames; annotations pair start and end markers by name.

## Concepts

Part 3 §19.370–§19.390 spans dynamic data exchange, typed values in tables and fields, document identity on root elements, navigation targets, and annotation visibility. The same local name on `table:table-cell` versus `office:dde-source` has unrelated meaning, so host resolution comes first.

## Host routing

- **Document roots** — `office:version` on `office:document`, `office:document-content`, `office:document-styles`, `office:document-meta`, and `office:document-settings`; `office:mimetype` only on flat `office:document`.
- **DDE** — `office:automatic-update`, `office:dde-application`, `office:dde-item`, `office:dde-topic`, and `office:name` on `office:dde-source` and `text:dde-connection-decl`; `office:conversion-mode` only on `office:dde-source`.
- **Typed values** — `office:value-type` with payload attributes on table cells (including covered and change-track), text variables, form properties, and database columns.
- **Navigation** — `office:target-frame-name` and `office:title` on text and drawing links; `office:target-frame` on forms and buttons; `office:server-map` on `draw:a`.
- **Annotations** — `office:display` and paired `office:name` on `office:annotation` and `office:annotation-end`.

## DDE refresh and conversion

`office:automatic-update` defaults to true on DDE sources and connection declarations. True refreshes linked data automatically; false waits for an explicit user update.

The server triple `office:dde-application`, `office:dde-topic`, and `office:dde-item` selects which external payload arrives. `office:name` labels the declaration for pairing with fields.

`office:conversion-mode` on `office:dde-source` chooses how numeric payloads parse: into the default data style (default), into English number format, or as plain text (`keep-text`).

## Typed values and value-type

`office:value-type` is mandatory on each carrier. Allowed types are boolean, currency, date, error, float, percentage, string, time, and void.

| Value type | Payload attributes |
| --- | --- |
| boolean | `office:boolean-value` |
| currency | `office:value` and `office:currency` |
| date | `office:date-value` |
| error | error string attribute |
| float / percentage | `office:value` |
| string | `office:string-value`, or element text when the attribute is absent |
| time | `office:time-value` |
| void | none |

When the type is not string, or element text disagrees with the logical value, the listed `office:` attributes hold the authoritative value. `text:user-defined` fields honor `office:boolean-value`, `office:date-value`, `office:time-value`, `office:string-value`, or `office:value` only when the matching `meta:user-defined` type agrees.

## Document version and mimetype

Every XML part of an OpenDocument 1.4 package must carry `office:version` with the token `1.4`, identifying which edition governs schema and interpretation. Earlier producers sometimes omitted version; readers should still accept older tokens.

Flat single-file documents include `office:mimetype` on `office:document` with the same class token used in packaged `mimetype` streams.

## Hyperlinks, forms, and server maps

`office:target-frame-name` on content hyperlinks and `office:target-frame` on form controls accept `_blank`, `_parent`, `_self`, `_top`, or a named frame (default `_blank` on forms). When `xlink:show` is present, `_blank` should pair with `new` and other targets with `replace`.

`office:title` on `text:a` and `draw:a` supplies a short accessible description, commonly shown as a tooltip.

`office:server-map` on `draw:a` (default false) appends click coordinates to the link target for server-side image maps.

## Annotations

`office:display` on `office:annotation` toggles whether annotation UI appears. `office:name` links each annotation start to its `office:annotation-end`; the pair's name must be unique in the document. Other uses of `office:name` (hyperlinks, shapes, DDE) do not require global uniqueness except for annotation pairs.

## Viewer checklist

- Require `office:version` `1.4` on each document root part; read `office:mimetype` on flat files.
- Honor DDE automatic refresh and conversion mode before binding external data.
- Read `office:value-type`, then the matching payload attributes on cells and fields.
- Apply frame, title, and server-map attributes only on hyperlink and form hosts.
- Match annotation ends by `office:name` and respect `office:display` on annotations.