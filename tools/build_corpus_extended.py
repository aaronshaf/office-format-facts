#!/usr/bin/env python3
"""Additional corpus fixtures: paired DOCX + ODT t07..t26 (deterministic ZIP)."""
from __future__ import annotations

import base64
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

ODT_MANIFEST_STYLES = """<?xml version="1.0" encoding="UTF-8"?>
<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.3">
  <manifest:file-entry manifest:full-path="/" manifest:version="1.3" manifest:media-type="application/vnd.oasis.opendocument.text"/>
  <manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/>
  <manifest:file-entry manifest:full-path="styles.xml" manifest:media-type="text/xml"/>
</manifest:manifest>"""

CT_HEADERS = """<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>
  <Override PartName="/word/header2.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>
</Types>"""

DOC_RELS_HEADERS = """<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header2.xml"/>
</Relationships>"""

PNG_1X1 = base64.b64decode(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
)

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


def write_with_headers(name: str, document_xml: str, header1_xml: str, header2_xml: str) -> None:
    path = os.path.join(DOCX, name)
    with zipfile.ZipFile(path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zip_put(zf, "[Content_Types].xml", CT_HEADERS)
        zip_put(zf, "_rels/.rels", ROOT_RELS)
        zip_put(zf, "word/_rels/document.xml.rels", DOC_RELS_HEADERS)
        zip_put(zf, "word/document.xml", document_xml)
        zip_put(zf, "word/header1.xml", header1_xml)
        zip_put(zf, "word/header2.xml", header2_xml)


def write_docx_extra(
    name: str,
    content_types: str,
    document_xml: str,
    doc_rels: str | None = None,
    extra_parts: dict[str, str | bytes] | None = None,
) -> None:
    path = os.path.join(DOCX, name)
    with zipfile.ZipFile(path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zip_put(zf, "[Content_Types].xml", content_types)
        zip_put(zf, "_rels/.rels", ROOT_RELS)
        if doc_rels is not None:
            zip_put(zf, "word/_rels/document.xml.rels", doc_rels)
        zip_put(zf, "word/document.xml", document_xml)
        if extra_parts:
            for part_name, payload in sorted(extra_parts.items()):
                zip_put(zf, part_name, payload)


def write_odt(
    name: str,
    content_xml: str,
    styles_xml: str | None = None,
    extra_parts: dict[str, tuple[str | bytes, str]] | None = None,
) -> None:
    path = os.path.join(ODT, name)
    mimetype = b"application/vnd.oasis.opendocument.text"
    manifest_entries = [
        '  <manifest:file-entry manifest:full-path="/" manifest:version="1.3" manifest:media-type="application/vnd.oasis.opendocument.text"/>',
        '  <manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/>',
    ]
    if styles_xml is not None:
        manifest_entries.append('  <manifest:file-entry manifest:full-path="styles.xml" manifest:media-type="text/xml"/>')
    if extra_parts:
        for p, (_, mime) in sorted(extra_parts.items()):
            manifest_entries.append(f'  <manifest:file-entry manifest:full-path="{p}" manifest:media-type="{mime}"/>')
    manifest = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.3">\n'
        + "\n".join(manifest_entries)
        + "\n</manifest:manifest>"
    )
    with zipfile.ZipFile(path, "w") as zf:
        zip_put(zf, "mimetype", mimetype, compress_type=zipfile.ZIP_STORED)
        zip_put(zf, "content.xml", content_xml)
        if styles_xml is not None:
            zip_put(zf, "styles.xml", styles_xml)
        if extra_parts:
            for p, (payload, _) in sorted(extra_parts.items()):
                zip_put(zf, p, payload)
        zip_put(zf, "META-INF/manifest.xml", manifest)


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

    # t13: landscape page geometry + margins
    t13_docx = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p><w:r><w:t>Landscape page</w:t></w:r></w:p>
    <w:sectPr>
      <w:pgSz w:w="15840" w:h="12240" w:orient="landscape"/>
      <w:pgMar w:top="1440" w:right="1080" w:bottom="1440" w:left="1080" w:header="720" w:footer="720"/>
    </w:sectPr>
  </w:body>
</w:document>"""
    t13_odt_styles = """<?xml version="1.0" encoding="UTF-8"?>
<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
  office:version="1.3">
  <office:automatic-styles>
    <style:page-layout style:name="pm1">
      <style:page-layout-properties fo:page-width="11in" fo:page-height="8.5in" style:print-orientation="landscape" fo:margin-top="1in" fo:margin-bottom="1in" fo:margin-left="0.75in" fo:margin-right="0.75in"/>
    </style:page-layout>
  </office:automatic-styles>
  <office:master-styles>
    <style:master-page style:name="Standard" style:page-layout-name="pm1"/>
  </office:master-styles>
</office:document-styles>"""
    t13_odt = """<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  office:version="1.3">
  <office:body><office:text>
    <text:p>Landscape page</text:p>
  </office:text></office:body>
</office:document-content>"""
    write_basic("t13-page-layout-landscape.docx", t13_docx)
    write_odt("t13-page-layout-landscape.odt", t13_odt, styles_xml=t13_odt_styles)

    # t14: headers/footers with titlePg / header-first
    t14_hdr1 = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p><w:r><w:t>First Page Header</w:t></w:r></w:p></w:hdr>"""
    t14_hdr2 = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p><w:r><w:t>Default Header</w:t></w:r></w:p></w:hdr>"""
    t14_docx = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
  xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    <w:p><w:r><w:t>Page one body</w:t></w:r></w:p>
    <w:p><w:pPr><w:pageBreakBefore/></w:pPr><w:r><w:t>Page two body</w:t></w:r></w:p>
    <w:sectPr>
      <w:headerReference w:type="first" r:id="rId1"/>
      <w:headerReference w:type="default" r:id="rId2"/>
      <w:titlePg/>
    </w:sectPr>
  </w:body>
</w:document>"""
    t14_odt_styles = """<?xml version="1.0" encoding="UTF-8"?>
<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
  office:version="1.3">
  <office:automatic-styles>
    <style:page-layout style:name="pm1">
      <style:page-layout-properties fo:page-width="8.5in" fo:page-height="11in" fo:margin-top="1in" fo:margin-bottom="1in" fo:margin-left="1in" fo:margin-right="1in"/>
    </style:page-layout>
  </office:automatic-styles>
  <office:master-styles>
    <style:master-page style:name="Standard" style:page-layout-name="pm1">
      <style:header><text:p>Default Header</text:p></style:header>
      <style:header-first><text:p>First Page Header</text:p></style:header-first>
    </style:master-page>
  </office:master-styles>
</office:document-styles>"""
    t14_odt = """<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
  office:version="1.3">
  <office:automatic-styles>
    <style:style style:name="PBreak" style:family="paragraph">
      <style:paragraph-properties fo:break-before="page"/>
    </style:style>
  </office:automatic-styles>
  <office:body><office:text>
    <text:p>Page one body</text:p>
    <text:p text:style-name="PBreak">Page two body</text:p>
  </office:text></office:body>
</office:document-content>"""
    write_with_headers("t14-headers-footers-titlepg.docx", t14_docx, t14_hdr1, t14_hdr2)
    write_odt("t14-headers-footers-titlepg.odt", t14_odt, styles_xml=t14_odt_styles)

    # t15: paragraph alignment, hanging indent, before/after & line-height spacing
    t15_docx = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p>
      <w:pPr>
        <w:jc w:val="both"/>
        <w:ind w:left="720" w:hanging="360"/>
        <w:spacing w:before="120" w:after="240" w:line="360" w:lineRule="auto"/>
      </w:pPr>
      <w:r><w:t>Hanging justify</w:t></w:r>
    </w:p>
    <w:sectPr/>
  </w:body>
</w:document>"""
    t15_odt = """<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
  office:version="1.3">
  <office:automatic-styles>
    <style:style style:name="P1" style:family="paragraph">
      <style:paragraph-properties fo:text-align="justify" fo:margin-left="0.5in" fo:text-indent="-0.25in" fo:margin-top="0.0835in" fo:margin-bottom="0.1665in" fo:line-height="150%"/>
    </style:style>
  </office:automatic-styles>
  <office:body><office:text>
    <text:p text:style-name="P1">Hanging justify</text:p>
  </office:text></office:body>
</office:document-content>"""
    write_basic("t15-paragraph-indents-spacing.docx", t15_docx)
    write_odt("t15-paragraph-indents-spacing.odt", t15_odt)

    # t16: keep-with-next, keep-together, and page-break-before
    t16_docx = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p><w:pPr><w:keepNext/><w:keepLines/></w:pPr><w:r><w:t>Keep heading</w:t></w:r></w:p>
    <w:p><w:pPr><w:pageBreakBefore/></w:pPr><w:r><w:t>Page break block</w:t></w:r></w:p>
    <w:sectPr/>
  </w:body>
</w:document>"""
    t16_odt = """<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
  office:version="1.3">
  <office:automatic-styles>
    <style:style style:name="P1" style:family="paragraph">
      <style:paragraph-properties fo:keep-with-next="always" fo:keep-together="always"/>
    </style:style>
    <style:style style:name="P2" style:family="paragraph">
      <style:paragraph-properties fo:break-before="page"/>
    </style:style>
  </office:automatic-styles>
  <office:body><office:text>
    <text:p text:style-name="P1">Keep heading</text:p>
    <text:p text:style-name="P2">Page break block</text:p>
  </office:text></office:body>
</office:document-content>"""
    write_basic("t16-page-break-keep.docx", t16_docx)
    write_odt("t16-page-break-keep.odt", t16_odt)

    # t17: external hyperlink + internal bookmark + anchor jump
    t17_rels = """<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="https://example.org/docs" TargetMode="External"/>
</Relationships>"""
    t17_docx = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
  xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    <w:p>
      <w:bookmarkStart w:id="0" w:name="TargetSection"/>
      <w:r><w:t xml:space="preserve">See </w:t></w:r>
      <w:hyperlink r:id="rId1"><w:r><w:t>Example</w:t></w:r></w:hyperlink>
      <w:r><w:t xml:space="preserve"> and </w:t></w:r>
      <w:hyperlink w:anchor="TargetSection"><w:r><w:t>Jump</w:t></w:r></w:hyperlink>
      <w:bookmarkEnd w:id="0"/>
    </w:p>
    <w:sectPr/>
  </w:body>
</w:document>"""
    t17_odt = """<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:xlink="http://www.w3.org/1999/xlink"
  office:version="1.3">
  <office:body><office:text>
    <text:p><text:bookmark-start text:name="TargetSection"/>See <text:a xlink:type="simple" xlink:href="https://example.org/docs">Example</text:a> and <text:a xlink:type="simple" xlink:href="#TargetSection">Jump</text:a><text:bookmark-end text:name="TargetSection"/></text:p>
  </office:text></office:body>
</office:document-content>"""
    write_docx_extra("t17-hyperlinks-bookmarks.docx", CT_BASIC, t17_docx, doc_rels=t17_rels)
    write_odt("t17-hyperlinks-bookmarks.odt", t17_odt)

    # t18: footnotes part with special separator entries vs inline ODF text:note
    t18_ct = """<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/footnotes.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footnotes+xml"/>
</Types>"""
    t18_rels = """<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footnotes" Target="footnotes.xml"/>
</Relationships>"""
    t18_fn = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:footnotes xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:footnote w:type="separator" w:id="-1"><w:p><w:r><w:separator/></w:r></w:p></w:footnote>
  <w:footnote w:type="continuationSeparator" w:id="0"><w:p><w:r><w:continuationSeparator/></w:r></w:p></w:footnote>
  <w:footnote w:id="1"><w:p><w:r><w:t>Footnote body text</w:t></w:r></w:p></w:footnote>
</w:footnotes>"""
    t18_docx = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p>
      <w:r><w:t>Body with note</w:t></w:r>
      <w:r><w:footnoteReference w:id="1"/></w:r>
    </w:p>
    <w:sectPr/>
  </w:body>
</w:document>"""
    t18_odt = """<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  office:version="1.3">
  <office:body><office:text>
    <text:p>Body with note<text:note text:id="ftn1" text:note-class="footnote"><text:note-citation>1</text:note-citation><text:note-body><text:p>Footnote body text</text:p></text:note-body></text:note></text:p>
  </office:text></office:body>
</office:document-content>"""
    write_docx_extra("t18-footnotes-endnotes.docx", t18_ct, t18_docx, doc_rels=t18_rels, extra_parts={"word/footnotes.xml": t18_fn})
    write_odt("t18-footnotes-endnotes.odt", t18_odt)

    # t19: inline 1x1 PNG drawing (EMU 914400 x 457200 = 1in x 0.5in)
    t19_ct = """<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Default Extension="png" ContentType="image/png"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>"""
    t19_rels = """<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/image1.png"/>
</Relationships>"""
    t19_docx = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
  xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
  xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
  xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
  xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">
  <w:body>
    <w:p>
      <w:r><w:t xml:space="preserve">Inline image:</w:t></w:r>
      <w:r>
        <w:drawing>
          <wp:inline distT="0" distB="0" distL="0" distR="0">
            <wp:extent cx="914400" cy="457200"/>
            <wp:docPr id="1" name="Picture 1" descr="Sample dot"/>
            <a:graphic>
              <a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">
                <pic:pic>
                  <pic:nvPicPr><pic:cNvPr id="1" name="image1.png"/><pic:cNvPicPr/></pic:nvPicPr>
                  <pic:blipFill><a:blip r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>
                  <pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="914400" cy="457200"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>
                </pic:pic>
              </a:graphicData>
            </a:graphic>
          </wp:inline>
        </w:drawing>
      </w:r>
    </w:p>
    <w:sectPr/>
  </w:body>
</w:document>"""
    t19_odt = """<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0"
  xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0"
  xmlns:xlink="http://www.w3.org/1999/xlink"
  office:version="1.3">
  <office:body><office:text>
    <text:p>Inline image:<draw:frame draw:name="Picture 1" text:anchor-type="as-char" svg:width="1in" svg:height="0.5in" draw:z-index="0"><draw:image xlink:href="Pictures/image1.png" xlink:type="simple" xlink:show="embed" xlink:actuate="onLoad"/><svg:desc>Sample dot</svg:desc></draw:frame></text:p>
  </office:text></office:body>
</office:document-content>"""
    write_docx_extra("t19-inline-image-drawing.docx", t19_ct, t19_docx, doc_rels=t19_rels, extra_parts={"word/media/image1.png": PNG_1X1})
    write_odt("t19-inline-image-drawing.odt", t19_odt, extra_parts={"Pictures/image1.png": (PNG_1X1, "image/png")})

    # t20: run decorations (underline, strike, superscript, RGB color, yellow highlight) + bottom border
    t20_docx = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p>
      <w:r><w:rPr><w:u w:val="single"/></w:rPr><w:t xml:space="preserve">underlined </w:t></w:r>
      <w:r><w:rPr><w:strike/></w:rPr><w:t xml:space="preserve">struck </w:t></w:r>
      <w:r><w:rPr><w:vertAlign w:val="superscript"/></w:rPr><w:t xml:space="preserve">sup </w:t></w:r>
      <w:r><w:rPr><w:color w:val="CC0000"/></w:rPr><w:t xml:space="preserve">redtext </w:t></w:r>
      <w:r><w:rPr><w:highlight w:val="yellow"/></w:rPr><w:t>hi</w:t></w:r>
    </w:p>
    <w:p>
      <w:pPr><w:pBdr><w:bottom w:val="single" w:sz="12" w:space="4" w:color="0000FF"/></w:pBdr></w:pPr>
      <w:r><w:t>Bordered line</w:t></w:r>
    </w:p>
    <w:sectPr/>
  </w:body>
</w:document>"""
    t20_odt = """<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
  office:version="1.3">
  <office:automatic-styles>
    <style:style style:name="TU" style:family="text">
      <style:text-properties style:text-underline-style="solid" style:text-underline-type="single" style:text-underline-width="auto" style:text-underline-color="font-color"/>
    </style:style>
    <style:style style:name="TS" style:family="text">
      <style:text-properties style:text-line-through-style="solid" style:text-line-through-type="single"/>
    </style:style>
    <style:style style:name="TV" style:family="text">
      <style:text-properties style:text-position="super 58%"/>
    </style:style>
    <style:style style:name="TC" style:family="text">
      <style:text-properties fo:color="#cc0000"/>
    </style:style>
    <style:style style:name="TH" style:family="text">
      <style:text-properties fo:background-color="#ffff00"/>
    </style:style>
    <style:style style:name="PB" style:family="paragraph">
      <style:paragraph-properties fo:border-bottom="1.5pt solid #0000ff" fo:padding-bottom="4pt"/>
    </style:style>
  </office:automatic-styles>
  <office:body><office:text>
    <text:p><text:span text:style-name="TU">underlined</text:span> <text:span text:style-name="TS">struck</text:span> <text:span text:style-name="TV">sup</text:span> <text:span text:style-name="TC">redtext</text:span> <text:span text:style-name="TH">hi</text:span></text:p>
    <text:p text:style-name="PB">Bordered line</text:p>
  </office:text></office:body>
</office:document-content>"""
    write_basic("t20-decorations-borders.docx", t20_docx)
    write_odt("t20-decorations-borders.odt", t20_odt)

    # t21: tracked insertion/deletion + comment/annotation
    t21_ct = """<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/comments.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.comments+xml"/>
</Types>"""
    t21_rels = """<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/comments" Target="comments.xml"/>
</Relationships>"""
    t21_comments = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:comments xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:comment w:id="0" w:author="Reviewer" w:date="2026-01-01T00:00:00Z">
    <w:p><w:r><w:t>Check wording</w:t></w:r></w:p>
  </w:comment>
</w:comments>"""
    t21_docx = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p>
      <w:commentRangeStart w:id="0"/>
      <w:r><w:t xml:space="preserve">Keep </w:t></w:r>
      <w:del w:id="1" w:author="Reviewer" w:date="2026-01-01T00:00:00Z"><w:r><w:delText xml:space="preserve">old </w:delText></w:r></w:del>
      <w:ins w:id="2" w:author="Reviewer" w:date="2026-01-01T00:00:00Z"><w:r><w:t>new</w:t></w:r></w:ins>
      <w:commentRangeEnd w:id="0"/>
      <w:r><w:commentReference w:id="0"/></w:r>
    </w:p>
    <w:sectPr/>
  </w:body>
</w:document>"""
    t21_odt = """<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:dc="http://purl.org/dc/elements/1.1/"
  office:version="1.3">
  <office:body><office:text>
    <text:tracked-changes>
      <text:changed-region xml:id="ct1" text:id="ct1">
        <text:deletion>
          <office:change-info><dc:creator>Reviewer</dc:creator><dc:date>2026-01-01T00:00:00</dc:date></office:change-info>
          <text:p>old </text:p>
        </text:deletion>
      </text:changed-region>
      <text:changed-region xml:id="ct2" text:id="ct2">
        <text:insertion>
          <office:change-info><dc:creator>Reviewer</dc:creator><dc:date>2026-01-01T00:00:00</dc:date></office:change-info>
        </text:insertion>
      </text:changed-region>
    </text:tracked-changes>
    <text:p>Keep <text:change text:change-id="ct1"/><text:change-start text:change-id="ct2"/>new<text:change-end text:change-id="ct2"/><office:annotation><dc:creator>Reviewer</dc:creator><dc:date>2026-01-01T00:00:00</dc:date><text:p>Check wording</text:p></office:annotation></text:p>
  </office:text></office:body>
</office:document-content>"""
    write_docx_extra("t21-revisions-comments.docx", t21_ct, t21_docx, doc_rels=t21_rels, extra_parts={"word/comments.xml": t21_comments})
    write_odt("t21-revisions-comments.odt", t21_odt)

    # t22: custom tabs, repeated spaces, line break, and page break
    t22_docx = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p>
      <w:pPr>
        <w:tabs>
          <w:tab w:val="right" w:pos="2880"/>
          <w:tab w:val="center" w:pos="5760"/>
        </w:tabs>
      </w:pPr>
      <w:r>
        <w:t xml:space="preserve">Col1</w:t>
        <w:tab/>
        <w:t xml:space="preserve">A   B</w:t>
        <w:br/>
        <w:t>Line2</w:t>
      </w:r>
    </w:p>
    <w:p>
      <w:r><w:br w:type="page"/><w:t>Page2</w:t></w:r>
    </w:p>
    <w:sectPr/>
  </w:body>
</w:document>"""
    t22_odt = """<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
  office:version="1.3">
  <office:automatic-styles>
    <style:style style:name="P1" style:family="paragraph">
      <style:paragraph-properties>
        <style:tab-stops>
          <style:tab-stop style:position="2in" style:type="right"/>
          <style:tab-stop style:position="4in" style:type="center"/>
        </style:tab-stops>
      </style:paragraph-properties>
    </style:style>
    <style:style style:name="P2" style:family="paragraph">
      <style:paragraph-properties fo:break-before="page"/>
    </style:style>
  </office:automatic-styles>
  <office:body><office:text>
    <text:p text:style-name="P1">Col1<text:tab/>A <text:s text:c="2"/>B<text:line-break/>Line2</text:p>
    <text:p text:style-name="P2">Page2</text:p>
  </office:text></office:body>
</office:document-content>"""
    write_basic("t22-tabs-breaks-spaces.docx", t22_docx)
    write_odt("t22-tabs-breaks-spaces.odt", t22_odt)

    # t23: Latin, East Asian, and Complex Script font slots
    t23_ct = """<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-officedocument.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/fontTable.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.fontTable+xml"/>
</Types>"""
    t23_rels = """<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/fontTable" Target="fontTable.xml"/>
</Relationships>"""
    t23_fonts = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:fonts xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:font w:name="Liberation Serif"><w:charset w:val="00"/><w:family w:val="roman"/></w:font>
  <w:font w:name="Noto Sans CJK SC"><w:charset w:val="86"/><w:family w:val="swiss"/></w:font>
  <w:font w:name="Noto Sans Arabic"><w:charset w:val="B2"/><w:family w:val="swiss"/></w:font>
</w:fonts>"""
    t23_docx = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p>
      <w:r>
        <w:rPr><w:rFonts w:ascii="Liberation Serif" w:hAnsi="Liberation Serif"/></w:rPr>
        <w:t xml:space="preserve">Latin </w:t>
      </w:r>
      <w:r>
        <w:rPr><w:rFonts w:eastAsia="Noto Sans CJK SC"/></w:rPr>
        <w:t xml:space="preserve">中文 </w:t>
      </w:r>
      <w:r>
        <w:rPr><w:rFonts w:cs="Noto Sans Arabic"/><w:cs/></w:rPr>
        <w:t>مرحبا</w:t>
      </w:r>
    </w:p>
    <w:sectPr/>
  </w:body>
</w:document>"""
    t23_odt = """<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0"
  office:version="1.3">
  <office:font-face-decls>
    <style:font-face style:name="Liberation Serif" svg:font-family="&apos;Liberation Serif&apos;"/>
    <style:font-face style:name="Noto Sans CJK SC" svg:font-family="&apos;Noto Sans CJK SC&apos;"/>
    <style:font-face style:name="Noto Sans Arabic" svg:font-family="&apos;Noto Sans Arabic&apos;"/>
  </office:font-face-decls>
  <office:automatic-styles>
    <style:style style:name="TF1" style:family="text"><style:text-properties style:font-name="Liberation Serif"/></style:style>
    <style:style style:name="TF2" style:family="text"><style:text-properties style:font-name-asian="Noto Sans CJK SC"/></style:style>
    <style:style style:name="TF3" style:family="text"><style:text-properties style:font-name-complex="Noto Sans Arabic"/></style:style>
  </office:automatic-styles>
  <office:body><office:text>
    <text:p><text:span text:style-name="TF1">Latin </text:span><text:span text:style-name="TF2">中文 </text:span><text:span text:style-name="TF3">مرحبا</text:span></text:p>
  </office:text></office:body>
</office:document-content>"""
    write_docx_extra("t23-fonts-scripts.docx", t23_ct, t23_docx, doc_rels=t23_rels, extra_parts={"word/fontTable.xml": t23_fonts})
    write_odt("t23-fonts-scripts.odt", t23_odt)

    # t24: multi-column section, BiDi RTL paragraph, outline heading, and SDT/section wrapper
    t24_docx = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p>
      <w:pPr><w:outlineLvl w:val="0"/></w:pPr>
      <w:r><w:t>Section Heading</w:t></w:r>
    </w:p>
    <w:p>
      <w:pPr><w:bidi/></w:pPr>
      <w:r><w:rPr><w:rtl/></w:rPr><w:t>RTL text</w:t></w:r>
    </w:p>
    <w:sdt>
      <w:sdtPr><w:alias w:val="Summary"/></w:sdtPr>
      <w:sdtContent>
        <w:p><w:r><w:t>Inside SDT</w:t></w:r></w:p>
      </w:sdtContent>
    </w:sdt>
    <w:sectPr>
      <w:cols w:num="2" w:space="720"/>
    </w:sectPr>
  </w:body>
</w:document>"""
    t24_styles_odt = """<?xml version="1.0" encoding="UTF-8"?>
<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
  office:version="1.3">
  <office:automatic-styles>
    <style:page-layout style:name="pm1">
      <style:page-layout-properties fo:page-width="8.5in" fo:page-height="11in" fo:margin-top="1in" fo:margin-bottom="1in" fo:margin-left="1in" fo:margin-right="1in">
        <style:columns fo:column-count="2" fo:column-gap="0.5in"/>
      </style:page-layout-properties>
    </style:page-layout>
  </office:automatic-styles>
  <office:master-styles>
    <style:master-page style:name="Standard" style:page-layout-name="pm1"/>
  </office:master-styles>
</office:document-styles>"""
    t24_odt = """<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  office:version="1.3">
  <office:automatic-styles>
    <style:style style:name="PRTL" style:family="paragraph">
      <style:paragraph-properties style:writing-mode="rl-tb"/>
    </style:style>
  </office:automatic-styles>
  <office:body><office:text>
    <text:h text:outline-level="1">Section Heading</text:h>
    <text:p text:style-name="PRTL">RTL text</text:p>
    <text:section text:name="Summary">
      <text:p>Inside SDT</text:p>
    </text:section>
  </office:text></office:body>
</office:document-content>"""
    write_basic("t24-columns-bidi-sdt.docx", t24_docx)
    write_odt("t24-columns-bidi-sdt.odt", t24_odt, styles_xml=t24_styles_odt)

    # t25: repeating header row, cantSplit, row height rules, padding, and nested table
    t25_docx = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:tbl>
      <w:tblPr>
        <w:tblW w:w="7200" w:type="dxa"/>
        <w:tblBorders>
          <w:top w:val="single" w:sz="6" w:space="0" w:color="000000"/>
          <w:bottom w:val="single" w:sz="6" w:space="0" w:color="000000"/>
          <w:insideH w:val="single" w:sz="4" w:space="0" w:color="000000"/>
          <w:insideV w:val="single" w:sz="4" w:space="0" w:color="000000"/>
        </w:tblBorders>
        <w:tblCellMar>
          <w:left w:w="108" w:type="dxa"/>
          <w:right w:w="108" w:type="dxa"/>
        </w:tblCellMar>
      </w:tblPr>
      <w:tblGrid><w:gridCol w:w="3600"/><w:gridCol w:w="3600"/></w:tblGrid>
      <w:tr>
        <w:trPr><w:tblHeader/><w:cantSplit/><w:trHeight w:val="720" w:hRule="exact"/></w:trPr>
        <w:tc><w:p><w:r><w:t>HdrA</w:t></w:r></w:p></w:tc>
        <w:tc><w:p><w:r><w:t>HdrB</w:t></w:r></w:p></w:tc>
      </w:tr>
      <w:tr>
        <w:trPr><w:cantSplit/><w:trHeight w:val="1080" w:hRule="atLeast"/></w:trPr>
        <w:tc><w:p><w:r><w:t>BodyA</w:t></w:r></w:p></w:tc>
        <w:tc>
          <w:tbl>
            <w:tblPr><w:tblW w:w="2400" w:type="dxa"/></w:tblPr>
            <w:tblGrid><w:gridCol w:w="2400"/></w:tblGrid>
            <w:tr><w:tc><w:p><w:r><w:t>Nested1</w:t></w:r></w:p></w:tc></w:tr>
          </w:tbl>
          <w:p><w:r><w:t>AfterNested</w:t></w:r></w:p>
        </w:tc>
      </w:tr>
    </w:tbl>
    <w:sectPr/>
  </w:body>
</w:document>"""
    t25_odt = """<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
  office:version="1.3">
  <office:automatic-styles>
    <style:style style:name="TMain" style:family="table">
      <style:table-properties style:width="5in" table:align="left" table:border-model="collapsing"/>
    </style:style>
    <style:style style:name="TSub" style:family="table">
      <style:table-properties style:width="1.6667in" table:align="left"/>
    </style:style>
    <style:style style:name="RHdr" style:family="table-row">
      <style:table-row-properties style:row-height="0.5in" fo:keep-together="always"/>
    </style:style>
    <style:style style:name="RBod" style:family="table-row">
      <style:table-row-properties style:min-row-height="0.75in" fo:keep-together="always"/>
    </style:style>
    <style:style style:name="CBod" style:family="table-cell">
      <style:table-cell-properties fo:padding="0.075in" fo:border="0.5pt solid #000000"/>
    </style:style>
  </office:automatic-styles>
  <office:body><office:text>
    <table:table table:name="TMain" table:style-name="TMain">
      <table:table-column table:number-columns-repeated="2"/>
      <table:table-header-rows>
        <table:table-row table:style-name="RHdr">
          <table:table-cell table:style-name="CBod" office:value-type="string"><text:p>HdrA</text:p></table:table-cell>
          <table:table-cell table:style-name="CBod" office:value-type="string"><text:p>HdrB</text:p></table:table-cell>
        </table:table-row>
      </table:table-header-rows>
      <table:table-row table:style-name="RBod">
        <table:table-cell table:style-name="CBod" office:value-type="string"><text:p>BodyA</text:p></table:table-cell>
        <table:table-cell table:style-name="CBod">
          <table:table table:name="TSub" table:style-name="TSub">
            <table:table-column/>
            <table:table-row>
              <table:table-cell table:style-name="CBod" office:value-type="string"><text:p>Nested1</text:p></table:table-cell>
            </table:table-row>
          </table:table>
          <text:p>AfterNested</text:p>
        </table:table-cell>
      </table:table-row>
    </table:table>
  </office:text></office:body>
</office:document-content>"""
    write_basic("t25-advanced-tables.docx", t25_docx)
    write_odt("t25-advanced-tables.odt", t25_odt)

    # t26: docDefaults / style:default-style font size + core metadata title/creator
    t26_ct = """<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>
</Types>"""
    t26_root_rels = """<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
</Relationships>"""
    t26_doc_rels = """<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>
</Relationships>"""
    t26_core = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties"
  xmlns:dc="http://purl.org/dc/elements/1.1/">
  <dc:title>Viewer Metadata Spec</dc:title>
  <dc:creator>Author</dc:creator>
</cp:coreProperties>"""
    t26_styles = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault><w:rPr><w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr></w:rPrDefault>
    <w:pPrDefault/>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>
</w:styles>"""
    t26_settings = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:defaultTabStop w:val="720"/>
</w:settings>"""
    t26_docx = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p><w:r><w:t>Default sized line</w:t></w:r></w:p>
    <w:p><w:r><w:rPr><w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr><w:t>Override ten</w:t></w:r></w:p>
    <w:sectPr/>
  </w:body>
</w:document>"""
    t26_meta_odt = """<?xml version="1.0" encoding="UTF-8"?>
<office:document-meta xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:dc="http://purl.org/dc/elements/1.1/"
  office:version="1.3">
  <office:meta>
    <dc:title>Viewer Metadata Spec</dc:title>
    <dc:creator>Author</dc:creator>
  </office:meta>
</office:document-meta>"""
    t26_styles_odt = """<?xml version="1.0" encoding="UTF-8"?>
<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
  office:version="1.3">
  <office:styles>
    <style:default-style style:family="paragraph">
      <style:text-properties fo:font-size="14pt" style:font-size-complex="14pt"/>
    </style:default-style>
    <style:style style:name="Standard" style:family="paragraph"/>
  </office:styles>
</office:document-styles>"""
    t26_odt = """<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
  office:version="1.3">
  <office:automatic-styles>
    <style:style style:name="T10" style:family="text">
      <style:text-properties fo:font-size="10pt" style:font-size-complex="10pt"/>
    </style:style>
  </office:automatic-styles>
  <office:body><office:text>
    <text:p>Default sized line</text:p>
    <text:p><text:span text:style-name="T10">Override ten</text:span></text:p>
  </office:text></office:body>
</office:document-content>"""
    with zipfile.ZipFile(os.path.join(DOCX, "t26-doc-defaults-meta.docx"), "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zip_put(zf, "[Content_Types].xml", t26_ct)
        zip_put(zf, "_rels/.rels", t26_root_rels)
        zip_put(zf, "docProps/core.xml", t26_core)
        zip_put(zf, "word/_rels/document.xml.rels", t26_doc_rels)
        zip_put(zf, "word/document.xml", t26_docx)
        zip_put(zf, "word/settings.xml", t26_settings)
        zip_put(zf, "word/styles.xml", t26_styles)
    write_odt(
        "t26-doc-defaults-meta.odt",
        t26_odt,
        styles_xml=t26_styles_odt,
        extra_parts={"meta.xml": (t26_meta_odt, "text/xml")},
    )

    print("wrote t07..t26 paired DOCX + ODT fixtures")


if __name__ == "__main__":
    main()
