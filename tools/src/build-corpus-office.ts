import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { writeDeterministicPkg, writeOdfPkg } from "./lib/pkg.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");
const XLSX_DIR = join(ROOT, "corpus", "xlsx");
const ODS_DIR = join(ROOT, "corpus", "ods");
const PPTX_DIR = join(ROOT, "corpus", "pptx");
const ODP_DIR = join(ROOT, "corpus", "odp");
const FIXED_DT: [number, number, number, number, number, number] = [2024, 1, 1, 0, 0, 0];

const THEME_MIN = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Office Theme">
  <a:themeElements>
    <a:clrScheme name="Office">
      <a:dk1><a:srgbClr val="000000"/></a:dk1>
      <a:lt1><a:srgbClr val="FFFFFF"/></a:lt1>
      <a:dk2><a:srgbClr val="1F497D"/></a:dk2>
      <a:lt2><a:srgbClr val="EEECE1"/></a:lt2>
      <a:accent1><a:srgbClr val="4F81BD"/></a:accent1>
      <a:accent2><a:srgbClr val="C0504D"/></a:accent2>
      <a:accent3><a:srgbClr val="9BBB59"/></a:accent3>
      <a:accent4><a:srgbClr val="8064A2"/></a:accent4>
      <a:accent5><a:srgbClr val="4BACC6"/></a:accent5>
      <a:accent6><a:srgbClr val="F79646"/></a:accent6>
      <a:hlink><a:srgbClr val="0000FF"/></a:hlink>
      <a:folHlink><a:srgbClr val="800080"/></a:folHlink>
    </a:clrScheme>
    <a:fontScheme name="Office">
      <a:majorFont><a:latin typeface="Liberation Sans"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont>
      <a:minorFont><a:latin typeface="Liberation Sans"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont>
    </a:fontScheme>
    <a:fmtScheme name="Office">
      <a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:fillStyleLst>
      <a:lnStyleLst><a:ln w="9525"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln></a:lnStyleLst>
      <a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst>
      <a:bgFillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:bgFillStyleLst>
    </a:fmtScheme>
  </a:themeElements>
</a:theme>`;

function xlsxStylesDefault(): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="1"><font><sz val="11"/><name val="Liberation Sans"/></font></fonts>
  <fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>
  <borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="2">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="14" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>
  </cellXfs>
  <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;
}

function sharedStrings(items: string[]): string {
  const si = items.map((s) => `<si><t>${s}</t></si>`).join("");
  return (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    `<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="${items.length}" uniqueCount="${items.length}">${si}</sst>`
  );
}

function buildS01(): void {
  const ct = `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`;
  const rootRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;
  const wbRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>
  <Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;
  const wb = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="Summary" sheetId="1" r:id="rId1"/>
    <sheet name="Data" sheetId="2" r:id="rId2"/>
  </sheets>
</workbook>`;
  const sheet1 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>
    <row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c></row>
    <row r="2"><c r="A2" t="s"><v>2</v></c><c r="B2"><v>10</v></c></row>
    <row r="3"><c r="A3" t="s"><v>3</v></c><c r="B3"><v>20</v></c></row>
    <row r="4"><c r="A4" t="inlineStr"><is><t>Total</t></is></c><c r="B4"><f>SUM(B2:B3)</f><v>30</v></c></row>
  </sheetData>
</worksheet>`;
  const sheet2 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>
    <row r="1"><c r="A1" t="s"><v>4</v></c></row>
  </sheetData>
</worksheet>`;
  writeDeterministicPkg(
    join(XLSX_DIR, "s01-cells-strings-formulas.xlsx"),
    {
      "[Content_Types].xml": ct,
      "_rels/.rels": rootRels,
      "xl/_rels/workbook.xml.rels": wbRels,
      "xl/workbook.xml": wb,
      "xl/sharedStrings.xml": sharedStrings(["Item", "Amount", "Alpha", "Beta", "Second sheet note"]),
      "xl/styles.xml": xlsxStylesDefault(),
      "xl/worksheets/sheet1.xml": sheet1,
      "xl/worksheets/sheet2.xml": sheet2,
    },
    FIXED_DT
  );

  const odsContent = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  office:version="1.3">
  <office:body><office:spreadsheet>
    <table:table table:name="Summary">
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p>Item</text:p></table:table-cell>
        <table:table-cell office:value-type="string"><text:p>Amount</text:p></table:table-cell>
      </table:table-row>
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p>Alpha</text:p></table:table-cell>
        <table:table-cell office:value-type="float" office:value="10"><text:p>10</text:p></table:table-cell>
      </table:table-row>
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p>Beta</text:p></table:table-cell>
        <table:table-cell office:value-type="float" office:value="20"><text:p>20</text:p></table:table-cell>
      </table:table-row>
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p>Total</text:p></table:table-cell>
        <table:table-cell table:formula="of:=SUM([.B2:.B3])" office:value-type="float" office:value="30"><text:p>30</text:p></table:table-cell>
      </table:table-row>
    </table:table>
    <table:table table:name="Data">
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p>Second sheet note</text:p></table:table-cell>
      </table:table-row>
    </table:table>
  </office:spreadsheet></office:body>
</office:document-content>`;
  writeOdfPkg(
    ODS_DIR,
    "s01-cells-strings-formulas.ods",
    "application/vnd.oasis.opendocument.spreadsheet",
    { "content.xml": { payload: odsContent, mime: "text/xml" } },
    FIXED_DT
  );
}

function buildS02(): void {
  const ct = `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`;
  const rootRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;
  const wbRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;
  const wb = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="Sheet1" sheetId="1" r:id="rId1"/>
  </sheets>
</workbook>`;
  const sheet1 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>
    <row r="1"><c r="A1" t="s"><v>0</v></c></row>
    <row r="2"><c r="A2" t="s"><v>1</v></c><c r="B2" t="b"><v>1</v></c></row>
    <row r="3"><c r="A3" t="s"><v>2</v></c><c r="B3" s="1"><v>45366</v></c></row>
  </sheetData>
  <mergeCells count="1"><mergeCell ref="A1:B1"/></mergeCells>
</worksheet>`;
  writeDeterministicPkg(
    join(XLSX_DIR, "s02-dates-booleans-merges.xlsx"),
    {
      "[Content_Types].xml": ct,
      "_rels/.rels": rootRels,
      "xl/_rels/workbook.xml.rels": wbRels,
      "xl/workbook.xml": wb,
      "xl/sharedStrings.xml": sharedStrings(["Merged Banner", "Flag", "Date"]),
      "xl/styles.xml": xlsxStylesDefault(),
      "xl/worksheets/sheet1.xml": sheet1,
    },
    FIXED_DT
  );

  const odsContent = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:number="urn:oasis:names:tc:opendocument:xmlns:datastyle:1.0"
  xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  office:version="1.3">
  <office:automatic-styles>
    <number:date-style style:name="NDate">
      <number:year number:style="long"/><number:text>-</number:text>
      <number:month number:style="long"/><number:text>-</number:text>
      <number:day number:style="long"/>
    </number:date-style>
    <style:style style:name="ce1" style:family="table-cell" style:data-style-name="NDate"/>
  </office:automatic-styles>
  <office:body><office:spreadsheet>
    <table:table table:name="Sheet1">
      <table:table-row>
        <table:table-cell table:number-columns-spanned="2" table:number-rows-spanned="1" office:value-type="string"><text:p>Merged Banner</text:p></table:table-cell>
        <table:covered-table-cell/>
      </table:table-row>
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p>Flag</text:p></table:table-cell>
        <table:table-cell office:value-type="boolean" office:boolean-value="true"><text:p>TRUE</text:p></table:table-cell>
      </table:table-row>
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p>Date</text:p></table:table-cell>
        <table:table-cell table:style-name="ce1" office:value-type="date" office:date-value="2024-03-15"><text:p>2024-03-15</text:p></table:table-cell>
      </table:table-row>
    </table:table>
  </office:spreadsheet></office:body>
</office:document-content>`;
  writeOdfPkg(
    ODS_DIR,
    "s02-dates-booleans-merges.ods",
    "application/vnd.oasis.opendocument.spreadsheet",
    { "content.xml": { payload: odsContent, mime: "text/xml" } },
    FIXED_DT
  );
}

function pptxCommonParts(hasNotes = false): Record<string, string> {
  const notesCt = hasNotes
    ? '\n  <Override PartName="/ppt/notesMasters/notesMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.notesMaster+xml"/>' +
      '\n  <Override PartName="/ppt/notesSlides/notesSlide1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.notesSlide+xml"/>'
    : "";
  const ct = `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>
  <Override PartName="/ppt/slides/slide1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>
  <Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/>
  <Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/>
  <Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>${notesCt}
</Types>`;
  const rootRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>
</Relationships>`;
  const notesPresRel = hasNotes
    ? '\n  <Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesMaster" Target="notesMasters/notesMaster1.xml"/>'
    : "";
  const presRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="slideMasters/slideMaster1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide1.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="theme/theme1.xml"/>${notesPresRel}
</Relationships>`;
  const notesMasterLst = hasNotes ? '<p:notesMasterIdLst><p:notesMasterId r:id="rId4"/></p:notesMasterIdLst>' : "";
  const pres = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"
  xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
  xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
  <p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst>
  ${notesMasterLst}
  <p:sldIdLst><p:sldId id="256" r:id="rId2"/></p:sldIdLst>
  <p:sldSz cx="9144000" cy="6858000" type="screen4x3"/>
  <p:notesSz cx="6858000" cy="9144000"/>
</p:presentation>`;
  const masterRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="../theme/theme1.xml"/>
</Relationships>`;
  const master = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sldMaster xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"
  xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
  xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
  <p:cSld>
    <p:bg><p:bgRef idx="1001"><a:schemeClr val="bg1"/></p:bgRef></p:bg>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
    </p:spTree>
  </p:cSld>
  <p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>
  <p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst>
</p:sldMaster>`;
  const layoutRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="../slideMasters/slideMaster1.xml"/>
</Relationships>`;
  const layout = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sldLayout xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"
  xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" type="titleObj">
  <p:cSld name="Title and Content">
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="2" name="Title 1"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="457200" y="274320"/><a:ext cx="8229600" cy="1143000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang="en-US"/></a:p></p:txBody>
      </p:sp>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="3" name="Content Placeholder 2"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph idx="1"/></p:nvPr></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="457200" y="1600200"/><a:ext cx="8229600" cy="4525963"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang="en-US"/></a:p></p:txBody>
      </p:sp>
    </p:spTree>
  </p:cSld>
</p:sldLayout>`;
  return {
    "[Content_Types].xml": ct,
    "_rels/.rels": rootRels,
    "ppt/_rels/presentation.xml.rels": presRels,
    "ppt/presentation.xml": pres,
    "ppt/slideMasters/_rels/slideMaster1.xml.rels": masterRels,
    "ppt/slideMasters/slideMaster1.xml": master,
    "ppt/slideLayouts/_rels/slideLayout1.xml.rels": layoutRels,
    "ppt/slideLayouts/slideLayout1.xml": layout,
    "ppt/theme/theme1.xml": THEME_MIN,
  };
}

function odpStyles(): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
  office:version="1.3">
  <office:automatic-styles>
    <style:page-layout style:name="PM1">
      <style:page-layout-properties fo:margin-top="0cm" fo:margin-bottom="0cm" fo:margin-left="0cm" fo:margin-right="0cm" fo:page-width="25.4cm" fo:page-height="19.05cm" style:print-orientation="landscape"/>
    </style:page-layout>
    <style:page-layout style:name="PMNotes">
      <style:page-layout-properties fo:margin-top="0cm" fo:margin-bottom="0cm" fo:margin-left="0cm" fo:margin-right="0cm" fo:page-width="19.05cm" fo:page-height="25.4cm" style:print-orientation="portrait"/>
    </style:page-layout>
  </office:automatic-styles>
  <office:master-styles>
    <style:master-page style:name="Default" style:page-layout-name="PM1"/>
    <style:master-page style:name="NotesDefault" style:page-layout-name="PMNotes"/>
  </office:master-styles>
</office:document-styles>`;
}

