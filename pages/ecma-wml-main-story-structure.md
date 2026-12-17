---
id: "ecma/wml-main-story-structure"
title: "WordprocessingML main document story (ECMA-376 Part 1 §17.2)"
format: "OOXML"
elements: ["w:document","w:body","w:p","story","Main Document part"]
facts: ["ecma.wmlMainStory.categoryRole","ecma.wmlMainStory.twoInformationKinds","ecma.wmlMainStory.storyDefinition","ecma.wmlMainStory.propertiesAppliedToStories","ecma.wmlMainStory.mainStoryLocation","ecma.wmlMainStory.bodyEditingSurface","ecma.wmlMainStory.blockLevelMarkup","ecma.wmlMainStory.paragraphInBodyIsMainStory","ecma.wmlMainStory.documentRoot","ecma.wmlMainStory.conformanceAttribute","ecma.wmlMainStory.strictConformanceLiteral","ecma.wmlMainStory.minimalShell","ecma.wmlMainStory.auxiliaryStoriesContrast","ecma.wmlMainStory.backgroundSiblingOfBody","ecma.wmlMainStory.ctDocumentSchema","ecma.wmlMainStory.ctBodySchema","ecma.wmlMainStory.sectionPropertiesTail","ecma.wmlMainStory.partRelationship","ecma.wmlMainStory.renditionPipeline","ecma.wmlMainStory.informativeExamples"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Main document story

**What a viewer does with it:** open the Main Document part, read `w:document` and `w:body`, and treat paragraphs and block-level children under `body` as the primary editable flow while auxiliary parts supply comments, headers, and footers.

## Stories and properties

A Wordprocessing package combines **properties** (styles, numbering, settings) with **stories** (paragraph containers). Properties apply to every story during rendition.

The **main document story** holds most user-visible content inside `w:body` in the Main Document part. Paragraphs under `body` belong to this story; paragraphs rooted in other parts form separate stories.

## Document shell

The **document** element wraps `body` and optional `background`. Its **conformance** attribute declares WML Strict versus transitional processing; when omitted, consumers assume transitional.

**Block-level markup** in `body` includes tables and structured containers as siblings of paragraphs—iterate mixed children rather than assuming a flat paragraph list.

## Packaging notes

Follow OPC relationships to the Main Document part before auxiliary comment or style parts. Resolve styles and numbering once, then layout each story with the shared definition set.