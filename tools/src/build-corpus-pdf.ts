import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  auditPdfBuffer,
  buildPdf,
  deflateZlibSync,
  makeSimplePdf,
  textShow,
  type PdfObjectInput,
} from "./lib/pdf.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");
const PDF_DIR = join(ROOT, "corpus", "pdf");

function streamBody(data: Buffer, flate: boolean): string {
  const payload = flate ? deflateZlibSync(data) : data;
  const filter = flate ? " /Filter /FlateDecode" : "";
  return `<< /Length ${payload.length}${filter} >>\nstream\n${payload.toString("latin1")}\nendstream`;
}

function writeFixture(name: string, buf: Buffer): void {
  auditPdfBuffer(buf, name);
  writeFileSync(join(PDF_DIR, name), buf);
}

function d01SyntaxXref(): Buffer {
  return makeSimplePdf({
    version: "1.7",
    info: { Title: "d01-syntax-xref", Creator: "office-format-facts" },
    pages: [{ content: textShow("PDF Syntax Xref") }],
  });
}

function d02PagesBoxes(): Buffer {
  return makeSimplePdf({
    version: "1.7",
    pages: [
      {
        mediaBox: [0, 0, 612, 792],
        cropBox: [36, 36, 576, 756],
        content: textShow("Page One"),
      },
      {
        mediaBox: [0, 0, 595, 842],
        rotate: 90,
        content: textShow("Page Two"),
      },
    ],
  });
}

function d03GraphicsCtm(): Buffer {
  const content =
    "1 0 0 rg\n" +
    "q 1 0 0 1 0 0 cm\n" +
    "0 0 612 792 re f\n" +
    "Q\n" +
    textShow("Graphics CTM");
  return makeSimplePdf({ version: "1.7", pages: [{ content }] });
}

function d04FontsEncoding(): Buffer {
  const content =
    "BT\n" +
    "/F1 24 Tf\n72 720 Td (Fonts Encoding) Tj\n" +
    "/F2 18 Tf\n0 -28 Td (Courier line) Tj\n" +
    "ET";
  return makeSimplePdf({
    version: "1.7",
    secondFont: "Courier",
    pages: [{ content }],
  });
}

function d05TextOperators(): Buffer {
  const content =
    "BT\n" +
    "/F1 24 Tf\n" +
    "0 Tc 0 Tw\n" +
    "1 0 0 1 72 720 Tm\n" +
    "0 0 Td\n" +
    "[(Text Operators)] TJ\n" +
    "ET";
  return makeSimplePdf({ version: "1.7", pages: [{ content }] });
}

function d06ColorsTransparency(): Buffer {
  const gsId = 20;
  const content =
    "/Gs1 gs\n" +
    "1 0 0 rg\n" +
    "100 500 200 80 re f\n" +
    textShow("Colors Alpha");
  return makeSimplePdf({
    version: "1.7",
    pages: [
      {
        content,
        resourceExtra: `/ExtGState << /Gs1 ${gsId} 0 R >>`,
      },
    ],
    extraObjects: [{ id: gsId, body: "<< /Type /ExtGState /ca 0.5 >>" }],
  });
}

function d07StreamsFiltersImages(): Buffer {
  const imgBytes = Buffer.from([
    0xff, 0x00, 0x00, 0xff, 0x00, 0x00, 0xff, 0x00, 0x00, 0xff, 0x00, 0x00,
  ]);
  const imgId = 15;
  const content =
    "q 48 0 0 48 72 600 cm /Im1 Do Q\n" + textShow("Streams Filters");
  const streamData = streamBody(Buffer.from(content, "latin1"), true);
  const objects: PdfObjectInput[] = [
    { id: 1, body: "<< /Type /Catalog /Pages 2 0 R >>" },
    { id: 2, body: "<< /Type /Pages /Kids [3 0 R] /Count 1 >>" },
    {
      id: 3,
      body:
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] " +
        `/Resources << /Font << /F1 5 0 R >> /XObject << /Im1 ${imgId} 0 R >> >> ` +
        "/Contents 4 0 R >>",
    },
    { id: 4, body: streamData },
    { id: 5, body: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>" },
    {
      id: imgId,
      body:
        `<< /Type /XObject /Subtype /Image /Width 2 /Height 2 /ColorSpace /DeviceRGB ` +
        `/BitsPerComponent 8 /Length ${imgBytes.length} >>\nstream\n` +
        `${imgBytes.toString("latin1")}\nendstream`,
    },
  ];
  return buildPdf({ version: "1.7", objects, rootId: 1 });
}

