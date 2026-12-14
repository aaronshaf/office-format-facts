---
id: "pml/transitions-timing"
title: "OOXML PresentationML Slide Sizes, Transitions, SMIL Timing, and Slide Jumps"
format: "OOXML PresentationML"
elements: ["p:sldSz","p:transition","p:timing","p:cTn","a:hlinkClick"]
facts: ["pml.slideSize.presets","pml.transition.basic","pml.timing.smilTree","pml.timing.clickGroups","pml.hlinkClick.slideJump","pml.transition.advTm","pml.transitionsTiming.viewer"]
tests: ["corpus/pptx/p05-transitions-size-links.pptx","corpus/pptx/alloy-dangling-slide-jump.pptx"]
written_from: "facts only (no spec text in writer context)"
---

# OOXML PresentationML Transitions, SMIL Timing, Sizes, and Slide Jumps

**What a viewer does with it:** size the viewport from `p:sldSz`, read entry effects and speeds from `p:transition`, advance `p:timing` click groups one user action at a time, and validate `a:hlinkClick` jump relationships against existing deck slides.

## Canvas size and slide transitions

Widescreen `16:9` decks store `cx="12192000"`, `cy="6858000"` on `p:sldSz` (`4:3` uses `cx="9144000"`). Slide transitions live in `p:sld/p:transition` with a child transition element such as `p:fade` and speed token `fast`, `med`, or `slow`.

## SMIL timelines and jump targets

Animation groups separate interactive clicks from automatic `withEffect`/`afterEffect` follow-ups. Internal slide jumps use `ppaction://hlinksldjump` backed by a `.rels` target that must exist in the presentation package (dangling case witnessed in [slide_links.als](../formal/alloy/slide_links.als)).

- Classify aspect ratio from canvas `cx`/`cy` EMUs before fitting text.
- Bound click reveals cleanly and validate jump relationships against active slides.
