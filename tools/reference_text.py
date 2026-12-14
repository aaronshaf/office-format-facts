#!/usr/bin/env python3
"""Minimal read-path extraction for corpus DOCX/ODT/FODT, XLSX/ODS/FODS, and PPTX/ODP/FODP."""
from __future__ import annotations

import datetime
import re
import sys
import zipfile
from dataclasses import dataclass, field
from xml.etree import ElementTree as ET

W_NS = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
OFFICE_NS = "{urn:oasis:names:tc:opendocument:xmlns:office:1.0}"
STYLE_NS = "{urn:oasis:names:tc:opendocument:xmlns:style:1.0}"
TEXT_NS = "{urn:oasis:names:tc:opendocument:xmlns:text:1.0}"
TABLE_NS = "{urn:oasis:names:tc:opendocument:xmlns:table:1.0}"
FO_NS = "{urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0}"
XLINK_NS = "{http://www.w3.org/1999/xlink}"
DRAW_NS = "{urn:oasis:names:tc:opendocument:xmlns:drawing:1.0}"
SVG_NS = "{urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0}"
DC_NS = "{http://purl.org/dc/elements/1.1/}"
XML_NS = "{http://www.w3.org/XML/1998/namespace}"
META_NS = "{urn:oasis:names:tc:opendocument:xmlns:meta:1.0}"
PRES_NS = "{urn:oasis:names:tc:opendocument:xmlns:presentation:1.0}"
SML_NS = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
PML_NS = "{http://schemas.openxmlformats.org/presentationml/2006/main}"
A_NS = "{http://schemas.openxmlformats.org/drawingml/2006/main}"
R_NS = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}"
REL_NS = "{http://schemas.openxmlformats.org/package/2006/relationships}"


def normalize_ws(text: str) -> str:
    """Normalize whitespace runs to single spaces while keeping word boundaries."""
    return re.sub(r"\s+", " ", text.replace("\ufeff", "")).strip()


def _walk_wml_paragraph(el: ET.Element, field_stack: list[str], out: list[str]) -> None:
    tag = el.tag
    if tag in (f"{W_NS}pPr", f"{W_NS}rPr", f"{W_NS}instrText", f"{W_NS}del", f"{W_NS}commentReference"):
        return
    if tag == f"{W_NS}fldChar":
        ftype = el.attrib.get(f"{W_NS}fldCharType")
        if ftype == "begin":
            field_stack.append("instr")
        elif ftype == "separate" and field_stack:
            field_stack[-1] = "result"
        elif ftype == "end" and field_stack:
            field_stack.pop()
        return

    visible = "instr" not in field_stack
    if tag == f"{W_NS}t":
        if visible and el.text:
            out.append(el.text)
        return
    if tag == f"{W_NS}tab":
        if visible:
            out.append("\t")
        return
    if tag == f"{W_NS}br":
        if visible:
            out.append("\n")
        return

    for child in el:
        _walk_wml_paragraph(child, field_stack, out)


def extract_docx_paragraphs(path: str) -> list[str]:
    """Return non-empty normalized paragraph strings in document order from a DOCX."""
    with zipfile.ZipFile(path) as zf:
        xml = zf.read("word/document.xml")
    root = ET.fromstring(xml)
    paragraphs: list[str] = []
    field_stack: list[str] = []
    for p in root.iter(f"{W_NS}p"):
        buf: list[str] = []
        _walk_wml_paragraph(p, field_stack, buf)
        norm = normalize_ws("".join(buf))
        if norm:
            paragraphs.append(norm)
    return paragraphs


def extract_docx_text(path: str) -> str:
    """Return newline-joined normalized paragraphs from a DOCX."""
    return "\n".join(extract_docx_paragraphs(path))


def _deletion_region_ids(root: ET.Element) -> set[str]:
    """Return tracked-change ids in text:tracked-changes whose region is a text:deletion."""
    ids: set[str] = set()
    for reg in root.iter(f"{TEXT_NS}changed-region"):
        if reg.find(f"{TEXT_NS}deletion") is not None:
            rid = reg.attrib.get(f"{XML_NS}id") or reg.attrib.get(f"{TEXT_NS}id") or ""
            if rid:
                ids.add(rid)
    return ids


def _walk_odf_inline(
    el: ET.Element,
    out: list[str],
    deletion_ids: set[str] | None = None,
    active_deletions: list[str] | None = None,
) -> None:
    if deletion_ids is None:
        deletion_ids = set()
    if active_deletions is None:
        active_deletions = []
    if el.text and not active_deletions:
        out.append(el.text)
    for child in el:
        ctag = child.tag
        if ctag in (f"{TEXT_NS}note", f"{DRAW_NS}frame", f"{OFFICE_NS}annotation", f"{TEXT_NS}tracked-changes"):
            if child.tail and not active_deletions:
                out.append(child.tail)
            continue
        if ctag == f"{TEXT_NS}change-start":
            cid = child.attrib.get(f"{TEXT_NS}change-id", "")
            if cid in deletion_ids:
                active_deletions.append(cid)
        elif ctag == f"{TEXT_NS}change-end":
            cid = child.attrib.get(f"{TEXT_NS}change-id", "")
            if cid in active_deletions:
                active_deletions.remove(cid)
        elif ctag == f"{TEXT_NS}s":
            if not active_deletions:
                count = int(child.attrib.get(f"{TEXT_NS}c", "1"))
                out.append(" " * count)
        elif ctag == f"{TEXT_NS}tab":
            if not active_deletions:
                out.append("\t")
        elif ctag == f"{TEXT_NS}line-break":
            if not active_deletions:
                out.append("\n")
        else:
            _walk_odf_inline(child, out, deletion_ids, active_deletions)
        if child.tail and not active_deletions:
            out.append(child.tail)


def _iter_body_paragraphs(el: ET.Element) -> list[ET.Element]:
    """Collect body paragraphs while skipping nested notes, frames, annotations, and tracked-changes."""
    out: list[ET.Element] = []
    for child in el:
        if child.tag in (
            f"{TEXT_NS}note",
            f"{TEXT_NS}note-body",
            f"{DRAW_NS}frame",
            f"{OFFICE_NS}annotation",
            f"{TEXT_NS}tracked-changes",
        ):
            continue
        if child.tag in (f"{TEXT_NS}p", f"{TEXT_NS}h"):
            out.append(child)
        else:
            out.extend(_iter_body_paragraphs(child))
    return out