function d08AnnotationsNavigation(): Buffer {
  return makeSimplePdf({
    version: "1.7",
    pages: [{ content: textShow("Annotations Links") }],
    outlines: [{ title: "Bookmark", pageIndex: 0 }],
    links: [{ pageIndex: 0, rect: [72, 680, 200, 710], uri: "https://example.com/pdf" }],
  });
}

function d09FormsSecurity(): Buffer {
  return makeSimplePdf({
    version: "1.7",
    pages: [{ content: textShow("Forms Field") }],
    fields: [{ name: "SampleField", value: "Sample", rect: [72, 600, 300, 630] }],
  });
}

function d10TaggedStructure(): Buffer {
  const marked =
    "/P << /MCID 0 >> BDC\n" +
    "BT\n/F1 24 Tf\n72 720 Td (Tagged Structure) Tj\nET\n" +
    "EMC";
  const content = streamBody(Buffer.from(marked, "latin1"), false);
  const objects: PdfObjectInput[] = [
    {
      id: 1,
      body:
        "<< /Type /Catalog /Pages 2 0 R /MarkInfo << /Marked true >> " +
        "/StructTreeRoot 6 0 R >>",
    },
    { id: 2, body: "<< /Type /Pages /Kids [3 0 R] /Count 1 >>" },
    {
      id: 3,
      body:
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] " +
        "/Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
    },
    { id: 4, body: content },
    { id: 5, body: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>" },
    { id: 6, body: "<< /Type /StructTreeRoot /K [7 0 R] /ParentTree << /Nums [0 7 0 R] >> >>" },
    { id: 7, body: "<< /Type /StructElem /S /P /P 3 0 R /K [0] >>" },
  ];
  return buildPdf({ version: "2.0", objects, rootId: 1 });
}

function d11LexicalLinearization(): Buffer {
  // Exercises comments, octal escapes (\114 = 'L'), balanced parens, hex string, and #31 name escaping (/F#31 = /F1).
  const content =
    "% comment before text object\n" +
    "BT\n" +
    "/F#31 20 Tf\n" +
    "72 720 Td (\\114exical (Rules) ) Tj\n" +
    "<486578> Tj\n" +
    "ET";
  return makeSimplePdf({
    version: "1.7",
    info: { Title: "d11-lexical-linearization", Creator: "office-format-facts" },
    pages: [{ content }],
  });
}

function d12PathsExtGState(): Buffer {
  const gsId = 20;
  const content =
    "q\n" +
    "/GsPath gs\n" +
    "0 0 0 RG 0.8 0.9 1 rg\n" +
    "72 520 120 80 re 92 540 80 40 re f*\n" +
    "240 520 m 300 600 l 360 520 l h S\n" +
    "Q\n" +
    textShow("Paths ExtGState");
  return makeSimplePdf({
    version: "1.7",
    pages: [
      {
        content,
        resourceExtra: `/ExtGState << /GsPath ${gsId} 0 R >>`,
      },
    ],
    extraObjects: [
      {
        id: gsId,
        body: "<< /Type /ExtGState /LW 2 /LC 1 /LJ 0 /ML 10 /D [[4 2] 0] /TK true >>",
      },
    ],
  });
}

function d13Type3Encodings(): Buffer {
  const charProc = streamBody(Buffer.from("600 0 0 0 500 700 d1\n0 0 500 700 re f", "latin1"), false);
  const content =
    "BT\n" +
    "/F1 20 Tf\n72 720 Td (Type3 Encodings) Tj\n" +
    "/F3 24 Tf\n72 660 Td (A) Tj\n" +
    "ET";
  const contentStream = streamBody(Buffer.from(content, "latin1"), false);
  const objects: PdfObjectInput[] = [
    { id: 1, body: "<< /Type /Catalog /Pages 2 0 R >>" },
    { id: 2, body: "<< /Type /Pages /Kids [3 0 R] /Count 1 >>" },
    {
      id: 3,
      body:
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] " +
        "/Resources << /Font << /F1 5 0 R /F3 6 0 R >> >> /Contents 4 0 R >>",
    },
    { id: 4, body: contentStream },
    { id: 5, body: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>" },
    {
      id: 6,
      body:
        "<< /Type /Font /Subtype /Type3 /FontBBox [0 0 500 700] /FontMatrix [0.001 0 0 0.001 0 0] " +
        "/CharProcs << /A 7 0 R >> /Encoding << /Type /Encoding /Differences [65 /A] >> " +
        "/FirstChar 65 /LastChar 65 /Widths [600] >>",
    },
    { id: 7, body: charProc },
  ];
  return buildPdf({ version: "1.7", objects, rootId: 1 });
}

