---
id: "iwork/keynote-kn-slides"
title: "iWork Keynote Slide Tree, Masters, Placeholders, Transitions, and Builds"
format: "iwork"
elements: ["KN.DocumentArchive","KN.ShowArchive","KN.SlideTreeArchive","KN.SlideNodeArchive","KN.SlideArchive","KN.AbstractSlideArchive","KN.MasterSlideArchive","KN.PlaceholderArchive","KN.SlideStyleArchive","KN.NoteArchive","KN.TransitionArchive","KN.TransitionAttributesArchive","KN.BuildArchive","KN.BuildChunkArchive","KN.Soundtrack","TSD.MovieArchive","TSD.ShapeArchive","TSD.DrawableArchive","TSD.GeometryArchive","TSP.Point","TSP.Size","TSP.DataInfo","TSWP.HyperlinkFieldArchive","TSWP.ShapeInfoArchive"]
facts: ["iwork.keynote.documentAndShowArchive","iwork.keynote.slideTreeAndNodes","iwork.keynote.slideArchiveDrawables","iwork.keynote.masterAndLayoutSlides","iwork.keynote.placeholdersAndInheritance","iwork.keynote.presenterNotesArchive","iwork.keynote.slideTransitions","iwork.keynote.magicMoveMatching","iwork.keynote.buildAndBuildChunkAnimations","iwork.keynote.staticViewerVisibilityRule","iwork.keynote.slideBackgroundsAndOpacity","iwork.keynote.embeddedAudioVideoAndSoundtrack","iwork.keynote.hyperlinksAndSlideJumps","iwork.keynote.slideNumberAndHeaders","iwork.keynote.placeholderSuperNestingAndGeometry","iwork.keynote.builtinThemeBackdropOmittedBytes","iwork.keynote.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# iWork Keynote Slide Tree, Masters, Placeholders, Transitions, and Builds

**What a viewer does with it:** start from `KN.DocumentArchive` in `Index/Document.iwa`, read canvas size and playback flags from `KN.ShowArchive`, walk `KN.SlideTreeArchive` in outline order, composite each slide against its `KN.MasterSlideArchive`, resolve placeholders and speaker notes, and either play transitions/builds or collapse them for still output.

## Document root, show, and slide tree

The Keynote package entry is `KN.DocumentArchive` at archive identifier `1` in `Index/Document.iwa`. That root points at a `KN.ShowArchive` which stores the slide canvas size in 72-DPI points (often `1024` by `768` for 4:3 or `1920` by `1080` for 16:9), the `slide_tree`, the `theme`, the `stylesheet`, a playback `mode` (`normal`, `links-only`, `hyperlapse`, or `self-playing`), `loop_presentation`, and `autoplay_transition_delay`.

`KN.SlideTreeArchive` holds an ordered hierarchy of `KN.SlideNodeArchive` objects (observed type ID `4`). Each node carries a `slide` `TSP.Reference` to a `KN.SlideArchive` (observed type ID `5`), `children` for indented outline sub-slides, `depth`, `is_skipped` (hidden from playback), `has_builds`, `has_transition`, and a `unique_identifier`. Presentation order is the tree walked depth-first, not a separate flat list.

## Slides, masters, placeholders, and notes

`KN.SlideArchive` (through `KN.AbstractSlideArchive`) keeps `drawables` as a back-to-front list of `TSD` shapes, textboxes, images, movies, tables, and charts. It also references a `master` (`KN.MasterSlideArchive`), a `style` (`KN.SlideStyleArchive` for the background fill), and the four slots `title_placeholder`, `body_placeholder`, `object_placeholder`, and `slide_number_placeholder`.

`KN.MasterSlideArchive` is the shared template—recent Keynote UI calls these Slide Layouts. It contributes background fill, master-owned drawables, and `KN.PlaceholderArchive` geometry/style templates (observed type ID `7`). A slide can hide or show inherited slots with `title_placeholder_visible`, `body_placeholder_visible`, `slide_number_visible`, and `object_placeholder_visible` without editing the master.

`KN.PlaceholderArchive` extends `TSWP.ShapeInfoArchive` and adds `kind` (`Title`, `Body`, `Object`, `SlideNumber`). Until a slide edits a slot, that slot inherits position, size, and `TSWP` text styling from the master placeholder of the same kind.

In protobuf encoding, `KN.PlaceholderArchive` (archive type `7`) wraps a four-level `super` chain through field `1`: `TSWP.ShapeInfoArchive` (`f1`) -> `TSD.ShapeArchive` (`f1`) -> `TSD.DrawableArchive` (`f1`) -> `TSD.GeometryArchive` (`f1`). Because `TSD.GeometryArchive` carries a `fixed32` `angle` at field `4`, naive recursive scanning of `f1` for any `wireType=5` field falsely stops at `TSD.DrawableArchive`; reliable geometry matching verifies that both `f1` (`TSP.Point`) and `f2` (`TSP.Size`) contain only `wireType=5` fields `1` and `2`.

Speaker notes are not canvas drawables. `KN.SlideArchive.note` points at a `KN.NoteArchive` whose `TSWP.StorageArchive` is shown in presenter view and printed notes only.

## Transitions, Magic Move, and builds

`KN.TransitionArchive` on a slide names the incoming `effect` (dissolve, push, cube, magic-move, and similar), `duration` in seconds, `direction`, `is_automatic`, `delay`, and extra `attributes` in `KN.TransitionAttributesArchive`.

Magic Move is stored as `com.apple.iWork.Keynote.KLNMagicMove`. It morphs drawables between consecutive slides by matching object identity or textual content at object, word, or character grain, without needing a doubled-exclamation shape-name prefix. Still renderers can ignore the morph and paint each slide's settled geometry.

Object animations pair `KN.BuildArchive` (target `drawable`, `delivery` of all-at-once / by-bullet / by-bullet-group / by-row / by-column, `effect`, `duration`) with ordered `KN.BuildChunkArchive` rows (`delay`, `automatic`, `referent` of after-previous versus with-previous). For static, PDF, or thumbnail output, skipped nodes (`is_skipped`) drop out of playback (or appear dimmed in a sorter), entrance builds are shown already complete, and exit-only builds stay visible unless a post-exit frame is requested.

## Backgrounds, media, links, and slide numbers

`KN.SlideStyleArchive` backgrounds use the shared `TSD.FillArchive` model (solid color, linear or radial gradient, image fill). A fill in the slide-level `PropertyMap` replaces the master background; an omitted fill key leaves the master fill in place.

In built-in Apple themes such as Gradient, a `KN.SlideStyleArchive` image fill can reference a `TSP.DataInfo` entry with `preferred_file_name` set (for example `gradient_10x7.jpeg`) while `file_name` is omitted and no image bytes exist under `Data/` in the `.key` archive, because macOS Keynote loads the preset texture from its application bundle. Viewers should detect unresolved dark-theme backdrop references (or white-only slide typography without a resolved background) and apply a dark fallback canvas so white theme text does not vanish against a default white canvas.

On-slide audio and video are `TSD.MovieArchive` objects pointing at `Data/` media, with poster frame, start/end trim, and loop mode. Show-level background audio is `KN.Soundtrack` (`mode` off / play-once / loop, `volume`, `media` array).

Interactive jumps use `TSWP.HyperlinkFieldArchive` or drawable action links. Targets are an external address, next/previous/first/last slide, or a specific slide `unique_identifier` UUID that survives reordering.

Slide numbers paint through a `KN.PlaceholderArchive` with `kind` `SlideNumber`, gated by `slide_number_visible` on each slide and seeded by start-number settings on `KN.ShowArchive`.

## Viewer checklist

- Walk `KN.SlideTreeArchive` depth-first in stored child order and drop `is_skipped` nodes from playback.
- Composite master background and non-overridden master drawables behind the slide `drawables` list.
- Inherit `KN.PlaceholderArchive` geometry and `TSWP` style from the matching master kind unless the slide overrides them.
- Keep `KN.NoteArchive` off the canvas; use it only for presenter or print notes.
- If a type or effect cannot be decoded, fall back to `preview.jpg` (or sibling preview assets) instead of failing the open.
