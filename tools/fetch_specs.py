#!/usr/bin/env python3
"""Download public reference specs into spec-cache/ (gitignored). CC0 tooling."""
from __future__ import annotations

import argparse
import hashlib
import os
import shutil
import subprocess
import sys
import tempfile
import urllib.request
import zipfile
from html.parser import HTMLParser

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
CACHE = os.path.join(ROOT, "spec-cache")
GATE = os.path.join(CACHE, "gate-text")
MIN_GATE_BYTES = 1000

SOURCES: list[tuple[str, str, str]] = [
    ("odf13-part2-packages.txt", "html", "https://docs.oasis-open.org/office/OpenDocument/v1.3/os/part2-packages/OpenDocument-v1.3-os-part2-packages.html"),
    ("odf13-part3-schema.txt", "html", "https://docs.oasis-open.org/office/OpenDocument/v1.3/os/part3-schema/OpenDocument-v1.3-os-part3-schema.html"),
    ("odf14-part2-packages.txt", "html", "https://docs.oasis-open.org/office/OpenDocument/v1.4/os/part2-packages/OpenDocument-v1.4-os-part2-packages.html"),
    ("odf14-part3-schema.txt", "html", "https://docs.oasis-open.org/office/OpenDocument/v1.4/os/part3-schema/OpenDocument-v1.4-os-part3-schema.html"),
    ("ecma-376-part2-5th.txt", "ecma_zip", "https://ecma-international.org/wp-content/uploads/ECMA-376-2_5th_edition_december_2021.zip"),
    ("ecma-376-part1-5th.txt", "ecma_zip", "https://ecma-international.org/wp-content/uploads/ECMA-376-1_5th_edition_december_2016.zip"),
    ("ms-oi29500.txt", "pdf", "https://officeprotocoldocs-f5hpbjgea6b8gneq.b02.azurefd.net/files/MS-OI29500/%5bMS-OI29500%5d.pdf"),
    ("ms-docx.txt", "pdf", "https://officeprotocoldocs-f5hpbjgea6b8gneq.b02.azurefd.net/files/MS-DOCX/%5bMS-DOCX%5d.pdf"),
    ("ms-oe376.txt", "pdf", "https://officeprotocoldocs-f5hpbjgea6b8gneq.b02.azurefd.net/files/MS-OE376/%5bMS-OE376%5d.pdf"),
    ("libreoffice-release-7.0.txt", "html", "https://wiki.documentfoundation.org/ReleaseNotes/7.0"),
]


class _TextExtractor(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self._skip = 0
        self._chunks: list[str] = []

    def handle_starttag(self, tag: str, attrs) -> None:
        if tag in ("script", "style", "noscript"):
            self._skip += 1
        elif self._skip == 0:
            self._chunks.append(" ")

    def handle_endtag(self, tag: str) -> None:
        if tag in ("script", "style", "noscript") and self._skip > 0:
            self._skip -= 1
        elif self._skip == 0:
            self._chunks.append(" ")

    def handle_data(self, data: str) -> None:
        if self._skip == 0:
            self._chunks.append(data)

    def text(self) -> str:
        return "".join(self._chunks)


def html_to_text(raw: bytes) -> str:
    parser = _TextExtractor()
    parser.feed(raw.decode("utf-8", errors="ignore"))
    return parser.text()


def pdftotext(path: str) -> str:
    if shutil.which("pdftotext") is None:
        raise RuntimeError("pdftotext not found in PATH")
    proc = subprocess.run(
        ["pdftotext", path, "-"],
        check=True,
        capture_output=True,
    )
    return proc.stdout.decode("utf-8", errors="ignore")


def fetch_url(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": "office-format-facts-fetch/0.2"})
    with urllib.request.urlopen(req, timeout=180) as resp:
        return resp.read()


def extract_pdf_from_zip(data: bytes) -> str:
    with tempfile.TemporaryDirectory() as tmp:
        zpath = os.path.join(tmp, "spec.zip")
        open(zpath, "wb").write(data)
        with zipfile.ZipFile(zpath) as zf:
            pdf_name = next(n for n in zf.namelist() if n.lower().endswith(".pdf"))
            pdf_path = os.path.join(tmp, "doc.pdf")
            zf.extract(pdf_name, tmp)
            shutil.move(os.path.join(tmp, pdf_name), pdf_path)
        return pdftotext(pdf_path)


def gate_ready(stem: str) -> bool:
    path = os.path.join(GATE, stem)
    return os.path.isfile(path) and os.path.getsize(path) > MIN_GATE_BYTES


def materialize(stem: str, kind: str, url: str) -> None:
    os.makedirs(GATE, exist_ok=True)
    dest = os.path.join(GATE, stem)
    if kind == "html":
        text = html_to_text(fetch_url(url))
    elif kind == "pdf":
        with tempfile.NamedTemporaryFile(suffix=".pdf") as f:
            f.write(fetch_url(url))
            f.flush()
            text = pdftotext(f.name)
    elif kind == "ecma_zip":
        text = extract_pdf_from_zip(fetch_url(url))
    else:
        raise ValueError(kind)
    open(dest, "w", encoding="utf-8").write(text)
    digest = hashlib.sha256(text.encode("utf-8")).hexdigest()[:16]
    print(f"gate-text  {stem}  {len(text)} chars  sha256:{digest}")


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--refresh", action="store_true", help="Re-fetch even when gate-text is cached")
    args = parser.parse_args()
    os.makedirs(CACHE, exist_ok=True)
    for stem, kind, url in SOURCES:
        if not args.refresh and gate_ready(stem):
            print(f"cache-hit  {stem}")
            continue
        try:
            print(f"fetch      {stem}  <- {url}")
            materialize(stem, kind, url)
        except Exception as e:
            print(f"FAIL {stem}: {e}", file=sys.stderr)
            return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())