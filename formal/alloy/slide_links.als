module slide_links

/** Slide jump hyperlinks must target slide parts present in the presentation deck. */

abstract sig SlidePart {}
one sig Slide1, Slide2, Slide3 extends SlidePart {}

one sig Deck {
  slides: set SlidePart
}

sig SlideJumpLink {
  srcSlide: one SlidePart,
  destSlide: one SlidePart
}

pred ValidSlideJumps {
  all l: SlideJumpLink | l.srcSlide in Deck.slides and l.destSlide in Deck.slides
}

assert NoDanglingSlideJump {
  ValidSlideJumps implies (all l: SlideJumpLink | l.destSlide in Deck.slides)
}

pred hasValidSlideJump {
  ValidSlideJumps and (some SlideJumpLink) and (some Deck.slides)
}

run hasValidSlideJump for 3
check NoDanglingSlideJump for 4

/** Corpus fixture: slide-jump link points to a slide omitted from the deck. */
pred corpus_danglingSlideJump {
  (some Deck.slides) and
  (some l: SlideJumpLink | l.srcSlide in Deck.slides and l.destSlide not in Deck.slides)
}
run corpus_danglingSlideJump for 3
