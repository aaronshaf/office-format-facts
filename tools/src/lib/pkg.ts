import { join } from "node:path";
import { cmpAscii } from "./schema.js";
import { writeZip, type ZipDate, type ZipWriteEntry } from "./zip.js";

export function writeDeterministicPkg(
  outPath: string,
  parts: Record<string, string | Uint8Array>,
  fixedDt: ZipDate = [1980, 1, 1, 0, 0, 0]
): void {
  const entries: ZipWriteEntry[] = Object.keys(parts)
    .sort(cmpAscii)
    .map((name) => ({ name, data: parts[name] }));
  writeZip(outPath, entries, fixedDt);
}

export function writeOdfPkg(
  outDir: string,
  name: string,
  mediaType: string,
  parts: Record<string, { payload: string | Uint8Array; mime: string }>,
  fixedDt: ZipDate = [1980, 1, 1, 0, 0, 0],
  extraManifest: Array<[string, string]> = []
): void {
  const sortedNames = Object.keys(parts).sort(cmpAscii);
  const manifestEntries = [
    `  <manifest:file-entry manifest:full-path="/" manifest:version="1.3" manifest:media-type="${mediaType}"/>`,
    ...extraManifest.map(
      ([fullPath, mime]) => `  <manifest:file-entry manifest:full-path="${fullPath}" manifest:media-type="${mime}"/>`
    ),
    ...sortedNames.map(
      (p) => `  <manifest:file-entry manifest:full-path="${p}" manifest:media-type="${parts[p].mime}"/>`
    ),
  ];
  const manifest =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.3">\n' +
    manifestEntries.join("\n") +
    "\n</manifest:manifest>";

  const zipEntries: ZipWriteEntry[] = [
    { name: "mimetype", data: Buffer.from(mediaType, "ascii"), store: true },
  ];
  for (const p of sortedNames) {
    zipEntries.push({ name: p, data: parts[p].payload });
  }
  zipEntries.push({ name: "META-INF/manifest.xml", data: manifest });
  // Ensure deterministic ordering after mimetype; keep manifest alongside sorted parts unless needed
  const rest = zipEntries.slice(1).sort((a, b) => cmpAscii(a.name, b.name));
  writeZip(join(outDir, name), [zipEntries[0], ...rest], fixedDt);
}
