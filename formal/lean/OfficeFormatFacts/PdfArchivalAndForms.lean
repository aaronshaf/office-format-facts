namespace OfficeFormatFacts.PdfArchivalAndForms

/-- PDF/A-1 (ISO 19005-1) forbids encryption, transparency, LZWDecode, JBIG2Decode, and JPXDecode. -/
def isPdfA1Permitted (hasEncrypt hasTransparency : Bool) (filterName : String) : Bool :=
  !hasEncrypt &&
  !hasTransparency &&
  filterName != "LZWDecode" &&
  filterName != "JBIG2Decode" &&
  filterName != "JPXDecode"

theorem pdfA1_forbids_lzw (enc tr : Bool) :
    isPdfA1Permitted enc tr "LZWDecode" = false := by
  unfold isPdfA1Permitted
  simp

/-- PDF/X (ISO 15930) forbids specifying both `/TrimBox` and `/ArtBox` on the same page. -/
def pdfXBoxConflict (hasTrimBox hasArtBox : Bool) : Bool :=
  hasTrimBox && hasArtBox

theorem pdfX_both_trim_and_art_conflicts :
    pdfXBoxConflict true true = true := rfl

/-- ISO 32000-1 §9.6.4 subset font tag: exactly 6 uppercase ASCII letters A..Z followed by '+'. -/
def isAsciiUpper (c : Char) : Bool :=
  c.toNat >= 65 && c.toNat <= 90

def isValidSubsetPrefix (baseFont : String) : Bool :=
  let cs := baseFont.toList
  match cs with
  | c0 :: c1 :: c2 :: c3 :: c4 :: c5 :: c6 :: _ =>
      isAsciiUpper c0 && isAsciiUpper c1 && isAsciiUpper c2 &&
      isAsciiUpper c3 && isAsciiUpper c4 && isAsciiUpper c5 &&
      c6 == '+'
  | _ => false

/-- ISO 32000-1 §12.7.3.3 `/Q` quadding: 0 = left (default), 1 = center, 2 = right. -/
def resolveFormFieldQuadding (q : Nat) : String :=
  match q with
  | 1 => "center"
  | 2 => "right"
  | _ => "left"

/-- ISO 32000-1 §12.7.4.3 Comb `/Tx` field cell width in thousandths of a point.
    Returns 0 safely when `maxLen == 0`. -/
def combCellWidthMilliPt (rectWidthPts maxLen : Nat) : Nat :=
  if maxLen == 0 then 0 else (rectWidthPts * 1000) / maxLen

theorem comb_zero_maxlen_safe (w : Nat) :
    combCellWidthMilliPt w 0 = 0 := rfl

/-- ISO 32000-1 §12.7.3.3 `0 Tf` in `/DA` requests automatic font-size fitting to widget `/Rect`. -/
def isAutoFontSizeDa (tfSizeMilliPt : Int) : Bool :=
  tfSizeMilliPt == 0

/-- ISO 32000-1 §8.9.7 inline image `EI` terminator requires preceding whitespace and
    following whitespace or PDF delimiter. -/
def isValidInlineImageEnd (prevIsWhitespace nextIsWhitespaceOrDelim : Bool) : Bool :=
  prevIsWhitespace && nextIsWhitespaceOrDelim

/-- ISO 32000-1 §12.7.3.1 `/TU` accessible label precedence for AcroForm widget fields:
    widget `/TU` → inherited `/Parent /TU` → widget `/Contents` → field `/T`. -/
def resolveWidgetAccessibleLabel
    (tu? parentTu? contents? t? : Option String) : Option String :=
  tu?.orElse (fun _ => parentTu?.orElse (fun _ => contents?.orElse (fun _ => t?)))

theorem tu_beats_contents_and_t (tu : String) (p c t : Option String) :
    resolveWidgetAccessibleLabel (some tu) p c t = some tu := rfl

/-- ISO 32000-1 §12.5.2 / §7.7.3.3 `/Page /Tabs` annotation traversal order
    (`R` row, `C` column, `S` structure; PDF 2.0 adds `A` annotations array, `W` widget). -/
def isValidPageTabsOrder (tabs : String) : Bool :=
  ["R", "C", "S", "A", "W"].contains tabs

theorem tabs_s_valid : isValidPageTabsOrder "S" = true := by native_decide

/-- ISO 32000-1 §14.8.2.2 & §14.9.4: `/Artifact` marked-content runs are excluded from body prose
    (`none`), while `/ActualText` replaces constituent glyph text for extraction/accessibility. -/
def resolveMarkedContentText
    (isArtifact : Bool) (actualText? : Option String) (glyphText : String) : Option String :=
  if isArtifact then none
  else some (actualText?.getD glyphText)

theorem artifact_excluded_from_prose (at? : Option String) (g : String) :
    resolveMarkedContentText true at? g = none := rfl

theorem actualText_replaces_glyphs (a g : String) :
    resolveMarkedContentText false (some a) g = some a := rfl

/-- ISO 32000-1 §14.8.5.7 `/O /Table` `/TH` header `/Scope` values (`Row`, `Column`, `Both`). -/
def isValidTableHeaderScope (scope : String) : Bool :=
  ["Row", "Column", "Both"].contains scope

theorem table_scope_column_valid : isValidTableHeaderScope "Column" = true := by native_decide

/-- ISO 32000-1 §14.8.2.3.3 / §14.9.4 / §9.10.2 visual-to-logical RTL text extraction precedence:
    `/ActualText` overrides raw glyphs directly; otherwise `/ReversedChars` or visual-order RTL
    runs reverse RTL runs while preserving embedded LTR digits/Latin and mirroring brackets. -/
def resolveRtlExtractionMode
    (hasActualText hasReversedChars isVisualRtlRun : Bool) : String :=
  if hasActualText then "actualText"
  else if hasReversedChars || isVisualRtlRun then "reverseRtlPreserveLtrAndMirrorBrackets"
  else "preserveOrder"

theorem actualText_beats_reversedChars (rc vis : Bool) :
    resolveRtlExtractionMode true rc vis = "actualText" := rfl

/-- Paired bracket mirroring applied during visual-to-logical RTL reversal. -/
def mirrorRtlBracket (c : String) : String :=
  match c with
  | "(" => ")"
  | ")" => "("
  | "[" => "]"
  | "]" => "["
  | "{" => "}"
  | "}" => "{"
  | other => other

theorem mirrorRtlBracket_paren_involution :
    mirrorRtlBracket (mirrorRtlBracket "(") = "(" := rfl

end OfficeFormatFacts.PdfArchivalAndForms
