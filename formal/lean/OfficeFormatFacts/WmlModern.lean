/-
  Wave 4: Modern Word (MS-DOCX) extensions, sub-parts, and tracked formatting.
  Facts: facts/wml-modern-extensions-subparts.json
  (wml.modern.trackedFormattingPrecedence, wml.modern.commentsExtendedThreading,
   wml.modern.w14ParaIdAndTextId, wml.modern.dataBindingXpathAndGuid)
-/
namespace OfficeFormatFacts.WmlModern

/-- Tracked run/paragraph formatting (`w:rPrChange` / `w:pPrChange`).
    The final (accepted) view shows the current parent formatting; the original
    (rejected) view shows the value recorded in the change element. -/
def resolveTrackedFormatView (parentVal : String) (changeVal : String) (showOriginal : Bool) : String :=
  if showOriginal then changeVal else parentVal

theorem tracked_format_final_uses_parent (parentVal changeVal : String) :
    resolveTrackedFormatView parentVal changeVal false = parentVal := rfl

theorem tracked_format_original_uses_change (parentVal changeVal : String) :
    resolveTrackedFormatView parentVal changeVal true = changeVal := rfl

/-- `w15:commentEx/@w15:done`: `"1"` marks the thread resolved; `"0"` or absent is open. -/
def isCommentResolved (doneAttr : Option String) : Bool :=
  match doneAttr with
  | some "1" => true
  | _ => false

theorem comment_done_one_resolved : isCommentResolved (some "1") = true := rfl

theorem comment_done_zero_open : isCommentResolved (some "0") = false := rfl

theorem comment_done_absent_open : isCommentResolved none = false := rfl

/-- Value of one ASCII hex digit (either case), or `none` for any other character. -/
def w14HexDigitVal (c : Char) : Option Nat :=
  let n := c.toNat
  if 48 ≤ n ∧ n ≤ 57 then some (n - 48)
  else if 65 ≤ n ∧ n ≤ 70 then some (n - 55)
  else if 97 ≤ n ∧ n ≤ 102 then some (n - 87)
  else none

/-- Numeric value of a string of hex digits; `none` if any character is not a hex digit. -/
def w14HexValue (s : String) : Option Nat :=
  s.toList.foldl
    (fun acc c => acc.bind fun a => (w14HexDigitVal c).map fun d => a * 16 + d)
    (some 0)

/-- `w14:paraId` / `w14:textId` (ST_LongHexNumber): exactly 8 hex digits whose value lies
    in `0x00000001..0x7FFFFFFF`, i.e. nonzero with top nibble in `'0'..'7'`. -/
def isValidW14ParaId (hex8 : String) : Bool :=
  hex8.toList.length == 8 &&
    match w14HexValue hex8 with
    | some v => decide (1 ≤ v) && decide (v ≤ 0x7FFFFFFF)
    | none => false

theorem paraId_valid_mixed_case : isValidW14ParaId "1A2B3C4d" = true := by decide

theorem paraId_max_valid : isValidW14ParaId "7FFFFFFF" = true := by decide

theorem paraId_zero_invalid : isValidW14ParaId "00000000" = false := by decide

theorem paraId_high_bit_invalid : isValidW14ParaId "80000000" = false := by decide

theorem paraId_short_invalid : isValidW14ParaId "1234567" = false := by decide

theorem paraId_non_hex_invalid : isValidW14ParaId "1234567G" = false := by decide

/-- Strip one optional leading `{` and one optional trailing `}`. -/
def storeItemStripBraces (s : String) : String :=
  let lead := match s.toList with
    | '{' :: rest => rest
    | cs => cs
  let trail := match lead.reverse with
    | '}' :: rest => rest.reverse
    | _ => lead
  String.ofList trail

/-- Uppercase ASCII hex letters `a`..`f`; other characters are unchanged. -/
def storeItemUpperHex (c : Char) : Char :=
  let n := c.toNat
  if 97 ≤ n ∧ n ≤ 102 then Char.ofNat (n - 32) else c

/-- Canonical form of a `storeItemID` / `ds:itemID` GUID: braces stripped, hex uppercased. -/
def normalizeStoreItemGuid (s : String) : String :=
  String.ofList ((storeItemStripBraces s).toList.map storeItemUpperHex)

def storeItemGuidsMatch (a b : String) : Bool :=
  normalizeStoreItemGuid a == normalizeStoreItemGuid b

theorem storeItemGuid_strips_braces_and_uppercases :
    normalizeStoreItemGuid "{abcdef01-0000-4000-8000-00000000000a}" =
      "ABCDEF01-0000-4000-8000-00000000000A" := by decide

theorem storeItemGuid_case_insensitive_match :
    storeItemGuidsMatch "{abcdef01-0000-4000-8000-00000000000a}"
      "ABCDEF01-0000-4000-8000-00000000000A" = true := by decide

theorem storeItemGuid_different_guid_mismatch :
    storeItemGuidsMatch "{abcdef01-0000-4000-8000-000000000001}"
      "ABCDEF01-0000-4000-8000-000000000002" = false := by decide

theorem storeItemGuid_match_refl (s : String) : storeItemGuidsMatch s s = true := by
  simp [storeItemGuidsMatch]

end OfficeFormatFacts.WmlModern
