#!/usr/bin/env node
// Clean-room iWork wire-format inspector.
//
// Walks public Apple iWork packages (.pages / .numbers / .key) using only Node
// built-ins and tools/src/lib/zip.ts. Framing, Snappy, and protobuf helpers are
// first-principles implementations so tools.test.ts can cover them without
// spec-cache/iwork-samples/.

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { crc32, inflateRawSync } from "node:zlib";
import { readZip } from "./lib/zip.js";

export type IworkPackageKind =
  | "iwork-13-iwa"
  | "iwork-13-nested-index-zip"
  | "iwork-09-xml"
  | "encrypted"
  | "unknown";

export interface IwaMessageType {
  type: number;
  length: number;
  fieldTags: number[];
}

export interface IwaArchive {
  identifier: number;
  messageTypes: IwaMessageType[];
}

const IWORK_EXTS = new Set([".pages", ".numbers", ".key"]);
const PREVIEW_NAME =
  /^(preview(?:-(?:web|micro|full))?|thumbnail)\.(jpg|jpeg|png|pdf|tif|tiff)$/i;

export function decodeIwaChunkHeader(
  buf: Uint8Array,
  offset: number
): { type: number; length: number } | null {
  if (offset < 0 || offset + 4 > buf.length) return null;
  const type = buf[offset]!;
  const length = buf[offset + 1]! | (buf[offset + 2]! << 8) | (buf[offset + 3]! << 16);
  return { type, length };
}

export function decodeVarint(buf: Uint8Array, offset: number): { value: number; nextOffset: number } | null {
  if (offset < 0 || offset >= buf.length) return null;
  let value = 0;
  let shift = 0;
  let pos = offset;
  for (let i = 0; i < 10; i++) {
    if (pos >= buf.length) return null;
    const byte = buf[pos++]!;
    value += (byte & 0x7f) * 2 ** shift;
    if ((byte & 0x80) === 0) return { value, nextOffset: pos };
    shift += 7;
  }
  return null;
}

export function decompressRawSnappy(src: Uint8Array): Uint8Array {
  const header = decodeVarint(src, 0);
  if (!header) throw new Error("snappy: missing uncompressed length");
  const expected = header.value;
  if (!Number.isFinite(expected) || expected < 0 || expected > 0x7fffffff) {
    throw new Error(`snappy: unreasonable uncompressed length ${expected}`);
  }
  const out = new Uint8Array(expected);
  let srcPos = header.nextOffset;
  let outPos = 0;

  const copyFrom = (offset: number, length: number): void => {
    if (offset <= 0 || offset > outPos) {
      throw new Error(`snappy: invalid copy offset ${offset} at output ${outPos}`);
    }
    if (outPos + length > expected) {
      throw new Error("snappy: copy would exceed uncompressed length");
    }
    for (let n = 0; n < length; n++) {
      out[outPos] = out[outPos - offset]!;
      outPos++;
    }
  };

  while (srcPos < src.length) {
    if (outPos === expected) {
      throw new Error("snappy: extra compressed input after output filled");
    }
    const tag = src[srcPos++]!;
    const kind = tag & 3;
    if (kind === 0) {
      const lenCode = tag >>> 2;
      let length: number;
      if (lenCode < 60) {
        length = lenCode + 1;
      } else {
        const nbytes = lenCode - 59;
        if (srcPos + nbytes > src.length) throw new Error("snappy: truncated literal length");
        length = 1;
        let mul = 1;
        for (let i = 0; i < nbytes; i++) {
          length += src[srcPos++]! * mul;
          mul *= 256;
        }
      }
      if (srcPos + length > src.length) throw new Error("snappy: truncated literal");
      if (outPos + length > expected) throw new Error("snappy: literal would exceed uncompressed length");
      out.set(src.subarray(srcPos, srcPos + length), outPos);
      srcPos += length;
      outPos += length;
    } else if (kind === 1) {
      if (srcPos >= src.length) throw new Error("snappy: truncated copy-1 offset");
      const length = ((tag >>> 2) & 7) + 4;
      const offset = ((tag >>> 5) << 8) | src[srcPos++]!;
      copyFrom(offset, length);
    } else if (kind === 2) {
      if (srcPos + 2 > src.length) throw new Error("snappy: truncated copy-2 offset");
      const length = (tag >>> 2) + 1;
      const offset = src[srcPos]! | (src[srcPos + 1]! << 8);
      srcPos += 2;
      copyFrom(offset, length);
    } else {
      if (srcPos + 4 > src.length) throw new Error("snappy: truncated copy-4 offset");
      const length = (tag >>> 2) + 1;
      const offset =
        src[srcPos]! +
        src[srcPos + 1]! * 256 +
        src[srcPos + 2]! * 65536 +
        src[srcPos + 3]! * 16777216;
      srcPos += 4;
      copyFrom(offset, length);
    }
  }
  if (outPos !== expected) {
    throw new Error(`snappy: output length ${outPos} != declared ${expected}`);
  }
  return out;
}

