import { readdirSync, readFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

type Case = { id: string; input: Record<string, unknown>; expected: unknown };
type Suite = { suite: string; cases: Case[] };

export const SUITE_FILES = [
  "units.json",
  "opc.json",
  "style-resolution.json",
  "tables.json",
  "fields.json",
  "numbering.json",
  "page-layout.json",
  "paragraph-layout.json",
  "links-notes.json",
  "drawings.json",
  "decorations-borders.json",
  "revisions-comments.json",
  "tabs-breaks.json",
  "fonts-scripts.json",
  "columns-bidi-sdt.json",
  "spreadsheet-cells.json",
  "presentation-slides.json",
  "tables-advanced.json",
  "settings-metadata.json",
  "spreadsheet-formats.json",
  "drawing-transforms.json",
  "charts.json",
  "math-equations.json",
  "security-packaging.json",
  "theme-colors.json",
  "markup-compat.json",
  "spreadsheet-tables-filters.json",
  "formula-semantics.json",
  "presentation-transitions.json",
  "spreadsheet-validation.json",
  "presentation-text-layout.json",
  "spreadsheet-pivottables.json",
  "form-controls.json",
  "spreadsheet-views-outlines.json",
  "presentation-comments-shows.json",
  "spreadsheet-page-setup.json",
  "connectors-lines.json",
  "pdf-syntax-xref.json",
  "pdf-pages-boxes.json",
  "pdf-graphics-ctm.json",
  "pdf-fonts-security.json",
  "pdf-patterns-ocg-sig.json",
  "pdf-paths-extgstate.json",
  "pdf-interactive-structure.json",
  "pdf-crypto-filters.json",
  "pdf-doc-formatting.json",
  "pdf-shading-composition.json",
  "pdf-color-producers.json",
  "presentation-visuals-media.json",
  "presentation-masters-anim.json",
  "pdf-archival-and-forms.json",
  "pdf-viewer-edge-cases.json",
  "pdf-image-and-functions.json",
  "vml-metafiles.json",
  "dml-guides-effects.json",
  "wml-modern.json",
  "odf-pdf-deep.json",
  "animations-timing.json",
  "iwork-iwa.json",
] as const;

export interface ViewerOracle {
  evaluate(suite: string, input: Record<string, unknown>): unknown;
}

function parseOnoff(tok: string): boolean | null {
  switch (tok) {
    case "true":
    case "1":
    case "on":
      return true;
    case "false":
    case "0":
    case "off":
      return false;
    default:
      return null;
  }
}

function validPart(name: string): boolean {
  if (!name.startsWith("/")) return false;
  if (name.length > 1 && name.endsWith("/")) return false;
  if (name.includes("//")) return false;
  const segs = name.replace(/^\//, "").split("/");
  return segs.every(
    (s) =>
      Boolean(s) &&
      s !== "." &&
      s !== ".." &&
      !s.endsWith(".") &&
      !/[\s\\#?\x00-\x1f\x7f]/.test(s) &&
      !/%2f|%5c/i.test(s)
  );
}

function partExtension(partName: string): string | null {
  const lastSeg = partName.split("/").pop() ?? "";
  const dot = lastSeg.lastIndexOf(".");
  if (dot < 0 || dot === lastSeg.length - 1) return null;
  return lastSeg.slice(dot + 1).toLowerCase();
}

function partNamesEquivalent(a: string, b: string): boolean {
  return a.toLowerCase() === b.toLowerCase();
}

function numClose(a: unknown, b: unknown): boolean {
  if (typeof a === "number" && typeof b === "number") {
    return Math.abs(a - b) < 1e-9;
  }
  return false;
}

export function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (a === null || b === null) return a === b;
  if (typeof a === "number" && typeof b === "number") return numClose(a, b);
  if (typeof a !== typeof b) {
    if (typeof a === "number" && typeof b === "number") return numClose(a, b);
    return false;
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((v, i) => deepEqual(v, b[i]));
  }
  if (typeof a === "object" && typeof b === "object" && a && b) {
    const ak = Object.keys(a as object).sort();
    const bk = Object.keys(b as object).sort();
    if (ak.length !== bk.length || ak.some((k, i) => k !== bk[i])) return false;
    return ak.every((k) =>
      deepEqual((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k])
    );
  }
  return false;
}

function resolveChain(input: Record<string, unknown>): { bold: boolean } {
  const styles = input.styles as Array<Record<string, unknown>>;
  const fuel = styles.length + 1; // one per style plus a missing terminal ancestor
  const table = new Map<string, { basedOn?: string; bold?: boolean }>();
  for (const s of styles) {
    table.set(String(s.id), {
      basedOn: s.basedOn !== undefined ? String(s.basedOn) : undefined,
      bold: s.bold !== undefined ? Boolean(s.bold) : undefined,
    });
  }
  const target = String(input.targetStyle);

  const go = (sid: string, rem: number, vis: string[]): boolean | null => {
    if (vis.includes(sid)) return null;
    if (rem <= 0) return null;
    const node = table.get(sid);
    if (!node) return false;
    let parent: boolean | null = false;
    if (node.basedOn) {
      const p = go(node.basedOn, rem - 1, [...vis, sid]);
      if (p === null) return null;
      parent = p;
    }
    if (node.bold !== undefined) return node.bold;
    return parent;
  };

  const bold = go(target, fuel, []);
  return { bold: bold === null ? false : Boolean(bold) };
}

function complexDisplay(pieces: string[]): string {
  const stack: boolean[] = [];
  let out = "";
  for (const piece of pieces) {
    if (piece === "begin") stack.unshift(false);
    else if (piece === "separate") {
      if (stack.length) stack[0] = true;
    } else if (piece === "end") {
      if (stack.length) stack.shift();
    } else if (piece.startsWith("result:")) {
      const text = piece.slice("result:".length);
      if (stack.length && stack.every(Boolean)) out += text;
    }
  }
  return out;
}

// Mirrors formal/lean IworkIwa.decodeVarintGo: base-128, max 10 bytes, bytes < 256.
function iworkVarintPrefix(bytes: number[]): { value: number | null; consumed: number | null } {
  let acc = 0;
  let shift = 0;
  for (let n = 0; n < bytes.length; n++) {
    const b = bytes[n];
    if (b >= 256 || n >= 10) break;
    acc += (b % 128) * 2 ** shift;
    if (b < 128) return { value: acc, consumed: n + 1 };
    shift += 7;
  }
  return { value: null, consumed: null };
}

function referenceEvaluate(suite: string, input: Record<string, unknown>): unknown {
  switch (suite) {
    case "units": {
      if ("halfPoints" in input) return { points: (input.halfPoints as number) / 2 };
      if ("token" in input) return { bool: parseOnoff(String(input.token)) };
      if ("twips" in input) return { points: (input.twips as number) / 20 };
      if ("dmlAngle" in input) return { degrees: Math.floor(Number(input.dmlAngle) / 60000) };
      if ("dmlFixedPct" in input) return { percent: Math.floor(Math.min(100000, Number(input.dmlFixedPct)) / 1000) };
      if ("wmlTblWidthType" in input && "wmlTblW" in input) {
        const wt = String(input.wmlTblWidthType);
        const w = Number(input.wmlTblW);
        if (wt === "pct") return { unit: "percent", value: Math.floor(w / 50) };
        if (wt === "dxa") return { unit: "points", value: w / 20 };
        if (wt === "nil") return { unit: "points", value: 0 };
        return { unit: "auto", value: 0 };
      }
      if ("starWeight" in input && "starTotal" in input) {
        const total = Number(input.starTotal);
        return { percent: total === 0 ? 0 : Math.floor((Number(input.starWeight) * 100) / total) };
      }
      break;
    }
    case "opc": {
      if ("partName" in input) return { valid: validPart(String(input.partName)) };
      if ("partA" in input && "partB" in input) {
        return { equivalent: partNamesEquivalent(String(input.partA), String(input.partB)) };
      }
      if ("ids" in input) {
        const ids = input.ids as string[];
        return { uniqueIds: ids.length === new Set(ids).size };
      }
      if ("contentTypes" in input && "part" in input) {
        const ct = input.contentTypes as {
          defaults?: Array<[string, string]>;
          overrides?: Array<[string, string]>;
        };
        const part = String(input.part);
        for (const [ovPart, mime] of ct.overrides ?? []) {
          if (partNamesEquivalent(ovPart, part)) {
            return { contentType: mime };
          }
        }
        const ext = partExtension(part);
        if (ext) {
          for (const [defExt, mime] of ct.defaults ?? []) {
            if (defExt.toLowerCase() === ext) {
              return { contentType: mime };
            }
          }
        }
        return { contentType: null };
      }
      break;
    }
    case "style-resolution": {
      if ("toggleProp" in input) {
        const toggles = new Set([
          "w:b", "w:bCs", "w:caps", "w:emboss", "w:i", "w:iCs",
          "w:imprint", "w:outline", "w:shadow", "w:smallCaps", "w:strike", "w:vanish",
        ]);
        return { isToggle: toggles.has(String(input.toggleProp)) };
      }
      if ("parentPt" in input && "percent" in input) {
        return { fontSizePt: Math.floor((Number(input.parentPt) * Number(input.percent) + 50) / 100) };
      }
      if ("isRunContext" in input && "hasLinkedChar" in input) {
        return { role: Boolean(input.isRunContext) && Boolean(input.hasLinkedChar) ? "linked-char" : "para-only" };
      }
      if ("styles" in input) return resolveChain(input);
      if ("directBold" in input) return { bold: Boolean(input.directBold) };
      const para = Boolean(input.paraBold);
      const chr = Boolean(input.charBold);
      return { bold: para !== chr };
    }
    case "tables": {
      if ("gridSpan" in input) return { cols: Math.max(Number(input.gridSpan), 1) };
      if ("gridBefore" in input && "spans" in input && "gridAfter" in input) {
        const spans = input.spans as number[];
        const mid = spans.reduce((a, s) => a + Math.max(s, 1), 0);
        return { slots: Number(input.gridBefore) + mid + Number(input.gridAfter) };
      }
      if ("spans" in input) {
        const spans = input.spans as number[];
        return { slots: spans.reduce((a, s) => a + Math.max(s, 1), 0) };
      }
      if ("pctFiftieths" in input) return { basisPoints: Number(input.pctFiftieths) * 2 };
      if ("coveredCell" in input) return { hidden: Boolean(input.coveredCell) };
      if ("vMerge" in input) {
        const vm = input.vMerge;
        return { visible: vm !== null && vm !== "continue" };
      }
      break;
    }
    case "fields": {
      if ("dirty" in input && "locked" in input && "updateFields" in input) {
        return { refresh: !Boolean(input.locked) && (Boolean(input.dirty) || Boolean(input.updateFields)) };
      }
      if ("odfFixed" in input) return { refresh: !Boolean(input.odfFixed) };
      if ("simpleChildTag" in input) {
        const allowed = new Set(["w:r", "w:hyperlink", "w:fldSimple"]);
        return { allowed: allowed.has(String(input.simpleChildTag)) };
      }
      if ("result" in input) return { text: String(input.result) };
      if ("pieces" in input) return { text: complexDisplay(input.pieces as string[]) };
      break;
    }
    case "numbering": {
      if ("rawIlvl" in input) return { ilvl: Math.min(Number(input.rawIlvl), 8) };
      if ("numId" in input) return { suppressed: Number(input.numId) === 0 };
      if ("hasContinueList" in input && "continueNumbering" in input) {
        const mode = Boolean(input.hasContinueList)
          ? "continue-list"
          : Boolean(input.continueNumbering)
          ? "continue-numbering"
          : "restart";
        return { mode };
      }
      if ("baseStart" in input) {
        const base = Number(input.baseStart);
        const override = input.overrideStart;
        return {
          display: override !== undefined && override !== null ? Number(override) : base,
        };
      }
      if ("levelAttr" in input) return { ilvl: Math.max(Number(input.levelAttr) - 1, 0) };
      if ("counter" in input) {
        const n = Number(input.counter);
        return { value: n, next: n + 1 };
      }
      break;
    }
    case "page-layout": {
      if ("widthTwips" in input) {
        const cw = Math.max(0, Number(input.widthTwips) - (Number(input.marginLeft) + Number(input.marginRight)));
        const ch = Math.max(0, Number(input.heightTwips) - (Number(input.marginTop) + Number(input.marginBottom)));
        return { widthTwips: cw, heightTwips: ch };
      }
      if ("evenAndOdd" in input) {
        if (input.titlePg && input.isFirstPage) return { slot: "first" };
        if (input.evenAndOdd && input.isEvenPage) return { slot: "even" };
        return { slot: "default" };
      }
      if ("sections" in input) {
        const sections = input.sections as Array<Record<string, unknown>>;
        if (!sections.length) return { ownerSection: null };
        const keyMap: Record<string, string> = { first: "hasFirst", even: "hasEven", default: "hasDefault" };
        const key = keyMap[String(input.slot)] ?? "hasDefault";
        const start = Math.min(Number(input.sectionIndex), sections.length - 1);
        for (let i = start; i >= 0; i--) {
          if (sections[i][key]) return { ownerSection: i };
        }
        return { ownerSection: null };
      }
      if ("pageUsage" in input && "isRightPage" in input) {
        const pu = String(input.pageUsage);
        const isRight = Boolean(input.isRightPage);
        const allowed =
          pu === "all" || pu === "mirrored" ? true : pu === "left" ? !isRight : pu === "right" ? isRight : false;
        return { allowed };
      }
      if ("mirrorMargins" in input && "isEvenPage" in input) {
        const eff = Boolean(input.mirrorMargins) && Boolean(input.isEvenPage)
          ? Number(input.marginRight)
          : Number(input.marginLeft);
        return { effectiveLeftTwips: eff };
      }
      if ("sectionType" in input) {
        return { forcesBreak: String(input.sectionType) !== "continuous" };
      }
      if ("isPage1" in input && "isSoftBreak" in input) {
        const sup =
          Boolean(input.isPage1) || Boolean(input.isSoftBreak)
            ? true
            : Boolean(input.isPageBreakBefore)
              ? Boolean(input.suppressSpBfAfterPgBrk)
              : false;
        return { suppressed: sup };
      }
      if ("continuousPgSzChanged" in input) {
        return { newSheet: Boolean(input.continuousPgSzChanged) };
      }
      if ("odfMasterPageName" in input) {
        const s = input.odfMasterPageName;
        return { forcesBreak: typeof s === "string" && s.length > 0 };
      }
      if ("marginTop" in input && "minHeight" in input && "contentHeight" in input && "gap" in input && "dynamicSpacing" in input) {
        const mt = Number(input.marginTop);
        const mh = Number(input.minHeight);
        const c = Number(input.contentHeight);
        const g = Number(input.gap);
        const dyn = Boolean(input.dynamicSpacing);
        const effGap = dyn ? Math.max(0, g - c) : g;
        return { bodyOffsetTwips: mt + Math.max(mh, c) + effGap };
      }
      if ("isSoftBreak" in input && "isEmpty" in input && "hasSpace" in input) {
        return {
          absorbed:
            Boolean(input.isSoftBreak) &&
            Boolean(input.isEmpty) &&
            !Boolean(input.hasSpace) &&
            !Boolean(input.hasPageBreakBefore),
        };
      }
      if ("hdrIsFloating" in input && "hdrTrailingEmptyAfterTable" in input && "hdrContentPts" in input) {
        const flowPts =
          Boolean(input.hdrIsFloating) || Boolean(input.hdrTrailingEmptyAfterTable) ? 0 : Number(input.hdrContentPts);
        return { flowPts };
      }
      if ("containerMilli" in input && "tileMilli" in input && "refFracPct" in input && "offsetPct" in input) {
        const c = Number(input.containerMilli);
        const t = Number(input.tileMilli);
        const rf = Number(input.refFracPct);
        const off = Number(input.offsetPct);
        return { originMilli: Math.trunc((rf * (c - t) + off * t) / 100) };
      }
      if ("odfMasterPresClass" in input) {
        const cls = String(input.odfMasterPresClass);
        return { layoutOnly: new Set(["title", "outline", "subtitle", "notes", "page", "handout"]).has(cls) };
      }
      if ("isDocPage1" in input && "isSectionStart" in input && "isSoftWrap" in input) {
        return { preserved: !Boolean(input.isDocPage1) && Boolean(input.isSectionStart) && !Boolean(input.isSoftWrap) };
      }
      if ("pBdrSpacePt" in input && "pBdrSzEighthPt" in input) {
        return { outsetEighthPt: Number(input.pBdrSpacePt) * 8 + Number(input.pBdrSzEighthPt) };
      }
      break;
    }
    case "paragraph-layout": {
      if ("left" in input) {
        const left = Number(input.left);
        const fl = Number(input.firstLine);
        const hanging = Number(input.hanging);
        return { firstLineX: hanging > 0 ? left - hanging : left + fl };
      }
      if ("lineRule" in input) {
        const line = Number(input.line);
        if (input.lineRule === "auto") return { percent: Math.floor((line * 100) / 240) };
        return { twips: line };
      }
      if ("model" in input) {
        const afterPrev = Number(input.afterPrev);
        const beforeCurr = Number(input.beforeCurr);
        if (input.contextual) return { gapTwips: 0 };
        return { gapTwips: input.model === "ooxml" ? Math.max(afterPrev, beforeCurr) : afterPrev + beforeCurr };
      }
      if ("wmlJc" in input) {
        const map: Record<string, string> = {
          both: "justify",
          distribute: "justify",
          center: "center",
          left: "start",
          start: "start",
          right: "end",
          end: "end",
        };
        return { align: map[String(input.wmlJc)] ?? null };
      }
      if ("checkLineRule" in input) {
        return { valid: new Set(["auto", "exact", "atLeast"]).has(String(input.checkLineRule)) };
      }
      if ("widowControl" in input) {
        return { enabled: input.widowControl === null || input.widowControl === undefined ? true : Boolean(input.widowControl) };
      }
      if ("heightRule" in input) {
        const hr = String(input.heightRule);
        const lv = Number(input.lineVal);
        const ct = Number(input.contentTwips);
        const h = hr === "exact" ? lv : hr === "atLeast" ? Math.max(lv, ct) : hr === "auto" ? Math.floor((ct * lv) / 240) : ct;
        return { heightTwips: h };
      }
      if ("lineHeightTwips" in input && "gridPitchTwips" in input && "snapEnabled" in input) {
        const lh = Number(input.lineHeightTwips);
        const pitch = Number(input.gridPitchTwips);
        const snap = Boolean(input.snapEnabled);
        return { heightTwips: snap && pitch > 0 ? Math.ceil(lh / pitch) * pitch : lh };
      }
      if ("odfFoKind" in input) {
        const fk = String(input.odfFoKind);
        const fv = Number(input.foVal);
        const al = Number(input.atLeastVal);
        const ex = Number(input.extraSpacing);
        const ct = Number(input.contentTwips);
        const h =
          fk === "normal"
            ? ct
            : fk === "fixed"
            ? fv
            : fk === "pct"
            ? Math.floor((ct * fv) / 100)
            : Math.max(al, ct + ex);
        return { heightTwips: h };
      }
      if ("spcPct" in input && "lnSpcReduction" in input) {
        return { effectivePct: Math.max(0, Number(input.spcPct) - Number(input.lnSpcReduction)) };
      }
      if ("wmlTextAlign" in input) {
        const map: Record<string, string> = {
          top: "top",
          center: "middle",
          baseline: "baseline",
          bottom: "bottom",
          auto: "auto",
        };
        return { odfVerticalAlign: map[String(input.wmlTextAlign)] ?? null };
      }
      if ("textHeightTwips" in input && "line240" in input && "inlineObjTwips" in input) {
        const th = Number(input.textHeightTwips);
        const l240 = Number(input.line240);
        const inl = Number(input.inlineObjTwips);
        const scaled = Math.floor((th * l240) / 240);
        const extra = Math.max(0, scaled - th);
        return { heightTwips: Math.max(scaled, inl + extra) };
      }
      if ("exactTwips" in input && "descentTwips" in input) {
        return { baselineY: Math.max(0, Number(input.exactTwips) - Number(input.descentTwips)) };
      }
      if ("pMarkFontHalfPts" in input && "line240" in input) {
        return { heightTwips: Math.floor((Number(input.pMarkFontHalfPts) * 10 * Number(input.line240)) / 240) };
      }
      if ("ascentThousandths" in input && "descentAbsThousandths" in input && "fontSizePts" in input) {
        return {
          heightPts: Math.floor(
            ((Number(input.ascentThousandths) + Number(input.descentAbsThousandths)) * Number(input.fontSizePts)) / 1000
          ),
        };
      }
      break;
    }
    case "links-notes": {
      if ("relTarget" in input || "anchor" in input) {
        const rel = input.relTarget;
        const anchor = input.anchor;
        if (rel !== null && rel !== undefined && anchor !== null && anchor !== undefined) {
          return { href: `${String(rel)}#${String(anchor)}` };
        }
        if (rel !== null && rel !== undefined) return { href: String(rel) };
        if (anchor !== null && anchor !== undefined) return { href: `#${String(anchor)}` };
        return { href: null };
      }
      if ("bookmarkName" in input) {
        return { internal: String(input.bookmarkName).startsWith("_") };
      }
      if ("noteType" in input) {
        const nt = input.noteType;
        return { visible: nt !== "separator" && nt !== "continuationSeparator" && nt !== "continuationNotice" };
      }
      if ("restart" in input) {
        const restart = String(input.restart);
        const startAt = Number(input.startAt);
        const current = Number(input.current);
        const newPage = Boolean(input.newPage);
        const newSect = Boolean(input.newSect);
        let next = current + 1;
        if (restart === "eachSect" && newSect) next = startAt;
        else if (restart === "eachPage" && (newPage || newSect)) next = startAt;
        return { next };
      }
      if ("odfRestart" in input) {
        const map: Record<string, string> = {
          document: "continuous",
          chapter: "eachSect",
          page: "eachPage",
        };
        return { wmlRestart: map[String(input.odfRestart)] ?? null };
      }
      if ("customMark" in input) {
        const cm = input.customMark;
        return { custom: cm !== null && cm !== undefined && String(cm).length > 0 };
      }
      if ("footnotePos" in input) {
        const valid = new Set(["pageBottom", "beneathText", "sectEnd", "docEnd"]).has(String(input.footnotePos));
        return { valid };
      }
      if ("noteRunHps" in input) {
        return { milliPt: Math.floor((Number(input.noteRunHps) * 500 * 65) / 100) };
      }
      break;
    }
    case "drawings": {
      if ("emu" in input) {
        return { px: Math.floor((Number(input.emu) * Number(input.dpi)) / 914400) };
      }
      if ("total" in input) {
        const total = Number(input.total);
        const crop = Number(input.leftPct1000) + Number(input.rightPct1000);
        if (crop >= 100000) return { extent: 0 };
        return { extent: Math.floor((total * (100000 - crop)) / 100000) };
      }
      if ("wmlWrap" in input) {
        const map: Record<string, string> = {
          wrapNone: "run-through",
          wrapSquare: "parallel",
          wrapTopAndBottom: "none",
          wrapTight: "dynamic",
          wrapThrough: "dynamic",
        };
        return { odfWrap: map[String(input.wmlWrap)] ?? null };
      }
      if ("wmlAnchor" in input) {
        const map: Record<string, string> = { inline: "as-char", anchor: "paragraph" };
        return { odfAnchor: map[String(input.wmlAnchor)] ?? null };
      }
      if ("odfWrapMode" in input) {
        const allows = new Set(["left", "right", "parallel", "dynamic", "biggest"]).has(String(input.odfWrapMode));
        return { allowsSideText: allows };
      }
      if ("behindDoc" in input) {
        return { layer: Boolean(input.behindDoc) ? "behind-text" : "in-front" };
      }
      if ("hasObj" in input && "hasOle" in input && "hasImage" in input) {
        const kind = Boolean(input.hasObj)
          ? "object"
          : Boolean(input.hasOle)
          ? "object-ole"
          : Boolean(input.hasImage)
          ? "image"
          : "none";
        return { kind };
      }
      if ("wmfMagic" in input) {
        return { valid: Number(input.wmfMagic) === 0x9ac6cdd7 };
      }
      if ("wmfLo" in input && "wmfHi" in input && "wmfInch" in input) {
        const lo = Number(input.wmfLo), hi = Number(input.wmfHi), inch = Number(input.wmfInch);
        return { twips: inch <= 0 ? 0 : Math.trunc(((hi - lo) * 1440) / inch) };
      }
      if ("wmfMapMode" in input) {
        return { isotropic: Number(input.wmfMapMode) === 7 };
      }
      break;
    }
    case "decorations-borders": {
      const highlightMap: Record<string, string> = {
        yellow: "#FFFF00",
        green: "#00FF00",
        cyan: "#00FFFF",
        magenta: "#FF00FF",
        blue: "#0000FF",
        red: "#FF0000",
        darkBlue: "#000080",
        darkCyan: "#008080",
        darkGreen: "#008000",
        darkMagenta: "#800080",
        darkRed: "#800000",
        darkYellow: "#808000",
        darkGray: "#808080",
        lightGray: "#C0C0C0",
        black: "#000000",
        white: "#FFFFFF",
      };
      const normColor = (val: unknown): string | null => {
        if (val === null || val === undefined) return null;
        const s = String(val);
        if (s === "auto" || !/^[0-9a-fA-F]{6}$/.test(s)) return null;
        return `#${s.toUpperCase()}`;
      };
      if ("borderEighths" in input) {
        const e = Number(input.borderEighths);
        return { eighths: e === 0 ? 0 : Math.max(2, Math.min(96, e)) };
      }
      if ("eighthsToPt" in input) return { points: Number(input.eighthsToPt) / 8 };
      if ("ooxmlColor" in input) return { css: normColor(input.ooxmlColor) };
      if ("highlight" in input || "shdFill" in input) {
        const hl = input.highlight !== null && input.highlight !== undefined ? highlightMap[String(input.highlight)] ?? null : null;
        return { bg: hl ?? normColor(input.shdFill) };
      }
      if ("directBorder" in input || "inheritedBorder" in input) {
        const direct = input.directBorder;
        if (direct === "nil" || direct === "none") return { border: null };
        if (direct !== null && direct !== undefined) return { border: String(direct) };
        return { border: input.inheritedBorder ?? null };
      }
      if ("wmlVertAlign" in input) {
        const vmap: Record<string, string> = {
          superscript: "super 58%",
          subscript: "sub 58%",
          baseline: "0% 100%",
        };
        return { odfTextPosition: vmap[String(input.wmlVertAlign)] ?? null };
      }
      if ("underlineStyle" in input) {
        const valid = new Set([
          "single", "words", "double", "thick", "dotted", "dottedHeavy", "dash", "dashedHeavy",
          "dashLong", "dashLongHeavy", "dotDash", "dashDotHeavy", "dotDotDash", "dashDotDotHeavy",
          "wave", "wavyHeavy", "wavyDouble", "none",
        ]).has(String(input.underlineStyle));
        return { valid };
      }
      if ("shdVal" in input) {
        const sv = String(input.shdVal);
        if (sv === "nil") return { css: null };
        if (sv === "solid") return { css: normColor(input.shdColorHex) };
        return { css: normColor(input.shdFillHex) };
      }
      break;
    }
    case "revisions-comments": {
      if ("mode" in input && "pieces" in input) {
        const mode = String(input.mode);
        const pieces = input.pieces as Array<{ kind: string; text: string }>;
        let text = "";
        for (const p of pieces) {
          if (p.kind === "plain") text += p.text;
          else if (p.kind === "ins" && (mode === "final" || mode === "allMarkup")) text += p.text;
          else if (p.kind === "del" && (mode === "original" || mode === "allMarkup")) text += p.text;
        }
        return { text };
      }
      if ("starts" in input && "ends" in input && "cid" in input) {
        const starts = input.starts as number[];
        const ends = input.ends as number[];
        const cid = Number(input.cid);
        return { balanced: starts.includes(cid) && ends.includes(cid) };
      }
      if ("trackChangesAttr" in input) {
        return { active: input.trackChangesAttr === null ? true : Boolean(input.trackChangesAttr) };
      }
      if ("resolvedAttr" in input) {
        return { resolved: input.resolvedAttr === null ? false : Boolean(input.resolvedAttr) };
      }
      if ("viewMode" in input && "changeKind" in input) {
        const vm = String(input.viewMode);
        const ck = String(input.changeKind);
        const vis =
          vm === "allMarkup"
            ? true
            : vm === "final"
            ? ck === "ins" || ck === "moveTo"
            : vm === "original"
            ? ck === "del" || ck === "moveFrom"
            : false;
        return { visible: vis };
      }
      break;
    }
    case "tabs-breaks": {
      if ("inherited" in input) {
        const cleared = new Set((input.cleared as number[]).map(Number));
        const stops = [
          ...(input.inherited as number[]).map(Number).filter((x) => !cleared.has(x)),
          ...(input.custom as number[]).map(Number),
        ];
        const cur = Number(input.currentX);
        const step = Number(input.defaultStep);
        const above = stops.filter((s) => s > cur);
        const nextX = above.length ? Math.min(...above) : step === 0 ? cur : (Math.floor(cur / step) + 1) * step;
        return { nextX };
      }
      if ("odfSpaceAttr" in input) {
        return { spaces: input.odfSpaceAttr === null || input.odfSpaceAttr === undefined ? 1 : Number(input.odfSpaceAttr) };
      }
      if ("wmlBreakType" in input) {
        return { kind: input.wmlBreakType === null || input.wmlBreakType === undefined ? "textWrapping" : String(input.wmlBreakType) };
      }
      if ("tabVal" in input) {
        const tv = String(input.tabVal);
        return { skipped: tv === "bar" || tv === "clear" };
      }
      if ("tabLeader" in input) {
        const valid = new Set(["none", "dot", "hyphen", "underscore", "heavy", "middleDot"]).has(String(input.tabLeader));
        return { valid };
      }
      if ("wmlClear" in input) {
        return { clear: input.wmlClear === null || input.wmlClear === undefined ? "none" : String(input.wmlClear) };
      }
      if ("leftTwips" in input && "hangingTwips" in input && "currentX" in input) {
        const custom = Array.isArray(input.custom) ? input.custom.map(Number) : [];
        const leftTwips = Number(input.leftTwips);
        const hangingTwips = Number(input.hangingTwips);
        const step = Number(input.defaultStep);
        const curX = Number(input.currentX);
        const stops = hangingTwips > 0 ? [leftTwips, ...custom] : custom;
        const above = stops.filter((s) => s > curX);
        const nextX = above.length > 0 ? Math.min(...above) : step === 0 ? curX : (Math.floor(curX / step) + 1) * step;
        return { nextX };
      }
      break;
    }
    case "fonts-scripts": {
      if ("codePoint" in input) {
        const cp = Number(input.codePoint);
        let slot = "hAnsi";
        if (cp <= 0x007f) slot = "ascii";
        else if ((cp >= 0x0590 && cp <= 0x077f) || (cp >= 0x0900 && cp <= 0x0d7f)) slot = "cs";
        else if ((cp >= 0x3000 && cp <= 0x9fff) || (cp >= 0xac00 && cp <= 0xd7af) || (cp >= 0xf900 && cp <= 0xfaff)) {
          slot = "eastAsia";
        }
        return { slot };
      }
      if ("themeFont" in input || "literalFont" in input) {
        return { font: input.themeFont ?? input.literalFont ?? input.fallbackFont ?? null };
      }
      if ("wmlFamily" in input) {
        const fmap: Record<string, string> = {
          roman: "roman",
          swiss: "swiss",
          modern: "modern",
          script: "script",
          decorative: "decorative",
          auto: "system",
        };
        return { odfGeneric: fmap[String(input.wmlFamily)] ?? null };
      }
      if ("fontPitch" in input) {
        const valid = new Set(["fixed", "variable", "default"]).has(String(input.fontPitch));
        return { valid };
      }
      if ("isAmbiguous" in input && "hintSlot" in input && "baseSlot" in input) {
        return { slot: Boolean(input.isAmbiguous) ? String(input.hintSlot) : String(input.baseSlot) };
      }
      if ("scriptSlot" in input) {
        const s = String(input.scriptSlot);
        return { suffix: s === "eastAsia" ? "-asian" : s === "cs" ? "-complex" : "" };
      }
      if ("dmlTypeface" in input) {
        const tf = String(input.dmlTypeface);
        const map: Record<string, string> = {
          "+mj-lt": String(input.majorLt),
          "+mn-lt": String(input.minorLt),
          "+mj-ea": String(input.majorEa),
          "+mn-ea": String(input.minorEa),
          "+mj-cs": String(input.majorCs),
          "+mn-cs": String(input.minorCs),
        };
        return { typeface: map[tf] ?? tf };
      }
      if ("childTheme" in input || "childLit" in input) {
        const ct = input.childTheme ?? null;
        const cl = input.childLit ?? null;
        const pt = input.parentTheme ?? null;
        const pl = input.parentLit ?? null;
        if (ct !== null) return { theme: ct, literal: cl ?? pl };
        if (cl !== null) return { theme: null, literal: cl };
        return { theme: pt, literal: pl };
      }
      if ("odttfBytePos" in input) {
        const pos = Number(input.odttfBytePos);
        return { keyIndex: pos < 32 ? 15 - (pos % 16) : null };
      }
      if ("fontHalfPts" in input && "kernMinHalfPts" in input) {
        const sz = Number(input.fontHalfPts);
        const km = Number(input.kernMinHalfPts);
        return { enabled: km > 0 && sz >= km };
      }
      if ("eotFlags" in input) {
        const f = Number(input.eotFlags) >>> 0;
        const payloadKind = (f & 0x00000004) !== 0 ? "mtxCompressed" : (f & 0x10000000) !== 0 ? "xor50" : "rawSfnt";
        return { payloadKind };
      }
      if ("odfFontUri" in input) {
        const u = String(input.odfFontUri);
        const safeLocal =
          u.length > 0 &&
          !u.startsWith("http:") &&
          !u.startsWith("https:") &&
          !u.startsWith("file:") &&
          !u.startsWith("//") &&
          !u.startsWith("/") &&
          !u.split("/").includes("..");
        return { safeLocal };
      }
      break;
    }
    case "columns-bidi-sdt": {
      if ("contentWidthTwips" in input) {
        const w = Number(input.contentWidthTwips);
        const n = Number(input.numCols);
        const g = Number(input.gapTwips);
        return { colWidthTwips: n <= 1 ? w : Math.floor(Math.max(0, w - (n - 1) * g) / n) };
      }
      if ("wmlBidi" in input) return { writingMode: input.wmlBidi ? "rl-tb" : "lr-tb" };
      if ("wmlOutlineLvl" in input) {
        const lvl = Number(input.wmlOutlineLvl);
        return { odfLevel: lvl < 9 ? lvl + 1 : null };
      }
      if ("choices" in input && "supported" in input) {
        const sup = new Set((input.supported as string[]).map(String));
        let chosen = String(input.fallback);
        for (const ch of input.choices as Array<{ requires: string; value: string }>) {
          if (sup.has(String(ch.requires))) {
            chosen = String(ch.value);
            break;
          }
        }
        return { chosen };
      }
      if ("odfWritingMode" in input) {
        const valid = new Set([
          "lr-tb",
          "rl-tb",
          "tb-rl",
          "tb-lr",
          "lr",
          "rl",
          "tb",
          "page",
          "bt-lr",
          "sideways-lr",
        ]).has(String(input.odfWritingMode));
        return { valid };
      }
      if ("displayMode" in input && "condVal" in input) {
        const dm = String(input.displayMode);
        const visible = dm === "none" ? false : dm === "condition" ? Boolean(input.condVal) : true;
        return { visible };
      }
      if ("rawCols" in input) {
        const raw = Number(input.rawCols);
        return { cols: raw === 0 ? 1 : Math.min(raw, 45) };
      }
      if ("equalWidth" in input && "parentSpaceTwips" in input) {
        const eq = Boolean(input.equalWidth);
        const colSp = input.colSpaceTwips;
        const gutterTwips = !eq ? (colSp === null || colSp === undefined ? 0 : Number(colSp)) : Number(input.parentSpaceTwips);
        return { gutterTwips };
      }
      if ("numAttr" in input && "colChildCount" in input) {
        const raw = input.numAttr === null || input.numAttr === undefined ? Number(input.colChildCount) : Number(input.numAttr);
        return { cols: raw === 0 ? 1 : Math.min(raw, 45) };
      }
      break;
    }
    case "spreadsheet-cells": {
      if ("colName" in input) {
        const s = String(input.colName);
        if (!s || !/^[A-Z]+$/.test(s)) return { colIndex: null };
        let acc = 0;
        for (let i = 0; i < s.length; i++) acc = acc * 26 + (s.charCodeAt(i) - 65 + 1);
        return { colIndex: acc };
      }
      if ("colIndex" in input) {
        let n = Number(input.colIndex);
        if (n <= 0) return { colName: null };
        let out = "";
        while (n > 0) {
          n -= 1;
          out = String.fromCharCode(65 + (n % 26)) + out;
          n = Math.floor(n / 26);
        }
        return { colName: out };
      }
      if ("serial1904" in input) return { serial1900: Number(input.serial1904) + 1462 };
      if ("date1904" in input && "serial" in input) {
        return { fakeLeap: !Boolean(input.date1904) && Number(input.serial) === 60 };
      }
      if ("sst" in input && "idx" in input) {
        const sst = input.sst as string[];
        const idx = Number(input.idx);
        return { value: idx >= 0 && idx < sst.length ? sst[idx] : null };
      }
      if ("cellType" in input) {
        return { valid: new Set(["b", "d", "e", "inlineStr", "n", "s", "str"]).has(String(input.cellType)) };
      }
      if ("sheetState" in input) {
        const raw = input.sheetState;
        return { state: typeof raw === "string" && raw ? raw : "visible" };
      }
      if ("gridCol" in input && "gridRow" in input) {
        const c = Number(input.gridCol);
        const r = Number(input.gridRow);
        return { inBounds: c >= 1 && c <= 16384 && r >= 1 && r <= 1048576 };
      }
      break;
    }
    case "presentation-slides": {
      if ("hundredthPt" in input) return { points: Math.floor(Number(input.hundredthPt) / 100) };
      if ("slideVal" in input || "layoutVal" in input || "masterVal" in input) {
        return { resolved: input.slideVal ?? input.layoutVal ?? input.masterVal ?? null };
      }
      if ("pmlPh" in input) {
        const pmap: Record<string, string> = {
          title: "title",
          ctrTitle: "title",
          subTitle: "subtitle",
          body: "outline",
          dt: "date-time",
          ftr: "footer",
          sldNum: "page-number",
        };
        return { odfClass: pmap[String(input.pmlPh)] ?? null };
      }
      if ("bgRefIdx" in input) {
        const idx = Number(input.bgRefIdx);
        const list = idx === 0 || idx === 1000 ? "none" : idx < 1000 ? "fillStyleLst" : "bgFillStyleLst";
        return { list };
      }
      if ("layoutShowMaster" in input && "slideShowMaster" in input) {
        return { paintMaster: Boolean(input.layoutShowMaster) && Boolean(input.slideShowMaster) };
      }
      if ("checkPhType" in input) {
        const valid = new Set([
          "title", "body", "ctrTitle", "subTitle", "dt", "sldNum", "ftr", "hdr",
          "obj", "chart", "tbl", "clipArt", "dgm", "media", "sldImg", "pic",
        ]);
        return { valid: valid.has(String(input.checkPhType)) };
      }
      break;
    }
    case "tables-advanced": {
      if ("cellBorder" in input && "tableBorder" in input) {
        const cb = input.cellBorder;
        if (cb === "nil") return { resolved: null };
        if (cb !== null && cb !== undefined) return { resolved: cb };
        return { resolved: input.tableBorder ?? null };
      }
      if ("hRule" in input) {
        const rule = String(input.hRule);
        const spec = Number(input.specTwips);
        const content = Number(input.contentTwips);
        const height = rule === "exact" ? spec : rule === "atLeast" ? Math.max(spec, content) : content;
        return { heightTwips: height };
      }
      if ("headerFlags" in input) {
        let count = 0;
        for (const f of input.headerFlags as boolean[]) {
          if (!f) break;
          count++;
        }
        return { repeatCount: count };
      }
      if ("hasDirect" in input) {
        const band = input.hasDirect
          ? "direct"
          : input.hasFirstRow
            ? "firstRow"
            : input.hasLastRow
              ? "lastRow"
              : input.hasFirstCol
                ? "firstColumn"
                : input.hasLastCol
                  ? "lastColumn"
                  : input.hasBand
                    ? "band"
                    : "table";
        return { band };
      }
      if ("tblLayout" in input) {
        return { valid: input.tblLayout === "fixed" || input.tblLayout === "autofit" };
      }
      if ("defaultMarginTwips" in input) {
        const mar = input.cellMarginTwips ?? input.tblMarginTwips ?? input.defaultMarginTwips;
        return { marginTwips: Number(mar) };
      }
      if ("cantSplit" in input) {
        return { cantSplit: input.cantSplit === null || input.cantSplit === undefined ? false : Boolean(input.cantSplit) };
      }
      break;
    }
    case "settings-metadata": {
      if ("docDefault" in input) {
        const resolved =
          input.direct ?? input.runStyle ?? input.paraStyle ?? input.tblStyle ?? input.docDefault ?? null;
        return { resolved };
      }
      if ("defaultTabStop" in input) {
        const raw = input.defaultTabStop;
        const twips = raw !== null && raw !== undefined && Number(raw) > 0 ? Number(raw) : 720;
        return { twips };
      }
      if ("compatMode" in input) return { modern: Number(input.compatMode) >= 15 };
      if ("zoom" in input) {
        const z = Math.max(10, Math.min(500, Number(input.zoom)));
        return { percent: z };
      }
      if ("viewMode" in input) {
        return { valid: new Set(["none", "print", "outline", "masterPages", "normal", "web"]).has(String(input.viewMode)) };
      }
      if ("trackRevisions" in input) {
        return { enabled: input.trackRevisions === null || input.trackRevisions === undefined ? false : Boolean(input.trackRevisions) };
      }
      break;
    }
    case "spreadsheet-formats": {
      if ("numFmtId" in input) {
        const id = Number(input.numFmtId);
        let category = "other";
        if (id === 0) category = "general";
        else if (id >= 1 && id <= 4) category = "number";
        else if (id === 9 || id === 10) category = "percent";
        else if ((id >= 14 && id <= 17) || id === 22) category = "datetime";
        else if (id >= 18 && id <= 21) category = "time";
        else if (id === 49) category = "text";
        else if (id >= 164) category = "custom";
        return { category };
      }
      if ("secCount" in input) {
        const sc = Number(input.secCount);
        const val = Number(input.val);
        const isText = Boolean(input.isText);
        let section = 0;
        if (sc <= 1) section = 0;
        else if (isText) section = sc >= 4 ? 3 : 0;
        else if (sc === 2) section = val < 0 ? 1 : 0;
        else section = val > 0 ? 0 : val < 0 ? 1 : 2;
        return { section };
      }
      if ("isAbs" in input) {
        const isAbs = Boolean(input.isAbs);
        const coord = Number(input.coord);
        const delta = Number(input.delta);
        return { coord: isAbs ? coord : Math.max(0, coord + delta) };
      }
      if ("hasLocalSheet" in input) {
        const hasLocal = Boolean(input.hasLocalSheet);
        return { visible: !hasLocal || Number(input.localSheetId) === Number(input.activeSheetId) };
      }
      if ("splitVal" in input) {
        const maxBound = Math.max(0, Number(input.maxBound));
        return { split: Math.max(0, Math.min(maxBound, Number(input.splitVal))) };
      }
      break;
    }
    case "drawing-transforms": {
      if ("rot" in input) {
        const mod = 21600000;
        const r = Number(input.rot);
        return { angle: ((r % mod) + mod) % mod };
      }
      if ("base" in input) {
        return { flipped: Boolean(input.base) !== Boolean(input.flip) };
      }
      if ("off" in input) {
        const off = Number(input.off);
        const ext = Math.max(0, Number(input.ext));
        const chOff = Number(input.chOff);
        const chExt = Math.max(0, Number(input.chExt));
        const coord = Number(input.coord);
        const pos = chExt === 0 ? off + coord : off + Math.floor(((coord - chOff) * ext) / chExt);
        return { pos };
      }
      if ("ext" in input) {
        const ext = Math.max(0, Number(input.ext));
        const chExt = Math.max(0, Number(input.chExt));
        const childExt = Math.max(0, Number(input.childExt));
        const size = chExt === 0 ? childExt : Math.floor((childExt * ext) / chExt);
        return { size };
      }
      if ("rotToDeg" in input) {
        const mod = 21600000;
        const r = Number(input.rotToDeg);
        return { degrees: Math.floor((((r % mod) + mod) % mod) / 60000) };
      }
      if ("presetGeom" in input) {
        const valid = new Set([
          "rect", "roundRect", "ellipse", "triangle", "rightArrow", "line", "straightConnector1", "bentConnector3",
        ]).has(String(input.presetGeom));
        return { valid };
      }
      if ("odfDegCCW" in input) {
        const deg = ((Number(input.odfDegCCW) % 360) + 360) % 360;
        const mod = 21600000;
        return { dmlCW: (((360 - deg) * 60000) % mod + mod) % mod };
      }
      break;
    }
    case "charts": {
      if ("isLit" in input) {
        const isLit = Boolean(input.isLit);
        const cached = input.cachedVal ?? null;
        const lit = input.litVal ?? null;
        return { value: isLit ? lit ?? cached : cached ?? lit };
      }
      if ("orient" in input) {
        return { reversed: input.orient === "maxMin" };
      }
      if ("flipOrient" in input) {
        return { orient: input.flipOrient === "maxMin" ? "minMax" : "maxMin" };
      }
      if ("pieDeg" in input) {
        const d = Number(input.pieDeg);
        return { angle: ((d % 360) + 360) % 360 };
      }
      if ("cw12Deg" in input) {
        const d = 90 - Number(input.cw12Deg);
        return { ccw3Angle: ((d % 360) + 360) % 360 };
      }
      if ("dispBlanksAs" in input) {
        const m = String(input.dispBlanksAs);
        return { odfEmptyCells: m === "gap" ? "leave-gap" : m === "span" ? "ignore" : "use-zero" };
      }
      if ("odfEmptyCells" in input) {
        const m = String(input.odfEmptyCells);
        return { dispBlanksAs: m === "leave-gap" ? "gap" : m === "ignore" ? "span" : m === "use-zero" ? "zero" : "gap" };
      }
      if ("logBase" in input) {
        const b = Number(input.logBase);
        return { valid: Number.isInteger(b) && b >= 2 && b <= 1000 };
      }
      if ("autoTitleDeleted" in input && "hasExplicitTx" in input && "seriesCount" in input) {
        if (Boolean(input.autoTitleDeleted) || Boolean(input.hasExplicitTx)) {
          return { autoTitle: null };
        }
        const n = Number(input.seriesCount);
        const nm = input.firstSeriesName;
        if (n === 1) {
          return { autoTitle: typeof nm === "string" ? nm : "Chart Title" };
        }
        return { autoTitle: n > 1 ? "Chart Title" : null };
      }
      if ("barSeriesCount" in input && "gapWidthPct" in input && "overlapPct" in input) {
        const s = Number(input.barSeriesCount);
        const g = Number(input.gapWidthPct);
        const ov = Number(input.overlapPct);
        return { totalUnits: s === 0 ? g : s * 100 - (s - 1) * ov + g };
      }
      if ("roundedCorners" in input) {
        return { enabled: input.roundedCorners === true };
      }
      if ("cacheFormatCode" in input && "sourceLinked" in input) {
        const cache = String(input.cacheFormatCode);
        const axis = typeof input.axisFormatCode === "string" ? input.axisFormatCode : null;
        return { formatCode: !Boolean(input.sourceLinked) && axis !== null ? axis : cache };
      }
      if ("followsH" in input && "precedesS" in input) {
        return { isMinutes: Boolean(input.followsH) || Boolean(input.precedesS) };
      }
      if ("lineDataMin" in input && "lineDataMax" in input) {
        const mn = Number(input.lineDataMin);
        const mx = Number(input.lineDataMax);
        return { anchorsZero: mn > 0 && mx >= mn && 6 * (mx - mn) >= mx };
      }
      if ("chartExLayoutId" in input) {
        const id = String(input.chartExLayoutId);
        return {
          valid: new Set(["boxWhisker", "waterfall", "funnel", "treemap", "sunburst", "histogram", "paretoLine", "regionMap"]).has(id),
        };
      }
      if ("lineMarkerSymbol" in input) {
        return { paintsMarker: input.lineMarkerSymbol !== "none" };
      }
      break;
    }
    case "math-equations": {
      if ("ommlTag" in input) {
        const map: Record<string, string> = { f: "mfrac", sSup: "msup", sSub: "msub", sSubSup: "msubsup", r: "mi" };
        return { mathMlTag: map[String(input.ommlTag)] ?? null };
      }
      if ("mathMlTag" in input) {
        const map: Record<string, string> = { mfrac: "f", msup: "sSup", msub: "sSub", msubsup: "sSubSup", mi: "r" };
        return { ommlTag: map[String(input.mathMlTag)] ?? null };
      }
      if ("rawFracType" in input) {
        const raw = input.rawFracType;
        return { fracType: typeof raw === "string" && raw ? raw : "bar" };
      }
      if ("expr" in input) {
        let depth = 0;
        let ok = true;
        for (const ch of String(input.expr)) {
          if (ch === "(") depth += 1;
          else if (ch === ")") {
            depth -= 1;
            if (depth < 0) {
              ok = false;
              break;
            }
          }
        }
        return { balanced: ok && depth === 0 };
      }
      if ("checkLimLoc" in input) {
        return { valid: input.checkLimLoc === "undOvr" || input.checkLimLoc === "subSup" };
      }
      if ("rawLimLoc" in input) {
        const raw = input.rawLimLoc;
        return { limLoc: typeof raw === "string" && raw ? raw : "undOvr" };
      }
      if ("rawMatrixAlign" in input) {
        const raw = input.rawMatrixAlign;
        return { align: typeof raw === "string" && raw ? raw : "center" };
      }
      break;
    }
    case "security-packaging": {
      if ("hasOleEncrypted" in input) {
        const hasOle = Boolean(input.hasOleEncrypted);
        const hasOdf = Boolean(input.hasOdfManifestEnc);
        return {
          container: hasOle ? "ooxml-ole-encrypted" : hasOdf ? "odf-manifest-encrypted" : "unencrypted",
        };
      }
      if ("isExternal" in input) {
        return { allowed: !Boolean(input.isExternal) || Boolean(input.userOptIn) };
      }
      if ("zipPath" in input) {
        const zp = String(input.zipPath);
        const safe =
          zp.length > 0 &&
          !zp.startsWith("/") &&
          !zp.includes("\\") &&
          zp.split("/").every((s) => s.length > 0 && s !== "." && s !== "..");
        return { safe };
      }
      if ("magicHex" in input) {
        return { cfbfEncrypted: String(input.magicHex).toUpperCase() === "D0CF11E0A1B11AE1" };
      }
      if ("wmlEditMode" in input && "enforcement" in input) {
        return {
          allowRender: true,
          advisoryActive: Boolean(input.enforcement) && String(input.wmlEditMode) !== "none",
        };
      }
      if ("macroContentType" in input) {
        const ct = String(input.macroContentType);
        const action =
          ct === "application/vnd.ms-office.vbaProject"
            ? "vba-project-skip"
            : ct === "application/vnd.ms-word.document.macroEnabled.main+xml" ||
                ct === "application/vnd.ms-excel.sheet.macroEnabled.main+xml" ||
                ct === "application/vnd.ms-powerpoint.presentation.macroEnabled.main+xml"
              ? "macro-main-render"
              : "standard";
        return { action };
      }
      break;
    }
    case "theme-colors": {
      if ("slot" in input) {
        const map: Record<string, string> = { bg1: "lt1", tx1: "dk1", bg2: "lt2", tx2: "dk2" };
        const s = String(input.slot);
        return { themeSlot: map[s] ?? s };
      }
      if ("tint100k" in input) {
        const c0 = Math.min(255, Number(input.channel));
        const t = Math.min(100000, Number(input.tint100k));
        return { channel: c0 + Math.floor(((255 - c0) * t) / 100000) };
      }
      if ("shade100k" in input) {
        const c0 = Math.min(255, Number(input.channel));
        const s = Math.min(100000, Number(input.shade100k));
        return { channel: Math.floor((c0 * s) / 100000) };
      }
      if ("gradPos" in input) {
        return { pos: Math.max(0, Math.min(100000, Number(input.gradPos))) };
      }
      if ("fmtSchemeIdx" in input) {
        const idx = Number(input.fmtSchemeIdx);
        if (idx === 0 || idx === 1000) return { list: "none", index: 0 };
        if (idx < 1000) return { list: "fillStyleLst", index: idx };
        return { list: "bgFillStyleLst", index: idx - 1000 };
      }
      if ("sysClrVal" in input && "lastClr" in input) {
        const lastClr = input.lastClr;
        if (typeof lastClr === "string") return { rgb: lastClr };
        const v = String(input.sysClrVal);
        return { rgb: v === "windowText" ? "000000" : v === "window" ? "FFFFFF" : null };
      }
      break;
    }
    case "markup-compat": {
      if ("reqs" in input) {
        const sup = new Set((input.supported as string[]) ?? []);
        const reqs = (input.reqs as string[]) ?? [];
        return { matches: reqs.every((r) => sup.has(r)) };
      }
      if ("choices" in input) {
        const sup = new Set((input.supported as string[]) ?? []);
        const choices = (input.choices as Array<{ reqs: string[]; body: string }>) ?? [];
        let branch: unknown = input.fallback ?? null;
        for (const c of choices) {
          if (c.reqs.every((r) => sup.has(r))) {
            branch = c.body;
            break;
          }
        }
        return { branch };
      }
      if ("inTextContext" in input) {
        const attr = input.processAttr;
        return { process: typeof attr === "boolean" ? attr : Boolean(input.inTextContext) };
      }
      if ("frameSupported" in input) {
        const sup = new Set((input.frameSupported as string[]) ?? []);
        const children = (input.children as string[]) ?? [];
        const idx = children.findIndex((c) => sup.has(c));
        return { index: idx >= 0 ? idx : null };
      }
      if ("understood" in input && "activeMustUnderstand" in input) {
        const understood = new Set((input.understood as string[]) ?? []);
        const active = (input.activeMustUnderstand as string[]) ?? [];
        return { abort: active.some((ns) => !understood.has(ns)) };
      }
      if ("ignorable" in input && "processPatterns" in input && "elemPrefix" in input && "elemLocal" in input) {
        const ign = new Set((input.ignorable as string[]) ?? []);
        const pats = new Set((input.processPatterns as string[]) ?? []);
        const p = String(input.elemPrefix);
        const l = String(input.elemLocal);
        return { unwrap: ign.has(p) && (pats.has(`${p}:*`) || pats.has(`${p}:${l}`)) };
      }
      break;
    }
    case "spreadsheet-tables-filters": {
      const isVisible = (vis: unknown, hid: unknown): boolean =>
        hid === true ? false : vis !== "filter" && vis !== "collapse";
      if ("ooxmlHidden" in input) {
        return { visible: isVisible(input.odfVis, input.ooxmlHidden) };
      }
      if ("rows" in input) {
        const rows = (input.rows as Array<{ odfVis: unknown; ooxmlHidden: unknown }>) ?? [];
        return { visibleCount: rows.filter((r) => isVisible(r.odfVis, r.ooxmlHidden)).length };
      }
      if ("cfRules" in input) {
        const rules =
          (input.cfRules as Array<{ stopIfTrue: boolean; styleTag: string; matched: boolean }>) ?? [];
        const applied: string[] = [];
        for (const r of rules) {
          if (!r.matched) continue;
          applied.push(r.styleTag);
          if (r.stopIfTrue) break;
        }
        return { applied };
      }
      if ("totalRows" in input) {
        const total = Number(input.totalRows);
        const header = Number(input.headerRows);
        const totals = Number(input.totalsRows);
        const active = input.totalsShown ? totals : 0;
        return { dataRows: Math.max(0, total - (header + active)) };
      }
      if ("fitToPage" in input) {
        const chosen = Number(input.fitToPage ? input.fitScalePct : input.rawScale);
        return { scale: Math.max(10, Math.min(400, chosen)) };
      }
      break;
    }
    case "formula-semantics": {
      const ERRORS = new Set(["#NULL!", "#DIV/0!", "#VALUE!", "#REF!", "#NAME?", "#NUM!", "#N/A"]);
      if ("token" in input) {
        return { canonical: ERRORS.has(String(input.token)) };
      }
      if ("leftError" in input) {
        return { error: input.leftError ?? input.rightError ?? null };
      }
      if ("rows" in input && "cols" in input) {
        return { cells: Number(input.rows) * Number(input.cols) };
      }
      if ("sheetName" in input) {
        const name = String(input.sheetName);
        const simple = /^[A-Za-z_][A-Za-z0-9_]*$/.test(name);
        return { quoted: !simple };
      }
      if ("date1904" in input && "serial" in input) {
        const serial = Number(input.serial);
        return { offsetDays: input.date1904 ? serial + 1462 : serial };
      }
      if ("xlfnName" in input) {
        const name = String(input.xlfnName);
        const prefixes = ["_xlfn._xlws.", "_xlfn.", "_xlpm."];
        const hit = prefixes.find((p) => name.startsWith(p));
        return { stripped: hit ? name.slice(hit.length) : name };
      }
      if ("cmOneBased" in input && "metadataCount" in input) {
        const idx = Number(input.cmOneBased);
        const count = Number(input.metadataCount);
        return { valid: idx >= 1 && idx <= count };
      }
      if ("isDirectScalar" in input && "argKind" in input) {
        const kind = String(input.argKind);
        const direct = Boolean(input.isDirectScalar);
        const coerced = kind === "number" ? true : kind === "bool" || kind === "numericText" ? direct : false;
        return { coerced };
      }
      if ("modN" in input && "modD" in input) {
        const n = Number(input.modN);
        const d = Number(input.modD);
        // Floor division: the result takes the sign of the divisor (Excel / OpenFormula MOD).
        return { result: d === 0 ? null : n - d * Math.floor(n / d) };
      }
      if ("power00OpenFormula" in input) {
        return { result: input.power00OpenFormula ? "1" : "#NUM!" };
      }
      if ("structRefSpec" in input) {
        const specs = new Set(["#All", "#Data", "#Headers", "#Totals", "#This Row"]);
        return { valid: specs.has(String(input.structRefSpec)) };
      }
      if ("startSheet" in input && "endSheet" in input && "totalSheets" in input) {
        const s = Number(input.startSheet);
        const e = Number(input.endSheet);
        const total = Number(input.totalSheets);
        return { sheetCount: s <= e && e < total ? e - s + 1 : 0 };
      }
      if ("x14AxisPos" in input) {
        return { valid: new Set(["automatic", "middle", "none"]).has(String(input.x14AxisPos)) };
      }
      break;
    }
    case "presentation-transitions": {
      if ("speed" in input) {
        const spd = String(input.speed);
        return { ms: spd === "fast" ? 500 : spd === "slow" ? 1000 : 750 };
      }
      if ("cx" in input && "cy" in input) {
        const cx = Number(input.cx);
        const cy = Number(input.cy);
        const aspect =
          cx === 0 || cy === 0
            ? "custom"
            : cx * 9 === cy * 16
              ? "16:9"
              : cx * 3 === cy * 4
                ? "4:3"
                : "custom";
        return { aspect };
      }
      if ("clicks" in input && "steps" in input) {
        let rem = Number(input.clicks);
        const steps = (input.steps as string[]) ?? [];
        let revealed = 0;
        for (const st of steps) {
          if (st === "onClick") {
            if (rem === 0) break;
            rem -= 1;
          }
          revealed += 1;
        }
        return { revealed };
      }
      if ("slideCount" in input && "currentIdx" in input && "action" in input) {
        const cnt = Number(input.slideCount);
        const cur = Number(input.currentIdx);
        const act = String(input.action);
        let targetIdx: number | null = null;
        if (cnt > 0) {
          if (act === "first") targetIdx = 0;
          else if (act === "last") targetIdx = cnt - 1;
          else if (act === "next" && cur + 1 < cnt) targetIdx = cur + 1;
          else if (act === "prev" && cur > 0 && cur - 1 < cnt) targetIdx = cur - 1;
        }
        return { targetIdx };
      }
      break;
    }
    case "spreadsheet-validation": {
      if ("sheetProtected" in input) {
        const sp = Boolean(input.sheetProtected);
        if ("odfProtect" in input) {
          const tok = String(input.odfProtect);
          return {
            locked: sp && (tok === "protected" || tok === "formula-hidden" || tok === "hidden-and-protected"),
          };
        }
        const cellLocked = typeof input.cellLockedAttr === "boolean" ? input.cellLockedAttr : true;
        return { locked: sp && cellLocked };
      }
      if ("op" in input) {
        const op = String(input.op);
        const val = Number(input.val);
        const lo = Number(input.lo);
        const hi = Number(input.hi);
        const ops: Record<string, boolean> = {
          between: lo <= val && val <= hi,
          notBetween: !(lo <= val && val <= hi),
          equal: val === lo,
          notEqual: val !== lo,
          lessThan: val < lo,
          lessThanOrEqual: val <= lo,
          greaterThan: val > lo,
          greaterThanOrEqual: val >= lo,
        };
        return { valid: ops[op] ?? false };
      }
      if ("authors" in input && "authorId" in input) {
        const authors = (input.authors as string[]) ?? [];
        const aid = Number(input.authorId);
        return { author: aid >= 0 && aid < authors.length ? authors[aid] : null };
      }
      if ("listRaw" in input) {
        let s = String(input.listRaw);
        if (s.startsWith('"')) s = s.slice(1);
        if (s.endsWith('"')) s = s.slice(0, -1);
        return { items: s.split(",").map((x) => x.trim()) };
      }
      break;
    }
    case "presentation-text-layout": {
      if ("showAttr" in input) {
        const shown = typeof input.showAttr === "boolean" ? input.showAttr : true;
        return { hidden: !shown };
      }
      if ("hfFlag" in input) {
        const enabled = typeof input.hfFlag === "boolean" ? input.hfFlag : true;
        return { enabled };
      }
      if ("rawFontScale" in input) {
        const raw = Number(input.rawFontScale);
        return { fontScale: Math.max(1000, Math.min(100000, raw)) };
      }
      if ("baseHundredthPt" in input && "fontScale" in input) {
        const base = Number(input.baseHundredthPt);
        const clamped = Math.max(1000, Math.min(100000, Number(input.fontScale)));
        return { scaledPt100: Math.floor((base * clamped) / 100000) };
      }
      if ("outlineLevel" in input) {
        return { level: Math.min(8, Math.max(0, Number(input.outlineLevel))) };
      }
      if ("odfListDepth" in input) {
        const depth = Number(input.odfListDepth);
        return { level: Math.min(8, Math.max(0, depth - 1)) };
      }
      if ("buNone" in input) {
        const buNone = Boolean(input.buNone);
        let kind = String(input.inherited ?? "none");
        if (buNone) kind = "none";
        else if (typeof input.buChar === "string") kind = "char";
        else if (typeof input.buAutoNum === "string") kind = "autoNum";
        return { kind };
      }
      break;
    }
    case "spreadsheet-pivottables": {
      if ("subtotalAttr" in input) {
        const subtotal = typeof input.subtotalAttr === "string" ? input.subtotalAttr : "sum";
        return { subtotal };
      }
      if ("ooxmlSubtotal" in input) {
        const map: Record<string, string> = {
          average: "average",
          count: "count",
          countNums: "countnums",
          max: "max",
          min: "min",
          product: "product",
          stdDev: "stdev",
          stdDevp: "stdevp",
          sum: "sum",
          var: "var",
          varp: "varp",
        };
        return { odfFunction: map[String(input.ooxmlSubtotal)] ?? null };
      }
      if ("ooxmlAxis" in input) {
        const map: Record<string, string> = {
          axisRow: "row",
          axisCol: "column",
          axisPage: "page",
          axisValues: "data",
        };
        return { odfOrientation: map[String(input.ooxmlAxis)] ?? null };
      }
      if ("odfOrientation" in input) {
        const map: Record<string, string> = {
          row: "axisRow",
          column: "axisCol",
          page: "axisPage",
          data: "axisValues",
        };
        return { ooxmlAxis: map[String(input.odfOrientation)] ?? null };
      }
      if ("rowGrandTotals" in input && "colGrandTotals" in input) {
        const r = typeof input.rowGrandTotals === "boolean" ? input.rowGrandTotals : true;
        const c = typeof input.colGrandTotals === "boolean" ? input.colGrandTotals : true;
        const display = r && c ? "both" : r ? "row" : c ? "column" : "none";
        return { display };
      }
      if ("cacheFields" in input && "fldIdx" in input) {
        const fields = (input.cacheFields as string[]) ?? [];
        const idx = Number(input.fldIdx);
        if (idx === -2) return { field: "Values" };
        if (idx < 0 || idx >= fields.length) return { field: null };
        return { field: fields[idx] };
      }
      break;
    }
    case "form-controls": {
      if ("checkedAttr" in input && "defaultAttr" in input) {
        const checked =
          typeof input.checkedAttr === "boolean"
            ? input.checkedAttr
            : typeof input.defaultAttr === "boolean"
              ? input.defaultAttr
              : false;
        return { checked };
      }
      if ("tristate" in input) {
        const tristate = Boolean(input.tristate);
        const raw =
          typeof input.currentState === "string"
            ? input.currentState
            : typeof input.defaultState === "string"
              ? input.defaultState
              : "unchecked";
        const state = raw === "checked" ? "checked" : raw === "unknown" && tristate ? "unknown" : "unchecked";
        return { state };
      }
      if ("entries" in input) {
        const entries = (input.entries as string[]) ?? [];
        const idx =
          typeof input.resultIdx === "number"
            ? input.resultIdx
            : typeof input.defaultIdx === "number"
              ? input.defaultIdx
              : 0;
        return { selected: idx >= 0 && idx < entries.length ? entries[idx] : null };
      }
      if ("lockMode" in input) {
        const mode = typeof input.lockMode === "string" ? input.lockMode : null;
        return {
          editable: mode !== "contentLocked" && mode !== "sdtContentLocked",
          deletable: mode !== "sdtLocked" && mode !== "sdtContentLocked",
        };
      }
      if ("textValue" in input) {
        const txt = String(input.textValue);
        const maxLen = typeof input.maxLength === "number" ? input.maxLength : 0;
        return { text: maxLen > 0 ? Array.from(txt).slice(0, maxLen).join("") : txt };
      }
      if ("currentValue" in input && "defaultValue" in input) {
        const val =
          typeof input.currentValue === "string"
            ? input.currentValue
            : typeof input.defaultValue === "string"
              ? input.defaultValue
              : "";
        return { value: val };
      }
      break;
    }
    case "spreadsheet-views-outlines": {
      if ("zoomScale" in input) {
        const raw = typeof input.zoomScale === "number" ? input.zoomScale : null;
        const zoom = raw === null ? 100 : Math.min(400, Math.max(10, raw));
        return { zoom };
      }
      if (typeof input.outlineLevel === "number") {
        return { valid: input.outlineLevel >= 0 && input.outlineLevel <= 7 };
      }
      if (typeof input.odfGroupDepth === "number") {
        return { outlineLevel: Math.min(Math.max(0, input.odfGroupDepth), 7) };
      }
      if ("showGridLines" in input && "rightToLeft" in input) {
        return {
          showGridLines: typeof input.showGridLines === "boolean" ? input.showGridLines : true,
          rightToLeft: typeof input.rightToLeft === "boolean" ? input.rightToLeft : false,
        };
      }
      if ("customHeight" in input) {
        const fallback = typeof input.defaultRowHeight === "number" ? input.defaultRowHeight : 15;
        const custom = typeof input.customHeight === "boolean" ? input.customHeight : false;
        const heightPt = custom && typeof input.ht === "number" ? input.ht : fallback;
        return { heightPt };
      }
      break;
    }
    case "presentation-comments-shows": {
      if (Array.isArray(input.authors) && typeof input.authorId === "number") {
        const authors = input.authors as Array<{ id: number; name: string }>;
        const match = authors.find((a) => a.id === input.authorId);
        return { author: match ? match.name : null };
      }
      if (Array.isArray(input.deck) && Array.isArray(input.showRefs)) {
        const deckSet = new Set(input.deck as string[]);
        return { slides: (input.showRefs as string[]).filter((s) => deckSet.has(s)) };
      }
      if ("present" in input && "browse" in input && "kiosk" in input) {
        const mode = input.kiosk ? "kiosk" : input.browse ? "browse" : "present";
        return { mode };
      }
      if ("loopAttr" in input && "mode" in input) {
        return { loop: input.mode === "kiosk" || input.loopAttr === true };
      }
      if (typeof input.totalSlides === "number") {
        const total = input.totalSlides;
        if (total === 0) return { slides: [] };
        const s = Math.max(1, typeof input.start === "number" ? input.start : 1);
        const e = Math.min(total, typeof input.end === "number" ? input.end : total);
        if (s > e) return { slides: [] };
        const slides: number[] = [];
        for (let i = s; i <= e; i++) slides.push(i);
        return { slides };
      }
      break;
    }
    case "spreadsheet-page-setup": {
      if (typeof input.ooxmlBreakAfter === "number") {
        return { odfBreakBefore: input.ooxmlBreakAfter + 1 };
      }
      if (typeof input.odfBreakBefore === "number") {
        return { ooxmlBreakAfter: input.odfBreakBefore >= 2 ? input.odfBreakBefore - 1 : null };
      }
      if (typeof input.ooxmlPageOrder === "string") {
        const map: Record<string, string> = { downThenOver: "ttb", overThenDown: "ltr" };
        return { odfPageOrder: map[input.ooxmlPageOrder] ?? null };
      }
      if (typeof input.odfPageOrder === "string") {
        const map: Record<string, string> = { ttb: "downThenOver", ltr: "overThenDown" };
        return { ooxmlPageOrder: map[input.odfPageOrder] ?? null };
      }
      if (typeof input.paperSize === "number") {
        const map: Record<number, string> = { 1: "letter", 5: "legal", 8: "a3", 9: "a4", 11: "a5" };
        return { name: map[input.paperSize] ?? null };
      }
      if (typeof input.useFirstPageNumber === "boolean") {
        const fp = input.useFirstPageNumber
          ? typeof input.firstPageNumber === "number"
            ? input.firstPageNumber
            : 1
          : null;
        return { firstPage: fp };
      }
      if (typeof input.headerRaw === "string") {
        let left = "";
        let center = "";
        let right = "";
        let sec = 1;
        const raw = input.headerRaw;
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
              if (sec === 0) left += "&";
              else if (sec === 2) right += "&";
              else center += "&";
              i++;
              continue;
            }
          }
          if (sec === 0) left += raw[i];
          else if (sec === 2) right += raw[i];
          else center += raw[i];
        }
        return { left, center, right };
      }
      break;
    }
    case "connectors-lines": {
      if ("lineWidthEmu" in input) {
        const w = typeof input.lineWidthEmu === "number" ? input.lineWidthEmu : 9525;
        return { widthEmu: Math.min(w, 20116800) };
      }
      if (typeof input.ooxmlCap === "string") {
        const m: Record<string, string> = { flat: "butt", rnd: "round", sq: "square" };
        return { svgCap: m[input.ooxmlCap] ?? null };
      }
      if (typeof input.svgCap === "string") {
        const m: Record<string, string> = { butt: "flat", round: "rnd", square: "sq" };
        return { ooxmlCap: m[input.svgCap] ?? null };
      }
      if (typeof input.ooxmlConnector === "string") {
        const m: Record<string, string> = {
          straightConnector1: "line",
          bentConnector3: "standard",
          curvedConnector3: "curve",
          line: "lines",
        };
        return { odfType: m[input.ooxmlConnector] ?? null };
      }
      if (typeof input.odfType === "string") {
        const m: Record<string, string> = {
          line: "straightConnector1",
          standard: "bentConnector3",
          curve: "curvedConnector3",
          lines: "line",
        };
        return { ooxmlConnector: m[input.odfType] ?? null };
      }
      if ("arrowType" in input) {
        const hasMarker =
          typeof input.arrowType === "string" &&
          ["triangle", "stealth", "diamond", "oval", "arrow"].includes(input.arrowType);
        return { hasMarker };
      }
      if (Array.isArray(input.shapeIds)) {
        const shapeSet = new Set(input.shapeIds as number[]);
        const check = (v: unknown) => typeof v !== "number" || shapeSet.has(v);
        return { valid: check(input.startId) && check(input.endId) };
      }
      break;
    }
    case "pdf-syntax-xref": {
      if ("revisions" in input && "objNum" in input) {
        const target = Number(input.objNum);
        let found: number | null = null;
        for (const rev of input.revisions as number[][][]) {
          for (const [id, off] of rev) {
            if (id === target) found = off;
          }
        }
        return { offset: found };
      }
      if ("major" in input && "minor" in input) {
        const maj = Number(input.major);
        const min = Number(input.minor);
        return { valid: (maj === 1 && min <= 7) || (maj === 2 && min === 0) };
      }
      if ("status" in input) {
        return { free: String(input.status) === "f" };
      }
      break;
    }
    case "pdf-pages-boxes": {
      if ("mX0" in input) {
        return {
          x0: Math.max(Number(input.mX0), Number(input.cX0)),
          y0: Math.max(Number(input.mY0), Number(input.cY0)),
          x1: Math.min(Number(input.mX1), Number(input.cX1)),
          y1: Math.min(Number(input.mY1), Number(input.cY1)),
        };
      }
      if ("deg" in input) {
        const d = ((Number(input.deg) % 360) + 360) % 360;
        return { rotate: Math.floor(d / 90) * 90 };
      }
      if ("rawPts" in input && "userUnitScaled100" in input) {
        return { pts: Math.floor((Number(input.rawPts) * Number(input.userUnitScaled100)) / 100) };
      }
      if ("pageVal" in input || "parentVal" in input) {
        return { resolved: input.pageVal ?? input.parentVal ?? null };
      }
      break;
    }
    case "pdf-graphics-ctm": {
      if ("a" in input && "x" in input) {
        const a = Number(input.a), b = Number(input.b), c = Number(input.c);
        const d = Number(input.d), e = Number(input.e), f = Number(input.f);
        const x = Number(input.x), y = Number(input.y);
        return { x: a * x + c * y + e, y: b * x + d * y + f };
      }
      if ("a" in input && "b" in input && "c" in input) {
        const a = Number(input.a), b = Number(input.b), c = Number(input.c);
        const p = a + b - c;
        const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
        return { pred: pa <= pb && pa <= pc ? a : pb <= pc ? b : c };
      }
      if ("blendMode" in input) {
        const valid = new Set([
          "Normal", "Multiply", "Screen", "Overlay", "Darken", "Lighten",
          "ColorDodge", "ColorBurn", "HardLight", "SoftLight",
          "Difference", "Exclusion", "Hue", "Saturation", "Color", "Luminosity",
        ]).has(String(input.blendMode));
        return { valid };
      }
      break;
    }
    case "pdf-fonts-security": {
      if ("toUnicode" in input || "encoding" in input) {
        return { text: input.toUnicode ?? input.encoding ?? null };
      }
      if ("pMask" in input && "bitPos" in input) {
        const mask = Number(input.pMask);
        const bit = Number(input.bitPos);
        return { allowed: bit >= 1 && (((mask >>> (bit - 1)) & 1) === 1) };
      }
      if ("v" in input && "r" in input) {
        const v = Number(input.v), r = Number(input.r);
        const cipher = v === 1 || v === 2 ? "RC4" : v === 4 ? "AES-128-or-RC4" : v === 5 && (r === 5 || r === 6) ? "AES-256" : "unsupported";
        return { cipher };
      }
      if ("fontSubtype" in input) {
        const valid = new Set(["Type0", "Type1", "MMType1", "Type3", "TrueType", "CIDFontType0", "CIDFontType2"]).has(String(input.fontSubtype));
        return { valid };
      }
      if ("isSymbolic" in input && "hasEncoding" in input && "hasNonEmptyToUnicode" in input) {
        const sym = Boolean(input.isSymbolic);
        const enc = Boolean(input.hasEncoding);
        const tu = Boolean(input.hasNonEmptyToUnicode);
        const glyphSource = sym && !enc ? "embeddedCmap" : tu ? "toUnicode" : enc ? "encoding" : "embeddedCmap";
        return { glyphSource };
      }
      if ("macStyle" in input && "os2WeightClass" in input && "os2FsSelection" in input) {
        const ms = Number(input.macStyle);
        const wc = Number(input.os2WeightClass);
        const fs = Number(input.os2FsSelection);
        return {
          isBold: (ms & 1) !== 0 || wc >= 600 || (fs & 32) !== 0,
          isItalic: (ms & 2) !== 0 || (fs & 1) !== 0,
        };
      }
      if ("aglGlyphName" in input) {
        const g = String(input.aglGlyphName);
        const dot = g.indexOf(".");
        return { baseGlyph: dot === -1 ? g : g.slice(0, dot) };
      }
      if ("toUnicodeCandidate" in input) {
        const s = typeof input.toUnicodeCandidate === "string" ? input.toUnicodeCandidate : null;
        return { fallbackToAgl: s === null || s === "" || s === "\uFFFD" };
      }
      if ("type1LenIV" in input) {
        return { encrypted: Number(input.type1LenIV) >= 0 };
      }
      if ("fmA" in input && "fmB" in input && "fmC" in input && "fmD" in input) {
        const a = Number(input.fmA), b = Number(input.fmB), c = Number(input.fmC), d = Number(input.fmD);
        return { pureScale: b === 0 && c === 0 && a !== 0 && d !== 0 };
      }
      if ("trmSxMilli" in input && "trmSyMilli" in input) {
        const sx = Number(input.trmSxMilli), sy = Number(input.trmSyMilli);
        return { anisotropic: sy > 0 && Math.abs(sx * 1000 - sy * 1000) > sy * 5 };
      }
      break;
    }
    case "pdf-patterns-ocg-sig": {
      if ("policy" in input && "states" in input) {
        const pol = String(input.policy);
        const bs = (input.states as boolean[]).map(Boolean);
        const visible =
          pol === "AllOn" ? bs.every(Boolean)
          : pol === "AnyOn" ? bs.some(Boolean)
          : pol === "AnyOff" ? bs.some((b) => !b)
          : pol === "AllOff" ? bs.every((b) => !b)
          : bs.some(Boolean);
        return { visible };
      }
      if ("shadingType" in input) {
        const t = Number(input.shadingType);
        return { valid: t >= 1 && t <= 7 };
      }
      if ("functionType" in input) {
        const t = Number(input.functionType);
        return { valid: t === 0 || t === 2 || t === 3 || t === 4 };
      }
      if ("off1" in input) {
        const off1 = Number(input.off1), len1 = Number(input.len1);
        const off2 = Number(input.off2), len2 = Number(input.len2), fl = Number(input.fileLen);
        return { valid: off1 === 0 && off1 + len1 < off2 && off2 + len2 <= fl };
      }
      if ("docMdpP" in input && "action" in input) {
        const p = Number(input.docMdpP);
        const act = String(input.action);
        const allowed = p === 1 ? false : p === 2 ? act === "fillForm" || act === "sign" : p === 3 ? act === "fillForm" || act === "sign" || act === "annotate" : false;
        return { allowed };
      }
      if ("b0" in input && "b1" in input && "b2" in input) {
        const b0 = Number(input.b0), b1 = Number(input.b1), b2 = Number(input.b2);
        const encoding = b0 === 0xfe && b1 === 0xff ? "UTF-16BE" : b0 === 0xef && b1 === 0xbb && b2 === 0xbf ? "UTF-8" : "PDFDocEncoding";
        return { encoding };
      }
      break;
    }
    case "pdf-paths-extgstate": {
      if ("lc" in input) {
        return { valid: Number(input.lc) <= 2 };
      }
      if ("lj" in input) {
        return { valid: Number(input.lj) <= 2 };
      }
      if ("evenOdd" in input && "crossings" in input) {
        const eo = Boolean(input.evenOdd);
        const c = Number(input.crossings);
        return { inside: eo ? Math.abs(c) % 2 === 1 : c !== 0 };
      }
      if ("hexDigits" in input) {
        return { bytes: Math.floor((Number(input.hexDigits) + 1) / 2) };
      }
      if ("declaredLen" in input && "actualLen" in input) {
        const dec = Number(input.declaredLen), act = Number(input.actualLen);
        return { valid: dec > 0 && dec === act };
      }
      if ("miterRatioScaled1000" in input && "miterLimitScaled1000" in input) {
        return { bevel: Number(input.miterRatioScaled1000) > Number(input.miterLimitScaled1000) };
      }
      if ("hasActiveClip" in input && "subpathCount" in input && "isStroked" in input) {
        return {
          clipped: Boolean(input.hasActiveClip) && (Number(input.subpathCount) > 0 || Boolean(input.isStroked)),
        };
      }
      if ("earlierOpIdx" in input && "laterOpIdx" in input) {
        return { onTop: Number(input.laterOpIdx) > Number(input.earlierOpIdx) };
      }
      if ("hasActiveBlendMode" in input && "imageHasActiveClip" in input) {
        return {
          inheritsBlendMode: Boolean(input.hasActiveBlendMode),
          inheritsClip: Boolean(input.imageHasActiveClip),
        };
      }
      break;
    }
    case "pdf-interactive-structure": {
      const flagSet = (flags: number, bit1: number) => bit1 >= 1 && (((flags >>> (bit1 - 1)) & 1) === 1);
      if ("flags" in input) {
        const flags = Number(input.flags);
        if (flagSet(flags, 6)) {
          return { suppressed: flagSet(flags, 2) || flagSet(flags, 6) };
        }
        return { printable: flagSet(flags, 3) && !flagSet(flags, 2) };
      }
      if ("ff" in input) {
        return { readOnly: flagSet(Number(input.ff), 1) };
      }
      if ("actionType" in input) {
        const unsafe = new Set(["Launch", "JavaScript", "SubmitForm", "ImportData", "GoToR", "URI"]).has(String(input.actionType));
        return { unsafe };
      }
      if ("style" in input) {
        const valid = new Set(["Split", "Blinds", "Box", "Wipe", "Dissolve", "Glitter", "R", "Fly", "Push", "Cover", "Uncover", "Fade"]).has(String(input.style));
        return { valid };
      }
      if ("pts" in input && "scaleNum" in input && "scaleDen" in input) {
        const pts = Number(input.pts), num = Number(input.scaleNum), den = Number(input.scaleDen);
        return { units: den === 0 ? 0 : Math.floor((pts * num) / den) };
      }
      break;
    }
    case "pdf-crypto-filters": {
      if ("v" in input && "lengthBits" in input) {
        const v = Number(input.v), len = Number(input.lengthBits);
        return { bytes: v === 1 ? 5 : v === 5 ? 32 : Math.floor(len / 8) };
      }
      if ("v" in input) {
        const v = Number(input.v);
        return { needsObjKey: v >= 1 && v <= 4 };
      }
      if ("k" in input) {
        const k = Number(input.k);
        return { mode: k < 0 ? "Group4" : k === 0 ? "Group3-1D" : "Group3-2D" };
      }
      if ("components" in input) {
        return { colorTransform: Number(input.components) === 3 ? 1 : 0 };
      }
      if ("chars" in input) {
        const chars = Number(input.chars);
        const full = Math.floor(chars / 5) * 4;
        const rem = chars % 5;
        return { bytes: rem >= 2 ? full + (rem - 1) : full };
      }
      if ("coordsLen" in input) {
        const n = Number(input.coordsLen);
        return { quads: n % 8 === 0 ? Math.floor(n / 8) : 0 };
      }
      break;
    }
    case "pdf-doc-formatting": {
      if ("w0" in input && "tjAdj" in input) {
        const w0 = Number(input.w0), tj = Number(input.tjAdj), tfs = Number(input.tfs);
        const tc = Number(input.tc), tw = Number(input.tw), sp = Boolean(input.isSingleByteSpace);
        const tz = Number(input.tzPct);
        const unscaled = (w0 - tj) * tfs + (tc + (sp ? tw : 0)) * 1000;
        return { milliPt: Math.trunc((unscaled * tz) / 100) };
      }
      if ("x0" in input && "rotDeg" in input) {
        const w = Number(input.x1) - Number(input.x0);
        const h = Number(input.y1) - Number(input.y0);
        const r = ((Number(input.rotDeg) % 360) + 360) % 360;
        return r === 90 || r === 270 ? { width: h, height: w } : { width: w, height: h };
      }
      if ("cropTopY" in input && "pdfY" in input) {
        return { screenY: Number(input.cropTopY) - Number(input.pdfY) };
      }
      if ("trClip" in input) {
        const tr = Number(input.trClip);
        return { clips: tr >= 4 && tr <= 7 };
      }
      if ("trFill" in input) {
        const tr = Number(input.trFill);
        return { fills: tr === 0 || tr === 2 || tr === 4 || tr === 6 };
      }
      if ("isMultiByte" in input && "charCode" in input) {
        return { applies: !Boolean(input.isMultiByte) && Number(input.charCode) === 32 };
      }
      if ("tfs" in input && "tmScaleY" in input) {
        return { pts: Math.abs(Number(input.tfs) * Number(input.tmScaleY)) };
      }
      if ("tjAdj" in input && "spaceWidth" in input) {
        const gap = -Number(input.tjAdj);
        const sw = Number(input.spaceWidth);
        const regime =
          gap < 100
            ? "kerning"
            : gap * 2 < sw
              ? "tracking"
              : gap * 2 < sw * 3
                ? "wordSpace"
                : "tabularJump";
        return { regime };
      }
      if ("baseFontSuffix" in input) {
        const s = String(input.baseFontSuffix);
        const w =
          s === "-Blk" || s === "-BlkCn" || s === "-Black"
            ? 900
            : s === "-Bd" || s === "-BdIt" || s === "-Bold"
              ? 700
              : s === "-Dm" || s === "-SemiBd" || s === "-Demi"
                ? 600
                : 400;
        return { weight: w };
      }
      break;
    }
    case "pdf-shading-composition": {
      if ("ab" in input && "as" in input) {
        const ab = Number(input.ab), as_ = Number(input.as);
        return { alphaMilli: ab + as_ - Math.floor((ab * as_) / 1000) };
      }
      if ("op" in input && "cb" in input && "cs" in input) {
        const op = String(input.op), cb = Number(input.cb), cs = Number(input.cs);
        const milli =
          op === "Multiply" ? Math.floor((cb * cs) / 1000)
          : op === "Screen" ? cb + cs - Math.floor((cb * cs) / 1000)
          : Math.abs(cb - cs);
        return { milli };
      }
      if ("r" in input && "g" in input && "b" in input) {
        return { lumMilli: Math.floor((300 * Number(input.r) + 590 * Number(input.g) + 110 * Number(input.b)) / 1000) };
      }
      if ("outlineCount" in input) {
        return { collapsed: Number(input.outlineCount) < 0 };
      }
      if ("pageLayout" in input) {
        const pl = String(input.pageLayout);
        return { soloCover: pl === "TwoPageRight" || pl === "TwoColumnRight" };
      }
      break;
    }
    case "pdf-color-producers": {
      if ("c" in input && "m" in input && "y" in input && "k" in input) {
        const c = Number(input.c), m = Number(input.m), y = Number(input.y), k = Number(input.k);
        return {
          r: 1000 - Math.min(1000, c + k),
          g: 1000 - Math.min(1000, m + k),
          b: 1000 - Math.min(1000, y + k),
        };
      }
      if ("a" in input && "b" in input && "c" in input && "d" in input) {
        return { singular: Number(input.a) * Number(input.d) - Number(input.b) * Number(input.c) === 0 };
      }
      if ("w" in input && "h" in input) {
        const area = Number(input.w) * Number(input.h);
        return { winding: area > 0 ? 1 : area < 0 ? -1 : 0 };
      }
      if ("hival" in input) {
        return { valid: Number(input.hival) <= 255 };
      }
      if ("obj1" in input && "obj2" in input) {
        return { distinct: Number(input.obj1) !== Number(input.obj2) || Number(input.gen1) !== Number(input.gen2) };
      }
      if ("intent" in input) {
        return { valid: new Set(["AbsoluteColorimetric", "RelativeColorimetric", "Saturation", "Perceptual"]).has(String(input.intent)) };
      }
      if ("headingLevel" in input) {
        return { valid: Number(input.headingLevel) >= 1 };
      }
      break;
    }
    case "presentation-visuals-media": {
      if ("origEmu" in input && "startPer100k" in input && "endPer100k" in input) {
        const kept = 100000 - Number(input.startPer100k) - Number(input.endPer100k);
        return { emu: kept <= 0 ? 0 : Math.trunc((Number(input.origEmu) * kept) / 100000) };
      }
      if ("styleIdx" in input) {
        const idx = Number(input.styleIdx);
        const list = idx === 0 ? "none" : idx <= 999 ? "fmtScheme" : idx >= 1001 ? "bgFillStyleLst" : "invalid";
        return { list };
      }
      if ("isHorizontal" in input) {
        const exp = input.explicit;
        const emu = exp !== null && exp !== undefined ? Number(exp) : Boolean(input.isHorizontal) ? 91440 : 45720;
        return { emu };
      }
      if ("anchor" in input) {
        const map: Record<string, string> = { t: "top", ctr: "middle", b: "bottom", just: "justify" };
        return { odf: map[String(input.anchor)] ?? null };
      }
      if ("shapeName" in input) {
        return { explicitPair: String(input.shapeName).startsWith("!!") };
      }
      if ("marL" in input && "indent" in input) {
        return { firstLineEmu: Math.max(0, Number(input.marL) + Number(input.indent)) };
      }
      break;
    }
    case "presentation-masters-anim": {
      if ("sldBg" in input || "layoutBg" in input || "masterBg" in input) {
        return { bg: input.sldBg ?? input.layoutBg ?? input.masterBg ?? "white" };
      }
      if ("jump" in input) {
        const map: Record<string, string> = {
          nextslide: "next-page",
          previousslide: "previous-page",
          firstslide: "first-page",
          lastslide: "last-page",
          endshow: "stop",
        };
        return { odf: map[String(input.jump)] ?? null };
      }
      if ("actionUri" in input) {
        const u = String(input.actionUri);
        return { safe: !u.startsWith("ppaction://program") && !u.startsWith("ppaction://hlinkfile") };
      }
      if ("layoutShow" in input && "slideShow" in input) {
        return { visible: Boolean(input.layoutShow) && Boolean(input.slideShow) };
      }
      if ("normMilli" in input && "sldDimEmu" in input) {
        return { emu: Math.trunc((Number(input.normMilli) * Number(input.sldDimEmu)) / 1000) };
      }
      if ("sixtyThousandths" in input) {
        return { deg: Math.trunc(Number(input.sixtyThousandths) / 60000) };
      }
      break;
    }
    case "pdf-archival-and-forms": {
      if ("hasEncrypt" in input && "hasTransparency" in input && "filterName" in input) {
        const f = String(input.filterName);
        return {
          permitted:
            !Boolean(input.hasEncrypt) &&
            !Boolean(input.hasTransparency) &&
            f !== "LZWDecode" &&
            f !== "JBIG2Decode" &&
            f !== "JPXDecode",
        };
      }
      if ("hasTrimBox" in input && "hasArtBox" in input) {
        return { conflict: Boolean(input.hasTrimBox) && Boolean(input.hasArtBox) };
      }
      if ("baseFont" in input) {
        return { valid: /^[A-Z]{6}\+/.test(String(input.baseFont)) };
      }
      if ("q" in input) {
        const q = Number(input.q);
        return { align: q === 1 ? "center" : q === 2 ? "right" : "left" };
      }
      if ("rectWidthPts" in input && "maxLen" in input) {
        const ml = Number(input.maxLen);
        return { cellMilliPt: ml === 0 ? 0 : Math.floor((Number(input.rectWidthPts) * 1000) / ml) };
      }
      if ("tfSizeMilliPt" in input) {
        return { autoSize: Number(input.tfSizeMilliPt) === 0 };
      }
      if ("prevIsWhitespace" in input && "nextIsWhitespaceOrDelim" in input) {
        return { valid: Boolean(input.prevIsWhitespace) && Boolean(input.nextIsWhitespaceOrDelim) };
      }
      if ("tu" in input && "parentTu" in input && "contents" in input && "t" in input) {
        const pick = (v: unknown): string | null => (typeof v === "string" ? v : null);
        return { label: pick(input.tu) ?? pick(input.parentTu) ?? pick(input.contents) ?? pick(input.t) };
      }
      if ("pageTabs" in input) {
        return { valid: new Set(["R", "C", "S", "A", "W"]).has(String(input.pageTabs)) };
      }
      if ("isArtifact" in input && "glyphText" in input) {
        if (Boolean(input.isArtifact)) return { text: null };
        const at = typeof input.actualText === "string" ? input.actualText : null;
        return { text: at ?? String(input.glyphText) };
      }
      if ("tableScope" in input) {
        return { valid: new Set(["Row", "Column", "Both"]).has(String(input.tableScope)) };
      }
      if ("hasActualText" in input && "hasReversedChars" in input && "isVisualRtlRun" in input) {
        const mode = Boolean(input.hasActualText)
          ? "actualText"
          : Boolean(input.hasReversedChars) || Boolean(input.isVisualRtlRun)
            ? "reverseRtlPreserveLtrAndMirrorBrackets"
            : "preserveOrder";
        return { mode };
      }
      if ("rtlBracket" in input) {
        const map: Record<string, string> = { "(": ")", ")": "(", "[": "]", "]": "[", "{": "}", "}": "{" };
        const c = String(input.rtlBracket);
        return { mirrored: map[c] ?? c };
      }
      break;
    }
    case "pdf-viewer-edge-cases": {
      if ("columns" in input && "colors" in input && "bpc" in input) {
        return { rowBytes: Math.floor((Number(input.columns) * Number(input.colors) * Number(input.bpc) + 7) / 8) };
      }
      if ("colors" in input && "bpc" in input) {
        return { pixelBytes: Math.floor((Number(input.colors) * Number(input.bpc) + 7) / 8) };
      }
      if ("predictor" in input) {
        const p = Number(input.predictor);
        return { valid: p === 1 || p === 2 || (p >= 10 && p <= 15) };
      }
      if ("rMilli" in input && "gMilli" in input && "bMilli" in input) {
        return { yMilli: Math.floor((300 * Number(input.rMilli) + 590 * Number(input.gMilli) + 110 * Number(input.bMilli)) / 1000) };
      }
      if ("objNum" in input && "encryptObjNum" in input) {
        return {
          encrypt:
            Number(input.objNum) !== Number(input.encryptObjNum) &&
            !Boolean(input.isXrefStream) &&
            !Boolean(input.isUnencryptedMeta),
        };
      }
      if ("hasUf" in input && "hasF" in input) {
        const key = Boolean(input.hasUf)
          ? "UF"
          : Boolean(input.hasF)
            ? "F"
            : Boolean(input.hasUnix)
              ? "Unix"
              : Boolean(input.hasDos)
                ? "DOS"
                : Boolean(input.hasMac)
                  ? "Mac"
                  : "none";
        return { key };
      }
      if ("gen" in input) {
        return { valid: Number(input.gen) <= 65535 };
      }
      if ("lineWidthMilliPt" in input && "minDevicePixelMilliPt" in input) {
        const lw = Number(input.lineWidthMilliPt);
        return { widthMilliPt: lw === 0 ? Number(input.minDevicePixelMilliPt) : lw };
      }
      break;
    }
    case "pdf-image-and-functions": {
      if ("sample" in input && "minVal" in input && "maxVal" in input) {
        const s = Number(input.sample);
        return { masked: Number(input.minVal) <= s && s <= Number(input.maxVal) };
      }
      if ("preblendedMilli" in input && "matteMilli" in input && "alphaMilli" in input) {
        const c = Number(input.preblendedMilli);
        const m = Number(input.matteMilli);
        const a = Number(input.alphaMilli);
        return { channelMilli: a <= 0 ? m : m + Math.trunc(((c - m) * 1000) / a) };
      }
      if ("x" in input && "bounds" in input) {
        const x = Number(input.x);
        const bs = (input.bounds as number[]).map(Number);
        let idx = bs.length;
        for (let i = 0; i < bs.length; i++) {
          if (x < bs[i]) {
            idx = i;
            break;
          }
        }
        return { index: idx };
      }
      if ("bps" in input) {
        return { valid: new Set([1, 2, 4, 8, 12, 16, 24, 32]).has(Number(input.bps)) };
      }
      if ("isPatternPaint" in input) {
        return { usesBackground: Boolean(input.isPatternPaint) };
      }
      if ("userSet" in input && "baseVisible" in input && "isPrint" in input) {
        if (Boolean(input.userSet)) return { visible: Boolean(input.baseVisible) };
        if (!Boolean(input.baseVisible)) return { visible: false };
        const u = Boolean(input.isPrint) ? input.printState : input.viewState;
        return { visible: typeof u === "boolean" ? u : true };
      }
      if ("smaskInData" in input) {
        const m = Number(input.smaskInData);
        return { mode: m === 1 ? "unpremultiplied" : m === 2 ? "premultiplied" : "ignore" };
      }
      break;
    }
    case "vml-metafiles": {
      // Euclidean division (matches Lean `Int` `/`): floor for positive divisors.
      const ediv = (n: number, d: number): number => {
        const q = Math.trunc(n / d);
        const r = n - q * d;
        return r < 0 ? (d > 0 ? q - 1 : q + 1) : q;
      };
      if ("x" in input) {
        const size = Number(input.coordSize);
        const projected =
          size === 0
            ? 0
            : ediv((Number(input.x) - Number(input.coordOrigin)) * Number(input.boxExtent), size);
        return { projected };
      }
      if ("vmlFixed65536" in input) {
        return { perMille: ediv(Number(input.vmlFixed65536) * 1000, 65536) };
      }
      if ("vmlFlip" in input) {
        const flips: Record<string, [boolean, boolean]> = {
          x: [true, false],
          y: [false, true],
          xy: [true, true],
          yx: [true, true],
        };
        const [flipX, flipY] = flips[String(input.vmlFlip)] ?? [false, false];
        return { flipX, flipY };
      }
      if ("emfSignature" in input) {
        return { valid: Number(input.emfSignature) === 0x464d4520 };
      }
      if ("emfFrameLo" in input) {
        const span = (Number(input.emfFrameHi) - Number(input.emfFrameLo)) * 1440;
        return { twips: ediv(span, 2540) };
      }
      if ("emfIhObject" in input) {
        return { isStock: Number(input.emfIhObject) >= 0x80000000 };
      }
      if ("emfPlusCommentId" in input) {
        return { valid: Number(input.emfPlusCommentId) === 0x2b464d45 };
      }
      if ("emfPlusDualFlags" in input) {
        return { isDual: (Number(input.emfPlusDualFlags) & 1) !== 0 };
      }
      if ("emfPlusContFlags" in input) {
        return { isContinuation: (Number(input.emfPlusContFlags) & 0x8000) !== 0 };
      }
      break;
    }
    case "dml-guides-effects": {
      // Euclidean division (matches Lean `Int` `/`): floor for positive divisors.
      const ediv = (n: number, d: number): number => {
        const q = Math.trunc(n / d);
        const r = n - q * d;
        return r < 0 ? (d > 0 ? q - 1 : q + 1) : q;
      };
      if ("guideOp" in input) {
        const op = String(input.guideOp);
        const x = Number(input.x);
        const y = Number(input.y);
        const z = Number(input.z);
        let value: number;
        switch (op) {
          case "*/": value = z === 0 ? 0 : ediv(x * y, z); break;
          case "+-": value = x + y - z; break;
          case "+/": value = z === 0 ? 0 : ediv(x + y, z); break;
          case "?:": value = x > 0 ? y : z; break;
          case "abs": value = Math.abs(x); break;
          case "max": value = Math.max(x, y); break;
          case "min": value = Math.min(x, y); break;
          case "pin": value = y < x ? x : y > z ? z : y; break;
          case "val": value = x; break;
          default: value = 0;
        }
        return { value };
      }
      if ("builtInName" in input) {
        const w = Number(input.w);
        const h = Number(input.h);
        const table: Record<string, number> = {
          l: 0, t: 0, r: w, w: w, b: h, h: h,
          hc: ediv(w, 2), wd2: ediv(w, 2), vc: ediv(h, 2), hd2: ediv(h, 2),
          ss: Math.min(w, h), ls: Math.max(w, h),
          cd2: 10800000, cd4: 5400000, cd8: 2700000, "3cd4": 16200000,
        };
        const name = String(input.builtInName);
        return { value: Object.prototype.hasOwnProperty.call(table, name) ? table[name] : null };
      }
      if ("alphaModFix" in input) {
        const amt = Number(input.alphaModFix);
        return { clamped: amt < 0 ? 0 : amt > 100000 ? 100000 : amt };
      }
      if ("hasDspDrawing" in input) {
        const source = input.hasDspDrawing ? "dspDrawing" : input.hasDataModel ? "dataModelOutline" : "none";
        return { source };
      }
      if ("smartArtPtType" in input) {
        return { semantic: ["doc", "node", "asst"].includes(String(input.smartArtPtType)) };
      }
      break;
    }
    case "odf-pdf-deep": {
      // Mirrors formal/lean DmlGuidesEffects (ODF geometry `if`, viewBox default, index source)
      // and PdfPatternsOcgSig (AFSimple_Calculate, PAdES ByteRange, FieldMDP lock, XFA mode).
      switch (String(input.fn)) {
        case "odfGeomIf":
          return { value: Number(input.cond) > 0 ? Number(input.a) : Number(input.b) };
        case "odfViewBox": {
          const s = input.explicitSpan;
          return { span: typeof s === "number" && s > 0 ? s : 21600 };
        }
        case "odfIndexSource":
          return { source: input.hasIndexBody === true ? "index-body" : "empty" };
        case "afSimpleCalc": {
          const vals = (input.vals as number[]).map(Number);
          const n = vals.length;
          const sum = vals.reduce((a, b) => a + b, 0);
          let value = 0;
          if (n > 0) {
            switch (String(input.op)) {
              case "SUM": value = sum; break;
              case "PRD": value = vals.reduce((a, b) => a * b, 1); break;
              case "MIN": value = Math.min(...vals); break;
              case "MAX": value = Math.max(...vals); break;
              case "AVG": value = Math.floor(sum / n); break; // Euclidean == floor for n > 0
              default: value = 0;
            }
          }
          return { value };
        }
        case "fullRevisionByteRange": {
          const off0 = Number(input.off0), len0 = Number(input.len0);
          const off1 = Number(input.off1), len1 = Number(input.len1);
          const revEnd = Number(input.revEnd);
          return { valid: off0 === 0 && len0 > 0 && off0 + len0 < off1 && off1 + len1 === revEnd };
        }
        case "fieldMdpLocks": {
          const fields = input.fields as string[];
          const target = String(input.target);
          const action = String(input.action);
          const locked =
            action === "All" ? true
            : action === "Include" ? fields.includes(target)
            : action === "Exclude" ? !fields.includes(target)
            : false;
          return { locked };
        }
        case "xfaMode": {
          const hasXfa = input.hasXfa === true;
          const hasAcro = input.hasAcroPages === true;
          return { mode: !hasXfa ? "acroform" : hasAcro ? "static-xfa" : "dynamic-xfa" };
        }
        default:
          break;
      }
      break;
    }
    case "animations-timing": {
      // Mirrors formal/lean Presentations (animation timing): total duration with
      // autoRev doubling, static final/initial frame visibility, click-triggered nodes.
      if ("durMs" in input) {
        const cycle = input.autoRev === true ? Number(input.durMs) * 2 : Number(input.durMs);
        return { totalMs: cycle * Number(input.repeatCount) };
      }
      if ("hasExit" in input) {
        if (input.hasExit === true) return { finalVisible: false };
        if (input.hasEntrance === true) return { finalVisible: true };
        return { finalVisible: input.initiallyVisible === true };
      }
      if ("hasEntrance" in input) {
        return { initialVisible: input.hasEntrance === true ? false : input.initiallyVisible === true };
      }
      if ("nodeType" in input) {
        const t = String(input.nodeType);
        return { clickTriggered: t === "clickEffect" || t === "on-click" };
      }
      break;
    }
    case "wml-modern": {
      // Mirrors formal/lean WmlModern: tracked-format view, comment done flag,
      // w14:paraId range check, and storeItemID GUID normalisation.
      if ("parentVal" in input) {
        const value = input.showOriginal === true ? String(input.changeVal) : String(input.parentVal);
        return { value };
      }
      if ("doneAttr" in input) {
        return { resolved: input.doneAttr === "1" };
      }
      if ("hex8" in input) {
        const hex = String(input.hex8);
        if (!/^[0-9A-Fa-f]{8}$/.test(hex)) return { valid: false };
        const v = parseInt(hex, 16);
        return { valid: v >= 1 && v <= 0x7fffffff };
      }
      if ("guidA" in input) {
        const norm = (s: string): string => {
          let t = s.startsWith("{") ? s.slice(1) : s;
          if (t.endsWith("}")) t = t.slice(0, -1);
          return t.replace(/[a-f]/g, (c) => c.toUpperCase());
        };
        return { match: norm(String(input.guidA)) === norm(String(input.guidB)) };
      }
      break;
    }
    case "iwork-iwa": {
      // Mirrors formal/lean IworkIwa: .iwa chunk header, varint prefix, Snappy tag kind,
      // container era priority, TST tile coordinates and TSWP offset bounds.
      switch (String(input.op)) {
        case "decode_iwa_chunk_header": {
          const b0 = Number(input.b0);
          const b1 = Number(input.b1);
          const b2 = Number(input.b2);
          const b3 = Number(input.b3);
          const ok = b0 === 0 && b1 < 256 && b2 < 256 && b3 < 256;
          return { length: ok ? b1 + b2 * 256 + b3 * 65536 : null };
        }
        case "decode_varint_prefix":
          return iworkVarintPrefix((input.bytes as unknown[]).map(Number));
        case "snappy_tag_kind": {
          const m = Number(input.tagByte) % 4;
          const kind = m === 0 ? "literal" : m === 1 ? "copy1" : m === 2 ? "copy2" : "copy4";
          return { kind };
        }
        case "classify_iwork_era": {
          let era = "unknown";
          if (input.hasEncryptedMarker === true) era = "encrypted";
          else if (input.hasIndexIwa === true) era = "iwa-flat";
          else if (input.hasNestedIndexZip === true) era = "iwa-nested-zip";
          else if (input.hasIndexXml === true) era = "legacy-09-xml";
          return { era };
        }
        case "tst_tile_coords": {
          const r = Number(input.rowIdx);
          return { tile: Math.floor(r / 256), rowInTile: r % 256 };
        }
        case "is_valid_tswp_offset":
          return { valid: Number(input.charIndex) <= Number(input.utf16Len) };
        default:
          break;
      }
      break;
    }
  }
  throw new Error(`unhandled ${suite} input ${JSON.stringify(input)}`);
}