def extract_odf_paragraphs_from_root(root: ET.Element) -> list[str]:
    """Extract non-empty normalized paragraphs from an ODF content.xml or FODT root."""
    body = root.find(f"{OFFICE_NS}body")
    search_root = body if body is not None else root
    text_body = search_root.find(f"{OFFICE_NS}text")
    para_root = text_body if text_body is not None else search_root
    deletion_ids = _deletion_region_ids(para_root)
    paragraphs: list[str] = []
    for el in _iter_body_paragraphs(para_root):
        buf: list[str] = []
        _walk_odf_inline(el, buf, deletion_ids, [])
        norm = normalize_ws("".join(buf))
        if norm:
            paragraphs.append(norm)
    return paragraphs


def extract_odt_paragraphs(path: str) -> list[str]:
    """Return non-empty normalized paragraph strings from an ODT archive."""
    with zipfile.ZipFile(path) as zf:
        xml = zf.read("content.xml")
    root = ET.fromstring(xml)
    return extract_odf_paragraphs_from_root(root)


def extract_odt_text(path: str) -> str:
    """Return newline-joined normalized paragraphs from an ODT archive."""
    return "\n".join(extract_odt_paragraphs(path))


@dataclass
class FodtSpanRun:
    text: str
    font_weight: str
    font_style: str
    font_size: str
    font_size_complex: str
    color: str = ""
    background_color: str = ""
    underline_style: str = ""
    line_through_style: str = ""
    text_position: str = ""
    font_name: str = ""
    font_name_asian: str = ""
    font_name_complex: str = ""


@dataclass
class FodtTableCell:
    covered: bool
    rows_spanned: int
    cols_spanned: int
    text: str


@dataclass
class FodtTable:
    num_cols: int
    rows: list[list[FodtTableCell]]
    header_row_count: int = 0


@dataclass
class FodtListItem:
    level: int
    style_name: str
    start_value: int | None
    text: str


@dataclass
class FodtLink:
    href: str
    text: str


@dataclass
class FodtNote:
    note_class: str
    citation: str
    body: str


@dataclass
class FodtFrame:
    name: str
    anchor_type: str
    width: str
    height: str
    desc: str
    has_image: bool


@dataclass
class FodtAnnotation:
    creator: str
    text: str


@dataclass
class FodtTrackedChange:
    kind: str
    creator: str
    text: str


@dataclass
class FodtDoc:
    paragraphs: list[str]
    styled_runs: list[list[FodtSpanRun]]
    tables: list[FodtTable]
    list_items: list[FodtListItem]
    list_styles: dict[str, dict[int, dict[str, str]]]
    page_layouts: dict[str, dict[str, str]]
    master_pages: dict[str, dict[str, str]]
    para_props: list[dict[str, str]]
    links: list[FodtLink]
    bookmarks: list[str]
    notes: list[FodtNote]
    frames: list[FodtFrame]
    annotations: list[FodtAnnotation]
    tracked_changes: list[FodtTrackedChange]
    raw_paragraphs: list[str] = field(default_factory=list)
    tab_stops: list[list[tuple[str, str]]] = field(default_factory=list)
    headings: list[tuple[int, str]] = field(default_factory=list)
    column_layouts: list[tuple[int, str]] = field(default_factory=list)
    meta_title: str = ""
    meta_creator: str = ""


def _collect_odf_styles(
    root: ET.Element,
) -> tuple[
    dict[str, dict[str, str]],
    dict[str, dict[str, str]],
    dict[tuple[str, str], dict],
    dict[str, dict[int, dict[str, str]]],
    dict[str, dict[str, str]],
    dict[str, dict[str, str]],
]:
    defaults: dict[str, dict[str, str]] = {}
    p_defaults: dict[str, dict[str, str]] = {}
    styles: dict[tuple[str, str], dict] = {}
    list_styles: dict[str, dict[int, dict[str, str]]] = {}
    page_layouts: dict[str, dict[str, str]] = {}
    master_pages: dict[str, dict[str, str]] = {}

    for section in (f"{OFFICE_NS}styles", f"{OFFICE_NS}automatic-styles"):
        sec_el = root.find(section)
        if sec_el is None:
            continue
        for child in sec_el:
            if child.tag == f"{STYLE_NS}default-style":
                fam = child.attrib.get(f"{STYLE_NS}family", "")
                tp = child.find(f"{STYLE_NS}text-properties")
                if tp is not None:
                    defaults[fam] = {k: v for k, v in tp.attrib.items()}
                pp = child.find(f"{STYLE_NS}paragraph-properties")
                if pp is not None:
                    p_defaults[fam] = {k.split("}")[-1]: v for k, v in pp.attrib.items()}
            elif child.tag == f"{STYLE_NS}style":
                fam = child.attrib.get(f"{STYLE_NS}family", "")
                name = child.attrib.get(f"{STYLE_NS}name", "")
                parent = child.attrib.get(f"{STYLE_NS}parent-style-name", "")
                tp = child.find(f"{STYLE_NS}text-properties")
                props = {k: v for k, v in tp.attrib.items()} if tp is not None else {}
                pp = child.find(f"{STYLE_NS}paragraph-properties")
                pprops = {k.split("}")[-1]: v for k, v in pp.attrib.items()} if pp is not None else {}
                tstops: list[tuple[str, str]] = []
                if pp is not None:
                    ts_parent = pp.find(f"{STYLE_NS}tab-stops")
                    if ts_parent is not None:
                        for ts in ts_parent.findall(f"{STYLE_NS}tab-stop"):
                            tstops.append(
                                (
                                    ts.attrib.get(f"{STYLE_NS}position", ""),
                                    ts.attrib.get(f"{STYLE_NS}type", "left"),
                                )
                            )
                sp = child.find(f"{STYLE_NS}section-properties")
                sec_cols: list[tuple[int, str]] = []
                if sp is not None:
                    cols_el = sp.find(f"{STYLE_NS}columns")
                    if cols_el is not None:
                        sec_cols.append(
                            (
                                int(cols_el.attrib.get(f"{FO_NS}column-count", "1")),
                                cols_el.attrib.get(f"{FO_NS}column-gap", "0in"),
                            )
                        )
                styles[(fam, name)] = {
                    "parent": parent,
                    "props": props,
                    "p_props": pprops,
                    "tab_stops": tstops,
                    "cols": sec_cols,
                }
            elif child.tag == f"{TEXT_NS}list-style":
                lname = child.attrib.get(f"{STYLE_NS}name", "")
                levels: dict[int, dict[str, str]] = {}
                for lvl_el in child:
                    if lvl_el.tag in (
                        f"{TEXT_NS}list-level-style-number",
                        f"{TEXT_NS}list-level-style-bullet",
                    ):
                        lvl_num = int(lvl_el.attrib.get(f"{TEXT_NS}level", "1"))
                        levels[lvl_num] = {k.split("}")[-1]: v for k, v in lvl_el.attrib.items()}
                list_styles[lname] = levels
            elif child.tag == f"{STYLE_NS}page-layout":
                pl_name = child.attrib.get(f"{STYLE_NS}name", "")
                plp = child.find(f"{STYLE_NS}page-layout-properties")
                pl_props = {k.split("}")[-1]: v for k, v in plp.attrib.items()} if plp is not None else {}
                if plp is not None:
                    cols_el = plp.find(f"{STYLE_NS}columns")
                    if cols_el is not None:
                        pl_props["_column_count"] = cols_el.attrib.get(f"{FO_NS}column-count", "1")
                        pl_props["_column_gap"] = cols_el.attrib.get(f"{FO_NS}column-gap", "0in")
                page_layouts[pl_name] = pl_props

    mstyles = root.find(f"{OFFICE_NS}master-styles")
    if mstyles is not None:
        for mp in mstyles.findall(f"{STYLE_NS}master-page"):
            mp_name = mp.attrib.get(f"{STYLE_NS}name", "")
            info: dict[str, str] = {
                "page-layout-name": mp.attrib.get(f"{STYLE_NS}page-layout-name", ""),
                "next-style-name": mp.attrib.get(f"{STYLE_NS}next-style-name", ""),
            }
            for slot_tag in ("header", "header-left", "header-first", "footer", "footer-left", "footer-first"):
                slot_el = mp.find(f"{STYLE_NS}{slot_tag}")
                if slot_el is not None:
                    info[slot_tag] = normalize_ws("".join(slot_el.itertext()))
            master_pages[mp_name] = info

    return defaults, p_defaults, styles, list_styles, page_layouts, master_pages


