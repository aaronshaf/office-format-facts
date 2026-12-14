module presentations

/** Presentation slide references must target slide parts present in the OPC package. */

abstract sig SlidePart {}
one sig Slide1, Slide2 extends SlidePart {}

one sig PresentationPkg {
  parts: set SlidePart
}

sig SlideIdEntry {
  slideId: one Int,
  target: one SlidePart
}

fact PositiveUniqueSlideIds {
  all s: SlideIdEntry | s.slideId > 0
  all disj a, b: SlideIdEntry | a.slideId != b.slideId
}

pred ValidPresentation {
  all e: SlideIdEntry | e.target in PresentationPkg.parts
}

assert NoDanglingSlideTarget {
  ValidPresentation implies (all e: SlideIdEntry | e.target in PresentationPkg.parts)
}

assert UniqueSlideIds {
  all disj a, b: SlideIdEntry | a.slideId != b.slideId
}

pred hasValidSlide {
  ValidPresentation and (some SlideIdEntry) and (some PresentationPkg.parts)
}

run hasValidSlide for 3
check NoDanglingSlideTarget for 4
check UniqueSlideIds for 4

/** Corpus fixture: p:sldIdLst entry points to a slide part omitted from /ppt/slides/. */
pred corpus_danglingSlideTarget {
  (some PresentationPkg.parts) and
  (some e: SlideIdEntry | e.target not in PresentationPkg.parts)
}

run corpus_danglingSlideTarget for 3
