---
id: "wml/paragraph"
title: "Word paragraphs (w:p)"
format: "OOXML WordprocessingML"
elements: ["w:p","w:pPr"]
facts: ["wml.p.children","wml.p.attrs","wml.ns"]
tests: ["corpus/docx/t01-two-plain-runs.docx"]
license: "CC0-1.0"
written_from: "facts only (no spec text in writer context)"
writer: "poc-writer-v0"
similarity_gate: "see reports/similarity.json"
---

# Word paragraphs

**What a viewer does with it:** start a new block, lay out its runs left to right (or right to left for RTL text), and apply the block's settings from the optional properties child.

## Shape

Inside the body, each block of text is one `w:p`. Its first child, if there is one, is `w:pPr`, which holds block-level settings such as the named style, alignment, spacing and indents. Everything after that is inline content: mostly runs (`w:r`), plus hyperlinks, simple fields and a few rarer wrappers that themselves contain runs.

```xml
<w:p>
  <w:pPr><w:pStyle w:val="Heading1"/></w:pPr>
  <w:r><w:t>Chapter one</w:t></w:r>
</w:p>
```

An empty `<w:p/>` is legal and still takes up one line of height in the output, sized from the paragraph mark's formatting.

## Attributes you can skip

The five `w:rsid…` attributes are editing-session stamps (eight hex digits). They never change how a page looks, so a viewer can drop them.

## Viewer checklist

- Treat each `w:p` as one block, even when it has no runs.
- Read `w:pPr` first, then walk the inline children in order.
- Descend into hyperlink and field wrappers rather than skipping them, or their text disappears.
