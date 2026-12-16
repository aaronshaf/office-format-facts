---
id: "odf/14-normative-delta"
title: "ODF 1.4 Normative Delta: Version Tokens, Writing Modes, Colour Themes, and Encryption"
format: "odf"
elements: ["office:document","manifest:manifest","style:writing-mode","style:text-combine","style:text-emphasize","style:page-number","style:first-page-number","draw:color-table","style:cell-protect","text:list-level-style-number","draw:enhanced-geometry","style:contextual-spacing","chart:mean-value","manifest:encryption-data"]
facts: ["odf.v14.versionDeclaration","odf.v14.writingModeValues","odf.v14.textCombineEmphasis","odf.v14.pageNumberSemantics","odf.v14.themeColorPalette","odf.v14.cellProtection","odf.v14.listNumberSync","odf.v14.drawGeometryMarkers","odf.v14.contextualSpacing","odf.v14.chartStatistics","odf.v14.openFormulaAdditions","odf.v14.encryptionDataAEAD","odf.v14.deprecatedAttributes","odf.v14.viewerChecklist"]
written_from: "facts only (no spec text in writer context)"
---

# ODF 1.4 Normative Delta

**What a viewer does with it:** accept root parts that declare version 1.4 without rejecting the package, map the newer writing-mode and page-number tokens with a fallback to the 1.2 vocabulary, render colours from resolved values rather than relying on theme resolution, treat spreadsheet function additions as unverified, and choose decryption settings from the manifest rather than from the version token.

Most of this set describes what is stable across the 1.2 and 1.3 family and marks what is still an open question for 1.4. Every fact whose 1.4-specific wording has not been checked against spec text carries an `inferred` confidence and a note.

## Versioning and packaging

Root XML parts declare the version through `office:version`, and the manifest declares `manifest:version`. The 1.4 token follows the same pattern as earlier versions, but the exact token on each root part should be confirmed before a writer depends on it. Readers should accept 1.2, 1.3, and 1.4 tokens on these attributes alike.

Encryption metadata sits in `manifest:encryption-data`. The base profile uses password-based key derivation and a block cipher in a chaining mode. Planning notes also name authenticated encryption and memory-hard key derivation as 1.4 candidates, but those are unconfirmed. Read the algorithm and key-derivation names from the manifest rather than assuming them from the version.

## Writing modes, page numbers, and text runs

`style:writing-mode` has a base vocabulary from the 1.2 and 1.3 family. Planning notes add six tokens for 1.4, four of which are block-direction combinations with no CSS Writing Modes keyword. The two sideways tokens match CSS keywords. Treat the additions as unconfirmed.

`style:page-number` and `style:first-page-number` control numbering. An automatic value continues from the preceding page or section, and a continue value on the first-page setting keeps the document-wide count across section boundaries. The meaning of a zero value is an open question for 1.4.

`style:text-combine` and `style:text-emphasize` apply to East Asian text runs. The 1.4 refinements concern which runs they cover; the exact new values are not confirmed.

## Colour and geometry

Earlier versions express colours as literal RGB values, with named colours in a colour table. The 1.4 theme palette named in planning notes, with luminance and tint or shade modifiers, is not confirmed at the element or attribute level. A renderer should draw from resolved RGB and ignore modifiers it does not recognise.

Custom geometry uses `draw:enhanced-geometry`, extrusion attributes, and marker start and end attributes. The claim that 1.4 aligns marker orientation exactly with SVG path rules is the item most in need of checking against spec text.

## Lists, cells, spacing, and charts

`style:num-letter-sync` and `text:start-value` on list level number styles keep letter sequences aligned with numeric ones and set the first ordinal. How a restart interacts with letter synchronisation is the open question.

`style:cell-protect` has four base values. A per-cell content-protection flag appears in planning notes as a 1.4 refinement without a confirmed name.

`style:contextual-spacing` suppresses margins between adjacent paragraphs sharing one paragraph style. Its scope for neighbours with different styles and for list items is a 1.4 clarification that is not confirmed here.

Chart statistics include mean-value indicators and regression curves from the 1.2 vocabulary. The 1.4 additions of per-series data-label scoping and a moving-type regression option are unconfirmed.

## Spreadsheet function additions

Planning notes list candidate additions spanning conditional aggregates, text joining, lookup and match variants, `LET`, and dynamic-array functions. Most of these names come from a spreadsheet product rather than the standard. Until each name is checked against the OpenFormula catalogue, a viewer should fall back to cached cell values.

## Deprecations

A verified list of attributes discouraged or removed in 1.4 is an open item. Producers should stop writing values known to be superseded, and readers should keep accepting the 1.2 and 1.3 forms.

## Viewer checklist

- Accept `office:version` tokens 1.2, 1.3, and 1.4 on root parts without failing the package.
- Map writing-mode tokens with the 1.2 set as the fallback, and treat unknown tokens as horizontal.
- Render colours from resolved RGB and ignore unknown theme modifiers.
- Treat OpenFormula 1.4 function names as unverified, and prefer cached cell values.
- Select decryption algorithm and key derivation from the manifest, and do not assume authenticated encryption.
