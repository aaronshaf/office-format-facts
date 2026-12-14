import { readFileSync } from "node:fs";
import { parseXml, type XmlElement } from "./lib/xml.js";
import { readZip } from "./lib/zip.js";

export const W_NS = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}";
export const OFFICE_NS = "{urn:oasis:names:tc:opendocument:xmlns:office:1.0}";
export const STYLE_NS = "{urn:oasis:names:tc:opendocument:xmlns:style:1.0}";
export const TEXT_NS = "{urn:oasis:names:tc:opendocument:xmlns:text:1.0}";
export const TABLE_NS = "{urn:oasis:names:tc:opendocument:xmlns:table:1.0}";
export const FO_NS = "{urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0}";
export const XLINK_NS = "{http://www.w3.org/1999/xlink}";
export const DRAW_NS = "{urn:oasis:names:tc:opendocument:xmlns:drawing:1.0}";
export const SVG_NS = "{urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0}";
export const DC_NS = "{http://purl.org/dc/elements/1.1/}";
export const XML_NS = "{http://www.w3.org/XML/1998/namespace}";
export const META_NS = "{urn:oasis:names:tc:opendocument:xmlns:meta:1.0}";
export const PRES_NS = "{urn:oasis:names:tc:opendocument:xmlns:presentation:1.0}";
export const SML_NS = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}";
export const PML_NS = "{http://schemas.openxmlformats.org/presentationml/2006/main}";
export const A_NS = "{http://schemas.openxmlformats.org/drawingml/2006/main}";
export const R_NS = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}";
export const REL_NS = "{http://schemas.openxmlformats.org/package/2006/relationships}";
export const M_NS = "{http://schemas.openxmlformats.org/officeDocument/2006/math}";
export const MATH_NS = "{http://www.w3.org/1998/Math/MathML}";
export const MC_NS = "{http://schemas.openxmlformats.org/markup-compatibility/2006}";
export const SMIL_NS = "{urn:oasis:names:tc:opendocument:xmlns:smil-compatible:1.0}";
export const FORM_NS = "{urn:oasis:names:tc:opendocument:xmlns:form:1.0}";
export const C_NS = "{http://schemas.openxmlformats.org/drawingml/2006/chart}";
export const XDR_NS = "{http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing}";
export const CHART_NS = "{urn:oasis:names:tc:opendocument:xmlns:chart:1.0}";
export const CONFIG_NS = "{urn:oasis:names:tc:opendocument:xmlns:config:1.0}";

const DEFAULT_MCE_SUPPORTED = new Set(["w14", "w15", "wps", "wpg", "wp14", "v"]);

export function normalizeWs(text: string): string {
  return text.replace(/\ufeff/g, "").replace(/\s+/g, " ").trim();
}

function walkWmlParagraph(
  el: XmlElement,
  fieldStack: string[],
  out: string[],
  supportedPrefixes: Set<string> = DEFAULT_MCE_SUPPORTED
): void {
  const tag = el.tag;
  if (tag === `${MC_NS}AlternateContent`) {
    let selected: XmlElement | null = null;
    for (const ch of el.children) {
      if (ch.tag === `${MC_NS}Choice`) {
        const reqs = ch.get("Requires").trim().split(/\s+/).filter(Boolean);
        if (reqs.every((r) => supportedPrefixes.has(r))) {
          selected = ch;
          break;
        }
      }
    }
    if (!selected) {
      selected = el.find(`${MC_NS}Fallback`);
    }
    if (selected) {
      for (const ch of selected.children) {
        walkWmlParagraph(ch, fieldStack, out, supportedPrefixes);
      }
    }
    return;
  }
  if (
    tag === `${W_NS}pPr` ||
    tag === `${W_NS}rPr` ||
    tag === `${W_NS}sdtPr` ||
    tag === `${W_NS}instrText` ||
    tag === `${W_NS}del` ||
    tag === `${W_NS}commentReference`
  ) {
    return;
  }
  if (tag === `${W_NS}fldChar`) {
    const ftype = el.get(`${W_NS}fldCharType`);
    if (ftype === "begin") fieldStack.push("instr");
    else if (ftype === "separate" && fieldStack.length > 0) fieldStack[fieldStack.length - 1] = "result";
    else if (ftype === "end" && fieldStack.length > 0) fieldStack.pop();
    return;
  }
  const visible = !fieldStack.includes("instr");
  if (tag === `${W_NS}t`) {
    if (visible && el.text) out.push(el.text);
    return;
  }
  if (tag === `${W_NS}tab`) {
    if (visible) out.push("\t");
    return;
  }
  if (tag === `${W_NS}br`) {
    if (visible) out.push("\n");
    return;
  }
  for (const child of el.children) {
    walkWmlParagraph(child, fieldStack, out, supportedPrefixes);
  }
}

export function extractDocxParagraphs(path: string): string[] {
  const entries = readZip(path);
  const xmlBuf = entries.get("word/document.xml");
  if (!xmlBuf) throw new Error(`Missing word/document.xml in ${path}`);
  const root = parseXml(xmlBuf.toString("utf8"));
  const paragraphs: string[] = [];
  const fieldStack: string[] = [];
  for (const p of root.iter(`${W_NS}p`)) {
    const buf: string[] = [];
    walkWmlParagraph(p, fieldStack, buf);
    const norm = normalizeWs(buf.join(""));
    if (norm) paragraphs.push(norm);
  }
  return paragraphs;
}

function deletionRegionIds(root: XmlElement): Set<string> {
  const ids = new Set<string>();
  for (const reg of root.iter(`${TEXT_NS}changed-region`)) {
    if (reg.find(`${TEXT_NS}deletion`)) {
      const rid = reg.get(`${XML_NS}id`) || reg.get(`${TEXT_NS}id`) || "";
      if (rid) ids.add(rid);
    }
  }
  return ids;
}

function walkOdfInline(
  el: XmlElement,
  out: string[],
  deletionIds: Set<string> = new Set(),
  activeDeletions: string[] = []
): void {
  if (el.text && activeDeletions.length === 0) out.push(el.text);
  for (const child of el.children) {
    const ctag = child.tag;
    if (
      ctag === `${TEXT_NS}note` ||
      ctag === `${DRAW_NS}frame` ||
      ctag === `${OFFICE_NS}annotation` ||
      ctag === `${TEXT_NS}tracked-changes` ||
      child.get(`${OFFICE_NS}process-content`) === "false"
    ) {
      if (child.tail && activeDeletions.length === 0) out.push(child.tail);
      continue;
    }
    if (ctag === `${TEXT_NS}change-start`) {
      const cid = child.get(`${TEXT_NS}change-id`);
      if (deletionIds.has(cid)) activeDeletions.push(cid);
    } else if (ctag === `${TEXT_NS}change-end`) {
      const cid = child.get(`${TEXT_NS}change-id`);
      const idx = activeDeletions.indexOf(cid);
      if (idx >= 0) activeDeletions.splice(idx, 1);
    } else if (ctag === `${TEXT_NS}s`) {
      if (activeDeletions.length === 0) {
        const count = parseInt(child.get(`${TEXT_NS}c`, "1"), 10);
        out.push(" ".repeat(count));
      }
    } else if (ctag === `${TEXT_NS}tab`) {
      if (activeDeletions.length === 0) out.push("\t");
    } else if (ctag === `${TEXT_NS}line-break`) {
      if (activeDeletions.length === 0) out.push("\n");
    } else {
      walkOdfInline(child, out, deletionIds, activeDeletions);
    }
    if (child.tail && activeDeletions.length === 0) out.push(child.tail);
  }
}

function iterBodyParagraphs(el: XmlElement): XmlElement[] {
  const out: XmlElement[] = [];
  for (const child of el.children) {
    if (
      child.tag === `${TEXT_NS}note` ||
      child.tag === `${TEXT_NS}note-body` ||
      child.tag === `${DRAW_NS}frame` ||
      child.tag === `${OFFICE_NS}annotation` ||
      child.tag === `${TEXT_NS}tracked-changes` ||
      child.get(`${OFFICE_NS}process-content`) === "false"
    ) {
      continue;
    }
    if (child.tag === `${TEXT_NS}p` || child.tag === `${TEXT_NS}h`) {
      out.push(child);
    } else {
      out.push(...iterBodyParagraphs(child));
    }
  }
  return out;
}

export function extractOdfParagraphsFromRoot(root: XmlElement): string[] {
  const body = root.find(`${OFFICE_NS}body`);
  const searchRoot = body ?? root;
  const textBody = searchRoot.find(`${OFFICE_NS}text`);
  const paraRoot = textBody ?? searchRoot;
  const delIds = deletionRegionIds(paraRoot);
  const paragraphs: string[] = [];
  for (const el of iterBodyParagraphs(paraRoot)) {
    const buf: string[] = [];
    walkOdfInline(el, buf, delIds, []);
    const norm = normalizeWs(buf.join(""));
    if (norm) paragraphs.push(norm);
  }
  return paragraphs;
}

export function extractOdtParagraphs(path: string): string[] {
  const entries = readZip(path);
  const xmlBuf = entries.get("content.xml");
  if (!xmlBuf) throw new Error(`Missing content.xml in ${path}`);
  return extractOdfParagraphsFromRoot(parseXml(xmlBuf.toString("utf8")));
}

export interface FodtSpanRun {
  text: string;
  fontWeight: string;
  fontStyle: string;
  fontSize: string;
  fontSizeComplex: string;
  color: string;
  backgroundColor: string;
  underlineStyle: string;
  lineThroughStyle: string;
  textPosition: string;
  fontName: string;
  fontNameAsian: string;
  fontNameComplex: string;
}

export interface FodtTableCell {
  covered: boolean;
  rowsSpanned: number;
  colsSpanned: number;
  text: string;
}

export interface FodtTable {
  numCols: number;
  rows: FodtTableCell[][];
  headerRowCount: number;
}

export interface FodtListItem {
  level: number;
  styleName: string;
  startValue: number | null;
  text: string;
}

export interface FodtLink {
  href: string;
  text: string;
}

export interface FodtNote {
  noteClass: string;
  citation: string;
  body: string;
}

export interface FodtFrame {
  name: string;
  anchorType: string;
  width: string;
  height: string;
  desc: string;
  hasImage: boolean;
}

export interface FodtAnnotation {
  creator: string;
  text: string;
}

export interface FodtTrackedChange {
  kind: string;
  creator: string;
  text: string;
}

export interface FodtDoc {
  paragraphs: string[];
  styledRuns: FodtSpanRun[][];
  tables: FodtTable[];
  listItems: FodtListItem[];
  listStyles: Record<string, Record<number, Record<string, string>>>;
  pageLayouts: Record<string, Record<string, string>>;
  masterPages: Record<string, Record<string, string>>;
  paraProps: Record<string, string>[];
  links: FodtLink[];
  bookmarks: string[];
  notes: FodtNote[];
  frames: FodtFrame[];
  annotations: FodtAnnotation[];
  trackedChanges: FodtTrackedChange[];
  rawParagraphs: string[];
  tabStops: Array<[string, string]>[];
  headings: Array<[number, string]>;
  columnLayouts: Array<[number, string]>;
  metaTitle: string;
  metaCreator: string;
  mathExprs: MathExprSummary[];
}

export interface MathExprSummary {
  fracs: number;
  tokens: string[];
}

interface StyleEntry {
  parent: string;
  props: Record<string, string>;
  pProps: Record<string, string>;
  tabStops: Array<[string, string]>;
  cols: Array<[number, string]>;
}

function collectOdfStyles(root: XmlElement) {
  const defaults: Record<string, Record<string, string>> = {};
  const pDefaults: Record<string, Record<string, string>> = {};
  const styles = new Map<string, StyleEntry>();
  const listStyles: Record<string, Record<number, Record<string, string>>> = {};
  const pageLayouts: Record<string, Record<string, string>> = {};
  const masterPages: Record<string, Record<string, string>> = {};

  for (const section of [`${OFFICE_NS}styles`, `${OFFICE_NS}automatic-styles`]) {
    const secEl = root.find(section);
    if (!secEl) continue;
    for (const child of secEl.children) {
      if (child.tag === `${STYLE_NS}default-style`) {
        const fam = child.get(`${STYLE_NS}family`);
        const tp = child.find(`${STYLE_NS}text-properties`);
        if (tp) defaults[fam] = { ...tp.attrib };
        const pp = child.find(`${STYLE_NS}paragraph-properties`);
        if (pp) {
          const pd: Record<string, string> = {};
          for (const [k, v] of Object.entries(pp.attrib)) pd[k.split("}").pop()!] = v;
          pDefaults[fam] = pd;
        }
      } else if (child.tag === `${STYLE_NS}style`) {
        const fam = child.get(`${STYLE_NS}family`);
        const name = child.get(`${STYLE_NS}name`);
        const parent = child.get(`${STYLE_NS}parent-style-name`);
        const tp = child.find(`${STYLE_NS}text-properties`);
        const props = tp ? { ...tp.attrib } : {};
        const pp = child.find(`${STYLE_NS}paragraph-properties`);
        const pProps: Record<string, string> = {};
        if (pp) {
          for (const [k, v] of Object.entries(pp.attrib)) pProps[k.split("}").pop()!] = v;
        }
        const tabStops: Array<[string, string]> = [];
        const tsParent = pp?.find(`${STYLE_NS}tab-stops`);
        if (tsParent) {
          for (const ts of tsParent.findall(`${STYLE_NS}tab-stop`)) {
            tabStops.push([ts.get(`${STYLE_NS}position`), ts.get(`${STYLE_NS}type`, "left")]);
          }
        }
        const sp = child.find(`${STYLE_NS}section-properties`);
        const cols: Array<[number, string]> = [];
        const colsEl = sp?.find(`${STYLE_NS}columns`);
        if (colsEl) {
          cols.push([
            parseInt(colsEl.get(`${FO_NS}column-count`, "1"), 10),
            colsEl.get(`${FO_NS}column-gap`, "0in"),
          ]);
        }
        styles.set(`${fam}\0${name}`, { parent, props, pProps, tabStops, cols });
      } else if (child.tag === `${TEXT_NS}list-style`) {
        const lname = child.get(`${STYLE_NS}name`);
        const levels: Record<number, Record<string, string>> = {};
        for (const lvlEl of child.children) {
          if (lvlEl.tag === `${TEXT_NS}list-level-style-number` || lvlEl.tag === `${TEXT_NS}list-level-style-bullet`) {
            const lvlNum = parseInt(lvlEl.get(`${TEXT_NS}level`, "1"), 10);
            const lv: Record<string, string> = {};
            for (const [k, v] of Object.entries(lvlEl.attrib)) lv[k.split("}").pop()!] = v;
            levels[lvlNum] = lv;
          }
        }
        listStyles[lname] = levels;
      } else if (child.tag === `${STYLE_NS}page-layout`) {
        const plName = child.get(`${STYLE_NS}name`);
        const plp = child.find(`${STYLE_NS}page-layout-properties`);
        const plProps: Record<string, string> = {};
        if (plp) {
          for (const [k, v] of Object.entries(plp.attrib)) plProps[k.split("}").pop()!] = v;
          const colsEl = plp.find(`${STYLE_NS}columns`);
          if (colsEl) {
            plProps._column_count = colsEl.get(`${FO_NS}column-count`, "1");
            plProps._column_gap = colsEl.get(`${FO_NS}column-gap`, "0in");
          }
        }
        pageLayouts[plName] = plProps;
      }
    }
  }

  const mstyles = root.find(`${OFFICE_NS}master-styles`);
  if (mstyles) {
    for (const mp of mstyles.findall(`${STYLE_NS}master-page`)) {
      const mpName = mp.get(`${STYLE_NS}name`);
      const info: Record<string, string> = {
        "page-layout-name": mp.get(`${STYLE_NS}page-layout-name`),
        "next-style-name": mp.get(`${STYLE_NS}next-style-name`),
      };
      for (const slot of ["header", "header-left", "header-first", "footer", "footer-left", "footer-first"]) {
        const slotEl = mp.find(`${STYLE_NS}${slot}`);
        if (slotEl) info[slot] = normalizeWs(slotEl.iterTextJoined());
      }
      masterPages[mpName] = info;
    }
  }

  return { defaults, pDefaults, styles, listStyles, pageLayouts, masterPages };
}

