module odf_manifest_crypto

open util/boolean

/**
 * ODF META-INF/manifest.xml encryption metadata (OASIS ODF 1.3/1.4 Part 2 §3.4, §4.3–4.7):
 *
 *  - Every encrypted manifest:file-entry must carry valid checksum, algorithm,
 *    key-derivation, and start-key-generation metadata inside <manifest:encryption-data>.
 *  - `mimetype` (and `META-INF/manifest.xml`) must never carry <manifest:encryption-data>.
 *
 * Facts: facts/odf-security-encryption.json
 *   (odf.security.manifestEncryption, odf.security.cipherAlgorithms,
 *    odf.security.keyDerivation, odf.security.startKeyAndChecksum,
 *    odf.security.unencryptedStreams)
 */

abstract sig StreamPath {}
one sig Mimetype, ManifestXml, ContentXml, StylesXml extends StreamPath {}

sig EncryptionData {
  hasChecksum: one Bool,
  hasAlgorithm: one Bool,
  hasKeyDerivation: one Bool,
  hasStartKeyGen: one Bool
}

sig FileEntry {
  path: one StreamPath,
  encData: lone EncryptionData
}

one sig Manifest {
  entries: set FileEntry
}

pred ValidEncryptionMeta[ed: EncryptionData] {
  ed.hasChecksum = True
  ed.hasAlgorithm = True
  ed.hasKeyDerivation = True
  ed.hasStartKeyGen = True
}

pred UniquePaths {
  all disj e1, e2: Manifest.entries | e1.path != e2.path
}

pred ValidManifestCrypto {
  UniquePaths
  all e: Manifest.entries | some e.encData implies ValidEncryptionMeta[e.encData]
  no e: Manifest.entries | (e.path = Mimetype or e.path = ManifestXml) and some e.encData
}

/* ---- Assertions (UNSAT expected) ---- */

assert MimetypeNeverEncrypted {
  ValidManifestCrypto implies
    (no e: Manifest.entries | e.path = Mimetype and some e.encData)
}
check MimetypeNeverEncrypted for 5

assert EncryptedEntriesHaveCompleteMetadata {
  ValidManifestCrypto implies
    (all e: Manifest.entries | some e.encData implies ValidEncryptionMeta[e.encData])
}
check EncryptedEntriesHaveCompleteMetadata for 5

/* ---- Satisfiable scenarios (SAT expected) ---- */

/** Valid encrypted ODF manifest: content.xml encrypted with complete metadata, mimetype unencrypted. */
pred hasValidEncryptedOdf {
  ValidManifestCrypto
  some e1: Manifest.entries | e1.path = Mimetype and no e1.encData
  some e2: Manifest.entries | e2.path = ContentXml and some e2.encData
}
run hasValidEncryptedOdf for 4

/* ---- Negative corpus (SAT expected) ---- */

/** Corpus fixture: mimetype carries manifest:encryption-data (violating ODF unencrypted-header rule). */
pred corpus_odfEncryptedMimetype {
  UniquePaths
  some e: Manifest.entries | e.path = Mimetype and some e.encData and ValidEncryptionMeta[e.encData]
  some c: Manifest.entries | c.path = ContentXml
  not ValidManifestCrypto
}
run corpus_odfEncryptedMimetype for 4
