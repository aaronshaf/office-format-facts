/-
  Page geometry and header/footer slot rules. Facts: facts/wml-sections-pages.json, facts/odf-page-layout.json
-/
namespace OfficeFormatFacts.PageLayout

structure PageBox where
  widthTwips   : Nat
  heightTwips  : Nat
  marginLeft   : Nat
  marginRight  : Nat
  marginTop    : Nat
  marginBottom : Nat
deriving DecidableEq, Repr

def contentWidth (b : PageBox) : Nat :=
  b.widthTwips - (b.marginLeft + b.marginRight)

def contentHeight (b : PageBox) : Nat :=
  b.heightTwips - (b.marginTop + b.marginBottom)

def validMargins (b : PageBox) : Bool :=
  b.marginLeft + b.marginRight < b.widthTwips &&
  b.marginTop + b.marginBottom < b.heightTwips

theorem validMargins_positive_box (b : PageBox) (h : validMargins b = true) :
    contentWidth b > 0 ∧ contentHeight b > 0 := by
  simp only [validMargins, Bool.and_eq_true, decide_eq_true_eq] at h
  unfold contentWidth contentHeight
  omega

inductive HeaderSlot | first | even | default
deriving DecidableEq, Repr

def headerSlotName : HeaderSlot → String
  | .first => "first"
  | .even => "even"
  | .default => "default"

def selectHeaderSlot (evenAndOdd titlePg isFirstPage isEvenPage : Bool) : HeaderSlot :=
  if titlePg && isFirstPage then .first
  else if evenAndOdd && isEvenPage then .even
  else .default

structure SectionHeaderDefs where
  hasFirst   : Bool := false
  hasEven    : Bool := false
  hasDefault : Bool := false
deriving DecidableEq, Repr

def sectionHasSlot (s : SectionHeaderDefs) : HeaderSlot → Bool
  | .first => s.hasFirst
  | .even => s.hasEven
  | .default => s.hasDefault

def resolveSectionHeaderAux (sections : List SectionHeaderDefs) (slot : HeaderSlot) : Nat → Option Nat
  | 0 =>
    match sections[0]? with
    | some s => if sectionHasSlot s slot then some 0 else none
    | none => none
  | n + 1 =>
    match sections[n + 1]? with
    | some s => if sectionHasSlot s slot then some (n + 1) else resolveSectionHeaderAux sections slot n
    | none => resolveSectionHeaderAux sections slot n

def resolveSectionHeader (sections : List SectionHeaderDefs) (secIdx : Nat) (slot : HeaderSlot) : Option Nat :=
  if sections.isEmpty then none
  else resolveSectionHeaderAux sections slot (min secIdx (sections.length - 1))

theorem titlePg_first_selects_first (evenAndOdd isEven : Bool) :
    selectHeaderSlot evenAndOdd true true isEven = .first := rfl

theorem no_evenAndOdd_never_selects_even (titlePg isFirst isEven : Bool) :
    selectHeaderSlot false titlePg isFirst isEven ≠ .even := by
  cases titlePg <;> cases isFirst <;> cases isEven <;> decide

theorem inherit_from_previous_section :
    resolveSectionHeader [{ hasDefault := true }, { hasFirst := true }] 1 .default = some 0 := rfl

/-- ODF `style:page-layout/@style:page-usage` determines whether a page layout applies to odd/even pages. -/
def odfPageUsageAllowsSide (usage : String) (isOddPage : Bool) : Bool :=
  match usage with
  | "all" | "mirrored" => true
  | "right" => isOddPage
  | "left" => !isOddPage
  | _ => false

theorem pageUsage_mirrored_always (odd : Bool) : odfPageUsageAllowsSide "mirrored" odd = true := rfl

/-- `w:mirrorMargins` swaps left and right page margins on even-numbered pages. -/
def effectiveLeftMargin (mirror isEvenPage : Bool) (left right : Nat) : Nat :=
  if mirror && isEvenPage then right else left

theorem mirror_even_uses_right (l r : Nat) : effectiveLeftMargin true true l r = r := rfl

/-- Section break types other than `continuous` force a page or column break. -/
def sectionForcesBreak (secType : String) : Bool :=
  secType != "continuous"

/-- ECMA-376 Part 1 §17.3.1.33 & §17.15.1.21: `w:spacing/@w:before` is suppressed on page 1
    and after soft page breaks; after `w:pageBreakBefore` it is suppressed only when
    `w:compat/w:suppressSpBfAfterPgBrk` is enabled. -/
def suppressesSpaceBeforeAtPageTop
    (isPage1 isSoftBreak isPageBreakBefore suppressSpBfAfterPgBrk : Bool) : Bool :=
  if isPage1 || isSoftBreak then true
  else if isPageBreakBefore then suppressSpBfAfterPgBrk
  else false

theorem softBreak_always_suppresses_spaceBefore (p1 pb sup : Bool) :
    suppressesSpaceBeforeAtPageTop p1 true pb sup = true := by
  unfold suppressesSpaceBeforeAtPageTop
  simp