function resolveChain(
  fam: string,
  name: string,
  base: Record<string, string> | undefined,
  styles: Map<string, StyleEntry>,
  pick: (e: StyleEntry) => Record<string, string>
): Record<string, string> {
  const merged: Record<string, string> = { ...(base ?? {}) };
  const chain: Record<string, string>[] = [];
  const seen = new Set<string>();
  let cur = name;
  while (cur && !seen.has(cur)) {
    seen.add(cur);
    const entry = styles.get(`${fam}\0${cur}`);
    if (!entry) break;
    chain.push(pick(entry));
    cur = entry.parent;
  }
  for (let i = chain.length - 1; i >= 0; i--) {
    Object.assign(merged, chain[i]);
  }
  return merged;
}

function resolveTabStopsChain(fam: string, name: string, styles: Map<string, StyleEntry>): Array<[string, string]> {
  const seen = new Set<string>();
  let cur = name;
  while (cur && !seen.has(cur)) {
    seen.add(cur);
    const entry = styles.get(`${fam}\0${cur}`);
    if (!entry) break;
    if (entry.tabStops.length > 0) return [...entry.tabStops];
    cur = entry.parent;
  }
  return [];
}

function walkStyledRuns(
  el: XmlElement,
  curProps: Record<string, string>,
  defaults: Record<string, Record<string, string>>,
  styles: Map<string, StyleEntry>,
  out: FodtSpanRun[],
  deletionIds: Set<string>,
  activeDeletions: string[]
): void {
  const emit = (txt: string, props: Record<string, string>) => {
    if (!txt || activeDeletions.length > 0) return;
    out.push({
      text: txt,
      fontWeight: props[`${FO_NS}font-weight`] ?? "normal",
      fontStyle: props[`${FO_NS}font-style`] ?? "normal",
      fontSize: props[`${FO_NS}font-size`] ?? "",
      fontSizeComplex: props[`${STYLE_NS}font-size-complex`] ?? "",
      color: props[`${FO_NS}color`] ?? "",
      backgroundColor: props[`${FO_NS}background-color`] ?? "",
      underlineStyle: props[`${STYLE_NS}text-underline-style`] ?? "",
      lineThroughStyle: props[`${STYLE_NS}text-line-through-style`] ?? "",
      textPosition: props[`${STYLE_NS}text-position`] ?? "",
      fontName: props[`${STYLE_NS}font-name`] ?? "",
      fontNameAsian: props[`${STYLE_NS}font-name-asian`] ?? "",
      fontNameComplex: props[`${STYLE_NS}font-name-complex`] ?? "",
    });
  };

  emit(el.text, curProps);
  for (const child of el.children) {
    const ctag = child.tag;
    if (ctag === `${TEXT_NS}change-start`) {
      const cid = child.get(`${TEXT_NS}change-id`);
      if (deletionIds.has(cid)) activeDeletions.push(cid);
    } else if (ctag === `${TEXT_NS}change-end`) {
      const cid = child.get(`${TEXT_NS}change-id`);
      const idx = activeDeletions.indexOf(cid);
      if (idx >= 0) activeDeletions.splice(idx, 1);
    } else if (ctag === `${TEXT_NS}s`) {
      emit(" ".repeat(parseInt(child.get(`${TEXT_NS}c`, "1"), 10)), curProps);
    } else if (ctag === `${TEXT_NS}tab`) {
      emit("\t", curProps);
    } else if (ctag === `${TEXT_NS}line-break`) {
      emit("\n", curProps);
    } else if (
      ctag === `${TEXT_NS}note` ||
      ctag === `${DRAW_NS}frame` ||
      ctag === `${OFFICE_NS}annotation` ||
      ctag === `${TEXT_NS}tracked-changes`
    ) {
      // skip out-of-line elements
    } else if (ctag === `${TEXT_NS}span`) {
      const sname = child.get(`${TEXT_NS}style-name`);
      const spanProps = { ...curProps };
      if (sname) Object.assign(spanProps, resolveChain("text", sname, defaults.text, styles, (e) => e.props));
      walkStyledRuns(child, spanProps, defaults, styles, out, deletionIds, activeDeletions);
    } else {
      walkStyledRuns(child, curProps, defaults, styles, out, deletionIds, activeDeletions);
    }
    emit(child.tail, curProps);
  }
}

function parseFodtTables(body: XmlElement): FodtTable[] {
  const tables: FodtTable[] = [];
  for (const tbl of body.iter(`${TABLE_NS}table`)) {
    let numCols = 0;
    for (const child of tbl.children) {
      if (child.tag === `${TABLE_NS}table-column`) {
        numCols += parseInt(child.get(`${TABLE_NS}number-columns-repeated`, "1"), 10);
      } else if (child.tag === `${TABLE_NS}table-columns` || child.tag === `${TABLE_NS}table-header-columns`) {
        for (const col of child.findall(`${TABLE_NS}table-column`)) {
          numCols += parseInt(col.get(`${TABLE_NS}number-columns-repeated`, "1"), 10);
        }
      }
    }

    const rowEls: XmlElement[] = [];
    let headerRowCount = 0;
    for (const child of tbl.children) {
      if (child.tag === `${TABLE_NS}table-row`) {
        rowEls.push(child);
      } else if (child.tag === `${TABLE_NS}table-header-rows`) {
        const hrows = child.findall(`${TABLE_NS}table-row`);
        headerRowCount += hrows.length;
        rowEls.push(...hrows);
      } else if (child.tag === `${TABLE_NS}table-rows`) {
        rowEls.push(...child.findall(`${TABLE_NS}table-row`));
      }
    }

    const rows: FodtTableCell[][] = [];
    for (const rowEl of rowEls) {
      const rowCells: FodtTableCell[] = [];
      for (const cellEl of rowEl.children) {
        if (cellEl.tag === `${TABLE_NS}table-cell`) {
          const rep = parseInt(cellEl.get(`${TABLE_NS}number-columns-repeated`, "1"), 10);
          const rspan = parseInt(cellEl.get(`${TABLE_NS}number-rows-spanned`, "1"), 10);
          const cspan = parseInt(cellEl.get(`${TABLE_NS}number-columns-spanned`, "1"), 10);
          const parts: string[] = [];
          for (const p of cellEl.children) {
            if (p.tag === `${TEXT_NS}p` || p.tag === `${TEXT_NS}h`) {
              const buf: string[] = [];
              walkOdfInline(p, buf);
              const s = normalizeWs(buf.join(""));
              if (s) parts.push(s);
            }
          }
          const cell: FodtTableCell = { covered: false, rowsSpanned: rspan, colsSpanned: cspan, text: parts.join("\n") };
          for (let r = 0; r < rep; r++) rowCells.push(cell);
        } else if (cellEl.tag === `${TABLE_NS}covered-table-cell`) {
          const rep = parseInt(cellEl.get(`${TABLE_NS}number-columns-repeated`, "1"), 10);
          const cell: FodtTableCell = { covered: true, rowsSpanned: 1, colsSpanned: 1, text: "" };
          for (let r = 0; r < rep; r++) rowCells.push(cell);
        }
      }
      rows.push(rowCells);
    }
    tables.push({ numCols, rows, headerRowCount });
  }
  return tables;
}

function walkFodtLists(el: XmlElement, level: number, activeStyle: string, out: FodtListItem[]): void {
  for (const child of el.children) {
    if (child.tag === `${TEXT_NS}list`) {
      const sname = child.get(`${TEXT_NS}style-name`, activeStyle);
      for (const item of child.children) {
        if (item.tag === `${TEXT_NS}list-item` || item.tag === `${TEXT_NS}list-header`) {
          const svRaw = item.attrib[`${TEXT_NS}start-value`];
          const startValue = svRaw !== undefined ? parseInt(svRaw, 10) : null;
          const itemTexts: string[] = [];
          for (const sub of item.children) {
            if (sub.tag === `${TEXT_NS}p` || sub.tag === `${TEXT_NS}h`) {
              const buf: string[] = [];
              walkOdfInline(sub, buf);
              const s = normalizeWs(buf.join(""));
              if (s) itemTexts.push(s);
            }
          }
          out.push({ level: level + 1, styleName: sname, startValue, text: itemTexts.join(" ") });
          walkFodtLists(item, level + 1, sname, out);
        }
      }
    } else {
      walkFodtLists(child, level, activeStyle, out);
    }
  }
}

export function parseFodt(path: string): FodtDoc {
  const raw = readFileSync(path, "utf8");
  if (!raw.trim()) throw new Error(`empty FODT file: ${path}`);
  const root = parseXml(raw);
  const { defaults, pDefaults, styles, listStyles, pageLayouts, masterPages } = collectOdfStyles(root);
  const body = root.find(`${OFFICE_NS}body`);
  if (!body) throw new Error(`FODT missing office:body: ${path}`);
  const searchRoot = body.find(`${OFFICE_NS}text`) ?? body;

  const delIds = deletionRegionIds(searchRoot);
  const paragraphs = extractOdfParagraphsFromRoot(root);
  const rawParagraphs: string[] = [];
  const styledRuns: FodtSpanRun[][] = [];
  const paraProps: Record<string, string>[] = [];
  const tabStops: Array<[string, string]>[] = [];
  const headings: Array<[number, string]> = [];

  for (const p of iterBodyParagraphs(searchRoot)) {
    const rawBuf: string[] = [];
    walkOdfInline(p, rawBuf, delIds, []);
    const rawJoined = rawBuf.join("");
    if (normalizeWs(rawJoined)) rawParagraphs.push(rawJoined);
    if (p.tag === `${TEXT_NS}h`) {
      headings.push([parseInt(p.get(`${TEXT_NS}outline-level`, "1"), 10), normalizeWs(rawJoined)]);
    }
    const pname = p.get(`${TEXT_NS}style-name`);
    const baseProps = resolveChain("paragraph", pname, defaults.paragraph, styles, (e) => e.props);
    const runs: FodtSpanRun[] = [];
    walkStyledRuns(p, baseProps, defaults, styles, runs, delIds, []);
    if (runs.some((r) => Boolean(normalizeWs(r.text)))) {
      styledRuns.push(runs);
      paraProps.push(resolveChain("paragraph", pname, pDefaults.paragraph, styles, (e) => e.pProps));
      tabStops.push(resolveTabStopsChain("paragraph", pname, styles));
    }
  }

  const columnLayouts: Array<[number, string]> = [];
  for (const plProps of Object.values(pageLayouts)) {
    if ("_column_count" in plProps) {
      columnLayouts.push([parseInt(plProps._column_count, 10), plProps._column_gap ?? "0in"]);
    }
  }
  for (const st of styles.values()) columnLayouts.push(...st.cols);

  const metaEl = root.find(`${OFFICE_NS}meta`);
  let metaTitle = "";
  let metaCreator = "";
  if (metaEl) {
    const tEl = metaEl.find(`${DC_NS}title`);
    const cEl = metaEl.find(`${DC_NS}creator`) ?? metaEl.find(`${META_NS}initial-creator`);
    metaTitle = tEl ? normalizeWs(tEl.iterTextJoined()) : "";
    metaCreator = cEl ? normalizeWs(cEl.iterTextJoined()) : "";
  }

  const tables = parseFodtTables(searchRoot);
  const listItems: FodtListItem[] = [];
  walkFodtLists(searchRoot, 0, "", listItems);

  const links: FodtLink[] = Array.from(searchRoot.iter(`${TEXT_NS}a`)).map((a) => ({
    href: a.get(`${XLINK_NS}href`),
    text: normalizeWs(a.iterTextJoined()),
  }));

  const bookmarks: string[] = [];
  for (const el of searchRoot.iter()) {
    if (el.tag === `${TEXT_NS}bookmark` || el.tag === `${TEXT_NS}bookmark-start`) {
      const bm = el.get(`${TEXT_NS}name`);
      if (bm) bookmarks.push(bm);
    }
  }

  const notes: FodtNote[] = Array.from(searchRoot.iter(`${TEXT_NS}note`)).map((n) => ({
    noteClass: n.get(`${TEXT_NS}note-class`, "footnote"),
    citation: normalizeWs(n.find(`${TEXT_NS}note-citation`)?.iterTextJoined() ?? ""),
    body: normalizeWs(n.find(`${TEXT_NS}note-body`)?.iterTextJoined() ?? ""),
  }));

  const frames: FodtFrame[] = Array.from(searchRoot.iter(`${DRAW_NS}frame`)).map((fr) => ({
    name: fr.get(`${DRAW_NS}name`),
    anchorType: fr.get(`${TEXT_NS}anchor-type`),
    width: fr.get(`${SVG_NS}width`),
    height: fr.get(`${SVG_NS}height`),
    desc: normalizeWs(fr.find(`${SVG_NS}desc`)?.iterTextJoined() ?? ""),
    hasImage: fr.find(`${DRAW_NS}image`) !== null,
  }));

  const annotations: FodtAnnotation[] = Array.from(searchRoot.iter(`${OFFICE_NS}annotation`)).map((ann) => ({
    creator: normalizeWs(ann.find(`${DC_NS}creator`)?.iterTextJoined() ?? ""),
    text: ann
      .findall(`${TEXT_NS}p`)
      .map((p) => normalizeWs(p.iterTextJoined()))
      .filter(Boolean)
      .join(" "),
  }));

  const inlineChangeText = new Map<string, string[]>();
  const appendChange = (cid: string, txt: string) => {
    let arr = inlineChangeText.get(cid);
    if (!arr) {
      arr = [];
      inlineChangeText.set(cid, arr);
    }
    arr.push(txt);
  };
  for (const p of iterBodyParagraphs(searchRoot)) {
    const activeCids: string[] = [];
    const walkChange = (el: XmlElement) => {
      if (el.text) for (const cid of activeCids) appendChange(cid, el.text);
      for (const child of el.children) {
        if (child.tag === `${OFFICE_NS}annotation` || child.tag === `${TEXT_NS}tracked-changes`) continue;
        if (child.tag === `${TEXT_NS}change-start`) {
          const cid = child.get(`${TEXT_NS}change-id`);
          if (cid) activeCids.push(cid);
        } else if (child.tag === `${TEXT_NS}change-end`) {
          const cid = child.get(`${TEXT_NS}change-id`);
          const idx = activeCids.indexOf(cid);
          if (idx >= 0) activeCids.splice(idx, 1);
        } else {
          walkChange(child);
        }
        if (child.tail) for (const cid of activeCids) appendChange(cid, child.tail);
      }
    };
    walkChange(p);
  }

  const trackedChanges: FodtTrackedChange[] = [];
  for (const reg of searchRoot.iter(`${TEXT_NS}changed-region`)) {
    const rid = reg.get(`${XML_NS}id`) || reg.get(`${TEXT_NS}id`);
    for (const [kindTag, kindName] of [
      [`${TEXT_NS}deletion`, "deletion"],
      [`${TEXT_NS}insertion`, "insertion"],
      [`${TEXT_NS}format-change`, "format-change"],
    ] as const) {
      const act = reg.find(kindTag);
      if (!act) continue;
      const infoEl = act.find(`${OFFICE_NS}change-info`);
      const creatorEl = infoEl?.find(`${DC_NS}creator`);
      const creator = creatorEl ? normalizeWs(creatorEl.iterTextJoined()) : "";
      let inlineTxt = normalizeWs((inlineChangeText.get(rid) ?? []).join(""));
      if (!inlineTxt) {
        inlineTxt = act
          .findall(`${TEXT_NS}p`)
          .map((p) => normalizeWs(p.iterTextJoined()))
          .filter(Boolean)
          .join(" ");
      }
      trackedChanges.push({ kind: kindName, creator, text: inlineTxt });
    }
  }

  const mathExprs: MathExprSummary[] = Array.from(searchRoot.iter(`${MATH_NS}math`)).map((mEl) => {
    const fracs = Array.from(mEl.iter(`${MATH_NS}mfrac`)).length;
    const tokens: string[] = [];
    const collect = (node: XmlElement) => {
      if (node.tag === `${MATH_NS}annotation` || node.tag === `${MATH_NS}annotation-xml`) return;
      if (node.tag === `${MATH_NS}mi` || node.tag === `${MATH_NS}mn` || node.tag === `${MATH_NS}mo`) {
        const txt = normalizeWs(node.iterTextJoined());
        if (txt) tokens.push(txt);
        return;
      }
      for (const ch of node.children) collect(ch);
    };
    collect(mEl);
    return { fracs, tokens };
  });

  return {
    paragraphs,
    styledRuns,
    tables,
    listItems,
    listStyles,
    pageLayouts,
    masterPages,
    paraProps,
    links,
    bookmarks,
    notes,
    frames,
    annotations,
    trackedChanges,
    rawParagraphs,
    tabStops,
    headings,
    columnLayouts,
    metaTitle,
    metaCreator,
    mathExprs,
  };
}

