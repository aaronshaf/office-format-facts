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
  ];
  for (const [name, build] of fixtures) {
    const buf = build();
    writeFixture(name, buf);
    console.log(`Wrote ${name} (${buf.length} bytes)`);
  }
}

main();