function concatBytes(parts: Uint8Array[]): Uint8Array {
  let total = 0;
  for (const part of parts) total += part.length;
  const out = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

export function decodeIwaStream(data: Uint8Array): Uint8Array {
  const parts: Uint8Array[] = [];
  let offset = 0;
  while (offset + 4 <= data.length) {
    const header = decodeIwaChunkHeader(data, offset);
    if (!header) break;
    const start = offset + 4;
    const end = start + header.length;
    if (header.length < 0 || end > data.length) break;
    offset = end;
    if (header.type !== 0) continue;
    parts.push(decompressRawSnappy(data.subarray(start, end)));
  }
  return concatBytes(parts);
}

function skipProtobufValue(buf: Uint8Array, offset: number, wireType: number): number | null {
  if (wireType === 0) {
    const decoded = decodeVarint(buf, offset);
    return decoded ? decoded.nextOffset : null;
  }
  if (wireType === 1) return offset + 8 <= buf.length ? offset + 8 : null;
  if (wireType === 5) return offset + 4 <= buf.length ? offset + 4 : null;
  if (wireType === 2) {
    const decoded = decodeVarint(buf, offset);
    if (!decoded) return null;
    const end = decoded.nextOffset + decoded.value;
    return end <= buf.length ? end : null;
  }
  return null;
}

function parseProtobufFields(
  buf: Uint8Array
): Array<{ field: number; wireType: number; offset: number; end: number; varint?: number }> {
  const fields: Array<{ field: number; wireType: number; offset: number; end: number; varint?: number }> = [];
  let pos = 0;
  while (pos < buf.length) {
    const tag = decodeVarint(buf, pos);
    if (!tag) break;
    const field = Math.floor(tag.value / 8);
    const wireType = tag.value % 8;
    if (field === 0) break;
    const start = tag.nextOffset;
    if (wireType === 0) {
      const decoded = decodeVarint(buf, start);
      if (!decoded) break;
      fields.push({ field, wireType, offset: start, end: decoded.nextOffset, varint: decoded.value });
      pos = decoded.nextOffset;
      continue;
    }
    const next = skipProtobufValue(buf, start, wireType);
    if (next === null) break;
    fields.push({ field, wireType, offset: start, end: next });
    pos = next;
  }
  return fields;
}

function scanFieldTags(payload: Uint8Array): number[] {
  const seen = new Set<number>();
  const tags: number[] = [];
  for (const field of parseProtobufFields(payload)) {
    if (!seen.has(field.field)) {
      seen.add(field.field);
      tags.push(field.field);
    }
  }
  return tags;
}

function parseMessageInfo(buf: Uint8Array): { type: number; length: number } {
  let type = 0;
  let length = 0;
  for (const field of parseProtobufFields(buf)) {
    if (field.field === 1 && field.wireType === 0 && field.varint !== undefined) type = field.varint;
    if (field.field === 3 && field.wireType === 0 && field.varint !== undefined) length = field.varint;
  }
  return { type, length };
}

export function parseIwaArchives(uncompressed: Uint8Array): IwaArchive[] {
  const archives: IwaArchive[] = [];
  let offset = 0;
  while (offset < uncompressed.length) {
    const lenDec = decodeVarint(uncompressed, offset);
    if (!lenDec || lenDec.value < 0) break;
    const infoStart = lenDec.nextOffset;
    const infoEnd = infoStart + lenDec.value;
    if (infoEnd > uncompressed.length) break;
    const infoFields = parseProtobufFields(uncompressed.subarray(infoStart, infoEnd));
    let identifier = 0;
    const messageInfos: Array<{ type: number; length: number }> = [];
    for (const field of infoFields) {
      if (field.field === 1 && field.wireType === 0 && field.varint !== undefined) {
        identifier = field.varint;
      } else if (field.field === 2 && field.wireType === 2) {
        const blob = uncompressed.subarray(infoStart + field.offset, infoStart + field.end);
        const innerLen = decodeVarint(blob, 0);
        if (!innerLen) continue;
        messageInfos.push(parseMessageInfo(blob.subarray(innerLen.nextOffset)));
      }
    }
    offset = infoEnd;
    const messageTypes: IwaMessageType[] = [];
    let truncated = false;
    for (const info of messageInfos) {
      const payloadEnd = offset + info.length;
      if (info.length < 0 || payloadEnd > uncompressed.length) {
        truncated = true;
        break;
      }
      const payload = uncompressed.subarray(offset, payloadEnd);
      messageTypes.push({
        type: info.type,
        length: info.length,
        fieldTags: scanFieldTags(payload),
      });
      offset = payloadEnd;
    }
    archives.push({ identifier, messageTypes });
    if (truncated) break;
  }
  return archives;
}

function unixPath(name: string): string {
  return name.replace(/\\/g, "/");
}

export function classifyIworkPackage(entryNames: string[]): IworkPackageKind {
  const names = entryNames.map(unixPath);
  const hasDocumentIwa = names.some((n) => /(^|\/)Index\/Document\.iwa$/i.test(n));
  const hasIndexIwa = names.some((n) => /(^|\/)Index\/.+\.iwa$/i.test(n));
  const hasIndexZip = names.some((n) => /(^|\/)Index\.zip$/i.test(n));
  const hasXmlIndex = names.some((n) => /(^|\/)index\.(xml|apxl)$/i.test(n));
  const hasEncryptMarker = names.some(
    (n) => /IwEncrypt|SFUtility/i.test(n) || /(^|\/)\.iwph$/i.test(n) || /(^|\/)\.iwpv2$/i.test(n)
  );

  if (hasIndexIwa) return "iwork-13-iwa";
  if (!hasDocumentIwa && hasEncryptMarker) return "encrypted";
  if (hasIndexZip) return "iwork-13-nested-index-zip";
  if (hasXmlIndex) return "iwork-09-xml";
  return "unknown";
}

interface ZipView {
  names: string[];
  files: Map<string, Uint8Array>;
  error?: string;
  skippedEntries: string[];
}

function findEocd(buf: Buffer): number {
  const minStart = Math.max(0, buf.length - 65557);
  for (let i = buf.length - 22; i >= minStart; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      const commentLen = buf.readUInt16LE(i + 20);
      if (i + 22 + commentLen === buf.length) return i;
    }
  }
  return -1;
}

