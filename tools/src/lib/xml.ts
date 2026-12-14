export class XmlElement {
  tag: string;
  attrib: Record<string, string>;
  children: XmlElement[] = [];
  text = "";
  tail = "";

  constructor(tag: string, attrib: Record<string, string> = {}) {
    this.tag = tag;
    this.attrib = attrib;
  }

  get(key: string, fallback = ""): string {
    return key in this.attrib ? this.attrib[key] : fallback;
  }

  find(path: string): XmlElement | null {
    if (path.startsWith(".//")) {
      const target = path.slice(3);
      for (const el of this.iter()) {
        if (el !== this && el.tag === target) return el;
      }
      return null;
    }
    for (const ch of this.children) {
      if (ch.tag === path) return ch;
    }
    return null;
  }

  findall(tag: string): XmlElement[] {
    return this.children.filter((ch) => ch.tag === tag);
  }

  *iter(tag?: string): IterableIterator<XmlElement> {
    if (tag === undefined || this.tag === tag) {
      yield this;
    }
    for (const ch of this.children) {
      yield* ch.iter(tag);
    }
  }

  *itertext(): IterableIterator<string> {
    if (this.text) yield this.text;
    for (const ch of this.children) {
      yield* ch.itertext();
      if (ch.tail) yield ch.tail;
    }
  }

  iterTextJoined(): string {
    return Array.from(this.itertext()).join("");
  }
}

export function decodeEntities(raw: string): string {
  if (!raw.includes("&")) return raw;
  return raw.replace(/&(#x[0-9a-fA-F]+|#[0-9]+|amp|lt|gt|quot|apos);/g, (_m, ent: string) => {
    if (ent === "amp") return "&";
    if (ent === "lt") return "<";
    if (ent === "gt") return ">";
    if (ent === "quot") return '"';
    if (ent === "apos") return "'";
    if (ent.startsWith("#x")) return String.fromCodePoint(parseInt(ent.slice(2), 16));
    if (ent.startsWith("#")) return String.fromCodePoint(parseInt(ent.slice(1), 10));
    return `&${ent};`;
  });
}

function parseAttributes(attrText: string): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  const re = /([A-Za-z_][\w:.-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(attrText)) !== null) {
    out.push([m[1], decodeEntities(m[2] ?? m[3] ?? "")]);
  }
  return out;
}

function expandName(qname: string, nsMap: Map<string, string>, isAttr: boolean): string {
  const idx = qname.indexOf(":");
  if (idx < 0) {
    if (isAttr) return qname;
    const defNs = nsMap.get("");
    return defNs ? `{${defNs}}${qname}` : qname;
  }
  const prefix = qname.slice(0, idx);
  const local = qname.slice(idx + 1);
  const uri = nsMap.get(prefix);
  if (uri) return `{${uri}}${local}`;
  if (prefix === "xml") return `{http://www.w3.org/XML/1998/namespace}${local}`;
  return qname;
}

export function parseXml(source: string): XmlElement {
  let xml = source;
  if (xml.charCodeAt(0) === 0xfeff) {
    xml = xml.slice(1);
  }
  const stack: Array<{ el: XmlElement; ns: Map<string, string> }> = [];
  let root: XmlElement | null = null;
  let lastClosed: XmlElement | null = null;
  let i = 0;
  const n = xml.length;

  const appendText = (raw: string) => {
    if (!raw || stack.length === 0) return;
    const decoded = decodeEntities(raw);
    const parent = stack[stack.length - 1].el;
    if (lastClosed && parent.children.length > 0 && parent.children[parent.children.length - 1] === lastClosed) {
      lastClosed.tail += decoded;
    } else if (parent.children.length === 0) {
      parent.text += decoded;
    } else {
      parent.children[parent.children.length - 1].tail += decoded;
    }
  };

  while (i < n) {
    const lt = xml.indexOf("<", i);
    if (lt < 0) {
      appendText(xml.slice(i));
      break;
    }
    if (lt > i) {
      appendText(xml.slice(i, lt));
    }

    if (xml.startsWith("<!--", lt)) {
      const end = xml.indexOf("-->", lt + 4);
      if (end < 0) throw new Error("Unterminated XML comment");
      i = end + 3;
      continue;
    }
    if (xml.startsWith("<![CDATA[", lt)) {
      const end = xml.indexOf("]]>", lt + 9);
      if (end < 0) throw new Error("Unterminated CDATA");
      const raw = xml.slice(lt + 9, end);
      if (stack.length > 0) {
        const parent = stack[stack.length - 1].el;
        if (parent.children.length === 0) parent.text += raw;
        else parent.children[parent.children.length - 1].tail += raw;
      }
      i = end + 3;
      continue;
    }
    if (xml.startsWith("<?", lt)) {
      const end = xml.indexOf("?>", lt + 2);
      if (end < 0) throw new Error("Unterminated processing instruction");
      i = end + 2;
      continue;
    }
    if (xml.startsWith("<!", lt)) {
      const end = xml.indexOf(">", lt + 2);
      if (end < 0) throw new Error("Unterminated XML declaration");
      i = end + 1;
      continue;
    }

    // Find end of tag cleanly outside quotes
    let gt = -1;
    let quote = "";
    for (let k = lt + 1; k < n; k++) {
      const ch = xml[k];
      if (quote) {
        if (ch === quote) quote = "";
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === ">") {
        gt = k;
        break;
      }
    }
    if (gt < 0) throw new Error(`Unterminated tag near offset ${lt}`);

    const rawTag = xml.slice(lt + 1, gt).trim();
    i = gt + 1;

    if (rawTag.startsWith("/")) {
      const top = stack.pop();
      if (!top) throw new Error(`Unexpected closing tag </${rawTag.slice(1)}>`);
      lastClosed = top.el;
      continue;
    }

    const selfClosing = rawTag.endsWith("/");
    const body = selfClosing ? rawTag.slice(0, -1).trimEnd() : rawTag;
    const wsIdx = body.search(/\s/);
    const qname = wsIdx < 0 ? body : body.slice(0, wsIdx);
    const attrPart = wsIdx < 0 ? "" : body.slice(wsIdx + 1);

    const parentNs = stack.length > 0 ? stack[stack.length - 1].ns : new Map<string, string>([
      ["xml", "http://www.w3.org/XML/1998/namespace"],
    ]);
    const ns = new Map<string, string>(parentNs);
    const rawAttrs = parseAttributes(attrPart);
    for (const [k, v] of rawAttrs) {
      if (k === "xmlns") {
        if (v) ns.set("", v);
        else ns.delete("");
      } else if (k.startsWith("xmlns:")) {
        const pfx = k.slice(6);
        if (v) ns.set(pfx, v);
        else ns.delete(pfx);
      }
    }

    const attrib: Record<string, string> = {};
    for (const [k, v] of rawAttrs) {
      if (k === "xmlns" || k.startsWith("xmlns:")) continue;
      attrib[expandName(k, ns, true)] = v;
    }

    const el = new XmlElement(expandName(qname, ns, false), attrib);
    if (stack.length > 0) {
      stack[stack.length - 1].el.children.push(el);
    } else {
      root = el;
    }
    if (selfClosing) {
      lastClosed = el;
    } else {
      stack.push({ el, ns });
      lastClosed = null;
    }
  }

  if (stack.length > 0) {
    throw new Error(`Unclosed XML element <${stack[stack.length - 1].el.tag}>`);
  }
  if (!root) throw new Error("Empty XML document");
  return root;
}