function buildP01(): void {
  const parts = pptxCommonParts(false);
  parts["ppt/slides/_rels/slide1.xml.rels"] = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
</Relationships>`;
  parts["ppt/slides/slide1.xml"] = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
  <p:cSld>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="2" name="Title"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr>
        <p:spPr/>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>Quarterly Review</a:t></a:r></a:p></p:txBody>
      </p:sp>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="3" name="Body"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph idx="1"/></p:nvPr></p:nvSpPr>
        <p:spPr/>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>Point A</a:t></a:r></a:p><a:p><a:r><a:t>Point B</a:t></a:r></a:p></p:txBody>
      </p:sp>
    </p:spTree>
  </p:cSld>
</p:sld>`;
  writeDeterministicPkg(join(PPTX_DIR, "p01-title-body-slide.pptx"), parts, FIXED_DT);

  const odpContent = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0"
  xmlns:presentation="urn:oasis:names:tc:opendocument:xmlns:presentation:1.0"
  xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  office:version="1.3">
  <office:body><office:presentation>
    <draw:page draw:name="page1" draw:master-page-name="Default">
      <draw:frame presentation:class="title" svg:width="22.86cm" svg:height="3.175cm" svg:x="1.27cm" svg:y="0.76cm">
        <draw:text-box><text:p>Quarterly Review</text:p></draw:text-box>
      </draw:frame>
      <draw:frame presentation:class="outline" svg:width="22.86cm" svg:height="12.57cm" svg:x="1.27cm" svg:y="4.44cm">
        <draw:text-box><text:p>Point A</text:p><text:p>Point B</text:p></draw:text-box>
      </draw:frame>
    </draw:page>
  </office:presentation></office:body>
</office:document-content>`;
  writeOdfPkg(
    ODP_DIR,
    "p01-title-body-slide.odp",
    "application/vnd.oasis.opendocument.presentation",
    { "content.xml": { payload: odpContent, mime: "text/xml" }, "styles.xml": { payload: odpStyles(), mime: "text/xml" } },
    FIXED_DT
  );
}

function buildP02(): void {
  const parts = pptxCommonParts(true);
  parts["ppt/slides/_rels/slide1.xml.rels"] = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesSlide" Target="../notesSlides/notesSlide1.xml"/>
</Relationships>`;
  parts["ppt/slides/slide1.xml"] = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
  <p:cSld>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="2" name="Back"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
        <p:spPr>
          <a:xfrm><a:off x="914400" y="914400"/><a:ext cx="3657600" cy="1828800"/></a:xfrm>
          <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
        </p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>Back</a:t></a:r></a:p></p:txBody>
      </p:sp>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="3" name="Front"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
        <p:spPr>
          <a:xfrm><a:off x="1828800" y="1371600"/><a:ext cx="3657600" cy="1828800"/></a:xfrm>
          <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
        </p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>Front</a:t></a:r></a:p></p:txBody>
      </p:sp>
    </p:spTree>
  </p:cSld>
</p:sld>`;
  parts["ppt/notesMasters/_rels/notesMaster1.xml.rels"] = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="../theme/theme1.xml"/>
</Relationships>`;
  parts["ppt/notesMasters/notesMaster1.xml"] = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:notesMaster xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
  <p:cSld>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
    </p:spTree>
  </p:cSld>
  <p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>
</p:notesMaster>`;
  parts["ppt/notesSlides/_rels/notesSlide1.xml.rels"] = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesMaster" Target="../notesMasters/notesMaster1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="../slides/slide1.xml"/>
</Relationships>`;
  parts["ppt/notesSlides/notesSlide1.xml"] = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:notes xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
  <p:cSld>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="2" name="Notes"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="body" idx="1"/></p:nvPr></p:nvSpPr>
        <p:spPr/>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>Presenter note</a:t></a:r></a:p></p:txBody>
      </p:sp>
    </p:spTree>
  </p:cSld>
</p:notes>`;
  writeDeterministicPkg(join(PPTX_DIR, "p02-notes-zorder.pptx"), parts, FIXED_DT);

  const odpContent = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0"
  xmlns:presentation="urn:oasis:names:tc:opendocument:xmlns:presentation:1.0"
  xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  office:version="1.3">
  <office:body><office:presentation>
    <draw:page draw:name="page1" draw:master-page-name="Default">
      <draw:frame draw:name="Back" draw:z-index="0" svg:width="10.16cm" svg:height="5.08cm" svg:x="2.54cm" svg:y="2.54cm">
        <draw:text-box><text:p>Back</text:p></draw:text-box>
      </draw:frame>
      <draw:frame draw:name="Front" draw:z-index="1" svg:width="10.16cm" svg:height="5.08cm" svg:x="5.08cm" svg:y="3.81cm">
        <draw:text-box><text:p>Front</text:p></draw:text-box>
      </draw:frame>
      <presentation:notes draw:page-layout-name="PMNotes">
        <draw:frame presentation:class="notes" svg:width="16cm" svg:height="10cm" svg:x="1.5cm" svg:y="12cm">
          <draw:text-box><text:p>Presenter note</text:p></draw:text-box>
        </draw:frame>
      </presentation:notes>
    </draw:page>
  </office:presentation></office:body>
</office:document-content>`;
  writeOdfPkg(
    ODP_DIR,
    "p02-notes-zorder.odp",
    "application/vnd.oasis.opendocument.presentation",
    { "content.xml": { payload: odpContent, mime: "text/xml" }, "styles.xml": { payload: odpStyles(), mime: "text/xml" } },
    FIXED_DT
  );
}

function buildS03(): void {
  const ct = `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`;
  const rootRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;
  const wbRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;
  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <numFmts count="1">
    <numFmt numFmtId="164" formatCode="#,##0;(#,##0);&quot;zero&quot;"/>
  </numFmts>
  <fonts count="1"><font><sz val="11"/><name val="Liberation Sans"/></font></fonts>
  <fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>
  <borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="5">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="14" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>
    <xf numFmtId="4" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>
    <xf numFmtId="10" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>
    <xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>
  </cellXfs>
  <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;
  const wb = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="Formats" sheetId="1" r:id="rId1"/></sheets>
</workbook>`;
  const sheet1 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetViews>
    <sheetView workbookViewId="0">
      <pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>
    </sheetView>
  </sheetViews>
  <sheetData>
    <row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" s="2"><v>1234.5</v></c></row>
    <row r="2"><c r="A2" t="s"><v>1</v></c><c r="B2" s="3"><v>0.25</v></c></row>
    <row r="3"><c r="A3" t="s"><v>2</v></c><c r="B3" s="4"><v>-42</v></c></row>
    <row r="4"><c r="A4" t="s"><v>3</v></c><c r="B4" s="4"><v>0</v></c></row>
  </sheetData>
</worksheet>`;
  writeDeterministicPkg(
    join(XLSX_DIR, "s03-number-formats.xlsx"),
    {
      "[Content_Types].xml": ct,
      "_rels/.rels": rootRels,
      "xl/_rels/workbook.xml.rels": wbRels,
      "xl/workbook.xml": wb,
      "xl/sharedStrings.xml": sharedStrings(["Fixed", "Percent", "Negative", "Zero"]),
      "xl/styles.xml": styles,
      "xl/worksheets/sheet1.xml": sheet1,
    },
    FIXED_DT
  );

  const odsContent = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:number="urn:oasis:names:tc:opendocument:xmlns:datastyle:1.0"
  xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  office:version="1.3">
  <office:automatic-styles>
    <number:number-style style:name="NFmt2">
      <number:number number:decimal-places="2" number:min-integer-digits="1" number:grouping="true"/>
    </number:number-style>
    <number:percentage-style style:name="NPct">
      <number:number number:decimal-places="2" number:min-integer-digits="1"/><number:text>%</number:text>
    </number:percentage-style>
    <number:number-style style:name="NNeg">
      <number:text>(</number:text><number:number number:min-integer-digits="1" number:grouping="true"/><number:text>)</number:text>
    </number:number-style>
    <number:number-style style:name="NCust">
      <number:number number:min-integer-digits="1" number:grouping="true"/>
      <style:map style:condition="value()&lt;0" style:apply-style-name="NNeg"/>
    </number:number-style>
    <style:style style:name="ce2" style:family="table-cell" style:data-style-name="NFmt2"/>
    <style:style style:name="cePct" style:family="table-cell" style:data-style-name="NPct"/>
    <style:style style:name="ceCust" style:family="table-cell" style:data-style-name="NCust"/>
  </office:automatic-styles>
  <office:body><office:spreadsheet>
    <table:table table:name="Formats">
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p>Fixed</text:p></table:table-cell>
        <table:table-cell table:style-name="ce2" office:value-type="float" office:value="1234.5"><text:p>1,234.50</text:p></table:table-cell>
      </table:table-row>
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p>Percent</text:p></table:table-cell>
        <table:table-cell table:style-name="cePct" office:value-type="percentage" office:value="0.25"><text:p>25.00%</text:p></table:table-cell>
      </table:table-row>
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p>Negative</text:p></table:table-cell>
        <table:table-cell table:style-name="ceCust" office:value-type="float" office:value="-42"><text:p>(42)</text:p></table:table-cell>
      </table:table-row>
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p>Zero</text:p></table:table-cell>
        <table:table-cell table:style-name="ceCust" office:value-type="float" office:value="0"><text:p>0</text:p></table:table-cell>
      </table:table-row>
    </table:table>
  </office:spreadsheet></office:body>
</office:document-content>`;
  writeOdfPkg(
    ODS_DIR,
    "s03-number-formats.ods",
    "application/vnd.oasis.opendocument.spreadsheet",
    { "content.xml": { payload: odsContent, mime: "text/xml" } },
    FIXED_DT
  );
}

function buildS04(): void {
  const ct = `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`;
  const rootRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;
  const wbRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;
  const wb = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets>
  <definedNames>
    <definedName name="Prices">Sheet1!$B$2:$B$3</definedName>
    <definedName name="LocalCap" localSheetId="0">Sheet1!$C$2</definedName>
  </definedNames>
</workbook>`;
  const sheet1 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>
    <row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c><c r="C1" t="s"><v>2</v></c></row>
    <row r="2"><c r="A2" t="s"><v>3</v></c><c r="B2"><v>10</v></c><c r="C2"><f t="shared" ref="C2:C3" si="0">B2*2</f><v>20</v></c></row>
    <row r="3"><c r="A3" t="s"><v>4</v></c><c r="B3"><v>15</v></c><c r="C3"><f t="shared" si="0"/><v>30</v></c></row>
    <row r="4"><c r="A4" t="s"><v>5</v></c><c r="B4"><f>SUM(Prices)</f><v>25</v></c></row>
  </sheetData>
</worksheet>`;
  writeDeterministicPkg(
    join(XLSX_DIR, "s04-shared-formulas-names.xlsx"),
    {
      "[Content_Types].xml": ct,
      "_rels/.rels": rootRels,
      "xl/_rels/workbook.xml.rels": wbRels,
      "xl/workbook.xml": wb,
      "xl/sharedStrings.xml": sharedStrings(["Item", "Price", "Doubled", "Pen", "Book", "Total"]),
      "xl/styles.xml": xlsxStylesDefault(),
      "xl/worksheets/sheet1.xml": sheet1,
    },
    FIXED_DT
  );

  const odsContent = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  office:version="1.3">
  <office:body><office:spreadsheet>
    <table:table table:name="Sheet1">
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p>Item</text:p></table:table-cell>
        <table:table-cell office:value-type="string"><text:p>Price</text:p></table:table-cell>
        <table:table-cell office:value-type="string"><text:p>Doubled</text:p></table:table-cell>
      </table:table-row>
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p>Pen</text:p></table:table-cell>
        <table:table-cell office:value-type="float" office:value="10"><text:p>10</text:p></table:table-cell>
        <table:table-cell table:formula="of:=[.B2]*2" office:value-type="float" office:value="20"><text:p>20</text:p></table:table-cell>
      </table:table-row>
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p>Book</text:p></table:table-cell>
        <table:table-cell office:value-type="float" office:value="15"><text:p>15</text:p></table:table-cell>
        <table:table-cell table:formula="of:=[.B3]*2" office:value-type="float" office:value="30"><text:p>30</text:p></table:table-cell>
      </table:table-row>
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p>Total</text:p></table:table-cell>
        <table:table-cell table:formula="of:=SUM(Prices)" office:value-type="float" office:value="25"><text:p>25</text:p></table:table-cell>
      </table:table-row>
      <table:named-expressions>
        <table:named-range table:name="LocalCap" table:cell-range-address="$Sheet1.$C$2" table:base-cell-address="$Sheet1.$A$1"/>
      </table:named-expressions>
    </table:table>
    <table:named-expressions>
      <table:named-range table:name="Prices" table:cell-range-address="$Sheet1.$B$2:$B$3" table:base-cell-address="$Sheet1.$A$1"/>
    </table:named-expressions>
  </office:spreadsheet></office:body>
</office:document-content>`;
  writeOdfPkg(
    ODS_DIR,
    "s04-shared-formulas-names.ods",
    "application/vnd.oasis.opendocument.spreadsheet",
    { "content.xml": { payload: odsContent, mime: "text/xml" } },
    FIXED_DT
  );
}