function readZipLenient(zipPathOrBytes: string | Uint8Array): ZipView {
  const buf = typeof zipPathOrBytes === "string" ? readFileSync(zipPathOrBytes) : Buffer.from(zipPathOrBytes);
  const eocdOff = findEocd(buf);
  if (eocdOff < 0) {
    throw new Error("Invalid ZIP (missing EOCD)");
  }
  const totalEntries = buf.readUInt16LE(eocdOff + 10);
  const cdOffset = buf.readUInt32LE(eocdOff + 16);
  const names: string[] = [];
  const files = new Map<string, Uint8Array>();
  const skippedEntries: string[] = [];
  let pos = cdOffset;
  for (let idx = 0; idx < totalEntries; idx++) {
    if (buf.readUInt32LE(pos) !== 0x02014b50) break;
    const method = buf.readUInt16LE(pos + 10);
    const expectedCrc = buf.readUInt32LE(pos + 16);
    const compSize = buf.readUInt32LE(pos + 20);
    const nameLen = buf.readUInt16LE(pos + 28);
    const extraLen = buf.readUInt16LE(pos + 30);
    const commentLen = buf.readUInt16LE(pos + 32);
    const localOff = buf.readUInt32LE(pos + 42);
    const name = Buffer.from(buf.subarray(pos + 46, pos + 46 + nameLen)).toString("utf8");
    names.push(name);
    pos += 46 + nameLen + extraLen + commentLen;
    try {
      if (buf.readUInt32LE(localOff) !== 0x04034b50) {
        skippedEntries.push(name);
        continue;
      }
      const lfhNameLen = buf.readUInt16LE(localOff + 26);
      const lfhExtraLen = buf.readUInt16LE(localOff + 28);
      const dataStart = localOff + 30 + lfhNameLen + lfhExtraLen;
      const compSlice = buf.subarray(dataStart, dataStart + compSize);
      let raw: Buffer;
      if (method === 0) raw = Buffer.from(compSlice);
      else if (method === 8) raw = inflateRawSync(compSlice);
      else {
        skippedEntries.push(`${name} (method ${method})`);
        continue;
      }
      if ((crc32(raw) >>> 0) !== expectedCrc) {
        skippedEntries.push(`${name} (crc)`);
        continue;
      }
      files.set(name, raw);
    } catch {
      skippedEntries.push(name);
    }
  }
  return { names, files, skippedEntries };
}

