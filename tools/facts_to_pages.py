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
    fact_rows: list[tuple[str, int, int, int, int, int]] = []
    total_facts = 0
    total_pending = 0
    for path in sorted(glob.glob(os.path.join(ROOT, "facts", "*.json"))):
        if path.endswith("facts.schema.json"):
            continue
        data = json.load(open(path, encoding="utf-8"))
        facts = data.get("facts", [])
        spec_n = sum(1 for f in facts if f.get("confidence") == "spec-stated")
        obs_n = sum(
            1 for f in facts
            if f.get("confidence") in ("observed-in-LibreOffice", "observed-in-Word")
        )
        inf_n = sum(1 for f in facts if f.get("confidence") == "inferred")
        pend_n = sum(1 for f in facts if f.get("needs"))
        fact_rows.append((data.get("fact_set", "?"), len(facts), spec_n, obs_n, inf_n, pend_n))
        total_facts += len(facts)
        total_pending += pend_n

    mappings_n = len(
        [p for p in glob.glob(os.path.join(ROOT, "mappings", "*.json")) if not p.endswith("mappings.schema.json")]
    )
    pages_n = len(
        [p for p in glob.glob(os.path.join(ROOT, "pages", "*.md")) if os.path.basename(p) != "_generated_inventory.md"]
    )
    suite_paths = sorted(glob.glob(os.path.join(ROOT, "conformance", "*.json")))
    cases_n = sum(len(json.load(open(p, encoding="utf-8")).get("cases", [])) for p in suite_paths)
    alloy_n = len(glob.glob(os.path.join(ROOT, "formal", "alloy", "*.als")))
    corpus_globs = (
        "corpus/docx/*.docx",
        "corpus/odt/*.odt",
        "corpus/xlsx/*.xlsx",
        "corpus/ods/*.ods",
        "corpus/pptx/*.pptx",
        "corpus/odp/*.odp",
    )
    all_corpus = [
        os.path.basename(p)
        for pat in corpus_globs
        for p in glob.glob(os.path.join(ROOT, pat))
    ]
    alloy_corpus_n = sum(1 for name in all_corpus if name.startswith("alloy-"))
    paired_corpus_n = len(all_corpus) - alloy_corpus_n

    lines = [
        "# Generated inventory (do not edit)",
        "",
        f"facts-digest: {inventory_digest()}",
        "",
        "## Repository totals",
        "",
        "| Metric | Count |",
        "|---|---:|",
        f"| Fact sets | {len(fact_rows)} |",
        f"| Unique facts | {total_facts} |",
        f"| Mappings | {mappings_n} |",
        f"| Pages | {pages_n} |",
        f"| Conformance suites | {len(suite_paths)} |",
        f"| Conformance cases | {cases_n} |",
        f"| Alloy models | {alloy_n} |",
        f"| Corpus fixtures (paired) | {paired_corpus_n} |",
        f"| Corpus fixtures (Alloy) | {alloy_corpus_n} |",
        f"| Word-pending facts | {total_pending} |",
        "",
        "## Fact sets",
        "",
        "| fact_set | facts | spec-stated | observed | inferred | word-pending |",
        "|---|---:|---:|---:|---:|---:|",
    ]
    for fset, cnt, spec_n, obs_n, inf_n, pend_n in fact_rows:
        lines.append(f"| {fset} | {cnt} | {spec_n} | {obs_n} | {inf_n} | {pend_n} |")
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
