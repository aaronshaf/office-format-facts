#!/usr/bin/env python3
"""Zero-dependency Python 3 reference conformance harness."""

from __future__ import annotations

import hashlib
import json
import math
from pathlib import Path
import sys
from typing import Any

SUITE_FILES: tuple[str, ...] = (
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
    "spreadsheet-formats.json",
    "drawing-transforms.json",
    "charts.json",
    "math-equations.json",
    "security-packaging.json",
    "theme-colors.json",
    "markup-compat.json",
    "spreadsheet-tables-filters.json",
    "formula-semantics.json",
    "presentation-transitions.json",
    "spreadsheet-validation.json",
    "presentation-text-layout.json",
    "spreadsheet-pivottables.json",
    "form-controls.json",
    "spreadsheet-views-outlines.json",
    "presentation-comments-shows.json",
    "spreadsheet-page-setup.json",
    "connectors-lines.json",
    "pdf-syntax-xref.json",
    "pdf-pages-boxes.json",
    "pdf-graphics-ctm.json",
    "pdf-fonts-security.json",
    "pdf-patterns-ocg-sig.json",
    "pdf-paths-extgstate.json",
    "pdf-interactive-structure.json",
    "pdf-crypto-filters.json",
    "pdf-doc-formatting.json",
    "pdf-shading-composition.json",
    "pdf-color-producers.json",
    "presentation-visuals-media.json",
    "presentation-masters-anim.json",
    "pdf-archival-and-forms.json",
    "pdf-viewer-edge-cases.json",
    "pdf-image-and-functions.json",
    "vml-metafiles.json",
    "dml-guides-effects.json",
    "wml-modern.json",
    "odf-pdf-deep.json",
    "animations-timing.json",
    "iwork-iwa.json",
)

HERE = Path(__file__).resolve().parent
ROOT_DIR = HERE.parent.parent
CONFORMANCE_DIR = ROOT_DIR / "conformance"

_UNSET = object()


class ViewerOracle:
    """Protocol/base class matching TypeScript ViewerOracle."""

    def evaluate(self, suite: str, inp: dict[str, Any]) -> Any:
        raise NotImplementedError


def is_bool(x: Any) -> bool:
    return isinstance(x, bool)


def is_num(x: Any) -> bool:
    return isinstance(x, (int, float)) and not isinstance(x, bool)


def js_bool(x: Any) -> bool:
    if x is None:
        return False
    if isinstance(x, bool):
        return x
    if isinstance(x, (int, float)):
        return x != 0 and not math.isnan(x)
    if isinstance(x, str):
        return len(x) > 0
    return True


def js_num(x: Any) -> int | float:
    if x is None or x is False:
        return 0
    if x is True:
        return 1
    if isinstance(x, (int, float)):
        return x
    if isinstance(x, str):
        s = x.strip()
        if not s:
            return 0
        try:
            return int(s)
        except ValueError:
            return float(s)
    raise TypeError(f"Cannot convert {x!r} to number")


def js_str(x: Any) -> str:
    if x is None:
        return "null"
    if isinstance(x, bool):
        return "true" if x else "false"
    if isinstance(x, float) and x.is_integer():
        return str(int(x))
    return str(x)


def coalesce(*vals: Any) -> Any:
    for v in vals:
        if v is not None:
            return v
    return None


def trunc_div(n: int | float, d: int | float) -> int:
    if isinstance(n, int) and not isinstance(n, bool) and isinstance(d, int) and not isinstance(d, bool):
        q = abs(n) // abs(d)
        return -q if (n < 0) ^ (d < 0) else q
    return math.trunc(n / d)


def ediv(n: int | float, d: int | float) -> int:
    q = trunc_div(n, d)
    r = n - q * d
    if r < 0:
        return q - 1 if d > 0 else q + 1
    return q


def _is_hex_str(s: str, exact_len: int | None = None) -> bool:
    if exact_len is not None and len(s) != exact_len:
        return False
    return all(c in "0123456789abcdefABCDEF" for c in s)


def _is_ascii_upper(s: str) -> bool:
    return len(s) > 0 and all("A" <= c <= "Z" for c in s)


def _is_simple_sheet_name(name: str) -> bool:
    if not name:
        return False
    first = name[0]
    if not (first.isascii() and (first.isalpha() or first == "_")):
        return False
    return all(c.isascii() and (c.isalnum() or c == "_") for c in name)


def _norm_guid(s: str) -> str:
    t = s[1:] if s.startswith("{") else s
    if t.endswith("}"):
        t = t[:-1]
    return "".join(chr(ord(c) - 32) if "a" <= c <= "f" else c for c in t)


def parse_onoff(tok: str) -> bool | None:
    if tok in ("true", "1", "on"):
        return True
    if tok in ("false", "0", "off"):
        return False
    return None


def valid_part(name: str) -> bool:
    if not name.startswith("/"):
        return False
    if len(name) > 1 and name.endswith("/"):
        return False
    if "//" in name:
        return False
    segs = name[1:].split("/")
    for s in segs:
        if not s or s in (".", "..") or s.endswith("."):
            return False
        if any(c.isspace() or c in "\\#?\ufeff" or ord(c) <= 0x1F or ord(c) == 0x7F for c in s):
            return False
        low = s.lower()
        if "%2f" in low or "%5c" in low:
            return False
    return True


def part_extension(part_name: str) -> str | None:
    last_seg = part_name.split("/")[-1]
    dot = last_seg.rfind(".")
    if dot < 0 or dot == len(last_seg) - 1:
        return None
    return last_seg[dot + 1 :].lower()


def part_names_equivalent(a: str, b: str) -> bool:
    return a.lower() == b.lower()


def num_close(a: Any, b: Any) -> bool:
    if is_num(a) and is_num(b):
        return math.isfinite(a) and math.isfinite(b) and abs(float(a) - float(b)) < 1e-9
    return False


def deep_equal(a: Any, b: Any) -> bool:
    if a is None or b is None:
        return a is None and b is None
    if is_bool(a) or is_bool(b):
        return is_bool(a) and is_bool(b) and a == b
    if is_num(a) and is_num(b):
        return num_close(a, b)
    if isinstance(a, str) and isinstance(b, str):
        return a == b
    if isinstance(a, list) and isinstance(b, list):
        return len(a) == len(b) and all(deep_equal(x, y) for x, y in zip(a, b))
    if isinstance(a, dict) and isinstance(b, dict):
        ak = sorted(a.keys())
        bk = sorted(b.keys())
        if ak != bk:
            return False
        return all(deep_equal(a[k], b[k]) for k in ak)
    return False


def resolve_chain(inp: dict[str, Any]) -> dict[str, bool]:
    styles = inp["styles"]
    fuel = len(styles) + 1
    table: dict[str, tuple[str | None, Any]] = {}
    for s in styles:
        based_on = js_str(s["basedOn"]) if "basedOn" in s else None
        bold = js_bool(s["bold"]) if "bold" in s else _UNSET
        table[js_str(s["id"])] = (based_on, bold)
    target = js_str(inp["targetStyle"])

    def go(sid: str, rem: int, vis: list[str]) -> bool | None:
        if sid in vis:
            return None
        if rem <= 0:
            return None
        node = table.get(sid)
        if node is None:
            return False
        based_on, bold_val = node
        parent: bool = False
        if based_on:
            p = go(based_on, rem - 1, vis + [sid])
            if p is None:
                return None
            parent = p
        if bold_val is not _UNSET:
            return bold_val
        return parent

    res = go(target, fuel, [])
    return {"bold": False if res is None else bool(res)}


def complex_display(pieces: list[str]) -> str:
    stack: list[bool] = []
    out: list[str] = []
    for piece in pieces:
        if piece == "begin":
            stack.insert(0, False)
        elif piece == "separate":
            if stack:
                stack[0] = True
        elif piece == "end":
            if stack:
                stack.pop(0)
        elif piece.startswith("result:"):
            text = piece[len("result:") :]
            if stack and all(stack):
                out.append(text)
    return "".join(out)


