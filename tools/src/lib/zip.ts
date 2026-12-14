import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { crc32, deflateRawSync, inflateRawSync } from "node:zlib";

export type ZipDate = [number, number, number, number, number, number];

export interface ZipWriteEntry {
  name: string;
  data: string | Uint8Array;
  store?: boolean;
}

function dosDateTime(dt: ZipDate): { time: number; date: number } {
  const [year, month, day, hour, minute, second] = dt;
  const dosTime = ((hour & 0x1f) << 11) | ((minute & 0x3f) << 5) | ((second >> 1) & 0x1f);
  const dosDate = ((((year - 1980) & 0x7f) << 9) | ((month & 0x0f) << 5) | (day & 0x1f)) & 0xffff;
  return { time: dosTime & 0xffff, date: dosDate };
}

export function writeZip(
  outPath: string,
  entries: ZipWriteEntry[],
  fixedDt: ZipDate = [1980, 1, 1, 0, 0, 0]
): void {
  mkdirSync(dirname(outPath), { recursive: true });
  const { time, date } = dosDateTime(fixedDt);
  const localParts: Buffer[] = [];
  const cdParts: Buffer[] = [];
  let offset = 0;

  for (const entry of entries) {
    const raw = typeof entry.data === "string" ? Buffer.from(entry.data, "utf8") : Buffer.from(entry.data);
    const nameBuf = Buffer.from(entry.name, "utf8");
    const hasNonAscii = nameBuf.length !== entry.name.length;
    const flags = hasNonAscii ? 0x0800 : 0;
    const method = entry.store ? 0 : 8;
    const payload = entry.store ? raw : deflateRawSync(raw);
    const crc = crc32(raw) >>> 0;

    const lfh = Buffer.alloc(30);
    lfh.writeUInt32LE(0x04034b50, 0);
    lfh.writeUInt16LE(20, 4);
    lfh.writeUInt16LE(flags, 6);
    lfh.writeUInt16LE(method, 8);
    lfh.writeUInt16LE(time, 10);
    lfh.writeUInt16LE(date, 12);
    lfh.writeUInt32LE(crc, 14);
    lfh.writeUInt32LE(payload.length, 18);
    lfh.writeUInt32LE(raw.length, 22);
    lfh.writeUInt16LE(nameBuf.length, 26);
    lfh.writeUInt16LE(0, 28);

    localParts.push(lfh, nameBuf, payload);

    const cdh = Buffer.alloc(46);
    cdh.writeUInt32LE(0x02014b50, 0);
    cdh.writeUInt16LE((3 << 8) | 20, 4);
    cdh.writeUInt16LE(20, 6);
    cdh.writeUInt16LE(flags, 8);
    cdh.writeUInt16LE(method, 10);
    cdh.writeUInt16LE(time, 12);
    cdh.writeUInt16LE(date, 14);
    cdh.writeUInt32LE(crc, 16);
    cdh.writeUInt32LE(payload.length, 20);
    cdh.writeUInt32LE(raw.length, 24);
    cdh.writeUInt16LE(nameBuf.length, 28);
    cdh.writeUInt16LE(0, 30);
    cdh.writeUInt16LE(0, 32);
    cdh.writeUInt16LE(0, 34);
    cdh.writeUInt16LE(0, 36);
    cdh.writeUInt32LE((0o644 << 16) >>> 0, 38);
    cdh.writeUInt32LE(offset >>> 0, 42);

    cdParts.push(cdh, nameBuf);
    offset += 30 + nameBuf.length + payload.length;
  }

  const cdBuf = Buffer.concat(cdParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(cdBuf.length, 12);
  eocd.writeUInt32LE(offset >>> 0, 16);
  eocd.writeUInt16LE(0, 20);

  writeFileSync(outPath, Buffer.concat([...localParts, cdBuf, eocd]));
}

export function readZip(zipPathOrBytes: string | Uint8Array): Map<string, Buffer> {
  const buf = typeof zipPathOrBytes === "string" ? readFileSync(zipPathOrBytes) : Buffer.from(zipPathOrBytes);
  const minStart = Math.max(0, buf.length - 65557);
  let eocdOff = -1;
  for (let i = buf.length - 22; i >= minStart; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      const commentLen = buf.readUInt16LE(i + 20);
      if (i + 22 + commentLen === buf.length) {
        eocdOff = i;
        break;
      }
    }
  }
  if (eocdOff < 0) {
    throw new Error(`Invalid ZIP (missing EOCD): ${typeof zipPathOrBytes === "string" ? zipPathOrBytes : "<bytes>"}`);
  }

  const totalEntries = buf.readUInt16LE(eocdOff + 10);
  const cdOffset = buf.readUInt32LE(eocdOff + 16);
  const out = new Map<string, Buffer>();
  let pos = cdOffset;

  for (let idx = 0; idx < totalEntries; idx++) {
    if (buf.readUInt32LE(pos) !== 0x02014b50) {
      throw new Error(`Invalid central directory signature at ${pos}`);
    }
    const method = buf.readUInt16LE(pos + 10);
    const expectedCrc = buf.readUInt32LE(pos + 16);
    const compSize = buf.readUInt32LE(pos + 20);
    const nameLen = buf.readUInt16LE(pos + 28);
    const extraLen = buf.readUInt16LE(pos + 30);
    const commentLen = buf.readUInt16LE(pos + 32);
    const localOff = buf.readUInt32LE(pos + 42);
    const name = Buffer.from(buf.subarray(pos + 46, pos + 46 + nameLen)).toString("utf8");

    if (buf.readUInt32LE(localOff) !== 0x04034b50) {
      throw new Error(`Invalid local file header signature for ${name}`);
    }
    const lfhNameLen = buf.readUInt16LE(localOff + 26);
    const lfhExtraLen = buf.readUInt16LE(localOff + 28);
    const dataStart = localOff + 30 + lfhNameLen + lfhExtraLen;
    const compSlice = buf.subarray(dataStart, dataStart + compSize);

    let raw: Buffer;
    if (method === 0) {
      raw = Buffer.from(compSlice);
    } else if (method === 8) {
      raw = inflateRawSync(compSlice);
    } else {
      throw new Error(`Unsupported ZIP compression method ${method} for ${name}`);
    }
    const gotCrc = crc32(raw) >>> 0;
    if (gotCrc !== expectedCrc) {
      throw new Error(`CRC-32 mismatch for ${name}: expected ${expectedCrc}, got ${gotCrc}`);
    }
    out.set(name, raw);
    pos += 46 + nameLen + extraLen + commentLen;
  }
  return out;
}
