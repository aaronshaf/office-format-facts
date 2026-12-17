---
id: "pml/pptx-sections-structure-example"
title: "Presentation sections structure example (MS-PPTX §3.3)"
format: "OOXML PresentationML (MS-PPTX)"
elements: ["presentation","sldIdLst","sldId","extLst","ext","sectionLst","section","sldIdLst","sldId"]
facts: ["pml.pptxSectEx.chapterRole","pml.pptxSectEx.presentationHost","pml.pptxSectEx.elidedSections","pml.pptxSectEx.canonicalSlideIds","pml.pptxSectEx.extShell","pml.pptxSectEx.sectionLstRoot","pml.pptxSectEx.sectionName","pml.pptxSectEx.sectionStableId","pml.pptxSectEx.sectionSlideList","pml.pptxSectEx.introductionMembership","pml.pptxSectEx.contentMembership","pml.pptxSectEx.conclusionMembership","pml.pptxSectEx.clauseTwoAnchor","pml.pptxSectEx.saveSubsetFonts","pml.pptxSectEx.prefixBindings","pml.pptxSectEx.idVsRel","pml.pptxSectEx.distinctFromZoom","pml.pptxSectEx.emptySectionList","pml.pptxSectEx.authoringInvariant","pml.pptxSectEx.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Presentation sections structure example

**What a viewer does with it:** read the canonical slide id list on the presentation part, then join 2010 section metadata so navigators show named groups without reordering slides.

Clause **3.3** shows **sectionLst** on the **presentation** **extLst**. Normative typing lives in clause **2**; this page records only the worked wiring.

## Presentation host

`pml.pptxSectEx.presentationHost`: section extensions live on the deck root, not on slide parts.

`pml.pptxSectEx.canonicalSlideIds`: **sldIdLst** supplies numeric ids **256–259** with **r:id** targets.

`pml.pptxSectEx.extShell`: well-known sections **ext** URI wraps **sectionLst**.

## Sections and membership

`pml.pptxSectEx.sectionLstRoot`: three **section** siblings (Introduction, Content, Conclusion).

`pml.pptxSectEx.sectionName` and `pml.pptxSectEx.sectionStableId`: human **name** plus GUID **id** per section.

`pml.pptxSectEx.sectionSlideList`: each section nests **sldIdLst** with **sldId** children referencing presentation ids.

`pml.pptxSectEx.introductionMembership`, `pml.pptxSectEx.contentMembership`, `pml.pptxSectEx.conclusionMembership`: sample partitions ids **256–259**, including non-contiguous **257** and **259** in Content.

## Integration notes

`pml.pptxSectEx.idVsRel`: section **sldId** uses numeric id only; resolve parts through presentation **sldIdLst**.

`pml.pptxSectEx.clauseTwoAnchor`: validate against clause **2** **sectionLst** rules.

`pml.pptxSectEx.viewerChecklist`: ordered steps for navigation UI.