#!/usr/bin/env python3
"""Reference semantics for conformance JSON (shared by check scripts)."""
from __future__ import annotations

import math
from typing import Any

ON = {"true": True, "1": True, "on": True, "false": False, "0": False, "off": False}

CONFORMANCE_FILES = (
    "units.json",
    "opc.json",
    "style-resolution.json",
    "tables.json",
    "fields.json",
    "numbering.json",
    "page-layout.json",
    "paragraph-layout.json",
    "links-notes.json",
    "drawings.json",
)


def parse_onoff(tok: str) -> bool | None:
    if tok not in ON:
        return None
    v = ON[tok]
    return bool(v) if tok in {"true", "1", "on", "false", "0", "off"} else v


def _decimal_points_half(hp: int) -> float:
    return hp / 2


def _decimal_points_twips(t: int) -> float:
    return t / 20


def eval_units(case: dict) -> dict:
    inp = case["input"]
    if "halfPoints" in inp:
        return {"points": _decimal_points_half(int(inp["halfPoints"]))}
    if "token" in inp:
        return {"bool": parse_onoff(str(inp["token"]))}
    if "twips" in inp:
        return {"points": _decimal_points_twips(int(inp["twips"]))}
    raise ValueError(inp)


def valid_part(name: str) -> bool:
    if not name.startswith("/"):
        return False
    if name.endswith("/") and len(name) > 1:
        return False
    if "//" in name:
        return False
    segs = name.lstrip("/").split("/")
    return all(s and s not in (".", "..") for s in segs)


def part_names_equivalent(a: str, b: str) -> bool:
    return a.lower() == b.lower()


def eval_opc(case: dict) -> dict:
    inp = case["input"]
    if "partName" in inp:
        return {"valid": valid_part(inp["partName"])}
    if "partA" in inp and "partB" in inp:
        return {"equivalent": part_names_equivalent(inp["partA"], inp["partB"])}
    if "ids" in inp:
        ids = inp["ids"]
        return {"uniqueIds": len(ids) == len(set(ids))}
    raise ValueError(inp)


def toggle(a: bool, b: bool) -> bool:
    return a ^ b


def _resolve_chain(st: dict[str, dict], target: str, fuel: int | None = None) -> dict:
    if fuel is None:
        fuel = len(st) + 1  # one per style plus a missing terminal ancestor

    def go2(sid: str, rem: int, vis: list[str]) -> dict | None:
        if sid in vis:
            return None
        if rem <= 0:
            return None
        node = st.get(sid)
        if node is None:
            return {}
        base: dict = {}
        parent_id = node.get("basedOn")
        if parent_id:
            parent = go2(str(parent_id), rem - 1, vis + [sid])
            if parent is None:
                return None
            base = parent
        out = dict(base)
        if node.get("bold") is not None:
            out["bold"] = node["bold"]
        return out

    res = go2(target, fuel, [])
    return res if res is not None else {}


def eval_style(case: dict) -> dict:
    inp = case["input"]
    if "styles" in inp:
        table = {s["id"]: s for s in inp["styles"]}
        resolved = _resolve_chain(table, str(inp["targetStyle"]))
        return {"bold": bool(resolved.get("bold", False))}
    if "directBold" in inp:
        return {"bold": bool(inp["directBold"])}
    return {"bold": toggle(bool(inp.get("paraBold")), bool(inp.get("charBold")))}


def _vmerge_visible(vmerge: Any) -> bool:
    if vmerge is None:
        return False
    return str(vmerge) != "continue"


def eval_tables(case: dict) -> dict:
    inp = case["input"]
    if "gridSpan" in inp:
        return {"cols": max(int(inp["gridSpan"]), 1)}
    if "spans" in inp:
        return {"slots": sum(max(int(s), 1) for s in inp["spans"])}
    if "vMerge" in inp:
        return {"visible": _vmerge_visible(inp["vMerge"])}
    raise ValueError(inp)


def _parse_complex_pieces(raw: list[str]) -> list[tuple[str, str]]:
    out: list[tuple[str, str]] = []
    for piece in raw:
        if piece in ("begin", "separate", "end"):
            out.append(("marker", piece))
        elif piece.startswith("instr"):
            out.append(("instr", piece))
        elif piece.startswith("result:"):
            out.append(("result", piece.split(":", 1)[1]))
    return out


def _complex_display(pieces: list[str]) -> str:
    stack: list[bool] = []
    acc = ""
    for kind, payload in _parse_complex_pieces(pieces):
        if kind == "marker":
            if payload == "begin":
                stack = [False] + stack
            elif payload == "separate":
                if stack:
                    stack[0] = True
            elif payload == "end":
                if stack:
                    stack = stack[1:]
        elif kind == "result":
            if stack and all(stack):
                acc += payload
    return acc


def eval_fields(case: dict) -> dict:
    inp = case["input"]
    if "result" in inp:
        return {"text": str(inp["result"])}
    if "pieces" in inp:
        return {"text": _complex_display(list(inp["pieces"]))}
    raise ValueError(inp)


def eval_numbering(case: dict) -> dict:
    inp = case["input"]
    if "baseStart" in inp:
        base = int(inp["baseStart"])
        if "overrideStart" in inp and inp["overrideStart"] is not None:
            display = int(inp["overrideStart"])
        else:
            display = base
        return {"display": display}
    if "levelAttr" in inp:
        return {"ilvl": max(int(inp["levelAttr"]) - 1, 0)}
    if "counter" in inp:
        n = int(inp["counter"])
        return {"value": n, "next": n + 1}
    raise ValueError(inp)