export function extractDocxMathExprs(path: string): MathExprSummary[] {
  const entries = readZip(path);
  const root = parseXml(entries.get("word/document.xml")!.toString("utf8"));
  return Array.from(root.iter(`${M_NS}oMath`)).map((mEl) => {
    const fracs = Array.from(mEl.iter(`${M_NS}f`)).length;
    const tokens = Array.from(mEl.iter(`${M_NS}t`))
      .flatMap((t) => normalizeWs(t.text).match(/[A-Za-z0-9]+|[+\-*/=<>()]/g) ?? []);
    return { fracs, tokens };
  });
}

export function extractOdtMathExprs(path: string): MathExprSummary[] {
  const entries = readZip(path);
  const cRoot = parseXml(entries.get("content.xml")!.toString("utf8"));
  const exprs: MathExprSummary[] = [];
  for (const obj of cRoot.iter(`${DRAW_NS}object`)) {
    const href = obj.get(`${XLINK_NS}href`).replace(/^\.\//, "");
    const part = href ? `${href}/content.xml` : "";
    const buf = entries.get(part);
    if (!buf) continue;
    const mRoot = parseXml(buf.toString("utf8"));
    const fracs = Array.from(mRoot.iter(`${MATH_NS}mfrac`)).length;
    const tokens: string[] = [];
    const collect = (node: XmlElement) => {
      if (node.tag === `${MATH_NS}annotation` || node.tag === `${MATH_NS}annotation-xml`) return;
      if (node.tag === `${MATH_NS}mi` || node.tag === `${MATH_NS}mn` || node.tag === `${MATH_NS}mo`) {
        const txt = normalizeWs(node.iterTextJoined());
        if (txt) tokens.push(txt);
        return;
      }
      for (const ch of node.children) collect(ch);
    };
    collect(mRoot);
    exprs.push({ fracs, tokens });
  }
  return exprs;
}

export interface SheetCell {
  row: number;
  col: number;
  valueType: string;
  value: string;
  formula: string;
}

export interface SheetComment {
  ref: string;
  author: string;
  text: string;
}

export interface SheetHyperlink {
  ref: string;
  target: string;
}

export interface OutlineRowEntry {
  row: number;
  level: number;
  hidden: boolean;
}

export interface SheetData {
  name: string;
  cells: Map<string, SheetCell>;
  merges: string[];
  hiddenRows: number[];
  printRanges: string[];
  comments: SheetComment[];
  hyperlinks: SheetHyperlink[];
  outlineRows: OutlineRowEntry[];
}

function colLettersToIdx(letters: string): number {
  let col = 0;
  for (const ch of letters.toUpperCase()) col = col * 26 + (ch.charCodeAt(0) - 64);
  return col;
}

function idxToColLetters(idx: number): string {
  const out: string[] = [];
  let n = idx;
  while (n > 0) {
    const rem = (n - 1) % 26;
    n = Math.floor((n - 1) / 26);
    out.push(String.fromCharCode(65 + rem));
  }
  return out.reverse().join("");
}

function a1ToRc(ref: string): [number, number] {
  const m = /^([A-Za-z]+)(\d+)$/.exec(ref);
  if (!m) throw new Error(`invalid A1 ref ${ref}`);
  return [parseInt(m[2], 10), colLettersToIdx(m[1])];
}

function rcToA1(row: number, col: number): string {
  return `${idxToColLetters(col)}${row}`;
}

function excel1900SerialToIso(serial: number): string {
  const offset = serial > 60 ? 0 : 1;
  const ms = Date.UTC(1899, 11, 30) + (serial + offset) * 86400_000;
  return new Date(ms).toISOString().slice(0, 10);
}

function excel1904SerialToIso(serial: number): string {
  const ms = Date.UTC(1904, 0, 1) + serial * 86400_000;
  return new Date(ms).toISOString().slice(0, 10);
}

function resolveRelTarget(basePart: string, target: string): string {
  if (target.startsWith("/")) return target.slice(1);
  const baseDir = basePart.includes("/") ? basePart.slice(0, basePart.lastIndexOf("/")) : "";
  const combined = baseDir ? `${baseDir}/${target}` : target;
  const out: string[] = [];
  for (const p of combined.split("/")) {
    if (!p || p === ".") continue;
    if (p === "..") out.pop();
    else out.push(p);
  }
  return out.join("/");
}

function readRels(entries: Map<string, Buffer>, relsPath: string): Map<string, [string, string]> {
  const buf = entries.get(relsPath);
  const out = new Map<string, [string, string]>();
  if (!buf) return out;
  const root = parseXml(buf.toString("utf8"));
  for (const rel of root.findall(`${REL_NS}Relationship`)) {
    out.set(rel.get("Id"), [rel.get("Type"), rel.get("Target")]);
  }
  return out;
}

export function extractXlsxSheets(path: string): Map<string, SheetData> {
  const entries = readZip(path);
  const wbRoot = parseXml(entries.get("xl/workbook.xml")!.toString("utf8"));
  const wbPr = wbRoot.find(`${SML_NS}workbookPr`);
  const date1904Attr = wbPr?.get("date1904", "") ?? "";
  const isDate1904 = date1904Attr === "1" || date1904Attr === "true";
  const wbRels = readRels(entries, "xl/_rels/workbook.xml.rels");

  const shared: string[] = [];
  for (const [, target] of wbRels.values()) {
    if (target.endsWith("sharedStrings.xml")) {
      const sstRoot = parseXml(entries.get(resolveRelTarget("xl/workbook.xml", target))!.toString("utf8"));
      for (const si of sstRoot.findall(`${SML_NS}si`)) {
        shared.push(Array.from(si.iter(`${SML_NS}t`)).map((t) => t.text).join(""));
      }
    }
  }

  const dateStyleIds = new Set<number>();
  const percentStyleIds = new Set<number>();
  for (const [, target] of wbRels.values()) {
    if (target.endsWith("styles.xml")) {
      const stRoot = parseXml(entries.get(resolveRelTarget("xl/workbook.xml", target))!.toString("utf8"));
      const xfs = stRoot.find(`${SML_NS}cellXfs`);
      if (xfs) {
        xfs.findall(`${SML_NS}xf`).forEach((xf, idx) => {
          const nf = parseInt(xf.get("numFmtId", "0"), 10);
          if (nf >= 14 && nf <= 22) dateStyleIds.add(idx);
          if (nf === 9 || nf === 10) percentStyleIds.add(idx);
        });
      }
    }
  }

  const printAreasBySheetIdx = new Map<number, string[]>();
  const defNamesEl = wbRoot.find(`${SML_NS}definedNames`);
  if (defNamesEl) {
    for (const dn of defNamesEl.findall(`${SML_NS}definedName`)) {
      if (dn.get("name") !== "_xlnm.Print_Area") continue;
      const localRaw = dn.attrib.localSheetId;
      if (localRaw === undefined) continue;
      const localIdx = parseInt(localRaw, 10);
      const parts = dn.text
        .split(",")
        .map((p) => p.trim().replace(/^[^!]+!/, "").replace(/\$/g, ""))
        .filter(Boolean);
      printAreasBySheetIdx.set(localIdx, parts);
    }
  }

  const sheets = new Map<string, SheetData>();
  const sheetsEl = wbRoot.find(`${SML_NS}sheets`);
  if (!sheetsEl) return sheets;

  const sheetList = sheetsEl.findall(`${SML_NS}sheet`);
  for (let sheetIdx = 0; sheetIdx < sheetList.length; sheetIdx++) {
    const sh = sheetList[sheetIdx];
    const name = sh.get("name");
    const rid = sh.get(`${R_NS}id`);
    const [, target] = wbRels.get(rid)!;
    const wsPart = resolveRelTarget("xl/workbook.xml", target);
    const wsRoot = parseXml(entries.get(wsPart)!.toString("utf8"));
    const wsSlash = wsPart.lastIndexOf("/");
    const wsRelsPath =
      wsSlash >= 0 ? `${wsPart.slice(0, wsSlash)}/_rels/${wsPart.slice(wsSlash + 1)}.rels` : `_rels/${wsPart}.rels`;
    const wsRels = readRels(entries, wsRelsPath);
    const comments: SheetComment[] = [];
    for (const [, [relType, relTarget]] of wsRels) {
      if (relType.endsWith("/comments")) {
        const cPart = resolveRelTarget(wsPart, relTarget);
        const cBuf = entries.get(cPart);
        if (cBuf) {
          const cRoot = parseXml(cBuf.toString("utf8"));
          const authors =
            cRoot.find(`${SML_NS}authors`)?.findall(`${SML_NS}author`).map((a) => normalizeWs(a.iterTextJoined())) ?? [];
          const cList = cRoot.find(`${SML_NS}commentList`);
          if (cList) {
            for (const cEl of cList.findall(`${SML_NS}comment`)) {
              const ref = cEl.get("ref");
              const authIdx = parseInt(cEl.get("authorId", "0"), 10);
              const author = authors[authIdx] ?? "";
              const txt = normalizeWs(
                Array.from(cEl.iter(`${SML_NS}t`))
                  .map((t) => t.iterTextJoined())
                  .join("")
              );
              comments.push({ ref, author, text: txt });
            }
          }
        }
      }
    }
    comments.sort((a, b) =>
      a.ref !== b.ref ? (a.ref < b.ref ? -1 : 1) : a.author < b.author ? -1 : a.author > b.author ? 1 : 0
    );
    const cells = new Map<string, SheetCell>();
    const hiddenRows: number[] = [];
    const outlineRows: OutlineRowEntry[] = [];
    const sharedMasters = new Map<string, { anchorRow: number; anchorCol: number; expr: string }>();
    const shiftFormulaA1 = (expr: string, dr: number, dc: number): string =>
      expr.replace(/(\$?)([A-Za-z]{1,3})(\$?)(\d+)/g, (_m, absC: string, colL: string, absR: string, rowS: string) => {
        const nextCol = absC ? colL : idxToColLetters(Math.max(1, colLettersToIdx(colL) + dc));
        const nextRow = absR ? rowS : String(Math.max(1, parseInt(rowS, 10) + dr));
        return `${absC}${nextCol}${absR}${nextRow}`;
      });
    const sdata = wsRoot.find(`${SML_NS}sheetData`);
    if (sdata) {
      for (const rowEl of sdata.findall(`${SML_NS}row`)) {
        const rNum = parseInt(rowEl.get("r", "0"), 10);
        const hAttr = rowEl.get("hidden");
        const isHidden = hAttr === "1" || hAttr === "true";
        if (isHidden && rNum > 0 && !hiddenRows.includes(rNum)) {
          hiddenRows.push(rNum);
        }
        const oLvl = parseInt(rowEl.get("outlineLevel", "0"), 10);
        if (oLvl > 0 && rNum > 0) {
          outlineRows.push({ row: rNum, level: oLvl, hidden: isHidden });
        }
        for (const cEl of rowEl.findall(`${SML_NS}c`)) {
          const [rIdx, cIdx] = a1ToRc(cEl.get("r"));
          const key = `${rIdx},${cIdx}`;
          const tAttr = cEl.get("t", "n");
          const sAttr = cEl.attrib.s;
          const fEl = cEl.find(`${SML_NS}f`);
          const vEl = cEl.find(`${SML_NS}v`);
          let formula = fEl ? normalizeWs(fEl.text) : "";
          if (fEl && fEl.get("t") === "shared") {
            const si = fEl.get("si");
            if (formula) {
              sharedMasters.set(si, { anchorRow: rIdx, anchorCol: cIdx, expr: formula });
            } else {
              const master = sharedMasters.get(si);
              if (master) {
                formula = shiftFormulaA1(master.expr, rIdx - master.anchorRow, cIdx - master.anchorCol);
              }
            }
          }
          if (tAttr === "s") {
            const idx = vEl && vEl.text ? parseInt(vEl.text, 10) : 0;
            cells.set(key, { row: rIdx, col: cIdx, valueType: "string", value: shared[idx], formula });
          } else if (tAttr === "inlineStr") {
            const isEl = cEl.find(`${SML_NS}is`);
            const txt = isEl ? Array.from(isEl.iter(`${SML_NS}t`)).map((t) => t.text).join("") : "";
            cells.set(key, { row: rIdx, col: cIdx, valueType: "string", value: txt, formula });
          } else if (tAttr === "b") {
            const rawV = vEl ? vEl.text.trim() : "0";
            cells.set(key, {
              row: rIdx,
              col: cIdx,
              valueType: "boolean",
              value: rawV === "1" || rawV === "true" ? "true" : "false",
              formula,
            });
          } else if (tAttr === "str") {
            cells.set(key, { row: rIdx, col: cIdx, valueType: "string", value: vEl ? vEl.text : "", formula });
          } else if (tAttr === "e") {
            cells.set(key, { row: rIdx, col: cIdx, valueType: "error", value: vEl ? vEl.text.trim() : "", formula });
          } else {
            const rawV = vEl ? vEl.text.trim() : "";
            if (sAttr !== undefined && dateStyleIds.has(parseInt(sAttr, 10)) && rawV) {
              cells.set(key, {
                row: rIdx,
                col: cIdx,
                valueType: "date",
                value: (isDate1904 ? excel1904SerialToIso : excel1900SerialToIso)(Math.trunc(Number(rawV))),
                formula,
              });
            } else if (sAttr !== undefined && percentStyleIds.has(parseInt(sAttr, 10)) && rawV) {
              cells.set(key, { row: rIdx, col: cIdx, valueType: "percentage", value: rawV, formula });
            } else if (rawV) {
              cells.set(key, { row: rIdx, col: cIdx, valueType: "float", value: rawV, formula });
            }
          }
        }
      }
    }
    const merges: string[] = [];
    const mEl = wsRoot.find(`${SML_NS}mergeCells`);
    if (mEl) {
      for (const mc of mEl.findall(`${SML_NS}mergeCell`)) merges.push(mc.get("ref"));
    }
    const hyperlinks: SheetHyperlink[] = [];
    const hlWrap = wsRoot.find(`${SML_NS}hyperlinks`);
    if (hlWrap) {
      for (const hl of hlWrap.findall(`${SML_NS}hyperlink`)) {
        const ref = hl.get("ref");
        const hRid = hl.get(`${R_NS}id`);
        const loc = hl.get("location");
        const relEntry = hRid ? wsRels.get(hRid) : undefined;
        let linkTarget = relEntry ? relEntry[1] : "";
        if (linkTarget && !linkTarget.includes("://") && !linkTarget.startsWith("mailto:") && !linkTarget.startsWith("#")) {
          linkTarget = resolveRelTarget(wsPart, linkTarget);
        }
        if (loc) {
          linkTarget = linkTarget ? `${linkTarget}#${loc}` : `#${loc}`;
        }
        if (ref && linkTarget) hyperlinks.push({ ref, target: linkTarget });
      }
    }
    hyperlinks.sort((a, b) =>
      a.ref !== b.ref ? (a.ref < b.ref ? -1 : 1) : a.target < b.target ? -1 : a.target > b.target ? 1 : 0
    );
    hiddenRows.sort((a, b) => a - b);
    outlineRows.sort((a, b) => a.row - b.row);
    sheets.set(name, {
      name,
      cells,
      merges,
      hiddenRows,
      printRanges: printAreasBySheetIdx.get(sheetIdx) ?? [],
      comments,
      hyperlinks,
      outlineRows,
    });
  }
  return sheets;
}

function parseOdfSpreadsheet(root: XmlElement): Map<string, SheetData> {
  const body = root.find(`${OFFICE_NS}body`);
  if (!body) throw new Error("ODF spreadsheet missing office:body");
  const sp = body.find(`${OFFICE_NS}spreadsheet`);
  if (!sp) throw new Error("ODF spreadsheet missing office:spreadsheet");

  const sheets = new Map<string, SheetData>();
  for (const tbl of sp.findall(`${TABLE_NS}table`)) {
    const name = tbl.get(`${TABLE_NS}name`);
    const cells = new Map<string, SheetCell>();
    const merges: string[] = [];
    const hiddenRows: number[] = [];
    const comments: SheetComment[] = [];
    const hyperlinks: SheetHyperlink[] = [];
    const printRaw = tbl.get(`${TABLE_NS}print-ranges`, "").trim();
    const printRanges = printRaw
      ? printRaw
          .split(/\s+/)
          .map((rng) =>
            rng
              .split(":")
              .map((pt) => pt.replace(/^[^.]*\./, "").replace(/\$/g, ""))
              .join(":")
          )
          .filter(Boolean)
      : [];
    const outlineRows: OutlineRowEntry[] = [];
    let rIdx = 0;
    const walkOdfRows = (container: XmlElement, depth: number, groupCollapsed: boolean): void => {
      for (const ch of container.children) {
        if (ch.tag === `${TABLE_NS}table-row-group`) {
          const disp = ch.get(`${TABLE_NS}display`, "true");
          walkOdfRows(ch, depth + 1, groupCollapsed || disp === "false");
          continue;
        }
        if (ch.tag === `${TABLE_NS}table-header-rows`) {
          walkOdfRows(ch, depth, groupCollapsed);
          continue;
        }
        if (ch.tag !== `${TABLE_NS}table-row`) continue;
        const rowEl = ch;
        const rowRep = parseInt(rowEl.get(`${TABLE_NS}number-rows-repeated`, "1"), 10);
        rIdx += 1;
        const vis = rowEl.get(`${TABLE_NS}visibility`);
        const isHidden = groupCollapsed || vis === "filter" || vis === "collapse";
        if (isHidden && rowRep <= 1000) {
          for (let off = 0; off < rowRep; off++) hiddenRows.push(rIdx + off);
        }
        if (depth > 0 && rowRep <= 1000) {
          const clampedLvl = Math.min(depth, 7);
          for (let off = 0; off < rowRep; off++) {
            outlineRows.push({ row: rIdx + off, level: clampedLvl, hidden: isHidden });
          }
        }
      let cIdx = 0;
      for (const cellEl of rowEl.children) {
        if (cellEl.tag !== `${TABLE_NS}table-cell` && cellEl.tag !== `${TABLE_NS}covered-table-cell`) continue;
        const colRep = parseInt(cellEl.get(`${TABLE_NS}number-columns-repeated`, "1"), 10);
        if (cellEl.tag === `${TABLE_NS}covered-table-cell`) {
          cIdx += colRep;
          continue;
        }
        let vtype = cellEl.get(`${OFFICE_NS}value-type`);
        const formula = cellEl.get(`${TABLE_NS}formula`);
        const cspan = parseInt(cellEl.get(`${TABLE_NS}number-columns-spanned`, "1"), 10);
        const rspan = parseInt(cellEl.get(`${TABLE_NS}number-rows-spanned`, "1"), 10);
        if (cspan > 1 || rspan > 1) {
          merges.push(`${rcToA1(rIdx, cIdx + 1)}:${rcToA1(rIdx + rspan - 1, cIdx + cspan)}`);
        }
        const cellRef = rcToA1(rIdx, cIdx + 1);
        for (const ann of cellEl.findall(`${OFFICE_NS}annotation`)) {
          const creator = normalizeWs(ann.find(`${DC_NS}creator`)?.iterTextJoined() ?? "");
          const annText = ann
            .findall(`${TEXT_NS}p`)
            .map((p) => normalizeWs(p.iterTextJoined()))
            .filter(Boolean)
            .join("\n");
          comments.push({ ref: cellRef, author: creator, text: annText });
        }
        const directPs = cellEl.findall(`${TEXT_NS}p`);
        for (const p of directPs) {
          for (const a of p.iter(`${TEXT_NS}a`)) {
            const href = a.get(`${XLINK_NS}href`).trim();
            if (href) hyperlinks.push({ ref: cellRef, target: href });
          }
        }
        const textVal = directPs
          .map((p) => normalizeWs(p.iterTextJoined()))
          .filter(Boolean)
          .join("\n");
        let val = "";
        if (vtype === "float" || vtype === "percentage" || vtype === "currency") {
          val = cellEl.get(`${OFFICE_NS}value`, textVal);
        } else if (vtype === "boolean") val = cellEl.get(`${OFFICE_NS}boolean-value`, textVal).toLowerCase();
        else if (vtype === "date") val = cellEl.get(`${OFFICE_NS}date-value`, textVal);
        else if (formula && /^#(NULL!|DIV\/0!|VALUE!|REF!|NAME\?|NUM!|N\/A)$/.test(textVal)) {
          vtype = "error";
          val = textVal;
        } else if (vtype || textVal || formula) {
          vtype = vtype || "string";
          val = textVal;
        }
        if (val || formula) {
          for (let off = 0; off < colRep; off++) {
            const c = cIdx + 1 + off;
            cells.set(`${rIdx},${c}`, { row: rIdx, col: c, valueType: vtype, value: val, formula });
          }
        }
        cIdx += colRep;
      }
      rIdx += rowRep - 1;
      }
    };
    walkOdfRows(tbl, 0, false);
    hiddenRows.sort((a, b) => a - b);
    outlineRows.sort((a, b) => a.row - b.row);
    comments.sort((a, b) =>
      a.ref !== b.ref ? (a.ref < b.ref ? -1 : 1) : a.author < b.author ? -1 : a.author > b.author ? 1 : 0
    );
    hyperlinks.sort((a, b) =>
      a.ref !== b.ref ? (a.ref < b.ref ? -1 : 1) : a.target < b.target ? -1 : a.target > b.target ? 1 : 0
    );
    sheets.set(name, { name, cells, merges, hiddenRows, printRanges, comments, hyperlinks, outlineRows });
  }
  return sheets;
}

export function extractOdsSheets(path: string): Map<string, SheetData> {
  const entries = readZip(path);
  return parseOdfSpreadsheet(parseXml(entries.get("content.xml")!.toString("utf8")));
}

export function parseFods(path: string): Map<string, SheetData> {
  return parseOdfSpreadsheet(parseXml(readFileSync(path, "utf8")));
}

export interface DefinedNameEntry {
  name: string;
  localSheetId: number | null;
}

export function extractXlsxDefinedNames(path: string): DefinedNameEntry[] {
  const entries = readZip(path);
  const wbRoot = parseXml(entries.get("xl/workbook.xml")!.toString("utf8"));
  const dnWrap = wbRoot.find(`${SML_NS}definedNames`);
  if (!dnWrap) return [];
  return dnWrap.findall(`${SML_NS}definedName`).map((el) => ({
    name: el.get("name"),
    localSheetId: el.attrib.localSheetId !== undefined ? parseInt(el.attrib.localSheetId, 10) : null,
  }));
}

export function extractOdsNamedExpressions(path: string): DefinedNameEntry[] {
  const entries = readZip(path);
  const root = parseXml(entries.get("content.xml")!.toString("utf8"));
  const sp = root.find(`${OFFICE_NS}body`)?.find(`${OFFICE_NS}spreadsheet`);
  if (!sp) return [];
  const out: DefinedNameEntry[] = [];
  const collect = (wrap: XmlElement, localSheetId: number | null) => {
    for (const ch of wrap.children) {
      if (ch.tag === `${TABLE_NS}named-range` || ch.tag === `${TABLE_NS}named-expression`) {
        out.push({ name: ch.get(`${TABLE_NS}name`), localSheetId });
      }
    }
  };
  sp.findall(`${TABLE_NS}table`).forEach((tbl, idx) => {
    for (const ne of tbl.findall(`${TABLE_NS}named-expressions`)) collect(ne, idx);
  });
  for (const ne of sp.findall(`${TABLE_NS}named-expressions`)) collect(ne, null);
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

export interface SlideBulletItem {
  level: number;
  text: string;
}

export interface SlideShape {
  name: string;
  placeholder: string;
  fillType: string;
  textLines: string[];
  bulletItems: SlideBulletItem[];
}

export interface SlideComment {
  author: string;
  text: string;
}

export interface SlideData {
  widthEmu: number;
  heightEmu: number;
  shapes: SlideShape[];
  tables: string[][][];
  groupCount: number;
  notes: string[];
  transition: string;
  hidden: boolean;
  footerText: string;
  comments: SlideComment[];
}

function odfLenToEmu(raw: string): number {
  const s = raw.trim();
  if (s.endsWith("cm")) return Math.round(parseFloat(s.slice(0, -2)) * 360000);
  if (s.endsWith("in")) return Math.round(parseFloat(s.slice(0, -2)) * 914400);
  if (s.endsWith("pt")) return Math.round(parseFloat(s.slice(0, -2)) * 12700);
  throw new Error(`unsupported ODF length ${raw}`);
}

function normalizePhRole(raw: string): string {
  if (raw === "title" || raw === "ctrTitle") return "title";
  if (raw === "body" || raw === "outline" || raw === "subTitle") return "body";
  if (raw === "notes") return "notes";
  return raw;
}

export function extractPptxSlides(path: string): SlideData[] {
  const entries = readZip(path);
  const presRoot = parseXml(entries.get("ppt/presentation.xml")!.toString("utf8"));
  const presRels = readRels(entries, "ppt/_rels/presentation.xml.rels");
  const szEl = presRoot.find(`${PML_NS}sldSz`);
  const widthEmu = szEl ? parseInt(szEl.get("cx", "0"), 10) : 0;
  const heightEmu = szEl ? parseInt(szEl.get("cy", "0"), 10) : 0;

  const commentAuthors = new Map<number, string>();
  for (const [relType, aTarget] of presRels.values()) {
    if (relType.endsWith("/commentAuthors")) {
      const aPart = resolveRelTarget("ppt/presentation.xml", aTarget);
      const aBuf = entries.get(aPart);
      if (aBuf) {
        const aRoot = parseXml(aBuf.toString("utf8"));
        for (const ca of aRoot.findall(`${PML_NS}cmAuthor`)) {
          const aid = parseInt(ca.get("id", "-1"), 10);
          if (aid >= 0) commentAuthors.set(aid, normalizeWs(ca.get("name", "")));
        }
      }
    }
  }

  const fillStyleKinds: string[] = [];
  const bgFillStyleKinds: string[] = [];
  const themeBuf = entries.get("ppt/theme/theme1.xml");
  if (themeBuf) {
    const themeRoot = parseXml(themeBuf.toString("utf8"));
    const fmt = themeRoot.find(`.//${A_NS}fmtScheme`);
    const classifyFillEl = (el: XmlElement): string =>
      el.tag === `${A_NS}gradFill` ? "gradient" : el.tag === `${A_NS}solidFill` ? "solid" : "";
    const fl = fmt?.find(`${A_NS}fillStyleLst`);
    if (fl) for (const ch of fl.children) fillStyleKinds.push(classifyFillEl(ch));
    const bfl = fmt?.find(`${A_NS}bgFillStyleLst`);
    if (bfl) for (const ch of bfl.children) bgFillStyleKinds.push(classifyFillEl(ch));
  }

  const slides: SlideData[] = [];
  const sldList = presRoot.find(`${PML_NS}sldIdLst`);
  if (!sldList) return slides;

  for (const sldId of sldList.findall(`${PML_NS}sldId`)) {
    const rid = sldId.get(`${R_NS}id`);
    const [, target] = presRels.get(rid)!;
    const slidePart = resolveRelTarget("ppt/presentation.xml", target);
    const sldRoot = parseXml(entries.get(slidePart)!.toString("utf8"));
    const showAttr = sldRoot.attrib["show"];
    const hidden = showAttr === "0" || showAttr === "false";
    let footerText = "";
    const spTree = sldRoot.find(`.//${PML_NS}spTree`);
    const shapes: SlideShape[] = [];
    const tables: string[][][] = [];
    let groupCount = 0;
    const pushSp = (sp: XmlElement) => {
      const nv = sp.find(`${PML_NS}nvSpPr`);
      const cNv = nv?.find(`${PML_NS}cNvPr`);
      const name = cNv ? cNv.get("name") : "";
      const ph = nv?.find(`${PML_NS}nvPr`)?.find(`${PML_NS}ph`);
      const phType = ph ? ph.get("type", "body") : "";
      const role = normalizePhRole(phType);
      const lines: string[] = [];
      const bulletItems: SlideBulletItem[] = [];
      const tx = sp.find(`${PML_NS}txBody`);
      if (tx) {
        for (const p of tx.findall(`${A_NS}p`)) {
          const pPr = p.find(`${A_NS}pPr`);
          const txt = normalizeWs(Array.from(p.iter(`${A_NS}t`)).map((t) => t.text).join(""));
          if (txt) {
            lines.push(txt);
            if (pPr && !pPr.find(`${A_NS}buNone`) && (pPr.find(`${A_NS}buChar`) || pPr.find(`${A_NS}buAutoNum`))) {
              const lvl = Math.min(8, Math.max(0, parseInt(pPr.get("lvl", "0"), 10) || 0));
              bulletItems.push({ level: lvl, text: txt });
            }
          }
        }
      }
      if (phType === "ftr") {
        if (lines.length > 0) footerText = lines.join(" ");
        return;
      }
      const spPr = sp.find(`${PML_NS}spPr`);
      let fillType = spPr?.find(`${A_NS}gradFill`) ? "gradient" : spPr?.find(`${A_NS}solidFill`) ? "solid" : "";
      if (!fillType && !spPr?.find(`${A_NS}noFill`)) {
        const fillRef = sp.find(`${PML_NS}style`)?.find(`${A_NS}fillRef`);
        if (fillRef) {
          const idx = parseInt(fillRef.get("idx", "0"), 10) || 0;
          if (idx >= 1 && idx <= 999) fillType = fillStyleKinds[idx - 1] ?? "";
          else if (idx >= 1001) fillType = bgFillStyleKinds[idx - 1001] ?? "";
        }
      }
      shapes.push({ name, placeholder: role, fillType, textLines: lines, bulletItems });
    };
    const walkSpTree = (node: XmlElement) => {
      for (const ch of node.children) {
        if (ch.tag === `${PML_NS}sp`) {
          pushSp(ch);
        } else if (ch.tag === `${PML_NS}grpSp`) {
          groupCount += 1;
          walkSpTree(ch);
        } else if (ch.tag === `${PML_NS}graphicFrame`) {
          for (const tbl of ch.iter(`${A_NS}tbl`)) {
            const rows: string[][] = [];
            for (const tr of tbl.findall(`${A_NS}tr`)) {
              const rowCells: string[] = [];
              for (const tc of tr.findall(`${A_NS}tc`)) {
                const cellText = normalizeWs(
                  Array.from(tc.iter(`${A_NS}p`)).map((p) => Array.from(p.iter(`${A_NS}t`)).map((t) => t.text).join("")).join(" ")
                );
                rowCells.push(cellText);
              }
              rows.push(rowCells);
            }
            tables.push(rows);
          }
        }
      }
    };
    if (spTree) walkSpTree(spTree);

    const notes: string[] = [];
    const comments: SlideComment[] = [];
    const lastSlash = slidePart.lastIndexOf("/");
    const relsPart = `${slidePart.slice(0, lastSlash)}/_rels/${slidePart.slice(lastSlash + 1)}.rels`;
    const sRels = readRels(entries, relsPart);
    for (const [relType, nTarget] of sRels.values()) {
      if (relType.endsWith("/notesSlide")) {
        const notesPart = resolveRelTarget(slidePart, nTarget);
        const nRoot = parseXml(entries.get(notesPart)!.toString("utf8"));
        for (const sp of nRoot.iter(`${PML_NS}sp`)) {
          const tx = sp.find(`${PML_NS}txBody`);
          if (!tx) continue;
          for (const p of tx.findall(`${A_NS}p`)) {
            const txt = normalizeWs(Array.from(p.iter(`${A_NS}t`)).map((t) => t.text).join(""));
            if (txt) notes.push(txt);
          }
        }
      } else if (relType.endsWith("/comments")) {
        const cPart = resolveRelTarget(slidePart, nTarget);
        const cBuf = entries.get(cPart);
        if (cBuf) {
          const cRoot = parseXml(cBuf.toString("utf8"));
          for (const cm of cRoot.findall(`${PML_NS}cm`)) {
            const aid = parseInt(cm.get("authorId", "-1"), 10);
            const author = commentAuthors.get(aid) ?? "";
            const txt = normalizeWs(cm.find(`${PML_NS}text`)?.iterTextJoined() ?? "");
            comments.push({ author, text: txt });
          }
        }
      }
    }
    const trEl = sldRoot.find(`${PML_NS}transition`);
    const transition =
      trEl && trEl.children.length > 0 ? trEl.children[0].tag.replace(/^\{[^}]*\}/, "") : "";
    slides.push({ widthEmu, heightEmu, shapes, tables, groupCount, notes, transition, hidden, footerText, comments });
  }
  return slides;
}

function parseOdfPresentation(contentRoot: XmlElement, stylesRoot?: XmlElement): SlideData[] {
  const { pageLayouts, masterPages } = collectOdfStyles(stylesRoot ?? contentRoot);
  const graphicFills: Record<string, string> = {};
  const drawingPageTransitions: Record<string, string> = {};
  const drawingPageHidden: Record<string, boolean> = {};
  const drawingPageDisplayFooter: Record<string, boolean> = {};
  for (const r of [stylesRoot, contentRoot]) {
    if (!r) continue;
    for (const sec of [`${OFFICE_NS}styles`, `${OFFICE_NS}automatic-styles`]) {
      const sEl = r.find(sec);
      if (!sEl) continue;
      for (const st of sEl.findall(`${STYLE_NS}style`)) {
        const fam = st.get(`${STYLE_NS}family`);
        const sname = st.get(`${STYLE_NS}name`);
        if (!sname) continue;
        if (fam === "graphic") {
          const gp = st.find(`${STYLE_NS}graphic-properties`);
          const f = gp ? gp.get(`${DRAW_NS}fill`) : "";
          if (f) graphicFills[sname] = f;
        } else if (fam === "drawing-page") {
          const dpp = st.find(`${STYLE_NS}drawing-page-properties`);
          const tr = dpp ? dpp.get(`${SMIL_NS}type`) || dpp.get(`${PRES_NS}transition-style`) : "";
          if (tr) drawingPageTransitions[sname] = tr;
          if (dpp) {
            if (dpp.get(`${PRES_NS}visibility`) === "hidden") drawingPageHidden[sname] = true;
            if (dpp.attrib[`${PRES_NS}display-footer`] !== undefined) {
              drawingPageDisplayFooter[sname] = dpp.get(`${PRES_NS}display-footer`) !== "false";
            }
          }
        }
      }
    }
  }
  const body = contentRoot.find(`${OFFICE_NS}body`);
  if (!body) throw new Error("ODF presentation missing office:body");
  const pres = body.find(`${OFFICE_NS}presentation`);
  if (!pres) throw new Error("ODF presentation missing office:presentation");

  const footerDecls: Record<string, string> = {};
  for (const fd of pres.findall(`${PRES_NS}footer-decl`)) {
    const fName = fd.get(`${PRES_NS}name`);
    if (fName) footerDecls[fName] = normalizeWs(fd.iterTextJoined());
  }

  const slides: SlideData[] = [];
  for (const page of pres.findall(`${DRAW_NS}page`)) {
    const mpName = page.get(`${DRAW_NS}master-page-name`);
    const plName = masterPages[mpName]?.["page-layout-name"] ?? "";
    const pl = pageLayouts[plName] ?? {};
    const widthEmu = "page-width" in pl ? odfLenToEmu(pl["page-width"]) : 0;
    const heightEmu = "page-height" in pl ? odfLenToEmu(pl["page-height"]) : 0;
    const dpStyle = page.get(`${DRAW_NS}style-name`);
    const hidden = Boolean(drawingPageHidden[dpStyle]);
    const useFooter = page.get(`${PRES_NS}use-footer-name`);
    const showFooter = drawingPageDisplayFooter[dpStyle] ?? true;
    const footerText = useFooter && showFooter ? (footerDecls[useFooter] ?? "") : "";

    const indexed: Array<[number, number, SlideShape]> = [];
    const tables: string[][][] = [];
    let groupCount = 0;
    let seq = 0;
    const walkDrawContainer = (container: XmlElement) => {
      for (const ch of container.children) {
        if (ch.tag === `${DRAW_NS}frame` || ch.tag === `${DRAW_NS}custom-shape`) {
          const tbl = ch.tag === `${DRAW_NS}frame` ? ch.find(`${TABLE_NS}table`) : undefined;
          if (tbl) {
            const rows: string[][] = [];
            for (const tr of tbl.findall(`${TABLE_NS}table-row`)) {
              const rowCells: string[] = [];
              for (const tc of tr.findall(`${TABLE_NS}table-cell`)) {
                const cellText = normalizeWs(
                  tc.findall(`${TEXT_NS}p`).map((p) => p.iterTextJoined()).join(" ")
                );
                rowCells.push(cellText);
              }
              rows.push(rowCells);
            }
            tables.push(rows);
            continue;
          }
          const zRaw = ch.attrib[`${DRAW_NS}z-index`];
          const zVal = zRaw !== undefined ? parseInt(zRaw, 10) : seq;
          const name = ch.get(`${DRAW_NS}name`);
          const role = normalizePhRole(ch.get(`${PRES_NS}class`));
          const fillType = graphicFills[ch.get(`${DRAW_NS}style-name`)] ?? "";
          const lines: string[] = [];
          const bulletItems: SlideBulletItem[] = [];
          const walkTextBox = (node: XmlElement, listDepth: number) => {
            for (const child of node.children) {
              if (child.tag === `${TEXT_NS}p`) {
                const txt = normalizeWs(child.iterTextJoined());
                if (txt) {
                  lines.push(txt);
                  if (listDepth > 0) bulletItems.push({ level: Math.min(8, listDepth - 1), text: txt });
                }
              } else if (child.tag === `${TEXT_NS}list`) {
                walkTextBox(child, listDepth + 1);
              } else if (child.tag === `${TEXT_NS}list-item`) {
                walkTextBox(child, listDepth);
              }
            }
          };
          const tb = ch.find(`${DRAW_NS}text-box`);
          if (tb) walkTextBox(tb, 0);
          else if (ch.tag === `${DRAW_NS}custom-shape`) walkTextBox(ch, 0);
          indexed.push([zVal, seq, { name, placeholder: role, fillType, textLines: lines, bulletItems }]);
          seq += 1;
        } else if (ch.tag === `${DRAW_NS}g`) {
          groupCount += 1;
          walkDrawContainer(ch);
        }
      }
    };
    walkDrawContainer(page);
    indexed.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const shapes = indexed.map((item) => item[2]);

    const notes: string[] = [];
    const notesEl = page.find(`${PRES_NS}notes`);
    if (notesEl) {
      for (const fr of notesEl.findall(`${DRAW_NS}frame`)) {
        const tb = fr.find(`${DRAW_NS}text-box`);
        if (tb) {
          for (const p of tb.findall(`${TEXT_NS}p`)) {
            const txt = normalizeWs(p.iterTextJoined());
            if (txt) notes.push(txt);
          }
        }
      }
    }
    const comments: SlideComment[] = [];
    for (const ann of page.findall(`${OFFICE_NS}annotation`)) {
      const author = normalizeWs(ann.find(`${DC_NS}creator`)?.iterTextJoined() ?? "");
      const txt = normalizeWs(ann.findall(`${TEXT_NS}p`).map((p) => p.iterTextJoined()).join(" "));
      comments.push({ author, text: txt });
    }
    const transition = drawingPageTransitions[dpStyle] ?? "";
    slides.push({ widthEmu, heightEmu, shapes, tables, groupCount, notes, transition, hidden, footerText, comments });
  }
  return slides;
}

export function extractOdpSlides(path: string): SlideData[] {
  const entries = readZip(path);
  const cRoot = parseXml(entries.get("content.xml")!.toString("utf8"));
  const sBuf = entries.get("styles.xml");
  const sRoot = sBuf ? parseXml(sBuf.toString("utf8")) : undefined;
  return parseOdfPresentation(cRoot, sRoot);
}

export function parseFodp(path: string): SlideData[] {
  const root = parseXml(readFileSync(path, "utf8"));
  return parseOdfPresentation(root, root);
}

export interface PivotTableSummary {
  name: string;
  targetRange: string;
  sourceRange: string;
  rowFields: string[];
  dataFields: Array<{ field: string; fn: string }>;
  grandTotal: string;
}

function normalizePivotRange(raw: string, fallbackSheet = ""): string {
  const clean = raw.replace(/\$/g, "").trim();
  if (!clean) return "";
  if (clean.includes(".")) {
    const parts = clean.split(":");
    const dot0 = parts[0].lastIndexOf(".");
    const sh = dot0 >= 0 ? parts[0].slice(0, dot0) : fallbackSheet;
    const c0 = dot0 >= 0 ? parts[0].slice(dot0 + 1) : parts[0];
    if (parts.length === 1) return sh ? `${sh}!${c0}` : c0;
    const dot1 = parts[1].lastIndexOf(".");
    const c1 = dot1 >= 0 ? parts[1].slice(dot1 + 1) : parts[1];
    return sh ? `${sh}!${c0}:${c1}` : `${c0}:${c1}`;
  }
  if (!clean.includes("!") && fallbackSheet) return `${fallbackSheet}!${clean}`;
  return clean;
}

function normalizePivotFn(raw: string): string {
  const s = raw.trim();
  if (!s) return "sum";
  if (s === "countNums") return "countnums";
  if (s === "stdDev") return "stdev";
  if (s === "stdDevp") return "stdevp";
  return s.toLowerCase();
}

export function extractXlsxPivotTables(path: string): PivotTableSummary[] {
  const entries = readZip(path);
  const wbRoot = parseXml(entries.get("xl/workbook.xml")!.toString("utf8"));
  const wbRels = readRels(entries, "xl/_rels/workbook.xml.rels");
  const sheetsEl = wbRoot.find(`${SML_NS}sheets`);
  if (!sheetsEl) return [];
  const out: PivotTableSummary[] = [];

  for (const sh of sheetsEl.findall(`${SML_NS}sheet`)) {
    const shName = sh.get("name");
    const rid = sh.get(`${R_NS}id`);
    const rel = wbRels.get(rid);
    if (!rel) continue;
    const wsPart = resolveRelTarget("xl/workbook.xml", rel[1]);
    const wsSlash = wsPart.lastIndexOf("/");
    const wsRelsPath =
      wsSlash >= 0 ? `${wsPart.slice(0, wsSlash)}/_rels/${wsPart.slice(wsSlash + 1)}.rels` : `_rels/${wsPart}.rels`;
    const wsRels = readRels(entries, wsRelsPath);
    for (const [, [relType, relTarget]] of wsRels) {
      if (!relType.endsWith("/pivotTable")) continue;
      const ptPart = resolveRelTarget(wsPart, relTarget);
      const ptBuf = entries.get(ptPart);
      if (!ptBuf) continue;
      const ptRoot = parseXml(ptBuf.toString("utf8"));
      const ptSlash = ptPart.lastIndexOf("/");
      const ptRelsPath =
        ptSlash >= 0 ? `${ptPart.slice(0, ptSlash)}/_rels/${ptPart.slice(ptSlash + 1)}.rels` : `_rels/${ptPart}.rels`;
      const ptRels = readRels(entries, ptRelsPath);

      let sourceRange = "";
      let cacheFields: string[] = [];
      for (const [, [cType, cTarget]] of ptRels) {
        if (!cType.endsWith("/pivotCacheDefinition")) continue;
        const cPart = resolveRelTarget(ptPart, cTarget);
        const cBuf = entries.get(cPart);
        if (!cBuf) continue;
        const cRoot = parseXml(cBuf.toString("utf8"));
        const wsSrc = cRoot.find(`${SML_NS}cacheSource`)?.find(`${SML_NS}worksheetSource`);
        if (wsSrc) {
          sourceRange = normalizePivotRange(wsSrc.get("ref"), wsSrc.get("sheet"));
        }
        cacheFields =
          cRoot
            .find(`${SML_NS}cacheFields`)
            ?.findall(`${SML_NS}cacheField`)
            .map((cf) => cf.get("name")) ?? [];
      }

      const locEl = ptRoot.find(`${SML_NS}location`);
      const targetRange = normalizePivotRange(locEl?.get("ref") ?? "", shName);
      const rowFields: string[] = [];
      const rfWrap = ptRoot.find(`${SML_NS}rowFields`);
      if (rfWrap) {
        for (const f of rfWrap.findall(`${SML_NS}field`)) {
          const x = parseInt(f.get("x", "0"), 10);
          rowFields.push(x === -2 ? "Values" : cacheFields[x] ?? "");
        }
      }
      const dataFields: Array<{ field: string; fn: string }> = [];
      const dfWrap = ptRoot.find(`${SML_NS}dataFields`);
      if (dfWrap) {
        for (const df of dfWrap.findall(`${SML_NS}dataField`)) {
          const fld = parseInt(df.get("fld", "0"), 10);
          const fn = normalizePivotFn(df.get("subtotal"));
          dataFields.push({ field: cacheFields[fld] ?? "", fn });
        }
      }
      const rGtRaw = ptRoot.attrib.rowGrandTotals;
      const cGtRaw = ptRoot.attrib.colGrandTotals;
      const rGt = rGtRaw === undefined ? true : rGtRaw !== "0" && rGtRaw !== "false";
      const cGt = cGtRaw === undefined ? true : cGtRaw !== "0" && cGtRaw !== "false";
      const grandTotal = rGt && cGt ? "both" : rGt ? "row" : cGt ? "column" : "none";
      out.push({ name: ptRoot.get("name"), targetRange, sourceRange, rowFields, dataFields, grandTotal });
    }
  }
  return out.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
}

export function extractOdsDataPilots(path: string): PivotTableSummary[] {
  const entries = readZip(path);
  const root = parseXml(entries.get("content.xml")!.toString("utf8"));
  const sp = root.find(`${OFFICE_NS}body`)?.find(`${OFFICE_NS}spreadsheet`);
  if (!sp) return [];
  const wrap = sp.find(`${TABLE_NS}data-pilot-tables`);
  if (!wrap) return [];
  const out: PivotTableSummary[] = [];
  for (const dpt of wrap.findall(`${TABLE_NS}data-pilot-table`)) {
    const name = dpt.get(`${TABLE_NS}name`);
    const targetRange = normalizePivotRange(dpt.get(`${TABLE_NS}target-range-address`));
    const srcEl = dpt.find(`${TABLE_NS}source-cell-range`);
    const sourceRange = srcEl ? normalizePivotRange(srcEl.get(`${TABLE_NS}cell-range-address`)) : "";
    const rowFields: string[] = [];
    const dataFields: Array<{ field: string; fn: string }> = [];
    for (const f of dpt.findall(`${TABLE_NS}data-pilot-field`)) {
      const ori = f.get(`${TABLE_NS}orientation`);
      const isLayout = f.get(`${TABLE_NS}is-data-layout-field`) === "true";
      const srcField = isLayout ? "Values" : f.get(`${TABLE_NS}source-field-name`);
      if (ori === "row") rowFields.push(srcField);
      else if (ori === "data") dataFields.push({ field: srcField, fn: normalizePivotFn(f.get(`${TABLE_NS}function`)) });
    }
    const gtEl = dpt.find(`${TABLE_NS}data-pilot-grand-total`);
    const grandTotal = gtEl?.get(`${TABLE_NS}display`) || "both";
    out.push({ name, targetRange, sourceRange, rowFields, dataFields, grandTotal });
  }
  return out.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
}

export interface FormControlSummary {
  name: string;
  kind: "text" | "dropdown" | "checkbox";
  value: string;
  checked: boolean | null;
  options: string[];
}

function parseWmlToggleElement(el: XmlElement | null): boolean | null {
  if (!el) return null;
  const raw = el.attrib[`${W_NS}val`];
  if (raw === undefined) return true;
  if (raw === "1" || raw === "true" || raw === "on") return true;
  if (raw === "0" || raw === "false" || raw === "off") return false;
  return null;
}

export function extractDocxFormControls(path: string): FormControlSummary[] {
  const entries = readZip(path);
  const root = parseXml(entries.get("word/document.xml")!.toString("utf8"));
  const out: FormControlSummary[] = [];

  for (const sdt of root.iter(`${W_NS}sdt`)) {
    const pr = sdt.find(`${W_NS}sdtPr`);
    if (!pr) continue;
    const name =
      pr.find(`${W_NS}alias`)?.get(`${W_NS}val`) || pr.find(`${W_NS}tag`)?.get(`${W_NS}val`) || "";
    const content = sdt.find(`${W_NS}sdtContent`);
    const val = content
      ? normalizeWs(
          Array.from(content.iter(`${W_NS}t`))
            .map((t) => t.text)
            .join("")
        )
      : "";
    const listEl = pr.find(`${W_NS}dropDownList`) ?? pr.find(`${W_NS}comboBox`);
    if (listEl) {
      const options = listEl
        .findall(`${W_NS}listItem`)
        .map((li) => li.get(`${W_NS}displayText`) || li.get(`${W_NS}value`))
        .filter(Boolean);
      out.push({ name, kind: "dropdown", value: val, checked: null, options });
    } else {
      out.push({ name, kind: "text", value: val, checked: null, options: [] });
    }
  }

  for (const ff of root.iter(`${W_NS}ffData`)) {
    const name = ff.find(`${W_NS}name`)?.get(`${W_NS}val`) ?? "";
    const cb = ff.find(`${W_NS}checkBox`);
    if (cb) {
      const checkedVal =
        parseWmlToggleElement(cb.find(`${W_NS}checked`)) ??
        parseWmlToggleElement(cb.find(`${W_NS}default`)) ??
        false;
      out.push({ name, kind: "checkbox", value: "", checked: checkedVal, options: [] });
      continue;
    }
    const dd = ff.find(`${W_NS}ddList`);
    if (dd) {
      const options = dd
        .findall(`${W_NS}listEntry`)
        .map((e) => e.get(`${W_NS}val`))
        .filter(Boolean);
      const resStr = dd.find(`${W_NS}result`)?.attrib[`${W_NS}val`];
      const defStr = dd.find(`${W_NS}default`)?.attrib[`${W_NS}val`];
      const idx = parseInt(resStr ?? defStr ?? "0", 10);
      out.push({ name, kind: "dropdown", value: options[idx] ?? "", checked: null, options });
      continue;
    }
    const ti = ff.find(`${W_NS}textInput`);
    if (ti) {
      const val = ti.find(`${W_NS}default`)?.get(`${W_NS}val`) ?? "";
      out.push({ name, kind: "text", value: val, checked: null, options: [] });
    }
  }

  return out.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
}

export function extractOdtFormControls(path: string): FormControlSummary[] {
  const entries = readZip(path);
  const root = parseXml(entries.get("content.xml")!.toString("utf8"));
  const textBody = root.find(`${OFFICE_NS}body`)?.find(`${OFFICE_NS}text`);
  if (!textBody) return [];
  const forms = textBody.find(`${OFFICE_NS}forms`);
  if (!forms) return [];
  const out: FormControlSummary[] = [];

  for (const frm of forms.findall(`${FORM_NS}form`)) {
    for (const ch of frm.children) {
      const name = ch.get(`${FORM_NS}name`);
      if (!name) continue;
      if (ch.tag === `${FORM_NS}checkbox`) {
        const st = ch.get(`${FORM_NS}current-state`) || ch.get(`${FORM_NS}state`) || "unchecked";
        out.push({ name, kind: "checkbox", value: "", checked: st === "checked", options: [] });
      } else if (ch.tag === `${FORM_NS}text` || ch.tag === `${FORM_NS}formatted-text`) {
        const val = ch.attrib[`${FORM_NS}current-value`] ?? ch.get(`${FORM_NS}value`);
        out.push({ name, kind: "text", value: val, checked: null, options: [] });
      } else if (ch.tag === `${FORM_NS}listbox` || ch.tag === `${FORM_NS}combobox`) {
        const opts = ch.findall(`${FORM_NS}option`);
        const options = opts.map((o) => o.get(`${FORM_NS}label`) || o.get(`${FORM_NS}value`));
        let selected = ch.attrib[`${FORM_NS}current-value`] ?? ch.get(`${FORM_NS}value`);
        const curSel = opts.find((o) => o.get(`${FORM_NS}current-selected`) === "true");
        const defSel = opts.find((o) => o.get(`${FORM_NS}selected`) === "true");
        const picked = curSel ?? defSel;
        if (picked) {
          selected = picked.get(`${FORM_NS}label`) || picked.get(`${FORM_NS}value`);
        }
        out.push({ name, kind: "dropdown", value: selected, checked: null, options });
      }
    }
  }

  return out.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
}

export interface ChartSeriesSummary {
  name: string;
  categories: string[];
  values: string[];
  cellRange: string;
}

export interface ChartSummary {
  kind: string;
  title: string;
  legendPos: string;
  series: ChartSeriesSummary[];
}

function normalizeChartRange(raw: string): string {
  const cleaned = raw.replace(/\$/g, "").trim();
  const m = /^([^.!]+)\.([A-Za-z]+\d+)(?::(?:[^.!]+)\.?([A-Za-z]+\d+))?$/.exec(cleaned);
  if (m) return m[3] ? `${m[1]}!${m[2]}:${m[3]}` : `${m[1]}!${m[2]}`;
  return cleaned;
}

export function extractXlsxCharts(path: string): ChartSummary[] {
  const entries = readZip(path);
  const wbRoot = parseXml(entries.get("xl/workbook.xml")!.toString("utf8"));
  const wbRels = readRels(entries, "xl/_rels/workbook.xml.rels");
  const out: ChartSummary[] = [];

  for (const sh of wbRoot.find(`${SML_NS}sheets`)?.findall(`${SML_NS}sheet`) ?? []) {
    const rid = sh.get(`${R_NS}id`);
    const rel = wbRels.get(rid);
    if (!rel) continue;
    const wsPart = resolveRelTarget("xl/workbook.xml", rel[1]);
    const wsSlash = wsPart.lastIndexOf("/");
    const wsRelsPath =
      wsSlash >= 0 ? `${wsPart.slice(0, wsSlash)}/_rels/${wsPart.slice(wsSlash + 1)}.rels` : `_rels/${wsPart}.rels`;
    for (const [, [wsRelType, wsRelTarget]] of readRels(entries, wsRelsPath)) {
      if (!wsRelType.endsWith("/drawing")) continue;
      const drawPart = resolveRelTarget(wsPart, wsRelTarget);
      const drawSlash = drawPart.lastIndexOf("/");
      const drawRelsPath =
        drawSlash >= 0
          ? `${drawPart.slice(0, drawSlash)}/_rels/${drawPart.slice(drawSlash + 1)}.rels`
          : `_rels/${drawPart}.rels`;
      for (const [, [dRelType, dRelTarget]] of readRels(entries, drawRelsPath)) {
        if (!dRelType.endsWith("/chart")) continue;
        const chartPart = resolveRelTarget(drawPart, dRelTarget);
        const cBuf = entries.get(chartPart);
        if (!cBuf) continue;
        const cRoot = parseXml(cBuf.toString("utf8"));
        const chartEl = cRoot.find(`${C_NS}chart`);
        if (!chartEl) continue;
        const titleEl = chartEl.find(`${C_NS}title`);
        const title = titleEl
          ? normalizeWs(
              Array.from(titleEl.iter(`${A_NS}t`))
                .map((t) => t.iterTextJoined())
                .join("")
            )
          : "";
        const legendPos =
          chartEl.find(`${C_NS}legend`)?.find(`${C_NS}legendPos`)?.get("val", "r") || "r";
        const plotArea = chartEl.find(`${C_NS}plotArea`);
        if (!plotArea) continue;
        const kindMap: Array<[string, string]> = [
          [`${C_NS}barChart`, "bar"],
          [`${C_NS}lineChart`, "line"],
          [`${C_NS}pieChart`, "pie"],
          [`${C_NS}areaChart`, "area"],
        ];
        for (const [tag, kind] of kindMap) {
          for (const chartNode of plotArea.findall(tag)) {
            const series: ChartSeriesSummary[] = [];
            for (const serEl of chartNode.findall(`${C_NS}ser`)) {
              const nameEl = serEl.find(`${C_NS}tx`);
              const name = nameEl
                ? normalizeWs(
                    Array.from(nameEl.iter(`${C_NS}v`))
                      .map((v) => v.iterTextJoined())
                      .join("")
                  )
                : "";
              const readCachePts = (parent: XmlElement | null): string[] => {
                if (!parent) return [];
                const cache = parent.find(`${C_NS}strCache`) ?? parent.find(`${C_NS}numCache`);
                if (!cache) return [];
                return cache
                  .findall(`${C_NS}pt`)
                  .sort((a, b) => parseInt(a.get("idx", "0"), 10) - parseInt(b.get("idx", "0"), 10))
                  .map((pt) => normalizeWs(pt.find(`${C_NS}v`)?.iterTextJoined() ?? ""));
              };
              const catParent =
                serEl.find(`${C_NS}cat`)?.find(`${C_NS}strRef`) ??
                serEl.find(`${C_NS}cat`)?.find(`${C_NS}numRef`) ??
                null;
              const valRef = serEl.find(`${C_NS}val`)?.find(`${C_NS}numRef`) ?? null;
              const cellRange = normalizeChartRange(valRef?.find(`${C_NS}f`)?.iterTextJoined() ?? "");
              series.push({
                name,
                categories: readCachePts(catParent),
                values: readCachePts(valRef),
                cellRange,
              });
            }
            out.push({ kind, title, legendPos, series });
          }
        }
      }
    }
  }
  return out;
}

const ODF_LEGEND_MAP: Record<string, string> = {
  end: "r",
  start: "l",
  bottom: "b",
  top: "t",
  "top-end": "tr",
};

export function extractOdsCharts(path: string): ChartSummary[] {
  const entries = readZip(path);
  const root = parseXml(entries.get("content.xml")!.toString("utf8"));
  const sp = root.find(`${OFFICE_NS}body`)?.find(`${OFFICE_NS}spreadsheet`);
  if (!sp) return [];
  const out: ChartSummary[] = [];

  for (const objEl of sp.iter(`${DRAW_NS}object`)) {
    const href = objEl.get(`${XLINK_NS}href`).replace(/^\.\//, "").replace(/\/$/, "");
    if (!href) continue;
    const objBuf = entries.get(`${href}/content.xml`);
    if (!objBuf) continue;
    const objRoot = parseXml(objBuf.toString("utf8"));
    const chartEl = objRoot.find(`${OFFICE_NS}body`)?.find(`${OFFICE_NS}chart`)?.find(`${CHART_NS}chart`);
    if (!chartEl) continue;
    const cls = chartEl.get(`${CHART_NS}class`, "chart:bar").replace(/^chart:/, "");
    const kind = cls === "circle" ? "pie" : cls;
    const titleEl = chartEl.find(`${CHART_NS}title`);
    const title = titleEl ? normalizeWs(titleEl.iterTextJoined()) : "";
    const legRaw = chartEl.find(`${CHART_NS}legend`)?.get(`${CHART_NS}legend-position`, "end") || "end";
    const legendPos = ODF_LEGEND_MAP[legRaw] ?? "r";

    const localTbl = chartEl.find(`${TABLE_NS}table`);
    const localRows: string[][] = [];
    if (localTbl) {
      for (const rowEl of localTbl.findall(`${TABLE_NS}table-row`)) {
        const vals: string[] = [];
        for (const c of rowEl.findall(`${TABLE_NS}table-cell`)) {
          vals.push(normalizeWs(c.iterTextJoined()));
        }
        localRows.push(vals);
      }
    }
    const headerRow = localRows[0] ?? [];
    const bodyRows = localRows.slice(1);
    const categories = bodyRows.map((r) => r[0] ?? "");

    const plotArea = chartEl.find(`${CHART_NS}plot-area`);
    const series: ChartSeriesSummary[] = [];
    if (plotArea) {
      plotArea.findall(`${CHART_NS}series`).forEach((serEl, sIdx) => {
        const name = headerRow[sIdx + 1] ?? "";
        const cellRange = normalizeChartRange(serEl.get(`${CHART_NS}values-cell-range-address`, ""));
        const values = bodyRows.map((r) => r[sIdx + 1] ?? "");
        series.push({ name, categories, values, cellRange });
      });
    }
    out.push({ kind, title, legendPos, series });
  }
  return out;
}

export interface CustomShowSummary {
  name: string;
  slides: number[];
}

export interface PresentationShowInfo {
  activeShow: string;
  loop: boolean;
  customShows: CustomShowSummary[];
}

export function extractPptxShowInfo(path: string): PresentationShowInfo {
  const entries = readZip(path);
  const presRoot = parseXml(entries.get("ppt/presentation.xml")!.toString("utf8"));
  const presRels = readRels(entries, "ppt/_rels/presentation.xml.rels");

  const slideNumByRid = new Map<string, number>();
  const sldIds = presRoot.find(`${PML_NS}sldIdLst`)?.findall(`${PML_NS}sldId`) ?? [];
  sldIds.forEach((el, idx) => {
    const rid = el.get(`${R_NS}id`);
    if (rid) slideNumByRid.set(rid, idx + 1);
  });

  const showById = new Map<string, string>();
  const customShows: CustomShowSummary[] = [];
  for (const cs of presRoot.find(`${PML_NS}custShowLst`)?.findall(`${PML_NS}custShow`) ?? []) {
    const name = cs.get("name");
    const id = cs.get("id");
    if (id) showById.set(id, name);
    const slides: number[] = [];
    for (const s of cs.find(`${PML_NS}sldLst`)?.findall(`${PML_NS}sld`) ?? []) {
      const n = slideNumByRid.get(s.get(`${R_NS}id`));
      if (n !== undefined) slides.push(n);
    }
    customShows.push({ name, slides });
  }
  customShows.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));

  let activeShow = "";
  let loop = false;
  for (const [relType, target] of presRels.values()) {
    if (relType.endsWith("/presProps")) {
      const ppPart = resolveRelTarget("ppt/presentation.xml", target);
      const ppBuf = entries.get(ppPart);
      if (ppBuf) {
        const ppRoot = parseXml(ppBuf.toString("utf8"));
        const showPr = ppRoot.find(`${PML_NS}showPr`);
        if (showPr) {
          loop = Boolean(showPr.find(`${PML_NS}kiosk`)) || showPr.get("loop") === "1" || showPr.get("loop") === "true";
          const csId = showPr.find(`${PML_NS}custShow`)?.get("id", "") ?? "";
          if (csId) activeShow = showById.get(csId) ?? "";
        }
      }
    }
  }
  return { activeShow, loop, customShows };
}

