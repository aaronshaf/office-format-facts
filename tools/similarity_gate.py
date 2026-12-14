#!/usr/bin/env python3
"""Fail pages/facts/mappings with high n-gram overlap vs spec-cache/gate-text."""
from __future__ import annotations

import glob
import json
import os
import re
import sys
from collections import defaultdict

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
GATE = os.path.join(ROOT, "spec-cache", "gate-text")
PAGES = os.path.join(ROOT, "pages")
FACTS = os.path.join(ROOT, "facts")
MAPPINGS = os.path.join(ROOT, "mappings")

ALLOW_TOKEN = frozenset(
    {
        "http",
        "schemas",
        "openxmlformats",
        "org",
        "wordprocessingml",
        "2006",
        "main",
        "urn",
        "oasis",
        "names",
        "tc",
        "opendocument",
        "xmlns",
        "text",
        "table",
        "style",
        "office",
        "fo",
        "purl",
        "oclc",
        "ooxml",
        "1",
        "0",
        # Standard OPC / ODF MIME-type vocabulary (exact normative identifiers).
        "application",
        "vnd",
        "officedocument",
        "document",
        "styles",
        "numbering",
        "settings",
        "fonttable",
        "theme",
        "relationships",
        "package",
        "xml",
    }
)

# Non-prose metadata keys in facts/mappings JSON: identifiers and enum values
# chosen from a closed vocabulary, never free text. Skipped outside `value`.
SKIP_JSON_KEYS = frozenset(
    {
        "$schema",
        "license",
        "id",
        "kind",
        "confidence",
        "direction",
        "fidelity",
        "viewer_impact",
        "provenance",
    }
)

