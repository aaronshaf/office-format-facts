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

function d16AnnotationSubtypes(): Buffer {
  const content = streamBody(Buffer.from(textShow("Annotation Subtypes"), "latin1"), false);
  const objects: PdfObjectInput[] = [
    { id: 1, body: "<< /Type /Catalog /Pages 2 0 R >>" },
    { id: 2, body: "<< /Type /Pages /Kids [3 0 R] /Count 1 >>" },
    {
      id: 3,
      body:
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] " +
        "/Annots [6 0 R 7 0 R 8 0 R] " +
        "/Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
    },
    { id: 4, body: content },
    { id: 5, body: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>" },
    {
      id: 6,
      body:
        "<< /Type /Annot /Subtype /Highlight /Rect [72 710 280 740] " +
        "/QuadPoints [72 740 280 740 72 710 280 710] /C [1 1 0] /F 4 >>",
    },
    {
      id: 7,
      body:
        "<< /Type /Annot /Subtype /Line /Rect [72 640 300 660] /L [72 650 300 650] " +
        "/LE [/None /ClosedArrow] /BS << /W 2 /S /S >> /F 4 >>",
    },
    {
      id: 8,
      body:
        "<< /Type /Annot /Subtype /Stamp /Rect [72 560 200 600] /Name /Approved /F 4 >>",
    },
  ];
  return buildPdf({ version: "2.0", objects, rootId: 1 });
}

function d17FormsFdfCalc(): Buffer {
  const content = streamBody(Buffer.from(textShow("Forms FDF Calc"), "latin1"), false);
  const objects: PdfObjectInput[] = [
    {
      id: 1,
      body:
        "<< /Type /Catalog /Pages 2 0 R " +
        "/AcroForm << /Fields [6 0 R 7 0 R] /DA (/Helv 12 Tf 0 g) >> >>",
    },
    { id: 2, body: "<< /Type /Pages /Kids [3 0 R] /Count 1 >>" },
    {
      id: 3,
      body:
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] " +
        "/Annots [6 0 R 7 0 R] " +
        "/Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
    },
    { id: 4, body: content },
    { id: 5, body: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>" },
    {
      id: 6,
      body:
        "<< /Type /Annot /Subtype /Widget /FT /Tx /T (ZipCode) /V (84101) " +
        "/Ff 16777216 /MaxLen 5 /Q 1 /Rect [72 640 220 668] " +
        "/MK << /BC [0 0 0] /BG [1 1 1] >> >>",
    },
    {
      id: 7,
      body:
        "<< /Type /Annot /Subtype /Widget /FT /Ch /T (Status) /Ff 131072 " +
        "/Opt [[(O) (Open)] [(C) (Closed)]] /V (O) /I [0] /Rect [72 590 220 618] >>",
    },
  ];
  return buildPdf({ version: "1.7", objects, rootId: 1 });
}

function d18ImagesFiltersDeep(): Buffer {
  // Exercises inline image (BI ... ID ... EI) with abbreviated keys + ASCIIHexDecode filter (/AHx) + FlateDecode content.
  const rawContent =
    "q 40 0 0 40 72 600 cm\n" +
    "BI /W 2 /H 2 /CS /RGB /BPC 8 /F /AHx ID\n" +
    "FF0000 00FF00 0000FF FFFF00>\n" +
    "EI\n" +
    "Q\n" +
    textShow("Images Filters Deep");
  const content = streamBody(Buffer.from(rawContent, "latin1"), true);
  const objects: PdfObjectInput[] = [
    { id: 1, body: "<< /Type /Catalog /Pages 2 0 R >>" },
    { id: 2, body: "<< /Type /Pages /Kids [3 0 R] /Count 1 >>" },
    {
      id: 3,
      body:
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] " +
        "/Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
    },
    { id: 4, body: content },
    { id: 5, body: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>" },
  ];
  return buildPdf({ version: "1.7", objects, rootId: 1 });
}

