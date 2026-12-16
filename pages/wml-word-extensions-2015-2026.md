---
id: "wml/word-extensions-2015-2026"
title: "Word 2015–2026 extensions: calendars, numbering, compatibility, text effects, and comment identity (MS-DOCX §2.2–§2.14)"
format: "ooxml"
facts: ["wml.wordExt.calendarUmAlQura","wml.wordExt.restartNumberingAfterBreak","wml.wordExt.compatAllowTextAfterFloatingTableBreak","wml.wordExt.compatAllowHyphenationAtTrackBottom","wml.wordExt.compatUsePre2018iOSMacLayout","wml.wordExt.numFmtStringExtensions","wml.wordExt.symExExtendedSymbol","wml.wordExt.durableIdOnNumbering","wml.wordExt.glowAndShadowEffects","wml.wordExt.reflectionEffect","wml.wordExt.textFillAndOutlineEffects","wml.wordExt.scene3dCameraAndLightRig","wml.wordExt.props3dAndBevel","wml.wordExt.sharedTextEffectEnumerations","wml.wordExt.extensionListStructure","wml.wordExt.commentsExtensibleStructure","wml.wordExt.dateUtcTrackedChanges","wml.wordExt.commentEntityInfo"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Word 2015–2026 extensions: calendars, numbering, compatibility, text effects, and comment identity

**What a viewer does with it:** select the Um Al-Qura calendar when understood, restart numbering at section breaks, apply the floating-table and track-bottom hyphenation compatibility flags and the Mac metric switch, resolve extended numeral strings, render the `w14` text effects (glow, shadow, reflection, fill, outline, 3-D scene and extrusion), read extended symbols and durable identifiers, and follow the 2018–2026 comment extension, date, and entity parts.

## Calendar and numbering

- **Calendar type** (`wml.wordExt.calendarUmAlQura`): `umalqura` joins the calendar enumeration. Write it inside `mc:AlternateContent` with a hijri fallback.
- **Numbering restart** (`wml.wordExt.restartNumberingAfterBreak`): `w15:restartNumberingAfterBreak` on `w:abstractNum` restarts the list at the next section.
- **Durable numbering identifiers** (`wml.wordExt.durableIdOnNumbering`): `w16cid:durableId` identifies a numbering instance, `w:num`, as well as a comment. The spec types it twice, once as hex and once as decimal, so treat the value as an opaque key. Comment identity is held separately in `CT_CommentId`, next to the comment's last `paraId`.

## Compatibility settings

| Setting | Default | Effect |
|---------|---------|--------|
| `allowTextAfterFloatingTableBreak` (`wml.wordExt.compatAllowTextAfterFloatingTableBreak`) | false | When true, text after a split floating table may share the table's page and flow around it |
| `allowHyphenationAtTrackBottom` (`wml.wordExt.compatAllowHyphenationAtTrackBottom`) | false | When true, a hyphenated line may end a page or column, and `useWord2013TrackBottomHyphenation` is ignored |
| `useWord2013TrackBottomHyphenation` | absent acts as true | When false, only the hyphenated word moves forward |
| `usePre2018iOSMacLayout` (`wml.wordExt.compatUsePre2018iOSMacLayout`) | platform-based | Selects Mac font metrics; absent means decide by the current platform |

The Mac setting's name says pre-2018, but its text describes pre-2025 metrics. Confirm the intended year before implementing.

## Extended numeral formats

`wml.wordExt.numFmtStringExtensions` covers two tables. The first maps sample numeral strings for many scripts (Japanese, Korean, Chinese, Arabic, Hebrew, Hindi, Thai, Vietnamese, Cyrillic, and Greek) onto `ST_NumberFormat` values. The second defines the generation rules for alphabetic sequences, which use a 29-symbol set, and for zero-padded decimals padded to 3, 4, or 5 digits. The cached text does not separate the first table's columns cleanly, so check token pairs against the source document.

## Symbols

`w16se:symEx` (`wml.wordExt.symExExtendedSymbol`) mirrors `w:sym`, with `font` plus a `char` in long hex rather than the shorter hex used by `w:sym`. Use it for code points beyond that range.

## Text effects

These run-property extensions sit under `w14`. Their enumeration values are shared across facts.

- **Glow and shadow** (`wml.wordExt.glowAndShadowEffects`): glow has a radius and one color. Shadow has a blur radius, offset distance and direction, percentage scale (negative flips), skew, alignment, and one color.
- **Reflection** (`wml.wordExt.reflectionEffect`): blur, start and end opacity with their ramp positions, offset distance and direction, fade direction, scale, skew, and alignment, with no children.
- **Text fill and outline** (`wml.wordExt.textFillAndOutlineEffects`): a fill holds at most one of no fill, solid, or gradient. An empty fill is solid black, and an absent fill leaves the run color in charge. A gradient uses stops with positions, plus either a linear shade or a path shade (linear at angle 0 by default). An outline has width, cap, compound style, and pen alignment, and holds one fill, an optional dash, and one join. The spec states that an empty outline falls back to a bevel join. Verify that default.
- **3-D scene** (`wml.wordExt.scene3dCameraAndLightRig`): a camera with a required preset and a light rig with a required preset, a direction token, and an optional rotation.
- **3-D properties** (`wml.wordExt.props3dAndBevel`): top and bottom bevels (width, height, preset), extrusion and contour colors (black by default), extrusion height, contour width, and a material preset (default `warmMatte`).

`wml.wordExt.sharedTextEffectEnumerations` gathers the compound-line, cap, pen-alignment, and rectangle-alignment token lists.

## Comment extensions and identity (2018–2026)

- **Extension lists** (`wml.wordExt.extensionListStructure`): `w16:extLst` holds `w16:ext` children, each with a `uri` token and lenient content. Keep unrecognized payloads intact.
- **Comments extensible** (`wml.wordExt.commentsExtensibleStructure`): a root with `commentExtensible` children and an optional list. Each child carries a required durable id, an optional UTC date, and an optional follow-up flag. The flag must be absent on replies. When the flag is on, the body may be hidden. A reactions payload sits under a fixed-GUID extension whose schema is in another spec.
- **UTC dates on revisions** (`wml.wordExt.dateUtcTrackedChanges`): `w16du:dateUtc` on tracked-change markup gives a UTC time for ordering.
- **Comment entity info** (`wml.wordExt.commentEntityInfo`): `w16cei:commentEntityInfo` has an optional list and an unsigned `entityType` that defaults to 0. The cached text does not give its host element or its value list.

## Gaps and verification

- **Numbering identifiers:** two typings for the same attribute on the same host. Confirm which Word writes.
- **Mac metric setting:** name and body disagree on the year (pre-2018 vs pre-2025).
- **Numeral tables:** column separation in the first table of §2.4 is unclear in the cached text.
- **Empty outline join:** the bevel default for an empty `textOutline` is as stated and unverified.
- **Comment entity info:** placement and value list are not in the cached text.
- **Unit scaling:** the glow, shadow, and reflection units follow DrawingML conventions that this page does not restate.
- **Not repeated here:** `w14:stylisticSets` (§2.6.1.24) and the OpenType feature elements are covered by the existing OpenType fact set, so they are not listed here.
