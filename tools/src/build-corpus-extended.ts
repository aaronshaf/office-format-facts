import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { writeDeterministicPkg, writeOdfPkg } from "./lib/pkg.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");
const DOCX = join(ROOT, "corpus", "docx");
const ODT = join(ROOT, "corpus", "odt");
const FIXED_DT: [number, number, number, number, number, number] = [1980, 1, 1, 0, 0, 0];

const CT_BASIC = `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`;

const CT_NUMBERING = `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/>
</Types>`;

const CT_HEADERS = `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>
  <Override PartName="/word/header2.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>
</Types>`;

const ROOT_RELS = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

const DOC_RELS_NUM = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/>
</Relationships>`;

const DOC_RELS_HEADERS = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header2.xml"/>
</Relationships>`;

const PNG_1X1 = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64"
);

const NUMBERING_T09 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:abstractNum w:abstractNumId="0">
    <w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="decimal"/><w:lvlText w:val="%1."/></w:lvl>
  </w:abstractNum>
  <w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>
</w:numbering>`;

const NUMBERING_T12 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:abstractNum w:abstractNumId="0">
    <w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="decimal"/><w:lvlText w:val="%1."/></w:lvl>
    <w:lvl w:ilvl="1"><w:start w:val="1"/><w:numFmt w:val="lowerLetter"/><w:lvlText w:val="%2)"/></w:lvl>
  </w:abstractNum>
  <w:num w:numId="1">
    <w:abstractNumId w:val="0"/>
    <w:lvlOverride w:ilvl="0"><w:startOverride w:val="5"/></w:lvlOverride>
  </w:num>
</w:numbering>`;

function writeBasic(name: string, documentXml: string): void {
  writeDeterministicPkg(
    join(DOCX, name),
    { "[Content_Types].xml": CT_BASIC, "_rels/.rels": ROOT_RELS, "word/document.xml": documentXml },
    FIXED_DT
  );
}

function writeWithNumbering(name: string, documentXml: string, numberingXml: string): void {
  writeDeterministicPkg(
    join(DOCX, name),
    {
      "[Content_Types].xml": CT_NUMBERING,
      "_rels/.rels": ROOT_RELS,
      "word/_rels/document.xml.rels": DOC_RELS_NUM,
      "word/document.xml": documentXml,
      "word/numbering.xml": numberingXml,
    },
    FIXED_DT
  );
}

function writeWithHeaders(name: string, documentXml: string, header1Xml: string, header2Xml: string): void {
  writeDeterministicPkg(
    join(DOCX, name),
    {
      "[Content_Types].xml": CT_HEADERS,
      "_rels/.rels": ROOT_RELS,
      "word/_rels/document.xml.rels": DOC_RELS_HEADERS,
      "word/document.xml": documentXml,
      "word/header1.xml": header1Xml,
      "word/header2.xml": header2Xml,
    },
    FIXED_DT
  );
}

function writeDocxExtra(
  name: string,
  contentTypes: string,
  documentXml: string,
  docRels?: string,
  extraParts?: Record<string, string | Uint8Array>,
  rootRels: string = ROOT_RELS
): void {
  const parts: Record<string, string | Uint8Array> = {
    "[Content_Types].xml": contentTypes,
    "_rels/.rels": rootRels,
    "word/document.xml": documentXml,
    ...(docRels ? { "word/_rels/document.xml.rels": docRels } : {}),
    ...(extraParts ?? {}),
  };
  writeDeterministicPkg(join(DOCX, name), parts, FIXED_DT);
}

function writeOdt(
  name: string,
  contentXml: string,
  stylesXml?: string,
  extraParts?: Record<string, { payload: string | Uint8Array; mime: string }>,
  extraManifest: Array<[string, string]> = []
): void {
  const parts: Record<string, { payload: string | Uint8Array; mime: string }> = {
    "content.xml": { payload: contentXml, mime: "text/xml" },
    ...(stylesXml ? { "styles.xml": { payload: stylesXml, mime: "text/xml" } } : {}),
    ...(extraParts ?? {}),
  };
  writeOdfPkg(ODT, name, "application/vnd.oasis.opendocument.text", parts, FIXED_DT, extraManifest);
}