def _resolve_para_props_chain(
    fam: str,
    name: str,
    p_defaults: dict[str, dict[str, str]],
    styles: dict[tuple[str, str], dict],
) -> dict[str, str]:
    merged: dict[str, str] = {}
    if fam in p_defaults:
        merged.update(p_defaults[fam])
    chain: list[dict[str, str]] = []
    seen: set[str] = set()
    cur = name
    while cur and cur not in seen:
        seen.add(cur)
        entry = styles.get((fam, cur))
        if not entry:
            break
        chain.append(entry.get("p_props", {}))
        cur = entry["parent"]
    for props in reversed(chain):
        merged.update(props)
    return merged


def _resolve_style_chain(
    fam: str,
    name: str,
    defaults: dict[str, dict[str, str]],
    styles: dict[tuple[str, str], dict],
) -> dict[str, str]:
    merged: dict[str, str] = {}
    if fam in defaults:
        merged.update(defaults[fam])
    chain: list[dict[str, str]] = []
    seen: set[str] = set()
    cur = name
    while cur and cur not in seen:
        seen.add(cur)
        entry = styles.get((fam, cur))
        if not entry:
            break
        chain.append(entry["props"])
        cur = entry["parent"]
    for props in reversed(chain):
        merged.update(props)
    return merged


def _walk_styled_runs(
    el: ET.Element,
    cur_props: dict[str, str],
    defaults: dict[str, dict[str, str]],
    styles: dict[tuple[str, str], dict],
    out: list[FodtSpanRun],
    deletion_ids: set[str] | None = None,
    active_deletions: list[str] | None = None,
) -> None:
    if deletion_ids is None:
        deletion_ids = set()
    if active_deletions is None:
        active_deletions = []

    def emit_text(txt: str | None, props: dict[str, str]) -> None:
        if not txt or active_deletions:
            return
        out.append(
            FodtSpanRun(
                text=txt,
                font_weight=props.get(f"{FO_NS}font-weight", "normal"),
                font_style=props.get(f"{FO_NS}font-style", "normal"),
                font_size=props.get(f"{FO_NS}font-size", ""),
                font_size_complex=props.get(f"{STYLE_NS}font-size-complex", ""),
                color=props.get(f"{FO_NS}color", ""),
                background_color=props.get(f"{FO_NS}background-color", ""),
                underline_style=props.get(f"{STYLE_NS}text-underline-style", ""),
                line_through_style=props.get(f"{STYLE_NS}text-line-through-style", ""),
                text_position=props.get(f"{STYLE_NS}text-position", ""),
                font_name=props.get(f"{STYLE_NS}font-name", ""),
                font_name_asian=props.get(f"{STYLE_NS}font-name-asian", ""),
                font_name_complex=props.get(f"{STYLE_NS}font-name-complex", ""),
            )
        )

    emit_text(el.text, cur_props)
    for child in el:
        ctag = child.tag
        if ctag == f"{TEXT_NS}change-start":
            cid = child.attrib.get(f"{TEXT_NS}change-id", "")
            if cid in deletion_ids:
                active_deletions.append(cid)
        elif ctag == f"{TEXT_NS}change-end":
            cid = child.attrib.get(f"{TEXT_NS}change-id", "")
            if cid in active_deletions:
                active_deletions.remove(cid)
        elif ctag == f"{TEXT_NS}s":
            count = int(child.attrib.get(f"{TEXT_NS}c", "1"))
            emit_text(" " * count, cur_props)
        elif ctag == f"{TEXT_NS}tab":
            emit_text("\t", cur_props)
        elif ctag == f"{TEXT_NS}line-break":
            emit_text("\n", cur_props)
        elif ctag in (f"{TEXT_NS}note", f"{DRAW_NS}frame", f"{OFFICE_NS}annotation", f"{TEXT_NS}tracked-changes"):
            pass
        elif ctag == f"{TEXT_NS}span":
            sname = child.attrib.get(f"{TEXT_NS}style-name", "")
            span_props = dict(cur_props)
            if sname:
                span_props.update(_resolve_style_chain("text", sname, defaults, styles))
            _walk_styled_runs(child, span_props, defaults, styles, out, deletion_ids, active_deletions)
        else:
            _walk_styled_runs(child, cur_props, defaults, styles, out, deletion_ids, active_deletions)
        emit_text(child.tail, cur_props)


