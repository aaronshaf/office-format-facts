---
id: "wml/oi29500-custom-xml-smart-tags"
title: "WordprocessingML custom XML and smart tags: MS-OI29500 notes for Word behaviour"
format: "Office Open XML WordprocessingML"
elements: ["w:attr","w:customXml","w:smartTag","w:ins","w:del","w:moveTo","w:moveFrom"]
facts: ["wml.oi29500CustomXml.attrName","wml.oi29500CustomXml.smartTagAttrUri","wml.oi29500CustomXml.inlineRevisionWrappers","wml.oi29500CustomXml.inlineParents","wml.oi29500CustomXml.uriDeclared","wml.oi29500CustomXml.elementNcName"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# WordprocessingML custom XML and smart tags

**What a viewer does with it:** decide which custom XML wrappers, attributes, and smart tag properties Word accepts, and which ones make Word refuse the file.

## Attributes

Custom XML attribute names must be XML NCNames of at most 255 characters.

Smart tag property `uri` values must equal the fixed Office smart-tag namespace name. Any other value is nonconforming.

## Inline custom XML

Inline `customXml` cannot sit inside `ins`, `del`, `moveTo`, or `moveFrom`. Word refuses to load a file that does this.

Word accepts inline `customXml` under `deg`, `den`, `e`, `fName`, `lim`, `num`, `oMath`, `sub`, and `sup` as well as the standard's listed parents.

## Namespace declarations and element names

For inline, cell-level, and block-level `customXml`, the namespace named by `uri` must have a matching `attachedSchema` entry. Without one, Word refuses to open the file.

The `element` attribute on `customXml` (all levels) must be an XML NCName of at most 255 characters. On `smartTag` it must be an NCName, with no length cap stated.

## Viewer checklist

- Reject custom XML attribute names that are not NCNames or are too long.
- Accept only the fixed smart-tag namespace name in smart tag property `uri` values.
- Treat inline custom XML inside revision wrappers as a file Word itself refuses.
- Allow inline custom XML under the extra math and function parents listed above.
- Confirm each custom XML `uri` has an `attachedSchema` declaration before rendering.
- Treat `element` values that are not valid NCNames as malformed.