export function buildExtendedCorpus(): void {
  // t07: vertical merge + covered-table-cell
  writeBasic(
    "t07-merge-span.docx",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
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
</w:document>`
  );
  writeOdt(
    "t07-merge-span.odt",
    `<?xml version="1.0" encoding="UTF-8"?>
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
</office:document-content>`
  );

  // t08: simple field
  writeBasic(
    "t08-fldSimple.docx",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body><w:p><w:fldSimple w:instr=" PAGE "><w:r><w:t>1</w:t></w:r></w:fldSimple></w:p><w:sectPr/></w:body>
</w:document>`
  );
  writeOdt(
    "t08-fldSimple.odt",
    `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  office:version="1.3">
  <office:body><office:text>
    <text:p><text:page-number text:select-page="current">1</text:page-number></text:p>
  </office:text></office:body>
</office:document-content>`
  );

  // t09: numbered list
  writeWithNumbering(
    "t09-numbered-list.docx",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p><w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr></w:pPr><w:r><w:t>First</w:t></w:r></w:p>
    <w:p><w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr></w:pPr><w:r><w:t>Second</w:t></w:r></w:p>
    <w:sectPr/>
  </w:body>
</w:document>`,
    NUMBERING_T09
  );
  writeOdt(
    "t09-numbered-list.odt",
    `<?xml version="1.0" encoding="UTF-8"?>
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
</office:document-content>`
  );

  // t10: complex nested field + ODT cached text fields
  writeBasic(
    "t10-complex-nested-field.docx",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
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
</w:document>`
  );
  writeOdt(
    "t10-complex-nested-field.odt",
    `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  office:version="1.3">
  <office:body><office:text>
    <text:user-field-decls>
      <text:user-field-decl office:value-type="string" office:string-value="First" text:name="Label"/>
    </text:user-field-decls>
    <text:p>Result: <text:user-field-get text:name="Label">First</text:user-field-get> (<text:page-number text:select-page="current">1</text:page-number>)</text:p>
  </office:text></office:body>
</office:document-content>`
  );

  // t11: vMerge omitted w:val + gridSpan="2"
  writeBasic(
    "t11-vmerge-omitted-val.docx",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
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
</w:document>`
  );
  writeOdt(
    "t11-vmerge-omitted-val.odt",
    `<?xml version="1.0" encoding="UTF-8"?>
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
</office:document-content>`
  );

  // t12: numbering override + 2-level numbering
  writeWithNumbering(
    "t12-numbering-override.docx",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p><w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr></w:pPr><w:r><w:t>Item five</w:t></w:r></w:p>
    <w:p><w:pPr><w:numPr><w:ilvl w:val="1"/><w:numId w:val="1"/></w:numPr></w:pPr><w:r><w:t>Sub a</w:t></w:r></w:p>
    <w:p><w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr></w:pPr><w:r><w:t>Item six</w:t></w:r></w:p>
    <w:sectPr/>
  </w:body>
</w:document>`,
    NUMBERING_T12
  );
  writeOdt(
    "t12-numbering-override.odt",
    `<?xml version="1.0" encoding="UTF-8"?>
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
</office:document-content>`
  );

  // t13: landscape page geometry + margins
  writeBasic(
    "t13-page-layout-landscape.docx",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p><w:r><w:t>Landscape page</w:t></w:r></w:p>
    <w:sectPr>
      <w:pgSz w:w="15840" w:h="12240" w:orient="landscape"/>
      <w:pgMar w:top="1440" w:right="1080" w:bottom="1440" w:left="1080" w:header="720" w:footer="720"/>
    </w:sectPr>
  </w:body>
</w:document>`
  );
  writeOdt(
    "t13-page-layout-landscape.odt",
    `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  office:version="1.3">
  <office:body><office:text><text:p>Landscape page</text:p></office:text></office:body>
</office:document-content>`,
    `<?xml version="1.0" encoding="UTF-8"?>
<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
  office:version="1.3">
  <office:automatic-styles>
    <style:page-layout style:name="pm1">
      <style:page-layout-properties fo:page-width="11in" fo:page-height="8.5in" style:print-orientation="landscape" fo:margin-top="1in" fo:margin-bottom="1in" fo:margin-left="0.75in" fo:margin-right="0.75in"/>
    </style:page-layout>
  </office:automatic-styles>
  <office:master-styles><style:master-page style:name="Standard" style:page-layout-name="pm1"/></office:master-styles>
</office:document-styles>`
  );

  // t14: headers/footers with titlePg / header-first
  writeWithHeaders(
    "t14-headers-footers-titlepg.docx",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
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
</w:document>`,
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p><w:r><w:t>First Page Header</w:t></w:r></w:p></w:hdr>',
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p><w:r><w:t>Default Header</w:t></w:r></w:p></w:hdr>'
  );
  writeOdt(
    "t14-headers-footers-titlepg.odt",
    `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
  office:version="1.3">
  <office:automatic-styles>
    <style:style style:name="PBreak" style:family="paragraph"><style:paragraph-properties fo:break-before="page"/></style:style>
  </office:automatic-styles>
  <office:body><office:text>
    <text:p>Page one body</text:p>
    <text:p text:style-name="PBreak">Page two body</text:p>
  </office:text></office:body>
</office:document-content>`,
    `<?xml version="1.0" encoding="UTF-8"?>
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
</office:document-styles>`
  );

  // t15: paragraph alignment, hanging indent, before/after & line-height spacing
  writeBasic(
    "t15-paragraph-indents-spacing.docx",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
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
</w:document>`
  );
  writeOdt(
    "t15-paragraph-indents-spacing.odt",
    `<?xml version="1.0" encoding="UTF-8"?>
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
  <office:body><office:text><text:p text:style-name="P1">Hanging justify</text:p></office:text></office:body>
</office:document-content>`
  );

  // t16: keep-with-next, keep-together, and page-break-before
  writeBasic(
    "t16-page-break-keep.docx",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p><w:pPr><w:keepNext/><w:keepLines/></w:pPr><w:r><w:t>Keep heading</w:t></w:r></w:p>
    <w:p><w:pPr><w:pageBreakBefore/></w:pPr><w:r><w:t>Page break block</w:t></w:r></w:p>
    <w:sectPr/>
  </w:body>
</w:document>`
  );
  writeOdt(
    "t16-page-break-keep.odt",
    `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
  office:version="1.3">
  <office:automatic-styles>
    <style:style style:name="P1" style:family="paragraph"><style:paragraph-properties fo:keep-with-next="always" fo:keep-together="always"/></style:style>
    <style:style style:name="P2" style:family="paragraph"><style:paragraph-properties fo:break-before="page"/></style:style>
  </office:automatic-styles>
  <office:body><office:text>
    <text:p text:style-name="P1">Keep heading</text:p>
    <text:p text:style-name="P2">Page break block</text:p>
  </office:text></office:body>
</office:document-content>`
  );

  // t17: external hyperlink + internal bookmark + anchor jump
  writeDocxExtra(
    "t17-hyperlinks-bookmarks.docx",
    CT_BASIC,
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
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
</w:document>`,
    `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="https://example.org/docs" TargetMode="External"/>
</Relationships>`
  );
  writeOdt(
    "t17-hyperlinks-bookmarks.odt",
    `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:xlink="http://www.w3.org/1999/xlink"
  office:version="1.3">
  <office:body><office:text>
    <text:p><text:bookmark-start text:name="TargetSection"/>See <text:a xlink:type="simple" xlink:href="https://example.org/docs">Example</text:a> and <text:a xlink:type="simple" xlink:href="#TargetSection">Jump</text:a><text:bookmark-end text:name="TargetSection"/></text:p>
  </office:text></office:body>
</office:document-content>`
  );

  // t18: footnotes part
  writeDocxExtra(
    "t18-footnotes-endnotes.docx",
    `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/footnotes.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footnotes+xml"/>
</Types>`,
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p><w:r><w:t>Body with note</w:t></w:r><w:r><w:footnoteReference w:id="1"/></w:r></w:p>
    <w:sectPr/>
  </w:body>
</w:document>`,
    `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footnotes" Target="footnotes.xml"/>
</Relationships>`,
    {
      "word/footnotes.xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:footnotes xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:footnote w:type="separator" w:id="-1"><w:p><w:r><w:separator/></w:r></w:p></w:footnote>
  <w:footnote w:type="continuationSeparator" w:id="0"><w:p><w:r><w:continuationSeparator/></w:r></w:p></w:footnote>
  <w:footnote w:id="1"><w:p><w:r><w:t>Footnote body text</w:t></w:r></w:p></w:footnote>
</w:footnotes>`,
    }
  );
  writeOdt(
    "t18-footnotes-endnotes.odt",
    `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  office:version="1.3">
  <office:body><office:text>
    <text:p>Body with note<text:note text:id="ftn1" text:note-class="footnote"><text:note-citation>1</text:note-citation><text:note-body><text:p>Footnote body text</text:p></text:note-body></text:note></text:p>
  </office:text></office:body>
</office:document-content>`
  );

  // t19: inline 1x1 PNG drawing
  writeDocxExtra(
    "t19-inline-image-drawing.docx",
    `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Default Extension="png" ContentType="image/png"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`,
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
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
</w:document>`,
    `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/image1.png"/>
</Relationships>`,
    { "word/media/image1.png": PNG_1X1 }
  );
  writeOdt(
    "t19-inline-image-drawing.odt",
    `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0"
  xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0"
  xmlns:xlink="http://www.w3.org/1999/xlink"
  office:version="1.3">
  <office:body><office:text>
    <text:p>Inline image:<draw:frame draw:name="Picture 1" text:anchor-type="as-char" svg:width="1in" svg:height="0.5in" draw:z-index="0"><draw:image xlink:href="Pictures/image1.png" xlink:type="simple" xlink:show="embed" xlink:actuate="onLoad"/><svg:desc>Sample dot</svg:desc></draw:frame></text:p>
  </office:text></office:body>
</office:document-content>`,
    undefined,
    { "Pictures/image1.png": { payload: PNG_1X1, mime: "image/png" } }
  );

  // t20: run decorations + border
  writeBasic(
    "t20-decorations-borders.docx",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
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
</w:document>`
  );
  writeOdt(
    "t20-decorations-borders.odt",
    `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
  office:version="1.3">
  <office:automatic-styles>
    <style:style style:name="TU" style:family="text"><style:text-properties style:text-underline-style="solid" style:text-underline-type="single" style:text-underline-width="auto" style:text-underline-color="font-color"/></style:style>
    <style:style style:name="TS" style:family="text"><style:text-properties style:text-line-through-style="solid" style:text-line-through-type="single"/></style:style>
    <style:style style:name="TV" style:family="text"><style:text-properties style:text-position="super 58%"/></style:style>
    <style:style style:name="TC" style:family="text"><style:text-properties fo:color="#cc0000"/></style:style>
    <style:style style:name="TH" style:family="text"><style:text-properties fo:background-color="#ffff00"/></style:style>
    <style:style style:name="PB" style:family="paragraph"><style:paragraph-properties fo:border-bottom="1.5pt solid #0000ff" fo:padding-bottom="4pt"/></style:style>
  </office:automatic-styles>
  <office:body><office:text>
    <text:p><text:span text:style-name="TU">underlined</text:span> <text:span text:style-name="TS">struck</text:span> <text:span text:style-name="TV">sup</text:span> <text:span text:style-name="TC">redtext</text:span> <text:span text:style-name="TH">hi</text:span></text:p>
    <text:p text:style-name="PB">Bordered line</text:p>
  </office:text></office:body>
</office:document-content>`
  );

  // t21: revisions + comments
  writeDocxExtra(
    "t21-revisions-comments.docx",
    `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/comments.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.comments+xml"/>
</Types>`,
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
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
</w:document>`,
    `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/comments" Target="comments.xml"/>
</Relationships>`,
    {
      "word/comments.xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:comments xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:comment w:id="0" w:author="Reviewer" w:date="2026-01-01T00:00:00Z">
    <w:p><w:r><w:t>Check wording</w:t></w:r></w:p>
  </w:comment>
</w:comments>`,
    }
  );
  writeOdt(
    "t21-revisions-comments.odt",
    `<?xml version="1.0" encoding="UTF-8"?>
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
</office:document-content>`
  );

  // t22: custom tabs, repeated spaces, line break, and page break
  writeBasic(
    "t22-tabs-breaks-spaces.docx",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p>
      <w:pPr><w:tabs><w:tab w:val="right" w:pos="2880"/><w:tab w:val="center" w:pos="5760"/></w:tabs></w:pPr>
      <w:r><w:t xml:space="preserve">Col1</w:t><w:tab/><w:t xml:space="preserve">A   B</w:t><w:br/><w:t>Line2</w:t></w:r>
    </w:p>
    <w:p><w:r><w:br w:type="page"/><w:t>Page2</w:t></w:r></w:p>
    <w:sectPr/>
  </w:body>
</w:document>`
  );
  writeOdt(
    "t22-tabs-breaks-spaces.odt",
    `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
  office:version="1.3">
  <office:automatic-styles>
    <style:style style:name="P1" style:family="paragraph">
      <style:paragraph-properties><style:tab-stops><style:tab-stop style:position="2in" style:type="right"/><style:tab-stop style:position="4in" style:type="center"/></style:tab-stops></style:paragraph-properties>
    </style:style>
    <style:style style:name="P2" style:family="paragraph"><style:paragraph-properties fo:break-before="page"/></style:style>
  </office:automatic-styles>
  <office:body><office:text>
    <text:p text:style-name="P1">Col1<text:tab/>A <text:s text:c="2"/>B<text:line-break/>Line2</text:p>
    <text:p text:style-name="P2">Page2</text:p>
  </office:text></office:body>
</office:document-content>`
  );

  // t23: font script routing
  writeDocxExtra(
    "t23-fonts-scripts.docx",
    `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/fontTable.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.fontTable+xml"/>
</Types>`,
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p>
      <w:r><w:rPr><w:rFonts w:ascii="Liberation Serif" w:hAnsi="Liberation Serif"/></w:rPr><w:t xml:space="preserve">Latin </w:t></w:r>
      <w:r><w:rPr><w:rFonts w:eastAsia="Noto Sans CJK SC"/></w:rPr><w:t xml:space="preserve">中文 </w:t></w:r>
      <w:r><w:rPr><w:rFonts w:cs="Noto Sans Arabic"/><w:cs/></w:rPr><w:t>مرحبا</w:t></w:r>
    </w:p>
    <w:sectPr/>
  </w:body>
</w:document>`,
    `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/fontTable" Target="fontTable.xml"/>
</Relationships>`,
    {
      "word/fontTable.xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:fonts xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:font w:name="Liberation Serif"><w:charset w:val="00"/><w:family w:val="roman"/></w:font>
  <w:font w:name="Noto Sans CJK SC"><w:charset w:val="86"/><w:family w:val="swiss"/></w:font>
  <w:font w:name="Noto Sans Arabic"><w:charset w:val="B2"/><w:family w:val="swiss"/></w:font>
</w:fonts>`,
    }
  );
  writeOdt(
    "t23-fonts-scripts.odt",
    `<?xml version="1.0" encoding="UTF-8"?>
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
</office:document-content>`
  );

  // t24: columns, BiDi, outline heading, SDT/section
  writeBasic(
    "t24-columns-bidi-sdt.docx",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p><w:pPr><w:outlineLvl w:val="0"/></w:pPr><w:r><w:t>Section Heading</w:t></w:r></w:p>
    <w:p><w:pPr><w:bidi/></w:pPr><w:r><w:rPr><w:rtl/></w:rPr><w:t>RTL text</w:t></w:r></w:p>
    <w:sdt><w:sdtPr><w:alias w:val="Summary"/></w:sdtPr><w:sdtContent><w:p><w:r><w:t>Inside SDT</w:t></w:r></w:p></w:sdtContent></w:sdt>
    <w:sectPr><w:cols w:num="2" w:space="720"/></w:sectPr>
  </w:body>
</w:document>`
  );
  writeOdt(
    "t24-columns-bidi-sdt.odt",
    `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  office:version="1.3">
  <office:automatic-styles>
    <style:style style:name="PRTL" style:family="paragraph"><style:paragraph-properties style:writing-mode="rl-tb"/></style:style>
  </office:automatic-styles>
  <office:body><office:text>
    <text:h text:outline-level="1">Section Heading</text:h>
    <text:p text:style-name="PRTL">RTL text</text:p>
    <text:section text:name="Summary"><text:p>Inside SDT</text:p></text:section>
  </office:text></office:body>
</office:document-content>`,
    `<?xml version="1.0" encoding="UTF-8"?>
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
  <office:master-styles><style:master-page style:name="Standard" style:page-layout-name="pm1"/></office:master-styles>
</office:document-styles>`
  );

  // t25: repeating header row, cantSplit, row height rules, nested table
  writeBasic(
    "t25-advanced-tables.docx",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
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
        <w:tblCellMar><w:left w:w="108" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar>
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
</w:document>`
  );
  writeOdt(
    "t25-advanced-tables.odt",
    `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
  office:version="1.3">
  <office:automatic-styles>
    <style:style style:name="TMain" style:family="table"><style:table-properties style:width="5in" table:align="left" table:border-model="collapsing"/></style:style>
    <style:style style:name="TSub" style:family="table"><style:table-properties style:width="1.6667in" table:align="left"/></style:style>
    <style:style style:name="RHdr" style:family="table-row"><style:table-row-properties style:row-height="0.5in" fo:keep-together="always"/></style:style>
    <style:style style:name="RBod" style:family="table-row"><style:table-row-properties style:min-row-height="0.75in" fo:keep-together="always"/></style:style>
    <style:style style:name="CBod" style:family="table-cell"><style:table-cell-properties fo:padding="0.075in" fo:border="0.5pt solid #000000"/></style:style>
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
            <table:table-row><table:table-cell table:style-name="CBod" office:value-type="string"><text:p>Nested1</text:p></table:table-cell></table:table-row>
          </table:table>
          <text:p>AfterNested</text:p>
        </table:table-cell>
      </table:table-row>
    </table:table>
  </office:text></office:body>
</office:document-content>`
  );

  // t26: docDefaults / style:default-style font size + core metadata title/creator
  writeDocxExtra(
    "t26-doc-defaults-meta.docx",
    `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>
</Types>`,
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p><w:r><w:t>Default sized line</w:t></w:r></w:p>
    <w:p><w:r><w:rPr><w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr><w:t>Override ten</w:t></w:r></w:p>
    <w:sectPr/>
  </w:body>
</w:document>`,
    `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>
</Relationships>`,
    {
      "docProps/core.xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties"
  xmlns:dc="http://purl.org/dc/elements/1.1/">
  <dc:title>Viewer Metadata Spec</dc:title>
  <dc:creator>Author</dc:creator>
</cp:coreProperties>`,
      "word/styles.xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault><w:rPr><w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr></w:rPrDefault>
    <w:pPrDefault/>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>
</w:styles>`,
      "word/settings.xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:defaultTabStop w:val="720"/>
</w:settings>`,
    },
    `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
</Relationships>`
  );
  writeOdt(
    "t26-doc-defaults-meta.odt",
    `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
  office:version="1.3">
  <office:automatic-styles>
    <style:style style:name="T10" style:family="text"><style:text-properties fo:font-size="10pt" style:font-size-complex="10pt"/></style:style>
  </office:automatic-styles>
  <office:body><office:text>
    <text:p>Default sized line</text:p>
    <text:p><text:span text:style-name="T10">Override ten</text:span></text:p>
  </office:text></office:body>
</office:document-content>`,
    `<?xml version="1.0" encoding="UTF-8"?>
<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
  office:version="1.3">
  <office:styles>
    <style:default-style style:family="paragraph"><style:text-properties fo:font-size="14pt" style:font-size-complex="14pt"/></style:default-style>
    <style:style style:name="Standard" style:family="paragraph"/>
  </office:styles>
</office:document-styles>`,
    {
      "meta.xml": {
        payload: `<?xml version="1.0" encoding="UTF-8"?>
<office:document-meta xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:dc="http://purl.org/dc/elements/1.1/"
  office:version="1.3">
  <office:meta><dc:title>Viewer Metadata Spec</dc:title><dc:creator>Author</dc:creator></office:meta>
</office:document-meta>`,
        mime: "text/xml",
      },
    }
  );

  // t27: OMML block fraction equation <-> ODT embedded MathML Object subdocument
  writeBasic(
    "t27-math-equation.docx",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
  xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math">
  <w:body>
    <w:p><w:r><w:t>Formula:</w:t></w:r></w:p>
    <w:p>
      <m:oMathPara><m:oMath>
        <m:f><m:fPr/><m:num><m:r><m:t>x</m:t></m:r></m:num><m:den><m:r><m:t>2</m:t></m:r></m:den></m:f>
        <m:r><m:t>+1</m:t></m:r>
      </m:oMath></m:oMathPara>
    </w:p>
    <w:sectPr/>
  </w:body>
</w:document>`
  );
  writeOdt(
    "t27-math-equation.odt",
    `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0"
  xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0"
  xmlns:xlink="http://www.w3.org/1999/xlink"
  office:version="1.3">
  <office:body><office:text>
    <text:p>Formula:</text:p>
    <text:p><draw:frame svg:width="2cm" svg:height="1cm" text:anchor-type="as-char"><draw:object xlink:href="./Object 1" xlink:type="simple" xlink:show="embed" xlink:actuate="onLoad"/></draw:frame></text:p>
  </office:text></office:body>
</office:document-content>`,
    undefined,
    {
      "Object 1/content.xml": {
        payload: `<?xml version="1.0" encoding="UTF-8"?>
<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><semantics><mrow><mfrac><mi>x</mi><mn>2</mn></mfrac><mo>+</mo><mn>1</mn></mrow><annotation encoding="StarMath 5.0">{x} over {2} + 1</annotation></semantics></math>`,
        mime: "text/xml",
      },
    },
    [["Object 1/", "application/vnd.oasis.opendocument.formula"]]
  );

  // t28: OOXML MCE AlternateContent (Choice wps + Fallback for ext99) <-> ODT foreign process-content="true"
  writeBasic(
    "t28-mc-alternate-content.docx",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
  xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"
  xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape"
  xmlns:ext99="urn:example:unsupported"
  mc:Ignorable="ext99 wps">
  <w:body>
    <w:p>
      <mc:AlternateContent>
        <mc:Choice Requires="ext99"><w:r><w:t>Unused ext99</w:t></w:r></mc:Choice>
        <mc:Fallback><w:r><w:t>Fallback wins</w:t></w:r></mc:Fallback>
      </mc:AlternateContent>
    </w:p>
    <w:p>
      <mc:AlternateContent>
        <mc:Choice Requires="wps"><w:r><w:t>Choice wins</w:t></w:r></mc:Choice>
        <mc:Fallback><w:r><w:t>Unused fallback</w:t></w:r></mc:Fallback>
      </mc:AlternateContent>
    </w:p>
    <w:sectPr/>
  </w:body>
</w:document>`
  );
  writeOdt(
    "t28-mc-alternate-content.odt",
    `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:ext="urn:example:foreign"
  office:version="1.3">
  <office:body><office:text>
    <text:p>Fallback wins</text:p>
    <ext:wrap office:process-content="true"><text:p>Choice wins</text:p></ext:wrap>
  </office:text></office:body>
</office:document-content>`
  );

  // t29: legacy form field checkbox + SDT text & dropdown content controls
  writeBasic(
    "t29-form-controls.docx",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p>
      <w:r><w:t xml:space="preserve">Applicant: </w:t></w:r>
      <w:sdt>
        <w:sdtPr><w:id w:val="101"/><w:alias w:val="Applicant"/><w:lock w:val="sdtLocked"/><w:text/></w:sdtPr>
        <w:sdtContent><w:r><w:t>Jane Doe</w:t></w:r></w:sdtContent>
      </w:sdt>
    </w:p>
    <w:p>
      <w:r><w:t xml:space="preserve">Status: </w:t></w:r>
      <w:sdt>
        <w:sdtPr>
          <w:id w:val="102"/><w:alias w:val="Status"/>
          <w:dropDownList>
            <w:listItem w:displayText="Approved" w:value="approved"/>
            <w:listItem w:displayText="Pending" w:value="pending"/>
          </w:dropDownList>
        </w:sdtPr>
        <w:sdtContent><w:r><w:t>Approved</w:t></w:r></w:sdtContent>
      </w:sdt>
    </w:p>
    <w:p>
      <w:r><w:fldChar w:fldCharType="begin"><w:ffData><w:name w:val="Agree"/><w:enabled/><w:checkBox><w:sizeAuto/><w:default w:val="0"/><w:checked w:val="1"/></w:checkBox></w:ffData></w:fldChar></w:r>
      <w:r><w:instrText xml:space="preserve"> FORMCHECKBOX </w:instrText></w:r>
      <w:r><w:fldChar w:fldCharType="end"/></w:r>
      <w:r><w:t>Terms accepted</w:t></w:r>
    </w:p>
    <w:sectPr/>
  </w:body>
</w:document>`
  );
  writeOdt(
    "t29-form-controls.odt",
    `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0"
  xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0"
  xmlns:form="urn:oasis:names:tc:opendocument:xmlns:form:1.0"
  office:version="1.3">
  <office:body><office:text>
    <office:forms form:automatic-focus="false" form:apply-design-mode="false">
      <form:form form:name="Form1">
        <form:checkbox form:name="Agree" form:id="ctrl1" xml:id="ctrl1" form:current-state="checked" form:state="unchecked" form:label="Terms accepted"/>
        <form:text form:name="Applicant" form:id="ctrl2" xml:id="ctrl2" form:current-value="Jane Doe" form:value=""/>
        <form:listbox form:name="Status" form:id="ctrl3" xml:id="ctrl3" form:dropdown="true">
          <form:option form:label="Approved" form:value="approved" form:current-selected="true"/>
          <form:option form:label="Pending" form:value="pending"/>
        </form:listbox>
      </form:form>
    </office:forms>
    <text:p>Applicant: Jane Doe</text:p>
    <text:p>Status: Approved</text:p>
    <text:p><draw:control draw:control="ctrl1" svg:width="0.4cm" svg:height="0.4cm" text:anchor-type="as-char"/>Terms accepted</text:p>
  </office:text></office:body>
</office:document-content>`
  );

  // Wave 6B: modern-comments-rprchange.docx (w:rPrChange, w14:paraId, comments + commentsExtended)
  writeDocxExtra(
    "modern-comments-rprchange.docx",
    `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/comments.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.comments+xml"/>
  <Override PartName="/word/commentsExtended.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.commentsExtended+xml"/>
</Types>`,
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
  xmlns:w14="http://schemas.microsoft.com/office/word/2010/wordml"
  xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"
  mc:Ignorable="w14">
  <w:body>
    <w:p w14:paraId="11111111" w14:textId="77777777">
      <w:commentRangeStart w:id="0"/>
      <w:r>
        <w:rPr>
          <w:b/>
          <w:rPrChange w:id="1" w:author="Reviewer" w:date="2026-01-01T00:00:00Z">
            <w:rPr><w:i/></w:rPr>
          </w:rPrChange>
        </w:rPr>
        <w:t>Bold final view</w:t>
      </w:r>
      <w:commentRangeEnd w:id="0"/>
      <w:r><w:commentReference w:id="0"/></w:r>
      <w:commentRangeStart w:id="1"/>
      <w:r><w:t xml:space="preserve"> reply target</w:t></w:r>
      <w:commentRangeEnd w:id="1"/>
      <w:r><w:commentReference w:id="1"/></w:r>
    </w:p>
    <w:sectPr/>
  </w:body>
</w:document>`,
    `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/comments" Target="comments.xml"/>
  <Relationship Id="rId2" Type="http://schemas.microsoft.com/office/2011/relationships/commentsExtended" Target="commentsExtended.xml"/>
</Relationships>`,
    {
      "word/comments.xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:comments xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
  xmlns:w14="http://schemas.microsoft.com/office/word/2010/wordml"
  xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"
  mc:Ignorable="w14">
  <w:comment w:id="0" w:author="Reviewer" w:date="2026-01-01T00:00:00Z">
    <w:p w14:paraId="22222222"><w:r><w:t>Check bold formatting</w:t></w:r></w:p>
  </w:comment>
  <w:comment w:id="1" w:author="Author" w:date="2026-01-01T01:00:00Z">
    <w:p w14:paraId="33333333"><w:r><w:t>Confirmed bold</w:t></w:r></w:p>
  </w:comment>
</w:comments>`,
      "word/commentsExtended.xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w15:commentsEx xmlns:w15="http://schemas.microsoft.com/office/word/2012/wordml"
  xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"
  mc:Ignorable="w15">
  <w15:commentEx w15:paraId="22222222" w15:done="1"/>
  <w15:commentEx w15:paraId="33333333" w15:paraIdParent="22222222" w15:done="1"/>
</w15:commentsEx>`,
    }
  );

  writeOdt(
    "modern-comments-rprchange.odt",
    `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
  xmlns:dc="http://purl.org/dc/elements/1.1/"
  office:version="1.3">
  <office:automatic-styles>
    <style:style style:name="T_Bold" style:family="text"><style:text-properties fo:font-weight="bold"/></style:style>
  </office:automatic-styles>
  <office:body><office:text>
    <text:p><text:span text:style-name="T_Bold">Bold final view</text:span> reply target<office:annotation><dc:creator>Reviewer</dc:creator><dc:date>2026-01-01T00:00:00</dc:date><text:p>Check bold formatting</text:p></office:annotation><office:annotation><dc:creator>Author</dc:creator><dc:date>2026-01-01T01:00:00</dc:date><text:p>Confirmed bold</text:p></office:annotation></text:p>
  </office:text></office:body>
</office:document-content>`
  );

  // Wave 6B: toc-index-body-and-bib.odt (table-of-content, table-of-content-source, index-body, bibliography-mark)
  writeOdt(
    "toc-index-body-and-bib.odt",
    `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  office:version="1.3">
  <office:body><office:text>
    <text:table-of-content text:name="Table of Contents1" text:protected="true">
      <text:table-of-content-source text:outline-level="2" text:use-outline-level="true">
        <text:index-title-template>Contents</text:index-title-template>
        <text:table-of-content-entry-template text:outline-level="1" text:style-name="Standard">
          <text:index-entry-link-start/>
          <text:index-entry-text/>
          <text:index-entry-tab-stop style:type="right" style:leader-char="."/>
          <text:index-entry-page-number/>
          <text:index-entry-link-end/>
        </text:table-of-content-entry-template>
      </text:table-of-content-source>
      <text:index-body>
        <text:index-title text:name="Table of Contents1_Head"><text:p>Contents</text:p></text:index-title>
        <text:p>1. Introduction ... 1</text:p>
      </text:index-body>
    </text:table-of-content>
    <text:h text:outline-level="1">1. Introduction</text:h>
    <text:p>See specification <text:bibliography-mark text:bibliography-type="techreport" text:identifier="ODF13" text:author="OASIS" text:title="OpenDocument v1.3" text:year="2021">[ODF13]</text:bibliography-mark> for details.</text:p>
  </office:text></office:body>
  </office:document-content>`
  );

  writeBasic(
    "toc-index-body-and-bib.docx",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p><w:r><w:t>Contents</w:t></w:r></w:p>
    <w:p><w:r><w:t>1. Introduction ... 1</w:t></w:r></w:p>
    <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>1. Introduction</w:t></w:r></w:p>
    <w:p><w:r><w:t>See specification [ODF13] for details.</w:t></w:r></w:p>
    <w:sectPr/>
  </w:body>
</w:document>`
  );

  console.log("wrote t07..t29 paired DOCX + ODT fixtures and Wave 6B DOCX/ODT fixtures");
}

buildExtendedCorpus();
