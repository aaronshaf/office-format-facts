#!/usr/bin/env python3
"""Minimal read-path extraction for corpus DOCX, ODT, and LibreOffice FODT."""
from __future__ import annotations

import re
import sys
import zipfile
from dataclasses import dataclass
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
                styles[(fam, name)] = {"parent": parent, "props": props, "p_props": pprops}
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
                page_layouts[pl_name] = (
                    {k.split("}")[-1]: v for k, v in plp.attrib.items()} if plp is not None else {}
                )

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
        for child in tbl:
            if child.tag == f"{TABLE_NS}table-row":
                row_els.append(child)
            elif child.tag in (f"{TABLE_NS}table-header-rows", f"{TABLE_NS}table-rows"):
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
        tables.append(FodtTable(num_cols=num_cols, rows=rows))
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
    styled_runs: list[list[FodtSpanRun]] = []
    para_props: list[dict[str, str]] = []
    for p in _iter_body_paragraphs(search_root):
        pname = p.attrib.get(f"{TEXT_NS}style-name", "")
        base_props = _resolve_style_chain("paragraph", pname, defaults, styles)
        runs: list[FodtSpanRun] = []
        _walk_styled_runs(p, base_props, defaults, styles, runs, deletion_ids, [])
        if any(normalize_ws(r.text) for r in runs):
            styled_runs.append(runs)
            para_props.append(_resolve_para_props_chain("paragraph", pname, p_defaults, styles))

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
    )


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
