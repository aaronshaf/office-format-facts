---
id: "pml/comments-shows"
title: "OOXML PresentationML Slide Comments, Custom Shows, and Show Properties"
format: "OOXML PresentationML"
elements: ["p:cmAuthor","p:cm","p:pos","p188:cmLst","p:custShow","p:sldLst","p:showPr","p:sldRg","p:penClr"]
facts: ["pml.comments.parts","pml.comments.authorKey","pml.customShows.def","pml.showPr.modes","pml.showPr.flags","pml.showPr.slideSelection","pml.comments.authorRegistryAttrs","pml.comments.posAndIndexRules","pml.comments.modernThreaded","pml.customShows.sldLstResolution","pml.showPr.browseKioskAndPen","pml.commentsShows.viewer"]
tests: ["corpus/pptx/p07-comments-customshow.pptx","corpus/pptx/alloy-bad-slide-comment-author.pptx"]
written_from: "facts only (no spec text in writer context)"
---

# OOXML PresentationML Slide Comments, Custom Shows, and Show Properties

**What a viewer does with it:** join `p:cm/@authorId` by key against `ppt/commentAuthors.xml` rather than array index, handle legacy `p:pos` eighth-point scaling and modern `p188`/`p228` threaded comments, filter/reorder/repeat slides via `p:custShow`, and resolve `ppt/presProps.xml` show modes, defaults, and `1`-based `p:sldRg` bounds.

## Slide comments, author registry, and modern threads

Legacy comments reside in per-slide `ppt/comments/comment*.xml` parts (`presentationml.comments+xml`) linked from `slideN.xml.rels`, paired with a deck-wide `ppt/commentAuthors.xml` (`presentationml.commentAuthors+xml`) linked from `presentation.xml.rels`. Each `p:cmAuthorLst/p:cmAuthor` requires `@id` (`unsignedInt`), `@name`, `@initials`, `@lastIdx`, and `@clrIdx` (wrapping modulo viewer palette length). Viewers resolve `p:cm/@authorId` by matching `p:cmAuthor/@id` rather than positional indexing (dangling author case modeled in [slide_comments.als](../formal/alloy/slide_comments.als)).

On `p:cmLst/p:cm`, `@idx` (`1`-based `ST_Index`) is unique only per `@authorId` across the deck—different authors can share `idx="1"` on the same slide—and `p:text` holds unformatted UTF-8 text. Note a coordinate discrepancy on `p:pos/@x,@y`: ECMA-376 types `p:pos` as `ST_Coordinate` (EMU), whereas Microsoft PowerPoint reads and writes legacy `p:pos` in eighth-points (`1/8 pt = 1587.5 EMU`) from the top-left slide corner. Modern threaded comments (`p188` `powerpoint/2018/8/main` and `p228` `powerpoint/2022/08/main`) use dedicated `modernComment` parts (`p188:cmLst/p188:cm`, EMU `p188:pos`, `p188:replyLst/p188:reply`, `@status` `'active'|'resolved'|'closed'`, optional `p228:taskDetails`) and `ppt/authors.xml` with GUID `@id`/`@authorId` keys, often alongside a legacy `p:cm` fallback linked via `p188:commentRel`.

## Custom slide shows and show properties

`p:presentation/p:custShowLst/p:custShow` requires `@name` and `@id`, listing ordered `p:sldLst/p:sld/@r:id` entries targeting `ppt/_rels/presentation.xml.rels`. A `p:custShow` playlist may reorder slides, omit deck slides, or repeat the same `@r:id`, and explicitly listed custom-show slides still play even when `p:sld/@show="0"` marks them hidden in the main deck.

`ppt/presProps.xml` configures playback via `p:showPr`:

- Modes (`present` default): empty `p:present` (full-screen speaker), `p:browse[@showScrollbar]` (default `true`, windowed browse), and `p:kiosk[@restart]` (`unsignedInt` ms defaulting to `300000` = 5 minutes; kiosk forces continuous looping even when `@loop` is omitted or false)
- Flags and ink: `loop=false`, `showNarration=false`, `showAnimation=true`, `useTimings=true`, plus optional DrawingML `p:penClr`
- Slide selectors: `p:sldAll`, `p:sldRg` (`1`-based inclusive `@st`/`@end`, empty if `st > end` or empty deck), or `p:custShow/@id`

## Viewer checklist

- Join `p:cm/@authorId` against `p:cmAuthor/@id` by explicit key rather than 0-based ordinal position.
- Resolve `presProps` `p:showPr` mode (default `present`; `kiosk` forces `loop`) and active `p:custShow` or `1`-based `p:sldRg` bounds.
- Preserve the slide playlist order declared in `p:custShow/p:sldLst` when filtering slides for a named show.