function d19TypographyMetrics(): Buffer {
  // Exercises Tc, Tw, Tz, Ts, TL, TD, T*, TJ kerning, Tr 2 synthetic bold, Tr 3 invisible OCR text, and underline path.
  const content =
    "BT\n" +
    "/F1 18 Tf 22 TL 0.5 Tc 2 Tw 100 Tz\n" +
    "72 720 Td [(Typography ) -40 (Metrics)] TJ\n" +
    "2 Tr 0.4 w 0 -24 TD (Synthetic Bold) Tj\n" +
    "0 Tr 4 Ts (2) Tj 0 Ts\n" +
    "3 Tr T* (Invisible OCR) Tj\n" +
    "0 Tr\n" +
    "ET\n" +
    "0.75 w 72 716 m 240 716 l S";
  return makeSimplePdf({ version: "1.7", pages: [{ content }] });
}

function d20PageGeometryViewport(): Buffer {
  // Exercises non-zero CropBox origin, UserUnit 1.0, hairline 0 w table grid, and Form XObject with /BBox + /Matrix.
  const formBody = streamBody(Buffer.from("0 w 0 0 120 40 re S\nBT /F1 12 Tf 8 14 Td (Form Box) Tj ET", "latin1"), false);
  const pageContent = streamBody(
    Buffer.from(
      "q 1 0 0 1 72 620 cm /Fm1 Do Q\n" +
      "BT /F1 18 Tf 72 720 Td (Page Geometry Viewport) Tj ET",
      "latin1"
    ),
    false
  );
  const objects: PdfObjectInput[] = [
    { id: 1, body: "<< /Type /Catalog /Pages 2 0 R >>" },
    { id: 2, body: "<< /Type /Pages /Kids [3 0 R] /Count 1 >>" },
    {
      id: 3,
      body:
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /CropBox [18 18 594 774] /UserUnit 1.0 " +
        "/Resources << /Font << /F1 5 0 R >> /XObject << /Fm1 6 0 R >> >> /Contents 4 0 R >>",
    },
    { id: 4, body: pageContent },
    { id: 5, body: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>" },
    {
      id: 6,
      body:
        "<< /Type /XObject /Subtype /Form /BBox [0 0 120 40] /Matrix [1 0 0 1 0 0] " +
        "/Resources << /Font << /F1 5 0 R >> >> " +
        formBody.slice(3),
    },
  ];
  return buildPdf({ version: "1.7", objects, rootId: 1 });
}

function d21PatternsGradientsFills(): Buffer {
  // Exercises Axial Shading (/ShadingType 2) with /FunctionType 2 linear ramp painted via sh inside a W n clip.
  const pageContent = streamBody(
    Buffer.from(
      "q 72 600 260 60 re W n /Sh1 sh Q\n" +
      "BT /F1 18 Tf 72 720 Td (Patterns Gradients Fills) Tj ET",
      "latin1"
    ),
    false
  );
  const objects: PdfObjectInput[] = [
    { id: 1, body: "<< /Type /Catalog /Pages 2 0 R >>" },
    { id: 2, body: "<< /Type /Pages /Kids [3 0 R] /Count 1 >>" },
    {
      id: 3,
      body:
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] " +
        "/Resources << /Font << /F1 5 0 R >> /Shading << /Sh1 6 0 R >> >> /Contents 4 0 R >>",
    },
    { id: 4, body: pageContent },
    { id: 5, body: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>" },
    {
      id: 6,
      body:
        "<< /ShadingType 2 /ColorSpace /DeviceRGB /Coords [72 600 332 600] " +
        "/Extend [true true] /Function << /FunctionType 2 /Domain [0 1] /C0 [0.1 0.3 0.9] /C1 [0.9 0.2 0.3] /N 1 >> >>",
    },
  ];
  return buildPdf({ version: "1.7", objects, rootId: 1 });
}

function d22PaginationImposition(): Buffer {
  // Exercises /PageLayout /TwoPageRight, /ViewerPreferences (/Direction /L2R, /PrintScaling /None),
  // /PageLabels (Roman i on page 0, Decimal 1 on page 1), and styled /Outlines.
  const p1Content = streamBody(Buffer.from(textShow("Pagination Imposition Cover"), "latin1"), false);
  const p2Content = streamBody(Buffer.from(textShow("Chapter One Body"), "latin1"), false);
  const objects: PdfObjectInput[] = [
    {
      id: 1,
      body:
        "<< /Type /Catalog /Pages 2 0 R /PageLayout /TwoPageRight /PageMode /UseOutlines " +
        "/ViewerPreferences << /Direction /L2R /PrintScaling /None >> " +
        "/PageLabels << /Nums [0 << /S /r >> 1 << /S /D /St 1 >>] >> " +
        "/Outlines 8 0 R >>",
    },
    { id: 2, body: "<< /Type /Pages /Kids [3 0 R 6 0 R] /Count 2 >>" },
    {
      id: 3,
      body:
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Tabs /S " +
        "/Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
    },
    { id: 4, body: p1Content },
    { id: 5, body: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>" },
    {
      id: 6,
      body:
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Tabs /S " +
        "/Resources << /Font << /F1 5 0 R >> >> /Contents 7 0 R >>",
    },
    { id: 7, body: p2Content },
    { id: 8, body: "<< /Type /Outlines /First 9 0 R /Last 9 0 R /Count 1 >>" },
    {
      id: 9,
      body:
        "<< /Title (Cover) /Parent 8 0 R /Dest [3 0 R /XYZ null null null] /C [0 0 0.8] /F 2 >>",
    },
  ];
  return buildPdf({ version: "1.7", objects, rootId: 1 });
}

function d23ColorManagementSpaces(): Buffer {
  // Exercises /CalRGB, /DefaultRGB remapping, /Separation spot colour, and rendering intent (ri).
  const pageContent = streamBody(
    Buffer.from(
      "/RelativeColorimetric ri\n" +
      "/CsSpot cs 0.8 scn 72 620 180 40 re f\n" +
      "0 0 0 rg\n" +
      "BT /F1 18 Tf 72 720 Td (Color Management Spaces) Tj ET",
      "latin1"
    ),
    false
  );
  const objects: PdfObjectInput[] = [
    { id: 1, body: "<< /Type /Catalog /Pages 2 0 R >>" },
    { id: 2, body: "<< /Type /Pages /Kids [3 0 R] /Count 1 >>" },
    {
      id: 3,
      body:
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] " +
        "/Resources << /Font << /F1 5 0 R >> /ColorSpace << /DefaultRGB 6 0 R /CsSpot 7 0 R >> >> " +
        "/Contents 4 0 R >>",
    },
    { id: 4, body: pageContent },
    { id: 5, body: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>" },
    {
      id: 6,
      body: "[/CalRGB << /WhitePoint [0.9505 1.0 1.089] /Gamma [2.2 2.2 2.2] >>]",
    },
    {
      id: 7,
      body:
        "[/Separation /BrandBlue /DeviceRGB " +
        "<< /FunctionType 2 /Domain [0 1] /C0 [1 1 1] /C1 [0.05 0.25 0.75] /N 1 >>]",
    },
  ];
  return buildPdf({ version: "2.0", objects, rootId: 1 });
}

function d24SemanticStructureReflow(): Buffer {
  // Exercises PDF 2.0 /NS namespace (http://iso.org/pdf2/ssn), /Title, /P, /Strong, and /FENote.
  const marked =
    "/Title << /MCID 0 >> BDC\n" +
    "BT /F1 20 Tf 72 720 Td (Semantic Structure Reflow) Tj ET\n" +
    "EMC\n" +
    "/FENote << /MCID 1 >> BDC\n" +
    "BT /F1 10 Tf 72 100 Td (Footnote body text) Tj ET\n" +
    "EMC";
  const pageContent = streamBody(Buffer.from(marked, "latin1"), false);
  const objects: PdfObjectInput[] = [
    {
      id: 1,
      body:
        "<< /Type /Catalog /Pages 2 0 R /Lang (en-US) /MarkInfo << /Marked true >> " +
        "/StructTreeRoot 6 0 R >>",
    },
    { id: 2, body: "<< /Type /Pages /Kids [3 0 R] /Count 1 >>" },
    {
      id: 3,
      body:
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Tabs /S " +
        "/Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
    },
    { id: 4, body: pageContent },
    { id: 5, body: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>" },
    {
      id: 6,
      body:
        "<< /Type /StructTreeRoot /Namespaces [7 0 R] /K [8 0 R 9 0 R] " +
        "/ParentTree << /Nums [0 [8 0 R 9 0 R]] >> >>",
    },
    { id: 7, body: "<< /Type /Namespace /NS (http://iso.org/pdf2/ssn) >>" },
    { id: 8, body: "<< /Type /StructElem /S /Title /NS 7 0 R /P 6 0 R /Pg 3 0 R /K [0] >>" },
    {
      id: 9,
      body:
        "<< /Type /StructElem /S /FENote /NS 7 0 R /P 6 0 R /Pg 3 0 R " +
        "/A << /O /FENote /NoteType /Footnote >> /K [1] >>",
    },
  ];
  return buildPdf({ version: "2.0", objects, rootId: 1 });
}

function d25ArchivalAccessibility(): Buffer {
  const xmp =
    '<?xpacket begin="" id="W5M0MpCehiHzreSzNTczkc9d"?>\n' +
    '<x:xmpmeta xmlns:x="adobe:ns:meta/">' +
    '<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">' +
    '<rdf:Description rdf:about="" xmlns:pdfaid="http://www.aiim.org/pdfa/ns/id/" xmlns:dc="http://purl.org/dc/elements/1.1/">' +
    "<pdfaid:part>2</pdfaid:part><pdfaid:conformance>B</pdfaid:conformance>" +
    "<dc:title><rdf:Alt><rdf:li xml:lang=\"x-default\">Archival Sample</rdf:li></rdf:Alt></dc:title>" +
    "</rdf:Description></rdf:RDF></x:xmpmeta>\n" +
    '<?xpacket end="w"?>';
  const pageContent = streamBody(
    Buffer.from(
      "/Artifact << /Type /Pagination /Subtype /Header >> BDC\n" +
      "BT /F1 9 Tf 72 760 Td (Archival Header) Tj ET\nEMC\n" +
      "/Figure << /MCID 0 >> BDC\n0.2 0.4 0.7 rg 72 680 120 40 re f\nEMC\n" +
      "/P << /MCID 1 >> BDC\n0 g BT /F1 12 Tf 72 650 Td (PDF/A + PDF/UA body) Tj ET\nEMC\n",
      "latin1",
    ),
    false,
  );
  const objects: PdfObjectInput[] = [
    {
      id: 1,
      body:
        "<< /Type /Catalog /Pages 2 0 R /Lang (en-US) /Metadata 6 0 R " +
        "/MarkInfo << /Marked true >> /ViewerPreferences << /DisplayDocTitle true >> " +
        "/OutputIntents [7 0 R] /StructTreeRoot 8 0 R >>",
    },
    { id: 2, body: "<< /Type /Pages /Kids [3 0 R] /Count 1 >>" },
    {
      id: 3,
      body:
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /TrimBox [18 18 594 774] /Tabs /S " +
        "/Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
    },
    { id: 4, body: pageContent },
    { id: 5, body: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>" },
    {
      id: 6,
      body: `<< /Type /Metadata /Subtype /XML /Length ${Buffer.from(xmp, "utf8").length} >>\nstream\n${xmp}\nendstream`,
    },
    {
      id: 7,
      body: "<< /Type /OutputIntent /S /GTS_PDFA1 /OutputConditionIdentifier (sRGB IEC61966-2.1) >>",
    },
    {
      id: 8,
      body:
        "<< /Type /StructTreeRoot /K [9 0 R 10 0 R] " +
        "/ParentTree << /Nums [0 [9 0 R 10 0 R]] >> >>",
    },
    { id: 9, body: "<< /Type /StructElem /S /Figure /Alt (Blue sample rectangle) /P 8 0 R /Pg 3 0 R /K [0] >>" },
    { id: 10, body: "<< /Type /StructElem /S /P /P 8 0 R /Pg 3 0 R /K [1] >>" },
  ];
  return buildPdf({ version: "1.7", objects, rootId: 1 });
}

function d26FormsAppearances(): Buffer {
  const pageContent = streamBody(
    Buffer.from("BT /F1 12 Tf 72 740 Td (AcroForm Appearance Fixture) Tj ET\n", "latin1"),
    false,
  );
  const yesBody = "0 0 14 14 re S 2 7 m 6 3 l 12 11 l S\n";
  const offBody = "0 0 14 14 re S\n";
  const yesAp = `<< /Type /XObject /Subtype /Form /BBox [0 0 14 14] /Length ${Buffer.from(yesBody, "latin1").length} >>\nstream\n${yesBody}endstream`;
  const offAp = `<< /Type /XObject /Subtype /Form /BBox [0 0 14 14] /Length ${Buffer.from(offBody, "latin1").length} >>\nstream\n${offBody}endstream`;
  const objects: PdfObjectInput[] = [
    {
      id: 1,
      body:
        "<< /Type /Catalog /Pages 2 0 R " +
        "/AcroForm << /Fields [6 0 R 7 0 R] /NeedAppearances true " +
        "/DA (/Helv 0 Tf 0 g) /Q 1 /DR << /Font << /Helv 5 0 R >> >> >> >>",
    },
    { id: 2, body: "<< /Type /Pages /Kids [3 0 R] /Count 1 >>" },
    {
      id: 3,
      body:
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Annots [6 0 R 7 0 R] " +
        "/Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
    },
    { id: 4, body: pageContent },
    { id: 5, body: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>" },
    {
      id: 6,
      body:
        "<< /Type /Annot /Subtype /Widget /FT /Tx /T (ZipComb) /V (84101) /MaxLen 5 /Ff 16777216 " +
        "/Q 1 /DA (/Helv 12 Tf 0 g) /MK << /BC [0 0 0] /BG [1 1 1] >> /Rect [72 680 172 700] /P 3 0 R >>",
    },
    {
      id: 7,
      body:
        "<< /Type /Annot /Subtype /Widget /FT /Btn /T (AgreeBox) /V /Yes /AS /Yes " +
        "/MK << /CA (4) /BC [0 0 0] >> /AP << /N << /Yes 8 0 R /Off 9 0 R >> >> " +
        "/Rect [72 640 86 654] /P 3 0 R >>",
    },
    { id: 8, body: yesAp },
    { id: 9, body: offAp },
  ];
  return buildPdf({ version: "1.7", objects, rootId: 1 });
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
    ["d16-annotation-subtypes.pdf", d16AnnotationSubtypes],
    ["d17-forms-fdf-calc.pdf", d17FormsFdfCalc],
    ["d18-images-filters-deep.pdf", d18ImagesFiltersDeep],
    ["d19-typography-metrics.pdf", d19TypographyMetrics],
    ["d20-page-geometry-viewport.pdf", d20PageGeometryViewport],
    ["d21-patterns-gradients-fills.pdf", d21PatternsGradientsFills],
    ["d22-pagination-imposition.pdf", d22PaginationImposition],
    ["d23-color-management-spaces.pdf", d23ColorManagementSpaces],
    ["d24-semantic-structure-reflow.pdf", d24SemanticStructureReflow],
    ["d25-archival-accessibility.pdf", d25ArchivalAccessibility],
    ["d26-forms-appearances.pdf", d26FormsAppearances],
  ];
  for (const [name, build] of fixtures) {
    const buf = build();
    writeFixture(name, buf);
    console.log(`Wrote ${name} (${buf.length} bytes)`);
  }
}

main();