export function extractOdpShowInfo(path: string): PresentationShowInfo {
  const entries = readZip(path);
  const cRoot = parseXml(entries.get("content.xml")!.toString("utf8"));
  const pres = cRoot.find(`${OFFICE_NS}body`)?.find(`${OFFICE_NS}presentation`);
  if (!pres) throw new Error("ODF presentation missing office:presentation");

  const slideNumByName = new Map<string, number>();
  pres.findall(`${DRAW_NS}page`).forEach((p, idx) => {
    const pName = p.get(`${DRAW_NS}name`);
    if (pName) slideNumByName.set(pName, idx + 1);
  });

  const settings = pres.find(`${PRES_NS}settings`);
  const activeShow = settings ? settings.get(`${PRES_NS}show`, "") : "";
  const loop = settings ? settings.get(`${PRES_NS}endless`) === "true" : false;
  const customShows: CustomShowSummary[] = [];
  if (settings) {
    for (const sh of settings.findall(`${PRES_NS}show`)) {
      const name = sh.get(`${PRES_NS}name`);
      const slides = sh
        .get(`${PRES_NS}pages`)
        .split(",")
        .map((s) => slideNumByName.get(s.trim()))
        .filter((n): n is number => n !== undefined);
      customShows.push({ name, slides });
    }
  }
  customShows.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  return { activeShow, loop, customShows };
}

