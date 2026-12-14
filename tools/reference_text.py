#!/usr/bin/env python3
"""Minimal read-path text extraction for corpus DOCX (reference interpreter)."""
from __future__ import annotations

import re
import sys
import zipfile
from xml.etree import ElementTree as ET

W_NS = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"


def extract_docx_text(path: str) -> str:
    with zipfile.ZipFile(path) as zf:
        xml = zf.read("word/document.xml")
    root = ET.fromstring(xml)
    texts: list[str] = []
    for el in root.iter():
        if el.tag == f"{W_NS}t" and el.text:
            texts.append(el.text)
        for child in el:
            if child.tag == f"{W_NS}tab":
                texts.append("\t")
    out = "".join(texts)
    out = re.sub(r"[ \t]+\n", "\n", out)
    return out.strip()


def main(argv: list[str]) -> int:
    if len(argv) != 2:
        print("usage: reference_text.py <file.docx>", file=sys.stderr)
        return 2
    print(extract_docx_text(argv[1]))
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))