function buildS05(): void {
  const ct = `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/tables/table1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.table+xml"/>
  <Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`;
  const rootRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;
  const wbRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;
  const wb = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="Sales" sheetId="1" r:id="rId1"/></sheets>
  <definedNames>
    <definedName name="_xlnm.Print_Area" localSheetId="0">Sales!$A$1:$B$4</definedName>
  </definedNames>
</workbook>`;
  const sheetRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/table" Target="../tables/table1.xml"/>
</Relationships>`;
  const table1 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<table xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" id="1" name="SalesTable" displayName="SalesTable" ref="A1:B4" headerRowCount="1" totalsRowShown="0">
  <autoFilter ref="A1:B4"/>
  <tableColumns count="2">
    <tableColumn id="1" name="Region"/>
    <tableColumn id="2" name="Amount"/>
  </tableColumns>
  <tableStyleInfo name="TableStyleMedium2" showFirstColumn="0" showLastColumn="0" showRowStripes="1" showColumnStripes="0"/>
</table>`;
  const sheet1 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>
  <sheetData>
    <row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c></row>
    <row r="2"><c r="A2" t="s"><v>2</v></c><c r="B2"><v>100</v></c></row>
    <row r="3" hidden="1"><c r="A3" t="s"><v>3</v></c><c r="B3"><v>50</v></c></row>
    <row r="4"><c r="A4" t="s"><v>4</v></c><c r="B4"><v>150</v></c></row>
  </sheetData>
  <autoFilter ref="A1:B4"/>
  <conditionalFormatting sqref="B2:B4">
    <cfRule type="cellIs" operator="greaterThan" priority="1" stopIfTrue="1"><formula>120</formula></cfRule>
  </conditionalFormatting>
  <pageSetup scale="85" fitToWidth="1" fitToHeight="0"/>
  <tableParts count="1"><tablePart r:id="rId1"/></tableParts>
</worksheet>`;
  writeDeterministicPkg(
    join(XLSX_DIR, "s05-tables-filters-print.xlsx"),
    {
      "[Content_Types].xml": ct,
      "_rels/.rels": rootRels,
      "xl/_rels/workbook.xml.rels": wbRels,
      "xl/workbook.xml": wb,
      "xl/sharedStrings.xml": sharedStrings(["Region", "Amount", "North", "South", "West"]),
      "xl/styles.xml": xlsxStylesDefault(),
      "xl/tables/table1.xml": table1,
      "xl/worksheets/_rels/sheet1.xml.rels": sheetRels,
      "xl/worksheets/sheet1.xml": sheet1,
    },
    FIXED_DT
  );

  const odsContent = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  office:version="1.3">
  <office:body><office:spreadsheet>
    <table:table table:name="Sales" table:print-ranges="Sales.A1:Sales.B4">
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p>Region</text:p></table:table-cell>
        <table:table-cell office:value-type="string"><text:p>Amount</text:p></table:table-cell>
      </table:table-row>
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p>North</text:p></table:table-cell>
        <table:table-cell office:value-type="float" office:value="100"><text:p>100</text:p></table:table-cell>
      </table:table-row>
      <table:table-row table:visibility="filter">
        <table:table-cell office:value-type="string"><text:p>South</text:p></table:table-cell>
        <table:table-cell office:value-type="float" office:value="50"><text:p>50</text:p></table:table-cell>
      </table:table-row>
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p>West</text:p></table:table-cell>
        <table:table-cell office:value-type="float" office:value="150"><text:p>150</text:p></table:table-cell>
      </table:table-row>
    </table:table>
    <table:database-ranges>
      <table:database-range table:name="SalesTable" table:target-range-address="Sales.A1:Sales.B4" table:contains-header="true"/>
    </table:database-ranges>
  </office:spreadsheet></office:body>
</office:document-content>`;
  writeOdfPkg(
    ODS_DIR,
    "s05-tables-filters-print.ods",
    "application/vnd.oasis.opendocument.spreadsheet",
    { "content.xml": { payload: odsContent, mime: "text/xml" } },
    FIXED_DT
  );
}

function buildS06(): void {
  const ct = `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`;
  const rootRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;
  const wbRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;
  const serial1904 = Math.round((Date.UTC(2024, 2, 15) - Date.UTC(1904, 0, 1)) / 86400_000);
  const wb = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <workbookPr date1904="1"/>
  <sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets>
</workbook>`;
  const sheet1 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>
    <row r="1"><c r="A1" s="1"><v>${serial1904}</v></c><c r="B1"><f t="array" ref="B1:B2">{10;20}</f><v>10</v></c></row>
    <row r="2"><c r="A2" t="e"><f>1/0</f><v>#DIV/0!</v></c><c r="B2"><v>20</v></c></row>
  </sheetData>
</worksheet>`;
  writeDeterministicPkg(
    join(XLSX_DIR, "s06-errors-arrays-1904.xlsx"),
    {
      "[Content_Types].xml": ct,
      "_rels/.rels": rootRels,
      "xl/_rels/workbook.xml.rels": wbRels,
      "xl/workbook.xml": wb,
      "xl/styles.xml": xlsxStylesDefault(),
      "xl/worksheets/sheet1.xml": sheet1,
    },
    FIXED_DT
  );

  const odsContent = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  office:version="1.3">
  <office:body><office:spreadsheet>
    <table:calculation-settings>
      <table:null-date table:date-value="1904-01-01"/>
    </table:calculation-settings>
    <table:table table:name="Sheet1">
      <table:table-row>
        <table:table-cell office:value-type="date" office:date-value="2024-03-15"><text:p>2024-03-15</text:p></table:table-cell>
        <table:table-cell table:formula="of:={10;20}" table:number-matrix-rows-spanned="2" table:number-matrix-columns-spanned="1" office:value-type="float" office:value="10"><text:p>10</text:p></table:table-cell>
      </table:table-row>
      <table:table-row>
        <table:table-cell table:formula="of:=1/0" office:value-type="string"><text:p>#DIV/0!</text:p></table:table-cell>
        <table:table-cell office:value-type="float" office:value="20"><text:p>20</text:p></table:table-cell>
      </table:table-row>
    </table:table>
  </office:spreadsheet></office:body>
</office:document-content>`;
  writeOdfPkg(
    ODS_DIR,
    "s06-errors-arrays-1904.ods",
    "application/vnd.oasis.opendocument.spreadsheet",
    { "content.xml": { payload: odsContent, mime: "text/xml" } },
    FIXED_DT
  );
}

function buildS07(): void {
  const ct = `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/xl/comments1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.comments+xml"/>
</Types>`;
  const rootRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;
  const wbRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;
  const wb = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets>
</workbook>`;
  const sheetRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="https://example.org/spec" TargetMode="External"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/comments" Target="../comments1.xml"/>
</Relationships>`;
  const comments1 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<comments xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <authors><author>Alice</author></authors>
  <commentList>
    <comment ref="B2" authorId="0">
      <text><t>Check total</t></text>
    </comment>
  </commentList>
</comments>`;
  const sheet1 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheetData>
    <row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c></row>
    <row r="2"><c r="A2" t="s"><v>2</v></c><c r="B2" t="s"><v>3</v></c></row>
  </sheetData>
  <sheetProtection sheet="1"/>
  <dataValidations count="1">
    <dataValidation type="list" allowBlank="1" sqref="B2"><formula1>"Open,Closed"</formula1></dataValidation>
  </dataValidations>
  <hyperlinks>
    <hyperlink ref="A2" r:id="rId1"/>
  </hyperlinks>
</worksheet>`;
  writeDeterministicPkg(
    join(XLSX_DIR, "s07-comments-validation-links.xlsx"),
    {
      "[Content_Types].xml": ct,
      "_rels/.rels": rootRels,
      "xl/_rels/workbook.xml.rels": wbRels,
      "xl/workbook.xml": wb,
      "xl/sharedStrings.xml": sharedStrings(["Item", "Status", "Docs", "Open"]),
      "xl/styles.xml": xlsxStylesDefault(),
      "xl/comments1.xml": comments1,
      "xl/worksheets/_rels/sheet1.xml.rels": sheetRels,
      "xl/worksheets/sheet1.xml": sheet1,
    },
    FIXED_DT
  );

  const odsContent = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:xlink="http://www.w3.org/1999/xlink"
  xmlns:dc="http://purl.org/dc/elements/1.1/"
  xmlns:of="urn:oasis:names:tc:opendocument:xmlns:of:1.2"
  office:version="1.3">
  <office:body><office:spreadsheet>
    <table:content-validations>
      <table:content-validation table:name="StatusList" table:allow-empty-cell="true" table:condition="of:cell-content-is-in-list(&quot;Open&quot;;&quot;Closed&quot;)">
        <table:error-message table:message-type="stop" table:display="true"/>
      </table:content-validation>
    </table:content-validations>
    <table:table table:name="Sheet1" table:protected="true">
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p>Item</text:p></table:table-cell>
        <table:table-cell office:value-type="string"><text:p>Status</text:p></table:table-cell>
      </table:table-row>
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p><text:a xlink:href="https://example.org/spec">Docs</text:a></text:p></table:table-cell>
        <table:table-cell office:value-type="string" table:content-validation-name="StatusList">
          <office:annotation>
            <dc:creator>Alice</dc:creator>
            <dc:date>2024-01-01T00:00:00</dc:date>
            <text:p>Check total</text:p>
          </office:annotation>
          <text:p>Open</text:p>
        </table:table-cell>
      </table:table-row>
    </table:table>
  </office:spreadsheet></office:body>
</office:document-content>`;
  writeOdfPkg(
    ODS_DIR,
    "s07-comments-validation-links.ods",
    "application/vnd.oasis.opendocument.spreadsheet",
    { "content.xml": { payload: odsContent, mime: "text/xml" } },
    FIXED_DT
  );
}

function buildS08(): void {
  const ct = `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/xl/pivotTables/pivotTable1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.pivotTable+xml"/>
  <Override PartName="/xl/pivotCache/pivotCacheDefinition1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.pivotCacheDefinition+xml"/>
  <Override PartName="/xl/pivotCache/pivotCacheRecords1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.pivotCacheRecords+xml"/>
</Types>`;
  const rootRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;
  const wbRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>
  <Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rId5" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/pivotCacheDefinition" Target="pivotCache/pivotCacheDefinition1.xml"/>
</Relationships>`;
  const wb = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="Data" sheetId="1" r:id="rId1"/>
    <sheet name="Pivot" sheetId="2" r:id="rId2"/>
  </sheets>
  <pivotCaches>
    <pivotCache cacheId="1" r:id="rId5"/>
  </pivotCaches>
</workbook>`;
  const sheet1 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>
    <row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c></row>
    <row r="2"><c r="A2" t="s"><v>2</v></c><c r="B2"><v>100</v></c></row>
    <row r="3"><c r="A3" t="s"><v>3</v></c><c r="B3"><v>50</v></c></row>
    <row r="4"><c r="A4" t="s"><v>2</v></c><c r="B4"><v>75</v></c></row>
  </sheetData>
</worksheet>`;
  const sheet2 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>
    <row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>4</v></c></row>
    <row r="2"><c r="A2" t="s"><v>2</v></c><c r="B2"><v>175</v></c></row>
    <row r="3"><c r="A3" t="s"><v>3</v></c><c r="B3"><v>50</v></c></row>
    <row r="4"><c r="A4" t="s"><v>5</v></c><c r="B4"><v>225</v></c></row>
  </sheetData>
</worksheet>`;
  const sheet2Rels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/pivotTable" Target="../pivotTables/pivotTable1.xml"/>
</Relationships>`;
  const pivotRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/pivotCacheDefinition" Target="../pivotCache/pivotCacheDefinition1.xml"/>
</Relationships>`;
  const pivot1 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<pivotTableDefinition xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" name="SalesPivot" cacheId="1" dataCaption="Values">
  <location ref="A1:B4" firstHeaderRow="1" firstDataRow="1" firstDataCol="1"/>
  <pivotFields count="2">
    <pivotField axis="axisRow" showAll="0"/>
    <pivotField dataField="1" showAll="0"/>
  </pivotFields>
  <rowFields count="1"><field x="0"/></rowFields>
  <dataFields count="1"><dataField name="Sum of Amount" fld="1" subtotal="sum" baseField="0" baseItem="0"/></dataFields>
</pivotTableDefinition>`;
  const cacheRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/pivotCacheRecords" Target="pivotCacheRecords1.xml"/>
</Relationships>`;
  const cacheDef = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<pivotCacheDefinition xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:id="rId1" recordCount="3">
  <cacheSource type="worksheet"><worksheetSource ref="A1:B4" sheet="Data"/></cacheSource>
  <cacheFields count="2">
    <cacheField name="Region" numFmtId="0"/>
    <cacheField name="Amount" numFmtId="0"/>
  </cacheFields>
</pivotCacheDefinition>`;
  const cacheRecords = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<pivotCacheRecords xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="3">
  <r><s v="North"/><n v="100"/></r>
  <r><s v="South"/><n v="50"/></r>
  <r><s v="North"/><n v="75"/></r>
</pivotCacheRecords>`;
  writeDeterministicPkg(
    join(XLSX_DIR, "s08-pivottable-datapilot.xlsx"),
    {
      "[Content_Types].xml": ct,
      "_rels/.rels": rootRels,
      "xl/_rels/workbook.xml.rels": wbRels,
      "xl/workbook.xml": wb,
      "xl/sharedStrings.xml": sharedStrings(["Region", "Amount", "North", "South", "Sum of Amount", "Grand Total"]),
      "xl/styles.xml": xlsxStylesDefault(),
      "xl/worksheets/sheet1.xml": sheet1,
      "xl/worksheets/sheet2.xml": sheet2,
      "xl/worksheets/_rels/sheet2.xml.rels": sheet2Rels,
      "xl/pivotTables/pivotTable1.xml": pivot1,
      "xl/pivotTables/_rels/pivotTable1.xml.rels": pivotRels,
      "xl/pivotCache/pivotCacheDefinition1.xml": cacheDef,
      "xl/pivotCache/_rels/pivotCacheDefinition1.xml.rels": cacheRels,
      "xl/pivotCache/pivotCacheRecords1.xml": cacheRecords,
    },
    FIXED_DT
  );

  const odsContent = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  office:version="1.3">
  <office:body><office:spreadsheet>
    <table:table table:name="Data">
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p>Region</text:p></table:table-cell>
        <table:table-cell office:value-type="string"><text:p>Amount</text:p></table:table-cell>
      </table:table-row>
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p>North</text:p></table:table-cell>
        <table:table-cell office:value-type="float" office:value="100"><text:p>100</text:p></table:table-cell>
      </table:table-row>
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p>South</text:p></table:table-cell>
        <table:table-cell office:value-type="float" office:value="50"><text:p>50</text:p></table:table-cell>
      </table:table-row>
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p>North</text:p></table:table-cell>
        <table:table-cell office:value-type="float" office:value="75"><text:p>75</text:p></table:table-cell>
      </table:table-row>
    </table:table>
    <table:table table:name="Pivot">
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p>Region</text:p></table:table-cell>
        <table:table-cell office:value-type="string"><text:p>Sum of Amount</text:p></table:table-cell>
      </table:table-row>
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p>North</text:p></table:table-cell>
        <table:table-cell office:value-type="float" office:value="175"><text:p>175</text:p></table:table-cell>
      </table:table-row>
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p>South</text:p></table:table-cell>
        <table:table-cell office:value-type="float" office:value="50"><text:p>50</text:p></table:table-cell>
      </table:table-row>
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p>Grand Total</text:p></table:table-cell>
        <table:table-cell office:value-type="float" office:value="225"><text:p>225</text:p></table:table-cell>
      </table:table-row>
    </table:table>
    <table:data-pilot-tables>
      <table:data-pilot-table table:name="SalesPivot" table:target-range-address="Pivot.A1:Pivot.B4">
        <table:source-cell-range table:cell-range-address="Data.A1:Data.B4"/>
        <table:data-pilot-field table:source-field-name="Region" table:orientation="row"/>
        <table:data-pilot-field table:source-field-name="Amount" table:orientation="data" table:function="sum"/>
        <table:data-pilot-grand-total table:display="both"/>
      </table:data-pilot-table>
    </table:data-pilot-tables>
  </office:spreadsheet></office:body>
</office:document-content>`;
  writeOdfPkg(
    ODS_DIR,
    "s08-pivottable-datapilot.ods",
    "application/vnd.oasis.opendocument.spreadsheet",
    { "content.xml": { payload: odsContent, mime: "text/xml" } },
    FIXED_DT
  );
}

