#!/usr/bin/env python3
"""Emit a stub pages/_generated_inventory.md listing facts coverage (writers keep prose hand-authored)."""
from __future__ import annotations

import glob
import hashlib
import json
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))


def inventory_digest() -> str:
    parts: list[str] = []
    for path in sorted(glob.glob(os.path.join(ROOT, "facts", "*.json"))):
        if path.endswith("facts.schema.json"):
            continue
        with open(path, "rb") as fh:
            parts.append(fh.read())
    return hashlib.sha256(b"".join(parts)).hexdigest()[:12]


def main() -> None:
    lines = [
        "# Generated inventory (do not edit)",
        "",
        f"facts-digest: {inventory_digest()}",
        "",
        "| fact_set | facts |",
        "|---|---:|",
    ]
    for path in sorted(glob.glob(os.path.join(ROOT, "facts", "*.json"))):
        if path.endswith("facts.schema.json"):
            continue
        data = json.load(open(path, encoding="utf-8"))
        lines.append(f"| {data.get('fact_set','?')} | {len(data.get('facts',[]))} |")
    out = os.path.join(ROOT, "pages", "_generated_inventory.md")
    open(out, "w", encoding="utf-8").write("\n".join(lines) + "\n")
    print(f"wrote {out}")


if __name__ == "__main__":
    main()