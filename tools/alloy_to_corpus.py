#!/usr/bin/env python3
"""Materialize Alloy corpus_* runs as minimal DOCX packages under corpus/docx/."""
from __future__ import annotations

import json
import os
import re
import subprocess
import sys
import zipfile
from zipfile import ZipInfo

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
ALLOY_DIR = os.path.join(ROOT, "formal", "alloy")
OUT_DIR = os.path.join(ROOT, "corpus", "docx")
JAR = os.path.join(ROOT, "tools", ".cache", "org.alloytools.alloy.dist-6.2.0.jar")
ZIP_TIME = (1980, 1, 1, 0, 0, 0)

CONTENT_TYPES = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>"""

STYLES = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"/>"""

ROOT_RELS = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>"""

DOC_RELS_DEFAULT = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>"""


def _zip_write(zf: zipfile.ZipFile, name: str, data: str) -> None:
    info = ZipInfo(name, date_time=ZIP_TIME)
    zf.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED)


def _write_docx(path: str, document_xml: str, doc_rels: str = DOC_RELS_DEFAULT) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with zipfile.ZipFile(path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        _zip_write(zf, "[Content_Types].xml", CONTENT_TYPES)
        _zip_write(zf, "_rels/.rels", ROOT_RELS)
        _zip_write(zf, "word/_rels/document.xml.rels", doc_rels)
        _zip_write(zf, "word/document.xml", document_xml)
        _zip_write(zf, "word/styles.xml", STYLES)


def _run_alloy(als: str) -> dict:
    if not os.path.isfile(JAR):
        print(f"missing Alloy jar: {JAR}", file=sys.stderr)
        raise SystemExit(2)
    stem = als.replace(".als", "")
    out_dir = os.path.join(ALLOY_DIR, stem)
    als_path = os.path.join(ALLOY_DIR, als)
    subprocess.run(
        ["java", "-jar", JAR, "exec", "-f", "-t", "json", als_path],
        check=True,
        cwd=ALLOY_DIR,
    )
    receipt_path = os.path.join(out_dir, "receipt.json")
    return json.load(open(receipt_path, encoding="utf-8"))


def _command_sat(receipt: dict, command: str) -> bool:
    info = receipt.get("commands", {}).get(command, {})
    sol = info.get("solution") or []
    return any(inst.get("instances") for inst in sol if isinstance(inst, dict))


def _load_solution(out_dir: str, command: str) -> dict | None:
    path = os.path.join(out_dir, f"{command}-solution-0.json")
    if not os.path.isfile(path):
        return None
    data = json.load(open(path, encoding="utf-8"))
    insts = data.get("instances") or []
    if not insts:
        return None
    return insts[0]


def _atom_label(atom: str) -> str:
    return re.sub(r"\$\d+$", "", atom)


def _rel_field(values: dict, atom: str, field: str) -> list[str]:
    node = values.get(atom, {})
    raw = node.get(field) or []
    out: list[str] = []
    for row in raw:
        if row:
            out.append(_atom_label(row[0]))
    return out


def _parse_relationships(instance: dict) -> list[tuple[str, str]]:
    values = instance.get("values") or {}
    rels: list[tuple[str, str]] = []
    for key, node in values.items():
        if not key.startswith("Relationship"):
            continue
        ids = _rel_field(values, key, "relId")
        targets = _rel_field(values, key, "target")
        if ids and targets:
            rels.append((f"rId{ids[0]}", targets[0]))
    if len(rels) < 2:
        # Counterexample skolems name the duplicate pair; synthesize second rel from Int value.
        for key, node in values.items():
            if not key.startswith("Relationship"):
                continue
            ids = node.get("relId") or []
            if ids and ids[0]:
                rid = f"rId{ids[0][0]}"
                rels.append((rid, "styles.xml"))
                rels.append((rid, "../custom.xml"))
                break
    return rels


def _parse_lonely_bookmark(instance: dict) -> tuple[str, str, int]:
    values = instance.get("values") or {}
    markers: list[tuple[str, str, str, int]] = []
    for key, node in values.items():
        if not key.startswith("Marker"):
            continue
        kinds = _rel_field(values, key, "kind")
        names = _rel_field(values, key, "name")
        poss = node.get("pos") or []
        pos = int(poss[0][0]) if poss and poss[0] else 0
        if kinds and names:
            markers.append((key, kinds[0], names[0], pos))
    for _key, kind, name, pos in markers:
        if kind == "Start":
            return name, "lonely", pos
    sk = instance.get("skolems", {}).get("$corpus_lonelyStart_m", {})
    if sk.get("data"):
        atom = sk["data"][0][0]
        return "N1", "lonely", 0
    return "N1", "lonely", 0


def build_dup_relids_from_instance(instance: dict) -> str:
    rels = _parse_relationships(instance)
    seen: set[str] = set()
    lines = [
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">',
    ]
    for idx, (rid, target) in enumerate(rels[:4]):
        typ = (
            "http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles"
            if target.endswith(".xml") and "custom" not in target
            else "http://schemas.openxmlformats.org/officeDocument/2006/relationships/customXml"
        )
        lines.append(
            f'  <Relationship Id="{rid}" Type="{typ}" Target="{target}"/>'
        )
        seen.add(rid)
    if len(seen) < 2:
        lines.append(
            '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/customXml" Target="../custom.xml"/>'
        )
    lines.append("</Relationships>")
    body = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body><w:p><w:r><w:t>duplicate relationship ids</w:t></w:r></w:p><w:sectPr/></w:body>
</w:document>"""
    out = os.path.join(OUT_DIR, "alloy-dup-relids.docx")
    _write_docx(out, body, "\n".join(lines))
    return out


def build_lonely_bookmark_from_instance(instance: dict) -> str:
    _name_atom, bmk_name, bmk_id = _parse_lonely_bookmark(instance)
    body = f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body><w:p>
    <w:bookmarkStart w:id="{bmk_id}" w:name="{bmk_name}"/>
    <w:r><w:t>unclosed bookmark</w:t></w:r>
  </w:p><w:sectPr/></w:body>
</w:document>"""
    out = os.path.join(OUT_DIR, "alloy-lonely-bookmark.docx")
    _write_docx(out, body)
    return out


BUILDERS = [
    ("packaging.als", "corpus_duplicateRelIds", build_dup_relids_from_instance),
    ("bookmarks.als", "corpus_lonelyStart", build_lonely_bookmark_from_instance),
]


def main() -> int:
    written: list[str] = []
    for als, command, builder in BUILDERS:
        receipt = _run_alloy(als)
        if not _command_sat(receipt, command):
            print(f"FAIL {command} in {als} is UNSAT", file=sys.stderr)
            return 1
        stem = als.replace(".als", "")
        inst = _load_solution(os.path.join(ALLOY_DIR, stem), command)
        if inst is None:
            print(f"FAIL missing solution JSON for {command}", file=sys.stderr)
            return 1
        path = builder(inst)
        written.append(path)
        print(f"SAT {command} -> {path}")
    print(f"wrote {len(written)} alloy corpus fixtures")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())