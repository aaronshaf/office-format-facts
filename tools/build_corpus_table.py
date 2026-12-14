#!/usr/bin/env python3
"""Build t06-simple-table fixtures (CC0 hand-authored)."""
from __future__ import annotations

import os
import zipfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
FIXED_DT = (1980, 1, 1, 0, 0, 0)

DOCX_BODY = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:tbl>
      <w:tblGrid><w:gridCol w:w="2880"/><w:gridCol w:w="2880"/></w:tblGrid>
      <w:tr>
        <w:tc><w:tcPr><w:tcW w:w="2880" w:type="dxa"/></w:tcPr><w:p><w:r><w:t>A1</w:t></w:r></w:p></w:tc>
        <w:tc><w:tcPr><w:tcW w:w="2880" w:type="dxa"/></w:tcPr><w:p><w:r><w:t>B1</w:t></w:r></w:p></w:tc>
      </w:tr>
      <w:tr>
        <w:tc><w:p><w:r><w:t>A2</w:t></w:r></w:p></w:tc>
        <w:tc><w:p><w:r><w:t>B2</w:t></w:r></w:p></w:tc>
      </w:tr>
    </w:tbl>
    <w:sectPr/>
  </w:body>
</w:document>"""

ODT_CONTENT = """<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"
  office:version="1.3">
  <office:body><office:text>
    <table:table>
      <table:table-column table:number-columns-repeated="2"/>
      <table:table-row>
        <table:table-cell><text:p>A1</text:p></table:table-cell>
        <table:table-cell><text:p>B1</text:p></table:table-cell>
      </table:table-row>
      <table:table-row>
        <table:table-cell><text:p>A2</text:p></table:table-cell>
        <table:table-cell><text:p>B2</text:p></table:table-cell>
      </table:table-row>
    </table:table>
  </office:text></office:body>
</office:document-content>"""

ODT_MANIFEST = """<?xml version="1.0" encoding="UTF-8"?>
<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.3">
  <manifest:file-entry manifest:full-path="/" manifest:version="1.3" manifest:media-type="application/vnd.oasis.opendocument.text"/>
  <manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/>
</manifest:manifest>"""

CT = """<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>"""


def zip_put(zf: zipfile.ZipFile, name: str, data: str | bytes, compress_type: int = zipfile.ZIP_DEFLATED) -> None:
    zi = zipfile.ZipInfo(name, date_time=FIXED_DT)
    zi.compress_type = compress_type
    zi.external_attr = 0o644 << 16
    zf.writestr(zi, data.encode("utf-8") if isinstance(data, str) else data)


def write_docx(path: str) -> None:
    with zipfile.ZipFile(path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zip_put(zf, "[Content_Types].xml", CT)
        zip_put(
            zf,
            "_rels/.rels",
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
            "</Relationships>",
        )
        zip_put(zf, "word/document.xml", DOCX_BODY)


def write_odt(path: str) -> None:
    mimetype = b"application/vnd.oasis.opendocument.text"
    with zipfile.ZipFile(path, "w") as zf:
        zip_put(zf, "mimetype", mimetype, compress_type=zipfile.ZIP_STORED)
        zip_put(zf, "content.xml", ODT_CONTENT)
        zip_put(zf, "META-INF/manifest.xml", ODT_MANIFEST)


def main() -> None:
    write_docx(os.path.join(ROOT, "corpus", "docx", "t06-simple-table.docx"))
    write_odt(os.path.join(ROOT, "corpus", "odt", "t06-simple-table.odt"))
    print("wrote t06-simple-table corpus fixtures")


if __name__ == "__main__":
    main()