export const referenceOracle: ViewerOracle = {
  evaluate: referenceEvaluate,
};

const here = dirname(fileURLToPath(import.meta.url));
export const conformanceDir = join(here, "../../../conformance");

export function runSuite(file: string): number {
  const data = JSON.parse(readFileSync(join(conformanceDir, file), "utf8")) as Suite;
  let fails = 0;
  for (const c of data.cases) {
    const got = referenceOracle.evaluate(data.suite, c.input);
    if (!deepEqual(got, c.expected)) {
      console.error(`FAIL ${c.id}: expected ${JSON.stringify(c.expected)} got ${JSON.stringify(got)}`);
      fails++;
    }
  }
  return fails;
}

export function runAllSuites(): number {
  const onDisk = readdirSync(conformanceDir)
    .filter((f) => f.endsWith(".json"))
    .sort();
  const listed = [...SUITE_FILES].sort();
  if (!deepEqual(onDisk, listed)) {
    throw new Error(
      `SUITE_FILES mismatch with conformance/: disk=${JSON.stringify(onDisk)} listed=${JSON.stringify(listed)}`
    );
  }
  return SUITE_FILES.reduce((n, f) => n + runSuite(f), 0);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const total = runAllSuites();
  if (total > 0) {
    console.error(`${total} conformance failures`);
    process.exit(1);
  }
  console.log("harness: all reference conformance cases passed");
}