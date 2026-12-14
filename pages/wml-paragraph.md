---
id: "wml/paragraph"
title: "Word paragraphs (w:p)"
format: "OOXML WordprocessingML"
elements: ["w:p","w:pPr"]
facts: ["wml.p.children","wml.p.attrs","wml.ns"]
tests: ["corpus/docx/t01-two-plain-runs.docx"]
written_from: "facts only (no spec text in writer context)"
---

# Word paragraphs

**What a viewer does with it:** match the WordprocessingML namespace (`w` prefix), start a new block per `w:p`, apply optional `w:pPr` settings first, and lay out inline children in order.

## Namespace and shape

WordprocessingML elements use prefix `w` bound to Transitional `http://schemas.openxmlformats.org/wordprocessingml/2006/main` (Part 1 Strict documents use `http://purl.oclc.org/ooxml/wordprocessingml/main`).

Inside the document body, each paragraph is a `w:p` (`CT_P`) containing:

1. Optional `w:pPr` (`min: 0`, `max: 1`) holding block-level properties such as style, alignment, spacing, and indents.
2. Zero or more `paragraph-content` elements (`EG_PContent`): `w:r`, `w:hyperlink`, `w:fldSimple`, `w:subDoc`, and run-level wrappers.

```xml
<w:p>
  <w:pPr><w:pStyle w:val="Heading1"/></w:pPr>
  <w:r><w:t>Chapter one</w:t></w:r>
</w:p>
```

An empty `<w:p/>` is valid and still occupies one line sized from the paragraph mark's formatting.

## Attributes you can skip

The five revision-session attributes on `w:p`—`w:rsidRPr`, `w:rsidR`, `w:rsidDel`, `w:rsidP`, and `w:rsidRDefault` (4-byte hex identifiers)—record editing session history only and have no visual effect, so viewers ignore them.

## Viewer checklist

- Match both Transitional (`2006/main`) and Strict (`purl.oclc.org`) `w:` namespaces when parsing WordprocessingML parts.
- Treat each `w:p` as a block, reading optional `w:pPr` first before walking `w:r`, `w:hyperlink`, `w:fldSimple`, `w:subDoc`, and run-level groups in order.
- Ignore `w:rsidRPr`, `w:rsidR`, `w:rsidDel`, `w:rsidP`, and `w:rsidRDefault`.
