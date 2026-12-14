import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { validateSchema } from "./lib/schema.js";
import { parseXml } from "./lib/xml.js";
import { readZip, writeZip } from "./lib/zip.js";

test("zip writer is deterministic and round-trips stored + deflated entries", () => {
  const tmp = mkdtempSync(join(tmpdir(), "off-fmt-zip-test-"));
  try {
    const p1 = join(tmp, "a.zip");
    const p2 = join(tmp, "b.zip");
    const entries = [
      { name: "mimetype", data: "application/vnd.oasis.opendocument.text", store: true },
      { name: "content.xml", data: "<root>hello &amp; world</root>" },
    ];
    writeZip(p1, entries);
    writeZip(p2, entries);
    assert.deepEqual(readFileSync(p1), readFileSync(p2));

    const map = readZip(p1);
    assert.equal(map.get("mimetype")?.toString("utf8"), "application/vnd.oasis.opendocument.text");
    assert.equal(map.get("content.xml")?.toString("utf8"), "<root>hello &amp; world</root>");
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("xml parser resolves default and prefixed namespaces without applying default xmlns to attributes", () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<w:document xmlns:w="urn:wml" xmlns="urn:def">
  <body id="1"><w:t xml:space="preserve">Hi &amp; bye</w:t> tail</body>
</w:document>`;
  const root = parseXml(xml);
  assert.equal(root.tag, "{urn:wml}document");
  const body = root.find("{urn:def}body");
  assert.ok(body);
  assert.equal(body.attrib.id, "1");
  const t = body.find("{urn:wml}t");
  assert.ok(t);
  assert.equal(t.get("{http://www.w3.org/XML/1998/namespace}space"), "preserve");
  assert.equal(t.text, "Hi & bye");
  assert.equal(t.tail, " tail");
});

test("schema validator enforces required fields, enums, $ref, and additionalProperties=false", () => {
  const schema = {
    $defs: {
      item: {
        type: "object",
        required: ["id"],
        properties: { id: { type: "string", pattern: "^[a-z]+\\.[a-z]+$" } },
        additionalProperties: false,
      },
    },
    type: "object",
    required: ["items"],
    properties: { items: { type: "array", minItems: 1, items: { $ref: "#/$defs/item" } } },
    additionalProperties: false,
  };
  validateSchema({ items: [{ id: "wml.test" }] }, schema);
  assert.throws(() => validateSchema({ items: [{ id: "wml.test", license: "CC0" }] }, schema));
  assert.throws(() => validateSchema({ items: [] }, schema));
});