function d14ActionsTransitionsMeasure(): Buffer {
  const content = streamBody(Buffer.from(textShow("Actions Transitions Measure"), "latin1"), false);
  const objects: PdfObjectInput[] = [
    {
      id: 1,
      body:
        "<< /Type /Catalog /Pages 2 0 R " +
        "/OpenAction << /Type /Action /S /Named /N /FirstPage >> >>",
    },
    { id: 2, body: "<< /Type /Pages /Kids [3 0 R] /Count 1 >>" },
    {
      id: 3,
      body:
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] " +
        "/Trans << /Type /Trans /S /Dissolve /D 1.5 >> /Dur 5 " +
        "/VP [<< /Type /Viewport /BBox [0 0 612 792] /Name (Plan) " +
        "/Measure << /Type /Measure /Subtype /RL /R (1 in = 10 ft) " +
        "/X [<< /Type /NumberFormat /U (ft) /C 0.138889 /D 100 >>] " +
        "/D [<< /Type /NumberFormat /U (ft) /C 0.138889 /D 100 >>] " +
        "/A [<< /Type /NumberFormat /U (sq ft) /C 0.019290 /D 100 >>] >> >>] " +
        "/Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
    },
    { id: 4, body: content },
    { id: 5, body: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>" },
  ];
  return buildPdf({ version: "1.7", objects, rootId: 1 });
}

function d15MultimediaPortfoliosProfiles(): Buffer {
  const xmp =
    "<?xpacket begin='' id='W5M0MpCehiHzreSzNTczkc9d'?>" +
    "<x:xmpmeta xmlns:x='adobe:ns:meta/'><rdf:RDF xmlns:rdf='http://www.w3.org/1999/02/22-rdf-syntax-ns#'>" +
    "<rdf:Description rdf:about='' xmlns:dc='http://purl.org/dc/elements/1.1/'>" +
    "<dc:title><rdf:Alt><rdf:li xml:lang='x-default'>PDF Profiles Fixture</rdf:li></rdf:Alt></dc:title>" +
    "</rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end='w'?>";
  const xmpStream =
    `<< /Type /Metadata /Subtype /XML /Length ${Buffer.from(xmp, "utf8").length} >>\nstream\n${xmp}\nendstream`;
  const content = streamBody(Buffer.from(textShow("Profiles Portfolio Metadata"), "latin1"), false);
  const objects: PdfObjectInput[] = [
    {
      id: 1,
      body:
        "<< /Type /Catalog /Pages 2 0 R /Lang (en-US) /MarkInfo << /Marked true >> " +
        "/ViewerPreferences << /DisplayDocTitle true >> " +
        "/Collection << /Type /Collection /View /D >> " +
        "/OutputIntents [<< /Type /OutputIntent /S /GTS_PDFA1 /OutputConditionIdentifier (sRGB) >>] " +
        "/Metadata 6 0 R >>",
    },
    { id: 2, body: "<< /Type /Pages /Kids [3 0 R] /Count 1 >>" },
    {
      id: 3,
      body:
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /TrimBox [0 0 612 792] " +
        "/Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
    },
    { id: 4, body: content },
    { id: 5, body: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>" },
    { id: 6, body: xmpStream },
  ];
  return buildPdf({ version: "2.0", objects, rootId: 1 });
}

function main(): void {
  mkdirSync(PDF_DIR, { recursive: true });
  const fixtures: Array<[string, () => Buffer]> = [
    ["d01-syntax-xref.pdf", d01SyntaxXref],
    ["d02-pages-boxes.pdf", d02PagesBoxes],
    ["d03-graphics-ctm.pdf", d03GraphicsCtm],
    ["d04-fonts-encoding.pdf", d04FontsEncoding],
    ["d05-text-operators.pdf", d05TextOperators],
    ["d06-colors-transparency.pdf", d06ColorsTransparency],
    ["d07-streams-filters-images.pdf", d07StreamsFiltersImages],
    ["d08-annotations-navigation.pdf", d08AnnotationsNavigation],
    ["d09-forms-security.pdf", d09FormsSecurity],
    ["d10-tagged-structure.pdf", d10TaggedStructure],
    ["d11-lexical-linearization.pdf", d11LexicalLinearization],
    ["d12-paths-extgstate.pdf", d12PathsExtGState],
    ["d13-type3-encodings.pdf", d13Type3Encodings],
    ["d14-actions-transitions-measure.pdf", d14ActionsTransitionsMeasure],
    ["d15-multimedia-portfolios-profiles.pdf", d15MultimediaPortfoliosProfiles],
  ];
  for (const [name, build] of fixtures) {
    const buf = build();
    writeFixture(name, buf);
    console.log(`Wrote ${name} (${buf.length} bytes)`);
  }
}

main();