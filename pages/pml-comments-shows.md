---
id: "pml/comments-shows"
title: "OOXML PresentationML Slide Comments, Custom Shows, and Show Properties"
format: "OOXML PresentationML"
elements: ["p:cmAuthor","p:cm","p:custShow","p:showPr","p:sldRg"]
facts: ["pml.comments.parts","pml.comments.authorKey","pml.customShows.def","pml.showPr.modes","pml.showPr.flags","pml.showPr.slideSelection","pml.commentsShows.viewer"]
tests: ["corpus/pptx/p07-comments-customshow.pptx","corpus/pptx/alloy-bad-slide-comment-author.pptx"]
written_from: "facts only (no spec text in writer context)"
---

# OOXML PresentationML Slide Comments, Custom Shows, and Show Properties

**What a viewer does with it:** join `p:cm/@authorId` by key against `ppt/commentAuthors.xml` rather than array index, filter and reorder slides for any named `p:custShow`, and resolve `ppt/presProps.xml` show modes (`present`, `browse`, `kiosk`), looping (forced in `kiosk`), and `1`-based `p:sldRg` slide bounds.

## Slide comments and author registry

Slide comments live in per-slide parts linked from `slideN.xml.rels`, while authors reside centrally in `ppt/commentAuthors.xml`. Because `p:cmAuthor/@id` integers need not match zero-based array offsets (dangling case modeled in [slide_comments.als](../formal/alloy/slide_comments.als)), viewers look up `@authorId` by matching `@id`.

## Custom slide shows and show properties

`p:custShowLst/p:custShow` maps a display name and numeric `@id` to an ordered list of presentation relationship references. `ppt/presProps.xml` configures playback via `p:showPr` mode (`present`, `browse`, `kiosk`), `@loop` (implicitly enabled under `kiosk`, defaulting `kiosk/@restart` to `300000` ms), and active slide selection (`p:sldAll`, `p:sldRg`, or `p:custShow/@id`).

- Match comment authors strictly on `@id == @authorId`.
- Treat `p:kiosk` as forcing continuous show looping.
- Clamp `p:sldRg` `[st, end]` to `[1, slideCount]` and return empty if `st > end`.
