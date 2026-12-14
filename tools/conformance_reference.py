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
    "decorations-borders.json",
    "revisions-comments.json",
    "tabs-breaks.json",
    "fonts-scripts.json",
    "columns-bidi-sdt.json",
    "spreadsheet-cells.json",
    "presentation-slides.json",
    "tables-advanced.json",
    "settings-metadata.json",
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


_HIGHLIGHT_HEX = {
    "yellow": "#FFFF00",
    "green": "#00FF00",
    "cyan": "#00FFFF",
    "magenta": "#FF00FF",
    "blue": "#0000FF",
    "red": "#FF0000",
    "darkBlue": "#000080",
    "darkCyan": "#008080",
    "darkGreen": "#008000",
    "darkMagenta": "#800080",
    "darkRed": "#800000",
    "darkYellow": "#808000",
    "darkGray": "#808080",
    "lightGray": "#C0C0C0",
    "black": "#000000",
    "white": "#FFFFFF",
}


def _normalize_ooxml_color(val: Any) -> str | None:
    if val is None:
        return None
    s = str(val)
    if s == "auto" or len(s) != 6:
        return None
    if not all(c in "0123456789abcdefABCDEF" for c in s):
        return None
    return "#" + s.upper()


def eval_decorations_borders(case: dict) -> dict:
    inp = case["input"]
    if "borderEighths" in inp:
        e = int(inp["borderEighths"])
        return {"eighths": 0 if e == 0 else max(2, min(96, e))}
    if "eighthsToPt" in inp:
        return {"points": int(inp["eighthsToPt"]) / 8}
    if "ooxmlColor" in inp:
        return {"css": _normalize_ooxml_color(inp["ooxmlColor"])}
    if "highlight" in inp or "shdFill" in inp:
        hl = inp.get("highlight")
        c = _HIGHLIGHT_HEX.get(str(hl)) if hl is not None else None
        if c is None:
            c = _normalize_ooxml_color(inp.get("shdFill"))
        return {"bg": c}
    if "directBorder" in inp or "inheritedBorder" in inp:
        direct = inp.get("directBorder")
        inh = inp.get("inheritedBorder")
        if direct in ("nil", "none"):
            border = None
        elif direct is not None:
            border = str(direct)
        else:
            border = inh
        return {"border": border}
    if "wmlVertAlign" in inp:
        vmap = {
            "superscript": "super 58%",
            "subscript": "sub 58%",
            "baseline": "0% 100%",
        }
        return {"odfTextPosition": vmap.get(str(inp["wmlVertAlign"]))}
    raise ValueError(inp)


def eval_revisions_comments(case: dict) -> dict:
    inp = case["input"]
    if "mode" in inp and "pieces" in inp:
        mode = str(inp["mode"])
        out = []
        for p in inp["pieces"]:
            kind = p["kind"]
            txt = p["text"]
            if kind == "plain":
                out.append(txt)
            elif kind == "ins" and mode in ("final", "allMarkup"):
                out.append(txt)
            elif kind == "del" and mode in ("original", "allMarkup"):
                out.append(txt)
        return {"text": "".join(out)}
    if "starts" in inp and "ends" in inp and "cid" in inp:
        cid = int(inp["cid"])
        return {"balanced": (cid in inp["starts"]) and (cid in inp["ends"])}
    raise ValueError(inp)


