#!/usr/bin/env python3
"""Fail pages with >2% 8-word shingle overlap or any 13+ word shared run vs spec-cache/gate-text."""
from __future__ import annotations

import glob
import json
import os
import re
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
GATE = os.path.join(ROOT, "spec-cache", "gate-text")
PAGES = os.path.join(ROOT, "pages")

ALLOW_8GRAM = {
    "http schemas openxmlformats org",
    "urn oasis names tc",
    "wordprocessingml 2006 main",
    "opendocument xmlns text",
    "style font weight asian",
    "style font size complex",
}

NS = [5, 8, 12]
RUN_MAX = 12
C8_MAX = 0.02


def words(t: str) -> list[str]:
    return re.findall(r"[a-z0-9]+(?:[:'][a-z0-9]+)*", t.lower())


def prose_only(md: str) -> str:
    md = re.sub(r"^---.*?---", "", md, flags=re.S)
    md = re.sub(r"```.*?```", "", md, flags=re.S)
    md = re.sub(r"`[^`]*`", " ", md)
    return md


def load_corpus() -> dict[str, list[str]]:
    out: dict[str, list[str]] = {}
    for f in sorted(glob.glob(os.path.join(GATE, "*.txt"))):
        out[os.path.basename(f)] = words(open(f, encoding="utf-8", errors="ignore").read())
    return out


def build_index(src_words: dict[str, list[str]]) -> dict[int, set[int]]:
    index: dict[int, set[int]] = {n: set() for n in NS}
    for w in src_words.values():
        for n in NS:
            s = index[n]
            for i in range(len(w) - n + 1):
                s.add(hash(" ".join(w[i : i + n])))
    return index


def longest_run(pw: list[str], src_words: dict[str, list[str]], index: dict[int, set]) -> tuple[int, str]:
    best, ex = 0, ""
    k = 5
    while k <= 40:
        if k not in index:
            index[k] = set()
            for w in src_words.values():
                for i in range(len(w) - k + 1):
                    index[k].add(hash(" ".join(w[i : i + k])))
        found = None
        for i in range(len(pw) - k + 1):
            g = " ".join(pw[i : i + k])
            if hash(g) in index[k]:
                found = g
                break
        if found:
            best, ex = k, found
            k += 1
        else:
            break
    return best, ex


def score(text: str, label: str, index: dict[int, set], src_words: dict[str, list[str]]) -> dict:
    pw = words(text)
    res: dict = {"label": label, "words": len(pw)}
    for n in NS:
        grams = [" ".join(pw[i : i + n]) for i in range(len(pw) - n + 1)]
        hits = [g for g in grams if hash(g) in index[n] and g not in ALLOW_8GRAM]
        res[f"containment_{n}gram"] = round(len(hits) / max(1, len(grams)), 4)
        if n == 8:
            res["sample_8gram_hits"] = sorted(set(hits))[:8]
    run, ex = longest_run(pw, src_words, index)
    res["longest_shared_run_words"] = run
    res["longest_shared_run"] = ex
    res["gate"] = (
        "PASS"
        if res["containment_8gram"] <= C8_MAX and res["longest_shared_run_words"] <= RUN_MAX
        else "FAIL"
    )
    return res


def main() -> int:
    only = []
    args = sys.argv[1:]
    i = 0
    while i < len(args):
        if args[i] == "--only" and i + 1 < len(args):
            only.append(args[i + 1])
            i += 2
        else:
            i += 1
    if not os.path.isdir(GATE):
        print("spec-cache/gate-text missing; run: make fetch-specs", file=sys.stderr)
        return 2
    src_words = load_corpus()
    if not src_words:
        print("empty gate-text corpus", file=sys.stderr)
        return 2
    index = build_index(src_words)
    out = {
        "source_corpus": {k: len(v) for k, v in src_words.items()},
        "thresholds": {"containment_8gram_max": C8_MAX, "longest_shared_run_max": RUN_MAX},
        "results": [],
    }
    max_c8 = 0.0
    max_run = 0
    if only:
        page_files = [os.path.join(PAGES, os.path.basename(p)) for p in only]
    else:
        page_files = sorted(glob.glob(os.path.join(PAGES, "*.md")))
    for f in page_files:
        if not os.path.isfile(f):
            continue
        if f.endswith("_generated_inventory.md"):
            continue
        md = open(f, encoding="utf-8").read()
        for label, body in [
            (os.path.basename(f) + " [full page]", md),
            (os.path.basename(f) + " [prose only]", prose_only(md)),
        ]:
            r = score(body, label, index, src_words)
            out["results"].append(r)
            max_c8 = max(max_c8, r["containment_8gram"])
            max_run = max(max_run, r["longest_shared_run_words"])
            print(
                f"{r['gate']}  {r['label'][:56]:56}  c8={r['containment_8gram']:.3f}  run={r['longest_shared_run_words']}"
            )
    os.makedirs(os.path.join(ROOT, "reports"), exist_ok=True)
    out["summary"] = {"max_containment_8gram": max_c8, "max_longest_shared_run_words": max_run}
    json.dump(out, open(os.path.join(ROOT, "reports", "similarity.json"), "w"), indent=1)
    failed = [r for r in out["results"] if r["gate"] == "FAIL"]
    if failed:
        print(f"FAIL similarity gate: {len(failed)} page(s)", file=sys.stderr)
        return 1
    print(f"PASS similarity (max c8={max_c8}, max run={max_run})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())