def _parse_fodt_tables(body: ET.Element) -> list[FodtTable]:
    tables: list[FodtTable] = []
    for tbl in body.iter(f"{TABLE_NS}table"):
        num_cols = 0
        for child in tbl:
            if child.tag == f"{TABLE_NS}table-column":
                num_cols += int(child.attrib.get(f"{TABLE_NS}number-columns-repeated", "1"))
            elif child.tag in (f"{TABLE_NS}table-columns", f"{TABLE_NS}table-header-columns"):
                for col in child.findall(f"{TABLE_NS}table-column"):
                    num_cols += int(col.attrib.get(f"{TABLE_NS}number-columns-repeated", "1"))

        rows: list[list[FodtTableCell]] = []
        row_els: list[ET.Element] = []
        header_row_count = 0
        for child in tbl:
            if child.tag == f"{TABLE_NS}table-row":
                row_els.append(child)
            elif child.tag == f"{TABLE_NS}table-header-rows":
                hrows = child.findall(f"{TABLE_NS}table-row")
                header_row_count += len(hrows)
                row_els.extend(hrows)
            elif child.tag == f"{TABLE_NS}table-rows":
                row_els.extend(child.findall(f"{TABLE_NS}table-row"))

        for row_el in row_els:
            row_cells: list[FodtTableCell] = []
            for cell_el in row_el:
                if cell_el.tag == f"{TABLE_NS}table-cell":
                    rep = int(cell_el.attrib.get(f"{TABLE_NS}number-columns-repeated", "1"))
                    rspan = int(cell_el.attrib.get(f"{TABLE_NS}number-rows-spanned", "1"))
                    cspan = int(cell_el.attrib.get(f"{TABLE_NS}number-columns-spanned", "1"))
                    parts: list[str] = []
                    for p in cell_el:
                        if p.tag in (f"{TEXT_NS}p", f"{TEXT_NS}h"):
                            buf: list[str] = []
                            _walk_odf_inline(p, buf)
                            s = normalize_ws("".join(buf))
                            if s:
                                parts.append(s)
                    cell = FodtTableCell(
                        covered=False,
                        rows_spanned=rspan,
                        cols_spanned=cspan,
                        text="\n".join(parts),
                    )
                    for _ in range(rep):
                        row_cells.append(cell)
                elif cell_el.tag == f"{TABLE_NS}covered-table-cell":
                    rep = int(cell_el.attrib.get(f"{TABLE_NS}number-columns-repeated", "1"))
                    cell = FodtTableCell(covered=True, rows_spanned=1, cols_spanned=1, text="")
                    for _ in range(rep):
                        row_cells.append(cell)
            rows.append(row_cells)
        tables.append(FodtTable(num_cols=num_cols, rows=rows, header_row_count=header_row_count))
    return tables


def _walk_fodt_lists(
    el: ET.Element,
    level: int,
    active_style: str,
    out: list[FodtListItem],
) -> None:
    for child in el:
        if child.tag == f"{TEXT_NS}list":
            sname = child.attrib.get(f"{TEXT_NS}style-name", active_style)
            for item in child:
                if item.tag in (f"{TEXT_NS}list-item", f"{TEXT_NS}list-header"):
                    sv_raw = item.attrib.get(f"{TEXT_NS}start-value")
                    sv = int(sv_raw) if sv_raw is not None else None
                    item_texts: list[str] = []
                    for sub in item:
                        if sub.tag in (f"{TEXT_NS}p", f"{TEXT_NS}h"):
                            buf: list[str] = []
                            _walk_odf_inline(sub, buf)
                            s = normalize_ws("".join(buf))
                            if s:
                                item_texts.append(s)
                    out.append(
                        FodtListItem(
                            level=level + 1,
                            style_name=sname,
                            start_value=sv,
                            text=" ".join(item_texts),
                        )
                    )
                    _walk_fodt_lists(item, level + 1, sname, out)
        else:
            _walk_fodt_lists(child, level, active_style, out)


def _resolve_tab_stops_chain(
    fam: str,
    name: str,
    styles: dict[tuple[str, str], dict],
) -> list[tuple[str, str]]:
    seen: set[str] = set()
    cur = name
    while cur and cur not in seen:
        seen.add(cur)
        entry = styles.get((fam, cur))
        if not entry:
            break
        tstops = entry.get("tab_stops", [])
        if tstops:
            return list(tstops)
        cur = entry["parent"]
    return []