def eval_tabs_breaks(case: dict) -> dict:
    inp = case["input"]
    if "inherited" in inp:
        cleared = set(int(x) for x in inp["cleared"])
        stops = [int(x) for x in inp["inherited"] if int(x) not in cleared] + [int(x) for x in inp["custom"]]
        cur = int(inp["currentX"])
        step = int(inp["defaultStep"])
        above = [s for s in stops if s > cur]
        nxt = min(above) if above else (cur if step == 0 else ((cur // step) + 1) * step)
        return {"nextX": nxt}
    if "odfSpaceAttr" in inp:
        c = inp["odfSpaceAttr"]
        return {"spaces": 1 if c is None else int(c)}
    if "wmlBreakType" in inp:
        t = inp["wmlBreakType"]
        return {"kind": "textWrapping" if t is None else str(t)}
    raise ValueError(inp)


def eval_fonts_scripts(case: dict) -> dict:
    inp = case["input"]
    if "codePoint" in inp:
        cp = int(inp["codePoint"])
        if cp <= 0x007F:
            slot = "ascii"
        elif (0x0590 <= cp <= 0x077F) or (0x0900 <= cp <= 0x0D7F):
            slot = "cs"
        elif (0x3000 <= cp <= 0x9FFF) or (0xAC00 <= cp <= 0xD7AF) or (0xF900 <= cp <= 0xFAFF):
            slot = "eastAsia"
        else:
            slot = "hAnsi"
        return {"slot": slot}
    if "themeFont" in inp or "literalFont" in inp:
        font = inp.get("themeFont")
        if font is None:
            font = inp.get("literalFont")
        if font is None:
            font = inp.get("fallbackFont")
        return {"font": font}
    if "wmlFamily" in inp:
        fmap = {
            "roman": "roman",
            "swiss": "swiss",
            "modern": "modern",
            "script": "script",
            "decorative": "decorative",
            "auto": "system",
        }
        return {"odfGeneric": fmap.get(str(inp["wmlFamily"]))}
    raise ValueError(inp)


def eval_columns_bidi_sdt(case: dict) -> dict:
    inp = case["input"]
    if "contentWidthTwips" in inp:
        w = int(inp["contentWidthTwips"])
        n = int(inp["numCols"])
        g = int(inp["gapTwips"])
        cw = w if n <= 1 else max(0, w - (n - 1) * g) // n
        return {"colWidthTwips": cw}
    if "wmlBidi" in inp:
        return {"writingMode": "rl-tb" if inp["wmlBidi"] else "lr-tb"}
    if "wmlOutlineLvl" in inp:
        lvl = int(inp["wmlOutlineLvl"])
        return {"odfLevel": lvl + 1 if lvl < 9 else None}
    if "choices" in inp and "supported" in inp:
        sup = set(str(s) for s in inp["supported"])
        chosen = str(inp["fallback"])
        for ch in inp["choices"]:
            if str(ch["requires"]) in sup:
                chosen = str(ch["value"])
                break
        return {"chosen": chosen}
    raise ValueError(inp)


def eval_spreadsheet_cells(case: dict) -> dict:
    inp = case["input"]
    if "colName" in inp:
        s = str(inp["colName"])
        if not s or not all("A" <= ch <= "Z" for ch in s):
            return {"colIndex": None}
        acc = 0
        for ch in s:
            acc = acc * 26 + (ord(ch) - ord("A") + 1)
        return {"colIndex": acc}
    if "colIndex" in inp:
        n = int(inp["colIndex"])
        if n <= 0:
            return {"colName": None}
        chars: list[str] = []
        while n > 0:
            n -= 1
            chars.append(chr(ord("A") + (n % 26)))
            n //= 26
        return {"colName": "".join(reversed(chars))}
    if "serial1904" in inp:
        return {"serial1900": int(inp["serial1904"]) + 1462}
    if "date1904" in inp and "serial" in inp:
        return {"fakeLeap": (not bool(inp["date1904"])) and int(inp["serial"]) == 60}
    if "sst" in inp and "idx" in inp:
        sst = inp["sst"]
        idx = int(inp["idx"])
        return {"value": sst[idx] if 0 <= idx < len(sst) else None}
    raise ValueError(inp)


def eval_presentation_slides(case: dict) -> dict:
    inp = case["input"]
    if "hundredthPt" in inp:
        return {"points": int(inp["hundredthPt"]) // 100}
    if "slideVal" in inp or "layoutVal" in inp or "masterVal" in inp:
        val = inp.get("slideVal")
        if val is None:
            val = inp.get("layoutVal")
        if val is None:
            val = inp.get("masterVal")
        return {"resolved": val}
    if "pmlPh" in inp:
        pmap = {
            "title": "title",
            "ctrTitle": "title",
            "subTitle": "subtitle",
            "body": "outline",
            "dt": "date-time",
            "ftr": "footer",
            "sldNum": "page-number",
        }
        return {"odfClass": pmap.get(str(inp["pmlPh"]))}
    raise ValueError(inp)


def eval_tables_advanced(case: dict) -> dict:
    inp = case["input"]
    if "cellBorder" in inp and "tableBorder" in inp:
        cb, tb = inp["cellBorder"], inp["tableBorder"]
        if cb == "nil":
            return {"resolved": None}
        if cb is not None:
            return {"resolved": cb}
        return {"resolved": tb}
    if "hRule" in inp:
        rule = str(inp["hRule"])
        spec, content = int(inp["specTwips"]), int(inp["contentTwips"])
        if rule == "exact":
            return {"heightTwips": spec}
        if rule == "atLeast":
            return {"heightTwips": max(spec, content)}
        return {"heightTwips": content}
    if "headerFlags" in inp:
        count = 0
        for flag in inp["headerFlags"]:
            if not flag:
                break
            count += 1
        return {"repeatCount": count}
    if "hasDirect" in inp:
        if inp["hasDirect"]:
            band = "direct"
        elif inp["hasFirstRow"]:
            band = "firstRow"
        elif inp["hasLastRow"]:
            band = "lastRow"
        elif inp["hasFirstCol"]:
            band = "firstColumn"
        elif inp["hasLastCol"]:
            band = "lastColumn"
        elif inp["hasBand"]:
            band = "band"
        else:
            band = "table"
        return {"band": band}
    raise ValueError(inp)


def eval_settings_metadata(case: dict) -> dict:
    inp = case["input"]
    if "docDefault" in inp:
        for k in ("direct", "runStyle", "paraStyle", "tblStyle", "docDefault"):
            if inp.get(k) is not None:
                return {"resolved": inp[k]}
        return {"resolved": None}
    if "defaultTabStop" in inp:
        val = inp["defaultTabStop"]
        twips = int(val) if val is not None and int(val) > 0 else 720
        return {"twips": twips}
    if "compatMode" in inp:
        return {"modern": int(inp["compatMode"]) >= 15}
    if "zoom" in inp:
        z = max(10, min(500, int(inp["zoom"])))
        return {"percent": z}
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
    "decorations-borders": eval_decorations_borders,
    "revisions-comments": eval_revisions_comments,
    "tabs-breaks": eval_tabs_breaks,
    "fonts-scripts": eval_fonts_scripts,
    "columns-bidi-sdt": eval_columns_bidi_sdt,
    "spreadsheet-cells": eval_spreadsheet_cells,
    "presentation-slides": eval_presentation_slides,
    "tables-advanced": eval_tables_advanced,
    "settings-metadata": eval_settings_metadata,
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