function buildS09(): void {
  const ct = `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>
  <Override PartName="/xl/charts/chart1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/>
</Types>`;
  const rootRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;
  const wbRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;
  const wb = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets>
</workbook>`;
  const sheet1Rels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing1.xml"/>
</Relationships>`;
  const sheet1 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheetPr><outlinePr summaryBelow="1" summaryRight="1"/></sheetPr>
  <sheetViews>
    <sheetView workbookViewId="0" tabSelected="1" showGridLines="0" zoomScale="125">
      <pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>
    </sheetView>
  </sheetViews>
  <sheetFormatPr defaultRowHeight="15" outlineLevelRow="1"/>
  <cols><col min="1" max="2" width="14" customWidth="1"/></cols>
  <sheetData>
    <row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c></row>
    <row r="2" ht="24" customHeight="1" hidden="1" outlineLevel="1"><c r="A2" t="s"><v>2</v></c><c r="B2"><v>120</v></c></row>
    <row r="3" hidden="1" outlineLevel="1"><c r="A3" t="s"><v>3</v></c><c r="B3"><v>180</v></c></row>
    <row r="4" collapsed="1"><c r="A4" t="s"><v>4</v></c><c r="B4"><f>SUM(B2:B3)</f><v>300</v></c></row>
  </sheetData>
  <drawing r:id="rId1"/>
</worksheet>`;
  const draw1Rels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/chart" Target="../charts/chart1.xml"/>
</Relationships>`;
  const draw1 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing"
  xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
  xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart"
  xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <xdr:twoCellAnchor>
    <xdr:from><xdr:col>3</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>0</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from>
    <xdr:to><xdr:col>8</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>12</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to>
    <xdr:graphicFrame macro="">
      <xdr:nvGraphicFramePr><xdr:cNvPr id="2" name="Chart 1"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr>
      <xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm>
      <a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart">
        <c:chart r:id="rId1"/>
      </a:graphicData></a:graphic>
    </xdr:graphicFrame>
    <xdr:clientData/>
  </xdr:twoCellAnchor>
</xdr:wsDr>`;
  const chart1 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart"
  xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
  <c:chart>
    <c:title><c:tx><c:rich><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>Sales Q1-Q2</a:t></a:r></a:p></c:rich></c:tx></c:title>
    <c:plotArea>
      <c:layout/>
      <c:barChart>
        <c:barDir val="col"/>
        <c:grouping val="clustered"/>
        <c:ser>
          <c:idx val="0"/><c:order val="0"/>
          <c:tx><c:strRef><c:f>Sheet1!$B$1</c:f><c:strCache><c:ptCount val="1"/><c:pt idx="0"><c:v>Revenue</c:v></c:pt></c:strCache></c:strRef></c:tx>
          <c:cat><c:strRef><c:f>Sheet1!$A$2:$A$3</c:f><c:strCache><c:ptCount val="2"/><c:pt idx="0"><c:v>Q1</c:v></c:pt><c:pt idx="1"><c:v>Q2</c:v></c:pt></c:strCache></c:strRef></c:cat>
          <c:val><c:numRef><c:f>Sheet1!$B$2:$B$3</c:f><c:numCache><c:formatCode>General</c:formatCode><c:ptCount val="2"/><c:pt idx="0"><c:v>120</c:v></c:pt><c:pt idx="1"><c:v>180</c:v></c:pt></c:numCache></c:numRef></c:val>
        </c:ser>
        <c:axId val="1"/><c:axId val="2"/>
      </c:barChart>
      <c:catAx><c:axId val="1"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:axPos val="b"/><c:crossAx val="2"/></c:catAx>
      <c:valAx><c:axId val="2"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:axPos val="l"/><c:crossAx val="1"/></c:valAx>
    </c:plotArea>
    <c:legend><c:legendPos val="r"/></c:legend>
  </c:chart>
</c:chartSpace>`;
  writeDeterministicPkg(
    join(XLSX_DIR, "s09-views-outlines-chart.xlsx"),
    {
      "[Content_Types].xml": ct,
      "_rels/.rels": rootRels,
      "xl/_rels/workbook.xml.rels": wbRels,
      "xl/workbook.xml": wb,
      "xl/sharedStrings.xml": sharedStrings(["Quarter", "Revenue", "Q1", "Q2", "Total"]),
      "xl/styles.xml": xlsxStylesDefault(),
      "xl/worksheets/_rels/sheet1.xml.rels": sheet1Rels,
      "xl/worksheets/sheet1.xml": sheet1,
      "xl/drawings/_rels/drawing1.xml.rels": draw1Rels,
      "xl/drawings/drawing1.xml": draw1,
      "xl/charts/chart1.xml": chart1,
    },
    FIXED_DT
  );

  const odsContent = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
  xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0"
  xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0"
  xmlns:xlink="http://www.w3.org/1999/xlink"
  xmlns:of="urn:oasis:names:tc:opendocument:xmlns:of:1.2"
  office:version="1.3">
  <office:automatic-styles>
    <style:style style:name="co1" style:family="table-column">
      <style:table-column-properties style:column-width="3cm"/>
    </style:style>
    <style:style style:name="ro1" style:family="table-row">
      <style:table-row-properties style:row-height="24pt"/>
    </style:style>
    <style:style style:name="ta1" style:family="table">
      <style:table-properties table:display="true" style:writing-mode="lr-tb"/>
    </style:style>
  </office:automatic-styles>
  <office:body><office:spreadsheet>
    <table:table table:name="Sheet1" table:style-name="ta1">
      <table:shapes>
        <draw:frame svg:width="10cm" svg:height="7cm" svg:x="6cm" svg:y="0.5cm">
          <draw:object xlink:href="./Object 1" xlink:type="simple" xlink:show="embed" xlink:actuate="onLoad"/>
        </draw:frame>
      </table:shapes>
      <table:table-column table:style-name="co1" table:number-columns-repeated="2"/>
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p>Quarter</text:p></table:table-cell>
        <table:table-cell office:value-type="string"><text:p>Revenue</text:p></table:table-cell>
      </table:table-row>
      <table:table-row-group table:display="false">
        <table:table-row table:style-name="ro1" table:visibility="collapse">
          <table:table-cell office:value-type="string"><text:p>Q1</text:p></table:table-cell>
          <table:table-cell office:value-type="float" office:value="120"><text:p>120</text:p></table:table-cell>
        </table:table-row>
        <table:table-row table:visibility="collapse">
          <table:table-cell office:value-type="string"><text:p>Q2</text:p></table:table-cell>
          <table:table-cell office:value-type="float" office:value="180"><text:p>180</text:p></table:table-cell>
        </table:table-row>
      </table:table-row-group>
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p>Total</text:p></table:table-cell>
        <table:table-cell office:value-type="float" office:value="300" table:formula="of:=SUM([.B2:.B3])"><text:p>300</text:p></table:table-cell>
      </table:table-row>
    </table:table>
  </office:spreadsheet></office:body>
</office:document-content>`;
  const odsSettings = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-settings xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:config="urn:oasis:names:tc:opendocument:xmlns:config:1.0"
  xmlns:ooo="http://openoffice.org/2004/office"
  office:version="1.3">
  <office:settings>
    <config:config-item-set config:name="ooo:view-settings">
      <config:config-item-map-indexed config:name="Views">
        <config:config-item-map-entry>
          <config:config-item config:name="ActiveTable" config:type="string">Sheet1</config:config-item>
          <config:config-item-map-named config:name="Tables">
            <config:config-item-map-entry config:name="Sheet1">
              <config:config-item config:name="VerticalSplitMode" config:type="short">2</config:config-item>
              <config:config-item config:name="VerticalSplitPosition" config:type="int">1</config:config-item>
              <config:config-item config:name="ZoomValue" config:type="int">125</config:config-item>
              <config:config-item config:name="ShowGrid" config:type="boolean">false</config:config-item>
            </config:config-item-map-entry>
          </config:config-item-map-named>
        </config:config-item-map-entry>
      </config:config-item-map-indexed>
    </config:config-item-set>
  </office:settings>
</office:document-settings>`;
  const odsChartContent = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:chart="urn:oasis:names:tc:opendocument:xmlns:chart:1.0"
  xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0"
  office:version="1.3">
  <office:body><office:chart>
    <chart:chart chart:class="chart:bar" svg:width="10cm" svg:height="7cm">
      <chart:title><text:p>Sales Q1-Q2</text:p></chart:title>
      <chart:legend chart:legend-position="end"/>
      <chart:plot-area table:cell-range-address="Sheet1.A1:Sheet1.B3">
        <chart:axis chart:dimension="x" chart:name="primary-x">
          <chart:categories table:cell-range-address="Sheet1.A2:Sheet1.A3"/>
        </chart:axis>
        <chart:axis chart:dimension="y" chart:name="primary-y"/>
        <chart:series chart:values-cell-range-address="Sheet1.B2:Sheet1.B3" chart:label-cell-address="Sheet1.B1"/>
      </chart:plot-area>
      <table:table table:name="local-table">
        <table:table-row>
          <table:table-cell office:value-type="string"><text:p/></table:table-cell>
          <table:table-cell office:value-type="string"><text:p>Revenue</text:p></table:table-cell>
        </table:table-row>
        <table:table-row>
          <table:table-cell office:value-type="string"><text:p>Q1</text:p></table:table-cell>
          <table:table-cell office:value-type="float" office:value="120"><text:p>120</text:p></table:table-cell>
        </table:table-row>
        <table:table-row>
          <table:table-cell office:value-type="string"><text:p>Q2</text:p></table:table-cell>
          <table:table-cell office:value-type="float" office:value="180"><text:p>180</text:p></table:table-cell>
        </table:table-row>
      </table:table>
    </chart:chart>
  </office:chart></office:body>
</office:document-content>`;
  writeOdfPkg(
    ODS_DIR,
    "s09-views-outlines-chart.ods",
    "application/vnd.oasis.opendocument.spreadsheet",
    {
      "content.xml": { payload: odsContent, mime: "text/xml" },
      "settings.xml": { payload: odsSettings, mime: "text/xml" },
      "Object 1/content.xml": { payload: odsChartContent, mime: "text/xml" },
    },
    FIXED_DT,
    [["Object 1/", "application/vnd.oasis.opendocument.chart"]]
  );
}

function buildS10(): void {
  const ct = `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`;
  const rootRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;
  const wbRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;
  const wb = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets>
  <definedNames>
    <definedName name="_xlnm.Print_Titles" localSheetId="0">Sheet1!$1:$1</definedName>
  </definedNames>
</workbook>`;
  const sheet1 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>
    <row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c></row>
    <row r="2"><c r="A2" t="s"><v>2</v></c><c r="B2"><v>10</v></c></row>
    <row r="3"><c r="A3" t="s"><v>3</v></c><c r="B3"><v>20</v></c></row>
    <row r="4"><c r="A4" t="s"><v>4</v></c><c r="B4"><v>30</v></c></row>
  </sheetData>
  <pageMargins left="0.7" right="0.7" top="0.75" bottom="0.75" header="0.3" footer="0.3"/>
  <pageSetup paperSize="9" orientation="landscape" pageOrder="overThenDown" useFirstPageNumber="0"/>
  <headerFooter>
    <oddHeader>&amp;LConfidential&amp;C&amp;A&amp;RPage &amp;P of &amp;N</oddHeader>
  </headerFooter>
  <rowBreaks count="1" manualBreakCount="1">
    <brk id="2" max="16383" man="1"/>
  </rowBreaks>
</worksheet>`;
  writeDeterministicPkg(
    join(XLSX_DIR, "s10-page-setup-breaks.xlsx"),
    {
      "[Content_Types].xml": ct,
      "_rels/.rels": rootRels,
      "xl/_rels/workbook.xml.rels": wbRels,
      "xl/workbook.xml": wb,
      "xl/sharedStrings.xml": sharedStrings(["Item", "Qty", "Alpha", "Beta", "Gamma"]),
      "xl/styles.xml": xlsxStylesDefault(),
      "xl/worksheets/sheet1.xml": sheet1,
    },
    FIXED_DT
  );

  const odsContent = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
  office:version="1.3">
  <office:automatic-styles>
    <style:style style:name="ta1" style:family="table" style:master-page-name="Mp1">
      <style:table-properties table:display="true" style:writing-mode="lr-tb"/>
    </style:style>
    <style:style style:name="roBrk" style:family="table-row">
      <style:table-row-properties fo:break-before="page"/>
    </style:style>
  </office:automatic-styles>
  <office:body><office:spreadsheet>
    <table:table table:name="Sheet1" table:style-name="ta1">
      <table:table-header-rows>
        <table:table-row>
          <table:table-cell office:value-type="string"><text:p>Item</text:p></table:table-cell>
          <table:table-cell office:value-type="string"><text:p>Qty</text:p></table:table-cell>
        </table:table-row>
      </table:table-header-rows>
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p>Alpha</text:p></table:table-cell>
        <table:table-cell office:value-type="float" office:value="10"><text:p>10</text:p></table:table-cell>
      </table:table-row>
      <table:table-row table:style-name="roBrk">
        <table:table-cell office:value-type="string"><text:p>Beta</text:p></table:table-cell>
        <table:table-cell office:value-type="float" office:value="20"><text:p>20</text:p></table:table-cell>
      </table:table-row>
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p>Gamma</text:p></table:table-cell>
        <table:table-cell office:value-type="float" office:value="30"><text:p>30</text:p></table:table-cell>
      </table:table-row>
    </table:table>
  </office:spreadsheet></office:body>
</office:document-content>`;
  const odsStyles = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  office:version="1.3">
  <office:automatic-styles>
    <style:page-layout style:name="Mpm1">
      <style:page-layout-properties fo:page-width="29.7cm" fo:page-height="21cm"
        style:print-orientation="landscape" style:print-page-order="ltr"
        fo:margin-left="1.778cm" fo:margin-right="1.778cm" fo:margin-top="1.905cm" fo:margin-bottom="1.905cm"/>
      <style:header-style><style:header-footer-properties fo:min-height="0.762cm"/></style:header-style>
    </style:page-layout>
  </office:automatic-styles>
  <office:master-styles>
    <style:master-page style:name="Mp1" style:page-layout-name="Mpm1">
      <style:header>
        <style:region-left><text:p>Confidential</text:p></style:region-left>
        <style:region-center><text:p><text:sheet-name>Sheet1</text:sheet-name></text:p></style:region-center>
        <style:region-right><text:p>Page <text:page-number>1</text:page-number> of <text:page-count>1</text:page-count></text:p></style:region-right>
      </style:header>
    </style:master-page>
  </office:master-styles>
</office:document-styles>`;
  writeOdfPkg(
    ODS_DIR,
    "s10-page-setup-breaks.ods",
    "application/vnd.oasis.opendocument.spreadsheet",
    {
      "content.xml": { payload: odsContent, mime: "text/xml" },
      "styles.xml": { payload: odsStyles, mime: "text/xml" },
    },
    FIXED_DT
  );
}

function buildP03(): void {
  const parts = pptxCommonParts(false);
  parts["ppt/slides/_rels/slide1.xml.rels"] = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
</Relationships>`;
  parts["ppt/slides/slide1.xml"] = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
  <p:cSld>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
      <p:grpSp>
        <p:nvGrpSpPr><p:cNvPr id="2" name="DiagramGroup"/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
        <p:grpSpPr><a:xfrm rot="5400000"><a:off x="914400" y="914400"/><a:ext cx="5486400" cy="1828800"/><a:chOff x="0" y="0"/><a:chExt cx="5486400" cy="1828800"/></a:xfrm></p:grpSpPr>
        <p:sp>
          <p:nvSpPr><p:cNvPr id="3" name="BoxOne"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
          <p:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="2286000" cy="914400"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
          <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>BoxOne</a:t></a:r></a:p></p:txBody>
        </p:sp>
        <p:sp>
          <p:nvSpPr><p:cNvPr id="4" name="BoxTwo"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
          <p:spPr><a:xfrm flipH="1"><a:off x="2743200" y="0"/><a:ext cx="2286000" cy="914400"/></a:xfrm><a:prstGeom prst="roundRect"><a:avLst><a:gd name="adj" fmla="val 16667"/></a:avLst></a:prstGeom></p:spPr>
          <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>BoxTwo</a:t></a:r></a:p></p:txBody>
        </p:sp>
      </p:grpSp>
      <p:graphicFrame>
        <p:nvGraphicFramePr><p:cNvPr id="5" name="SlideTable"/><p:cNvGraphicFramePr><a:graphicFrameLocks noGrp="1"/></p:cNvGraphicFramePr><p:nvPr/></p:nvGraphicFramePr>
        <p:xfrm><a:off x="914400" y="3200400"/><a:ext cx="5486400" cy="1828800"/></p:xfrm>
        <a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table">
          <a:tbl>
            <a:tblGrid><a:gridCol w="2743200"/><a:gridCol w="2743200"/></a:tblGrid>
            <a:tr h="914400">
              <a:tc><a:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>Metric</a:t></a:r></a:p></a:txBody></a:tc>
              <a:tc><a:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>Value</a:t></a:r></a:p></a:txBody></a:tc>
            </a:tr>
            <a:tr h="914400">
              <a:tc><a:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>Score</a:t></a:r></a:p></a:txBody></a:tc>
              <a:tc><a:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>98</a:t></a:r></a:p></a:txBody></a:tc>
            </a:tr>
          </a:tbl>
        </a:graphicData></a:graphic>
      </p:graphicFrame>
    </p:spTree>
  </p:cSld>
</p:sld>`;
  writeDeterministicPkg(join(PPTX_DIR, "p03-shapes-group-table.pptx"), parts, FIXED_DT);

  const odpContent = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0"
  xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0"
  xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  office:version="1.3">
  <office:body><office:presentation>
    <draw:page draw:name="page1" draw:master-page-name="Default">
      <draw:g draw:name="DiagramGroup">
        <draw:frame draw:name="BoxOne" svg:width="6cm" svg:height="2.5cm" svg:x="2.54cm" svg:y="2.54cm">
          <draw:text-box><text:p>BoxOne</text:p></draw:text-box>
        </draw:frame>
        <draw:frame draw:name="BoxTwo" svg:width="6cm" svg:height="2.5cm" svg:x="10.16cm" svg:y="2.54cm">
          <draw:text-box><text:p>BoxTwo</text:p></draw:text-box>
        </draw:frame>
      </draw:g>
      <draw:frame draw:name="SlideTable" svg:width="15.24cm" svg:height="5.08cm" svg:x="2.54cm" svg:y="8.89cm">
        <table:table>
          <table:table-row>
            <table:table-cell office:value-type="string"><text:p>Metric</text:p></table:table-cell>
            <table:table-cell office:value-type="string"><text:p>Value</text:p></table:table-cell>
          </table:table-row>
          <table:table-row>
            <table:table-cell office:value-type="string"><text:p>Score</text:p></table:table-cell>
            <table:table-cell office:value-type="string"><text:p>98</text:p></table:table-cell>
          </table:table-row>
        </table:table>
      </draw:frame>
    </draw:page>
  </office:presentation></office:body>
</office:document-content>`;
  writeOdfPkg(
    ODP_DIR,
    "p03-shapes-group-table.odp",
    "application/vnd.oasis.opendocument.presentation",
    { "content.xml": { payload: odpContent, mime: "text/xml" }, "styles.xml": { payload: odpStyles(), mime: "text/xml" } },
    FIXED_DT
  );
}