export interface SheetPageSetupSummary {
  orientation: string;
  pageOrder: string;
  repeatHeaderRows: number[];
  breakBeforeRows: number[];
  header: { left: string; center: string; right: string };
}

function parseAndNormalizeSmlHeader(raw: string): { left: string; center: string; right: string } {
  let left = "";
  let center = "";
  let right = "";
  let sec = 1;
  const append = (txt: string) => {
    if (sec === 0) left += txt;
    else if (sec === 2) right += txt;
    else center += txt;
  };
  for (let i = 0; i < raw.length; i++) {
    if (raw[i] === "&" && i + 1 < raw.length) {
      const nxt = raw[i + 1];
      if (nxt === "L") {
        sec = 0;
        i++;
        continue;
      }
      if (nxt === "C") {
        sec = 1;
        i++;
        continue;
      }
      if (nxt === "R") {
        sec = 2;
        i++;
        continue;
      }
      if (nxt === "&") {
        append("&");
        i++;
        continue;
      }
      if (nxt === "A") {
        append("{sheet}");
        i++;
        continue;
      }
      if (nxt === "P") {
        append("{page}");
        i++;
        continue;
      }
      if (nxt === "N") {
        append("{pages}");
        i++;
        continue;
      }
      if (nxt === "F") {
        append("{title}");
        i++;
        continue;
      }
    }
    append(raw[i]);
  }
  return { left, center, right };
}

