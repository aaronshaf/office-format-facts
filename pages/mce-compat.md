---
id: "mce/compat"
title: "OOXML Markup Compatibility (AlternateContent, Choice, Fallback, Ignorable)"
format: "OOXML OPC / Part 3 MCE"
elements: ["mc:AlternateContent","mc:Choice","mc:Fallback","mc:Ignorable","mc:ProcessContent"]
facts: ["mce.ns","mce.alternateContent","mce.choice.requires","mce.fallback","mce.ignorable","mce.processContent","mce.viewer"]
tests: ["corpus/docx/t28-mc-alternate-content.docx","corpus/docx/alloy-dup-fallback.docx"]
written_from: "facts only (no spec text in writer context)"
---

# OOXML Markup Compatibility and Extensibility (MCE)

**What a viewer does with it:** resolve `mc:AlternateContent` by choosing strictly the first `mc:Choice` whose space-separated `@Requires` prefixes are understood, else rendering `mc:Fallback` cleanly without double-counting sibling branches.

## `AlternateContent` selection and invalid structures

Each `mc:AlternateContent` container holds one or more `mc:Choice` branches and zero or one `mc:Fallback`. Multiple `mc:Fallback` children or empty containers violate the content model (witnessed in [markup_compat.als](../formal/alloy/markup_compat.als)). In LibreOffice Writer 24.2, extension prefixes such as `w14` and `wps` match supported `Choice` branches while unrecognized prefixes select `Fallback`.

## Ignorable and unwrapped extensions

`mc:Ignorable` lets readers drop unrecognized elements and attributes safely; `mc:ProcessContent` preserves nested content inside stripped containers unless `mc:MustUnderstand` blocks loading.

- Evaluate `mc:Choice/@Requires` tokens exhaustively against supported prefixes.
- Never render both `mc:Choice` and `mc:Fallback` from the same container.
- Drop unconsumed `mc:Ignorable` subtrees unless unwrapped by `mc:ProcessContent`.
