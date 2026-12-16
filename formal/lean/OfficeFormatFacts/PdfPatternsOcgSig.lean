/-
  PDF optional-content membership policies, shading/function types, signature ByteRange,
  DocMDP permissions, and text-string encoding detection.
  Facts: ISO 32000-1 / 32000-2 §8.11.2 (Optional Content), §8.7.4 (Shadings), §7.10 (Functions),
  §12.8 (Digital Signatures, ByteRange, DocMDP), §7.9.2 (String objects / encoding).
-/
namespace OfficeFormatFacts.PdfPatternsOcgSig

/-- Evaluate a PDF Optional Content Membership Dictionary (`/OCMD` `/P`) visibility policy. -/
def evalOcmdPolicy (policy : String) (states : List Bool) : Bool :=
  match policy with
  | "AllOn" => states.all id
  | "AnyOn" => states.any id
  | "AnyOff" => states.any (!·)
  | "AllOff" => states.all (!·)
  | _ => states.any id

theorem ocmd_allOn_allTrue : evalOcmdPolicy "AllOn" [true, true] = true := rfl
theorem ocmd_anyOff_false : evalOcmdPolicy "AnyOff" [true, false] = true := rfl

/-- Check whether `t` is one of the 7 ISO 32000 shading types (`/ShadingType` 1..7). -/
def isValidPdfShadingType (t : Nat) : Bool :=
  1 ≤ t && t ≤ 7

theorem shading_type_2_valid : isValidPdfShadingType 2 = true := rfl

/-- Check whether `t` is a valid ISO 32000 PDF function type (`/FunctionType` 0, 2, 3, or 4). -/
def isValidPdfFunctionType (t : Nat) : Bool :=
  t == 0 || t == 2 || t == 3 || t == 4

theorem func_type_1_invalid : isValidPdfFunctionType 1 = false := rfl

/-- Check that a PDF digital signature `/ByteRange` pair is non-overlapping and covers from offset 0. -/
def isValidByteRange (off1 len1 off2 len2 fileLen : Nat) : Bool :=
  off1 == 0 && off1 + len1 < off2 && off2 + len2 ≤ fileLen

theorem byteRange_valid_example : isValidByteRange 0 10 20 10 100 = true := rfl

/-- Decide whether a DocMDP `/P` permission value allows a post-signature `action`. -/
def docMdpAllows (p : Nat) (action : String) : Bool :=
  if p == 1 then false
  else if p == 2 then action == "fillForm" || action == "sign"
  else if p == 3 then action == "fillForm" || action == "sign" || action == "annotate"
  else false

theorem docMdp_p1_forbids_all (action : String) : docMdpAllows 1 action = false := rfl

/-- Detect PDF text-string encoding from a leading BOM (`UTF-16BE`, `UTF-8`) or default `PDFDocEncoding`. -/
def detectPdfTextEncoding (b0 b1 b2 : Nat) : String :=
  if b0 == 0xFE && b1 == 0xFF then "UTF-16BE"
  else if b0 == 0xEF && b1 == 0xBB && b2 == 0xBF then "UTF-8"
  else "PDFDocEncoding"

theorem bom_utf8_detected : detectPdfTextEncoding 0xEF 0xBB 0xBF = "UTF-8" := rfl

/-! ## Wave 5: AcroForm AFSimple_Calculate, PAdES ByteRange, FieldMDP, XFA mode
    Facts: facts/pdf-acroform-calc-js.json (AFSimple_Calculate, XFA static vs dynamic),
           facts/pdf-pades-crypto-3d-richmedia.json (ByteRange coverage, FieldMDP lock). -/

/-- Integer-scaled `AFSimple_Calculate` over already-numeric field values (`SUM`, `PRD`, `MIN`,
    `MAX`, `AVG`). The caller maps blank fields per ISO 32000 §12.6.4.16. `AVG` uses Lean `Int`
    `/` (Euclidean; floor for the positive divisor). An empty list yields `0`. -/
def evalAfSimpleCalc (op : String) (vals : List Int) : Int :=
  if vals.isEmpty then 0 else
  match op with
  | "SUM" => vals.foldl (· + ·) 0
  | "PRD" => vals.foldl (· * ·) 1
  | "MIN" => vals.foldl min (vals.headD 0)
  | "MAX" => vals.foldl max (vals.headD 0)
  | "AVG" => vals.foldl (· + ·) 0 / (vals.length : Int)
  | _ => 0

theorem af_simple_empty_zero (op : String) : evalAfSimpleCalc op [] = 0 := by
  simp [evalAfSimpleCalc]

theorem af_simple_min_negative : evalAfSimpleCalc "MIN" [5, -2, 9] = -2 := by
  decide

/-- Full-revision `/ByteRange` check for a signed revision ending at `revEnd`: the first range
    starts at offset 0 with positive length, the excluded `/Contents` gap is non-empty, and the
    second range ends exactly at the revision end (no uncovered trailing bytes). -/
def isFullRevisionByteRange (off0 len0 off1 len1 revEnd : Nat) : Bool :=
  off0 == 0 && len0 > 0 && off0 + len0 < off1 && off1 + len1 == revEnd

theorem full_revision_starts_at_zero (off0 len0 off1 len1 revEnd : Nat)
    (h : isFullRevisionByteRange off0 len0 off1 len1 revEnd = true) : off0 = 0 := by
  simp [isFullRevisionByteRange] at h
  omega

/-- `/FieldMDP /Action` field lock: `All` locks every field, `Include` locks listed fields,
    `Exclude` locks every field not listed, and unknown actions lock nothing. -/
def fieldMdpLocksField (action : String) (fields : List String) (target : String) : Bool :=
  match action with
  | "All" => true
  | "Include" => fields.contains target
  | "Exclude" => !(fields.contains target)
  | _ => false

theorem field_mdp_all_locks (fields : List String) (target : String) :
    fieldMdpLocksField "All" fields target = true := rfl

/-- XFA classification: no `/XFA` means plain AcroForm; `/XFA` with `/AcroForm` pages is static
    XFA; `/XFA` without AcroForm pages is a dynamic XFA placeholder stub. -/
def classifyXfaMode (hasXfa hasAcroPages : Bool) : String :=
  if !hasXfa then "acroform"
  else if hasAcroPages then "static-xfa"
  else "dynamic-xfa"

theorem xfa_dynamic_stub : classifyXfaMode true false = "dynamic-xfa" := rfl

end OfficeFormatFacts.PdfPatternsOcgSig
