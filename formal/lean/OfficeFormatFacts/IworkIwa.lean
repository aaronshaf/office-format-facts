namespace OfficeFormatFacts.IworkIwa

/-!
iWork `.iwa` container framing, protobuf varints, Snappy tag kinds, TST tile
coordinates and TSWP offsets (clean-room, structural reference model).

Facts: facts/iwork-container-iwa-framing.json, facts/iwork-pages-tswp-document.json,
facts/iwork-numbers-tst-tables.json

Every definition is over `Nat`, `Bool`, `String`, `Option` and `List`; every
theorem is kernel-checked by `decide`, `rfl` or `omega`.
-/

/-- `.iwa` chunk header: byte 0 is the chunk type (must be 0); bytes 1..3 are a
little-endian 24-bit length. Bytes outside 0..255 are rejected. -/
def decodeIwaChunkHeader (b0 b1 b2 b3 : Nat) : Option Nat :=
  if b0 = 0 ∧ b1 < 256 ∧ b2 < 256 ∧ b3 < 256 then
    some (b1 + b2 * 256 + b3 * 65536)
  else
    none

theorem iwa_chunk_nonzero_type_none (b0 b1 b2 b3 : Nat) (h : b0 ≠ 0) :
    decodeIwaChunkHeader b0 b1 b2 b3 = none := by
  unfold decodeIwaChunkHeader
  rw [if_neg]
  intro hc
  exact h hc.1

theorem iwa_chunk_header_valid_example :
    decodeIwaChunkHeader 0 44 1 0 = some 300 := by decide

theorem iwa_chunk_header_invalid_example :
    decodeIwaChunkHeader 1 0 0 0 = none := by decide

/-- Inner loop of the base-128 varint decoder. `n` counts consumed bytes (max 10),
`shift` is the current bit position, `acc` the value accumulated so far. -/
def decodeVarintGo : List Nat → Nat → Nat → Nat → Option (Nat × Nat)
  | [], _, _, _ => none
  | b :: rest, n, shift, acc =>
    if 256 ≤ b then none
    else if 10 ≤ n then none
    else
      let acc' := acc + (b % 128) * 2 ^ shift
      if b < 128 then some (acc', n + 1)
      else decodeVarintGo rest (n + 1) (shift + 7) acc'

/-- Decode a protobuf base-128 varint from the front of `bytes`.
Returns `(value, bytesConsumed)`, or `none` on empty, truncated or invalid input. -/
def decodeVarintPrefix (bytes : List Nat) : Option (Nat × Nat) :=
  decodeVarintGo bytes 0 0 0

theorem varint_one_byte : decodeVarintPrefix [42] = some (42, 1) := by decide

theorem varint_two_bytes : decodeVarintPrefix [172, 2] = some (300, 2) := by decide

theorem varint_truncated : decodeVarintPrefix [128] = none := by decide

theorem varint_empty : decodeVarintPrefix [] = none := by decide

/-- Snappy tag kind from the low two bits of the tag byte. -/
def snappyTagKind (tagByte : Nat) : String :=
  match tagByte % 4 with
  | 0 => "literal"
  | 1 => "copy1"
  | 2 => "copy2"
  | _ => "copy4"

theorem snappy_tag_literal : snappyTagKind 0 = "literal" := rfl

theorem snappy_tag_copy2 : snappyTagKind 10 = "copy2" := rfl

/-- Container era classifier with fixed priority:
encrypted > flat `.iwa` index > nested `Index.zip` > legacy `index.xml` > unknown. -/
def classifyIworkEra (hasIndexXml hasIndexIwa hasNestedIndexZip hasEncryptedMarker : Bool) : String :=
  if hasEncryptedMarker then "encrypted"
  else if hasIndexIwa then "iwa-flat"
  else if hasNestedIndexZip then "iwa-nested-zip"
  else if hasIndexXml then "legacy-09-xml"
  else "unknown"

theorem classify_encrypted_wins :
    classifyIworkEra true true true true = "encrypted" := rfl

theorem classify_flat_beats_legacy :
    classifyIworkEra true true false false = "iwa-flat" := rfl

theorem classify_unknown :
    classifyIworkEra false false false false = "unknown" := rfl

/-- TST tables store at most 256 rows per tile. -/
def tstTileIndex (rowIdx : Nat) : Nat := rowIdx / 256

def tstRowInTile (rowIdx : Nat) : Nat := rowIdx % 256

theorem tst_tile_reconstruct (r : Nat) : tstTileIndex r * 256 + tstRowInTile r = r := by
  unfold tstTileIndex tstRowInTile
  omega

theorem tst_tile_example : tstTileIndex 300 = 1 ∧ tstRowInTile 300 = 44 := by
  constructor <;> decide

/-- A TSWP character offset is valid iff it does not exceed the UTF-16 length. -/
def isValidTswpOffset (charIndex utf16Len : Nat) : Bool := decide (charIndex ≤ utf16Len)

theorem tswp_offset_in_bounds : isValidTswpOffset 5 10 = true := by decide

theorem tswp_offset_out_of_bounds : isValidTswpOffset 11 10 = false := by decide

theorem tswp_offset_iff (c l : Nat) : isValidTswpOffset c l = true ↔ c ≤ l := by
  unfold isValidTswpOffset
  simp

end OfficeFormatFacts.IworkIwa