def _eval_units(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "halfPoints" in inp:
        return {"points": js_num(inp["halfPoints"]) / 2}
    if "token" in inp:
        return {"bool": parse_onoff(js_str(inp["token"]))}
    if "twips" in inp:
        return {"points": js_num(inp["twips"]) / 20}
    if "dmlAngle" in inp:
        return {"degrees": math.floor(js_num(inp["dmlAngle"]) / 60000)}
    if "dmlFixedPct" in inp:
        return {"percent": math.floor(min(100000, js_num(inp["dmlFixedPct"])) / 1000)}
    if "wmlTblWidthType" in inp and "wmlTblW" in inp:
        wt = js_str(inp["wmlTblWidthType"])
        w = js_num(inp["wmlTblW"])
        if wt == "pct":
            return {"unit": "percent", "value": math.floor(w / 50)}
        if wt == "dxa":
            return {"unit": "points", "value": w / 20}
        if wt == "nil":
            return {"unit": "points", "value": 0}
        return {"unit": "auto", "value": 0}
    if "starWeight" in inp and "starTotal" in inp:
        total = js_num(inp["starTotal"])
        return {"percent": 0 if total == 0 else math.floor((js_num(inp["starWeight"]) * 100) / total)}
    return None


def _eval_opc(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "partName" in inp:
        return {"valid": valid_part(js_str(inp["partName"]))}
    if "partA" in inp and "partB" in inp:
        return {"equivalent": part_names_equivalent(js_str(inp["partA"]), js_str(inp["partB"]))}
    if "ids" in inp:
        ids = inp["ids"]
        return {"uniqueIds": len(ids) == len(set(ids))}
    if "contentTypes" in inp and "part" in inp:
        ct = inp["contentTypes"]
        part = js_str(inp["part"])
        for ov_part, mime in ct.get("overrides") or []:
            if part_names_equivalent(ov_part, part):
                return {"contentType": mime}
        ext = part_extension(part)
        if ext:
            for def_ext, mime in ct.get("defaults") or []:
                if def_ext.lower() == ext:
                    return {"contentType": mime}
        return {"contentType": None}
    return None


def _eval_style_resolution(inp: dict[str, Any]) -> dict[str, Any]:
    if "toggleProp" in inp:
        toggles = {
            "w:b", "w:bCs", "w:caps", "w:emboss", "w:i", "w:iCs",
            "w:imprint", "w:outline", "w:shadow", "w:smallCaps", "w:strike", "w:vanish",
        }
        return {"isToggle": js_str(inp["toggleProp"]) in toggles}
    if "parentPt" in inp and "percent" in inp:
        return {"fontSizePt": math.floor((js_num(inp["parentPt"]) * js_num(inp["percent"]) + 50) / 100)}
    if "isRunContext" in inp and "hasLinkedChar" in inp:
        role = "linked-char" if (js_bool(inp["isRunContext"]) and js_bool(inp["hasLinkedChar"])) else "para-only"
        return {"role": role}
    if "styles" in inp:
        return resolve_chain(inp)
    if "directBold" in inp:
        return {"bold": js_bool(inp["directBold"])}
    para = js_bool(inp.get("paraBold"))
    chr_ = js_bool(inp.get("charBold"))
    return {"bold": para != chr_}


def _eval_tables(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "gridSpan" in inp:
        return {"cols": max(js_num(inp["gridSpan"]), 1)}
    if "gridBefore" in inp and "spans" in inp and "gridAfter" in inp:
        mid = sum(max(s, 1) for s in inp["spans"])
        return {"slots": js_num(inp["gridBefore"]) + mid + js_num(inp["gridAfter"])}
    if "spans" in inp:
        return {"slots": sum(max(s, 1) for s in inp["spans"])}
    if "pctFiftieths" in inp:
        return {"basisPoints": js_num(inp["pctFiftieths"]) * 2}
    if "coveredCell" in inp:
        return {"hidden": js_bool(inp["coveredCell"])}
    if "vMerge" in inp:
        vm = inp["vMerge"]
        return {"visible": vm is not None and vm != "continue"}
    return None


def _eval_fields(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "dirty" in inp and "locked" in inp and "updateFields" in inp:
        return {"refresh": (not js_bool(inp["locked"])) and (js_bool(inp["dirty"]) or js_bool(inp["updateFields"]))}
    if "odfFixed" in inp:
        return {"refresh": not js_bool(inp["odfFixed"])}
    if "simpleChildTag" in inp:
        return {"allowed": js_str(inp["simpleChildTag"]) in {"w:r", "w:hyperlink", "w:fldSimple"}}
    if "result" in inp:
        return {"text": js_str(inp["result"])}
    if "pieces" in inp:
        return {"text": complex_display(inp["pieces"])}
    return None


def _eval_numbering(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "rawIlvl" in inp:
        return {"ilvl": min(js_num(inp["rawIlvl"]), 8)}
    if "numId" in inp:
        return {"suppressed": js_num(inp["numId"]) == 0}
    if "hasContinueList" in inp and "continueNumbering" in inp:
        if js_bool(inp["hasContinueList"]):
            mode = "continue-list"
        elif js_bool(inp["continueNumbering"]):
            mode = "continue-numbering"
        else:
            mode = "restart"
        return {"mode": mode}
    if "baseStart" in inp:
        base = js_num(inp["baseStart"])
        override = inp.get("overrideStart")
        return {"display": js_num(override) if override is not None else base}
    if "levelAttr" in inp:
        return {"ilvl": max(js_num(inp["levelAttr"]) - 1, 0)}
    if "counter" in inp:
        n = js_num(inp["counter"])
        return {"value": n, "next": n + 1}
    return None


def _eval_page_layout(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "widthTwips" in inp:
        cw = max(0, js_num(inp["widthTwips"]) - (js_num(inp["marginLeft"]) + js_num(inp["marginRight"])))
        ch = max(0, js_num(inp["heightTwips"]) - (js_num(inp["marginTop"]) + js_num(inp["marginBottom"])))
        return {"widthTwips": cw, "heightTwips": ch}
    if "evenAndOdd" in inp:
        if js_bool(inp.get("titlePg")) and js_bool(inp.get("isFirstPage")):
            return {"slot": "first"}
        if js_bool(inp["evenAndOdd"]) and js_bool(inp.get("isEvenPage")):
            return {"slot": "even"}
        return {"slot": "default"}
    if "sections" in inp:
        sections = inp["sections"]
        if not sections:
            return {"ownerSection": None}
        key_map = {"first": "hasFirst", "even": "hasEven", "default": "hasDefault"}
        key = key_map.get(js_str(inp["slot"]), "hasDefault")
        start = min(js_num(inp["sectionIndex"]), len(sections) - 1)
        for i in range(int(start), -1, -1):
            if js_bool(sections[i].get(key)):
                return {"ownerSection": i}
        return {"ownerSection": None}
    if "pageUsage" in inp and "isRightPage" in inp:
        pu = js_str(inp["pageUsage"])
        is_right = js_bool(inp["isRightPage"])
        if pu in ("all", "mirrored"):
            allowed = True
        elif pu == "left":
            allowed = not is_right
        elif pu == "right":
            allowed = is_right
        else:
            allowed = False
        return {"allowed": allowed}
    if "mirrorMargins" in inp and "isEvenPage" in inp:
        eff = (
            js_num(inp["marginRight"])
            if (js_bool(inp["mirrorMargins"]) and js_bool(inp["isEvenPage"]))
            else js_num(inp["marginLeft"])
        )
        return {"effectiveLeftTwips": eff}
    if "sectionType" in inp:
        return {"forcesBreak": js_str(inp["sectionType"]) != "continuous"}
    if "isPage1" in inp and "isSoftBreak" in inp:
        if js_bool(inp["isPage1"]) or js_bool(inp["isSoftBreak"]):
            sup = True
        elif js_bool(inp.get("isPageBreakBefore")):
            sup = js_bool(inp.get("suppressSpBfAfterPgBrk"))
        else:
            sup = False
        return {"suppressed": sup}
    if "continuousPgSzChanged" in inp:
        return {"newSheet": js_bool(inp["continuousPgSzChanged"])}
    if "odfMasterPageName" in inp:
        s = inp["odfMasterPageName"]
        return {"forcesBreak": isinstance(s, str) and len(s) > 0}
    if (
        "marginTop" in inp
        and "minHeight" in inp
        and "contentHeight" in inp
        and "gap" in inp
        and "dynamicSpacing" in inp
    ):
        mt = js_num(inp["marginTop"])
        mh = js_num(inp["minHeight"])
        c = js_num(inp["contentHeight"])
        g = js_num(inp["gap"])
        dyn = js_bool(inp["dynamicSpacing"])
        eff_gap = max(0, g - c) if dyn else g
        return {"bodyOffsetTwips": mt + max(mh, c) + eff_gap}
    if "isSoftBreak" in inp and "isEmpty" in inp and "hasSpace" in inp:
        return {
            "absorbed": (
                js_bool(inp["isSoftBreak"])
                and js_bool(inp["isEmpty"])
                and (not js_bool(inp["hasSpace"]))
                and (not js_bool(inp.get("hasPageBreakBefore")))
            )
        }
    if "hdrIsFloating" in inp and "hdrTrailingEmptyAfterTable" in inp and "hdrContentPts" in inp:
        flow_pts = (
            0
            if (js_bool(inp["hdrIsFloating"]) or js_bool(inp["hdrTrailingEmptyAfterTable"]))
            else js_num(inp["hdrContentPts"])
        )
        return {"flowPts": flow_pts}
    if "containerMilli" in inp and "tileMilli" in inp and "refFracPct" in inp and "offsetPct" in inp:
        c = js_num(inp["containerMilli"])
        t = js_num(inp["tileMilli"])
        rf = js_num(inp["refFracPct"])
        off = js_num(inp["offsetPct"])
        return {"originMilli": trunc_div(rf * (c - t) + off * t, 100)}
    if "odfMasterPresClass" in inp:
        cls = js_str(inp["odfMasterPresClass"])
        return {"layoutOnly": cls in {"title", "outline", "subtitle", "notes", "page", "handout"}}
    if "isDocPage1" in inp and "isSectionStart" in inp and "isSoftWrap" in inp:
        return {
            "preserved": (
                (not js_bool(inp["isDocPage1"]))
                and js_bool(inp["isSectionStart"])
                and (not js_bool(inp["isSoftWrap"]))
            )
        }
    if "pBdrSpacePt" in inp and "pBdrSzEighthPt" in inp:
        return {"outsetEighthPt": js_num(inp["pBdrSpacePt"]) * 8 + js_num(inp["pBdrSzEighthPt"])}
    return None


def _eval_paragraph_layout(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "left" in inp:
        left = js_num(inp["left"])
        fl = js_num(inp["firstLine"])
        hanging = js_num(inp["hanging"])
        return {"firstLineX": left - hanging if hanging > 0 else left + fl}
    if "lineRule" in inp:
        line = js_num(inp["line"])
        if inp["lineRule"] == "auto":
            return {"percent": math.floor((line * 100) / 240)}
        return {"twips": line}
    if "model" in inp:
        after_prev = js_num(inp["afterPrev"])
        before_curr = js_num(inp["beforeCurr"])
        if js_bool(inp.get("contextual")):
            return {"gapTwips": 0}
        return {"gapTwips": max(after_prev, before_curr) if inp["model"] == "ooxml" else after_prev + before_curr}
    if "wmlJc" in inp:
        jc_map = {
            "both": "justify",
            "distribute": "justify",
            "center": "center",
            "left": "start",
            "start": "start",
            "right": "end",
            "end": "end",
        }
        return {"align": jc_map.get(js_str(inp["wmlJc"]))}
    if "checkLineRule" in inp:
        return {"valid": js_str(inp["checkLineRule"]) in {"auto", "exact", "atLeast"}}
    if "widowControl" in inp:
        wc = inp["widowControl"]
        return {"enabled": True if wc is None else js_bool(wc)}
    if "heightRule" in inp:
        hr = js_str(inp["heightRule"])
        lv = js_num(inp["lineVal"])
        ct = js_num(inp["contentTwips"])
        if hr == "exact":
            h = lv
        elif hr == "atLeast":
            h = max(lv, ct)
        elif hr == "auto":
            h = math.floor((ct * lv) / 240)
        else:
            h = ct
        return {"heightTwips": h}
    if "lineHeightTwips" in inp and "gridPitchTwips" in inp and "snapEnabled" in inp:
        lh = js_num(inp["lineHeightTwips"])
        pitch = js_num(inp["gridPitchTwips"])
        snap = js_bool(inp["snapEnabled"])
        return {"heightTwips": math.ceil(lh / pitch) * pitch if (snap and pitch > 0) else lh}
    if "odfFoKind" in inp:
        fk = js_str(inp["odfFoKind"])
        fv = js_num(inp["foVal"])
        al = js_num(inp["atLeastVal"])
        ex = js_num(inp["extraSpacing"])
        ct = js_num(inp["contentTwips"])
        if fk == "normal":
            h = ct
        elif fk == "fixed":
            h = fv
        elif fk == "pct":
            h = math.floor((ct * fv) / 100)
        else:
            h = max(al, ct + ex)
        return {"heightTwips": h}
    if "spcPct" in inp and "lnSpcReduction" in inp:
        return {"effectivePct": max(0, js_num(inp["spcPct"]) - js_num(inp["lnSpcReduction"]))}
    if "wmlTextAlign" in inp:
        va_map = {
            "top": "top",
            "center": "middle",
            "baseline": "baseline",
            "bottom": "bottom",
            "auto": "auto",
        }
        return {"odfVerticalAlign": va_map.get(js_str(inp["wmlTextAlign"]))}
    if "textHeightTwips" in inp and "line240" in inp and "inlineObjTwips" in inp:
        th = js_num(inp["textHeightTwips"])
        l240 = js_num(inp["line240"])
        inl = js_num(inp["inlineObjTwips"])
        scaled = math.floor((th * l240) / 240)
        extra = max(0, scaled - th)
        return {"heightTwips": max(scaled, inl + extra)}
    if "exactTwips" in inp and "descentTwips" in inp:
        return {"baselineY": max(0, js_num(inp["exactTwips"]) - js_num(inp["descentTwips"]))}
    if "pMarkFontHalfPts" in inp and "line240" in inp:
        return {"heightTwips": math.floor((js_num(inp["pMarkFontHalfPts"]) * 10 * js_num(inp["line240"])) / 240)}
    if "ascentThousandths" in inp and "descentAbsThousandths" in inp and "fontSizePts" in inp:
        return {
            "heightPts": math.floor(
                ((js_num(inp["ascentThousandths"]) + js_num(inp["descentAbsThousandths"])) * js_num(inp["fontSizePts"]))
                / 1000
            )
        }
    return None


def _eval_links_notes(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "relTarget" in inp or "anchor" in inp:
        rel = inp.get("relTarget")
        anchor = inp.get("anchor")
        if rel is not None and anchor is not None:
            return {"href": f"{js_str(rel)}#{js_str(anchor)}"}
        if rel is not None:
            return {"href": js_str(rel)}
        if anchor is not None:
            return {"href": f"#{js_str(anchor)}"}
        return {"href": None}
    if "bookmarkName" in inp:
        return {"internal": js_str(inp["bookmarkName"]).startswith("_")}
    if "noteType" in inp:
        nt = inp["noteType"]
        return {"visible": nt not in ("separator", "continuationSeparator", "continuationNotice")}
    if "restart" in inp:
        restart = js_str(inp["restart"])
        start_at = js_num(inp["startAt"])
        current = js_num(inp["current"])
        new_page = js_bool(inp["newPage"])
        new_sect = js_bool(inp["newSect"])
        nxt = current + 1
        if restart == "eachSect" and new_sect:
            nxt = start_at
        elif restart == "eachPage" and (new_page or new_sect):
            nxt = start_at
        return {"next": nxt}
    if "odfRestart" in inp:
        rmap = {"document": "continuous", "chapter": "eachSect", "page": "eachPage"}
        return {"wmlRestart": rmap.get(js_str(inp["odfRestart"]))}
    if "customMark" in inp:
        cm = inp["customMark"]
        return {"custom": cm is not None and len(js_str(cm)) > 0}
    if "footnotePos" in inp:
        return {"valid": js_str(inp["footnotePos"]) in {"pageBottom", "beneathText", "sectEnd", "docEnd"}}
    if "noteRunHps" in inp:
        return {"milliPt": math.floor((js_num(inp["noteRunHps"]) * 500 * 65) / 100)}
    return None


def _eval_drawings(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "emu" in inp:
        return {"px": math.floor((js_num(inp["emu"]) * js_num(inp["dpi"])) / 914400)}
    if "total" in inp:
        total = js_num(inp["total"])
        crop = js_num(inp["leftPct1000"]) + js_num(inp["rightPct1000"])
        if crop >= 100000:
            return {"extent": 0}
        return {"extent": math.floor((total * (100000 - crop)) / 100000)}
    if "wmlWrap" in inp:
        wmap = {
            "wrapNone": "run-through",
            "wrapSquare": "parallel",
            "wrapTopAndBottom": "none",
            "wrapTight": "dynamic",
            "wrapThrough": "dynamic",
        }
        return {"odfWrap": wmap.get(js_str(inp["wmlWrap"]))}
    if "wmlAnchor" in inp:
        amap = {"inline": "as-char", "anchor": "paragraph"}
        return {"odfAnchor": amap.get(js_str(inp["wmlAnchor"]))}
    if "odfWrapMode" in inp:
        return {"allowsSideText": js_str(inp["odfWrapMode"]) in {"left", "right", "parallel", "dynamic", "biggest"}}
    if "behindDoc" in inp:
        return {"layer": "behind-text" if js_bool(inp["behindDoc"]) else "in-front"}
    if "hasObj" in inp and "hasOle" in inp and "hasImage" in inp:
        if js_bool(inp["hasObj"]):
            kind = "object"
        elif js_bool(inp["hasOle"]):
            kind = "object-ole"
        elif js_bool(inp["hasImage"]):
            kind = "image"
        else:
            kind = "none"
        return {"kind": kind}
    if "wmfMagic" in inp:
        return {"valid": js_num(inp["wmfMagic"]) == 0x9AC6CDD7}
    if "wmfLo" in inp and "wmfHi" in inp and "wmfInch" in inp:
        lo = js_num(inp["wmfLo"])
        hi = js_num(inp["wmfHi"])
        inch = js_num(inp["wmfInch"])
        return {"twips": 0 if inch <= 0 else trunc_div((hi - lo) * 1440, inch)}
    if "wmfMapMode" in inp:
        return {"isotropic": js_num(inp["wmfMapMode"]) == 7}
    return None


def _eval_decorations_borders(inp: dict[str, Any]) -> dict[str, Any] | None:
    highlight_map = {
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

    def norm_color(val: Any) -> str | None:
        if val is None:
            return None
        s = js_str(val)
        if s == "auto" or not _is_hex_str(s, 6):
            return None
        return f"#{s.upper()}"

    if "borderEighths" in inp:
        e = js_num(inp["borderEighths"])
        return {"eighths": 0 if e == 0 else max(2, min(96, e))}
    if "eighthsToPt" in inp:
        return {"points": js_num(inp["eighthsToPt"]) / 8}
    if "ooxmlColor" in inp:
        return {"css": norm_color(inp["ooxmlColor"])}
    if "highlight" in inp or "shdFill" in inp:
        hl_raw = inp.get("highlight")
        hl = highlight_map.get(js_str(hl_raw)) if hl_raw is not None else None
        return {"bg": coalesce(hl, norm_color(inp.get("shdFill")))}
    if "directBorder" in inp or "inheritedBorder" in inp:
        direct = inp.get("directBorder")
        if direct in ("nil", "none"):
            return {"border": None}
        if direct is not None:
            return {"border": js_str(direct)}
        return {"border": coalesce(inp.get("inheritedBorder"))}
    if "wmlVertAlign" in inp:
        vmap = {"superscript": "super 58%", "subscript": "sub 58%", "baseline": "0% 100%"}
        return {"odfTextPosition": vmap.get(js_str(inp["wmlVertAlign"]))}
    if "underlineStyle" in inp:
        valid = js_str(inp["underlineStyle"]) in {
            "single", "words", "double", "thick", "dotted", "dottedHeavy", "dash", "dashedHeavy",
            "dashLong", "dashLongHeavy", "dotDash", "dashDotHeavy", "dotDotDash", "dashDotDotHeavy",
            "wave", "wavyHeavy", "wavyDouble", "none",
        }
        return {"valid": valid}
    if "shdVal" in inp:
        sv = js_str(inp["shdVal"])
        if sv == "nil":
            return {"css": None}
        if sv == "solid":
            return {"css": norm_color(inp.get("shdColorHex"))}
        return {"css": norm_color(inp.get("shdFillHex"))}
    return None


def _eval_revisions_comments(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "mode" in inp and "pieces" in inp:
        mode = js_str(inp["mode"])
        parts: list[str] = []
        for p in inp["pieces"]:
            kind = p["kind"]
            if kind == "plain":
                parts.append(p["text"])
            elif kind == "ins" and mode in ("final", "allMarkup"):
                parts.append(p["text"])
            elif kind == "del" and mode in ("original", "allMarkup"):
                parts.append(p["text"])
        return {"text": "".join(parts)}
    if "starts" in inp and "ends" in inp and "cid" in inp:
        cid = js_num(inp["cid"])
        return {"balanced": (cid in inp["starts"]) and (cid in inp["ends"])}
    if "trackChangesAttr" in inp:
        attr = inp["trackChangesAttr"]
        return {"active": True if attr is None else js_bool(attr)}
    if "resolvedAttr" in inp:
        attr = inp["resolvedAttr"]
        return {"resolved": False if attr is None else js_bool(attr)}
    if "viewMode" in inp and "changeKind" in inp:
        vm = js_str(inp["viewMode"])
        ck = js_str(inp["changeKind"])
        if vm == "allMarkup":
            vis = True
        elif vm == "final":
            vis = ck in ("ins", "moveTo")
        elif vm == "original":
            vis = ck in ("del", "moveFrom")
        else:
            vis = False
        return {"visible": vis}
    return None


def _eval_tabs_breaks(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "inherited" in inp:
        cleared = {js_num(x) for x in inp["cleared"]}
        stops = [js_num(x) for x in inp["inherited"] if js_num(x) not in cleared] + [
            js_num(x) for x in inp["custom"]
        ]
        cur = js_num(inp["currentX"])
        step = js_num(inp["defaultStep"])
        above = [s for s in stops if s > cur]
        next_x = min(above) if above else (cur if step == 0 else (math.floor(cur / step) + 1) * step)
        return {"nextX": next_x}
    if "odfSpaceAttr" in inp:
        attr = inp["odfSpaceAttr"]
        return {"spaces": 1 if attr is None else js_num(attr)}
    if "wmlBreakType" in inp:
        bt = inp["wmlBreakType"]
        return {"kind": "textWrapping" if bt is None else js_str(bt)}
    if "tabVal" in inp:
        return {"skipped": js_str(inp["tabVal"]) in ("bar", "clear")}
    if "tabLeader" in inp:
        return {"valid": js_str(inp["tabLeader"]) in {"none", "dot", "hyphen", "underscore", "heavy", "middleDot"}}
    if "wmlClear" in inp:
        wc = inp["wmlClear"]
        return {"clear": "none" if wc is None else js_str(wc)}
    if "leftTwips" in inp and "hangingTwips" in inp and "currentX" in inp:
        raw_custom = inp.get("custom")
        custom = [js_num(x) for x in raw_custom] if isinstance(raw_custom, list) else []
        left_twips = js_num(inp["leftTwips"])
        hanging_twips = js_num(inp["hangingTwips"])
        step = js_num(inp["defaultStep"])
        cur_x = js_num(inp["currentX"])
        stops = [left_twips, *custom] if hanging_twips > 0 else custom
        above = [s for s in stops if s > cur_x]
        next_x = min(above) if above else (cur_x if step == 0 else (math.floor(cur_x / step) + 1) * step)
        return {"nextX": next_x}
    return None


def _eval_fonts_scripts(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "codePoint" in inp:
        cp = js_num(inp["codePoint"])
        slot = "hAnsi"
        if cp <= 0x007F:
            slot = "ascii"
        elif (0x0590 <= cp <= 0x077F) or (0x0900 <= cp <= 0x0D7F):
            slot = "cs"
        elif (0x3000 <= cp <= 0x9FFF) or (0xAC00 <= cp <= 0xD7AF) or (0xF900 <= cp <= 0xFAFF):
            slot = "eastAsia"
        return {"slot": slot}
    if "themeFont" in inp or "literalFont" in inp:
        return {"font": coalesce(inp.get("themeFont"), inp.get("literalFont"), inp.get("fallbackFont"))}
    if "wmlFamily" in inp:
        fmap = {
            "roman": "roman",
            "swiss": "swiss",
            "modern": "modern",
            "script": "script",
            "decorative": "decorative",
            "auto": "system",
        }
        return {"odfGeneric": fmap.get(js_str(inp["wmlFamily"]))}
    if "fontPitch" in inp:
        return {"valid": js_str(inp["fontPitch"]) in {"fixed", "variable", "default"}}
    if "isAmbiguous" in inp and "hintSlot" in inp and "baseSlot" in inp:
        return {"slot": js_str(inp["hintSlot"]) if js_bool(inp["isAmbiguous"]) else js_str(inp["baseSlot"])}
    if "scriptSlot" in inp:
        s = js_str(inp["scriptSlot"])
        return {"suffix": "-asian" if s == "eastAsia" else "-complex" if s == "cs" else ""}
    if "dmlTypeface" in inp:
        tf = js_str(inp["dmlTypeface"])
        tmap = {
            "+mj-lt": js_str(inp.get("majorLt")),
            "+mn-lt": js_str(inp.get("minorLt")),
            "+mj-ea": js_str(inp.get("majorEa")),
            "+mn-ea": js_str(inp.get("minorEa")),
            "+mj-cs": js_str(inp.get("majorCs")),
            "+mn-cs": js_str(inp.get("minorCs")),
        }
        return {"typeface": tmap.get(tf, tf)}
    if "childTheme" in inp or "childLit" in inp:
        ct = inp.get("childTheme")
        cl = inp.get("childLit")
        pt = inp.get("parentTheme")
        pl = inp.get("parentLit")
        if ct is not None:
            return {"theme": ct, "literal": coalesce(cl, pl)}
        if cl is not None:
            return {"theme": None, "literal": cl}
        return {"theme": pt, "literal": pl}
    if "odttfBytePos" in inp:
        pos = js_num(inp["odttfBytePos"])
        return {"keyIndex": 15 - (pos % 16) if pos < 32 else None}
    if "fontHalfPts" in inp and "kernMinHalfPts" in inp:
        sz = js_num(inp["fontHalfPts"])
        km = js_num(inp["kernMinHalfPts"])
        return {"enabled": km > 0 and sz >= km}
    if "eotFlags" in inp:
        f = int(js_num(inp["eotFlags"])) & 0xFFFFFFFF
        if (f & 0x00000004) != 0:
            payload_kind = "mtxCompressed"
        elif (f & 0x10000000) != 0:
            payload_kind = "xor50"
        else:
            payload_kind = "rawSfnt"
        return {"payloadKind": payload_kind}
    if "odfFontUri" in inp:
        u = js_str(inp["odfFontUri"])
        safe_local = (
            len(u) > 0
            and not u.startswith("http:")
            and not u.startswith("https:")
            and not u.startswith("file:")
            and not u.startswith("//")
            and not u.startswith("/")
            and ".." not in u.split("/")
        )
        return {"safeLocal": safe_local}
    return None


def _eval_columns_bidi_sdt(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "contentWidthTwips" in inp:
        w = js_num(inp["contentWidthTwips"])
        n = js_num(inp["numCols"])
        g = js_num(inp["gapTwips"])
        return {"colWidthTwips": w if n <= 1 else math.floor(max(0, w - (n - 1) * g) / n)}
    if "wmlBidi" in inp:
        return {"writingMode": "rl-tb" if js_bool(inp["wmlBidi"]) else "lr-tb"}
    if "wmlOutlineLvl" in inp:
        lvl = js_num(inp["wmlOutlineLvl"])
        return {"odfLevel": lvl + 1 if lvl < 9 else None}
    if "choices" in inp and "supported" in inp:
        sup = {js_str(x) for x in inp["supported"]}
        chosen = js_str(inp["fallback"])
        for ch in inp["choices"]:
            if js_str(ch["requires"]) in sup:
                chosen = js_str(ch["value"])
                break
        return {"chosen": chosen}
    if "odfWritingMode" in inp:
        valid = js_str(inp["odfWritingMode"]) in {
            "lr-tb", "rl-tb", "tb-rl", "tb-lr", "lr", "rl", "tb", "page", "bt-lr", "sideways-lr",
        }
        return {"valid": valid}
    if "displayMode" in inp and "condVal" in inp:
        dm = js_str(inp["displayMode"])
        visible = False if dm == "none" else (js_bool(inp["condVal"]) if dm == "condition" else True)
        return {"visible": visible}
    if "rawCols" in inp:
        raw = js_num(inp["rawCols"])
        return {"cols": 1 if raw == 0 else min(raw, 45)}
    if "equalWidth" in inp and "parentSpaceTwips" in inp:
        eq = js_bool(inp["equalWidth"])
        col_sp = inp.get("colSpaceTwips")
        gutter = (0 if col_sp is None else js_num(col_sp)) if not eq else js_num(inp["parentSpaceTwips"])
        return {"gutterTwips": gutter}
    if "numAttr" in inp and "colChildCount" in inp:
        na = inp["numAttr"]
        raw = js_num(inp["colChildCount"]) if na is None else js_num(na)
        return {"cols": 1 if raw == 0 else min(raw, 45)}
    return None


def _eval_spreadsheet_cells(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "colName" in inp:
        s = js_str(inp["colName"])
        if not _is_ascii_upper(s):
            return {"colIndex": None}
        acc = 0
        for ch in s:
            acc = acc * 26 + (ord(ch) - 65 + 1)
        return {"colIndex": acc}
    if "colIndex" in inp:
        n = int(js_num(inp["colIndex"]))
        if n <= 0:
            return {"colName": None}
        out = ""
        while n > 0:
            n -= 1
            out = chr(65 + (n % 26)) + out
            n //= 26
        return {"colName": out}
    if "serial1904" in inp:
        return {"serial1900": js_num(inp["serial1904"]) + 1462}
    if "date1904" in inp and "serial" in inp:
        return {"fakeLeap": (not js_bool(inp["date1904"])) and js_num(inp["serial"]) == 60}
    if "sst" in inp and "idx" in inp:
        sst = inp["sst"]
        idx = int(js_num(inp["idx"]))
        return {"value": sst[idx] if 0 <= idx < len(sst) else None}
    if "cellType" in inp:
        return {"valid": js_str(inp["cellType"]) in {"b", "d", "e", "inlineStr", "n", "s", "str"}}
    if "sheetState" in inp:
        raw = inp["sheetState"]
        return {"state": raw if isinstance(raw, str) and raw else "visible"}
    if "gridCol" in inp and "gridRow" in inp:
        c = js_num(inp["gridCol"])
        r = js_num(inp["gridRow"])
        return {"inBounds": (1 <= c <= 16384) and (1 <= r <= 1048576)}
    return None


def _eval_presentation_slides(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "hundredthPt" in inp:
        return {"points": math.floor(js_num(inp["hundredthPt"]) / 100)}
    if "slideVal" in inp or "layoutVal" in inp or "masterVal" in inp:
        return {"resolved": coalesce(inp.get("slideVal"), inp.get("layoutVal"), inp.get("masterVal"))}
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
        return {"odfClass": pmap.get(js_str(inp["pmlPh"]))}
    if "bgRefIdx" in inp:
        idx = js_num(inp["bgRefIdx"])
        lst = "none" if idx in (0, 1000) else ("fillStyleLst" if idx < 1000 else "bgFillStyleLst")
        return {"list": lst}
    if "layoutShowMaster" in inp and "slideShowMaster" in inp:
        return {"paintMaster": js_bool(inp["layoutShowMaster"]) and js_bool(inp["slideShowMaster"])}
    if "checkPhType" in inp:
        valid = js_str(inp["checkPhType"]) in {
            "title", "body", "ctrTitle", "subTitle", "dt", "sldNum", "ftr", "hdr",
            "obj", "chart", "tbl", "clipArt", "dgm", "media", "sldImg", "pic",
        }
        return {"valid": valid}
    return None


def _eval_tables_advanced(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "cellBorder" in inp and "tableBorder" in inp:
        cb = inp["cellBorder"]
        if cb == "nil":
            return {"resolved": None}
        if cb is not None:
            return {"resolved": cb}
        return {"resolved": coalesce(inp.get("tableBorder"))}
    if "hRule" in inp:
        rule = js_str(inp["hRule"])
        spec = js_num(inp["specTwips"])
        content = js_num(inp["contentTwips"])
        height = spec if rule == "exact" else (max(spec, content) if rule == "atLeast" else content)
        return {"heightTwips": height}
    if "headerFlags" in inp:
        count = 0
        for f in inp["headerFlags"]:
            if not f:
                break
            count += 1
        return {"repeatCount": count}
    if "hasDirect" in inp:
        if js_bool(inp["hasDirect"]):
            band = "direct"
        elif js_bool(inp.get("hasFirstRow")):
            band = "firstRow"
        elif js_bool(inp.get("hasLastRow")):
            band = "lastRow"
        elif js_bool(inp.get("hasFirstCol")):
            band = "firstColumn"
        elif js_bool(inp.get("hasLastCol")):
            band = "lastColumn"
        elif js_bool(inp.get("hasBand")):
            band = "band"
        else:
            band = "table"
        return {"band": band}
    if "tblLayout" in inp:
        return {"valid": inp["tblLayout"] in ("fixed", "autofit")}
    if "defaultMarginTwips" in inp:
        mar = coalesce(inp.get("cellMarginTwips"), inp.get("tblMarginTwips"), inp["defaultMarginTwips"])
        return {"marginTwips": js_num(mar)}
    if "cantSplit" in inp:
        cs = inp["cantSplit"]
        return {"cantSplit": False if cs is None else js_bool(cs)}
    return None


def _eval_settings_metadata(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "docDefault" in inp:
        resolved = coalesce(
            inp.get("direct"),
            inp.get("runStyle"),
            inp.get("paraStyle"),
            inp.get("tblStyle"),
            inp["docDefault"],
        )
        return {"resolved": resolved}
    if "defaultTabStop" in inp:
        raw = inp["defaultTabStop"]
        twips = js_num(raw) if (raw is not None and js_num(raw) > 0) else 720
        return {"twips": twips}
    if "compatMode" in inp:
        return {"modern": js_num(inp["compatMode"]) >= 15}
    if "zoom" in inp:
        return {"percent": max(10, min(500, js_num(inp["zoom"])))}
    if "viewMode" in inp:
        return {"valid": js_str(inp["viewMode"]) in {"none", "print", "outline", "masterPages", "normal", "web"}}
    if "trackRevisions" in inp:
        tr = inp["trackRevisions"]
        return {"enabled": False if tr is None else js_bool(tr)}
    return None


def _eval_spreadsheet_formats(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "numFmtId" in inp:
        fid = js_num(inp["numFmtId"])
        category = "other"
        if fid == 0:
            category = "general"
        elif 1 <= fid <= 4:
            category = "number"
        elif fid in (9, 10):
            category = "percent"
        elif (14 <= fid <= 17) or fid == 22:
            category = "datetime"
        elif 18 <= fid <= 21:
            category = "time"
        elif fid == 49:
            category = "text"
        elif fid >= 164:
            category = "custom"
        return {"category": category}
    if "secCount" in inp:
        sc = js_num(inp["secCount"])
        val = js_num(inp["val"])
        is_text = js_bool(inp["isText"])
        if sc <= 1:
            section = 0
        elif is_text:
            section = 3 if sc >= 4 else 0
        elif sc == 2:
            section = 1 if val < 0 else 0
        else:
            section = 0 if val > 0 else (1 if val < 0 else 2)
        return {"section": section}
    if "isAbs" in inp:
        is_abs = js_bool(inp["isAbs"])
        coord = js_num(inp["coord"])
        delta = js_num(inp["delta"])
        return {"coord": coord if is_abs else max(0, coord + delta)}
    if "hasLocalSheet" in inp:
        has_local = js_bool(inp["hasLocalSheet"])
        return {"visible": (not has_local) or (js_num(inp["localSheetId"]) == js_num(inp["activeSheetId"]))}
    if "splitVal" in inp:
        max_bound = max(0, js_num(inp["maxBound"]))
        return {"split": max(0, min(max_bound, js_num(inp["splitVal"])))}
    return None


def _eval_drawing_transforms(inp: dict[str, Any]) -> dict[str, Any] | None:
    mod = 21600000
    if "rot" in inp:
        return {"angle": js_num(inp["rot"]) % mod}
    if "base" in inp:
        return {"flipped": js_bool(inp["base"]) != js_bool(inp["flip"])}
    if "off" in inp:
        off = js_num(inp["off"])
        ext = max(0, js_num(inp["ext"]))
        ch_off = js_num(inp["chOff"])
        ch_ext = max(0, js_num(inp["chExt"]))
        coord = js_num(inp["coord"])
        pos = off + coord if ch_ext == 0 else off + math.floor(((coord - ch_off) * ext) / ch_ext)
        return {"pos": pos}
    if "ext" in inp:
        ext = max(0, js_num(inp["ext"]))
        ch_ext = max(0, js_num(inp["chExt"]))
        child_ext = max(0, js_num(inp["childExt"]))
        size = child_ext if ch_ext == 0 else math.floor((child_ext * ext) / ch_ext)
        return {"size": size}
    if "rotToDeg" in inp:
        return {"degrees": math.floor((js_num(inp["rotToDeg"]) % mod) / 60000)}
    if "presetGeom" in inp:
        valid = js_str(inp["presetGeom"]) in {
            "rect", "roundRect", "ellipse", "triangle", "rightArrow", "line", "straightConnector1", "bentConnector3",
        }
        return {"valid": valid}
    if "odfDegCCW" in inp:
        deg = js_num(inp["odfDegCCW"]) % 360
        return {"dmlCW": ((360 - deg) * 60000) % mod}
    return None


def _eval_charts(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "isLit" in inp:
        is_lit = js_bool(inp["isLit"])
        cached = inp.get("cachedVal")
        lit = inp.get("litVal")
        return {"value": coalesce(lit, cached) if is_lit else coalesce(cached, lit)}
    if "orient" in inp:
        return {"reversed": inp["orient"] == "maxMin"}
    if "flipOrient" in inp:
        return {"orient": "minMax" if inp["flipOrient"] == "maxMin" else "maxMin"}
    if "pieDeg" in inp:
        return {"angle": js_num(inp["pieDeg"]) % 360}
    if "cw12Deg" in inp:
        return {"ccw3Angle": (90 - js_num(inp["cw12Deg"])) % 360}
    if "dispBlanksAs" in inp:
        m = js_str(inp["dispBlanksAs"])
        return {"odfEmptyCells": "leave-gap" if m == "gap" else ("ignore" if m == "span" else "use-zero")}
    if "odfEmptyCells" in inp:
        m = js_str(inp["odfEmptyCells"])
        return {"dispBlanksAs": "gap" if m == "leave-gap" else ("span" if m == "ignore" else ("zero" if m == "use-zero" else "gap"))}
    if "logBase" in inp:
        b = js_num(inp["logBase"])
        is_int = is_num(b) and (isinstance(b, int) or b.is_integer())
        return {"valid": is_int and (2 <= b <= 1000)}
    if "autoTitleDeleted" in inp and "hasExplicitTx" in inp and "seriesCount" in inp:
        if js_bool(inp["autoTitleDeleted"]) or js_bool(inp["hasExplicitTx"]):
            return {"autoTitle": None}
        n = js_num(inp["seriesCount"])
        nm = inp.get("firstSeriesName")
        if n == 1:
            return {"autoTitle": nm if isinstance(nm, str) else "Chart Title"}
        return {"autoTitle": "Chart Title" if n > 1 else None}
    if "barSeriesCount" in inp and "gapWidthPct" in inp and "overlapPct" in inp:
        s = js_num(inp["barSeriesCount"])
        g = js_num(inp["gapWidthPct"])
        ov = js_num(inp["overlapPct"])
        return {"totalUnits": g if s == 0 else s * 100 - (s - 1) * ov + g}
    if "roundedCorners" in inp:
        return {"enabled": inp["roundedCorners"] is True}
    if "cacheFormatCode" in inp and "sourceLinked" in inp:
        cache = js_str(inp["cacheFormatCode"])
        axis_raw = inp.get("axisFormatCode")
        axis = axis_raw if isinstance(axis_raw, str) else None
        return {"formatCode": axis if ((not js_bool(inp["sourceLinked"])) and axis is not None) else cache}
    if "followsH" in inp and "precedesS" in inp:
        return {"isMinutes": js_bool(inp["followsH"]) or js_bool(inp["precedesS"])}
    if "lineDataMin" in inp and "lineDataMax" in inp:
        mn = js_num(inp["lineDataMin"])
        mx = js_num(inp["lineDataMax"])
        return {"anchorsZero": mn > 0 and mx >= mn and 6 * (mx - mn) >= mx}
    if "chartExLayoutId" in inp:
        cid = js_str(inp["chartExLayoutId"])
        return {
            "valid": cid
            in {"boxWhisker", "waterfall", "funnel", "treemap", "sunburst", "histogram", "paretoLine", "regionMap"}
        }
    if "lineMarkerSymbol" in inp:
        return {"paintsMarker": inp["lineMarkerSymbol"] != "none"}
    return None


def _eval_math_equations(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "ommlTag" in inp:
        omap = {"f": "mfrac", "sSup": "msup", "sSub": "msub", "sSubSup": "msubsup", "r": "mi"}
        return {"mathMlTag": omap.get(js_str(inp["ommlTag"]))}
    if "mathMlTag" in inp:
        mmap = {"mfrac": "f", "msup": "sSup", "msub": "sSub", "msubsup": "sSubSup", "mi": "r"}
        return {"ommlTag": mmap.get(js_str(inp["mathMlTag"]))}
    if "rawFracType" in inp:
        raw = inp["rawFracType"]
        return {"fracType": raw if isinstance(raw, str) and raw else "bar"}
    if "expr" in inp:
        depth = 0
        ok = True
        for ch in js_str(inp["expr"]):
            if ch == "(":
                depth += 1
            elif ch == ")":
                depth -= 1
                if depth < 0:
                    ok = False
                    break
        return {"balanced": ok and depth == 0}
    if "checkLimLoc" in inp:
        return {"valid": inp["checkLimLoc"] in ("undOvr", "subSup")}
    if "rawLimLoc" in inp:
        raw = inp["rawLimLoc"]
        return {"limLoc": raw if isinstance(raw, str) and raw else "undOvr"}
    if "rawMatrixAlign" in inp:
        raw = inp["rawMatrixAlign"]
        return {"align": raw if isinstance(raw, str) and raw else "center"}
    return None


def _eval_security_packaging(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "hasOleEncrypted" in inp:
        has_ole = js_bool(inp["hasOleEncrypted"])
        has_odf = js_bool(inp.get("hasOdfManifestEnc"))
        return {
            "container": "ooxml-ole-encrypted" if has_ole else ("odf-manifest-encrypted" if has_odf else "unencrypted")
        }
    if "isExternal" in inp:
        return {"allowed": (not js_bool(inp["isExternal"])) or js_bool(inp.get("userOptIn"))}
    if "zipPath" in inp:
        zp = js_str(inp["zipPath"])
        safe = (
            len(zp) > 0
            and not zp.startswith("/")
            and "\\" not in zp
            and all(len(s) > 0 and s not in (".", "..") for s in zp.split("/"))
        )
        return {"safe": safe}
    if "magicHex" in inp:
        return {"cfbfEncrypted": js_str(inp["magicHex"]).upper() == "D0CF11E0A1B11AE1"}
    if "wmlEditMode" in inp and "enforcement" in inp:
        return {
            "allowRender": True,
            "advisoryActive": js_bool(inp["enforcement"]) and js_str(inp["wmlEditMode"]) != "none",
        }
    if "macroContentType" in inp:
        ct = js_str(inp["macroContentType"])
        if ct == "application/vnd.ms-office.vbaProject":
            action = "vba-project-skip"
        elif ct in (
            "application/vnd.ms-word.document.macroEnabled.main+xml",
            "application/vnd.ms-excel.sheet.macroEnabled.main+xml",
            "application/vnd.ms-powerpoint.presentation.macroEnabled.main+xml",
        ):
            action = "macro-main-render"
        else:
            action = "standard"
        return {"action": action}
    return None


def _eval_theme_colors(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "slot" in inp:
        smap = {"bg1": "lt1", "tx1": "dk1", "bg2": "lt2", "tx2": "dk2"}
        s = js_str(inp["slot"])
        return {"themeSlot": smap.get(s, s)}
    if "tint100k" in inp:
        c0 = min(255, js_num(inp["channel"]))
        t = min(100000, js_num(inp["tint100k"]))
        return {"channel": c0 + math.floor(((255 - c0) * t) / 100000)}
    if "shade100k" in inp:
        c0 = min(255, js_num(inp["channel"]))
        s = min(100000, js_num(inp["shade100k"]))
        return {"channel": math.floor((c0 * s) / 100000)}
    if "gradPos" in inp:
        return {"pos": max(0, min(100000, js_num(inp["gradPos"])))}
    if "fmtSchemeIdx" in inp:
        idx = js_num(inp["fmtSchemeIdx"])
        if idx in (0, 1000):
            return {"list": "none", "index": 0}
        if idx < 1000:
            return {"list": "fillStyleLst", "index": idx}
        return {"list": "bgFillStyleLst", "index": idx - 1000}
    if "sysClrVal" in inp and "lastClr" in inp:
        last_clr = inp["lastClr"]
        if isinstance(last_clr, str):
            return {"rgb": last_clr}
        v = js_str(inp["sysClrVal"])
        return {"rgb": "000000" if v == "windowText" else ("FFFFFF" if v == "window" else None)}
    return None


def _eval_markup_compat(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "reqs" in inp:
        sup = set(inp.get("supported") or [])
        reqs = inp["reqs"] or []
        return {"matches": all(r in sup for r in reqs)}
    if "choices" in inp:
        sup = set(inp.get("supported") or [])
        choices = inp["choices"] or []
        branch = inp.get("fallback")
        for c in choices:
            if all(r in sup for r in c["reqs"]):
                branch = c["body"]
                break
        return {"branch": branch}
    if "inTextContext" in inp:
        attr = inp.get("processAttr")
        return {"process": attr if isinstance(attr, bool) else js_bool(inp["inTextContext"])}
    if "frameSupported" in inp:
        sup = set(inp.get("frameSupported") or [])
        children = inp.get("children") or []
        idx = next((i for i, c in enumerate(children) if c in sup), -1)
        return {"index": idx if idx >= 0 else None}
    if "understood" in inp and "activeMustUnderstand" in inp:
        understood = set(inp["understood"] or [])
        active = inp["activeMustUnderstand"] or []
        return {"abort": any(ns not in understood for ns in active)}
    if "ignorable" in inp and "processPatterns" in inp and "elemPrefix" in inp and "elemLocal" in inp:
        ign = set(inp["ignorable"] or [])
        pats = set(inp["processPatterns"] or [])
        p = js_str(inp["elemPrefix"])
        l = js_str(inp["elemLocal"])
        return {"unwrap": (p in ign) and (f"{p}:*" in pats or f"{p}:{l}" in pats)}
    return None


def _eval_spreadsheet_tables_filters(inp: dict[str, Any]) -> dict[str, Any] | None:
    def is_visible(vis: Any, hid: Any) -> bool:
        return False if hid is True else (vis not in ("filter", "collapse"))

    if "ooxmlHidden" in inp:
        return {"visible": is_visible(inp.get("odfVis"), inp["ooxmlHidden"])}
    if "rows" in inp:
        rows = inp["rows"] or []
        return {"visibleCount": sum(1 for r in rows if is_visible(r.get("odfVis"), r.get("ooxmlHidden")))}
    if "cfRules" in inp:
        rules = inp["cfRules"] or []
        applied: list[str] = []
        for r in rules:
            if not r["matched"]:
                continue
            applied.append(r["styleTag"])
            if r["stopIfTrue"]:
                break
        return {"applied": applied}
    if "totalRows" in inp:
        total = js_num(inp["totalRows"])
        header = js_num(inp["headerRows"])
        totals = js_num(inp["totalsRows"])
        active = totals if js_bool(inp.get("totalsShown")) else 0
        return {"dataRows": max(0, total - (header + active))}
    if "fitToPage" in inp:
        chosen = js_num(inp["fitScalePct"] if js_bool(inp["fitToPage"]) else inp["rawScale"])
        return {"scale": max(10, min(400, chosen))}
    return None


def _eval_formula_semantics(inp: dict[str, Any]) -> dict[str, Any] | None:
    errors = {"#NULL!", "#DIV/0!", "#VALUE!", "#REF!", "#NAME?", "#NUM!", "#N/A"}
    if "token" in inp:
        return {"canonical": js_str(inp["token"]) in errors}
    if "leftError" in inp:
        return {"error": coalesce(inp["leftError"], inp.get("rightError"))}
    if "rows" in inp and "cols" in inp:
        return {"cells": js_num(inp["rows"]) * js_num(inp["cols"])}
    if "sheetName" in inp:
        return {"quoted": not _is_simple_sheet_name(js_str(inp["sheetName"]))}
    if "date1904" in inp and "serial" in inp:
        serial = js_num(inp["serial"])
        return {"offsetDays": serial + 1462 if js_bool(inp["date1904"]) else serial}
    if "xlfnName" in inp:
        name = js_str(inp["xlfnName"])
        for p in ("_xlfn._xlws.", "_xlfn.", "_xlpm."):
            if name.startswith(p):
                return {"stripped": name[len(p) :]}
        return {"stripped": name}
    if "cmOneBased" in inp and "metadataCount" in inp:
        idx = js_num(inp["cmOneBased"])
        count = js_num(inp["metadataCount"])
        return {"valid": 1 <= idx <= count}
    if "isDirectScalar" in inp and "argKind" in inp:
        kind = js_str(inp["argKind"])
        direct = js_bool(inp["isDirectScalar"])
        coerced = True if kind == "number" else (direct if kind in ("bool", "numericText") else False)
        return {"coerced": coerced}
    if "modN" in inp and "modD" in inp:
        n = js_num(inp["modN"])
        d = js_num(inp["modD"])
        return {"result": None if d == 0 else n - d * math.floor(n / d)}
    if "power00OpenFormula" in inp:
        return {"result": "1" if js_bool(inp["power00OpenFormula"]) else "#NUM!"}
    if "structRefSpec" in inp:
        return {"valid": js_str(inp["structRefSpec"]) in {"#All", "#Data", "#Headers", "#Totals", "#This Row"}}
    if "startSheet" in inp and "endSheet" in inp and "totalSheets" in inp:
        s = js_num(inp["startSheet"])
        e = js_num(inp["endSheet"])
        total = js_num(inp["totalSheets"])
        return {"sheetCount": e - s + 1 if (s <= e and e < total) else 0}
    if "x14AxisPos" in inp:
        return {"valid": js_str(inp["x14AxisPos"]) in {"automatic", "middle", "none"}}
    return None


def _eval_presentation_transitions(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "speed" in inp:
        spd = js_str(inp["speed"])
        return {"ms": 500 if spd == "fast" else (1000 if spd == "slow" else 750)}
    if "cx" in inp and "cy" in inp:
        cx = js_num(inp["cx"])
        cy = js_num(inp["cy"])
        if cx == 0 or cy == 0:
            aspect = "custom"
        elif cx * 9 == cy * 16:
            aspect = "16:9"
        elif cx * 3 == cy * 4:
            aspect = "4:3"
        else:
            aspect = "custom"
        return {"aspect": aspect}
    if "clicks" in inp and "steps" in inp:
        rem = js_num(inp["clicks"])
        steps = inp["steps"] or []
        revealed = 0
        for st in steps:
            if st == "onClick":
                if rem == 0:
                    break
                rem -= 1
            revealed += 1
        return {"revealed": revealed}
    if "slideCount" in inp and "currentIdx" in inp and "action" in inp:
        cnt = js_num(inp["slideCount"])
        cur = js_num(inp["currentIdx"])
        act = js_str(inp["action"])
        target_idx: int | float | None = None
        if cnt > 0:
            if act == "first":
                target_idx = 0
            elif act == "last":
                target_idx = cnt - 1
            elif act == "next" and cur + 1 < cnt:
                target_idx = cur + 1
            elif act == "prev" and cur > 0 and cur - 1 < cnt:
                target_idx = cur - 1
        return {"targetIdx": target_idx}
    return None


def _eval_spreadsheet_validation(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "sheetProtected" in inp:
        sp = js_bool(inp["sheetProtected"])
        if "odfProtect" in inp:
            tok = js_str(inp["odfProtect"])
            return {"locked": sp and tok in ("protected", "formula-hidden", "hidden-and-protected")}
        raw_lock = inp.get("cellLockedAttr")
        cell_locked = raw_lock if isinstance(raw_lock, bool) else True
        return {"locked": sp and cell_locked}
    if "op" in inp:
        op = js_str(inp["op"])
        val = js_num(inp["val"])
        lo = js_num(inp["lo"])
        hi = js_num(inp["hi"])
        ops = {
            "between": lo <= val <= hi,
            "notBetween": not (lo <= val <= hi),
            "equal": val == lo,
            "notEqual": val != lo,
            "lessThan": val < lo,
            "lessThanOrEqual": val <= lo,
            "greaterThan": val > lo,
            "greaterThanOrEqual": val >= lo,
        }
        return {"valid": ops.get(op, False)}
    if "authors" in inp and "authorId" in inp:
        authors = inp["authors"] or []
        aid = int(js_num(inp["authorId"]))
        return {"author": authors[aid] if 0 <= aid < len(authors) else None}
    if "listRaw" in inp:
        s = js_str(inp["listRaw"])
        if s.startswith('"'):
            s = s[1:]
        if s.endswith('"'):
            s = s[:-1]
        return {"items": [x.strip() for x in s.split(",")]}
    return None


def _eval_presentation_text_layout(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "showAttr" in inp:
        raw = inp["showAttr"]
        shown = raw if isinstance(raw, bool) else True
        return {"hidden": not shown}
    if "hfFlag" in inp:
        raw = inp["hfFlag"]
        return {"enabled": raw if isinstance(raw, bool) else True}
    if "rawFontScale" in inp:
        return {"fontScale": max(1000, min(100000, js_num(inp["rawFontScale"])))}
    if "baseHundredthPt" in inp and "fontScale" in inp:
        base = js_num(inp["baseHundredthPt"])
        clamped = max(1000, min(100000, js_num(inp["fontScale"])))
        return {"scaledPt100": math.floor((base * clamped) / 100000)}
    if "outlineLevel" in inp:
        return {"level": min(8, max(0, js_num(inp["outlineLevel"])))}
    if "odfListDepth" in inp:
        return {"level": min(8, max(0, js_num(inp["odfListDepth"]) - 1))}
    if "buNone" in inp:
        bu_none = js_bool(inp["buNone"])
        inh = inp.get("inherited")
        kind = js_str("none" if inh is None else inh)
        if bu_none:
            kind = "none"
        elif isinstance(inp.get("buChar"), str):
            kind = "char"
        elif isinstance(inp.get("buAutoNum"), str):
            kind = "autoNum"
        return {"kind": kind}
    return None


def _eval_spreadsheet_pivottables(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "subtotalAttr" in inp:
        sa = inp["subtotalAttr"]
        return {"subtotal": sa if isinstance(sa, str) else "sum"}
    if "ooxmlSubtotal" in inp:
        smap = {
            "average": "average",
            "count": "count",
            "countNums": "countnums",
            "max": "max",
            "min": "min",
            "product": "product",
            "stdDev": "stdev",
            "stdDevp": "stdevp",
            "sum": "sum",
            "var": "var",
            "varp": "varp",
        }
        return {"odfFunction": smap.get(js_str(inp["ooxmlSubtotal"]))}
    if "ooxmlAxis" in inp:
        amap = {
            "axisRow": "row",
            "axisCol": "column",
            "axisPage": "page",
            "axisValues": "data",
        }
        return {"odfOrientation": amap.get(js_str(inp["ooxmlAxis"]))}
    if "odfOrientation" in inp:
        omap = {
            "row": "axisRow",
            "column": "axisCol",
            "page": "axisPage",
            "data": "axisValues",
        }
        return {"ooxmlAxis": omap.get(js_str(inp["odfOrientation"]))}
    if "rowGrandTotals" in inp and "colGrandTotals" in inp:
        r = inp["rowGrandTotals"] if isinstance(inp["rowGrandTotals"], bool) else True
        c = inp["colGrandTotals"] if isinstance(inp["colGrandTotals"], bool) else True
        display = "both" if (r and c) else ("row" if r else ("column" if c else "none"))
        return {"display": display}
    if "cacheFields" in inp and "fldIdx" in inp:
        fields = inp["cacheFields"] or []
        idx = int(js_num(inp["fldIdx"]))
        if idx == -2:
            return {"field": "Values"}
        if idx < 0 or idx >= len(fields):
            return {"field": None}
        return {"field": fields[idx]}
    return None


def _eval_form_controls(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "checkedAttr" in inp and "defaultAttr" in inp:
        ca = inp["checkedAttr"]
        da = inp["defaultAttr"]
        checked = ca if isinstance(ca, bool) else (da if isinstance(da, bool) else False)
        return {"checked": checked}
    if "tristate" in inp:
        tristate = js_bool(inp["tristate"])
        cs = inp.get("currentState")
        ds = inp.get("defaultState")
        raw = cs if isinstance(cs, str) else (ds if isinstance(ds, str) else "unchecked")
        state = "checked" if raw == "checked" else ("unknown" if (raw == "unknown" and tristate) else "unchecked")
        return {"state": state}
    if "entries" in inp:
        entries = inp["entries"] or []
        ri = inp.get("resultIdx")
        di = inp.get("defaultIdx")
        idx = ri if is_num(ri) else (di if is_num(di) else 0)
        return {"selected": entries[int(idx)] if 0 <= idx < len(entries) else None}
    if "lockMode" in inp:
        lm = inp["lockMode"]
        mode = lm if isinstance(lm, str) else None
        return {
            "editable": mode not in ("contentLocked", "sdtContentLocked"),
            "deletable": mode not in ("sdtLocked", "sdtContentLocked"),
        }
    if "textValue" in inp:
        txt = js_str(inp["textValue"])
        ml = inp.get("maxLength")
        max_len = ml if is_num(ml) else 0
        return {"text": txt[: int(max_len)] if max_len > 0 else txt}
    if "currentValue" in inp and "defaultValue" in inp:
        cv = inp["currentValue"]
        dv = inp["defaultValue"]
        val = cv if isinstance(cv, str) else (dv if isinstance(dv, str) else "")
        return {"value": val}
    return None


def _eval_spreadsheet_views_outlines(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "zoomScale" in inp:
        zs = inp["zoomScale"]
        raw = zs if is_num(zs) else None
        return {"zoom": 100 if raw is None else min(400, max(10, raw))}
    if is_num(inp.get("outlineLevel")):
        ol = inp["outlineLevel"]
        return {"valid": 0 <= ol <= 7}
    if is_num(inp.get("odfGroupDepth")):
        return {"outlineLevel": min(max(0, inp["odfGroupDepth"]), 7)}
    if "showGridLines" in inp and "rightToLeft" in inp:
        sg = inp["showGridLines"]
        rtl = inp["rightToLeft"]
        return {
            "showGridLines": sg if isinstance(sg, bool) else True,
            "rightToLeft": rtl if isinstance(rtl, bool) else False,
        }
    if "customHeight" in inp:
        drh = inp.get("defaultRowHeight")
        fallback = drh if is_num(drh) else 15
        ch = inp["customHeight"]
        custom = ch if isinstance(ch, bool) else False
        ht = inp.get("ht")
        return {"heightPt": ht if (custom and is_num(ht)) else fallback}
    return None


def _eval_presentation_comments_shows(inp: dict[str, Any]) -> dict[str, Any] | None:
    if isinstance(inp.get("authors"), list) and is_num(inp.get("authorId")):
        aid = inp["authorId"]
        match = next((a for a in inp["authors"] if a["id"] == aid), None)
        return {"author": match["name"] if match else None}
    if isinstance(inp.get("deck"), list) and isinstance(inp.get("showRefs"), list):
        deck_set = set(inp["deck"])
        return {"slides": [s for s in inp["showRefs"] if s in deck_set]}
    if "present" in inp and "browse" in inp and "kiosk" in inp:
        mode = "kiosk" if js_bool(inp["kiosk"]) else ("browse" if js_bool(inp["browse"]) else "present")
        return {"mode": mode}
    if "loopAttr" in inp and "mode" in inp:
        return {"loop": inp["mode"] == "kiosk" or inp["loopAttr"] is True}
    if is_num(inp.get("totalSlides")):
        total = int(inp["totalSlides"])
        if total == 0:
            return {"slides": []}
        s_raw = inp.get("start")
        e_raw = inp.get("end")
        s = max(1, int(s_raw) if is_num(s_raw) else 1)
        e = min(total, int(e_raw) if is_num(e_raw) else total)
        if s > e:
            return {"slides": []}
        return {"slides": list(range(s, e + 1))}
    return None


def _eval_spreadsheet_page_setup(inp: dict[str, Any]) -> dict[str, Any] | None:
    if is_num(inp.get("ooxmlBreakAfter")):
        return {"odfBreakBefore": inp["ooxmlBreakAfter"] + 1}
    if is_num(inp.get("odfBreakBefore")):
        v = inp["odfBreakBefore"]
        return {"ooxmlBreakAfter": v - 1 if v >= 2 else None}
    if isinstance(inp.get("ooxmlPageOrder"), str):
        pmap = {"downThenOver": "ttb", "overThenDown": "ltr"}
        return {"odfPageOrder": pmap.get(inp["ooxmlPageOrder"])}
    if isinstance(inp.get("odfPageOrder"), str):
        pmap = {"ttb": "downThenOver", "ltr": "overThenDown"}
        return {"ooxmlPageOrder": pmap.get(inp["odfPageOrder"])}
    if is_num(inp.get("paperSize")):
        psmap = {1: "letter", 5: "legal", 8: "a3", 9: "a4", 11: "a5"}
        return {"name": psmap.get(inp["paperSize"])}
    if isinstance(inp.get("useFirstPageNumber"), bool):
        if inp["useFirstPageNumber"]:
            fpn = inp.get("firstPageNumber")
            fp = fpn if is_num(fpn) else 1
        else:
            fp = None
        return {"firstPage": fp}
    if isinstance(inp.get("headerRaw"), str):
        left: list[str] = []
        center: list[str] = []
        right: list[str] = []
        sec = 1
        raw = inp["headerRaw"]
        i = 0
        while i < len(raw):
            if raw[i] == "&" and i + 1 < len(raw):
                nxt = raw[i + 1]
                if nxt == "L":
                    sec = 0
                    i += 2
                    continue
                if nxt == "C":
                    sec = 1
                    i += 2
                    continue
                if nxt == "R":
                    sec = 2
                    i += 2
                    continue
                if nxt == "&":
                    if sec == 0:
                        left.append("&")
                    elif sec == 2:
                        right.append("&")
                    else:
                        center.append("&")
                    i += 2
                    continue
            if sec == 0:
                left.append(raw[i])
            elif sec == 2:
                right.append(raw[i])
            else:
                center.append(raw[i])
            i += 1
        return {"left": "".join(left), "center": "".join(center), "right": "".join(right)}
    return None


def _eval_connectors_lines(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "lineWidthEmu" in inp:
        lw = inp["lineWidthEmu"]
        w = lw if is_num(lw) else 9525
        return {"widthEmu": min(w, 20116800)}
    if isinstance(inp.get("ooxmlCap"), str):
        cmap = {"flat": "butt", "rnd": "round", "sq": "square"}
        return {"svgCap": cmap.get(inp["ooxmlCap"])}
    if isinstance(inp.get("svgCap"), str):
        cmap = {"butt": "flat", "round": "rnd", "square": "sq"}
        return {"ooxmlCap": cmap.get(inp["svgCap"])}
    if isinstance(inp.get("ooxmlConnector"), str):
        cmap = {
            "straightConnector1": "line",
            "bentConnector3": "standard",
            "curvedConnector3": "curve",
            "line": "lines",
        }
        return {"odfType": cmap.get(inp["ooxmlConnector"])}
    if isinstance(inp.get("odfType"), str):
        cmap = {
            "line": "straightConnector1",
            "standard": "bentConnector3",
            "curve": "curvedConnector3",
            "lines": "line",
        }
        return {"ooxmlConnector": cmap.get(inp["odfType"])}
    if "arrowType" in inp:
        at = inp["arrowType"]
        has_marker = isinstance(at, str) and at in ("triangle", "stealth", "diamond", "oval", "arrow")
        return {"hasMarker": has_marker}
    if isinstance(inp.get("shapeIds"), list):
        shape_set = set(inp["shapeIds"])
        def check(v: Any) -> bool:
            return (not is_num(v)) or (v in shape_set)
        return {"valid": check(inp.get("startId")) and check(inp.get("endId"))}
    return None


def _eval_pdf_syntax_xref(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "revisions" in inp and "objNum" in inp:
        target = js_num(inp["objNum"])
        found: int | float | None = None
        for rev in inp["revisions"]:
            for oid, off in rev:
                if oid == target:
                    found = off
        return {"offset": found}
    if "major" in inp and "minor" in inp:
        maj = js_num(inp["major"])
        mn = js_num(inp["minor"])
        return {"valid": (maj == 1 and mn <= 7) or (maj == 2 and mn == 0)}
    if "status" in inp:
        return {"free": js_str(inp["status"]) == "f"}
    return None


def _eval_pdf_pages_boxes(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "mX0" in inp:
        return {
            "x0": max(js_num(inp["mX0"]), js_num(inp["cX0"])),
            "y0": max(js_num(inp["mY0"]), js_num(inp["cY0"])),
            "x1": min(js_num(inp["mX1"]), js_num(inp["cX1"])),
            "y1": min(js_num(inp["mY1"]), js_num(inp["cY1"])),
        }
    if "deg" in inp:
        d = js_num(inp["deg"]) % 360
        return {"rotate": math.floor(d / 90) * 90}
    if "rawPts" in inp and "userUnitScaled100" in inp:
        return {"pts": math.floor((js_num(inp["rawPts"]) * js_num(inp["userUnitScaled100"])) / 100)}
    if "pageVal" in inp or "parentVal" in inp:
        return {"resolved": coalesce(inp.get("pageVal"), inp.get("parentVal"))}
    return None


def _eval_pdf_graphics_ctm(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "a" in inp and "x" in inp:
        a, b, c = js_num(inp["a"]), js_num(inp["b"]), js_num(inp["c"])
        d, e, f = js_num(inp["d"]), js_num(inp["e"]), js_num(inp["f"])
        x, y = js_num(inp["x"]), js_num(inp["y"])
        return {"x": a * x + c * y + e, "y": b * x + d * y + f}
    if "a" in inp and "b" in inp and "c" in inp:
        a, b, c = js_num(inp["a"]), js_num(inp["b"]), js_num(inp["c"])
        p = a + b - c
        pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
        pred = a if (pa <= pb and pa <= pc) else (b if pb <= pc else c)
        return {"pred": pred}
    if "blendMode" in inp:
        valid = js_str(inp["blendMode"]) in {
            "Normal", "Multiply", "Screen", "Overlay", "Darken", "Lighten",
            "ColorDodge", "ColorBurn", "HardLight", "SoftLight",
            "Difference", "Exclusion", "Hue", "Saturation", "Color", "Luminosity",
        }
        return {"valid": valid}
    return None


def _eval_pdf_fonts_security(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "toUnicode" in inp or "encoding" in inp:
        return {"text": coalesce(inp.get("toUnicode"), inp.get("encoding"))}
    if "pMask" in inp and "bitPos" in inp:
        mask = int(js_num(inp["pMask"])) & 0xFFFFFFFF
        bit = int(js_num(inp["bitPos"]))
        return {"allowed": bit >= 1 and (((mask >> (bit - 1)) & 1) == 1)}
    if "v" in inp and "r" in inp:
        v = js_num(inp["v"])
        r = js_num(inp["r"])
        if v in (1, 2):
            cipher = "RC4"
        elif v == 4:
            cipher = "AES-128-or-RC4"
        elif v == 5 and r in (5, 6):
            cipher = "AES-256"
        else:
            cipher = "unsupported"
        return {"cipher": cipher}
    if "fontSubtype" in inp:
        valid = js_str(inp["fontSubtype"]) in {
            "Type0", "Type1", "MMType1", "Type3", "TrueType", "CIDFontType0", "CIDFontType2",
        }
        return {"valid": valid}
    if "isSymbolic" in inp and "hasEncoding" in inp and "hasNonEmptyToUnicode" in inp:
        sym = js_bool(inp["isSymbolic"])
        enc = js_bool(inp["hasEncoding"])
        tu = js_bool(inp["hasNonEmptyToUnicode"])
        if sym and not enc:
            glyph_source = "embeddedCmap"
        elif tu:
            glyph_source = "toUnicode"
        elif enc:
            glyph_source = "encoding"
        else:
            glyph_source = "embeddedCmap"
        return {"glyphSource": glyph_source}
    if "macStyle" in inp and "os2WeightClass" in inp and "os2FsSelection" in inp:
        ms = int(js_num(inp["macStyle"]))
        wc = js_num(inp["os2WeightClass"])
        fs = int(js_num(inp["os2FsSelection"]))
        return {
            "isBold": (ms & 1) != 0 or wc >= 600 or (fs & 32) != 0,
            "isItalic": (ms & 2) != 0 or (fs & 1) != 0,
        }
    if "aglGlyphName" in inp:
        g = js_str(inp["aglGlyphName"])
        dot = g.find(".")
        return {"baseGlyph": g if dot == -1 else g[:dot]}
    if "toUnicodeCandidate" in inp:
        raw = inp["toUnicodeCandidate"]
        s = raw if isinstance(raw, str) else None
        return {"fallbackToAgl": s in (None, "", "\uFFFD")}
    if "type1LenIV" in inp:
        return {"encrypted": js_num(inp["type1LenIV"]) >= 0}
    if "fmA" in inp and "fmB" in inp and "fmC" in inp and "fmD" in inp:
        a, b, c, d = js_num(inp["fmA"]), js_num(inp["fmB"]), js_num(inp["fmC"]), js_num(inp["fmD"])
        return {"pureScale": b == 0 and c == 0 and a != 0 and d != 0}
    if "trmSxMilli" in inp and "trmSyMilli" in inp:
        sx, sy = js_num(inp["trmSxMilli"]), js_num(inp["trmSyMilli"])
        return {"anisotropic": sy > 0 and abs(sx * 1000 - sy * 1000) > sy * 5}
    return None


def _eval_pdf_patterns_ocg_sig(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "policy" in inp and "states" in inp:
        pol = js_str(inp["policy"])
        bs = [js_bool(x) for x in inp["states"]]
        if pol == "AllOn":
            visible = all(bs)
        elif pol == "AnyOn":
            visible = any(bs)
        elif pol == "AnyOff":
            visible = any(not b for b in bs)
        elif pol == "AllOff":
            visible = all(not b for b in bs)
        else:
            visible = any(bs)
        return {"visible": visible}
    if "shadingType" in inp:
        t = js_num(inp["shadingType"])
        return {"valid": 1 <= t <= 7}
    if "functionType" in inp:
        return {"valid": js_num(inp["functionType"]) in (0, 2, 3, 4)}
    if "off1" in inp:
        off1, len1 = js_num(inp["off1"]), js_num(inp["len1"])
        off2, len2, fl = js_num(inp["off2"]), js_num(inp["len2"]), js_num(inp["fileLen"])
        return {"valid": off1 == 0 and off1 + len1 < off2 and off2 + len2 <= fl}
    if "docMdpP" in inp and "action" in inp:
        p = js_num(inp["docMdpP"])
        act = js_str(inp["action"])
        if p == 1:
            allowed = False
        elif p == 2:
            allowed = act in ("fillForm", "sign")
        elif p == 3:
            allowed = act in ("fillForm", "sign", "annotate")
        else:
            allowed = False
        return {"allowed": allowed}
    if "b0" in inp and "b1" in inp and "b2" in inp:
        b0, b1, b2 = js_num(inp["b0"]), js_num(inp["b1"]), js_num(inp["b2"])
        if b0 == 0xFE and b1 == 0xFF:
            enc = "UTF-16BE"
        elif b0 == 0xEF and b1 == 0xBB and b2 == 0xBF:
            enc = "UTF-8"
        else:
            enc = "PDFDocEncoding"
        return {"encoding": enc}
    return None


def _eval_pdf_paths_extgstate(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "lc" in inp:
        return {"valid": js_num(inp["lc"]) <= 2}
    if "lj" in inp:
        return {"valid": js_num(inp["lj"]) <= 2}
    if "evenOdd" in inp and "crossings" in inp:
        eo = js_bool(inp["evenOdd"])
        c = js_num(inp["crossings"])
        return {"inside": (abs(c) % 2 == 1) if eo else (c != 0)}
    if "hexDigits" in inp:
        return {"bytes": math.floor((js_num(inp["hexDigits"]) + 1) / 2)}
    if "declaredLen" in inp and "actualLen" in inp:
        dec, act = js_num(inp["declaredLen"]), js_num(inp["actualLen"])
        return {"valid": dec > 0 and dec == act}
    if "miterRatioScaled1000" in inp and "miterLimitScaled1000" in inp:
        return {"bevel": js_num(inp["miterRatioScaled1000"]) > js_num(inp["miterLimitScaled1000"])}
    if "hasActiveClip" in inp and "subpathCount" in inp and "isStroked" in inp:
        return {
            "clipped": js_bool(inp["hasActiveClip"])
            and (js_num(inp["subpathCount"]) > 0 or js_bool(inp["isStroked"]))
        }
    if "earlierOpIdx" in inp and "laterOpIdx" in inp:
        return {"onTop": js_num(inp["laterOpIdx"]) > js_num(inp["earlierOpIdx"])}
    if "hasActiveBlendMode" in inp and "imageHasActiveClip" in inp:
        return {
            "inheritsBlendMode": js_bool(inp["hasActiveBlendMode"]),
            "inheritsClip": js_bool(inp["imageHasActiveClip"]),
        }
    return None


def _eval_pdf_interactive_structure(inp: dict[str, Any]) -> dict[str, Any] | None:
    def flag_set(flags: int, bit1: int) -> bool:
        return bit1 >= 1 and ((((flags & 0xFFFFFFFF) >> (bit1 - 1)) & 1) == 1)

    if "flags" in inp:
        flags = int(js_num(inp["flags"]))
        if flag_set(flags, 6):
            return {"suppressed": flag_set(flags, 2) or flag_set(flags, 6)}
        return {"printable": flag_set(flags, 3) and not flag_set(flags, 2)}
    if "ff" in inp:
        return {"readOnly": flag_set(int(js_num(inp["ff"])), 1)}
    if "actionType" in inp:
        unsafe = js_str(inp["actionType"]) in {"Launch", "JavaScript", "SubmitForm", "ImportData", "GoToR", "URI"}
        return {"unsafe": unsafe}
    if "style" in inp:
        valid = js_str(inp["style"]) in {
            "Split", "Blinds", "Box", "Wipe", "Dissolve", "Glitter", "R", "Fly", "Push", "Cover", "Uncover", "Fade",
        }
        return {"valid": valid}
    if "pts" in inp and "scaleNum" in inp and "scaleDen" in inp:
        pts, num, den = js_num(inp["pts"]), js_num(inp["scaleNum"]), js_num(inp["scaleDen"])
        return {"units": 0 if den == 0 else math.floor((pts * num) / den)}
    return None


def _eval_pdf_crypto_filters(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "v" in inp and "lengthBits" in inp:
        v = js_num(inp["v"])
        ln = js_num(inp["lengthBits"])
        return {"bytes": 5 if v == 1 else (32 if v == 5 else math.floor(ln / 8))}
    if "v" in inp:
        v = js_num(inp["v"])
        return {"needsObjKey": 1 <= v <= 4}
    if "k" in inp:
        k = js_num(inp["k"])
        return {"mode": "Group4" if k < 0 else ("Group3-1D" if k == 0 else "Group3-2D")}
    if "components" in inp:
        return {"colorTransform": 1 if js_num(inp["components"]) == 3 else 0}
    if "chars" in inp:
        chars = js_num(inp["chars"])
        full = math.floor(chars / 5) * 4
        rem = chars % 5
        return {"bytes": full + (rem - 1) if rem >= 2 else full}
    if "coordsLen" in inp:
        n = js_num(inp["coordsLen"])
        return {"quads": math.floor(n / 8) if n % 8 == 0 else 0}
    return None


def _eval_pdf_doc_formatting(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "w0" in inp and "tjAdj" in inp:
        w0, tj, tfs = js_num(inp["w0"]), js_num(inp["tjAdj"]), js_num(inp["tfs"])
        tc, tw = js_num(inp["tc"]), js_num(inp["tw"])
        sp = js_bool(inp["isSingleByteSpace"])
        tz = js_num(inp["tzPct"])
        unscaled = (w0 - tj) * tfs + (tc + (tw if sp else 0)) * 1000
        return {"milliPt": trunc_div(unscaled * tz, 100)}
    if "x0" in inp and "rotDeg" in inp:
        w = js_num(inp["x1"]) - js_num(inp["x0"])
        h = js_num(inp["y1"]) - js_num(inp["y0"])
        r = js_num(inp["rotDeg"]) % 360
        return {"width": h, "height": w} if r in (90, 270) else {"width": w, "height": h}
    if "cropTopY" in inp and "pdfY" in inp:
        return {"screenY": js_num(inp["cropTopY"]) - js_num(inp["pdfY"])}
    if "trClip" in inp:
        tr = js_num(inp["trClip"])
        return {"clips": 4 <= tr <= 7}
    if "trFill" in inp:
        return {"fills": js_num(inp["trFill"]) in (0, 2, 4, 6)}
    if "isMultiByte" in inp and "charCode" in inp:
        return {"applies": (not js_bool(inp["isMultiByte"])) and js_num(inp["charCode"]) == 32}
    if "tfs" in inp and "tmScaleY" in inp:
        return {"pts": abs(js_num(inp["tfs"]) * js_num(inp["tmScaleY"]))}
    if "tjAdj" in inp and "spaceWidth" in inp:
        gap = -js_num(inp["tjAdj"])
        sw = js_num(inp["spaceWidth"])
        if gap < 100:
            regime = "kerning"
        elif gap * 2 < sw:
            regime = "tracking"
        elif gap * 2 < sw * 3:
            regime = "wordSpace"
        else:
            regime = "tabularJump"
        return {"regime": regime}
    if "baseFontSuffix" in inp:
        s = js_str(inp["baseFontSuffix"])
        if s in ("-Blk", "-BlkCn", "-Black"):
            w = 900
        elif s in ("-Bd", "-BdIt", "-Bold"):
            w = 700
        elif s in ("-Dm", "-SemiBd", "-Demi"):
            w = 600
        else:
            w = 400
        return {"weight": w}
    return None


def _eval_pdf_shading_composition(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "ab" in inp and "as" in inp:
        ab, as_ = js_num(inp["ab"]), js_num(inp["as"])
        return {"alphaMilli": ab + as_ - math.floor((ab * as_) / 1000)}
    if "op" in inp and "cb" in inp and "cs" in inp:
        op = js_str(inp["op"])
        cb, cs = js_num(inp["cb"]), js_num(inp["cs"])
        if op == "Multiply":
            milli = math.floor((cb * cs) / 1000)
        elif op == "Screen":
            milli = cb + cs - math.floor((cb * cs) / 1000)
        else:
            milli = abs(cb - cs)
        return {"milli": milli}
    if "r" in inp and "g" in inp and "b" in inp:
        return {"lumMilli": math.floor((300 * js_num(inp["r"]) + 590 * js_num(inp["g"]) + 110 * js_num(inp["b"])) / 1000)}
    if "outlineCount" in inp:
        return {"collapsed": js_num(inp["outlineCount"]) < 0}
    if "pageLayout" in inp:
        return {"soloCover": js_str(inp["pageLayout"]) in ("TwoPageRight", "TwoColumnRight")}
    return None


def _eval_pdf_color_producers(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "c" in inp and "m" in inp and "y" in inp and "k" in inp:
        c, m, y, k = js_num(inp["c"]), js_num(inp["m"]), js_num(inp["y"]), js_num(inp["k"])
        return {
            "r": 1000 - min(1000, c + k),
            "g": 1000 - min(1000, m + k),
            "b": 1000 - min(1000, y + k),
        }
    if "a" in inp and "b" in inp and "c" in inp and "d" in inp:
        return {"singular": js_num(inp["a"]) * js_num(inp["d"]) - js_num(inp["b"]) * js_num(inp["c"]) == 0}
    if "w" in inp and "h" in inp:
        area = js_num(inp["w"]) * js_num(inp["h"])
        return {"winding": 1 if area > 0 else (-1 if area < 0 else 0)}
    if "hival" in inp:
        return {"valid": js_num(inp["hival"]) <= 255}
    if "obj1" in inp and "obj2" in inp:
        return {
            "distinct": js_num(inp["obj1"]) != js_num(inp["obj2"])
            or js_num(inp["gen1"]) != js_num(inp["gen2"])
        }
    if "intent" in inp:
        return {
            "valid": js_str(inp["intent"])
            in {"AbsoluteColorimetric", "RelativeColorimetric", "Saturation", "Perceptual"}
        }
    if "headingLevel" in inp:
        return {"valid": js_num(inp["headingLevel"]) >= 1}
    return None


def _eval_presentation_visuals_media(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "origEmu" in inp and "startPer100k" in inp and "endPer100k" in inp:
        kept = 100000 - js_num(inp["startPer100k"]) - js_num(inp["endPer100k"])
        return {"emu": 0 if kept <= 0 else trunc_div(js_num(inp["origEmu"]) * kept, 100000)}
    if "styleIdx" in inp:
        idx = js_num(inp["styleIdx"])
        if idx == 0:
            lst = "none"
        elif idx <= 999:
            lst = "fmtScheme"
        elif idx >= 1001:
            lst = "bgFillStyleLst"
        else:
            lst = "invalid"
        return {"list": lst}
    if "isHorizontal" in inp:
        exp = inp.get("explicit")
        emu = js_num(exp) if exp is not None else (91440 if js_bool(inp["isHorizontal"]) else 45720)
        return {"emu": emu}
    if "anchor" in inp:
        amap = {"t": "top", "ctr": "middle", "b": "bottom", "just": "justify"}
        return {"odf": amap.get(js_str(inp["anchor"]))}
    if "shapeName" in inp:
        return {"explicitPair": js_str(inp["shapeName"]).startswith("!!")}
    if "marL" in inp and "indent" in inp:
        return {"firstLineEmu": max(0, js_num(inp["marL"]) + js_num(inp["indent"]))}
    return None


def _eval_presentation_masters_anim(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "sldBg" in inp or "layoutBg" in inp or "masterBg" in inp:
        return {"bg": coalesce(inp.get("sldBg"), inp.get("layoutBg"), inp.get("masterBg"), "white")}
    if "jump" in inp:
        jmap = {
            "nextslide": "next-page",
            "previousslide": "previous-page",
            "firstslide": "first-page",
            "lastslide": "last-page",
            "endshow": "stop",
        }
        return {"odf": jmap.get(js_str(inp["jump"]))}
    if "actionUri" in inp:
        u = js_str(inp["actionUri"])
        return {"safe": not u.startswith("ppaction://program") and not u.startswith("ppaction://hlinkfile")}
    if "layoutShow" in inp and "slideShow" in inp:
        return {"visible": js_bool(inp["layoutShow"]) and js_bool(inp["slideShow"])}
    if "normMilli" in inp and "sldDimEmu" in inp:
        return {"emu": trunc_div(js_num(inp["normMilli"]) * js_num(inp["sldDimEmu"]), 1000)}
    if "sixtyThousandths" in inp:
        return {"deg": trunc_div(js_num(inp["sixtyThousandths"]), 60000)}
    return None


def _eval_pdf_archival_and_forms(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "hasEncrypt" in inp and "hasTransparency" in inp and "filterName" in inp:
        f = js_str(inp["filterName"])
        permitted = (
            (not js_bool(inp["hasEncrypt"]))
            and (not js_bool(inp["hasTransparency"]))
            and f not in ("LZWDecode", "JBIG2Decode", "JPXDecode")
        )
        return {"permitted": permitted}
    if "hasTrimBox" in inp and "hasArtBox" in inp:
        return {"conflict": js_bool(inp["hasTrimBox"]) and js_bool(inp["hasArtBox"])}
    if "baseFont" in inp:
        bf = js_str(inp["baseFont"])
        return {"valid": len(bf) >= 7 and bf[6] == "+" and _is_ascii_upper(bf[:6])}
    if "q" in inp:
        q = js_num(inp["q"])
        return {"align": "center" if q == 1 else ("right" if q == 2 else "left")}
    if "rectWidthPts" in inp and "maxLen" in inp:
        ml = js_num(inp["maxLen"])
        return {"cellMilliPt": 0 if ml == 0 else math.floor((js_num(inp["rectWidthPts"]) * 1000) / ml)}
    if "tfSizeMilliPt" in inp:
        return {"autoSize": js_num(inp["tfSizeMilliPt"]) == 0}
    if "prevIsWhitespace" in inp and "nextIsWhitespaceOrDelim" in inp:
        return {"valid": js_bool(inp["prevIsWhitespace"]) and js_bool(inp["nextIsWhitespaceOrDelim"])}
    if "tu" in inp and "parentTu" in inp and "contents" in inp and "t" in inp:
        def pick(v: Any) -> str | None:
            return v if isinstance(v, str) else None
        return {"label": coalesce(pick(inp["tu"]), pick(inp["parentTu"]), pick(inp["contents"]), pick(inp["t"]))}
    if "pageTabs" in inp:
        return {"valid": js_str(inp["pageTabs"]) in {"R", "C", "S", "A", "W"}}
    if "isArtifact" in inp and "glyphText" in inp:
        if js_bool(inp["isArtifact"]):
            return {"text": None}
        at_raw = inp.get("actualText")
        at = at_raw if isinstance(at_raw, str) else None
        return {"text": coalesce(at, js_str(inp["glyphText"]))}
    if "tableScope" in inp:
        return {"valid": js_str(inp["tableScope"]) in {"Row", "Column", "Both"}}
    if "hasActualText" in inp and "hasReversedChars" in inp and "isVisualRtlRun" in inp:
        if js_bool(inp["hasActualText"]):
            mode = "actualText"
        elif js_bool(inp["hasReversedChars"]) or js_bool(inp["isVisualRtlRun"]):
            mode = "reverseRtlPreserveLtrAndMirrorBrackets"
        else:
            mode = "preserveOrder"
        return {"mode": mode}
    if "rtlBracket" in inp:
        bmap = {"(": ")", ")": "(", "[": "]", "]": "[", "{": "}", "}": "{"}
        c = js_str(inp["rtlBracket"])
        return {"mirrored": bmap.get(c, c)}
    return None


def _eval_pdf_viewer_edge_cases(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "columns" in inp and "colors" in inp and "bpc" in inp:
        return {"rowBytes": math.floor((js_num(inp["columns"]) * js_num(inp["colors"]) * js_num(inp["bpc"]) + 7) / 8)}
    if "colors" in inp and "bpc" in inp:
        return {"pixelBytes": math.floor((js_num(inp["colors"]) * js_num(inp["bpc"]) + 7) / 8)}
    if "predictor" in inp:
        p = js_num(inp["predictor"])
        return {"valid": p in (1, 2) or (10 <= p <= 15)}
    if "rMilli" in inp and "gMilli" in inp and "bMilli" in inp:
        return {
            "yMilli": math.floor(
                (300 * js_num(inp["rMilli"]) + 590 * js_num(inp["gMilli"]) + 110 * js_num(inp["bMilli"])) / 1000
            )
        }
    if "objNum" in inp and "encryptObjNum" in inp:
        return {
            "encrypt": (
                js_num(inp["objNum"]) != js_num(inp["encryptObjNum"])
                and (not js_bool(inp.get("isXrefStream")))
                and (not js_bool(inp.get("isUnencryptedMeta")))
            )
        }
    if "hasUf" in inp and "hasF" in inp:
        if js_bool(inp["hasUf"]):
            key = "UF"
        elif js_bool(inp["hasF"]):
            key = "F"
        elif js_bool(inp.get("hasUnix")):
            key = "Unix"
        elif js_bool(inp.get("hasDos")):
            key = "DOS"
        elif js_bool(inp.get("hasMac")):
            key = "Mac"
        else:
            key = "none"
        return {"key": key}
    if "gen" in inp:
        return {"valid": js_num(inp["gen"]) <= 65535}
    if "lineWidthMilliPt" in inp and "minDevicePixelMilliPt" in inp:
        lw = js_num(inp["lineWidthMilliPt"])
        return {"widthMilliPt": js_num(inp["minDevicePixelMilliPt"]) if lw == 0 else lw}
    return None


def _eval_pdf_image_and_functions(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "sample" in inp and "minVal" in inp and "maxVal" in inp:
        s = js_num(inp["sample"])
        return {"masked": js_num(inp["minVal"]) <= s <= js_num(inp["maxVal"])}
    if "preblendedMilli" in inp and "matteMilli" in inp and "alphaMilli" in inp:
        c = js_num(inp["preblendedMilli"])
        m = js_num(inp["matteMilli"])
        a = js_num(inp["alphaMilli"])
        return {"channelMilli": m if a <= 0 else m + trunc_div((c - m) * 1000, a)}
    if "x" in inp and "bounds" in inp:
        x = js_num(inp["x"])
        bs = [js_num(v) for v in inp["bounds"]]
        idx = len(bs)
        for i, b in enumerate(bs):
            if x < b:
                idx = i
                break
        return {"index": idx}
    if "bps" in inp:
        return {"valid": js_num(inp["bps"]) in {1, 2, 4, 8, 12, 16, 24, 32}}
    if "isPatternPaint" in inp:
        return {"usesBackground": js_bool(inp["isPatternPaint"])}
    if "userSet" in inp and "baseVisible" in inp and "isPrint" in inp:
        if js_bool(inp["userSet"]):
            return {"visible": js_bool(inp["baseVisible"])}
        if not js_bool(inp["baseVisible"]):
            return {"visible": False}
        u = inp.get("printState") if js_bool(inp["isPrint"]) else inp.get("viewState")
        return {"visible": u if isinstance(u, bool) else True}
    if "smaskInData" in inp:
        m = js_num(inp["smaskInData"])
        return {"mode": "unpremultiplied" if m == 1 else ("premultiplied" if m == 2 else "ignore")}
    return None


def _eval_vml_metafiles(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "x" in inp:
        size = js_num(inp["coordSize"])
        projected = (
            0
            if size == 0
            else ediv((js_num(inp["x"]) - js_num(inp["coordOrigin"])) * js_num(inp["boxExtent"]), size)
        )
        return {"projected": projected}
    if "vmlFixed65536" in inp:
        return {"perMille": ediv(js_num(inp["vmlFixed65536"]) * 1000, 65536)}
    if "vmlFlip" in inp:
        flips = {
            "x": (True, False),
            "y": (False, True),
            "xy": (True, True),
            "yx": (True, True),
        }
        flip_x, flip_y = flips.get(js_str(inp["vmlFlip"]), (False, False))
        return {"flipX": flip_x, "flipY": flip_y}
    if "emfSignature" in inp:
        return {"valid": js_num(inp["emfSignature"]) == 0x464D4520}
    if "emfFrameLo" in inp:
        span = (js_num(inp["emfFrameHi"]) - js_num(inp["emfFrameLo"])) * 1440
        return {"twips": ediv(span, 2540)}
    if "emfIhObject" in inp:
        return {"isStock": js_num(inp["emfIhObject"]) >= 0x80000000}
    if "emfPlusCommentId" in inp:
        return {"valid": js_num(inp["emfPlusCommentId"]) == 0x2B464D45}
    if "emfPlusDualFlags" in inp:
        return {"isDual": (int(js_num(inp["emfPlusDualFlags"])) & 1) != 0}
    if "emfPlusContFlags" in inp:
        return {"isContinuation": (int(js_num(inp["emfPlusContFlags"])) & 0x8000) != 0}
    return None


def _eval_dml_guides_effects(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "guideOp" in inp:
        op = js_str(inp["guideOp"])
        x, y, z = js_num(inp["x"]), js_num(inp["y"]), js_num(inp["z"])
        if op == "*/":
            value = 0 if z == 0 else ediv(x * y, z)
        elif op == "+-":
            value = x + y - z
        elif op == "+/":
            value = 0 if z == 0 else ediv(x + y, z)
        elif op == "?:":
            value = y if x > 0 else z
        elif op == "abs":
            value = abs(x)
        elif op == "max":
            value = max(x, y)
        elif op == "min":
            value = min(x, y)
        elif op == "pin":
            value = x if y < x else (z if y > z else y)
        elif op == "val":
            value = x
        else:
            value = 0
        return {"value": value}
    if "builtInName" in inp:
        w, h = js_num(inp["w"]), js_num(inp["h"])
        table = {
            "l": 0, "t": 0, "r": w, "w": w, "b": h, "h": h,
            "hc": ediv(w, 2), "wd2": ediv(w, 2), "vc": ediv(h, 2), "hd2": ediv(h, 2),
            "ss": min(w, h), "ls": max(w, h),
            "cd2": 10800000, "cd4": 5400000, "cd8": 2700000, "3cd4": 16200000,
        }
        return {"value": table.get(js_str(inp["builtInName"]))}
    if "alphaModFix" in inp:
        amt = js_num(inp["alphaModFix"])
        return {"clamped": 0 if amt < 0 else (100000 if amt > 100000 else amt)}
    if "hasDspDrawing" in inp:
        source = (
            "dspDrawing"
            if js_bool(inp["hasDspDrawing"])
            else ("dataModelOutline" if js_bool(inp.get("hasDataModel")) else "none")
        )
        return {"source": source}
    if "smartArtPtType" in inp:
        return {"semantic": js_str(inp["smartArtPtType"]) in ("doc", "node", "asst")}
    return None


def _eval_odf_pdf_deep(inp: dict[str, Any]) -> dict[str, Any] | None:
    fn = js_str(inp.get("fn"))
    if fn == "odfGeomIf":
        return {"value": js_num(inp["a"]) if js_num(inp["cond"]) > 0 else js_num(inp["b"])}
    if fn == "odfViewBox":
        s = inp.get("explicitSpan")
        return {"span": s if (is_num(s) and s > 0) else 21600}
    if fn == "odfIndexSource":
        return {"source": "index-body" if inp.get("hasIndexBody") is True else "empty"}
    if fn == "afSimpleCalc":
        vals = [js_num(v) for v in inp["vals"]]
        n = len(vals)
        total = sum(vals)
        value: int | float = 0
        if n > 0:
            op = js_str(inp["op"])
            if op == "SUM":
                value = total
            elif op == "PRD":
                value = 1
                for v in vals:
                    value *= v
            elif op == "MIN":
                value = min(vals)
            elif op == "MAX":
                value = max(vals)
            elif op == "AVG":
                value = math.floor(total / n)
        return {"value": value}
    if fn == "fullRevisionByteRange":
        off0, len0 = js_num(inp["off0"]), js_num(inp["len0"])
        off1, len1 = js_num(inp["off1"]), js_num(inp["len1"])
        rev_end = js_num(inp["revEnd"])
        return {"valid": off0 == 0 and len0 > 0 and off0 + len0 < off1 and off1 + len1 == rev_end}
    if fn == "fieldMdpLocks":
        fields = inp["fields"]
        target = js_str(inp["target"])
        action = js_str(inp["action"])
        if action == "All":
            locked = True
        elif action == "Include":
            locked = target in fields
        elif action == "Exclude":
            locked = target not in fields
        else:
            locked = False
        return {"locked": locked}
    if fn == "xfaMode":
        has_xfa = inp.get("hasXfa") is True
        has_acro = inp.get("hasAcroPages") is True
        return {"mode": "acroform" if not has_xfa else ("static-xfa" if has_acro else "dynamic-xfa")}
    return None


def _eval_animations_timing(inp: dict[str, Any]) -> dict[str, Any] | None:
    # Mirrors formal/lean Presentations (animation timing): total duration with autoRev
    # doubling, static final/initial frame visibility, and click-triggered node types.
    if "durMs" in inp and "repeatCount" in inp:
        cycle = inp["durMs"] * 2 if inp.get("autoRev") is True else inp["durMs"]
        return {"totalMs": cycle * inp["repeatCount"]}
    if "hasExit" in inp:
        if inp["hasExit"] is True:
            return {"finalVisible": False}
        if inp.get("hasEntrance") is True:
            return {"finalVisible": True}
        return {"finalVisible": inp.get("initiallyVisible") is True}
    if "hasEntrance" in inp:
        return {"initialVisible": False if inp["hasEntrance"] is True else inp.get("initiallyVisible") is True}
    if "nodeType" in inp:
        return {"clickTriggered": js_str(inp["nodeType"]) in ("clickEffect", "on-click")}
    return None


def _iwork_varint_prefix(bytes_: list[int]) -> dict[str, Any]:
    # Mirrors formal/lean IworkIwa.decodeVarintGo: base-128, max 10 bytes, bytes < 256.
    acc = 0
    shift = 0
    for n, b in enumerate(bytes_):
        if b >= 256 or n >= 10:
            break
        acc += (b % 128) * (1 << shift)
        if b < 128:
            return {"value": acc, "consumed": n + 1}
        shift += 7
    return {"value": None, "consumed": None}


def _eval_iwork_iwa(inp: dict[str, Any]) -> dict[str, Any] | None:
    # Mirrors formal/lean IworkIwa: .iwa chunk header, varint prefix, Snappy tag kind,
    # container era priority, TST tile coordinates and TSWP offset bounds.
    op = inp.get("op")
    if op == "decode_iwa_chunk_header":
        b0, b1, b2, b3 = inp["b0"], inp["b1"], inp["b2"], inp["b3"]
        ok = b0 == 0 and b1 < 256 and b2 < 256 and b3 < 256
        return {"length": b1 + b2 * 256 + b3 * 65536 if ok else None}
    if op == "decode_varint_prefix":
        return _iwork_varint_prefix(list(inp["bytes"]))
    if op == "snappy_tag_kind":
        kind = ["literal", "copy1", "copy2", "copy4"][inp["tagByte"] % 4]
        return {"kind": kind}
    if op == "classify_iwork_era":
        if inp.get("hasEncryptedMarker") is True:
            era = "encrypted"
        elif inp.get("hasIndexIwa") is True:
            era = "iwa-flat"
        elif inp.get("hasNestedIndexZip") is True:
            era = "iwa-nested-zip"
        elif inp.get("hasIndexXml") is True:
            era = "legacy-09-xml"
        else:
            era = "unknown"
        return {"era": era}
    if op == "tst_tile_coords":
        r = inp["rowIdx"]
        return {"tile": r // 256, "rowInTile": r % 256}
    if op == "is_valid_tswp_offset":
        return {"valid": inp["charIndex"] <= inp["utf16Len"]}
    return None


def _eval_wml_modern(inp: dict[str, Any]) -> dict[str, Any] | None:
    if "parentVal" in inp:
        value = js_str(inp["changeVal"]) if inp.get("showOriginal") is True else js_str(inp["parentVal"])
        return {"value": value}
    if "doneAttr" in inp:
        return {"resolved": inp["doneAttr"] == "1"}
    if "hex8" in inp:
        hx = js_str(inp["hex8"])
        if not _is_hex_str(hx, 8):
            return {"valid": False}
        v = int(hx, 16)
        return {"valid": 1 <= v <= 0x7FFFFFFF}
    if "guidA" in inp:
        return {"match": _norm_guid(js_str(inp["guidA"])) == _norm_guid(js_str(inp["guidB"]))}
    return None


_SUITE_EVALUATORS = {
    "units": _eval_units,
    "opc": _eval_opc,
    "style-resolution": _eval_style_resolution,
    "tables": _eval_tables,
    "fields": _eval_fields,
    "numbering": _eval_numbering,
    "page-layout": _eval_page_layout,
    "paragraph-layout": _eval_paragraph_layout,
    "links-notes": _eval_links_notes,
    "drawings": _eval_drawings,
    "decorations-borders": _eval_decorations_borders,
    "revisions-comments": _eval_revisions_comments,
    "tabs-breaks": _eval_tabs_breaks,
    "fonts-scripts": _eval_fonts_scripts,
    "columns-bidi-sdt": _eval_columns_bidi_sdt,
    "spreadsheet-cells": _eval_spreadsheet_cells,
    "presentation-slides": _eval_presentation_slides,
    "tables-advanced": _eval_tables_advanced,
    "settings-metadata": _eval_settings_metadata,
    "spreadsheet-formats": _eval_spreadsheet_formats,
    "drawing-transforms": _eval_drawing_transforms,
    "charts": _eval_charts,
    "math-equations": _eval_math_equations,
    "security-packaging": _eval_security_packaging,
    "theme-colors": _eval_theme_colors,
    "markup-compat": _eval_markup_compat,
    "spreadsheet-tables-filters": _eval_spreadsheet_tables_filters,
    "formula-semantics": _eval_formula_semantics,
    "presentation-transitions": _eval_presentation_transitions,
    "spreadsheet-validation": _eval_spreadsheet_validation,
    "presentation-text-layout": _eval_presentation_text_layout,
    "spreadsheet-pivottables": _eval_spreadsheet_pivottables,
    "form-controls": _eval_form_controls,
    "spreadsheet-views-outlines": _eval_spreadsheet_views_outlines,
    "presentation-comments-shows": _eval_presentation_comments_shows,
    "spreadsheet-page-setup": _eval_spreadsheet_page_setup,
    "connectors-lines": _eval_connectors_lines,
    "pdf-syntax-xref": _eval_pdf_syntax_xref,
    "pdf-pages-boxes": _eval_pdf_pages_boxes,
    "pdf-graphics-ctm": _eval_pdf_graphics_ctm,
    "pdf-fonts-security": _eval_pdf_fonts_security,
    "pdf-patterns-ocg-sig": _eval_pdf_patterns_ocg_sig,
    "pdf-paths-extgstate": _eval_pdf_paths_extgstate,
    "pdf-interactive-structure": _eval_pdf_interactive_structure,
    "pdf-crypto-filters": _eval_pdf_crypto_filters,
    "pdf-doc-formatting": _eval_pdf_doc_formatting,
    "pdf-shading-composition": _eval_pdf_shading_composition,
    "pdf-color-producers": _eval_pdf_color_producers,
    "presentation-visuals-media": _eval_presentation_visuals_media,
    "presentation-masters-anim": _eval_presentation_masters_anim,
    "pdf-archival-and-forms": _eval_pdf_archival_and_forms,
    "pdf-viewer-edge-cases": _eval_pdf_viewer_edge_cases,
    "pdf-image-and-functions": _eval_pdf_image_and_functions,
    "vml-metafiles": _eval_vml_metafiles,
    "dml-guides-effects": _eval_dml_guides_effects,
    "odf-pdf-deep": _eval_odf_pdf_deep,
    "wml-modern": _eval_wml_modern,
    "animations-timing": _eval_animations_timing,
    "iwork-iwa": _eval_iwork_iwa,
}


def reference_evaluate(suite: str, inp: dict[str, Any]) -> Any:
    fn = _SUITE_EVALUATORS.get(suite)
    if fn is not None:
        res = fn(inp)
        if res is not None:
            return res
    raise ValueError(f"unhandled {suite} input {json.dumps(inp)}")


class ReferenceOracle(ViewerOracle):
    def evaluate(self, suite: str, inp: dict[str, Any]) -> Any:
        return reference_evaluate(suite, inp)


reference_oracle = ReferenceOracle()


def run_suite(file_name: str, oracle: ViewerOracle = reference_oracle) -> tuple[int, int]:
    data = json.loads((CONFORMANCE_DIR / file_name).read_text(encoding="utf-8"))
    cases = data["cases"]
    fails = 0
    for c in cases:
        got = oracle.evaluate(data["suite"], c["input"])
        if not deep_equal(got, c["expected"]):
            print(
                f"FAIL {c['id']}: expected {json.dumps(c['expected'])} got {json.dumps(got)}",
                file=sys.stderr,
            )
            fails += 1
    return len(cases), fails


def run_all_suites_detailed(oracle: ViewerOracle = reference_oracle) -> tuple[int, int, int]:
    on_disk = sorted(
        p.name for p in CONFORMANCE_DIR.iterdir() if p.is_file() and p.name.endswith(".json")
    )
    listed = sorted(SUITE_FILES)
    if on_disk != listed:
        raise RuntimeError(
            f"SUITE_FILES mismatch with conformance/: disk={json.dumps(on_disk)} listed={json.dumps(listed)}"
        )
    total_cases = 0
    total_fails = 0
    for file_name in SUITE_FILES:
        n_cases, n_fails = run_suite(file_name, oracle=oracle)
        total_cases += n_cases
        total_fails += n_fails
    return len(SUITE_FILES), total_cases, total_fails


def run_all_suites(oracle: ViewerOracle = reference_oracle) -> int:
    return run_all_suites_detailed(oracle=oracle)[2]


def compute_sources_sha256(root: Path = ROOT_DIR) -> str:
    pairs: list[tuple[str, Path]] = []
    for dir_name, skip in (
        ("facts", "facts.schema.json"),
        ("mappings", "mappings.schema.json"),
        ("conformance", ""),
    ):
        for entry in (root / dir_name).iterdir():
            if not entry.is_file() or not entry.name.endswith(".json") or entry.name == skip:
                continue
            pairs.append((f"{dir_name}/{entry.name}", entry))
    pairs.sort(key=lambda item: item[0])
    h = hashlib.sha256()
    for rel, abs_path in pairs:
        h.update(f"{rel}\0".encode("utf-8"))
        h.update(abs_path.read_bytes())
        h.update(b"\n")
    return h.hexdigest()


def verify_bundle(root: Path = ROOT_DIR, oracle: ViewerOracle = reference_oracle) -> tuple[int, int]:
    bundle = json.loads((root / "dist" / "office-format-facts.bundle.json").read_text(encoding="utf-8"))
    if bundle["bundle_version"] != 1:
        raise ValueError(f"unexpected bundle_version: {bundle['bundle_version']!r}")
    expected_sha = compute_sources_sha256(root)
    if bundle["sources_sha256"] != expected_sha:
        raise ValueError(
            f"sources_sha256 mismatch: bundle={bundle['sources_sha256']} computed={expected_sha}"
        )
    embedded = bundle["conformance"]
    if len(embedded) != bundle["counts"]["conformance_suites"]:
        raise ValueError(
            f"conformance_suites count mismatch: {len(embedded)} != {bundle['counts']['conformance_suites']}"
        )
    checked = 0
    for stem, suite in embedded.items():
        disk_suite = json.loads((root / "conformance" / f"{stem}.json").read_text(encoding="utf-8"))
        if not deep_equal(suite, disk_suite):
            raise ValueError(f"embedded suite {stem} differs from conformance/{stem}.json")
        for c in suite["cases"]:
            got = oracle.evaluate(suite["suite"], c["input"])
            if not deep_equal(got, c["expected"]):
                raise ValueError(
                    f"bundle conformance failure in {c['id']}: expected {c['expected']!r} got {got!r}"
                )
            checked += 1
    if checked != bundle["counts"]["conformance_cases"]:
        raise ValueError(
            f"conformance_cases count mismatch: {checked} != {bundle['counts']['conformance_cases']}"
        )
    return len(embedded), checked


def check_jsonl(source: str, oracle: ViewerOracle = reference_oracle) -> tuple[int, int]:
    """Check JSONL cases of {"suite", "input", "expected"} against the oracle.

    Produced by `node harness/typescript/dist/fuzz.js --emit-differential N`.
    `source` is a file path, or "-" for stdin. Returns (total, failures).
    """
    stream = sys.stdin if source == "-" else open(source, encoding="utf-8")
    total = 0
    fails = 0
    try:
        for lineno, line in enumerate(stream, 1):
            if not line.strip():
                continue
            rec = json.loads(line)
            total += 1
            got = oracle.evaluate(rec["suite"], rec["input"])
            if not deep_equal(got, rec["expected"]):
                fails += 1
                if fails <= 10:
                    print(
                        f"FAIL line {lineno} [{rec['suite']}] input={json.dumps(rec['input'])} "
                        f"expected={json.dumps(rec['expected'])} got={json.dumps(got)}",
                        file=sys.stderr,
                    )
    finally:
        if stream is not sys.stdin:
            stream.close()
    return total, fails


if __name__ == "__main__":
    argv = sys.argv[1:]
    if "--check-jsonl" in argv:
        idx = argv.index("--check-jsonl")
        source = argv[idx + 1] if len(argv) > idx + 1 else "-"
        total, fails = check_jsonl(source)
        if total == 0:
            print("check-jsonl: no cases read", file=sys.stderr)
            sys.exit(1)
        if fails > 0:
            print(f"check-jsonl: {fails}/{total} cases disagree with the reference oracle", file=sys.stderr)
            sys.exit(1)
        print(f"check-jsonl: {total}/{total} cases agree with the reference oracle")
        sys.exit(0)
    suites, cases, fails = run_all_suites_detailed()
    if "--check-bundle" in argv:
        verify_bundle()
    if fails > 0:
        print(f"{fails} conformance failures", file=sys.stderr)
        sys.exit(1)
    print(f"harness: all reference conformance cases passed ({suites} suites, {cases}/{cases} vectors)")