function buildP04(): void {
  const parts = pptxCommonParts(false);
  parts["ppt/slides/_rels/slide1.xml.rels"] = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
</Relationships>`;
  parts["ppt/slides/slide1.xml"] = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
  <p:cSld>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="2" name="SchemeBox"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
        <p:spPr>
          <a:xfrm><a:off x="914400" y="914400"/><a:ext cx="3657600" cy="1828800"/></a:xfrm>
          <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
          <a:solidFill><a:schemeClr val="accent1"><a:shade val="75000"/></a:schemeClr></a:solidFill>
        </p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>AccentBox</a:t></a:r></a:p></p:txBody>
      </p:sp>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="3" name="GradientBox"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
        <p:spPr>
          <a:xfrm><a:off x="914400" y="3200400"/><a:ext cx="3657600" cy="1828800"/></a:xfrm>
          <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
          <a:gradFill>
            <a:gsLst>
              <a:gs pos="0"><a:schemeClr val="accent2"/></a:gs>
              <a:gs pos="100000"><a:srgbClr val="FFFFFF"/></a:gs>
            </a:gsLst>
            <a:lin ang="5400000" scaled="1"/>
          </a:gradFill>
        </p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>GradBox</a:t></a:r></a:p></p:txBody>
      </p:sp>
    </p:spTree>
  </p:cSld>
</p:sld>`;
  writeDeterministicPkg(join(PPTX_DIR, "p04-theme-colors-gradients.pptx"), parts, FIXED_DT);

  const stylesWithGrad = odpStyles().replace(
    "</office:styles>",
    '    <draw:gradient xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0" draw:name="WarmGrad" draw:style="linear" draw:start-color="#c0504d" draw:end-color="#ffffff" draw:angle="900"/>\n  </office:styles>'
  );
  const odpContent = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  office:version="1.3">
  <office:automatic-styles>
    <style:style style:name="GrSolid" style:family="graphic">
      <style:graphic-properties draw:fill="solid" draw:fill-color="#3b608d"/>
    </style:style>
    <style:style style:name="GrGrad" style:family="graphic">
      <style:graphic-properties draw:fill="gradient" draw:fill-gradient-name="WarmGrad"/>
    </style:style>
  </office:automatic-styles>
  <office:body><office:presentation>
    <draw:page draw:name="page1" draw:master-page-name="Default">
      <draw:frame draw:name="SchemeBox" draw:style-name="GrSolid" svg:width="10.16cm" svg:height="5.08cm" svg:x="2.54cm" svg:y="2.54cm">
        <draw:text-box><text:p>AccentBox</text:p></draw:text-box>
      </draw:frame>
      <draw:frame draw:name="GradientBox" draw:style-name="GrGrad" svg:width="10.16cm" svg:height="5.08cm" svg:x="2.54cm" svg:y="8.89cm">
        <draw:text-box><text:p>GradBox</text:p></draw:text-box>
      </draw:frame>
    </draw:page>
  </office:presentation></office:body>
</office:document-content>`;
  writeOdfPkg(
    ODP_DIR,
    "p04-theme-colors-gradients.odp",
    "application/vnd.oasis.opendocument.presentation",
    { "content.xml": { payload: odpContent, mime: "text/xml" }, "styles.xml": { payload: stylesWithGrad, mime: "text/xml" } },
    FIXED_DT
  );
}

function buildP05(): void {
  const parts = pptxCommonParts(false);
  parts["[Content_Types].xml"] = parts["[Content_Types].xml"].replace(
    '<Override PartName="/ppt/slides/slide1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>',
    '<Override PartName="/ppt/slides/slide1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>\n  <Override PartName="/ppt/slides/slide2.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>'
  );
  parts["ppt/_rels/presentation.xml.rels"] = parts["ppt/_rels/presentation.xml.rels"].replace(
    '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide1.xml"/>',
    '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide1.xml"/>\n  <Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide2.xml"/>'
  );
  parts["ppt/presentation.xml"] = parts["ppt/presentation.xml"]
    .replace(
      '<p:sldIdLst><p:sldId id="256" r:id="rId2"/></p:sldIdLst>',
      '<p:sldIdLst><p:sldId id="256" r:id="rId2"/><p:sldId id="257" r:id="rId4"/></p:sldIdLst>'
    )
    .replace(
      '<p:sldSz cx="9144000" cy="6858000" type="screen4x3"/>',
      '<p:sldSz cx="12192000" cy="6858000" type="screen16x9"/>'
    );
  parts["ppt/slides/_rels/slide1.xml.rels"] = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slide2.xml"/>
</Relationships>`;
  parts["ppt/slides/_rels/slide2.xml.rels"] = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
</Relationships>`;
  parts["ppt/slides/slide1.xml"] = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"
  xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
  xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <p:cSld>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="2" name="Overview"><a:hlinkClick r:id="rId2" action="ppaction://hlinksldjump"/></p:cNvPr><p:cNvSpPr/><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="685800" y="457200"/><a:ext cx="10820400" cy="1143000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>Overview</a:t></a:r></a:p></p:txBody>
      </p:sp>
    </p:spTree>
  </p:cSld>
  <p:transition spd="med"><p:fade/></p:transition>
</p:sld>`;
  parts["ppt/slides/slide2.xml"] = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
  <p:cSld>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="2" name="Details"/><p:cNvSpPr/><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="685800" y="457200"/><a:ext cx="10820400" cy="1143000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>Details</a:t></a:r></a:p></p:txBody>
      </p:sp>
    </p:spTree>
  </p:cSld>
</p:sld>`;
  writeDeterministicPkg(join(PPTX_DIR, "p05-transitions-size-links.pptx"), parts, FIXED_DT);

  const wideStyles = odpStyles().replace('fo:page-width="25.4cm"', 'fo:page-width="33.866667cm"');
  const odpContent = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0"
  xmlns:presentation="urn:oasis:names:tc:opendocument:xmlns:presentation:1.0"
  xmlns:smil="urn:oasis:names:tc:opendocument:xmlns:smil-compatible:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:xlink="http://www.w3.org/1999/xlink"
  office:version="1.3">
  <office:automatic-styles>
    <style:style style:name="dp1" style:family="drawing-page">
      <style:drawing-page-properties smil:type="fade" presentation:transition-speed="medium"/>
    </style:style>
  </office:automatic-styles>
  <office:body><office:presentation>
    <draw:page draw:name="page1" draw:master-page-name="Default" draw:style-name="dp1">
      <draw:frame draw:name="Overview" presentation:class="title" svg:width="28cm" svg:height="3cm" svg:x="2cm" svg:y="1.2cm">
        <draw:text-box><text:p>Overview</text:p></draw:text-box>
      </draw:frame>
    </draw:page>
    <draw:page draw:name="page2" draw:master-page-name="Default">
      <draw:frame draw:name="Details" presentation:class="title" svg:width="28cm" svg:height="3cm" svg:x="2cm" svg:y="1.2cm">
        <draw:text-box><text:p>Details</text:p></draw:text-box>
      </draw:frame>
    </draw:page>
  </office:presentation></office:body>
</office:document-content>`;
  writeOdfPkg(
    ODP_DIR,
    "p05-transitions-size-links.odp",
    "application/vnd.oasis.opendocument.presentation",
    { "content.xml": { payload: odpContent, mime: "text/xml" }, "styles.xml": { payload: wideStyles, mime: "text/xml" } },
    FIXED_DT
  );
}

