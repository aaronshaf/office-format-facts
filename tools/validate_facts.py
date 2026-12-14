#!/usr/bin/env python3
"""Validate facts/*.json, mappings/*.json, and pages/*.md cross-references."""
from __future__ import annotations

import glob
import json
import os
import re
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
sys.path.insert(0, os.path.dirname(__file__))
from conformance_reference import CONFORMANCE_FILES  # noqa: E402


def parse_frontmatter(path: str) -> dict:
    """Parse YAML-style frontmatter at top of a Markdown page without external deps."""
    with open(path, encoding="utf-8") as fh:
        text = fh.read()
    m = re.match(r"^---\n(.*?)\n---(?:\n|$)", text, re.S)
    if not m:
        raise ValueError(f"{os.path.relpath(path, ROOT)}: missing YAML frontmatter")
    raw = m.group(1)
    try:
        import yaml  # type: ignore

        data = yaml.safe_load(raw)
        if not isinstance(data, dict):
            raise ValueError(f"{os.path.relpath(path, ROOT)}: frontmatter is not a mapping")
        return data
    except ImportError:
        pass

    result: dict = {}
    lines = raw.splitlines()
    i = 0
    while i < len(lines):
        line = lines[i].strip()
        i += 1
        if not line or line.startswith("#"):
            continue
        if ":" not in line:
            raise ValueError(f"{os.path.relpath(path, ROOT)}: malformed frontmatter line: {line!r}")
        key, val = line.split(":", 1)
        key = key.strip()
        val = val.strip()
        if not val:
            items: list[str] = []
            while i < len(lines) and lines[i].lstrip().startswith("- "):
                item = lines[i].lstrip()[2:].strip()
                if (item.startswith('"') and item.endswith('"')) or (item.startswith("'") and item.endswith("'")):
                    item = item[1:-1]
                items.append(item)
                i += 1
            result[key] = items
        elif val.startswith("[") or val.startswith("{") or val.startswith('"'):
            result[key] = json.loads(val)
        elif val.startswith("'") and val.endswith("'"):
            result[key] = val[1:-1]
        else:
            result[key] = val
    return result


def load_all_facts() -> tuple[dict[str, str], dict[str, dict]]:
    """Load all fact files and return (id -> relpath, relpath -> parsed json)."""
    fact_files = sorted(
        p for p in glob.glob(os.path.join(ROOT, "facts", "*.json"))
        if not p.endswith("facts.schema.json")
    )
    id_owners: dict[str, str] = {}
    fact_set_owners: dict[str, str] = {}
    loaded: dict[str, dict] = {}
    errors: list[str] = []
    for path in fact_files:
        rel = os.path.relpath(path, ROOT)
        data = json.load(open(path, encoding="utf-8"))
        loaded[rel] = data
        fset = data.get("fact_set")
        if fset:
            if fset in fact_set_owners:
                errors.append(f"duplicate fact_set {fset!r} in {rel} (already in {fact_set_owners[fset]})")
            else:
                fact_set_owners[fset] = rel
        for fact in data.get("facts", []):
            fid = fact.get("id")
            if not fid:
                continue
            if fid in id_owners:
                errors.append(f"duplicate fact id {fid!r} in {rel} (already in {id_owners[fid]})")
            else:
                id_owners[fid] = rel
    if errors:
        raise ValueError("; ".join(errors))
    return id_owners, loaded


def check_fact_data(data: dict, schema: dict, rel: str, jsonschema_mod: object) -> None:
    jsonschema_mod.validate(data, schema)
    for fact in data.get("facts", []):
        if fact.get("confidence") == "observed-in-Word":
            provs = fact.get("provenance", [])
            if not any(p.get("spec") == "observation" for p in provs):
                raise ValueError(
                    f"{rel}: fact {fact.get('id')!r} has confidence 'observed-in-Word' "
                    "without a provenance entry with spec == 'observation'"
                )


