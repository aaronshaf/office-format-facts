#!/usr/bin/env python3
"""Additional CC0 corpus fixtures: paired DOCX + ODT t07..t12 (deterministic ZIP)."""
from __future__ import annotations

import os
import zipfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
DOCX = os.path.join(ROOT, "corpus", "docx")
ODT = os.path.join(ROOT, "corpus", "odt")
FIXED_DT = (1980, 1, 1, 0, 0, 0)

CT_BASIC = """<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>"""

CT_NUMBERING = """<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/>
</Types>"""

ROOT_RELS = """<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>"""

DOC_RELS_NUM = """<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/>
</Relationships>"""

ODT_MANIFEST = """<?xml version="1.0" encoding="UTF-8"?>
<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.3">
  <manifest:file-entry manifest:full-path="/" manifest:version="1.3" manifest:media-type="application/vnd.oasis.opendocument.text"/>
  <manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/>
</manifest:manifest>"""

NUMBERING_T09 = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:abstractNum w:abstractNumId="0">
    <w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="decimal"/><w:lvlText w:val="%1."/></w:lvl>
  </w:abstractNum>
  <w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>
</w:numbering>"""

NUMBERING_T12 = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:abstractNum w:abstractNumId="0">
    <w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="decimal"/><w:lvlText w:val="%1."/></w:lvl>
    <w:lvl w:ilvl="1"><w:start w:val="1"/><w:numFmt w:val="lowerLetter"/><w:lvlText w:val="%2)"/></w:lvl>
  </w:abstractNum>
  <w:num w:numId="1">
    <w:abstractNumId w:val="0"/>
    <w:lvlOverride w:ilvl="0"><w:startOverride w:val="5"/></w:lvlOverride>
  </w:num>
</w:numbering>"""


def zip_put(zf: zipfile.ZipFile, name: str, data: str | bytes, compress_type: int = zipfile.ZIP_DEFLATED) -> None:
    zi = zipfile.ZipInfo(name, date_time=FIXED_DT)
    zi.compress_type = compress_type
    zi.external_attr = 0o644 << 16
    zf.writestr(zi, data.encode("utf-8") if isinstance(data, str) else data)