function openZip(src: string | Uint8Array): ZipView {
  try {
    const files = readZip(src);
    return { names: [...files.keys()], files, skippedEntries: [] };
  } catch (err) {
    try {
      const view = readZipLenient(src);
      view.error = err instanceof Error ? err.message : String(err);
      return view;
    } catch (err2) {
      return {
        names: [],
        files: new Map(),
        skippedEntries: [],
        error: err2 instanceof Error ? err2.message : String(err2),
      };
    }
  }
}

function isPreviewEntry(name: string): boolean {
  const path = unixPath(name);
  const base = path.split("/").pop() ?? path;
  if (PREVIEW_NAME.test(base)) return true;
  return /\/quicklook\//i.test(path) && /\.(jpg|jpeg|png|pdf|tif|tiff)$/i.test(path);
}

function iwaBasename(name: string): string {
  const path = unixPath(name);
  return path.split("/").pop() ?? path;
}

function inspectIwaBytes(data: Uint8Array): {
  chunks: number;
  compressedBytes: number;
  uncompressed: Uint8Array;
  error?: string;
} {
  let chunks = 0;
  let compressedBytes = 0;
  let offset = 0;
  const parts: Uint8Array[] = [];
  try {
    while (offset + 4 <= data.length) {
      const header = decodeIwaChunkHeader(data, offset);
      if (!header) break;
      const start = offset + 4;
      const end = start + header.length;
      if (header.length < 0 || end > data.length) {
        if (chunks === 0) {
          return { chunks: 0, compressedBytes: 0, uncompressed: new Uint8Array(), error: "invalid IWA chunk header" };
        }
        break;
      }
      offset = end;
      if (header.type !== 0) {
        return {
          chunks,
          compressedBytes,
          uncompressed: concatBytes(parts),
          error: `non-snappy IWA chunk type ${header.type}`,
        };
      }
      parts.push(decompressRawSnappy(data.subarray(start, end)));
      chunks += 1;
      compressedBytes += header.length;
    }
    return { chunks, compressedBytes, uncompressed: concatBytes(parts) };
  } catch (err) {
    return {
      chunks,
      compressedBytes,
      uncompressed: concatBytes(parts),
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

interface FileReport {
  path: string;
  ext: string;
  kind: IworkPackageKind;
  nestedIndexZip: boolean;
  flatIndexIwa: boolean;
  iwaFiles: number;
  iwaFailed: number;
  snappyChunks: number;
  compressedBytes: number;
  uncompressedBytes: number;
  preview: string[];
  iwaNames: string[];
  typeCounts: Map<number, number>;
  notes: string[];
}

function collectIwaEntries(view: ZipView): Array<{ name: string; data: Uint8Array }> {
  const out: Array<{ name: string; data: Uint8Array }> = [];
  const seen = new Set<string>();
  const add = (name: string, data: Uint8Array): void => {
    const key = unixPath(name);
    if (seen.has(key) || !key.toLowerCase().endsWith(".iwa")) return;
    seen.add(key);
    out.push({ name: key, data });
  };
  for (const [name, data] of view.files) {
    if (unixPath(name).toLowerCase().endsWith(".iwa")) add(name, data);
  }
  for (const [name, data] of view.files) {
    if (!/(^|\/)Index\.zip$/i.test(unixPath(name))) continue;
    const inner = openZip(data);
    if (inner.error && inner.files.size === 0) continue;
    for (const [innerName, innerData] of inner.files) add(innerName, innerData);
  }
  return out;
}

function inspectPackage(filePath: string): FileReport {
  const ext = extname(filePath).toLowerCase();
  const report: FileReport = {
    path: filePath,
    ext,
    kind: "unknown",
    nestedIndexZip: false,
    flatIndexIwa: false,
    iwaFiles: 0,
    iwaFailed: 0,
    snappyChunks: 0,
    compressedBytes: 0,
    uncompressedBytes: 0,
    preview: [],
    iwaNames: [],
    typeCounts: new Map(),
    notes: [],
  };

  const view = openZip(filePath);
  if (view.names.length === 0 && view.files.size === 0) {
    report.notes.push(view.error ?? "unreadable zip");
    return report;
  }
  if (view.error && view.skippedEntries.length > 0) {
    report.notes.push(`partial zip read (${view.skippedEntries.length} entries skipped)`);
  }

  report.kind = classifyIworkPackage(view.names);
  report.nestedIndexZip = view.names.some((n) => /(^|\/)Index\.zip$/i.test(unixPath(n)));
  report.flatIndexIwa = view.names.some((n) => /(^|\/)Index\/.+\.iwa$/i.test(unixPath(n)));
  report.preview = view.names.filter(isPreviewEntry).map(iwaBasename);

  for (const [name, data] of view.files) {
    if (!/(^|\/)Index\.zip$/i.test(unixPath(name))) continue;
    const inner = openZip(data);
    if (inner.error && inner.files.size === 0) {
      report.notes.push(`encrypted or malformed Index.zip (${name})`);
      if (report.kind === "iwork-13-nested-index-zip" && !report.flatIndexIwa) {
        report.kind = "encrypted";
      }
      continue;
    }
    for (const innerName of inner.names) {
      if (isPreviewEntry(innerName)) report.preview.push(iwaBasename(innerName));
    }
  }

  const iwaEntries = collectIwaEntries(view);
  report.iwaFiles = iwaEntries.length;
  for (const entry of iwaEntries) {
    report.iwaNames.push(iwaBasename(entry.name));
    const decoded = inspectIwaBytes(entry.data);
    if (decoded.error || decoded.chunks === 0) {
      report.iwaFailed += 1;
      report.notes.push(`${entry.name}: ${decoded.error ?? "no snappy chunks"}`);
      continue;
    }
    report.snappyChunks += decoded.chunks;
    report.compressedBytes += decoded.compressedBytes;
    report.uncompressedBytes += decoded.uncompressed.length;
    for (const archive of parseIwaArchives(decoded.uncompressed)) {
      for (const msg of archive.messageTypes) {
        report.typeCounts.set(msg.type, (report.typeCounts.get(msg.type) ?? 0) + 1);
      }
    }
  }
  return report;
}

function collectIworkFiles(root: string): string[] {
  const st = statSync(root);
  if (st.isFile()) return [root];
  const out: string[] = [];
  const walk = (dir: string): void => {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      let child: ReturnType<typeof statSync>;
      try {
        child = statSync(full);
      } catch {
        continue;
      }
      if (child.isDirectory()) walk(full);
      else if (child.isFile() && IWORK_EXTS.has(extname(name).toLowerCase())) out.push(full);
    }
  };
  walk(root);
  out.sort();
  return out;
}

function bump(map: Map<string, number>, key: string, n = 1): void {
  map.set(key, (map.get(key) ?? 0) + n);
}

function topEntries(map: Map<string, number> | Map<number, number>, n: number): Array<[string, number]> {
  return [...map.entries()]
    .map(([k, v]) => [String(k), v] as [string, number])
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))
    .slice(0, n);
}

