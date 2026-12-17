---
id: "pml/pptx-slide-transition-structure-example"
title: "Presentation slide transition structure example (MS-PPTX §3.1)"
format: "OOXML PresentationML (MS-PPTX)"
elements: ["sld","AlternateContent","Choice","Fallback","transition","ripple","fade","dur","spd","dir"]
facts: ["pml.pptxTransEx.chapterRole","pml.pptxTransEx.slideHost","pml.pptxTransEx.elidedSections","pml.pptxTransEx.alternateContentShell","pml.pptxTransEx.choiceRequiresP14","pml.pptxTransEx.choiceTransitionPayload","pml.pptxTransEx.durSemantics","pml.pptxTransEx.durExampleValue","pml.pptxTransEx.spdSlowCompanion","pml.pptxTransEx.rippleDirectionLd","pml.pptxTransEx.fallbackBranch","pml.pptxTransEx.fallbackFadeChild","pml.pptxTransEx.branchExclusivity","pml.pptxTransEx.isoHostSection","pml.pptxTransEx.distinctFromCatalog","pml.pptxTransEx.prefixBindings","pml.pptxTransEx.rippleVsDefaultCenter","pml.pptxTransEx.extensionDurOnWrapper","pml.pptxTransEx.compatibilityRequirement","pml.pptxTransEx.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Slide transition structure example (ripple + fallback)

**What a viewer does with it:** on slide show, pick the AlternateContent branch the host understands, read timing from the transition wrapper, dispatch the ripple or fade child, and never stack both branches.

Clause **3.1** shows one **ripple** transition wrapped in markup-compatibility **AlternateContent** on a slide part. Normative packaging for all extension effects lives in clause **2**; this page records only the worked wiring.

## AlternateContent branches

`pml.pptxTransEx.alternateContentShell`: **Choice** carries the Office 2010 extension transition; **Fallback** carries a plain ISO transition for down-level consumers.

`pml.pptxTransEx.choiceRequiresP14`: the Choice **Requires** token targets the **p14** prefix so only hosts with that extension namespace evaluate the ripple subtree.

`pml.pptxTransEx.choiceTransitionPayload`: the Choice path uses a presentation **transition** wrapper with **spd** slow plus a **ripple** child in the 2010 extension namespace.

`pml.pptxTransEx.fallbackBranch` and `pml.pptxTransEx.fallbackFadeChild`: Fallback repeats **spd** slow on an ISO **transition** but omits extension duration and uses a **fade** child instead of **ripple**.

`pml.pptxTransEx.branchExclusivity`: render **one** branch per slide change—ripple **or** fade, not both.

## Timing and direction

`pml.pptxTransEx.durSemantics` and `pml.pptxTransEx.extensionDurOnWrapper`: extension **dur** lives on the **transition** wrapper and scales the whole effect.

`pml.pptxTransEx.durExampleValue`: the sample uses **1500**, explained in the spec narrative as about **1.5 seconds** of playback.

`pml.pptxTransEx.spdSlowCompanion`: both branches keep **spd** at slow; only the Choice wrapper also sets **dur**.

`pml.pptxTransEx.rippleDirectionLd`: **ripple** **dir** is **ld** (lower-left origin), contrasting with center defaults shown elsewhere for the same effect type.

## Context

`pml.pptxTransEx.slideHost`: transition markup hangs directly under the slide element, consistent with slide, layout, and master hosting rules.

`pml.pptxTransEx.isoHostSection`: the ISO transition element (clause **19.3.1.50**) remains the attachment point for base and extension children.

`pml.pptxTransEx.distinctFromCatalog`: clause **3.1** is a single-instance walkthrough; the full effect inventory is in clause **2.2.1** (see also fact set **pml-pptx-transitions-media-extensions**).

`pml.pptxTransEx.prefixBindings`: resolve **p**, **p14**, **mc**, **a**, and **r** from the slide root before reading qualified names in the transition subtree.

## Checklist

`pml.pptxTransEx.viewerChecklist`: resolve namespaces → evaluate Choice if **p14** is supported → read **spd**/**dur** and **ripple** **dir** → else play Fallback **fade** only.