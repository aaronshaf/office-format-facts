module slide_masters

/** Presentation slide -> slideLayout -> slideMaster relationship chain must be non-dangling. */

abstract sig SlidePart {}
one sig Slide1, Slide2 extends SlidePart {}

abstract sig LayoutPart {}
one sig Layout1, Layout2 extends LayoutPart {}

abstract sig MasterPart {}
one sig Master1 extends MasterPart {}

one sig DeckPkg {
  slides: set SlidePart,
  layouts: set LayoutPart,
  masters: set MasterPart
}

sig SlideLayoutRel {
  slide: one SlidePart,
  layout: one LayoutPart
}

sig LayoutMasterRel {
  layout: one LayoutPart,
  master: one MasterPart
}

fact EveryActiveSlideHasLayoutRel {
  all s: DeckPkg.slides | one r: SlideLayoutRel | r.slide = s
}

fact EveryActiveLayoutHasMasterRel {
  all l: DeckPkg.layouts | one r: LayoutMasterRel | r.layout = l
}

pred ValidSlideMasterChain {
  all r: SlideLayoutRel | r.slide in DeckPkg.slides implies r.layout in DeckPkg.layouts
  all m: LayoutMasterRel | m.layout in DeckPkg.layouts implies m.master in DeckPkg.masters
}

assert NoDanglingLayoutOrMaster {
  ValidSlideMasterChain implies (
    (all r: SlideLayoutRel | r.slide in DeckPkg.slides implies r.layout in DeckPkg.layouts) and
    (all m: LayoutMasterRel | m.layout in DeckPkg.layouts implies m.master in DeckPkg.masters)
  )
}

pred hasValidDeck {
  ValidSlideMasterChain and (some DeckPkg.slides) and (some DeckPkg.layouts) and (some DeckPkg.masters)
}

run hasValidDeck for 3
check NoDanglingLayoutOrMaster for 4

/** Corpus fixture: slide points to a slideLayout omitted from /ppt/slideLayouts/. */
pred corpus_danglingSlideLayout {
  (some DeckPkg.slides) and
  (some DeckPkg.masters) and
  (some r: SlideLayoutRel | r.slide in DeckPkg.slides and r.layout not in DeckPkg.layouts)
}

run corpus_danglingSlideLayout for 3