def check_page_frontmatter(path: str, known_fact_ids: set[str]) -> tuple[str, set[str]]:
    rel = os.path.relpath(path, ROOT)
    fm = parse_frontmatter(path)
    if "license" in fm:
        raise ValueError(f"{rel}: per-file frontmatter 'license' is disallowed (see README/LICENSE)")
    for req in ("id", "title", "format", "written_from"):
        val = fm.get(req)
        if not isinstance(val, str) or not val.strip():
            raise ValueError(f"{rel}: frontmatter {req!r} must be a non-empty string")
    referenced: set[str] = set()
    facts_list = fm.get("facts", [])
    if not isinstance(facts_list, list) or not facts_list:
        raise ValueError(f"{rel}: frontmatter 'facts' must be a non-empty list")
    for fid in facts_list:
        if fid not in known_fact_ids:
            raise ValueError(f"{rel}: unknown fact id {fid!r} in frontmatter")
        referenced.add(fid)
    tests_list = fm.get("tests", [])
    if not isinstance(tests_list, list):
        raise ValueError(f"{rel}: frontmatter 'tests' must be a list")
    for test_rel in tests_list:
        test_abs = os.path.join(ROOT, test_rel)
        if not os.path.isfile(test_abs):
            raise ValueError(f"{rel}: test path does not exist on disk: {test_rel}")
    return str(fm["id"]), referenced


def check_conformance_suites() -> int:
    cdir = os.path.join(ROOT, "conformance")
    actual = sorted(
        f for f in os.listdir(cdir)
        if f.endswith(".json") and os.path.isfile(os.path.join(cdir, f))
    )
    if set(actual) != set(CONFORMANCE_FILES):
        missing = sorted(set(CONFORMANCE_FILES) - set(actual))
        extra = sorted(set(actual) - set(CONFORMANCE_FILES))
        raise ValueError(
            f"conformance/ files out of sync with CONFORMANCE_FILES: missing={missing}, extra={extra}"
        )
    for fname in actual:
        rel = os.path.join("conformance", fname)
        data = json.load(open(os.path.join(cdir, fname), encoding="utf-8"))
        if not isinstance(data, dict):
            raise ValueError(f"{rel}: root must be an object")
        if "license" in data:
            raise ValueError(f"{rel}: per-file 'license' field is disallowed (see README/LICENSE)")
        if set(data.keys()) != {"suite", "source", "cases"}:
            raise ValueError(f"{rel}: unexpected keys {sorted(data.keys())}")
        if not isinstance(data["suite"], str) or not data["suite"].strip():
            raise ValueError(f"{rel}: 'suite' must be a non-empty string")
        if not isinstance(data["source"], str) or not data["source"].strip():
            raise ValueError(f"{rel}: 'source' must be a non-empty string")
        cases = data["cases"]
        if not isinstance(cases, list) or not cases:
            raise ValueError(f"{rel}: 'cases' must be a non-empty list")
        seen_ids: set[str] = set()
        for case in cases:
            if not isinstance(case, dict) or set(case.keys()) != {"id", "input", "expected"}:
                raise ValueError(f"{rel}: malformed case entry {case!r}")
            cid = case["id"]
            if not isinstance(cid, str) or not cid.strip():
                raise ValueError(f"{rel}: empty case id")
            if cid in seen_ids:
                raise ValueError(f"{rel}: duplicate case id {cid!r}")
            seen_ids.add(cid)
    return len(actual)


def check_corpus_links(loaded_facts: dict[str, dict], tested_paths: set[str]) -> int:
    """Corpus fixtures must be referenced by a page, and corpus provenance refs must resolve.

    Fixtures named alloy-* are generated from formal/alloy models and need no page.
    Returns the number of fixtures checked.
    """
    patterns = (
        "corpus/docx/*.docx",
        "corpus/odt/*.odt",
        "corpus/xlsx/*.xlsx",
        "corpus/ods/*.ods",
        "corpus/pptx/*.pptx",
        "corpus/odp/*.odp",
    )
    fixtures = sorted(
        os.path.relpath(p, ROOT)
        for pattern in patterns
        for p in glob.glob(os.path.join(ROOT, pattern))
    )
    stems = {os.path.splitext(os.path.basename(f))[0] for f in fixtures}
    orphans = [
        f for f in fixtures
        if not os.path.basename(f).startswith("alloy-") and f not in tested_paths
    ]
    if orphans:
        raise ValueError(f"orphaned corpus fixtures not listed in any page 'tests:': {orphans}")
    for rel, data in sorted(loaded_facts.items()):
        for fact in data.get("facts", []):
            for prov in fact.get("provenance", []):
                if prov.get("spec") != "corpus":
                    continue
                for tok in re.findall(r"\b[tsp]\d\d-[A-Za-z0-9-]+", prov.get("ref", "")):
                    if tok not in stems:
                        raise ValueError(
                            f"{rel}: fact {fact.get('id')!r} cites unknown corpus fixture {tok!r}"
                        )
    return len(fixtures)


