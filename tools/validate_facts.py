#!/usr/bin/env python3
"""Validate facts/*.json against facts/facts.schema.json."""
from __future__ import annotations

import glob
import json
import os
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))


def validate_path(schema: dict, path: str) -> None:
    if path.endswith("facts.schema.json"):
        return
    data = json.load(open(path, encoding="utf-8"))
    import jsonschema

    jsonschema.validate(data, schema)
    print(f"OK  {os.path.relpath(path, ROOT)}")


def main() -> int:
    try:
        import jsonschema
    except ImportError:
        print("install jsonschema: pip install jsonschema", file=sys.stderr)
        return 2
    schema = json.load(open(os.path.join(ROOT, "facts", "facts.schema.json"), encoding="utf-8"))
    args = [a for a in sys.argv[1:] if not a.startswith("-")]
    paths = args if args else sorted(glob.glob(os.path.join(ROOT, "facts", "*.json")))
    ok = 0
    for path in paths:
        if path.endswith("facts.schema.json"):
            continue
        if not os.path.isabs(path):
            path = os.path.join(ROOT, path)
        if not os.path.isfile(path):
            print(f"skip missing {path}", file=sys.stderr)
            continue
        validate_path(schema, path)
        ok += 1
    print(f"validated {ok} fact file(s)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())