import { readdirSync, readFileSync, statSync } from "node:fs";
import { basename, join, relative } from "node:path";

export type JsonSchema = Record<string, unknown>;

function resolveRef(ref: string, rootSchema: JsonSchema): JsonSchema {
  if (!ref.startsWith("#/")) {
    throw new Error(`Unsupported external $ref: ${ref}`);
  }
  const parts = ref.slice(2).split("/");
  let cur: unknown = rootSchema;
  for (const part of parts) {
    if (cur === null || typeof cur !== "object" || Array.isArray(cur)) {
      throw new Error(`Cannot resolve $ref ${ref}`);
    }
    cur = (cur as Record<string, unknown>)[part];
  }
  if (cur === null || typeof cur !== "object" || Array.isArray(cur)) {
    throw new Error(`Resolved $ref ${ref} is not an object schema`);
  }
  return cur as JsonSchema;
}

function matchesType(val: unknown, ty: string): boolean {
  if (ty === "null") return val === null;
  if (ty === "boolean") return typeof val === "boolean";
  if (ty === "string") return typeof val === "string";
  if (ty === "number") return typeof val === "number" && Number.isFinite(val);
  if (ty === "integer") return typeof val === "number" && Number.isInteger(val);
  if (ty === "array") return Array.isArray(val);
  if (ty === "object") return val !== null && typeof val === "object" && !Array.isArray(val);
  return false;
}

export function validateSchema(
  value: unknown,
  schema: JsonSchema,
  rootSchema: JsonSchema = schema,
  path = "$"
): void {
  if (typeof schema.$ref === "string") {
    validateSchema(value, resolveRef(schema.$ref, rootSchema), rootSchema, path);
    return;
  }

  if (Array.isArray(schema.oneOf)) {
    let matches = 0;
    for (const sub of schema.oneOf) {
      try {
        validateSchema(value, sub as JsonSchema, rootSchema, path);
        matches++;
      } catch {
        // try next branch
      }
    }
    if (matches !== 1) {
      throw new Error(`${path}: expected exactly 1 oneOf match, got ${matches}`);
    }
  }

  if (Array.isArray(schema.anyOf)) {
    let matched = false;
    for (const sub of schema.anyOf) {
      try {
        validateSchema(value, sub as JsonSchema, rootSchema, path);
        matched = true;
        break;
      } catch {
        // try next
      }
    }
    if (!matched) {
      throw new Error(`${path}: matched none of anyOf branches`);
    }
  }

  if ("const" in schema && value !== schema.const) {
    throw new Error(`${path}: expected const ${JSON.stringify(schema.const)}`);
  }

  if (Array.isArray(schema.enum)) {
    if (!schema.enum.some((e) => e === value)) {
      throw new Error(`${path}: value ${JSON.stringify(value)} not in enum ${JSON.stringify(schema.enum)}`);
    }
  }

  if (typeof schema.type === "string") {
    if (!matchesType(value, schema.type)) {
      throw new Error(`${path}: expected type ${schema.type}, got ${value === null ? "null" : typeof value}`);
    }
  } else if (Array.isArray(schema.type)) {
    if (!schema.type.some((t) => matchesType(value, String(t)))) {
      throw new Error(`${path}: expected one of types ${JSON.stringify(schema.type)}`);
    }
  }

  if (typeof value === "string") {
    if (typeof schema.minLength === "number" && value.length < schema.minLength) {
      throw new Error(`${path}: string shorter than minLength ${schema.minLength}`);
    }
    if (typeof schema.pattern === "string") {
      const re = new RegExp(schema.pattern);
      if (!re.test(value)) {
        throw new Error(`${path}: string ${JSON.stringify(value)} does not match /${schema.pattern}/`);
      }
    }
  }

  if (Array.isArray(value)) {
    if (typeof schema.minItems === "number" && value.length < schema.minItems) {
      throw new Error(`${path}: array has ${value.length} items, minItems is ${schema.minItems}`);
    }
    if (schema.items && typeof schema.items === "object") {
      const itemSchema = schema.items as JsonSchema;
      for (let i = 0; i < value.length; i++) {
        validateSchema(value[i], itemSchema, rootSchema, `${path}[${i}]`);
      }
    }
  }

  if (value !== null && typeof value === "object" && !Array.isArray(value)) {
    const rec = value as Record<string, unknown>;
    if (Array.isArray(schema.required)) {
      for (const req of schema.required) {
        if (!(String(req) in rec)) {
          throw new Error(`${path}: missing required property '${String(req)}'`);
        }
      }
    }
    const props = (schema.properties as Record<string, JsonSchema> | undefined) ?? {};
    for (const [k, propSchema] of Object.entries(props)) {
      if (k in rec) {
        validateSchema(rec[k], propSchema, rootSchema, `${path}.${k}`);
      }
    }
    if (schema.additionalProperties === false) {
      for (const k of Object.keys(rec)) {
        if (!(k in props)) {
          throw new Error(`${path}: unexpected additional property '${k}'`);
        }
      }
    } else if (schema.additionalProperties && typeof schema.additionalProperties === "object") {
      const extraSchema = schema.additionalProperties as JsonSchema;
      for (const k of Object.keys(rec)) {
        if (!(k in props)) {
          validateSchema(rec[k], extraSchema, rootSchema, `${path}.${k}`);
        }
      }
    }
  }
}

export function cmpAscii(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function listFiles(dir: string, suffix: string): string[] {
  let entries: string[];
  try {
    entries = readdirSync(dir);
  } catch {
    return [];
  }
  return entries
    .filter((name) => name.endsWith(suffix) && statSync(join(dir, name)).isFile())
    .map((name) => join(dir, name))
    .sort(cmpAscii);
}

export function parseFrontmatter(mdPath: string, rootDir: string): Record<string, unknown> {
  const text = readFileSync(mdPath, "utf8");
  const m = /^---\n([\s\S]*?)\n---(?:\n|$)/.exec(text);
  if (!m) {
    throw new Error(`${relative(rootDir, mdPath)}: missing YAML frontmatter`);
  }
  const result: Record<string, unknown> = {};
  const lines = m[1].split("\n");
  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();
    i++;
    if (!line || line.startsWith("#")) continue;
    const colon = line.indexOf(":");
    if (colon < 0) {
      throw new Error(`${relative(rootDir, mdPath)}: malformed frontmatter line: ${JSON.stringify(line)}`);
    }
    const key = line.slice(0, colon).trim();
    const val = line.slice(colon + 1).trim();
    if (!val) {
      const items: string[] = [];
      while (i < lines.length && lines[i].trimStart().startsWith("- ")) {
        let item = lines[i].trimStart().slice(2).trim();
        if ((item.startsWith('"') && item.endsWith('"')) || (item.startsWith("'") && item.endsWith("'"))) {
          item = item.slice(1, -1);
        }
        items.push(item);
        i++;
      }
      result[key] = items;
    } else if (val.startsWith("[") || val.startsWith("{") || val.startsWith('"')) {
      result[key] = JSON.parse(val);
    } else if (val.startsWith("'") && val.endsWith("'")) {
      result[key] = val.slice(1, -1);
    } else {
      result[key] = val;
    }
  }
  return result;
}

export function baseName(p: string): string {
  return basename(p);
}
