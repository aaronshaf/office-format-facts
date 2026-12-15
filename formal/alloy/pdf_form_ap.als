module pdf_form_ap

/** Every Widget annotation whose /AP /N is a multi-state dictionary must select an /AS state key that exists in /AP /N. */

abstract sig StateName {}
one sig Yes, Off, On extends StateName {}

sig Widget {
  apNormalStates: set StateName,
  activeState: one StateName
}

pred ValidWidgetAppearances {
  all w: Widget | w.activeState in w.apNormalStates
}

assert NoInvalidWidgetApState {
  ValidWidgetAppearances implies (all w: Widget | w.activeState in w.apNormalStates)
}

pred hasValidWidgets {
  ValidWidgetAppearances and (some Widget) and (all w: Widget | some w.apNormalStates)
}

run hasValidWidgets for 3
check NoInvalidWidgetApState for 4

/** Corpus fixture: a checkbox Widget sets /AS to a state name absent from its /AP /N subdictionary. */
pred corpus_pdfBadWidgetApState {
  (some w: Widget | (some w.apNormalStates) and (w.activeState not in w.apNormalStates))
}

run corpus_pdfBadWidgetApState for 3