ALLOW_8GRAM_PHRASES = {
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


def allow_8gram(g: str) -> bool:
    toks = g.split()
    if len(toks) != 8:
        return False
    if g in ALLOW_8GRAM_PHRASES:
        return True
    return all(t in ALLOW_TOKEN for t in toks)


def iter_strings(obj, prefix: str = "", skip_meta: bool = True) -> list[tuple[str, str]]:
    """Yield (path, text) for prose-bearing strings.

    Metadata keys in SKIP_JSON_KEYS are skipped, except beneath a `value` key,
    where every string is checked regardless of its key name.
    """
    out: list[tuple[str, str]] = []
    if isinstance(obj, dict):
        for k, v in obj.items():
            if skip_meta and k in SKIP_JSON_KEYS:
                continue
            out.extend(
                iter_strings(v, f"{prefix}.{k}" if prefix else k, skip_meta and k != "value")
            )
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            out.extend(iter_strings(v, f"{prefix}[{i}]", skip_meta))
    elif isinstance(obj, str) and obj.strip():
        out.append((prefix or "value", obj))
    return out


def collect_targets(only: list[str]) -> list[tuple[str, str]]:
    targets: list[tuple[str, str]] = []
    if only:
        for p in only:
            path = p if os.path.isabs(p) else os.path.join(ROOT, p)
            if not os.path.isfile(path):
                continue
            if path.endswith(".md") and not path.endswith("_generated_inventory.md"):
                md = open(path, encoding="utf-8").read()
                base = os.path.basename(path)
                targets.append((f"{base} [full page]", md))
                targets.append((f"{base} [prose only]", prose_only(md)))
            elif path.endswith(".json"):
                data = json.load(open(path, encoding="utf-8"))
                for field, text in iter_strings(data):
                    targets.append((f"{os.path.basename(path)}:{field}", text))
        return targets

    for f in sorted(glob.glob(os.path.join(PAGES, "*.md"))):
        if f.endswith("_generated_inventory.md"):
            continue
        md = open(f, encoding="utf-8").read()
        base = os.path.basename(f)
        targets.append((f"{base} [full page]", md))
        targets.append((f"{base} [prose only]", prose_only(md)))
    for f in sorted(glob.glob(os.path.join(FACTS, "*.json"))):
        if f.endswith("facts.schema.json"):
            continue
        data = json.load(open(f, encoding="utf-8"))
        for field, text in iter_strings(data):
            targets.append((f"{os.path.basename(f)}:{field}", text))
    for f in sorted(glob.glob(os.path.join(MAPPINGS, "*.json"))):
        data = json.load(open(f, encoding="utf-8"))
        for field, text in iter_strings(data):
            targets.append((f"{os.path.basename(f)}:{field}", text))
    return targets


def gram_at(w: list[str], i: int, n: int) -> str | None:
    if i + n > len(w):
        return None
    return " ".join(w[i : i + n])


def build_target_artifacts(
    targets: list[tuple[str, str]],
) -> tuple[dict[str, list[str]], dict[str, dict[int, set[str]]], dict[str, dict[str, list[int]]]]:
    label_words: dict[str, list[str]] = {}
    ngram_sets: dict[str, dict[int, set[str]]] = {}
    five_positions: dict[str, dict[str, list[int]]] = {}
    for label, text in targets:
        pw = words(text)
        label_words[label] = pw
        ngram_sets[label] = {n: set() for n in NS}
        five_positions[label] = defaultdict(list)
        for n in NS:
            for i in range(len(pw) - n + 1):
                g = " ".join(pw[i : i + n])
                ngram_sets[label][n].add(g)
                if n == 5:
                    five_positions[label][g].append(i)
    return label_words, ngram_sets, five_positions


def build_reverse_index(
    labels: list[str], ngram_sets: dict[str, dict[int, set[str]]]
) -> dict[int, dict[str, list[str]]]:
    rev: dict[int, dict[str, list[str]]] = {n: defaultdict(list) for n in NS}
    for lb in labels:
        for n in NS:
            for g in ngram_sets[lb][n]:
                if n == 8 and allow_8gram(g):
                    continue
                rev[n][g].append(lb)
    return rev


def scan_specs(
    spec_paths: list[str],
    labels: list[str],
    label_words: dict[str, list[str]],
    five_positions: dict[str, dict[str, list[int]]],
    reverse: dict[int, dict[str, list[str]]],
) -> tuple[dict[str, dict[int, set[str]]], dict[str, int], dict[str, str]]:
    seen: dict[str, dict[int, set[str]]] = {lb: {n: set() for n in NS} for lb in labels}
    best_run: dict[str, int] = {lb: 0 for lb in labels}
    best_ex: dict[str, str] = {lb: "" for lb in labels}

    for path in spec_paths:
        sw = words(open(path, encoding="utf-8", errors="ignore").read())
        for j in range(len(sw)):
            for n in NS:
                g = gram_at(sw, j, n)
                if g is None:
                    break
                for lb in reverse[n].get(g, []):
                    seen[lb][n].add(g)
            g5 = gram_at(sw, j, 5)
            if g5 is None:
                continue
            for lb in reverse[5].get(g5, []):
                for i in five_positions[lb].get(g5, []):
                    pw = label_words[lb]
                    k = 0
                    while (
                        i + k < len(pw)
                        and j + k < len(sw)
                        and pw[i + k] == sw[j + k]
                        and k < RUN_MAX + 4
                    ):
                        k += 1
                    if k > best_run[lb]:
                        best_run[lb] = k
                        best_ex[lb] = " ".join(pw[i : i + k])
    return seen, best_run, best_ex


def score_label(
    label: str,
    pw: list[str],
    seen: dict[int, set[str]],
    run_len: int,
    run_ex: str,
) -> dict:
    res: dict = {"label": label, "words": len(pw)}
    for n in NS:
        grams = [gram_at(pw, i, n) for i in range(len(pw) - n + 1)]
        hits_n = sum(1 for g in grams if g and g in seen[n])
        res[f"containment_{n}gram"] = round(hits_n / max(1, len(grams)), 4)
        if n == 8:
            res["sample_8gram_hits"] = sorted(seen[8])[:8]
    res["longest_shared_run_words"] = run_len
    res["longest_shared_run"] = run_ex
    res["gate"] = (
        "PASS"
        if res["containment_8gram"] <= C8_MAX and res["longest_shared_run_words"] <= RUN_MAX
        else "FAIL"
    )
    return res


def main() -> int:
    only: list[str] = []
    args = sys.argv[1:]
    i = 0
    while i < len(args):
        if args[i] == "--only":
            i += 1
            while i < len(args) and not args[i].startswith("--"):
                only.append(args[i])
                i += 1
        else:
            i += 1
    if not os.path.isdir(GATE):
        print("spec-cache/gate-text missing; run: make fetch-specs", file=sys.stderr)
        return 2
    spec_paths = sorted(glob.glob(os.path.join(GATE, "*.txt")))
    if not spec_paths:
        print("empty gate-text corpus", file=sys.stderr)
        return 2
    # A gate run against a partial corpus silently weakens the check, so every
    # declared source must be present (fetch_specs.py is the single source of truth).
    sys.path.insert(0, os.path.dirname(__file__))
    from fetch_specs import SOURCES  # noqa: E402

    missing = [stem for stem, _, _ in SOURCES if not os.path.isfile(os.path.join(GATE, stem))]
    if missing:
        print(f"spec-cache/gate-text incomplete (missing: {', '.join(missing)}); run: make fetch-specs", file=sys.stderr)
        return 2
    targets = collect_targets(only)
    if not targets:
        print("no targets to scan", file=sys.stderr)
        return 2
    labels = [lb for lb, _ in targets]
    label_words, ngram_sets, five_positions = build_target_artifacts(targets)
    reverse = build_reverse_index(labels, ngram_sets)
    seen_grams, best_run, best_ex = scan_specs(
        spec_paths, labels, label_words, five_positions, reverse
    )

    out = {
        "source_corpus": {os.path.basename(p): os.path.getsize(p) for p in spec_paths},
        "thresholds": {"containment_8gram_max": C8_MAX, "longest_shared_run_max": RUN_MAX},
        "results": [],
    }
    max_c8 = 0.0
    max_run = 0
    failed: list[str] = []
    for label, text in targets:
        pw = label_words[label]
        r = score_label(label, pw, seen_grams[label], best_run[label], best_ex[label])
        out["results"].append(r)
        max_c8 = max(max_c8, r["containment_8gram"])
        max_run = max(max_run, r["longest_shared_run_words"])
        print(
            f"{r['gate']}  {r['label'][:56]:56}  c8={r['containment_8gram']:.3f}  run={r['longest_shared_run_words']}"
        )
        if r["gate"] == "FAIL":
            failed.append(r["label"])
    os.makedirs(os.path.join(ROOT, "reports"), exist_ok=True)
    out["summary"] = {"max_containment_8gram": max_c8, "max_longest_shared_run_words": max_run}
    json.dump(out, open(os.path.join(ROOT, "reports", "similarity.json"), "w"), indent=1)
    if failed:
        print(f"FAIL similarity gate: {len(failed)} target(s)", file=sys.stderr)
        for f in failed[:20]:
            print(f"  - {f}", file=sys.stderr)
        return 1
    print(f"PASS similarity (max c8={max_c8}, max run={max_run})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())