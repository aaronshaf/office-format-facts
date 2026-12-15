namespace OfficeFormatFacts.PdfInteractiveStructure

/-- ISO 32000 §12.5.3 / §12.7.3.1 1-indexed bitmask flag test. -/
def annotFlagSet (flags bitPos1 : Nat) : Bool :=
  bitPos1 >= 1 && ((flags / (2 ^ (bitPos1 - 1))) % 2 == 1)

/-- Annotation prints iff Print (bit 3) is set and Hidden (bit 2) is clear. -/
def annotIsPrintable (flags : Nat) : Bool :=
  annotFlagSet flags 3 && !annotFlagSet flags 2

/-- Annotation is suppressed on screen if Hidden (bit 2) or NoView (bit 6) is set. -/
def annotIsHiddenOrNoView (flags : Nat) : Bool :=
  annotFlagSet flags 2 || annotFlagSet flags 6

/-- Form field /Ff bit 1 = ReadOnly. -/
def fieldIsReadOnly (ff : Nat) : Bool := annotFlagSet ff 1

/-- Action safety classifier for read-only viewers (ISO 32000 §12.6.4). -/
def isUnsafePdfAction (actionType : String) : Bool :=
  match actionType with
  | "Launch" | "JavaScript" | "SubmitForm" | "ImportData" | "GoToR" | "URI" => true
  | _ => false

theorem goto_is_safe : isUnsafePdfAction "GoTo" = false := rfl

/-- ISO 32000 §12.4.4 /Trans /S page transition styles. -/
def isValidPageTransition (style : String) : Bool :=
  match style with
  | "Split" | "Blinds" | "Box" | "Wipe" | "Dissolve" | "Glitter"
  | "R" | "Fly" | "Push" | "Cover" | "Uncover" | "Fade" => true
  | _ => false

/-- ISO 32000 §12.9 rectilinear /Measure scaling from PDF points via rational factor. -/
def measureScaleUnits (pts scaleNum scaleDen : Nat) : Nat :=
  if scaleDen == 0 then 0 else (pts * scaleNum) / scaleDen

theorem measureScaleUnits_zero_den (pts num : Nat) :
    measureScaleUnits pts num 0 = 0 := rfl

end OfficeFormatFacts.PdfInteractiveStructure
