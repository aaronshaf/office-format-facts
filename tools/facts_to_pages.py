#!/usr/bin/env python3
"""Emit deterministic pages/_generated_inventory.md and observations/word-pending.md."""
from __future__ import annotations

import glob
import hashlib
import json
import os
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
sys.path.insert(0, os.path.dirname(__file__))
from validate_facts import parse_frontmatter  # noqa: E402


def inventory_digest() -> str:
    parts: list[str] = []
    for path in sorted(glob.glob(os.path.join(ROOT, "facts", "*.json"))):
        if path.endswith("facts.schema.json"):
            continue
        with open(path, "rb") as fh:
            parts.append(fh.read())
    return hashlib.sha256(b"".join(parts)).hexdigest()[:12]


def parse_page_links() -> dict[str, list[str]]:
    """Map fact_id -> sorted list of linked corpus test paths from pages/*.md."""
    fact_tests: dict[str, set[str]] = {}
    for path in sorted(glob.glob(os.path.join(ROOT, "pages", "*.md"))):
        if os.path.basename(path) == "_generated_inventory.md":
            continue
        fm = parse_frontmatter(path)
        facts = fm.get("facts", [])
        tests = fm.get("tests", [])
        for fid in facts:
            bucket = fact_tests.setdefault(fid, set())
            bucket.update(tests)
    return {k: sorted(v) for k, v in fact_tests.items()}


def format_subject(subject: str | list[str]) -> str:
    if isinstance(subject, list):
        return ", ".join(subject)
    return str(subject)


def write_inventory() -> None:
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
        lines.append(f"| {data.get('fact_set', '?')} | {len(data.get('facts', []))} |")
    out = os.path.join(ROOT, "pages", "_generated_inventory.md")
    with open(out, "w", encoding="utf-8") as fh:
        fh.write("\n".join(lines) + "\n")
    print(f"wrote {out}")


def write_word_pending() -> None:
    fact_tests = parse_page_links()
    rows: list[tuple[str, str, str, str, str]] = []
    for path in sorted(glob.glob(os.path.join(ROOT, "facts", "*.json"))):
        if path.endswith("facts.schema.json"):
            continue
        data = json.load(open(path, encoding="utf-8"))
        fact_set = data.get("fact_set", "?")
        for fact in data.get("facts", []):
            needs = fact.get("needs")
            if not needs:
                continue
            fid = fact["id"]
            subj = format_subject(fact.get("subject", ""))
            tests = ", ".join(f"`{t}`" for t in fact_tests.get(fid, [])) or "—"
            rows.append((fid, fact_set, subj, needs, tests))

    lines = [
        "# Pending Microsoft Word observations (do not edit)",
        "",
        "Generated from `facts/*.json` entries with `needs` and linked page `tests:`.",
        "",
        "| Fact ID | Fact Set | Subject | Needs | Linked Corpus Tests | Word build | Observed result |",
        "|---|---|---|---|---|---|---|",
    ]
    for fid, fact_set, subj, needs, tests in rows:
        lines.append(f"| `{fid}` | `{fact_set}` | `{subj}` | {needs} | {tests} |  |  |")

    out_dir = os.path.join(ROOT, "observations")
    os.makedirs(out_dir, exist_ok=True)
    out = os.path.join(out_dir, "word-pending.md")
    with open(out, "w", encoding="utf-8") as fh:
        fh.write("\n".join(lines) + "\n")
    print(f"wrote {out}")


def main() -> None:
    write_inventory()
    write_word_pending()


if __name__ == "__main__":
    main()
