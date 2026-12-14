---
id: "mce/compat"
title: "OOXML Markup Compatibility (AlternateContent, Choice, Fallback, Ignorable)"
format: "OOXML OPC / Part 3 MCE"
elements: ["mc:AlternateContent","mc:Choice","mc:Fallback","mc:Ignorable","mc:ProcessContent","mc:MustUnderstand","mc:PreserveElements","mc:PreserveAttributes"]
facts: ["mce.ns","mce.alternateContent","mce.choice.requires","mce.fallback","mce.ignorable","mce.processContent","mce.ignorable.scopingRules","mce.mustUnderstand.abort","mce.processContent.wildcardsAndAttrs","mce.preserveElementsAndAttributes","mce.officeExtensionNamespaces","mce.subsumptionAndChoiceStrategy","mce.viewer","mce.applicationDefinedExtensionElements"]
tests: ["corpus/docx/t28-mc-alternate-content.docx","corpus/docx/alloy-dup-fallback.docx"]
written_from: "facts only (no spec text in writer context)"
---

# OOXML Markup Compatibility and Extensibility (MCE)

**What a viewer does with it:** preprocess Markup Compatibility (`http://schemas.openxmlformats.org/markup-compatibility/2006`, prefix `mc`) across WML, SML, PML, and DML parts by selecting strictly the first matching `mc:Choice` or optional `mc:Fallback`, scoping `mc:Ignorable` / `mc:ProcessContent`, suspending MCE inside `extLst/ext` extension blocks, and enforcing `mc:MustUnderstand` after branch pruning.

## `AlternateContent`, exact URI matching, and extension namespaces

`mc:AlternateContent` holds one or more ordered `mc:Choice` branches followed by zero or one `mc:Fallback` branch; duplicate `mc:Fallback` elements or empty containers violate the content model (`corpus/docx/alloy-dup-fallback.docx`). Preprocessors pick strictly the first `mc:Choice` whose whitespace-separated `@Requires` namespace prefixes are all understood—never merging sibling branches. If every `mc:Choice` fails, `mc:Fallback` is selected; if no `mc:Choice` matches and no `mc:Fallback` is present, nothing is emitted.

ECMA-376 1st edition Part 3 defined namespace subsumption, **but 3rd–5th editions removed subsumption so MCE processors match exact namespace URIs only**. Office documents declare `mc:Ignorable` on root elements and wrap features such as shapes, ink, equations, and slicers in `mc:AlternateContent` (for example `Choice Requires="wps"` paired with a VML `w:pict` `Fallback`). Viewers must advertise a prefix in `Choice/@Requires` only when they actually implement its rendering.

Common Microsoft Office extension namespaces under `http://schemas.microsoft.com/office/` include:

- **Word:** `w14` (`word/2010/wordml`), `w15` (`word/2012/wordml`), `w16` (`word/2018/wordml`), `w16se` (`word/2015/wordml/symex`), `w16cid` (`word/2016/wordml/cid`), `w16cex` (`word/2018/wordml/cex`), `wps` (`word/2010/wordprocessingShape`), `wpg` (`word/2010/wordprocessingGroup`), `wpc` (`word/2010/wordprocessingCanvas`).
- **Shared / Drawing / Presentation / Spreadsheet:** `a14` (`drawing/2010/main`), `a16` (`drawing/2014/main`), `p14` (`powerpoint/2010/main`), `p15` (`powerpoint/2012/main`), `x14` (`spreadsheetml/2009/9/main`), `x15` (`spreadsheetml/2010/11/main`).

## `Ignorable`, `ProcessContent`, `MustUnderstand`, `Preserve*`, and `extLst`

- **`mc:Ignorable`:** whitespace-separated prefixes bound to in-scope `xmlns:<prefix>` declarations on the element or an ancestor. Ignorability scopes downward to resolved namespace URIs in that subtree so unrecognized elements and attributes drop instead of failing load; declaring an unbound prefix or the `mc` namespace URI itself is a non-conformant MCE error.
- **`mc:ProcessContent`:** whitespace-separated QNames (`prefix:localName`) or wildcards (`prefix:*`) under in-scope `mc:Ignorable` prefixes. Unrecognized matching wrapper tags and attributes are dropped while child nodes splice inline into the parent for recursive MCE processing (`xml:lang`, `xml:space`, and `xml:base` are disallowed on elements marked for `ProcessContent` unwrapping).
- **`mc:MustUnderstand`:** evaluated *after* `mc:AlternateContent` pruning (so `mc:MustUnderstand` inside unselected `Choice`/`Fallback` branches never fires). Any listed prefix resolving to an ununderstood namespace URI must abort loading that XML part deterministically.
- **`mc:PreserveElements` / `mc:PreserveAttributes`:** removed from ECMA-376 3rd–5th edition Part 3 but still emitted in Office 2007+ files as round-trip editor hints; read-only viewers ignore them and strip unconsumed ignorable items normally.
- **Application-defined extension elements (`extLst` / `a:ext`, `p:ext`, `x:ext`):** MCE preprocessing suspends inside application-defined extension elements. Nested unknown non-ignorable elements, `mc:MustUnderstand`, and `mc:AlternateContent` pass through untouched without part-level mismatch errors; consumers evaluate an `ext` subtree only when they recognize its `@uri`.

## Viewer checklist

- Match `mc:Choice/@Requires` by exact understood namespace URI only, picking strictly the first matching `Choice` or else `Fallback` without merging branches.
- Prune unselected `Choice`/`Fallback` branches before checking `mc:MustUnderstand`, and suspend MCE processing inside `extLst`/`ext` extension elements.
- Strip unconsumed `mc:Ignorable` attributes/elements (splicing children for `mc:ProcessContent`) and ignore `mc:PreserveElements`/`mc:PreserveAttributes`.
