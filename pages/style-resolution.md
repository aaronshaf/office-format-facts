---
id: "style/resolution"
title: "Style resolution and toggles"
format: "OOXML + ODF"
facts: ["style.ooxml.order","style.ooxml.toggle","style.ooxml.basedOn.cycle","style.odf.order","style.odf.percent","style.ooxml.docDefaults","style.ooxml.latentStyles","style.ooxml.linkedStyles","style.ooxml.uiAndNextMetadata","style.odf.defaultStyle","style.odf.autoVsCommon","style.odf.familyScoping","style.ooxml.tableStyleNormalException"]
tests: ["corpus/docx/t05-toggle-styles.docx","corpus/odt/t05-toggle-styles.odt","corpus/docx/alloy-dangling-basedon.docx","corpus/odt/alloy-odf-cyclic-parent-style.odt"]
written_from: "facts only (no spec text in writer context)"
---

# Style resolution

**Goal:** compute the effective character and paragraph properties at each text position before line layout.

## OOXML precedence, defaults, and table-style exception

WordprocessingML run properties resolve from lowest to highest precedence across five tiers:

1. **Document defaults (`w:styles/w:docDefaults`):** `w:pPrDefault/w:pPr` supplies base paragraph properties and `w:rPrDefault/w:rPr` supplies base run properties (falling back to 10 pt and zero paragraph spacing when absent).
2. **Table / numbering context** (when applicable).
3. **Paragraph style chain** (`w:basedOn` walked from root to leaf).
4. **Character style chain** on `w:rStyle`.
5. **Direct `w:rPr`** on the run.

Direct values override inherited ones for non-toggle properties. Across table, paragraph, and character style levels, only the 12 WordprocessingML toggle properties—`w:b`, `w:bCs`, `w:i`, `w:iCs`, `w:caps`, `w:smallCaps`, `w:strike`, `w:outline`, `w:shadow`, `w:emboss`, `w:imprint`, and `w:vanish`—combine via XOR across style levels while direct run formatting sets an absolute on/off. (ECMA-376 forces `true` when `docDefaults` is `true`, whereas Microsoft Word still toggles.)

Inside tables, `w:compatSetting[@w:name="overrideTableStyleFontSizeAndJustification"]` (URI `http://schemas.microsoft.com/office/word`, default `false`) governs a special exception: when `false`, a default paragraph style (`w:style[@w:default="1"]`) specifying an 11 pt or 12 pt font size or left justification does **not** override `w:tblStyle` font size or justification; when `true`, the standard hierarchy applies without special-casing the default paragraph style inside tables.

Walk `w:basedOn` inheritance chains with cycle detection: ECMA-376 does not forbid circular `w:basedOn` references, whereas Microsoft Word rejects loops and viewers must guard against cycles.

### Linked styles and editor metadata

`w:link/@w:val` pairs a paragraph style (`w:pStyle`) with a character style (`w:rStyle`) in Word's UI. Viewers evaluate strictly the style ID referenced on the element (`w:pPr/w:pStyle` or `w:rPr/w:rStyle`) without pulling properties from its linked partner.

Picker and editing metadata—`w:latentStyles` (`w:defLockedState`, `w:defUIPriority`, `w:defSemiHidden`, `w:defUnhideWhenUsed`, `w:defQFormat`, `w:count`) with `w:lsdException/@w:name`, plus `w:next/@w:val`, `w:semiHidden`, `w:unhideWhenUsed`, `w:uiPriority`, and `w:qFormat`—has no effect on static layout and can be ignored during rendering.

## ODF precedence, pools, and family scoping

ODF stores absolute property values with no toggle behavior and cascades from lowest to highest precedence:

1. **`style:default-style`** inside `office:styles` selected by `style:family` (omitting `style:name` and `style:parent-style-name`).
2. **Parent style chain** via `style:parent-style-name` (root to leaf, staying within the matching `style:family`).
3. **Style referenced on the element** (e.g., via `text:style-name`).

Resolve percentage `fo:font-size` values against the parent style's computed font size before applying the value.

Common styles live in `styles.xml` under `office:styles` and serve all streams, whereas `office:automatic-styles` live in separate pools inside `content.xml` (for body nodes) and `styles.xml` (for master headers and footers), typically inheriting from `office:styles` via `style:parent-style-name`. Key lookup maps by `(stream_scope, style:family, style:name)` across all 12 ODF families (`paragraph`, `text`, `section`, `table`, `table-column`, `table-row`, `table-cell`, `graphic`, `presentation`, `drawing-page`, `chart`, `ruby`), noting that paragraph and table-cell styles may bundle `style:text-properties`.

## Viewer checklist

- Seed every cascade with `w:docDefaults` (`OOXML`) or the matching `style:default-style` (`ODF`) and guard `w:basedOn` walks against cycles.
- Apply XOR toggle semantics solely to the 12 toggle properties, honor `overrideTableStyleFontSizeAndJustification`, and ignore `w:link` / `w:latentStyles` / UI metadata during layout.
- Keep per-stream `office:automatic-styles` maps separate and key ODF lookup by `(stream_scope, style:family, style:name)`.
- Resolve ODF percentage font sizes against parent computed values before final layout.