def eval_page_layout(case: dict) -> dict:
    inp = case["input"]
    if "widthTwips" in inp:
        cw = max(0, int(inp["widthTwips"]) - (int(inp["marginLeft"]) + int(inp["marginRight"])))
        ch = max(0, int(inp["heightTwips"]) - (int(inp["marginTop"]) + int(inp["marginBottom"])))
        return {"widthTwips": cw, "heightTwips": ch}
    if "evenAndOdd" in inp:
        if inp["titlePg"] and inp["isFirstPage"]:
            slot = "first"
        elif inp["evenAndOdd"] and inp["isEvenPage"]:
            slot = "even"
        else:
            slot = "default"
        return {"slot": slot}
    if "sections" in inp:
        sections = inp["sections"]
        if not sections:
            return {"ownerSection": None}
        slot = str(inp["slot"])
        key = {"first": "hasFirst", "even": "hasEven", "default": "hasDefault"}[slot]
        idx = min(int(inp["sectionIndex"]), len(sections) - 1)
        owner = None
        for i in range(idx, -1, -1):
            if sections[i].get(key):
                owner = i
                break
        return {"ownerSection": owner}
    raise ValueError(inp)


def eval_paragraph_layout(case: dict) -> dict:
    inp = case["input"]
    if "left" in inp:
        left = int(inp["left"])
        first_line = int(inp["firstLine"])
        hanging = int(inp["hanging"])
        x = (left - hanging) if hanging > 0 else (left + first_line)
        return {"firstLineX": x}
    if "lineRule" in inp:
        line = int(inp["line"])
        if inp["lineRule"] == "auto":
            return {"percent": (line * 100) // 240}
        return {"twips": line}
    if "model" in inp:
        after_prev = int(inp["afterPrev"])
        before_curr = int(inp["beforeCurr"])
        if inp["contextual"]:
            return {"gapTwips": 0}
        if inp["model"] == "ooxml":
            return {"gapTwips": max(after_prev, before_curr)}
        return {"gapTwips": after_prev + before_curr}
    if "wmlJc" in inp:
        jc = str(inp["wmlJc"])
        mapping = {
            "both": "justify",
            "distribute": "justify",
            "center": "center",
            "left": "start",
            "start": "start",
            "right": "end",
            "end": "end",
        }
        return {"align": mapping.get(jc)}
    raise ValueError(inp)


def eval_links_notes(case: dict) -> dict:
    inp = case["input"]
    if "relTarget" in inp or "anchor" in inp:
        rel = inp.get("relTarget")
        anchor = inp.get("anchor")
        if rel is not None and anchor is not None:
            href: str | None = f"{rel}#{anchor}"
        elif rel is not None:
            href = str(rel)
        elif anchor is not None:
            href = f"#{anchor}"
        else:
            href = None
        return {"href": href}
    if "bookmarkName" in inp:
        return {"internal": str(inp["bookmarkName"]).startswith("_")}
    if "noteType" in inp:
        nt = inp["noteType"]
        return {"visible": nt not in ("separator", "continuationSeparator", "continuationNotice")}
    if "restart" in inp:
        restart = str(inp["restart"])
        start_at = int(inp["startAt"])
        current = int(inp["current"])
        new_page = bool(inp["newPage"])
        new_sect = bool(inp["newSect"])
        if restart == "continuous":
            nxt = current + 1
        elif restart == "eachSect":
            nxt = start_at if new_sect else current + 1
        elif restart == "eachPage":
            nxt = start_at if (new_page or new_sect) else current + 1
        else:
            raise ValueError(inp)
        return {"next": nxt}
    raise ValueError(inp)


def eval_drawings(case: dict) -> dict:
    inp = case["input"]
    if "emu" in inp:
        return {"px": (int(inp["emu"]) * int(inp["dpi"])) // 914400}
    if "total" in inp:
        total = int(inp["total"])
        crop = int(inp["leftPct1000"]) + int(inp["rightPct1000"])
        if crop >= 100000:
            return {"extent": 0}
        return {"extent": (total * (100000 - crop)) // 100000}
    if "wmlWrap" in inp:
        wmap = {
            "wrapNone": "run-through",
            "wrapSquare": "parallel",
            "wrapTopAndBottom": "none",
            "wrapTight": "dynamic",
            "wrapThrough": "dynamic",
        }
        return {"odfWrap": wmap.get(str(inp["wmlWrap"]))}
    if "wmlAnchor" in inp:
        amap = {"inline": "as-char", "anchor": "paragraph"}
        return {"odfAnchor": amap.get(str(inp["wmlAnchor"]))}
    raise ValueError(inp)


_EVALUATORS = {
    "units": eval_units,
    "opc": eval_opc,
    "style-resolution": eval_style,
    "tables": eval_tables,
    "fields": eval_fields,
    "numbering": eval_numbering,
    "page-layout": eval_page_layout,
    "paragraph-layout": eval_paragraph_layout,
    "links-notes": eval_links_notes,
    "drawings": eval_drawings,
}


def evaluate(suite: str, case: dict) -> dict:
    fn = _EVALUATORS[suite]
    return fn(case)


def values_equal(a: Any, b: Any) -> bool:
    if a is None and b is None:
        return True
    if isinstance(a, bool) and isinstance(b, bool):
        return a == b
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        return math.isclose(float(a), float(b), rel_tol=0, abs_tol=1e-9)
    if type(a) is not type(b):
        if isinstance(a, (int, float)) and isinstance(b, (int, float)):
            return math.isclose(float(a), float(b), rel_tol=0, abs_tol=1e-9)
        return False
    if isinstance(a, dict):
        if set(a.keys()) != set(b.keys()):
            return False
        return all(values_equal(a[k], b[k]) for k in a)
    if isinstance(a, list):
        if len(a) != len(b):
            return False
        return all(values_equal(x, y) for x, y in zip(a, b))
    return a == b