def parse_fodt(path: str) -> FodtDoc:
    """Parse a LibreOffice .fodt file into structured paragraphs, styled runs, tables, and lists."""
    with open(path, encoding="utf-8") as fh:
        raw = fh.read()
    if not raw.strip():
        raise ValueError(f"empty FODT file: {path}")
    root = ET.fromstring(raw)
    defaults, p_defaults, styles, list_styles, page_layouts, master_pages = _collect_odf_styles(root)
    body = root.find(f"{OFFICE_NS}body")
    if body is None:
        raise ValueError(f"FODT missing office:body: {path}")
    text_body = body.find(f"{OFFICE_NS}text")
    search_root = text_body if text_body is not None else body

    deletion_ids = _deletion_region_ids(search_root)
    paragraphs = extract_odf_paragraphs_from_root(root)
    raw_paragraphs: list[str] = []
    styled_runs: list[list[FodtSpanRun]] = []
    para_props: list[dict[str, str]] = []
    tab_stops: list[list[tuple[str, str]]] = []
    headings: list[tuple[int, str]] = []
    for p in _iter_body_paragraphs(search_root):
        raw_buf: list[str] = []
        _walk_odf_inline(p, raw_buf, deletion_ids, [])
        raw_joined = "".join(raw_buf)
        if normalize_ws(raw_joined):
            raw_paragraphs.append(raw_joined)
        if p.tag == f"{TEXT_NS}h":
            headings.append((int(p.attrib.get(f"{TEXT_NS}outline-level", "1")), normalize_ws(raw_joined)))
        pname = p.attrib.get(f"{TEXT_NS}style-name", "")
        base_props = _resolve_style_chain("paragraph", pname, defaults, styles)
        runs: list[FodtSpanRun] = []
        _walk_styled_runs(p, base_props, defaults, styles, runs, deletion_ids, [])
        if any(normalize_ws(r.text) for r in runs):
            styled_runs.append(runs)
            para_props.append(_resolve_para_props_chain("paragraph", pname, p_defaults, styles))
            tab_stops.append(_resolve_tab_stops_chain("paragraph", pname, styles))

    column_layouts: list[tuple[int, str]] = []
    for pl_props in page_layouts.values():
        if "_column_count" in pl_props:
            column_layouts.append((int(pl_props["_column_count"]), pl_props.get("_column_gap", "0in")))
    for st in styles.values():
        column_layouts.extend(st.get("cols", []))

    meta_el = root.find(f"{OFFICE_NS}meta")
    meta_title = ""
    meta_creator = ""
    if meta_el is not None:
        t_el = meta_el.find(f"{DC_NS}title")
        c_el = meta_el.find(f"{DC_NS}creator")
        if c_el is None:
            c_el = meta_el.find(f"{META_NS}initial-creator")
        meta_title = normalize_ws("".join(t_el.itertext())) if t_el is not None else ""
        meta_creator = normalize_ws("".join(c_el.itertext())) if c_el is not None else ""

    tables = _parse_fodt_tables(search_root)
    list_items: list[FodtListItem] = []
    _walk_fodt_lists(search_root, 0, "", list_items)

    links: list[FodtLink] = []
    for a in search_root.iter(f"{TEXT_NS}a"):
        links.append(
            FodtLink(
                href=a.attrib.get(f"{XLINK_NS}href", ""),
                text=normalize_ws("".join(a.itertext())),
            )
        )

    bookmarks: list[str] = []
    for el in search_root.iter():
        if el.tag in (f"{TEXT_NS}bookmark", f"{TEXT_NS}bookmark-start"):
            bm = el.attrib.get(f"{TEXT_NS}name", "")
            if bm:
                bookmarks.append(bm)

    notes: list[FodtNote] = []
    for note in search_root.iter(f"{TEXT_NS}note"):
        nc = note.attrib.get(f"{TEXT_NS}note-class", "footnote")
        cit_el = note.find(f"{TEXT_NS}note-citation")
        cit = normalize_ws("".join(cit_el.itertext())) if cit_el is not None else ""
        body_el = note.find(f"{TEXT_NS}note-body")
        nbody = normalize_ws("".join(body_el.itertext())) if body_el is not None else ""
        notes.append(FodtNote(note_class=nc, citation=cit, body=nbody))

    frames: list[FodtFrame] = []
    for fr in search_root.iter(f"{DRAW_NS}frame"):
        desc_el = fr.find(f"{SVG_NS}desc")
        frames.append(
            FodtFrame(
                name=fr.attrib.get(f"{DRAW_NS}name", ""),
                anchor_type=fr.attrib.get(f"{TEXT_NS}anchor-type", ""),
                width=fr.attrib.get(f"{SVG_NS}width", ""),
                height=fr.attrib.get(f"{SVG_NS}height", ""),
                desc=normalize_ws("".join(desc_el.itertext())) if desc_el is not None else "",
                has_image=fr.find(f"{DRAW_NS}image") is not None,
            )
        )

    annotations: list[FodtAnnotation] = []
    for ann in search_root.iter(f"{OFFICE_NS}annotation"):
        creator_el = ann.find(f"{DC_NS}creator")
        creator = normalize_ws("".join(creator_el.itertext())) if creator_el is not None else ""
        p_texts = [normalize_ws("".join(p.itertext())) for p in ann.findall(f"{TEXT_NS}p")]
        annotations.append(FodtAnnotation(creator=creator, text=" ".join(t for t in p_texts if t)))

    inline_change_text: dict[str, list[str]] = {}
    for p in _iter_body_paragraphs(search_root):
        active_cids: list[str] = []
        if p.text:
            for cid in active_cids:
                inline_change_text.setdefault(cid, []).append(p.text)

        def _collect_change_spans(el: ET.Element) -> None:
            for cid in active_cids:
                if el.text:
                    inline_change_text.setdefault(cid, []).append(el.text)
            for child in el:
                if child.tag in (f"{OFFICE_NS}annotation", f"{TEXT_NS}tracked-changes"):
                    continue
                if child.tag == f"{TEXT_NS}change-start":
                    cid = child.attrib.get(f"{TEXT_NS}change-id", "")
                    if cid:
                        active_cids.append(cid)
                elif child.tag == f"{TEXT_NS}change-end":
                    cid = child.attrib.get(f"{TEXT_NS}change-id", "")
                    if cid in active_cids:
                        active_cids.remove(cid)
                else:
                    _collect_change_spans(child)
                if child.tail:
                    for cid in active_cids:
                        inline_change_text.setdefault(cid, []).append(child.tail)

        _collect_change_spans(p)

    tracked_changes: list[FodtTrackedChange] = []
    for reg in search_root.iter(f"{TEXT_NS}changed-region"):
        rid = reg.attrib.get(f"{XML_NS}id") or reg.attrib.get(f"{TEXT_NS}id") or ""
        for kind_tag, kind_name in (
            (f"{TEXT_NS}deletion", "deletion"),
            (f"{TEXT_NS}insertion", "insertion"),
            (f"{TEXT_NS}format-change", "format-change"),
        ):
            act = reg.find(kind_tag)
            if act is None:
                continue
            info_el = act.find(f"{OFFICE_NS}change-info")
            creator_el = info_el.find(f"{DC_NS}creator") if info_el is not None else None
            creator = normalize_ws("".join(creator_el.itertext())) if creator_el is not None else ""
            inline_txt = normalize_ws("".join(inline_change_text.get(rid, [])))
            if not inline_txt:
                p_texts = [normalize_ws("".join(p.itertext())) for p in act.findall(f"{TEXT_NS}p")]
                inline_txt = " ".join(t for t in p_texts if t)
            tracked_changes.append(FodtTrackedChange(kind=kind_name, creator=creator, text=inline_txt))

    return FodtDoc(
        paragraphs=paragraphs,
        styled_runs=styled_runs,
        tables=tables,
        list_items=list_items,
        list_styles=list_styles,
        page_layouts=page_layouts,
        master_pages=master_pages,
        para_props=para_props,
        links=links,
        bookmarks=bookmarks,
        notes=notes,
        frames=frames,
        annotations=annotations,
        tracked_changes=tracked_changes,
        raw_paragraphs=raw_paragraphs,
        tab_stops=tab_stops,
        headings=headings,
        column_layouts=column_layouts,
        meta_title=meta_title,
        meta_creator=meta_creator,
    )


