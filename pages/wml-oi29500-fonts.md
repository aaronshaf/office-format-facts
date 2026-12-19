---
id: "wml/oi29500-fonts"
title: "WordprocessingML fonts: MS-OI29500 notes for Word behaviour"
format: "Office Open XML WordprocessingML"
elements: ["w:altName","w:charset","w:embedBold","w:embedBoldItalic","w:embedItalic","w:embedRegular","w:embedTrueTypeFonts","w:family","w:font","w:notTrueType","w:panose1","w:pitch","w:sig"]
facts: ["wml.oi29500Fonts.substitutionFieldsSessionReuse","wml.oi29500Fonts.oneEmbeddedFacePerName","wml.oi29500Fonts.embedVariantRelationshipId","wml.oi29500Fonts.altNameWholeString","wml.oi29500Fonts.altNameMaxLength","wml.oi29500Fonts.altNameRoundtripByInstallState","wml.oi29500Fonts.altNameWrittenOnUnknownResolve","wml.oi29500Fonts.charsetCharacterSetIgnored","wml.oi29500Fonts.embedTrueTypeSkipsSubstituted","wml.oi29500Fonts.fontNameLength","wml.oi29500Fonts.fontNameCaseInsensitive","wml.oi29500Fonts.fontNameAtPrefixVertical","wml.oi29500Fonts.panose1DroppedWhenUninstalled","wml.oi29500Fonts.sigUsb0ClearedOnUnresolved","wml.oi29500Fonts.sigCsbHexWidth"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# WordprocessingML fonts

**What a viewer does with it:** read font table rows the way Word does — substitution metadata that can change in-session, one embedded binary per name, and the narrower name and signature rules Word actually stores.

## Substitution fields and session reuse

If a named face is missing but that same name was already opened in this process, Word may refresh `altName`, `charset`, `family`, `notTrueType`, `panose1`, `pitch`, and `sig`. `panose1` is also dropped for faces that are not installed. `charset`'s `characterSet` attribute is unused.

For an unknown face that cannot be mapped from the alternate name or character set, `usb0` bits on `sig` may be forced to zero whenever `csb0` is set. Word reads `csb1` and `csb2` as eight hex digits.

## Alternate names

`altName` `val` is a single substitute face, not a comma-separated list, and it is capped at 31 characters. Installed faces lose `altName` on save. Other faces keep the first in-process value and restore it on later loads. Mapping an unknown face overwrites `altName` with the mapped name.

## Embedded faces

Word paints one embedded binary per face name. If the regular, bold, italic, and bold-italic slots disagree, one binary is used for every style, including across concurrently open documents. A save writes all four slots as embeddings of that same face. Each slot is located by a relationship id. `embedTrueTypeFonts` does not store a face that was filled in only by substitution.

## Font names

A `font` name is 1 to 31 characters and matches without regard to letter case. A leading `@` marks the face for vertical layout.

## Viewer checklist

- Allow substitution fields to change when the same face name was already opened in this process.
- Treat `altName` as one name of at most 31 characters; expect it to vanish for installed faces and to be overwritten when an unknown face is mapped.
- Use one embedded binary per name for every style slot, resolved from the relationship id; skip embedding a substitute-only face.
- Reject empty names and names longer than 31 characters; compare names case-insensitively; honour a leading `@` as a vertical-layout marker.
- Ignore `characterSet`; drop `panose1` when the face is not installed; parse `csb1`/`csb2` as eight hex digits and distrust `usb0` on an unresolved unknown face.
