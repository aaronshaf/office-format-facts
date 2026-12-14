#!/usr/bin/env python3
"""Run conformance JSON vectors against the reference semantics (mirrors Lean model)."""
from __future__ import annotations

import json
import os
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
sys.path.insert(0, os.path.dirname(__file__))

from conformance_reference import CONFORMANCE_FILES, evaluate, values_equal  # noqa: E402


def run_suite(path: str) -> int:
    data = json.load(open(path, encoding="utf-8"))
    suite = data["suite"]
    fails = 0
    for case in data["cases"]:
        got = evaluate(suite, case)
        if not values_equal(got, case["expected"]):
            print(f"FAIL {case['id']}: expected {case['expected']} got {got}")
            fails += 1
        else:
            print(f"OK   {case['id']}")
    return fails


def main() -> int:
    cdir = os.path.join(ROOT, "conformance")
    actual = sorted(
        f for f in os.listdir(cdir)
        if f.endswith(".json") and os.path.isfile(os.path.join(cdir, f))
    )
    if set(actual) != set(CONFORMANCE_FILES):
        print(
            f"conformance/ suite mismatch: disk={actual} reference={list(CONFORMANCE_FILES)}",
            file=sys.stderr,
        )
        return 2
    total = 0
    for name in CONFORMANCE_FILES:
        p = os.path.join(cdir, name)
        if not os.path.isfile(p):
            print(f"missing {p}", file=sys.stderr)
            return 2
        total += run_suite(p)
    if total:
        print(f"{total} conformance failures", file=sys.stderr)
        return 1
    print("all conformance vectors passed")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())