function buildP06(): void {
  const parts = pptxCommonParts(false);
  parts["[Content_Types].xml"] = parts["[Content_Types].xml"].replace(
    '<Override PartName="/ppt/slides/slide1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>',
    '<Override PartName="/ppt/slides/slide1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>\n  <Override PartName="/ppt/slides/slide2.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>'
  );
  parts["ppt/_rels/presentation.xml.rels"] = parts["ppt/_rels/presentation.xml.rels"].replace(
    '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide1.xml"/>',
    '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide1.xml"/>\n  <Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide2.xml"/>'
  );
  parts["ppt/presentation.xml"] = parts["ppt/presentation.xml"]
    .replace(
      '<p:sldIdLst><p:sldId id="256" r:id="rId2"/></p:sldIdLst>',
      '<p:sldIdLst><p:sldId id="256" r:id="rId2"/><p:sldId id="257" r:id="rId4"/></p:sldIdLst>'
    )
    .replace(
      '<p:sldSz cx="9144000" cy="6858000" type="screen4x3"/>',
      '<p:sldSz cx="12192000" cy="6858000" type="screen16x9"/>'
    );
  parts["ppt/slides/_rels/slide1.xml.rels"] = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
</Relationships>`;
  parts["ppt/slides/_rels/slide2.xml.rels"] = parts["ppt/slides/_rels/slide1.xml.rels"];
  parts["ppt/slides/slide1.xml"] = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
  <p:cSld>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="2" name="Title 1"/><p:cNvSpPr/><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="685800" y="457200"/><a:ext cx="10820400" cy="1143000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>Agenda</a:t></a:r></a:p></p:txBody>
      </p:sp>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="3" name="Content 2"/><p:cNvSpPr/><p:nvPr><p:ph type="body" idx="1"/></p:nvPr></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="685800" y="1828800"/><a:ext cx="10820400" cy="4000000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
        <p:txBody>
          <a:bodyPr><a:normAutofit fontScale="85000"/></a:bodyPr>
          <a:lstStyle/>
          <a:p><a:pPr lvl="0"><a:buChar char="*"/></a:pPr><a:r><a:t>Goals</a:t></a:r></a:p>
          <a:p><a:pPr lvl="1"><a:buChar char="*"/></a:pPr><a:r><a:t>Sub-goal</a:t></a:r></a:p>
          <a:p><a:pPr lvl="0"><a:buChar char="*"/></a:pPr><a:r><a:t>Timeline</a:t></a:r></a:p>
        </p:txBody>
      </p:sp>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="4" name="Footer 3"/><p:cNvSpPr/><p:nvPr><p:ph type="ftr" idx="11"/></p:nvPr></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="685800" y="6172200"/><a:ext cx="6858000" cy="457200"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>Confidential Q4</a:t></a:r></a:p></p:txBody>
      </p:sp>
    </p:spTree>
  </p:cSld>
</p:sld>`;
  parts["ppt/slides/slide2.xml"] = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" show="0">
  <p:cSld>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="2" name="Title 1"/><p:cNvSpPr/><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="685800" y="457200"/><a:ext cx="10820400" cy="1143000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>Backup Appendix</a:t></a:r></a:p></p:txBody>
      </p:sp>
    </p:spTree>
  </p:cSld>
</p:sld>`;
  writeDeterministicPkg(join(PPTX_DIR, "p06-hidden-hf-bullets.pptx"), parts, FIXED_DT);

  const wideStyles = odpStyles().replace('fo:page-width="25.4cm"', 'fo:page-width="33.866667cm"');
  const odpContent = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0"
  xmlns:presentation="urn:oasis:names:tc:opendocument:xmlns:presentation:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  office:version="1.3">
  <office:automatic-styles>
    <style:style style:name="gr1" style:family="graphic">
      <style:graphic-properties style:shrink-to-fit="true"/>
    </style:style>
    <style:style style:name="dp1" style:family="drawing-page">
      <style:drawing-page-properties presentation:visibility="visible" presentation:display-footer="true"/>
    </style:style>
    <style:style style:name="dp2" style:family="drawing-page">
      <style:drawing-page-properties presentation:visibility="hidden" presentation:display-footer="false"/>
    </style:style>
  </office:automatic-styles>
  <office:body><office:presentation>
    <presentation:footer-decl presentation:name="ftr1">Confidential Q4</presentation:footer-decl>
    <draw:page draw:name="page1" draw:master-page-name="Default" draw:style-name="dp1" presentation:use-footer-name="ftr1">
      <draw:frame draw:name="Title 1" presentation:class="title" svg:width="28cm" svg:height="3cm" svg:x="2cm" svg:y="1.2cm">
        <draw:text-box><text:p>Agenda</text:p></draw:text-box>
      </draw:frame>
      <draw:frame draw:name="Content 2" presentation:class="outline" draw:style-name="gr1" svg:width="28cm" svg:height="11cm" svg:x="2cm" svg:y="5cm">
        <draw:text-box>
          <text:list>
            <text:list-item>
              <text:p>Goals</text:p>
              <text:list>
                <text:list-item><text:p>Sub-goal</text:p></text:list-item>
              </text:list>
            </text:list-item>
            <text:list-item><text:p>Timeline</text:p></text:list-item>
          </text:list>
        </draw:text-box>
      </draw:frame>
    </draw:page>
    <draw:page draw:name="page2" draw:master-page-name="Default" draw:style-name="dp2">
      <draw:frame draw:name="Title 1" presentation:class="title" svg:width="28cm" svg:height="3cm" svg:x="2cm" svg:y="1.2cm">
        <draw:text-box><text:p>Backup Appendix</text:p></draw:text-box>
      </draw:frame>
    </draw:page>
  </office:presentation></office:body>
</office:document-content>`;
  writeOdfPkg(
    ODP_DIR,
    "p06-hidden-hf-bullets.odp",
    "application/vnd.oasis.opendocument.presentation",
    { "content.xml": { payload: odpContent, mime: "text/xml" }, "styles.xml": { payload: wideStyles, mime: "text/xml" } },
    FIXED_DT
  );
}

function buildP07(): void {
  const parts = pptxCommonParts(false);
  parts["[Content_Types].xml"] = parts["[Content_Types].xml"].replace(
    '<Override PartName="/ppt/slides/slide1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>',
    '<Override PartName="/ppt/slides/slide1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>\n' +
      '  <Override PartName="/ppt/slides/slide2.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>\n' +
      '  <Override PartName="/ppt/slides/slide3.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>\n' +
      '  <Override PartName="/ppt/presProps.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presProps+xml"/>\n' +
      '  <Override PartName="/ppt/commentAuthors.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.commentAuthors+xml"/>\n' +
      '  <Override PartName="/ppt/comments/comment1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.comments+xml"/>\n' +
      '  <Override PartName="/ppt/comments/comment2.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.comments+xml"/>'
  );
  parts["ppt/_rels/presentation.xml.rels"] = parts["ppt/_rels/presentation.xml.rels"].replace(
    '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="theme/theme1.xml"/>',
    '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="theme/theme1.xml"/>\n' +
      '  <Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide2.xml"/>\n' +
      '  <Relationship Id="rId5" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide3.xml"/>\n' +
      '  <Relationship Id="rId6" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/presProps" Target="presProps.xml"/>\n' +
      '  <Relationship Id="rId7" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/commentAuthors" Target="commentAuthors.xml"/>'
  );
  parts["ppt/presentation.xml"] = parts["ppt/presentation.xml"]
    .replace(
      '<p:sldIdLst><p:sldId id="256" r:id="rId2"/></p:sldIdLst>',
      '<p:sldIdLst><p:sldId id="256" r:id="rId2"/><p:sldId id="257" r:id="rId4"/><p:sldId id="258" r:id="rId5"/></p:sldIdLst>'
    )
    .replace(
      '<p:sldSz cx="9144000" cy="6858000" type="screen4x3"/>',
      '<p:sldSz cx="12192000" cy="6858000" type="screen16x9"/>'
    )
    .replace(
      "</p:presentation>",
      '  <p:custShowLst><p:custShow name="Executive" id="1"><p:sldLst><p:sld r:id="rId5"/><p:sld r:id="rId2"/></p:sldLst></p:custShow></p:custShowLst>\n</p:presentation>'
    );
  parts["ppt/presProps.xml"] = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:presentationPr xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:showPr loop="1" showNarration="0" useTimings="1">
    <p:present/>
    <p:custShow id="1"/>
  </p:showPr>
</p:presentationPr>`;
  parts["ppt/commentAuthors.xml"] = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:cmAuthorLst xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cmAuthor id="10" name="Ada" initials="AD" lastIdx="1" clrIdx="0"/>
  <p:cmAuthor id="20" name="Lin" initials="LN" lastIdx="1" clrIdx="1"/>
</p:cmAuthorLst>`;
  parts["ppt/slides/_rels/slide1.xml.rels"] = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/comments" Target="../comments/comment1.xml"/>
</Relationships>`;
  parts["ppt/slides/_rels/slide2.xml.rels"] = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
</Relationships>`;
  parts["ppt/slides/_rels/slide3.xml.rels"] = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/comments" Target="../comments/comment2.xml"/>
</Relationships>`;
  const makeTitleSlide = (title: string) => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
  <p:cSld>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="2" name="Title 1"/><p:cNvSpPr/><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="685800" y="457200"/><a:ext cx="10820400" cy="1143000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>${title}</a:t></a:r></a:p></p:txBody>
      </p:sp>
    </p:spTree>
  </p:cSld>
</p:sld>`;
  parts["ppt/slides/slide1.xml"] = makeTitleSlide("Intro");
  parts["ppt/slides/slide2.xml"] = makeTitleSlide("Deep Dive");
  parts["ppt/slides/slide3.xml"] = makeTitleSlide("Summary");
  parts["ppt/comments/comment1.xml"] = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:cmLst xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cm authorId="10" dt="2026-01-01T10:00:00.000" idx="1"><p:pos x="100" y="100"/><p:text>Check intro timing</p:text></p:cm>
</p:cmLst>`;
  parts["ppt/comments/comment2.xml"] = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:cmLst xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cm authorId="20" dt="2026-01-02T11:00:00.000" idx="1"><p:pos x="120" y="120"/><p:text>Add Q4 metric</p:text></p:cm>
</p:cmLst>`;
  writeDeterministicPkg(join(PPTX_DIR, "p07-comments-customshow.pptx"), parts, FIXED_DT);

  const wideStyles = odpStyles().replace('fo:page-width="25.4cm"', 'fo:page-width="33.866667cm"');
  const odpContent = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0"
  xmlns:presentation="urn:oasis:names:tc:opendocument:xmlns:presentation:1.0"
  xmlns:dc="http://purl.org/dc/elements/1.1/"
  xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  office:version="1.3">
  <office:body><office:presentation>
    <draw:page draw:name="page1" draw:master-page-name="Default">
      <office:annotation svg:x="1cm" svg:y="1cm">
        <dc:creator>Ada</dc:creator>
        <dc:date>2026-01-01T10:00:00</dc:date>
        <text:p>Check intro timing</text:p>
      </office:annotation>
      <draw:frame draw:name="Title 1" presentation:class="title" svg:width="28cm" svg:height="3cm" svg:x="2cm" svg:y="1.2cm">
        <draw:text-box><text:p>Intro</text:p></draw:text-box>
      </draw:frame>
    </draw:page>
    <draw:page draw:name="page2" draw:master-page-name="Default">
      <draw:frame draw:name="Title 1" presentation:class="title" svg:width="28cm" svg:height="3cm" svg:x="2cm" svg:y="1.2cm">
        <draw:text-box><text:p>Deep Dive</text:p></draw:text-box>
      </draw:frame>
    </draw:page>
    <draw:page draw:name="page3" draw:master-page-name="Default">
      <office:annotation svg:x="1.2cm" svg:y="1.2cm">
        <dc:creator>Lin</dc:creator>
        <dc:date>2026-01-02T11:00:00</dc:date>
        <text:p>Add Q4 metric</text:p>
      </office:annotation>
      <draw:frame draw:name="Title 1" presentation:class="title" svg:width="28cm" svg:height="3cm" svg:x="2cm" svg:y="1.2cm">
        <draw:text-box><text:p>Summary</text:p></draw:text-box>
      </draw:frame>
    </draw:page>
    <presentation:settings presentation:endless="true" presentation:full-screen="true" presentation:show="Executive">
      <presentation:show presentation:name="Executive" presentation:pages="page3,page1"/>
    </presentation:settings>
  </office:presentation></office:body>
</office:document-content>`;
  writeOdfPkg(
    ODP_DIR,
    "p07-comments-customshow.odp",
    "application/vnd.oasis.opendocument.presentation",
    { "content.xml": { payload: odpContent, mime: "text/xml" }, "styles.xml": { payload: wideStyles, mime: "text/xml" } },
    FIXED_DT
  );
}

function buildP08(): void {
  const parts = pptxCommonParts(false);
  parts["ppt/presentation.xml"] = parts["ppt/presentation.xml"].replace(
    '<p:sldSz cx="9144000" cy="6858000" type="screen4x3"/>',
    '<p:sldSz cx="12192000" cy="6858000" type="screen16x9"/>'
  );
  parts["ppt/slides/_rels/slide1.xml.rels"] = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
</Relationships>`;
  parts["ppt/slides/slide1.xml"] = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
  <p:cSld>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="2" name="Start"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="914400" y="1371600"/><a:ext cx="1828800" cy="914400"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>Start</a:t></a:r></a:p></p:txBody>
      </p:sp>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="3" name="End"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="5486400" y="2743200"/><a:ext cx="1828800" cy="914400"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>End</a:t></a:r></a:p></p:txBody>
      </p:sp>
      <p:cxnSp>
        <p:nvCxnSpPr>
          <p:cNvPr id="4" name="Conn1"/>
          <p:cNvCxnSpPr><a:stCxn id="2" idx="3"/><a:endCxn id="3" idx="1"/></p:cNvCxnSpPr>
          <p:nvPr/>
        </p:nvCxnSpPr>
        <p:spPr>
          <a:xfrm><a:off x="2743200" y="1828800"/><a:ext cx="2743200" cy="1371600"/></a:xfrm>
          <a:prstGeom prst="bentConnector3"><a:avLst/></a:prstGeom>
          <a:ln w="19050" cap="rnd">
            <a:solidFill><a:srgbClr val="1F4E79"/></a:solidFill>
            <a:prstDash val="dash"/>
            <a:tailEnd type="triangle" w="med" len="med"/>
          </a:ln>
        </p:spPr>
      </p:cxnSp>
    </p:spTree>
  </p:cSld>
</p:sld>`;
  writeDeterministicPkg(join(PPTX_DIR, "p08-connectors-lines-arrows.pptx"), parts, FIXED_DT);

  const wideStyles = odpStyles()
    .replace('fo:page-width="25.4cm"', 'fo:page-width="33.866667cm"')
    .replace(
      "</office:styles>",
      '    <draw:stroke-dash xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0" draw:name="Dash1" draw:style="rect" draw:dots1="1" draw:dots1-length="0.2cm" draw:distance="0.15cm"/>\n' +
        '    <draw:marker xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0" xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0" draw:name="Triangle" svg:viewBox="0 0 20 30" svg:d="M10 0l10 30h-20z"/>\n' +
        "  </office:styles>"
    );
  const odpContent = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  office:version="1.3">
  <office:automatic-styles>
    <style:style style:name="grConn" style:family="graphic">
      <style:graphic-properties draw:stroke="dash" draw:stroke-dash="Dash1"
        svg:stroke-width="1.5pt" svg:stroke-color="#1f4e79" svg:stroke-linecap="round"
        draw:marker-end="Triangle" draw:marker-end-width="0.3cm"/>
    </style:style>
  </office:automatic-styles>
  <office:body><office:presentation>
    <draw:page draw:name="page1" draw:master-page-name="Default">
      <draw:frame draw:id="id2" draw:name="Start" svg:width="5.08cm" svg:height="2.54cm" svg:x="2.54cm" svg:y="3.81cm">
        <draw:text-box><text:p>Start</text:p></draw:text-box>
      </draw:frame>
      <draw:frame draw:id="id3" draw:name="End" svg:width="5.08cm" svg:height="2.54cm" svg:x="15.24cm" svg:y="7.62cm">
        <draw:text-box><text:p>End</text:p></draw:text-box>
      </draw:frame>
      <draw:connector draw:style-name="grConn" draw:type="standard"
        draw:start-shape="id2" draw:end-shape="id3"
        draw:start-glue-point="1" draw:end-glue-point="3"
        svg:x1="7.62cm" svg:y1="5.08cm" svg:x2="15.24cm" svg:y2="8.89cm"/>
    </draw:page>
  </office:presentation></office:body>
</office:document-content>`;
  writeOdfPkg(
    ODP_DIR,
    "p08-connectors-lines-arrows.odp",
    "application/vnd.oasis.opendocument.presentation",
    { "content.xml": { payload: odpContent, mime: "text/xml" }, "styles.xml": { payload: wideStyles, mime: "text/xml" } },
    FIXED_DT
  );
}