def main() -> int:
    try:
        import jsonschema
    except ImportError:
        print("install jsonschema: pip install jsonschema", file=sys.stderr)
        return 2

    fact_schema = json.load(open(os.path.join(ROOT, "facts", "facts.schema.json"), encoding="utf-8"))
    mapping_schema = json.load(open(os.path.join(ROOT, "mappings", "mappings.schema.json"), encoding="utf-8"))

    raw_args = sys.argv[1:]
    run_all = "--all" in raw_args
    args = [a for a in raw_args if not a.startswith("-")]

    id_owners, loaded_facts = load_all_facts()
    known_fact_ids = set(id_owners.keys())

    if args and not run_all:
        ok_facts = 0
        ok_mappings = 0
        ok_pages = 0
        for arg in args:
            path = arg if os.path.isabs(arg) else os.path.join(ROOT, arg)
            rel = os.path.relpath(path, ROOT)
            if not os.path.isfile(path):
                print(f"skip missing {rel}", file=sys.stderr)
                continue
            if rel.startswith("facts" + os.sep) and rel.endswith(".json"):
                if rel.endswith("facts.schema.json"):
                    continue
                data = loaded_facts.get(rel) or json.load(open(path, encoding="utf-8"))
                check_fact_data(data, fact_schema, rel, jsonschema)
                print(f"OK  {rel}")
                ok_facts += 1
            elif rel.startswith("mappings" + os.sep) and rel.endswith(".json"):
                if rel.endswith("mappings.schema.json"):
                    continue
                data = json.load(open(path, encoding="utf-8"))
                jsonschema.validate(data, mapping_schema)
                print(f"OK  {rel}")
                ok_mappings += 1
            elif rel.startswith("pages" + os.sep) and rel.endswith(".md"):
                if os.path.basename(rel) == "_generated_inventory.md":
                    continue
                check_page_frontmatter(path, known_fact_ids)
                print(f"OK  {rel}")
                ok_pages += 1
        print(f"validated {ok_facts} fact, {ok_mappings} mapping, {ok_pages} page file(s)")
        return 0

    # Full-repo validation
    for rel, data in sorted(loaded_facts.items()):
        check_fact_data(data, fact_schema, rel, jsonschema)
        print(f"OK  {rel}")

    mapping_files = sorted(
        p for p in glob.glob(os.path.join(ROOT, "mappings", "*.json"))
        if not p.endswith("mappings.schema.json")
    )
    seen_mappings: dict[str, str] = {}
    for path in mapping_files:
        rel = os.path.relpath(path, ROOT)
        data = json.load(open(path, encoding="utf-8"))
        jsonschema.validate(data, mapping_schema)
        mname = data["mapping"]
        if mname in seen_mappings:
            raise ValueError(f"duplicate mapping name {mname!r} in {rel} (already in {seen_mappings[mname]})")
        seen_mappings[mname] = rel
        print(f"OK  {rel}")

    page_files = sorted(
        p for p in glob.glob(os.path.join(ROOT, "pages", "*.md"))
        if os.path.basename(p) != "_generated_inventory.md"
    )
    covered_fact_ids: set[str] = set()
    tested_paths: set[str] = set()
    seen_page_ids: dict[str, str] = {}
    for path in page_files:
        rel = os.path.relpath(path, ROOT)
        page_id, refs = check_page_frontmatter(path, known_fact_ids)
        if page_id in seen_page_ids:
            raise ValueError(f"duplicate page id {page_id!r} in {rel} (already in {seen_page_ids[page_id]})")
        seen_page_ids[page_id] = rel
        covered_fact_ids |= refs
        tested_paths.update(parse_frontmatter(path).get("tests", []))
        print(f"OK  {rel}")

    orphaned = sorted(known_fact_ids - covered_fact_ids)
    if orphaned:
        raise ValueError(f"orphaned fact IDs not referenced in any page frontmatter: {orphaned}")

    fixture_count = check_corpus_links(loaded_facts, tested_paths)
    suite_count = check_conformance_suites()

    print(
        f"validated {len(loaded_facts)} fact file(s) ({len(known_fact_ids)} unique facts), "
        f"{len(mapping_files)} mapping file(s), {len(page_files)} page(s), "
        f"{suite_count} conformance suite(s), {fixture_count} corpus fixture(s), 0 orphans"
    )
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except ValueError as exc:
        print(f"FAIL: {exc}", file=sys.stderr)
        raise SystemExit(1)