export function extractXlsxPageSetup(path: string): Map<string, SheetPageSetupSummary> {
  const entries = readZip(path);
  const wbRoot = parseXml(entries.get("xl/workbook.xml")!.toString("utf8"));
  const wbRels = readRels(entries, "xl/_rels/workbook.xml.rels");

  const repeatRowsBySheetIdx = new Map<number, number[]>();
  const defWrap = wbRoot.find(`${SML_NS}definedNames`);
  if (defWrap) {
    for (const dn of defWrap.findall(`${SML_NS}definedName`)) {
      if (dn.get("name") !== "_xlnm.Print_Titles" || dn.attrib.localSheetId === undefined) continue;
      const localIdx = parseInt(dn.get("localSheetId"), 10);
      const rows = new Set<number>(repeatRowsBySheetIdx.get(localIdx) ?? []);
      const expr = normalizeWs(dn.iterTextJoined());
      for (const seg of expr.split(",")) {
        const m = /!\$?(\d+):\$?(\d+)$/.exec(seg.trim());
        if (m) {
          const s = parseInt(m[1], 10);
          const e = parseInt(m[2], 10);
          for (let r = Math.min(s, e); r <= Math.max(s, e); r++) rows.add(r);
        }
      }
      repeatRowsBySheetIdx.set(localIdx, Array.from(rows).sort((a, b) => a - b));
    }
  }

  const out = new Map<string, SheetPageSetupSummary>();
  const sheetsEl = wbRoot.find(`${SML_NS}sheets`);
  if (!sheetsEl) return out;

  const sheetList = sheetsEl.findall(`${SML_NS}sheet`);
  for (let sheetIdx = 0; sheetIdx < sheetList.length; sheetIdx++) {
    const sh = sheetList[sheetIdx];
    const name = sh.get("name");
    const rel = wbRels.get(sh.get(`${R_NS}id`));
    if (!rel) continue;
    const wsPart = resolveRelTarget("xl/workbook.xml", rel[1]);
    const wsRoot = parseXml(entries.get(wsPart)!.toString("utf8"));

    const psEl = wsRoot.find(`${SML_NS}pageSetup`);
    const rawOrient = psEl?.get("orientation", "default") ?? "default";
    const orientation = rawOrient === "landscape" ? "landscape" : "portrait";
    const rawOrder = psEl?.get("pageOrder", "downThenOver") ?? "downThenOver";
    const pageOrder = rawOrder === "overThenDown" ? "ltr" : "ttb";

    const brkSet = new Set<number>();
    const rbEl = wsRoot.find(`${SML_NS}rowBreaks`);
    if (rbEl) {
      for (const brk of rbEl.findall(`${SML_NS}brk`)) {
        const id = parseInt(brk.get("id", "0"), 10);
        if (id >= 1) brkSet.add(id + 1);
      }
    }
    const breakBeforeRows = Array.from(brkSet).sort((a, b) => a - b);

    const oddHdr = wsRoot.find(`${SML_NS}headerFooter`)?.find(`${SML_NS}oddHeader`)?.iterTextJoined() ?? "";
    const header = parseAndNormalizeSmlHeader(oddHdr);

    out.set(name, {
      orientation,
      pageOrder,
      repeatHeaderRows: repeatRowsBySheetIdx.get(sheetIdx) ?? [],
      breakBeforeRows,
      header,
    });
  }
  return out;
}

