module pdf_encrypt

/** PDF /Encrypt dictionary /V, /R, and /Length must satisfy ISO 32000 algorithm constraints. */

sig EncryptDict {
  v: one Int,
  r: one Int,
  keyLen: one Int
}

fact PositiveEncryptFields {
  all e: EncryptDict | e.v >= 1 and e.r >= 2 and e.keyLen >= 0
}

pred ValidEncryptDict {
  all e: EncryptDict |
    (e.v = 1 and e.r = 2 and e.keyLen = 40) or
    (e.v = 2 and e.r = 3 and e.keyLen >= 40 and e.keyLen <= 128) or
    (e.v = 4 and e.r = 4 and e.keyLen = 128) or
    (e.v = 5 and (e.r = 5 or e.r = 6) and e.keyLen = 256)
}

assert NoInvalidV5Encrypt {
  ValidEncryptDict implies (
    all e: EncryptDict |
      e.v = 5 implies ((e.r = 5 or e.r = 6) and e.keyLen = 256)
  )
}

pred hasValidEncryptDict {
  ValidEncryptDict and (some e: EncryptDict | e.v = 5)
}

run hasValidEncryptDict for 3 but 10 Int
check NoInvalidV5Encrypt for 4 but 10 Int

/** Corpus fixture: /Encrypt dictionary has /V = 5 with /R < 5 or invalid key length. */
pred corpus_pdfInvalidEncrypt {
  some e: EncryptDict |
    e.v = 5 and (e.r < 5 or e.keyLen != 256)
}

run corpus_pdfInvalidEncrypt for 3 but 10 Int
