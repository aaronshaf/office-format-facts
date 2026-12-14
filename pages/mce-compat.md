---
id: "mce/compat"
title: "OOXML Markup Compatibility (AlternateContent, Choice, Fallback, Ignorable)"
format: "OOXML OPC / Part 3 MCE"
elements: ["mc:AlternateContent","mc:Choice","mc:Fallback","mc:Ignorable","mc:ProcessContent","mc:MustUnderstand","mc:PreserveElements","mc:PreserveAttributes"]
facts: ["mce.ns","mce.alternateContent","mce.choice.requires","mce.fallback","mce.ignorable","mce.processContent","mce.ignorable.scopingRules","mce.mustUnderstand.abort","mce.processContent.wildcardsAndAttrs","mce.preserveElementsAndAttributes","mce.officeExtensionNamespaces","mce.subsumptionAndChoiceStrategy","mce.viewer"]
tests: ["corpus/docx/t28-mc-alternate-content.docx","corpus/docx/alloy-dup-fallback.docx"]
written_from: "facts only (no spec text in writer context)"
---

# OOXML Markup Compatibility and Extensibility (MCE)

**What a viewer does with it:** resolve `mc:AlternateContent` by choosing strictly the first `mc:Choice` whose space-separated `@Requires` prefixes are understood, else rendering `mc:Fallback` cleanly without double-counting sibling branches, while respecting subtree `mc:Ignorable`, `mc:ProcessContent`, and `mc:MustUnderstand` rules.

## `AlternateContent` selection, invalid structures, and subsumption

Each `mc:AlternateContent` container holds one or more `mc:Choice` branches and zero or one `mc:Fallback`. Multiple `mc:Fallback` children or empty containers violate the content model (witnessed in [markup_compat.als](../formal/alloy/markup_compat.als)). In LibreOffice Writer 24.2, extension prefixes such as `w14` and `wps` match supported `Choice` branches while unrecognized prefixes select `Fallback`. Under namespace subsumption, readers map superseded extension URIs onto newer compatible revisions before capability checks, and viewers should accept a `Choice/@Requires` prefix only when they render that extension family.

## Ignorable, ProcessContent, Preserve*, MustUnderstand, and extension namespaces

- `mc:Ignorable` binds resolved namespace URIs downward across descendants so unrecognized elements and attributes drop safely instead of failing load.
- `mc:ProcessContent` accepts QNames (`prefix:localName`) or wildcards (`prefix:*`) to unwrap unrecognized outer tags and splice child nodes into the parent (disallowing `xml:lang`/`xml:space`/`xml:base` on the unwrapped wrapper).
- Legacy `mc:PreserveElements` and `mc:PreserveAttributes` act only as round-trip editor hints; read-only viewers drop unconsumed ignorable items normally.
- `mc:MustUnderstand` triggers a deterministic part-load abort if any listed prefix remains ununderstood *after* unselected `mc:Choice`/`mc:Fallback` branches are pruned.
- Common Office extensions share base URI `http://schemas.microsoft.com/office/` with subpaths for Word (`w14` `word/2010/wordml`, `w15` `word/2012/wordml`, `w16` `word/2018/wordml`, `wps` `word/2010/wordprocessingShape`, `wpg` `word/2010/wordprocessingGroup`), Drawing (`a14` `drawing/2010/main`), Presentation (`p14` `powerpoint/2010/main`), and Spreadsheet (`x14` `spreadsheetml/2009/9/main`).

## Viewer checklist

- Evaluate `mc:Choice/@Requires` tokens exhaustively against supported prefixes.
- Never render both `mc:Choice` and `mc:Fallback` from the same container.
- Prune unselected branches before enforcing `mc:MustUnderstand`, and drop unconsumed `mc:Ignorable` subtrees unless unwrapped by `mc:ProcessContent`.