def write_basic(name: str, document_xml: str) -> None:
    path = os.path.join(DOCX, name)
    with zipfile.ZipFile(path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zip_put(zf, "[Content_Types].xml", CT_BASIC)
        zip_put(zf, "_rels/.rels", ROOT_RELS)
        zip_put(zf, "word/document.xml", document_xml)


def write_with_numbering(name: str, document_xml: str, numbering_xml: str) -> None:
    path = os.path.join(DOCX, name)
    with zipfile.ZipFile(path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zip_put(zf, "[Content_Types].xml", CT_NUMBERING)
        zip_put(zf, "_rels/.rels", ROOT_RELS)
        zip_put(zf, "word/_rels/document.xml.rels", DOC_RELS_NUM)
        zip_put(zf, "word/document.xml", document_xml)
        zip_put(zf, "word/numbering.xml", numbering_xml)


def write_odt(name: str, content_xml: str) -> None:
    path = os.path.join(ODT, name)
    mimetype = b"application/vnd.oasis.opendocument.text"
    with zipfile.ZipFile(path, "w") as zf:
        zip_put(zf, "mimetype", mimetype, compress_type=zipfile.ZIP_STORED)
        zip_put(zf, "content.xml", content_xml)
        zip_put(zf, "META-INF/manifest.xml", ODT_MANIFEST)


def main() -> None:
    # t07: vertical merge + covered-table-cell
    t07_docx = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body><w:tbl>
    <w:tblGrid><w:gridCol w:w="2880"/><w:gridCol w:w="2880"/></w:tblGrid>
    <w:tr>
      <w:tc><w:tcPr><w:vMerge w:val="restart"/></w:tcPr><w:p><w:r><w:t>merged</w:t></w:r></w:p></w:tc>
      <w:tc><w:p><w:r><w:t>top-right</w:t></w:r></w:p></w:tc>
    </w:tr>
    <w:tr>
      <w:tc><w:tcPr><w:vMerge w:val="continue"/></w:tcPr><w:p/></w:tc>
      <w:tc><w:p><w:r><w:t>bottom-right</w:t></w:r></w:p></w:tc>
    </w:tr>
  </w:tbl><w:sectPr/></w:body>
</w:document>"""
    t07_odt = """<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"
  office:version="1.3">
  <office:body><office:text>
    <table:table>
      <table:table-column table:number-columns-repeated="2"/>
      <table:table-row>
        <table:table-cell table:number-rows-spanned="2"><text:p>merged</text:p></table:table-cell>
        <table:table-cell><text:p>top-right</text:p></table:table-cell>
      </table:table-row>
      <table:table-row>
        <table:covered-table-cell/>
        <table:table-cell><text:p>bottom-right</text:p></table:table-cell>
      </table:table-row>
    </table:table>
  </office:text></office:body>
</office:document-content>"""
    write_basic("t07-merge-span.docx", t07_docx)
    write_odt("t07-merge-span.odt", t07_odt)

    # t08: simple field
    t08_docx = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body><w:p><w:fldSimple w:instr=" PAGE "><w:r><w:t>1</w:t></w:r></w:fldSimple></w:p><w:sectPr/></w:body>
</w:document>"""
    t08_odt = """<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  office:version="1.3">
  <office:body><office:text>
    <text:p><text:page-number text:select-page="current">1</text:page-number></text:p>
  </office:text></office:body>
</office:document-content>"""
    write_basic("t08-fldSimple.docx", t08_docx)
    write_odt("t08-fldSimple.odt", t08_odt)

    # t09: numbered list
    t09_docx = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p><w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr></w:pPr><w:r><w:t>First</w:t></w:r></w:p>
    <w:p><w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr></w:pPr><w:r><w:t>Second</w:t></w:r></w:p>
    <w:sectPr/>
  </w:body>
</w:document>"""
    t09_odt = """<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  office:version="1.3">
  <office:automatic-styles>
    <text:list-style style:name="L1">
      <text:list-level-style-number text:level="1" style:num-format="1" style:num-suffix="." text:start-value="1"/>
    </text:list-style>
  </office:automatic-styles>
  <office:body><office:text>
    <text:list text:style-name="L1">
      <text:list-item><text:p>First</text:p></text:list-item>
      <text:list-item><text:p>Second</text:p></text:list-item>
    </text:list>
  </office:text></office:body>
</office:document-content>"""
    write_with_numbering("t09-numbered-list.docx", t09_docx, NUMBERING_T09)
    write_odt("t09-numbered-list.odt", t09_odt)

    # t10: complex nested field + ODT cached text fields
    t10_docx = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p>
      <w:r><w:t xml:space="preserve">Result: </w:t></w:r>
      <w:r><w:fldChar w:fldCharType="begin"/></w:r>
      <w:r><w:instrText xml:space="preserve"> IF </w:instrText></w:r>
      <w:r><w:fldChar w:fldCharType="begin"/></w:r>
      <w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r>
      <w:r><w:fldChar w:fldCharType="separate"/></w:r>
      <w:r><w:t>1</w:t></w:r>
      <w:r><w:fldChar w:fldCharType="end"/></w:r>
      <w:r><w:instrText xml:space="preserve"> = 1 "First" "Other" </w:instrText></w:r>
      <w:r><w:fldChar w:fldCharType="separate"/></w:r>
      <w:r><w:t>First</w:t></w:r>
      <w:r><w:fldChar w:fldCharType="end"/></w:r>
    </w:p>
    <w:sectPr/>
  </w:body>
</w:document>"""
    t10_odt = """<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  office:version="1.3">
  <office:body><office:text>
    <text:user-field-decls>
      <text:user-field-decl office:value-type="string" office:string-value="First" text:name="Label"/>
    </text:user-field-decls>
    <text:p>Result: <text:user-field-get text:name="Label">First</text:user-field-get> (<text:page-number text:select-page="current">1</text:page-number>)</text:p>
  </office:text></office:body>
</office:document-content>"""
    write_basic("t10-complex-nested-field.docx", t10_docx)
    write_odt("t10-complex-nested-field.odt", t10_odt)

    # t11: vMerge omitted w:val + gridSpan="2" (3rd unmerged row keeps 3-column grid intact)
    t11_docx = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body><w:tbl>
    <w:tblGrid><w:gridCol w:w="2000"/><w:gridCol w:w="2000"/><w:gridCol w:w="2000"/></w:tblGrid>
    <w:tr>
      <w:tc><w:tcPr><w:gridSpan w:val="2"/><w:vMerge w:val="restart"/></w:tcPr><w:p><w:r><w:t>top-span</w:t></w:r></w:p></w:tc>
      <w:tc><w:p><w:r><w:t>r0c2</w:t></w:r></w:p></w:tc>
    </w:tr>
    <w:tr>
      <w:tc><w:tcPr><w:gridSpan w:val="2"/><w:vMerge/></w:tcPr><w:p/></w:tc>
      <w:tc><w:p><w:r><w:t>r1c2</w:t></w:r></w:p></w:tc>
    </w:tr>
    <w:tr>
      <w:tc><w:p><w:r><w:t>r2c0</w:t></w:r></w:p></w:tc>
      <w:tc><w:p><w:r><w:t>r2c1</w:t></w:r></w:p></w:tc>
      <w:tc><w:p><w:r><w:t>r2c2</w:t></w:r></w:p></w:tc>
    </w:tr>
  </w:tbl><w:sectPr/></w:body>
</w:document>"""
    t11_odt = """<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"
  office:version="1.3">
  <office:body><office:text>
    <table:table>
      <table:table-column table:number-columns-repeated="3"/>
      <table:table-row>
        <table:table-cell table:number-columns-spanned="2" table:number-rows-spanned="2"><text:p>top-span</text:p></table:table-cell>
        <table:covered-table-cell/>
        <table:table-cell><text:p>r0c2</text:p></table:table-cell>
      </table:table-row>
      <table:table-row>
        <table:covered-table-cell/>
        <table:covered-table-cell/>
        <table:table-cell><text:p>r1c2</text:p></table:table-cell>
      </table:table-row>
      <table:table-row>
        <table:table-cell><text:p>r2c0</text:p></table:table-cell>
        <table:table-cell><text:p>r2c1</text:p></table:table-cell>
        <table:table-cell><text:p>r2c2</text:p></table:table-cell>
      </table:table-row>
    </table:table>
  </office:text></office:body>
</office:document-content>"""
    write_basic("t11-vmerge-omitted-val.docx", t11_docx)
    write_odt("t11-vmerge-omitted-val.odt", t11_odt)

    # t12: numbering override + 2-level numbering
    t12_docx = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p><w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr></w:pPr><w:r><w:t>Item five</w:t></w:r></w:p>
    <w:p><w:pPr><w:numPr><w:ilvl w:val="1"/><w:numId w:val="1"/></w:numPr></w:pPr><w:r><w:t>Sub a</w:t></w:r></w:p>
    <w:p><w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr></w:pPr><w:r><w:t>Item six</w:t></w:r></w:p>
    <w:sectPr/>
  </w:body>
</w:document>"""
    t12_odt = """<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  office:version="1.3">
  <office:automatic-styles>
    <text:list-style style:name="L1">
      <text:list-level-style-number text:level="1" style:num-format="1" style:num-suffix="." text:start-value="5"/>
      <text:list-level-style-number text:level="2" style:num-format="a" style:num-suffix=")" text:start-value="1"/>
    </text:list-style>
  </office:automatic-styles>
  <office:body><office:text>
    <text:list text:style-name="L1">
      <text:list-item>
        <text:p>Item five</text:p>
        <text:list>
          <text:list-item><text:p>Sub a</text:p></text:list-item>
        </text:list>
      </text:list-item>
      <text:list-item><text:p>Item six</text:p></text:list-item>
    </text:list>
  </office:text></office:body>
</office:document-content>"""
    write_with_numbering("t12-numbering-override.docx", t12_docx, NUMBERING_T12)
    write_odt("t12-numbering-override.odt", t12_odt)

    print("wrote t07..t12 paired DOCX + ODT fixtures")


if __name__ == "__main__":
    main()
