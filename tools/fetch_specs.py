#!/usr/bin/env python3
"""Download public reference specs into spec-cache/ (gitignored). CC0 tooling."""
from __future__ import annotations

import hashlib
import os
import sys
import urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
CACHE = os.path.join(ROOT, "spec-cache")

# Landing pages and downloadable references (verified URLs in README).
SOURCES = [
    ("ecma-376-part1-overview.html", "https://www.ecma-international.org/publications-and-standards/standards/ecma-376/"),
    ("ms-docx.html", "https://learn.microsoft.com/en-us/openspecs/office_standards/ms-docx/"),
    ("ms-oi29500.html", "https://learn.microsoft.com/en-us/openspecs/office_standards/ms-oi29500/"),
    ("ms-oe376.html", "https://learn.microsoft.com/en-us/openspecs/office_standards/ms-oe376/"),
    ("odf-1.3-overview.html", "https://docs.oasis-open.org/office/OpenDocument/v1.3/os/"),
    ("odf-1.4-overview.html", "https://docs.oasis-open.org/office/OpenDocument/v1.4/"),
    ("libreoffice-wiki-release-7.0.html", "https://wiki.documentfoundation.org/ReleaseNotes/7.0"),
]


def fetch(name: str, url: str) -> None:
    os.makedirs(CACHE, exist_ok=True)
    dest = os.path.join(CACHE, name)
    req = urllib.request.Request(url, headers={"User-Agent": "office-format-facts-fetch/0.1"})
    with urllib.request.urlopen(req, timeout=120) as resp:
        data = resp.read()
    with open(dest, "wb") as f:
        f.write(data)
    digest = hashlib.sha256(data).hexdigest()[:16]
    print(f"OK  {name}  {len(data)} bytes  sha256:{digest}  <- {url}")


def main() -> int:
    for name, url in SOURCES:
        try:
            fetch(name, url)
        except Exception as e:
            print(f"FAIL {name}: {e}", file=sys.stderr)
            return 1
    # Plain-text shards for the similarity gate (HTML stripped, no spec prose copied into pages).
    gate_dir = os.path.join(CACHE, "gate-text")
    os.makedirs(gate_dir, exist_ok=True)
    for name, _ in SOURCES:
        src = os.path.join(CACHE, name)
        if not os.path.isfile(src):
            continue
        raw = open(src, "rb").read().decode("utf-8", errors="ignore")
        # crude strip tags for overlap testing only
        text = []
        in_tag = False
        for ch in raw:
            if ch == "<":
                in_tag = True
                text.append(" ")
            elif ch == ">":
                in_tag = False
            elif not in_tag:
                text.append(ch)
        out = os.path.join(gate_dir, name.replace(".html", ".txt"))
        open(out, "w", encoding="utf-8").write("".join(text))
        print(f"gate-text  {os.path.basename(out)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())