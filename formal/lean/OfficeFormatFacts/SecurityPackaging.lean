/-
  Container encryption classifier, external fetch gating, and ZIP traversal rejection.
  Facts: facts/opc-security-encryption.json, facts/odf-security-encryption.json
-/
namespace OfficeFormatFacts.SecurityPackaging

def classifyContainerEncryption (hasOleEncrypted hasOdfManifestEnc : Bool) : String :=
  if hasOleEncrypted then "ooxml-ole-encrypted"
  else if hasOdfManifestEnc then "odf-manifest-encrypted"
  else "unencrypted"

theorem ooxml_encrypted_takes_priority (odf : Bool) :
    classifyContainerEncryption true odf = "ooxml-ole-encrypted" := rfl

def allowExternalFetch (isExternal userOptIn : Bool) : Bool :=
  (!isExternal) || userOptIn

theorem external_blocked_by_default :
    allowExternalFetch true false = false := rfl

theorem internal_always_allowed (opt : Bool) :
    allowExternalFetch false opt = true := rfl

def hasNoBackslash (cs : List Char) : Bool :=
  !cs.contains '\\'

def splitSlashAux (cur : List Char) : List Char → List (List Char)
  | [] => [cur.reverse]
  | c :: rest =>
    if c = '/' then cur.reverse :: splitSlashAux [] rest
    else splitSlashAux (c :: cur) rest

def isSafeSegChars : List Char → Bool
  | [] => false
  | ['.'] => false
  | ['.', '.'] => false
  | _ => true

def isSafeZipEntryChars : List Char → Bool
  | [] => false
  | '/' :: _ => false
  | cs => hasNoBackslash cs && (splitSlashAux [] cs).all isSafeSegChars

def isSafeZipEntryPath (p : String) : Bool :=
  isSafeZipEntryChars p.toList

theorem hasNoBackslash_rejects (cs : List Char) (h : cs.contains '\\' = true) :
    hasNoBackslash cs = false := by
  rw [hasNoBackslash, h]
  rfl

theorem safeZip_empty_rejected : isSafeZipEntryPath "" = false := by decide
theorem safeZip_leading_slash_rejected : isSafeZipEntryPath "/word/document.xml" = false := by decide
theorem safeZip_backslash_rejected : isSafeZipEntryPath "word\\document.xml" = false := by decide
theorem safeZip_parent_traversal_rejected : isSafeZipEntryPath "word/../escape.xml" = false := by decide
theorem safeZip_valid_part : isSafeZipEntryPath "word/document.xml" = true := by decide

def isCfbfMagic (magicHex : String) : Bool :=
  magicHex == "D0CF11E0A1B11AE1"

theorem cfbf_magic_valid : isCfbfMagic "D0CF11E0A1B11AE1" = true := rfl
theorem cfbf_zip_magic_false : isCfbfMagic "504B0304" = false := rfl

def wmlProtectionStatus (editMode : String) (enforcement : Bool) : Bool × Bool :=
  (true, enforcement && editMode != "none")

theorem wmlProtection_never_blocks_render (m : String) (e : Bool) :
    (wmlProtectionStatus m e).1 = true := rfl

def classifyMacroContentType (contentType : String) : String :=
  if contentType == "application/vnd.ms-office.vbaProject" then "vba-project-skip"
  else if contentType == "application/vnd.ms-word.document.macroEnabled.main+xml" ||
          contentType == "application/vnd.ms-excel.sheet.macroEnabled.main+xml" ||
          contentType == "application/vnd.ms-powerpoint.presentation.macroEnabled.main+xml" then
    "macro-main-render"
  else "standard"

theorem macro_vba_skipped :
    classifyMacroContentType "application/vnd.ms-office.vbaProject" = "vba-project-skip" := rfl

theorem macro_docm_rendered :
    classifyMacroContentType "application/vnd.ms-word.document.macroEnabled.main+xml" = "macro-main-render" := rfl

end OfficeFormatFacts.SecurityPackaging
