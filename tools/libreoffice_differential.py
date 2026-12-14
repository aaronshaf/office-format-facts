#!/usr/bin/env python3
"""Compare reference DOCX text extraction with LibreOffice headless export."""
from __future__ import annotations

import os
import re
import shutil
import subprocess
import sys
import tempfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
sys.path.insert(0, os.path.dirname(__file__))
from reference_text import extract_docx_text  # noqa: E402


def normalize(text: str) -> str:
    text = text.replace("\ufeff", "")
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    text = re.sub(r"\s+", "", text)
    return text.strip()


def lo_text(path: str, soffice: str) -> str:
    tmp = tempfile.mkdtemp(prefix="off-fmt-lo-")
    try:
        subprocess.run(
            [
                soffice,
                "--headless",
                "--convert-to",
                "txt:Text",
                "--outdir",
                tmp,
                path,
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            timeout=120,
        )
        base = os.path.splitext(os.path.basename(path))[0] + ".txt"
        txt_path = os.path.join(tmp, base)
        return open(txt_path, encoding="utf-8", errors="replace").read()
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def main() -> int:
    soffice = shutil.which("soffice")
    if not soffice:
        print("SKIP libreoffice differential (soffice not found)")
        return 0
    corpus_dir = os.path.join(ROOT, "corpus", "docx")
    failures = 0
    for name in sorted(os.listdir(corpus_dir)):
        if not name.endswith(".docx"):
            continue
        if name.startswith("alloy-"):
            continue
        if name == "t09-numbered-list.docx":
            # LibreOffice export includes computed list markers; reference text is body only.
            continue
        path = os.path.join(corpus_dir, name)
        ref = normalize(extract_docx_text(path))
        lo = normalize(lo_text(path, soffice))
        if ref != lo:
            print(f"FAIL {name}\n  ref: {ref!r}\n  lo:  {lo!r}")
            failures += 1
        else:
            print(f"OK   {name}")
    if failures:
        print(f"{failures} LibreOffice differential failures", file=sys.stderr)
        return 1
    print("LibreOffice differential passed for hand-authored corpus")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())