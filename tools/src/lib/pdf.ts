import { deflateRawSync } from "node:zlib";

function adler32(data: Buffer): number {
  let a = 1;
  let b = 0;
  const mod = 65521;
  for (let i = 0; i < data.length; i++) {
    a = (a + data[i]!) % mod;
    b = (b + a) % mod;
  }
  return ((b << 16) | a) >>> 0;
}

export function deflateZlibSync(data: Buffer): Buffer {
  const raw = deflateRawSync(data);
  const header = Buffer.from([0x78, 0x01]);
  const ad = adler32(data);
  const sum = Buffer.from([
    (ad >>> 24) & 0xff,
    (ad >>> 16) & 0xff,
    (ad >>> 8) & 0xff,
    ad & 0xff,
  ]);
  return Buffer.concat([header, raw, sum]);
}

export type PdfObjectInput = {
  id: number;
  gen?: number;
  body: string | Uint8Array;
};

function toBodyBuf(body: string | Uint8Array): Buffer {
  return typeof body === "string" ? Buffer.from(body, "latin1") : Buffer.from(body);
}

export function buildPdf(opts: {
  version?: "1.7" | "2.0";
  objects: PdfObjectInput[];
  rootId: number;
  infoId?: number;
}): Buffer {
  const version = opts.version ?? "1.7";
  const chunks: Buffer[] = [];
  const offsets = new Map<number, number>();
  const genById = new Map<number, number>();
  let pos = 0;

  const append = (buf: Buffer): void => {
    chunks.push(buf);
    pos += buf.length;
  };

  append(Buffer.from(`%PDF-${version}\n%\xE2\xE3\xCF\xD3\n`, "latin1"));

  const sorted = [...opts.objects].sort((a, b) => a.id - b.id);
  for (const o of sorted) {
    const gen = o.gen ?? 0;
    genById.set(o.id, gen);
    offsets.set(o.id, pos);
    append(Buffer.from(`${o.id} ${gen} obj\n`, "ascii"));
    append(toBodyBuf(o.body));
    append(Buffer.from("\nendobj\n", "ascii"));
  }

  const maxId = Math.max(opts.rootId, opts.infoId ?? 0, ...sorted.map((o) => o.id));
  const size = maxId + 1;
  const xrefStart = pos;

  append(Buffer.from("xref\n", "ascii"));
  append(Buffer.from(`0 ${size}\n`, "ascii"));
  for (let i = 0; i < size; i++) {
    if (i === 0) {
      append(Buffer.from("0000000000 65535 f \n", "ascii"));
    } else if (offsets.has(i)) {
      const off = offsets.get(i)!;
      const gen = genById.get(i) ?? 0;
      append(Buffer.from(`${String(off).padStart(10, "0")} ${String(gen).padStart(5, "0")} n \n`, "ascii"));
    } else {
      append(Buffer.from("0000000000 00000 f \n", "ascii"));
    }
  }

  let trailer = `trailer\n<< /Size ${size} /Root ${opts.rootId} 0 R`;
  if (opts.infoId !== undefined) {
    trailer += ` /Info ${opts.infoId} 0 R`;
  }
  trailer += ` >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  append(Buffer.from(trailer, "latin1"));

  return Buffer.concat(chunks);
}

export function auditPdfBuffer(buf: Buffer, label: string): void {
  const head = buf.toString("latin1", 0, 8);
  if (!head.startsWith("%PDF-")) {
    throw new Error(`${label}: missing %PDF- header`);
  }
  const tail = buf.toString("latin1", Math.max(0, buf.length - 1024));
  if (!tail.includes("%%EOF")) {
    throw new Error(`${label}: missing %%EOF trailer`);
  }
  const latin = buf.toString("latin1");
  const marker = "startxref\n";
  const startxrefIdx = latin.lastIndexOf(marker);
  if (startxrefIdx < 0) {
    throw new Error(`${label}: missing startxref`);
  }
  const after = latin.slice(startxrefIdx + marker.length);
  const line = after.split("\n")[0]?.trim() ?? "";
  const xrefOff = Number.parseInt(line, 10);
  if (!Number.isFinite(xrefOff) || xrefOff < 0 || xrefOff >= buf.length) {
    throw new Error(`${label}: invalid startxref offset ${line}`);
  }
  const xrefHead = buf.toString("latin1", xrefOff, xrefOff + 5);
  if (xrefHead !== "xref\n") {
    throw new Error(`${label}: startxref does not point at xref (saw ${JSON.stringify(xrefHead)})`);
  }
}

export function pdfEscapeText(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

export function textShow(ops: string): string {
  return `BT\n/F1 24 Tf\n72 720 Td\n(${pdfEscapeText(ops)}) Tj\nET`;
}

function streamObj(stream: string | Uint8Array, flate: boolean): string {
  const raw = typeof stream === "string" ? Buffer.from(stream, "latin1") : Buffer.from(stream);
  if (!flate) {
    return `<< /Length ${raw.length} >>\nstream\n${raw.toString("latin1")}\nendstream`;
  }
  const compressed = deflateZlibSync(raw);
  return `<< /Length ${compressed.length} /Filter /FlateDecode >>\nstream\n${compressed.toString("latin1")}\nendstream`;
}

export type SimplePdfOutline = { title: string; pageIndex: number };

export type SimplePdfLink = { rect: [number, number, number, number]; uri: string; pageIndex: number };

export type SimplePdfField = { name: string; value: string; rect: [number, number, number, number] };

export type SimplePdfPage = {
  mediaBox?: [number, number, number, number];
  cropBox?: [number, number, number, number];
  rotate?: number;
  userUnit?: number;
  /** Raw page content operators (inside content stream). */
  content: string;
  flate?: boolean;
  /** Extra entries inside page /Resources << ... >> (e.g. fonts, XObjects, ExtGState). */
  resourceExtra?: string;
  /** Raw annotation references on the page, e.g. `12 0 R`. */
  annotRefs?: string[];
  /** Marked-content sequence for tagged PDF, e.g. `/P << /MCID 0 >> BDC ... EMC`. */
  markedContent?: string;
};

export type MakeSimplePdfOpts = {
  version?: "1.7" | "2.0";
  info?: Record<string, string>;
  pages: SimplePdfPage[];
  /** Second Type1 font at /F2 (Helvetica is always /F1). */
  secondFont?: "Courier";
  outlines?: SimplePdfOutline[];
  links?: SimplePdfLink[];
  fields?: SimplePdfField[];
  marked?: boolean;
  /** Object body for StructTreeRoot (dictionary innards without outer id). */
  structTreeRootBody?: string;
  /** Extra top-level objects appended before xref sizing. */
  extraObjects?: PdfObjectInput[];
  /** Document-level ExtGState or other resource bodies keyed by name for page Resource references. */
  globalResources?: PdfObjectInput[];
};

export function makeSimplePdf(opts: MakeSimplePdfOpts): Buffer {
  const version = opts.version ?? "1.7";
  const objects: PdfObjectInput[] = [];
  let nextId = 1;

  const alloc = (): number => {
    const id = nextId;
    nextId += 1;
    return id;
  };

  let infoId: number | undefined;
  if (opts.info) {
    infoId = alloc();
    const pairs = Object.entries(opts.info)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([k, v]) => `/${k} (${pdfEscapeText(v)})`)
      .join(" ");
    objects.push({ id: infoId, body: `<< ${pairs} >>` });
  }

  const fontId = alloc();
  objects.push({
    id: fontId,
    body: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
  });

  let font2Id: number | undefined;
  if (opts.secondFont === "Courier") {
    font2Id = alloc();
    objects.push({
      id: font2Id,
      body: "<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>",
    });
  }

  const globalResIds = new Map<number, number>();
  if (opts.globalResources) {
    for (const g of opts.globalResources) {
      globalResIds.set(g.id, g.id);
      objects.push(g);
      nextId = Math.max(nextId, g.id + 1);
    }
  }

  const pageIds: number[] = [];

  for (let pi = 0; pi < opts.pages.length; pi++) {
    const page = opts.pages[pi];
    const contentsId = alloc();
    let body = page.content;
    if (page.markedContent) {
      body = page.markedContent;
    }
    objects.push({ id: contentsId, body: streamObj(body, page.flate ?? false) });

    const annotRefs: string[] = [...(page.annotRefs ?? [])];
    if (opts.links) {
      for (const link of opts.links) {
        if (link.pageIndex !== pi) continue;
        const aid = alloc();
        annotRefs.push(`${aid} 0 R`);
        objects.push({
          id: aid,
          body:
            `<< /Type /Annot /Subtype /Link /Rect [${link.rect.join(" ")}] ` +
            `/Border [0 0 0] /A << /S /URI /URI (${pdfEscapeText(link.uri)}) >> >>`,
        });
      }
    }

    const pageId = alloc();
    pageIds.push(pageId);

    let res = `/Font << /F1 ${fontId} 0 R`;
    if (font2Id !== undefined) res += ` /F2 ${font2Id} 0 R`;
    res += " >>";
    if (page.resourceExtra) {
      res += ` ${page.resourceExtra}`;
    }

    let pageDict = "<< /Type /Page /Parent PAGES_REF /Resources << " + res + " >>";
    const mb = page.mediaBox ?? [0, 0, 612, 792];
    pageDict += ` /MediaBox [${mb.join(" ")}]`;
    if (page.cropBox) pageDict += ` /CropBox [${page.cropBox.join(" ")}]`;
    if (page.rotate !== undefined) pageDict += ` /Rotate ${page.rotate}`;
    if (page.userUnit !== undefined) pageDict += ` /UserUnit ${page.userUnit}`;
    pageDict += ` /Contents ${contentsId} 0 R`;
    if (annotRefs.length) pageDict += ` /Annots [${annotRefs.join(" ")}]`;
    pageDict += " >>";
    objects.push({ id: pageId, body: pageDict });
  }

  const pagesId = alloc();
  const kids = pageIds.map((id) => `${id} 0 R`).join(" ");
  objects.push({ id: pagesId, body: `<< /Type /Pages /Kids [${kids}] /Count ${pageIds.length} >>` });

  for (const o of objects) {
    if (typeof o.body === "string" && o.body.includes("PAGES_REF")) {
      o.body = o.body.replaceAll("PAGES_REF", `${pagesId} 0 R`);
    }
  }

  let outlinesId: number | undefined;
  if (opts.outlines && opts.outlines.length > 0) {
    outlinesId = alloc();
    const itemIds: number[] = [];
    for (const item of opts.outlines) {
      const oid = alloc();
      itemIds.push(oid);
    }
    for (let i = 0; i < opts.outlines.length; i++) {
      const item = opts.outlines[i];
      const oid = itemIds[i];
      const prev = i > 0 ? `${itemIds[i - 1]} 0 R` : "null";
      const next = i < itemIds.length - 1 ? `${itemIds[i + 1]} 0 R` : "null";
      objects.push({
        id: oid,
        body:
          `<< /Title (${pdfEscapeText(item.title)}) /Parent ${outlinesId} 0 R ` +
          `/Dest [${pageIds[item.pageIndex]} 0 R /XYZ 0 792 0] ` +
          `/Prev ${prev} /Next ${next} >>`,
      });
    }
    objects.push({
      id: outlinesId,
      body:
        `<< /Type /Outlines /First ${itemIds[0]} 0 R /Last ${itemIds[itemIds.length - 1]} 0 R ` +
        `/Count ${itemIds.length} >>`,
    });
  }

  let acroFormRef = "";
  const fieldIds: number[] = [];
  if (opts.fields && opts.fields.length > 0) {
    for (const f of opts.fields) {
      const fid = alloc();
      fieldIds.push(fid);
      objects.push({
        id: fid,
        body:
          `<< /Type /Annot /Subtype /Widget /FT /Tx /T (${pdfEscapeText(f.name)}) ` +
          `/V (${pdfEscapeText(f.value)}) /Rect [${f.rect.join(" ")}] /P ${pageIds[0]} 0 R >>`,
      });
    }
    const formId = alloc();
    objects.push({
      id: formId,
      body: `<< /Fields [${fieldIds.map((id) => `${id} 0 R`).join(" ")}] >>`,
    });
    acroFormRef = ` /AcroForm ${formId} 0 R`;
  }

  let structRootRef = "";
  if (opts.structTreeRootBody) {
    const structId = alloc();
    objects.push({ id: structId, body: opts.structTreeRootBody });
    structRootRef = ` /StructTreeRoot ${structId} 0 R`;
  }

  const catalogId = alloc();
  let catalogBody = "<< /Type /Catalog /Pages " + `${pagesId} 0 R`;
  if (outlinesId !== undefined) catalogBody += ` /Outlines ${outlinesId} 0 R`;
  if (opts.marked) catalogBody += " /MarkInfo << /Marked true >>";
  catalogBody += acroFormRef;
  catalogBody += structRootRef;
  catalogBody += " >>";
  objects.push({ id: catalogId, body: catalogBody });

  if (opts.extraObjects) {
    for (const ex of opts.extraObjects) {
      objects.push(ex);
      nextId = Math.max(nextId, ex.id + 1);
    }
  }

  void globalResIds;

  return buildPdf({
    version,
    objects,
    rootId: catalogId,
    infoId,
  });
}