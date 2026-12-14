#!/usr/bin/env python3
"""Run conformance JSON vectors against the reference semantics (mirrors Lean model)."""
from __future__ import annotations

import json
import os
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))

ON = {"true": True, "1": True, "on": True, "false": False, "0": False, "off": False}


def parse_onoff(tok: str):
    return ON.get(tok)


def eval_units(case: dict) -> dict:
    inp = case["input"]
    if "halfPoints" in inp:
        return {"points": inp["halfPoints"] / 2}
    if "token" in inp:
        return {"bool": parse_onoff(inp["token"])}
    if "twips" in inp:
        return {"points": inp["twips"] / 20}
    raise ValueError(inp)


def valid_part(name: str) -> bool:
    if not name.startswith("/") or name.endswith("/") and len(name) > 1:
        return False
    segs = [s for s in name.lstrip("/").split("/") if s != ""]
    if len(segs) != len(name.lstrip("/").split("/")):
        return False
    return all(s and s not in (".", "..") for s in segs) and "//" not in name


def eval_opc(case: dict) -> dict:
    inp = case["input"]
    if "partName" in inp:
        return {"valid": valid_part(inp["partName"])}
    if "ids" in inp:
        ids = inp["ids"]
        return {"uniqueIds": len(ids) == len(set(ids))}
    raise ValueError(inp)


def toggle(a: bool, b: bool) -> bool:
    return a ^ b


def eval_style(case: dict) -> dict:
    inp = case["input"]
    if "directBold" in inp:
        return {"bold": bool(inp["directBold"])}
    return {"bold": toggle(bool(inp.get("paraBold")), bool(inp.get("charBold")))}


def eval_tables(case: dict) -> dict:
    inp = case["input"]
    if "gridSpan" in inp:
        return {"cols": max(int(inp["gridSpan"]), 1)}
    if "spans" in inp:
        return {"slots": sum(max(int(s), 1) for s in inp["spans"])}
    if "vMerge" in inp:
        return {"visible": inp["vMerge"] != "continue"}
    raise ValueError(inp)


def eval_fields(case: dict) -> dict:
    inp = case["input"]
    if "result" in inp:
        return {"text": str(inp["result"])}
    if "pieces" in inp:
        mode = False
        out: list[str] = []
        for piece in inp["pieces"]:
            if piece == "begin":
                mode = False
            elif piece == "separate":
                mode = True
            elif piece == "end":
                break
            elif piece.startswith("instr"):
                continue
            elif piece.startswith("result:"):
                if mode:
                    out.append(piece.split(":", 1)[1])
        return {"text": "".join(out)}
    raise ValueError(inp)


def eval_numbering(case: dict) -> dict:
    inp = case["input"]
    if "baseStart" in inp:
        override = inp.get("overrideStart")
        display = override if override is not None else inp["baseStart"]
        return {"display": display}
    if "levelAttr" in inp:
        return {"ilvl": int(inp["levelAttr"]) - 1}
    if "counter" in inp:
        n = int(inp["counter"])
        return {"value": n, "next": n + 1}
    raise ValueError(inp)


def run_suite(path: str) -> int:
    data = json.load(open(path, encoding="utf-8"))
    suite = data["suite"]
    fails = 0
    for case in data["cases"]:
        if suite == "units":
            got = eval_units(case)
        elif suite == "opc":
            got = eval_opc(case)
        elif suite == "style-resolution":
            got = eval_style(case)
        elif suite == "tables":
            got = eval_tables(case)
        elif suite == "fields":
            got = eval_fields(case)
        elif suite == "numbering":
            got = eval_numbering(case)
        else:
            raise ValueError(suite)
        if got != case["expected"]:
            print(f"FAIL {case['id']}: expected {case['expected']} got {got}")
            fails += 1
        else:
            print(f"OK   {case['id']}")
    return fails


def main() -> int:
    total = 0
    for name in (
        "units.json",
        "opc.json",
        "style-resolution.json",
        "tables.json",
        "fields.json",
        "numbering.json",
    ):
        p = os.path.join(ROOT, "conformance", name)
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