export function extractOdsPageSetup(path: string): Map<string, SheetPageSetupSummary> {
  const entries = readZip(path);
  const cRoot = parseXml(entries.get("content.xml")!.toString("utf8"));
  const sBuf = entries.get("styles.xml");
  const sRoot = sBuf ? parseXml(sBuf.toString("utf8")) : null;

  const walkOdfHdrNode = (el: XmlElement): string => {
    if (el.tag === `${TEXT_NS}sheet-name`) return "{sheet}";
    if (el.tag === `${TEXT_NS}page-number`) return "{page}";
    if (el.tag === `${TEXT_NS}page-count`) return "{pages}";
    if (el.tag === `${TEXT_NS}title`) return "{title}";
    let txt = el.text ?? "";
    for (const ch of el.children) {
      txt += walkOdfHdrNode(ch);
      if (ch.tail) txt += ch.tail;
    }
    return txt;
  };
  const readRegionText = (regEl: XmlElement | null): string => {
    if (!regEl) return "";
    return regEl
      .findall(`${TEXT_NS}p`)
      .map((p) => walkOdfHdrNode(p))
      .join(" ");
  };

  const pageLayoutProps = new Map<string, { orientation: string; pageOrder: string }>();
  const masterInfo = new Map<string, { pageLayoutName: string; header: { left: string; center: string; right: string } }>();

  for (const r of [sRoot, cRoot]) {
    if (!r) continue;
    const autoSt = r.find(`${OFFICE_NS}automatic-styles`);
    if (autoSt) {
      for (const pl of autoSt.findall(`${STYLE_NS}page-layout`)) {
        const plName = pl.get(`${STYLE_NS}name`);
        const plp = pl.find(`${STYLE_NS}page-layout-properties`);
        const orient = plp?.get(`${STYLE_NS}print-orientation`, "portrait") || "portrait";
        const order = plp?.get(`${STYLE_NS}print-page-order`, "ttb") || "ttb";
        if (plName) pageLayoutProps.set(plName, { orientation: orient, pageOrder: order });
      }
    }
    const msWrap = r.find(`${OFFICE_NS}master-styles`);
    if (msWrap) {
      for (const mp of msWrap.findall(`${STYLE_NS}master-page`)) {
        const mpName = mp.get(`${STYLE_NS}name`);
        const plName = mp.get(`${STYLE_NS}page-layout-name`);
        const hdrEl = mp.find(`${STYLE_NS}header`);
        let left = "";
        let center = "";
        let right = "";
        if (hdrEl) {
          left = readRegionText(hdrEl.find(`${STYLE_NS}region-left`));
          center = readRegionText(hdrEl.find(`${STYLE_NS}region-center`));
          right = readRegionText(hdrEl.find(`${STYLE_NS}region-right`));
          if (!hdrEl.find(`${STYLE_NS}region-left`) && !hdrEl.find(`${STYLE_NS}region-center`) && !hdrEl.find(`${STYLE_NS}region-right`)) {
            center = readRegionText(hdrEl);
          }
        }
        if (mpName) masterInfo.set(mpName, { pageLayoutName: plName, header: { left, center, right } });
      }
    }
  }

  const tableMasterPage = new Map<string, string>();
  const breakBeforeRowStyles = new Set<string>();
  const cAuto = cRoot.find(`${OFFICE_NS}automatic-styles`);
  if (cAuto) {
    for (const st of cAuto.findall(`${STYLE_NS}style`)) {
      const fam = st.get(`${STYLE_NS}family`);
      const sName = st.get(`${STYLE_NS}name`);
      if (!sName) continue;
      if (fam === "table") {
        const mpName = st.get(`${STYLE_NS}master-page-name`);
        if (mpName) tableMasterPage.set(sName, mpName);
      } else if (fam === "table-row") {
        const trp = st.find(`${STYLE_NS}table-row-properties`);
        if (trp?.get(`${FO_NS}break-before`) === "page") {
          breakBeforeRowStyles.add(sName);
        }
      }
    }
  }

  const sp = cRoot.find(`${OFFICE_NS}body`)?.find(`${OFFICE_NS}spreadsheet`);
  const out = new Map<string, SheetPageSetupSummary>();
  if (!sp) return out;

  for (const tbl of sp.findall(`${TABLE_NS}table`)) {
    const name = tbl.get(`${TABLE_NS}name`);
    const tblStyle = tbl.get(`${TABLE_NS}style-name`, "");
    const mpName = tableMasterPage.get(tblStyle) ?? "Default";
    const mp = masterInfo.get(mpName);
    const pl = mp ? pageLayoutProps.get(mp.pageLayoutName) : undefined;
    const orientation = pl?.orientation ?? "portrait";
    const pageOrder = pl?.pageOrder ?? "ttb";
    const header = mp?.header ?? { left: "", center: "", right: "" };

    const repeatHeaderRows: number[] = [];
    const breakBeforeRows: number[] = [];
    let rIdx = 0;
    const walkRows = (container: XmlElement, inHeader: boolean): void => {
      for (const ch of container.children) {
        if (ch.tag === `${TABLE_NS}table-row-group`) {
          walkRows(ch, inHeader);
          continue;
        }
        if (ch.tag === `${TABLE_NS}table-header-rows`) {
          walkRows(ch, true);
          continue;
        }
        if (ch.tag !== `${TABLE_NS}table-row`) continue;
        const rep = parseInt(ch.get(`${TABLE_NS}number-rows-repeated`, "1"), 10);
        const rStyle = ch.get(`${TABLE_NS}style-name`, "");
        const hasBreak = breakBeforeRowStyles.has(rStyle);
        for (let off = 0; off < Math.min(rep, 1000); off++) {
          const rowNum = rIdx + 1 + off;
          if (inHeader) repeatHeaderRows.push(rowNum);
          if (hasBreak && off === 0) breakBeforeRows.push(rowNum);
        }
        rIdx += rep;
      }
    };
    walkRows(tbl, false);

    out.set(name, {
      orientation,
      pageOrder,
      repeatHeaderRows,
      breakBeforeRows,
      header,
    });
  }
  return out;
}