/-- ECMA-376 Part 1 §17.6.13 & §17.6.22: a `continuous` section break forces a new physical
    sheet only when `w:pgSz` (width/height/orientation) changes. -/
def continuousBreakForcesNewSheet (pgSzChanged : Bool) : Bool :=
  pgSzChanged

/-- ODF 1.4 §19.501: `style:master-page-name=""` cancels an inherited master without forcing a
    page break; any non-empty `style:master-page-name` forces a page break. -/
def odfMasterPageForcesBreak (masterPageName? : Option String) : Bool :=
  match masterPageName? with
  | some s => !s.isEmpty
  | none => false

theorem odf_empty_masterPageName_no_break :
    odfMasterPageForcesBreak (some "") = false := rfl

/-- ODF `style:header-footer-properties/@style:dynamic-spacing`:
    when `dynamicSpacing = true`, body offset is `marginTop + max(minH, C) + max(0, gap - C)`;
    when `false`, `marginTop + max(minH, C) + gap`. -/
def odfHeaderBodyOffsetTwips
    (marginTop minHeight contentHeight gap : Nat) (dynamicSpacing : Bool) : Nat :=
  let boxH := max minHeight contentHeight
  let effGap := if dynamicSpacing then gap - min gap contentHeight else gap
  marginTop + boxH + effGap

theorem dynamic_spacing_absorbs_gap (mt mh c g : Nat) (h : g ≤ c) :
    odfHeaderBodyOffsetTwips mt mh c g true = mt + max mh c := by
  unfold odfHeaderBodyOffsetTwips
  have hmin : min g c = g := Nat.min_eq_left h
  simp [hmin]

/-- WordprocessingML §17.3.1.33: trailing empty `<w:p>` (no visible runs, zero before/after spacing,
    no `pageBreakBefore`) overflowing across a soft page break is absorbed at the break. -/
def absorbsTrailingEmptyAtSoftBreak
    (isSoftBreak isEmpty hasSpace hasPageBreakBefore : Bool) : Bool :=
  isSoftBreak && isEmpty && !hasSpace && !hasPageBreakBefore

/-- ODF §19.6 / ECMA-376 §17.4.38: floating frames (`wp:anchor` or ODF non-`as-char`) and
    the mandatory trailing empty `<w:p/>` after a table inside `<w:hdr>`/`<w:ftr>` contribute
    `0pt` to header/footer margin-band flow height. -/
def headerFooterFlowContributionPts
    (isFloating isTrailingEmptyAfterTable : Bool) (contentPts : Nat) : Nat :=
  if isFloating || isTrailingEmptyAfterTable then 0 else contentPts

theorem floating_hdr_zero_flow (tr : Bool) (pts : Nat) :
    headerFooterFlowContributionPts true tr pts = 0 := rfl

theorem trailing_empty_after_tbl_zero_flow (fl : Bool) (pts : Nat) :
    headerFooterFlowContributionPts fl true pts = 0 := by
  unfold headerFooterFlowContributionPts
  simp

/-- ODF 1.4 §20.125–§20.127 (`draw:fill-image-ref-point` / `-x` / `-y`):
    tile grid origin = `fraction * (container - tile) + offsetRatio * tile`
    (with `refFracPct ∈ {0, 50, 100}` and `offsetPct` in percent). -/
def odfTileOriginMilli (containerMilli tileMilli refFracPct offsetPct : Int) : Int :=
  (refFracPct * (containerMilli - tileMilli) + offsetPct * tileMilli) / 100

theorem odf_tile_center_origin :
    odfTileOriginMilli 1000 200 50 0 = 400 := rfl

/-- ODF 1.4 §10.2.10 / §19.389: master-page shapes with `presentation:class` in
    `{title, outline, subtitle, notes, page, handout}` are layout-only templates
    and are never painted on slides. -/
def isOdfMasterLayoutOnlyPlaceholder (presClass : String) : Bool :=
  ["title", "outline", "subtitle", "notes", "page", "handout"].contains presClass

theorem odf_master_outline_is_layout_only :
    isOdfMasterLayoutOnlyPlaceholder "outline" = true := by native_decide

/-- ECMA-376 §17.3.1.33: `w:spacing/@w:before` is preserved on the first content page of a
    `w:sectPr` section (when not document Page 1 and not a soft wrap continuation). -/
def wmlSpacingBeforePreservedAtBreak (isDocPage1 isSectionStart isSoftWrap : Bool) : Bool :=
  !isDocPage1 && isSectionStart && !isSoftWrap

theorem section_start_preserves_before :
    wmlSpacingBeforePreservedAtBreak false true false = true := rfl

/-- ECMA-376 §17.3.1.24 `w:pBdr`: paragraph border outset in eighth-points is
    `w:space * 8 + w:sz` (`w:space` in points, `w:sz` in eighth-points). -/
def pBdrOutsetEighthPt (spacePt borderSzEighthPt : Nat) : Nat :=
  spacePt * 8 + borderSzEighthPt

theorem pBdr_outset_4pt_1pt : pBdrOutsetEighthPt 4 8 = 40 := rfl

end OfficeFormatFacts.PageLayout
