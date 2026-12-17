---
id: "dml/command-monikers-changes"
title: "Office 2013 DrawingML command namespace: change records, content monikers, and change-bit vocabularies (MS-ODRAWXML §2.29)"
format: "Office 2013 DrawingML command and change-tracking vocabulary (MS-ODRAWXML)"
elements: ["cxnSpMkLst","deMkLst","graphicFrameMkLst","grpSpMkLst","inkMkLst","picMkLst","spMkLst","txMkLst","chgData","extLst"]
facts: ["dml.cmd.namespaceOverview","dml.cmd.rootMonikerElements","dml.cmd.changesDataCommon","dml.cmd.connectorChanges","dml.cmd.groupShapeChanges","dml.cmd.inkChanges","dml.cmd.pictureChanges","dml.cmd.shapeChanges","dml.cmd.graphicFrameChanges","dml.cmd.connectorMonikers","dml.cmd.graphicFrameMonikers","dml.cmd.groupShapeMonikers","dml.cmd.inkMonikers","dml.cmd.pictureMonikers","dml.cmd.shapeMonikers","dml.cmd.drawingElementMonikers","dml.cmd.textCharRangeMonikers","dml.cmd.textCharRangeMoniker","dml.cmd.textCharRangeContext","dml.cmd.changeBitSharedValues","dml.cmd.changeBitFamilyExtensions","dml.cmd.changeBitListTypes"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# Office 2013 DrawingML command namespace: change records, content monikers, and change-bit vocabularies

**What a reader does with it:** Office 2013 added a small namespace beside DrawingML that records edits to drawing objects and gives each object a stable identity across revisions. Nothing in it is needed to draw a slide, sheet, or document. A reader uses it to answer two questions: which object changed, and what kind of change happened. This page covers the whole namespace, which is section 2.29 of MS-ODRAWXML. The companion page `dml/odrawxml-part-structures-security` covers the structural examples and the security sections.

## Namespace and root elements (§2.29, §2.29.1)

`dml.cmd.namespaceOverview` is the entry point. The namespace declares eight top-level elements, twenty-three complex types, and twelve simple types, and it declares no attributes of its own. A viewer that only renders content can skip the whole namespace.

`dml.cmd.rootMonikerElements` maps each root element to the complex type it carries. The eight are the connector, drawing element, graphic frame, group shape, ink, picture, shape, and text character range moniker lists. The element name tells a reader which object family a moniker identifies, and the family in turn decides which leaf type comes last in the list.

## Shared change metadata (§2.29.3.1)

`dml.cmd.changesDataCommon` is the metadata block that all six change records share. It holds an optional extension list, a set of identity attributes (display name, user identifier, identity provider, device identifier, and email), a set of version attributes (date and time, a per-device counter, and a GUID), and an optional user-action integer. Every attribute is optional.

The identity attributes describe a person, so a viewer should not display or export them unless the user asked for change details. The per-device counter only orders edits made on one device. When edits from several devices are compared, the date and time is the better guide.

## Change records by object family (§2.29.3.2, §2.29.3.7, §2.29.3.10, §2.29.3.13, §2.29.3.16, §2.29.3.19)

Each object family has one change record. All six follow the same pattern: an optional change-metadata child, one required moniker list child, an optional extension list, and one required `chg` attribute holding one or more change tokens. Only the moniker list element name differs.

`dml.cmd.connectorChanges` records an edit to a connector and names it through a connector moniker list. `dml.cmd.groupShapeChanges` records an edit to a group and names it through a group shape moniker list. `dml.cmd.inkChanges` records an edit to an ink object, `dml.cmd.pictureChanges` one to a picture, `dml.cmd.shapeChanges` one to a shape, and `dml.cmd.graphicFrameChanges` one to a graphic frame. In every case the `chg` value is split on whitespace and each token is checked against that family's vocabulary, described below.

## Content monikers by object family (§2.29.3.3 to §2.29.3.4, §2.29.3.5 to §2.29.3.6, §2.29.3.8 to §2.29.3.9, §2.29.3.11 to §2.29.3.12, §2.29.3.14 to §2.29.3.15, §2.29.3.17 to §2.29.3.18)

A moniker list is a sequence of entries. The leading entries form the shared drawing moniker list defined in the PresentationML companion specification. The final entry is the family's own leaf moniker. Each leaf carries a required identifier and an optional creation GUID.

`dml.cmd.connectorMonikers`, `dml.cmd.graphicFrameMonikers`, `dml.cmd.groupShapeMonikers`, `dml.cmd.inkMonikers`, `dml.cmd.pictureMonikers`, and `dml.cmd.shapeMonikers` each describe one family. Read the whole list, not only the leaf. The leading entries place the object inside its container, and the leaf identifier alone may repeat across containers. The creation GUID, when present, records the shape's creation and can help when the numeric identifier has been reassigned.

## Generic and text range monikers (§2.29.3.20 to §2.29.3.23)

`dml.cmd.drawingElementMonikers` is a catch-all list. Its leaf may be any of the six drawing families. A reader that receives this list should read the leaf's element name to find the family before choosing a handler.

`dml.cmd.textCharRangeMonikers` identifies a span of characters inside a text body. Its leaf is either a shape moniker, which names the containing shape, or a text character range moniker, which names the span. `dml.cmd.textCharRangeMoniker` gives that span. It has a required signed character position, an optional signed length with a default of zero, and an optional context child. Both position and length count whitespace, tabs, vertical tabs, and carriage returns, so a reader must not strip those characters before counting.

`dml.cmd.textCharRangeContext` is the optional context child. It has an optional unsigned length, defaulting to zero, and a required unsigned hash of the containing text body's plain text. The hash lets a reader tell whether the text body still matches the one the moniker was taken from. The hash formula is defined in another section of the specification and is not repeated here.

## Change-bit vocabularies (§2.29.4.1 to §2.29.4.12)

The six list types each draw on a single-value enumeration for their family. `dml.cmd.changeBitSharedValues` lists the nine tokens that every family shares: add, delete, modify, z-order change, promotion to top level, visibility change, tag replacement, tag deletion, and identifier replacement. The connector, group shape, ink, picture, shape, and graphic frame vocabularies each include those nine.

`dml.cmd.changeBitFamilyExtensions` lists what each family adds. Ink adds a token for recognition output and one for stroke edits. Picture and shape each add a crop token, and the shape version applies to the picture fill on the shape. Graphic frame adds a token for changes to its hosted content. Connector and group shape add nothing beyond the shared set.

`dml.cmd.changeBitListTypes` states the list rule. Each `chg` value is a whitespace-separated list of tokens. Every token must come from the enumeration of its own family, so a token that is valid for ink is not valid on a connector record. A record carries one or more tokens.