export interface SlideConnectorSummary {
  route: string;
  startShape: string;
  endShape: string;
  widthEmu: number;
  cap: string;
  dashed: boolean;
  startArrow: string;
  endArrow: string;
}

const OOXML_ROUTE_TO_ODF: Record<string, string> = {
  straightConnector1: "line",
  bentConnector3: "standard",
  curvedConnector3: "curve",
  line: "lines",
};

const OOXML_CAP_TO_SVG: Record<string, string> = {
  flat: "butt",
  rnd: "round",
  sq: "square",
};

export function extractPptxConnectors(path: string): SlideConnectorSummary[][] {
  const entries = readZip(path);
  const presRoot = parseXml(entries.get("ppt/presentation.xml")!.toString("utf8"));
  const presRels = readRels(entries, "ppt/_rels/presentation.xml.rels");
  const out: SlideConnectorSummary[][] = [];
  const sldList = presRoot.find(`${PML_NS}sldIdLst`);
  if (!sldList) return out;

  for (const sldId of sldList.findall(`${PML_NS}sldId`)) {
    const rid = sldId.get(`${R_NS}id`);
    const [, target] = presRels.get(rid)!;
    const slidePart = resolveRelTarget("ppt/presentation.xml", target);
    const sldRoot = parseXml(entries.get(slidePart)!.toString("utf8"));
    const spTree = sldRoot.find(`.//${PML_NS}spTree`);

    const shapeNameById = new Map<string, string>();
    const rawConns: XmlElement[] = [];
    const walkTree = (node: XmlElement) => {
      for (const ch of node.children) {
        if (ch.tag === `${PML_NS}sp`) {
          const cNv = ch.find(`${PML_NS}nvSpPr`)?.find(`${PML_NS}cNvPr`);
          const id = cNv?.get("id", "") ?? "";
          const name = cNv?.get("name", "") ?? "";
          if (id) shapeNameById.set(id, name);
        } else if (ch.tag === `${PML_NS}cxnSp`) {
          rawConns.push(ch);
        } else if (ch.tag === `${PML_NS}grpSp`) {
          walkTree(ch);
        }
      }
    };
    if (spTree) walkTree(spTree);

    const slideConns: SlideConnectorSummary[] = [];
    for (const cxn of rawConns) {
      const cxnPr = cxn.find(`${PML_NS}nvCxnSpPr`)?.find(`${PML_NS}cNvCxnSpPr`);
      const stId = cxnPr?.find(`${A_NS}stCxn`)?.get("id", "") ?? "";
      const endId = cxnPr?.find(`${A_NS}endCxn`)?.get("id", "") ?? "";
      const spPr = cxn.find(`${PML_NS}spPr`);
      const prst = spPr?.find(`${A_NS}prstGeom`)?.get("prst", "bentConnector3") || "bentConnector3";
      const route = OOXML_ROUTE_TO_ODF[prst] ?? prst;
      const ln = spPr?.find(`${A_NS}ln`);
      const noFill = Boolean(ln?.find(`${A_NS}noFill`));
      const rawW = parseInt(ln?.get("w", "9525") || "9525", 10);
      const widthEmu = noFill ? 0 : Math.min(20116800, Number.isNaN(rawW) ? 9525 : rawW);
      const rawCap = ln?.get("cap", "flat") || "flat";
      const cap = OOXML_CAP_TO_SVG[rawCap] ?? rawCap;
      const prstDash = ln?.find(`${A_NS}prstDash`)?.get("val", "") ?? "";
      const dashed = !noFill && (Boolean(ln?.find(`${A_NS}custDash`)) || (prstDash !== "" && prstDash !== "solid"));
      const rawHead = ln?.find(`${A_NS}headEnd`)?.get("type", "none") || "none";
      const rawTail = ln?.find(`${A_NS}tailEnd`)?.get("type", "none") || "none";
      slideConns.push({
        route,
        startShape: shapeNameById.get(stId) ?? "",
        endShape: shapeNameById.get(endId) ?? "",
        widthEmu,
        cap,
        dashed,
        startArrow: noFill || rawHead === "none" ? "" : rawHead,
        endArrow: noFill || rawTail === "none" ? "" : rawTail,
      });
    }
    out.push(slideConns);
  }
  return out;
}

export function extractOdpConnectors(path: string): SlideConnectorSummary[][] {
  const entries = readZip(path);
  const cRoot = parseXml(entries.get("content.xml")!.toString("utf8"));
  const sBuf = entries.get("styles.xml");
  const sRoot = sBuf ? parseXml(sBuf.toString("utf8")) : null;

  const lenToEmu = (raw: string): number => {
    const s = raw.trim();
    if (s.endsWith("pt")) return Math.round(parseFloat(s.slice(0, -2)) * 12700);
    if (s.endsWith("cm")) return Math.round(parseFloat(s.slice(0, -2)) * 360000);
    if (s.endsWith("mm")) return Math.round(parseFloat(s.slice(0, -2)) * 36000);
    if (s.endsWith("in")) return Math.round(parseFloat(s.slice(0, -2)) * 914400);
    return 9525;
  };

  interface GraphicProps {
    stroke: string;
    widthRaw: string;
    cap: string;
    markerStart: string;
    markerEnd: string;
  }
  const graphicStyles = new Map<string, GraphicProps>();
  for (const r of [sRoot, cRoot]) {
    if (!r) continue;
    for (const sec of [`${OFFICE_NS}styles`, `${OFFICE_NS}automatic-styles`]) {
      const sEl = r.find(sec);
      if (!sEl) continue;
      for (const st of sEl.findall(`${STYLE_NS}style`)) {
        if (st.get(`${STYLE_NS}family`) !== "graphic") continue;
        const name = st.get(`${STYLE_NS}name`);
        const gp = st.find(`${STYLE_NS}graphic-properties`);
        if (!name || !gp) continue;
        graphicStyles.set(name, {
          stroke: gp.get(`${DRAW_NS}stroke`, "solid") || "solid",
          widthRaw: gp.get(`${SVG_NS}stroke-width`, ""),
          cap: gp.get(`${SVG_NS}stroke-linecap`, "butt") || "butt",
          markerStart: gp.get(`${DRAW_NS}marker-start`, ""),
          markerEnd: gp.get(`${DRAW_NS}marker-end`, ""),
        });
      }
    }
  }

  const pres = cRoot.find(`${OFFICE_NS}body`)?.find(`${OFFICE_NS}presentation`);
  if (!pres) throw new Error("ODF presentation missing office:presentation");

  const out: SlideConnectorSummary[][] = [];
  for (const page of pres.findall(`${DRAW_NS}page`)) {
    const shapeNameById = new Map<string, string>();
    const rawConns: XmlElement[] = [];
    const walkPage = (container: XmlElement) => {
      for (const ch of container.children) {
        if (ch.tag === `${DRAW_NS}connector`) {
          rawConns.push(ch);
        } else if (ch.tag === `${DRAW_NS}g`) {
          walkPage(ch);
        } else if (ch.tag.startsWith(DRAW_NS)) {
          const sid = ch.get(`${DRAW_NS}id`) || ch.get(`${XML_NS}id`);
          const sname = ch.get(`${DRAW_NS}name`);
          if (sid && sname) shapeNameById.set(sid, sname);
        }
      }
    };
    walkPage(page);

    const slideConns: SlideConnectorSummary[] = [];
    for (const conn of rawConns) {
      const route = conn.get(`${DRAW_NS}type`, "standard") || "standard";
      const stId = conn.get(`${DRAW_NS}start-shape`);
      const endId = conn.get(`${DRAW_NS}end-shape`);
      const st = graphicStyles.get(conn.get(`${DRAW_NS}style-name`));
      const stroke = st?.stroke ?? "solid";
      const widthEmu = stroke === "none" ? 0 : st?.widthRaw ? lenToEmu(st.widthRaw) : 9525;
      const cap = st?.cap || "butt";
      const dashed = stroke === "dash";
      const startArrow = stroke === "none" ? "" : (st?.markerStart ? st.markerStart.toLowerCase() : "");
      const endArrow = stroke === "none" ? "" : (st?.markerEnd ? st.markerEnd.toLowerCase() : "");
      slideConns.push({
        route,
        startShape: shapeNameById.get(stId) ?? "",
        endShape: shapeNameById.get(endId) ?? "",
        widthEmu,
        cap,
        dashed,
        startArrow,
        endArrow,
      });
    }
    out.push(slideConns);
  }
  return out;
}
