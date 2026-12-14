#!/usr/bin/env python3
"""Reference semantics for conformance JSON (shared by check scripts)."""
from __future__ import annotations

ON = {"true": True, "1": True, "on": True, "false": False, "0": False, "off": False}

CONFORMANCE_FILES = (
    "units.json",
    "opc.json",
    "style-resolution.json",
    "tables.json",
    "fields.json",
    "numbering.json",
)


def parse_onoff(tok: str) -> bool | None:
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


_EVALUATORS = {
    "units": eval_units,
    "opc": eval_opc,
    "style-resolution": eval_style,
    "tables": eval_tables,
    "fields": eval_fields,
    "numbering": eval_numbering,
}


def evaluate(suite: str, case: dict) -> dict:
    fn = _EVALUATORS[suite]
    return fn(case)