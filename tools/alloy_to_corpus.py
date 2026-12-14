#!/usr/bin/env python3
"""Materialize Alloy corpus_* runs as minimal DOCX packages under corpus/docx/."""
from __future__ import annotations

import json
import os
import subprocess
import sys
import zipfile
from io import BytesIO

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
ALLOY_DIR = os.path.join(ROOT, "formal", "alloy")
OUT_DIR = os.path.join(ROOT, "corpus", "docx")
JAR = os.path.join(ROOT, "tools", ".cache", "org.alloytools.alloy.dist-6.2.0.jar")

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

DOC_RELS = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>"""


def _write_docx(path: str, document_xml: str, doc_rels: str = DOC_RELS) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with zipfile.ZipFile(path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("[Content_Types].xml", CONTENT_TYPES)
        zf.writestr("_rels/.rels", ROOT_RELS)
        zf.writestr("word/_rels/document.xml.rels", doc_rels)
        zf.writestr("word/document.xml", document_xml)
        zf.writestr("word/styles.xml", STYLES)


def build_dup_relids() -> str:
    rels = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/customXml" Target="../custom.xml"/>
</Relationships>"""
    body = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body><w:p><w:r><w:t>duplicate relationship ids</w:t></w:r></w:p><w:sectPr/></w:body>
</w:document>"""
    out = os.path.join(OUT_DIR, "alloy-dup-relids.docx")
    _write_docx(out, body, rels)
    return out


def build_lonely_bookmark() -> str:
    body = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body><w:p>
    <w:bookmarkStart w:id="0" w:name="lonely"/>
    <w:r><w:t>unclosed bookmark</w:t></w:r>
  </w:p><w:sectPr/></w:body>
</w:document>"""
    out = os.path.join(OUT_DIR, "alloy-lonely-bookmark.docx")
    _write_docx(out, body)
    return out


def alloy_command_sat(als: str, command: str) -> bool:
    if not os.path.isfile(JAR):
        return False
    stem = als.replace(".als", "")
    out_dir = os.path.join(ALLOY_DIR, stem)
    subprocess.run(
        [
            "java",
            "-jar",
            JAR,
            "exec",
            "-f",
            "-q",
            "-c",
            command,
            os.path.join(ALLOY_DIR, als),
        ],
        check=False,
        cwd=ALLOY_DIR,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    receipt_path = os.path.join(out_dir, "receipt.json")
    if not os.path.isfile(receipt_path):
        return False
    receipt = json.load(open(receipt_path, encoding="utf-8"))
    cmd = receipt.get("commands", {}).get(command.replace("run ", ""), {})
    solutions = cmd.get("solution") or []
    return bool(solutions)


BUILDERS = [
    ("bookmarks.als", "corpus_lonelyStart", build_lonely_bookmark),
    ("packaging.als", "corpus_duplicateRelIds", build_dup_relids),
]


def main() -> int:
    written: list[str] = []
    for als, command, builder in BUILDERS:
        sat = alloy_command_sat(als, f"run {command}")
        path = builder()
        written.append(path)
        status = "SAT" if sat else "static"
        print(f"{status} {command} -> {path}")
    print(f"wrote {len(written)} alloy corpus fixtures")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())