@dataclass
class SheetCell:
    row: int
    col: int
    value_type: str
    value: str
    formula: str = ""


@dataclass
class SheetData:
    name: str
    cells: dict[tuple[int, int], SheetCell]
    merges: list[str]


def _col_letters_to_idx(letters: str) -> int:
    col = 0
    for ch in letters.upper():
        col = col * 26 + (ord(ch) - ord("A") + 1)
    return col


def _idx_to_col_letters(idx: int) -> str:
    out: list[str] = []
    n = idx
    while n > 0:
        n, rem = divmod(n - 1, 26)
        out.append(chr(ord("A") + rem))
    return "".join(reversed(out))


def _a1_to_rc(ref: str) -> tuple[int, int]:
    m = re.match(r"^([A-Za-z]+)(\d+)$", ref)
    if not m:
        raise ValueError(f"invalid A1 ref {ref!r}")
    return int(m.group(2)), _col_letters_to_idx(m.group(1))


def _rc_to_a1(row: int, col: int) -> str:
    return f"{_idx_to_col_letters(col)}{row}"


def _excel_1900_serial_to_iso(serial: int) -> str:
    # Excel 1900 epoch treats 1900 as a leap year; for serial >= 61 day 0 corresponds to 1899-12-30.
    offset = 0 if serial > 60 else 1
    d = datetime.date(1899, 12, 30) + datetime.timedelta(days=serial + offset)
    return d.isoformat()


def _resolve_rel_target(base_part: str, target: str) -> str:
    if target.startswith("/"):
        return target.lstrip("/")
    base_dir = base_part.rsplit("/", 1)[0] if "/" in base_part else ""
    parts = [p for p in (f"{base_dir}/{target}" if base_dir else target).split("/") if p and p != "."]
    resolved: list[str] = []
    for p in parts:
        if p == "..":
            resolved.pop()
        else:
            resolved.append(p)
    return "/".join(resolved)


def _read_rels(zf: zipfile.ZipFile, rels_path: str) -> dict[str, tuple[str, str]]:
    if rels_path not in zf.namelist():
        return {}
    root = ET.fromstring(zf.read(rels_path))
    out: dict[str, tuple[str, str]] = {}
    for rel in root.findall(f"{REL_NS}Relationship"):
        out[rel.attrib["Id"]] = (rel.attrib.get("Type", ""), rel.attrib.get("Target", ""))
    return out


def extract_xlsx_sheets(path: str) -> dict[str, SheetData]:
    """Parse sheets, cell values/types/formulas, and merges from an XLSX package."""
    with zipfile.ZipFile(path) as zf:
        wb_root = ET.fromstring(zf.read("xl/workbook.xml"))
        wb_rels = _read_rels(zf, "xl/_rels/workbook.xml.rels")

        shared: list[str] = []
        for _, target in wb_rels.values():
            if target.endswith("sharedStrings.xml"):
                sst_root = ET.fromstring(zf.read(_resolve_rel_target("xl/workbook.xml", target)))
                for si in sst_root.findall(f"{SML_NS}si"):
                    shared.append("".join(t.text or "" for t in si.iter(f"{SML_NS}t")))

        date_style_ids: set[int] = set()
        for _, target in wb_rels.values():
            if target.endswith("styles.xml"):
                st_root = ET.fromstring(zf.read(_resolve_rel_target("xl/workbook.xml", target)))
                xfs = st_root.find(f"{SML_NS}cellXfs")
                if xfs is not None:
                    for idx, xf in enumerate(xfs.findall(f"{SML_NS}xf")):
                        num_fmt = int(xf.attrib.get("numFmtId", "0"))
                        if 14 <= num_fmt <= 22:
                            date_style_ids.add(idx)

        sheets: dict[str, SheetData] = {}
        sheets_el = wb_root.find(f"{SML_NS}sheets")
        if sheets_el is None:
            return sheets
        for sh in sheets_el.findall(f"{SML_NS}sheet"):
            name = sh.attrib["name"]
            rid = sh.attrib[f"{R_NS}id"]
            _, target = wb_rels[rid]
            ws_root = ET.fromstring(zf.read(_resolve_rel_target("xl/workbook.xml", target)))
            cells: dict[tuple[int, int], SheetCell] = {}
            sdata = ws_root.find(f"{SML_NS}sheetData")
            if sdata is not None:
                for row_el in sdata.findall(f"{SML_NS}row"):
                    for c_el in row_el.findall(f"{SML_NS}c"):
                        ref = c_el.attrib["r"]
                        r_idx, c_idx = _a1_to_rc(ref)
                        t_attr = c_el.attrib.get("t", "n")
                        s_attr = c_el.attrib.get("s")
                        f_el = c_el.find(f"{SML_NS}f")
                        v_el = c_el.find(f"{SML_NS}v")
                        formula = normalize_ws(f_el.text or "") if f_el is not None else ""
                        if t_attr == "s":
                            idx = int(v_el.text) if v_el is not None and v_el.text else 0
                            cells[(r_idx, c_idx)] = SheetCell(r_idx, c_idx, "string", shared[idx], formula)
                        elif t_attr == "inlineStr":
                            is_el = c_el.find(f"{SML_NS}is")
                            txt = "".join(t.text or "" for t in is_el.iter(f"{SML_NS}t")) if is_el is not None else ""
                            cells[(r_idx, c_idx)] = SheetCell(r_idx, c_idx, "string", txt, formula)
                        elif t_attr == "b":
                            raw_v = (v_el.text or "").strip() if v_el is not None else "0"
                            cells[(r_idx, c_idx)] = SheetCell(
                                r_idx, c_idx, "boolean", "true" if raw_v in ("1", "true") else "false", formula
                            )
                        elif t_attr == "str":
                            val = v_el.text or "" if v_el is not None else ""
                            cells[(r_idx, c_idx)] = SheetCell(r_idx, c_idx, "string", val, formula)
                        else:
                            raw_v = (v_el.text or "").strip() if v_el is not None else ""
                            if s_attr is not None and int(s_attr) in date_style_ids and raw_v:
                                iso = _excel_1900_serial_to_iso(int(float(raw_v)))
                                cells[(r_idx, c_idx)] = SheetCell(r_idx, c_idx, "date", iso, formula)
                            elif raw_v:
                                cells[(r_idx, c_idx)] = SheetCell(r_idx, c_idx, "float", raw_v, formula)
            merges: list[str] = []
            m_el = ws_root.find(f"{SML_NS}mergeCells")
            if m_el is not None:
                for mc in m_el.findall(f"{SML_NS}mergeCell"):
                    merges.append(mc.attrib["ref"])
            sheets[name] = SheetData(name=name, cells=cells, merges=merges)
        return sheets


