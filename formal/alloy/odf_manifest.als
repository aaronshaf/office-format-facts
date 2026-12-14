module odf_manifest

/** Every ODF content stream in the ZIP archive must be declared in META-INF/manifest.xml. */

abstract sig OdfStream {}
one sig ContentXml, StylesXml, MetaXml extends OdfStream {}

one sig OdfPackage {
  zipStreams: set OdfStream,
  manifestEntries: set OdfStream
}

pred ValidOdfManifest {
  OdfPackage.zipStreams in OdfPackage.manifestEntries
}

assert NoUndeclaredOdfStream {
  ValidOdfManifest implies (OdfPackage.zipStreams in OdfPackage.manifestEntries)
}

pred hasValidOdfPackage {
  ValidOdfManifest and (ContentXml in OdfPackage.zipStreams) and (StylesXml in OdfPackage.zipStreams)
}

run hasValidOdfPackage for 3
check NoUndeclaredOdfStream for 4

/** Corpus fixture: ODF archive contains a stream missing from META-INF/manifest.xml. */
pred corpus_odfMissingManifest {
  (ContentXml in OdfPackage.zipStreams) and
  (ContentXml in OdfPackage.manifestEntries) and
  (some s: OdfPackage.zipStreams | s not in OdfPackage.manifestEntries)
}

run corpus_odfMissingManifest for 3