function pad(value: string | number, width: number, right = false): string {
  const s = String(value);
  if (s.length >= width) return s;
  const space = " ".repeat(width - s.length);
  return right ? s + space : space + s;
}

function formatSummary(root: string, reports: FileReport[]): string {
  const byExt = new Map<string, number>();
  const byKind = new Map<string, number>();
  const iwaNames = new Map<string, number>();
  const previewNames = new Map<string, number>();
  const typesByExt = new Map<string, Map<number, number>>();
  let nested = 0;
  let flat = 0;
  let iwaOk = 0;
  let iwaFailed = 0;
  let snappyChunks = 0;
  let compressedBytes = 0;
  let uncompressedBytes = 0;
  const notes: string[] = [];

  for (const r of reports) {
    bump(byExt, r.ext || "(none)");
    bump(byKind, r.kind);
    if (r.nestedIndexZip) nested += 1;
    if (r.flatIndexIwa) flat += 1;
    iwaOk += r.iwaFiles - r.iwaFailed;
    iwaFailed += r.iwaFailed;
    snappyChunks += r.snappyChunks;
    compressedBytes += r.compressedBytes;
    uncompressedBytes += r.uncompressedBytes;
    for (const name of r.iwaNames) bump(iwaNames, name);
    for (const name of r.preview) bump(previewNames, name);
    if (!typesByExt.has(r.ext)) typesByExt.set(r.ext, new Map());
    const typeMap = typesByExt.get(r.ext)!;
    for (const [type, count] of r.typeCounts) typeMap.set(type, (typeMap.get(type) ?? 0) + count);
    if (r.notes.length > 0) {
      const shown = r.notes.slice(0, 2).join("; ");
      const extra = r.notes.length > 2 ? ` (+${r.notes.length - 2} more)` : "";
      notes.push(`${r.path}: ${shown}${extra}`);
    }
  }

  const kindOrder: IworkPackageKind[] = [
    "iwork-13-iwa",
    "iwork-13-nested-index-zip",
    "iwork-09-xml",
    "encrypted",
    "unknown",
  ];
  const lines: string[] = [];
  lines.push("iWork wire-format inspector (clean-room)");
  lines.push(`Scanned: ${root}`);
  lines.push(`Files:   ${reports.length}`);
  lines.push("");
  lines.push("By extension");
  lines.push("  " + pad("ext", 12, true) + pad("count", 8));
  for (const [ext, count] of topEntries(byExt, 20)) {
    lines.push("  " + pad(ext, 12, true) + pad(count, 8));
  }
  lines.push("");
  lines.push("Era classification");
  lines.push("  " + pad("kind", 28, true) + pad("count", 8));
  for (const kind of kindOrder) {
    lines.push("  " + pad(kind, 28, true) + pad(byKind.get(kind) ?? 0, 8));
  }
  lines.push("");
  lines.push("Package layout");
  lines.push(`  flat Index/*.iwa:     ${flat}`);
  lines.push(`  nested Index.zip:     ${nested}`);
  lines.push("");
  lines.push("Snappy / IWA");
  lines.push(`  IWA files decoded:    ${iwaOk}`);
  lines.push(`  IWA files failed:     ${iwaFailed}`);
  lines.push(`  Snappy chunks:        ${snappyChunks}`);
  lines.push(`  Compressed bytes:     ${compressedBytes}`);
  lines.push(`  Uncompressed bytes:   ${uncompressedBytes}`);
  if (snappyChunks > 0) {
    lines.push(`  Mean chunk compressed: ${Math.round(compressedBytes / snappyChunks)}`);
  }
  lines.push("");
  lines.push("Most frequent .iwa filenames");
  lines.push("  " + pad("filename", 36, true) + pad("count", 8));
  for (const [name, count] of topEntries(iwaNames, 15)) {
    lines.push("  " + pad(name, 36, true) + pad(count, 8));
  }
  if (iwaNames.size === 0) lines.push("  (none)");
  lines.push("");
  lines.push("Top MessageInfo.type IDs by extension");
  for (const ext of [".pages", ".numbers", ".key"]) {
    lines.push(`  ${ext}`);
    const types = typesByExt.get(ext) ?? new Map();
    const top = topEntries(types, 12);
    if (top.length === 0) {
      lines.push("    (none)");
      continue;
    }
    for (const [type, count] of top) {
      lines.push("    " + pad(type, 8) + pad(count, 8));
    }
  }
  lines.push("");
  lines.push("Preview files present");
  lines.push("  " + pad("filename", 24, true) + pad("count", 8));
  for (const [name, count] of topEntries(previewNames, 15)) {
    lines.push("  " + pad(name, 24, true) + pad(count, 8));
  }
  if (previewNames.size === 0) lines.push("  (none)");
  lines.push("");
  lines.push("Malformed / encrypted / unreadable (handled without crash)");
  if (notes.length === 0) {
    lines.push("  (none)");
  } else {
    for (const note of notes) lines.push(`  ${note}`);
  }
  lines.push("");
  return lines.join("\n");
}

function isCliMain(): boolean {
  const entry = process.argv[1];
  if (!entry) return false;
  try {
    return fileURLToPath(import.meta.url) === resolve(entry);
  } catch {
    return false;
  }
}

function main(): number {
  const target = process.argv[2];
  if (!target) {
    console.error("Usage: node tools/dist/inspect-iwork.js <dir_or_file>");
    return 2;
  }
  const root = resolve(target);
  if (!existsSync(root)) {
    console.error(`not found: ${root}`);
    return 2;
  }
  const files = collectIworkFiles(root);
  const reports = files.map((file) => inspectPackage(file));
  const label = files.length === 1 ? files[0]! : root;
  const displayRoot = files.length === 1 ? label : relative(process.cwd(), root) || root;
  for (const r of reports) {
    r.path = relative(process.cwd(), r.path) || r.path;
  }
  console.log(formatSummary(displayRoot, reports).trimEnd());
  return 0;
}

if (isCliMain()) {
  process.exit(main());
}