def _parse_odf_spreadsheet(root: ET.Element) -> dict[str, SheetData]:
    body = root.find(f"{OFFICE_NS}body")
    if body is None:
        raise ValueError("ODF spreadsheet missing office:body")
    sp = body.find(f"{OFFICE_NS}spreadsheet")
    if sp is None:
        raise ValueError("ODF spreadsheet missing office:spreadsheet")
    sheets: dict[str, SheetData] = {}
    for tbl in sp.findall(f"{TABLE_NS}table"):
        name = tbl.attrib.get(f"{TABLE_NS}name", "")
        cells: dict[tuple[int, int], SheetCell] = {}
        merges: list[str] = []
        r_idx = 0
        for row_el in tbl.findall(f"{TABLE_NS}table-row"):
            row_rep = int(row_el.attrib.get(f"{TABLE_NS}number-rows-repeated", "1"))
            r_idx += 1
            c_idx = 0
            for cell_el in row_el:
                if cell_el.tag not in (f"{TABLE_NS}table-cell", f"{TABLE_NS}covered-table-cell"):
                    continue
                col_rep = int(cell_el.attrib.get(f"{TABLE_NS}number-columns-repeated", "1"))
                if cell_el.tag == f"{TABLE_NS}covered-table-cell":
                    c_idx += col_rep
                    continue
                vtype = cell_el.attrib.get(f"{OFFICE_NS}value-type", "")
                formula = cell_el.attrib.get(f"{TABLE_NS}formula", "")
                cspan = int(cell_el.attrib.get(f"{TABLE_NS}number-columns-spanned", "1"))
                rspan = int(cell_el.attrib.get(f"{TABLE_NS}number-rows-spanned", "1"))
                if cspan > 1 or rspan > 1:
                    merges.append(f"{_rc_to_a1(r_idx, c_idx + 1)}:{_rc_to_a1(r_idx + rspan - 1, c_idx + cspan)}")
                p_texts = [normalize_ws("".join(p.itertext())) for p in cell_el.findall(f"{TEXT_NS}p")]
                text_val = "\n".join(t for t in p_texts if t)
                val = ""
                if vtype == "float":
                    val = cell_el.attrib.get(f"{OFFICE_NS}value", text_val)
                elif vtype == "boolean":
                    val = cell_el.attrib.get(f"{OFFICE_NS}boolean-value", text_val).lower()
                elif vtype == "date":
                    val = cell_el.attrib.get(f"{OFFICE_NS}date-value", text_val)
                elif vtype or text_val or formula:
                    vtype = vtype or "string"
                    val = text_val
                if val or formula:
                    for off in range(col_rep):
                        cells[(r_idx, c_idx + 1 + off)] = SheetCell(r_idx, c_idx + 1 + off, vtype, val, formula)
                c_idx += col_rep
            r_idx += row_rep - 1
        sheets[name] = SheetData(name=name, cells=cells, merges=merges)
    return sheets


def extract_ods_sheets(path: str) -> dict[str, SheetData]:
    with zipfile.ZipFile(path) as zf:
        root = ET.fromstring(zf.read("content.xml"))
    return _parse_odf_spreadsheet(root)


def parse_fods(path: str) -> dict[str, SheetData]:
    root = ET.parse(path).getroot()
    return _parse_odf_spreadsheet(root)


@dataclass
class SlideShape:
    name: str
    placeholder: str
    text_lines: list[str]


@dataclass
class SlideData:
    width_emu: int
    height_emu: int
    shapes: list[SlideShape]
    notes: list[str]


def _odf_len_to_emu(raw: str) -> int:
    s = raw.strip()
    if s.endswith("cm"):
        return round(float(s[:-2]) * 360000)
    if s.endswith("in"):
        return round(float(s[:-2]) * 914400)
    if s.endswith("pt"):
        return round(float(s[:-2]) * 12700)
    raise ValueError(f"unsupported ODF length {raw!r}")


def _normalize_ph_role(raw: str) -> str:
    if raw in ("title", "ctrTitle"):
        return "title"
    if raw in ("body", "outline", "subTitle"):
        return "body"
    if raw in ("notes",):
        return "notes"
    return raw