function buildP09(): void {
  const parts = pptxCommonParts(false);
  parts["ppt/theme/theme1.xml"] = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="FmtScheme Theme">
  <a:themeElements>
    <a:clrScheme name="Office">
      <a:dk1><a:sysClr val="windowText" lastClr="000000"/></a:dk1>
      <a:lt1><a:sysClr val="window" lastClr="FFFFFF"/></a:lt1>
      <a:dk2><a:srgbClr val="1F497D"/></a:dk2>
      <a:lt2><a:srgbClr val="EEECE1"/></a:lt2>
      <a:accent1><a:srgbClr val="4F81BD"/></a:accent1>
      <a:accent2><a:srgbClr val="C0504D"/></a:accent2>
      <a:accent3><a:srgbClr val="9BBB59"/></a:accent3>
      <a:accent4><a:srgbClr val="8064A2"/></a:accent4>
      <a:accent5><a:srgbClr val="4BACC6"/></a:accent5>
      <a:accent6><a:srgbClr val="F79646"/></a:accent6>
      <a:hlink><a:srgbClr val="0000FF"/></a:hlink>
      <a:folHlink><a:srgbClr val="800080"/></a:folHlink>
    </a:clrScheme>
    <a:fontScheme name="Office">
      <a:majorFont><a:latin typeface="Liberation Sans"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont>
      <a:minorFont><a:latin typeface="Liberation Sans"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont>
    </a:fontScheme>
    <a:fmtScheme name="Office">
      <a:fillStyleLst>
        <a:solidFill><a:schemeClr val="phClr"/></a:solidFill>
        <a:solidFill><a:schemeClr val="phClr"><a:tint val="65000"/></a:schemeClr></a:solidFill>
        <a:gradFill rotWithShape="1"><a:gsLst><a:gs pos="0"><a:schemeClr val="phClr"/></a:gs><a:gs pos="100000"><a:schemeClr val="phClr"><a:shade val="75000"/></a:schemeClr></a:gs></a:gsLst><a:lin ang="5400000" scaled="0"/></a:gradFill>
      </a:fillStyleLst>
      <a:lnStyleLst>
        <a:ln w="9525"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln>
        <a:ln w="19050"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln>
        <a:ln w="28575"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln>
      </a:lnStyleLst>
      <a:effectStyleLst>
        <a:effectStyle><a:effectLst/></a:effectStyle>
        <a:effectStyle><a:effectLst/></a:effectStyle>
        <a:effectStyle><a:effectLst/></a:effectStyle>
      </a:effectStyleLst>
      <a:bgFillStyleLst>
        <a:solidFill><a:schemeClr val="phClr"/></a:solidFill>
        <a:solidFill><a:schemeClr val="phClr"><a:tint val="40000"/></a:schemeClr></a:solidFill>
        <a:solidFill><a:schemeClr val="phClr"><a:shade val="85000"/></a:schemeClr></a:solidFill>
      </a:bgFillStyleLst>
    </a:fmtScheme>
  </a:themeElements>
</a:theme>`;
  parts["ppt/slides/_rels/slide1.xml.rels"] = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
</Relationships>`;
  parts["ppt/slides/slide1.xml"] = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
  <p:cSld>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="2" name="FmtFill2"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
        <p:spPr>
          <a:xfrm><a:off x="914400" y="914400"/><a:ext cx="2743200" cy="1371600"/></a:xfrm>
          <a:custGeom>
            <a:avLst/><a:gdLst/><a:ahLst/><a:cxnLst/><a:rect l="l" t="t" r="r" b="b"/>
            <a:pathLst><a:path w="100" h="100"><a:moveTo><a:pt x="0" y="0"/></a:moveTo><a:lnTo><a:pt x="100" y="0"/></a:lnTo><a:lnTo><a:pt x="50" y="100"/></a:lnTo><a:close/></a:path></a:pathLst>
          </a:custGeom>
        </p:spPr>
        <p:style>
          <a:lnRef idx="1"><a:sysClr val="windowText"/></a:lnRef>
          <a:fillRef idx="2"><a:schemeClr val="accent1"/></a:fillRef>
          <a:effectRef idx="0"><a:schemeClr val="accent1"/></a:effectRef>
          <a:fontRef idx="minor"><a:schemeClr val="dk1"/></a:fontRef>
        </p:style>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>FmtFill2</a:t></a:r></a:p></p:txBody>
      </p:sp>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="3" name="BgFill1001"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
        <p:spPr>
          <a:xfrm><a:off x="4572000" y="914400"/><a:ext cx="2743200" cy="1371600"/></a:xfrm>
          <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
        </p:spPr>
        <p:style>
          <a:lnRef idx="2"><a:schemeClr val="accent2"/></a:lnRef>
          <a:fillRef idx="1001"><a:schemeClr val="lt2"/></a:fillRef>
          <a:effectRef idx="1"><a:schemeClr val="accent2"/></a:effectRef>
          <a:fontRef idx="minor"><a:schemeClr val="dk1"/></a:fontRef>
        </p:style>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>BgFill1001</a:t></a:r></a:p></p:txBody>
      </p:sp>
    </p:spTree>
  </p:cSld>
</p:sld>`;
  writeDeterministicPkg(join(PPTX_DIR, "p09-fmtscheme-sysclr-geom.pptx"), parts, FIXED_DT);

  const odpContent = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  office:version="1.3">
  <office:automatic-styles>
    <style:style style:name="grFmt" style:family="graphic">
      <style:graphic-properties draw:fill="solid" draw:fill-color="#8ab0d8" svg:stroke-color="#000000" svg:stroke-width="0.75pt"/>
    </style:style>
    <style:style style:name="grBg" style:family="graphic">
      <style:graphic-properties draw:fill="solid" draw:fill-color="#eeece1" svg:stroke-color="#c0504d" svg:stroke-width="1.5pt"/>
    </style:style>
  </office:automatic-styles>
  <office:body><office:presentation>
    <draw:page draw:name="page1" draw:master-page-name="Default">
      <draw:custom-shape draw:name="FmtFill2" draw:style-name="grFmt" svg:width="7.62cm" svg:height="3.81cm" svg:x="2.54cm" svg:y="2.54cm">
        <text:p>FmtFill2</text:p>
        <draw:enhanced-geometry svg:viewBox="0 0 100 100" draw:enhanced-path="M 0 0 L 100 0 L 50 100 Z"/>
      </draw:custom-shape>
      <draw:custom-shape draw:name="BgFill1001" draw:style-name="grBg" svg:width="7.62cm" svg:height="3.81cm" svg:x="12.7cm" svg:y="2.54cm">
        <text:p>BgFill1001</text:p>
        <draw:enhanced-geometry svg:viewBox="0 0 21600 21600" draw:type="rectangle" draw:enhanced-path="M 0 0 L 21600 0 21600 21600 0 21600 Z"/>
      </draw:custom-shape>
    </draw:page>
  </office:presentation></office:body>
</office:document-content>`;
  writeOdfPkg(
    ODP_DIR,
    "p09-fmtscheme-sysclr-geom.odp",
    "application/vnd.oasis.opendocument.presentation",
    { "content.xml": { payload: odpContent, mime: "text/xml" }, "styles.xml": { payload: odpStyles(), mime: "text/xml" } },
    FIXED_DT
  );
}

