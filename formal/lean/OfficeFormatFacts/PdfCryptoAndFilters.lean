namespace OfficeFormatFacts.PdfCryptoAndFilters

/-- ISO 32000 §7.6.1 / §7.6.3 encryption key byte length from /V and /Length (bits). -/
def pdfEncryptKeyBytes (v lengthBits : Nat) : Nat :=
  if v == 1 then 5
  else if v == 5 then 32
  else lengthBits / 8

theorem v5_key_is_32 (len : Nat) : pdfEncryptKeyBytes 5 len = 32 := rfl

/-- ISO 32000 §7.6.2 vs §7.6.3: V=1..4 derive per-object MD5 keys; V=5 uses file key directly. -/
def pdfEncryptNeedsObjKey (v : Nat) : Bool :=
  v >= 1 && v <= 4

theorem v5_no_obj_key : pdfEncryptNeedsObjKey 5 = false := rfl

/-- ISO 32000 §7.6.3.2 1-indexed permission bit check on /P mask. -/
def pdfPermHasBit (pMask bitPos1 : Nat) : Bool :=
  bitPos1 >= 1 && ((pMask / (2 ^ (bitPos1 - 1))) % 2 == 1)

/-- ISO 32000 §7.4.6 CCITTFaxDecode /K mode classification. -/
def ccittModeName (k : Int) : String :=
  if k < 0 then "Group4"
  else if k == 0 then "Group3-1D"
  else "Group3-2D"

/-- ISO 32000 §7.4.8 DCTDecode default /ColorTransform: 1 for 3-component, 0 otherwise. -/
def dctDefaultColorTransform (components : Nat) : Nat :=
  if components == 3 then 1 else 0

/-- ISO 32000 §7.4.3 ASCII85Decode decoded byte count from non-whitespace base-85 char count (no 'z'). -/
def ascii85DecodedBytes (chars : Nat) : Nat :=
  let full := (chars / 5) * 4
  let rem := chars % 5
  if rem >= 2 then full + (rem - 1) else full

theorem ascii85_5_is_4 : ascii85DecodedBytes 5 = 4 := rfl

/-- ISO 32000 §12.5.6.10 /QuadPoints quadrilateral count (valid iff multiple of 8). -/
def quadPointsRectCount (coordsLen : Nat) : Nat :=
  if coordsLen % 8 == 0 then coordsLen / 8 else 0

end OfficeFormatFacts.PdfCryptoAndFilters