def extract_pptx_slides(path: str) -> list[SlideData]:
    """Parse slide size, shapes in paint order, placeholders, and speaker notes from PPTX."""
    with zipfile.ZipFile(path) as zf:
        pres_root = ET.fromstring(zf.read("ppt/presentation.xml"))
        pres_rels = _read_rels(zf, "ppt/_rels/presentation.xml.rels")
        sz_el = pres_root.find(f"{PML_NS}sldSz")
        width_emu = int(sz_el.attrib["cx"]) if sz_el is not None else 0
        height_emu = int(sz_el.attrib["cy"]) if sz_el is not None else 0

        slides: list[SlideData] = []
        sld_list = pres_root.find(f"{PML_NS}sldIdLst")
        if sld_list is None:
            return slides
        for sld_id in sld_list.findall(f"{PML_NS}sldId"):
            rid = sld_id.attrib[f"{R_NS}id"]
            _, target = pres_rels[rid]
            slide_part = _resolve_rel_target("ppt/presentation.xml", target)
            sld_root = ET.fromstring(zf.read(slide_part))
            sp_tree = sld_root.find(f".//{PML_NS}spTree")
            shapes: list[SlideShape] = []
            if sp_tree is not None:
                for sp in sp_tree.findall(f"{PML_NS}sp"):
                    nv = sp.find(f"{PML_NS}nvSpPr")
                    c_nv = nv.find(f"{PML_NS}cNvPr") if nv is not None else None
                    name = c_nv.attrib.get("name", "") if c_nv is not None else ""
                    nv_pr = nv.find(f"{PML_NS}nvPr") if nv is not None else None
                    ph = nv_pr.find(f"{PML_NS}ph") if nv_pr is not None else None
                    role = _normalize_ph_role(ph.attrib.get("type", "body") if ph is not None else "")
                    lines: list[str] = []
                    tx = sp.find(f"{PML_NS}txBody")
                    if tx is not None:
                        for p in tx.findall(f"{A_NS}p"):
                            txt = normalize_ws("".join(t.text or "" for t in p.iter(f"{A_NS}t")))
                            if txt:
                                lines.append(txt)
                    shapes.append(SlideShape(name=name, placeholder=role, text_lines=lines))

            notes: list[str] = []
            rels_part = f"{slide_part.rsplit('/', 1)[0]}/_rels/{slide_part.rsplit('/', 1)[1]}.rels"
            s_rels = _read_rels(zf, rels_part)
            for rel_type, n_target in s_rels.values():
                if rel_type.endswith("/notesSlide"):
                    notes_part = _resolve_rel_target(slide_part, n_target)
                    n_root = ET.fromstring(zf.read(notes_part))
                    for sp in n_root.iter(f"{PML_NS}sp"):
                        tx = sp.find(f"{PML_NS}txBody")
                        if tx is None:
                            continue
                        for p in tx.findall(f"{A_NS}p"):
                            txt = normalize_ws("".join(t.text or "" for t in p.iter(f"{A_NS}t")))
                            if txt:
                                notes.append(txt)

            slides.append(SlideData(width_emu=width_emu, height_emu=height_emu, shapes=shapes, notes=notes))
        return slides


def _parse_odf_presentation(content_root: ET.Element, styles_root: ET.Element | None = None) -> list[SlideData]:
    style_src = styles_root if styles_root is not None else content_root
    _, _, _, _, page_layouts, master_pages = _collect_odf_styles(style_src)
    body = content_root.find(f"{OFFICE_NS}body")
    if body is None:
        raise ValueError("ODF presentation missing office:body")
    pres = body.find(f"{OFFICE_NS}presentation")
    if pres is None:
        raise ValueError("ODF presentation missing office:presentation")

    slides: list[SlideData] = []
    for page in pres.findall(f"{DRAW_NS}page"):
        mp_name = page.attrib.get(f"{DRAW_NS}master-page-name", "")
        pl_name = master_pages.get(mp_name, {}).get("page-layout-name", "")
        pl = page_layouts.get(pl_name, {})
        width_emu = _odf_len_to_emu(pl["page-width"]) if "page-width" in pl else 0
        height_emu = _odf_len_to_emu(pl["page-height"]) if "page-height" in pl else 0

        indexed_shapes: list[tuple[int, int, SlideShape]] = []
        for idx, fr in enumerate(page.findall(f"{DRAW_NS}frame")):
            z_raw = fr.attrib.get(f"{DRAW_NS}z-index")
            z_val = int(z_raw) if z_raw is not None else idx
            name = fr.attrib.get(f"{DRAW_NS}name", "")
            role = _normalize_ph_role(fr.attrib.get(f"{PRES_NS}class", ""))
            lines: list[str] = []
            tb = fr.find(f"{DRAW_NS}text-box")
            if tb is not None:
                for p in tb.findall(f"{TEXT_NS}p"):
                    txt = normalize_ws("".join(p.itertext()))
                    if txt:
                        lines.append(txt)
            indexed_shapes.append((z_val, idx, SlideShape(name=name, placeholder=role, text_lines=lines)))
        indexed_shapes.sort(key=lambda item: (item[0], item[1]))
        shapes = [item[2] for item in indexed_shapes]

        notes: list[str] = []
        notes_el = page.find(f"{PRES_NS}notes")
        if notes_el is not None:
            for fr in notes_el.findall(f"{DRAW_NS}frame"):
                tb = fr.find(f"{DRAW_NS}text-box")
                if tb is not None:
                    for p in tb.findall(f"{TEXT_NS}p"):
                        txt = normalize_ws("".join(p.itertext()))
                        if txt:
                            notes.append(txt)
        slides.append(SlideData(width_emu=width_emu, height_emu=height_emu, shapes=shapes, notes=notes))
    return slides


def extract_odp_slides(path: str) -> list[SlideData]:
    with zipfile.ZipFile(path) as zf:
        c_root = ET.fromstring(zf.read("content.xml"))
        s_root = ET.fromstring(zf.read("styles.xml")) if "styles.xml" in zf.namelist() else None
    return _parse_odf_presentation(c_root, s_root)


def parse_fodp(path: str) -> list[SlideData]:
    root = ET.parse(path).getroot()
    return _parse_odf_presentation(root, root)


def main(argv: list[str]) -> int:
    if len(argv) != 2:
        print("usage: reference_text.py <file.docx|file.odt>", file=sys.stderr)
        return 2
    path = argv[1]
    if path.endswith(".odt"):
        print(extract_odt_text(path))
    else:
        print(extract_docx_text(path))
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