function buildDynamicArrayAndXlfn(): void {
  const ct = `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/xl/metadata.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheetMetadata+xml"/>
</Types>`;
  const rootRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;
  const wbRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sheetMetadata" Target="metadata.xml"/>
</Relationships>`;
  const wb = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets>
</workbook>`;
  const metadata = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<metadata xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"
  xmlns:xda="http://schemas.microsoft.com/office/spreadsheetml/2017/dynamicarray">
  <metadataTypes count="1">
    <metadataType name="XLDAPR" minSupportedVersion="120000" copy="1" pasteAll="1" pasteValues="1" merge="1" splitFirst="1" rowColShift="1" clearFormats="1" clearComments="1" assign="1" coerce="1" cellMeta="1"/>
  </metadataTypes>
  <futureMetadata name="XLDAPR" count="1">
    <bk>
      <extLst>
        <ext uri="{BDBB8CDC-FA1E-496E-A857-3C3F30C029C3}">
          <xda:dynamicArrayProperties fDynamic="1" fCollapsed="0"/>
        </ext>
      </extLst>
    </bk>
  </futureMetadata>
  <cellMetadata count="1">
    <bk><rc t="1" v="0"/></bk>
  </cellMetadata>
</metadata>`;
  const sheet1 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>
    <row r="1">
      <c r="A1" t="s"><v>0</v></c>
      <c r="B1"><v>10</v></c>
      <c r="C1" t="s"><v>1</v></c>
      <c r="D1" cm="1"><f t="array" ref="D1:D2">B1:B2*1</f><v>10</v></c>
      <c r="E1"><f>_xlfn.XLOOKUP(C1,A1:A2,B1:B2)</f><v>20</v></c>
    </row>
    <row r="2">
      <c r="A2" t="s"><v>1</v></c>
      <c r="B2"><v>20</v></c>
      <c r="D2"><v>20</v></c>
    </row>
  </sheetData>
</worksheet>`;
  writeDeterministicPkg(
    join(XLSX_DIR, "dynamic-array-and-xlfn.xlsx"),
    {
      "[Content_Types].xml": ct,
      "_rels/.rels": rootRels,
      "xl/_rels/workbook.xml.rels": wbRels,
      "xl/workbook.xml": wb,
      "xl/sharedStrings.xml": sharedStrings(["Alpha", "Beta"]),
      "xl/styles.xml": xlsxStylesDefault(),
      "xl/metadata.xml": metadata,
      "xl/worksheets/sheet1.xml": sheet1,
    },
    FIXED_DT
  );

  const odsContent = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:of="urn:oasis:names:tc:opendocument:xmlns:of:1.2"
  office:version="1.3">
  <office:body><office:spreadsheet>
    <table:table table:name="Sheet1">
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p>Alpha</text:p></table:table-cell>
        <table:table-cell office:value-type="float" office:value="10"><text:p>10</text:p></table:table-cell>
        <table:table-cell office:value-type="string"><text:p>Beta</text:p></table:table-cell>
        <table:table-cell table:formula="of:=[.B1:.B2]*1" office:value-type="float" office:value="10"><text:p>10</text:p></table:table-cell>
        <table:table-cell table:formula="of:=[.D1]" office:value-type="float" office:value="20"><text:p>20</text:p></table:table-cell>
      </table:table-row>
      <table:table-row>
        <table:table-cell office:value-type="string"><text:p>Beta</text:p></table:table-cell>
        <table:table-cell office:value-type="float" office:value="20"><text:p>20</text:p></table:table-cell>
        <table:table-cell/>
        <table:table-cell office:value-type="float" office:value="20"><text:p>20</text:p></table:table-cell>
        <table:table-cell/>
      </table:table-row>
    </table:table>
  </office:spreadsheet></office:body>
</office:document-content>`;
  writeOdfPkg(
    ODS_DIR,
    "dynamic-array-and-xlfn.ods",
    "application/vnd.oasis.opendocument.spreadsheet",
    { "content.xml": { payload: odsContent, mime: "text/xml" } },
    FIXED_DT
  );
}

function buildOpenFormulaEvalAnd3d(): void {
  const odsContent = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:dc="http://purl.org/dc/elements/1.1/"
  xmlns:of="urn:oasis:names:tc:opendocument:xmlns:of:1.2"
  office:version="1.3">
  <office:body><office:spreadsheet>
    <table:tracked-changes table:track-changes="true">
      <table:cell-content-change table:id="ct1" table:acceptance-state="accepted">
        <table:cell-address table:column="0" table:row="0" table:table="0"/>
        <office:change-info>
          <dc:creator>Reviewer</dc:creator>
          <dc:date>2026-01-01T00:00:00</dc:date>
        </office:change-info>
        <table:previous>
          <table:change-track-table-cell office:value-type="float" office:value="5"/>
        </table:previous>
      </table:cell-content-change>
    </table:tracked-changes>
    <table:table table:name="Sheet1">
      <table:table-row>
        <table:table-cell office:value-type="float" office:value="10"><text:p>10</text:p></table:table-cell>
        <table:table-cell/>
        <table:table-cell table:formula="of:=SUM([.A1:Sheet2.A1])" office:value-type="float" office:value="35"><text:p>35</text:p></table:table-cell>
        <table:table-cell table:formula="of:=IF([.B1]=0;1;0)" office:value-type="float" office:value="1"><text:p>1</text:p></table:table-cell>
      </table:table-row>
    </table:table>
    <table:table table:name="Sheet2">
      <table:table-row>
        <table:table-cell office:value-type="float" office:value="25"><text:p>25</text:p></table:table-cell>
      </table:table-row>
    </table:table>
  </office:spreadsheet></office:body>
</office:document-content>`;
  writeOdfPkg(
    ODS_DIR,
    "openformula-eval-and-3d.ods",
    "application/vnd.oasis.opendocument.spreadsheet",
    { "content.xml": { payload: odsContent, mime: "text/xml" } },
    FIXED_DT
  );

  const ct = `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`;
  const rootRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;
  const wbRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>
  <Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;
  const wb = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="Sheet1" sheetId="1" r:id="rId1"/>
    <sheet name="Sheet2" sheetId="2" r:id="rId2"/>
  </sheets>
</workbook>`;
  const sheet1 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>
    <row r="1">
      <c r="A1"><v>10</v></c>
      <c r="C1"><f>SUM(A1,Sheet2!A1)</f><v>35</v></c>
      <c r="D1"><f>IF(B1=0,1,0)</f><v>1</v></c>
    </row>
  </sheetData>
</worksheet>`;
  const sheet2 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>
    <row r="1"><c r="A1"><v>25</v></c></row>
  </sheetData>
</worksheet>`;
  writeDeterministicPkg(
    join(XLSX_DIR, "openformula-eval-and-3d.xlsx"),
    {
      "[Content_Types].xml": ct,
      "_rels/.rels": rootRels,
      "xl/_rels/workbook.xml.rels": wbRels,
      "xl/workbook.xml": wb,
      "xl/sharedStrings.xml": sharedStrings([]),
      "xl/styles.xml": xlsxStylesDefault(),
      "xl/worksheets/sheet1.xml": sheet1,
      "xl/worksheets/sheet2.xml": sheet2,
    },
    FIXED_DT
  );
}

function buildPresetGuidesAndEffects(): void {
  const parts = pptxCommonParts(false);
  parts["ppt/slides/_rels/slide1.xml.rels"] = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
</Relationships>`;
  parts["ppt/slides/slide1.xml"] = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
  <p:cSld>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="2" name="RoundedShadow"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
        <p:spPr>
          <a:xfrm><a:off x="914400" y="914400"/><a:ext cx="3200400" cy="1600200"/></a:xfrm>
          <a:prstGeom prst="roundRect"><a:avLst><a:gd name="adj" fmla="val 25000"/></a:avLst></a:prstGeom>
          <a:solidFill><a:srgbClr val="4F81BD"/></a:solidFill>
          <a:effectLst>
            <a:outerShdw blurRad="50800" dist="38100" dir="2700000" algn="tl" rotWithShape="0">
              <a:srgbClr val="000000"><a:alpha val="40000"/></a:srgbClr>
            </a:outerShdw>
          </a:effectLst>
        </p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>RoundedShadow</a:t></a:r></a:p></p:txBody>
      </p:sp>
      <p:grpSp>
        <p:nvGrpSpPr><p:cNvPr id="3" name="TransformedGroup"/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
        <p:grpSpPr><a:xfrm rot="1800000"><a:off x="4572000" y="914400"/><a:ext cx="3657600" cy="2743200"/><a:chOff x="0" y="0"/><a:chExt cx="3657600" cy="2743200"/></a:xfrm></p:grpSpPr>
        <p:sp>
          <p:nvSpPr><p:cNvPr id="4" name="GroupedChild"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
          <p:spPr>
            <a:xfrm flipH="1"><a:off x="457200" y="457200"/><a:ext cx="2743200" cy="1371600"/></a:xfrm>
            <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
            <a:solidFill><a:srgbClr val="C0504D"/></a:solidFill>
          </p:spPr>
          <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>GroupedBox</a:t></a:r></a:p></p:txBody>
        </p:sp>
      </p:grpSp>
    </p:spTree>
  </p:cSld>
</p:sld>`;
  writeDeterministicPkg(join(PPTX_DIR, "preset-guides-and-effects.pptx"), parts, FIXED_DT);

  const odpPreset = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  office:version="1.3">
  <office:automatic-styles>
    <style:style style:name="grRounded" style:family="graphic">
      <style:graphic-properties draw:fill="solid" draw:fill-color="#4f81bd" svg:stroke-color="#1f497d" draw:shadow="visible"/>
    </style:style>
    <style:style style:name="grGroupChild" style:family="graphic">
      <style:graphic-properties draw:fill="solid" draw:fill-color="#c0504d" svg:stroke-color="#802020"/>
    </style:style>
  </office:automatic-styles>
  <office:body><office:presentation>
    <draw:page draw:name="page1" draw:master-page-name="Default">
      <draw:custom-shape draw:name="RoundedShadow" draw:style-name="grRounded" svg:width="8.89cm" svg:height="4.44cm" svg:x="2.54cm" svg:y="2.54cm">
        <text:p>RoundedShadow</text:p>
        <draw:enhanced-geometry svg:viewBox="0 0 21600 21600" draw:type="round-rectangle" draw:modifiers="5400" draw:enhanced-path="M 5400 0 L 16200 0 Q 21600 0 21600 5400 L 21600 16200 Q 21600 21600 16200 21600 L 5400 21600 Q 0 21600 0 16200 L 0 5400 Q 0 0 5400 0 Z"/>
      </draw:custom-shape>
      <draw:g draw:name="TransformedGroup" svg:x="12.7cm" svg:y="2.54cm" draw:transform="rotate (20)">
        <draw:custom-shape draw:name="GroupedChild" draw:style-name="grGroupChild" svg:width="7.62cm" svg:height="3.81cm" svg:x="1.27cm" svg:y="1.27cm">
          <text:p>GroupedBox</text:p>
          <draw:enhanced-geometry svg:viewBox="0 0 21600 21600" draw:type="rectangle" draw:enhanced-path="M 0 0 L 21600 0 21600 21600 0 21600 Z"/>
        </draw:custom-shape>
      </draw:g>
    </draw:page>
  </office:presentation></office:body>
</office:document-content>`;
  writeOdfPkg(
    ODP_DIR,
    "preset-guides-and-effects.odp",
    "application/vnd.oasis.opendocument.presentation",
    { "content.xml": { payload: odpPreset, mime: "text/xml" }, "styles.xml": { payload: odpStyles(), mime: "text/xml" } },
    FIXED_DT
  );
}

function buildCustomShapeEquations3d(): void {
  const odpContent = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0"
  xmlns:dr3d="urn:oasis:names:tc:opendocument:xmlns:dr3d:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  office:version="1.3">
  <office:automatic-styles>
    <style:style style:name="grShape" style:family="graphic">
      <style:graphic-properties draw:fill="solid" draw:fill-color="#4f81bd" svg:stroke-color="#1f497d" svg:stroke-width="1pt"/>
    </style:style>
    <style:style style:name="gr3dCube" style:family="graphic">
      <style:graphic-properties draw:fill="solid" draw:fill-color="#c0504d" svg:stroke-color="#802020" dr3d:normals-kind="flat"/>
    </style:style>
  </office:automatic-styles>
  <office:body><office:presentation>
    <draw:page draw:name="page1" draw:master-page-name="Default">
      <draw:custom-shape draw:name="ParametricBox" draw:style-name="grShape" svg:width="8cm" svg:height="5cm" svg:x="2.5cm" svg:y="3cm">
        <text:p>Parametric</text:p>
        <draw:enhanced-geometry svg:viewBox="0 0 21600 21600" draw:type="non-primitive" draw:modifiers="5400" draw:enhanced-path="M ?x0 0 L 21600 0 21600 21600 0 21600 Z">
          <draw:equation draw:name="x0" draw:formula="if($0-10800,10800,$0)"/>
          <draw:handle draw:handle-position="$0 0" draw:handle-range-x-minimum="0" draw:handle-range-x-maximum="10800"/>
        </draw:enhanced-geometry>
      </draw:custom-shape>
      <dr3d:scene svg:width="8cm" svg:height="8cm" svg:x="13cm" svg:y="3cm"
        dr3d:vrp="(0 0 1000)" dr3d:vpn="(0 0 1)" dr3d:vup="(0 1 0)"
        dr3d:projection="perspective" dr3d:distance="10cm" dr3d:focal-length="10cm"
        dr3d:shadow-slant="0" dr3d:shade-mode="gouraud" dr3d:ambient-color="#666666" dr3d:lighting-mode="true">
        <dr3d:light dr3d:diffuse-color="#ffffff" dr3d:direction="(0.5 0.5 1)" dr3d:enabled="true" dr3d:specular="true"/>
        <dr3d:cube dr3d:style-name="gr3dCube" dr3d:min-edge="(-1500 -1500 -1500)" dr3d:max-edge="(1500 1500 1500)"/>
      </dr3d:scene>
    </draw:page>
  </office:presentation></office:body>
</office:document-content>`;
  writeOdfPkg(
    ODP_DIR,
    "custom-shape-equations-3d.odp",
    "application/vnd.oasis.opendocument.presentation",
    { "content.xml": { payload: odpContent, mime: "text/xml" }, "styles.xml": { payload: odpStyles(), mime: "text/xml" } },
    FIXED_DT
  );

  const parts = pptxCommonParts(false);
  parts["ppt/slides/_rels/slide1.xml.rels"] = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
</Relationships>`;
  parts["ppt/slides/slide1.xml"] = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
  <p:cSld>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="2" name="ParametricBox"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
        <p:spPr>
          <a:xfrm><a:off x="914400" y="914400"/><a:ext cx="3200400" cy="2000260"/></a:xfrm>
          <a:custGeom>
            <a:avLst><a:gd name="adj" fmla="val 5400"/></a:avLst>
            <a:gdLst><a:gd name="x0" fmla="if mod adj 10800 10800 adj"/></a:gdLst>
            <a:ahLst><a:ah xy="0 adj" pos="l t"/></a:ahLst>
            <a:rect l="0" t="0" r="r" b="b"/>
            <a:pathLst><a:path w="21600" h="21600"><a:moveTo><a:pt x="x0" y="0"/></a:moveTo><a:lnTo><a:pt x="21600" y="0"/></a:lnTo><a:lnTo><a:pt x="21600" y="21600"/></a:lnTo><a:lnTo><a:pt x="0" y="21600"/></a:lnTo><a:close/></a:path></a:pathLst>
          </a:custGeom>
          <a:solidFill><a:srgbClr val="4F81BD"/></a:solidFill>
          <a:ln><a:solidFill><a:srgbClr val="1F497D"/></a:solidFill></a:ln>
        </p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>Parametric</a:t></a:r></a:p></p:txBody>
      </p:sp>
    </p:spTree>
  </p:cSld>
</p:sld>`;
  writeDeterministicPkg(join(PPTX_DIR, "custom-shape-equations-3d.pptx"), parts, FIXED_DT);
}

buildS01();
buildS02();
buildS03();
buildS04();
buildS05();
buildS06();
buildS07();
buildS08();
buildS09();
buildS10();
buildP01();
buildP02();
buildP03();
buildP04();
buildP05();
buildP06();
buildP07();
buildP08();
buildP09();
buildDynamicArrayAndXlfn();
buildOpenFormulaEvalAnd3d();
buildPresetGuidesAndEffects();
buildCustomShapeEquations3d();
console.log("wrote s01..s10 XLSX+ODS, p01..p09 PPTX+ODP, and Wave 6B fixtures");
