#!/usr/bin/env python3
"""Differential verification for DOCX/ODT (via LibreOffice FODT), XLSX/ODS, and PPTX/ODP."""
from __future__ import annotations

import os
import shutil
import subprocess
import sys
import tempfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
sys.path.insert(0, os.path.dirname(__file__))
from reference_text import (  # noqa: E402
    FodtDoc,
    FodtSpanRun,
    SheetData,
    SlideData,
    extract_docx_paragraphs,
    extract_odp_slides,
    extract_ods_sheets,
    extract_odt_paragraphs,
    extract_pptx_slides,
    extract_xlsx_sheets,
    normalize_ws,
    parse_fodp,
    parse_fods,
    parse_fodt,
)


def convert_to_fodt(path: str, soffice: str) -> FodtDoc:
    tmp = tempfile.mkdtemp(prefix="off-fmt-lo-")
    try:
        subprocess.run(
            [
                soffice,
                "--headless",
                "--convert-to",
                "fodt",
                "--outdir",
                tmp,
                path,
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            timeout=120,
        )
        base = os.path.splitext(os.path.basename(path))[0] + ".fodt"
        fodt_path = os.path.join(tmp, base)
        if not os.path.isfile(fodt_path) or os.path.getsize(fodt_path) == 0:
            raise RuntimeError(f"missing or empty FODT output for {path}")
        return parse_fodt(fodt_path)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def batch_convert(
    targets: list[tuple[str, str, str]],
    soffice: str,
    target_ext: str,
    parser,
) -> dict[str, object]:
    """Convert batches grouped by input kind to target_ext via headless soffice."""
    docs: dict[str, object] = {}
    tmp = tempfile.mkdtemp(prefix=f"off-fmt-lo-{target_ext}-")
    try:
        kinds = sorted({k for _, k, _ in targets})
        for kind in kinds:
            batch = [(name, path) for name, k, path in targets if k == kind]
            if not batch:
                continue
            out_dir = os.path.join(tmp, kind)
            os.makedirs(out_dir, exist_ok=True)
            proc = subprocess.run(
                [soffice, "--headless", "--convert-to", target_ext, "--outdir", out_dir, *[p for _, p in batch]],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                timeout=180,
            )
            if proc.returncode == 0:
                for name, path in batch:
                    out_path = os.path.join(out_dir, f"{os.path.splitext(name)[0]}.{target_ext}")
                    if os.path.isfile(out_path) and os.path.getsize(out_path) > 0:
                        try:
                            docs[path] = parser(out_path)
                        except Exception:
                            pass
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    return docs


def batch_convert_to_fodt(targets: list[tuple[str, str, str]], soffice: str) -> dict[str, FodtDoc]:
    """Convert DOCX and ODT batches to FODT in two headless soffice calls."""
    return batch_convert(targets, soffice, "fodt", parse_fodt)  # type: ignore[return-value]


def _find_run(runs: list[FodtSpanRun], needle: str) -> FodtSpanRun:
    for r in runs:
        if normalize_ws(r.text) == needle:
            return r
    raise AssertionError(f"expected run {needle!r} not found in {[r.text for r in runs]}")


def verify_fixture(name: str, kind: str, ref_paras: list[str], doc: FodtDoc) -> None:
    stem = os.path.splitext(name)[0]
    if ref_paras != doc.paragraphs:
        raise AssertionError(
            f"{stem} ({kind}): paragraph text mismatch\n  ref: {ref_paras!r}\n  lo:  {doc.paragraphs!r}"
        )

    if stem == "t01-two-plain-runs":
        assert doc.paragraphs == ["Hello, viewer."], doc.paragraphs

    elif stem == "t02-bold-italic":
        assert doc.paragraphs == ["plain bold italic both"], doc.paragraphs
        runs = doc.styled_runs[0]
        r_plain = _find_run(runs, "plain")
        r_bold = _find_run(runs, "bold")
        r_italic = _find_run(runs, "italic")
        r_both = _find_run(runs, "both")
        assert (r_plain.font_weight, r_plain.font_style) == ("normal", "normal"), r_plain
        assert (r_bold.font_weight, r_bold.font_style) == ("bold", "normal"), r_bold
        assert (r_italic.font_weight, r_italic.font_style) == ("normal", "italic"), r_italic
        assert (r_both.font_weight, r_both.font_style) == ("bold", "italic"), r_both

    elif stem == "t03-onoff-values":
        expected = [
            ("b-no-val", "bold"),
            ("b-val-1", "bold"),
            ("b-val-true", "bold"),
            ("b-val-on", "bold"),
            ("b-val-0", "normal"),
            ("b-val-false", "normal"),
            ("b-val-off", "normal"),
        ]
        assert len(doc.styled_runs) == len(expected), doc.styled_runs
        for runs, (txt, weight) in zip(doc.styled_runs, expected):
            r = _find_run(runs, txt)
            assert r.font_weight == weight, f"{txt}: expected {weight}, got {r.font_weight}"

    elif stem == "t04-sizes":
        expected = [
            ("default-size", "11pt", None),
            ("sz-24", "12pt", None),
            ("sz-28", "14pt", None),
            ("sz-21-odd", "10.5pt", None),
            ("sz-28-szCs-40", "14pt", "20pt"),
        ]
        assert len(doc.styled_runs) == len(expected), doc.styled_runs
        for runs, (txt, sz, sz_cs) in zip(doc.styled_runs, expected):
            r = _find_run(runs, txt)
            assert r.font_size == sz, f"{txt}: expected {sz}, got {r.font_size}"
            if sz_cs is not None:
                assert r.font_size_complex == sz_cs, f"{txt}: expected complex {sz_cs}, got {r.font_size_complex}"

    elif stem == "t05-toggle-styles":
        assert doc.paragraphs == ["para-style-only para+char-style direct-b-0", "char-style-only"], doc.paragraphs
        p0 = doc.styled_runs[0]
        p1 = doc.styled_runs[1]
        assert _find_run(p0, "para-style-only").font_weight == "bold"
        assert _find_run(p0, "para+char-style").font_weight == "normal"
        assert _find_run(p0, "direct-b-0").font_weight == "normal"
        assert _find_run(p1, "char-style-only").font_weight == "bold"

    elif stem == "t06-simple-table":
        assert doc.paragraphs == ["A1", "B1", "A2", "B2"], doc.paragraphs
        assert len(doc.tables) == 1
        tbl = doc.tables[0]
        assert tbl.num_cols == 2 and len(tbl.rows) == 2
        assert [[c.text for c in row] for row in tbl.rows] == [["A1", "B1"], ["A2", "B2"]]
        assert sum(1 for row in tbl.rows for c in row if c.covered) == 0

    elif stem == "t07-merge-span":
        assert doc.paragraphs == ["merged", "top-right", "bottom-right"], doc.paragraphs
        assert len(doc.tables) == 1
        tbl = doc.tables[0]
        assert tbl.num_cols == 2 and len(tbl.rows) == 2
        assert tbl.rows[0][0].rows_spanned == 2 and tbl.rows[0][0].text == "merged"
        assert tbl.rows[0][1].text == "top-right"
        assert tbl.rows[1][0].covered is True
        assert tbl.rows[1][1].text == "bottom-right"

    elif stem == "t08-fldSimple":
        assert doc.paragraphs == ["1"], doc.paragraphs
        assert "PAGE" not in " ".join(doc.paragraphs)

    elif stem == "t09-numbered-list":
        assert doc.paragraphs == ["First", "Second"], doc.paragraphs
        assert [(it.level, it.text) for it in doc.list_items] == [
            (1, "First"),
            (1, "Second"),
        ], doc.list_items

    elif stem == "t10-complex-nested-field":
        if kind == "docx":
            assert doc.paragraphs == ["Result: First"], doc.paragraphs
            joined = " ".join(doc.paragraphs)
            for forbidden in ("IF", "PAGE", "Other"):
                assert forbidden not in joined, f"instruction token {forbidden!r} leaked into {joined!r}"
        else:
            assert doc.paragraphs == ["Result: First (1)"], doc.paragraphs

    elif stem == "t11-vmerge-omitted-val":
        assert doc.paragraphs == ["top-span", "r0c2", "r1c2", "r2c0", "r2c1", "r2c2"], doc.paragraphs
        assert len(doc.tables) == 1
        tbl = doc.tables[0]
        assert tbl.num_cols == 3 and len(tbl.rows) == 3
        assert all(len(row) == 3 for row in tbl.rows), tbl.rows
        anchor = tbl.rows[0][0]
        assert anchor.text == "top-span" and anchor.rows_spanned == 2 and anchor.cols_spanned == 2, anchor
        assert tbl.rows[0][1].covered is True and tbl.rows[0][2].text == "r0c2"
        assert tbl.rows[1][0].covered is True and tbl.rows[1][1].covered is True and tbl.rows[1][2].text == "r1c2"
        assert [c.text for c in tbl.rows[2]] == ["r2c0", "r2c1", "r2c2"]

    elif stem == "t12-numbering-override":
        assert doc.paragraphs == ["Item five", "Sub a", "Item six"], doc.paragraphs
        assert [(it.level, it.text) for it in doc.list_items] == [
            (1, "Item five"),
            (2, "Sub a"),
            (1, "Item six"),
        ], doc.list_items
        first_item = doc.list_items[0]
        lvl1_style = doc.list_styles.get(first_item.style_name, {}).get(1, {})
        has_start_5 = (first_item.start_value == 5) or (lvl1_style.get("start-value") == "5")
        assert has_start_5, f"expected start-value=5 on item or list-style ({first_item}, {lvl1_style})"

    elif stem == "t13-page-layout-landscape":
        assert doc.paragraphs == ["Landscape page"], doc.paragraphs
        mp = doc.master_pages.get("Standard")
        assert mp is not None, f"missing Standard master page: {doc.master_pages}"
        pl = doc.page_layouts.get(mp["page-layout-name"], {})
        assert pl.get("page-width") == "11in", pl
        assert pl.get("page-height") == "8.5in", pl
        assert pl.get("print-orientation") == "landscape", pl
        assert pl.get("margin-left") == "0.75in", pl
        assert pl.get("margin-right") == "0.75in", pl

    elif stem == "t14-headers-footers-titlepg":
        assert doc.paragraphs == ["Page one body", "Page two body"], doc.paragraphs
        mp = doc.master_pages.get("Standard")
        assert mp is not None, f"missing Standard master page: {doc.master_pages}"
        assert mp.get("header") == "Default Header", mp
        assert mp.get("header-first") == "First Page Header", mp

    elif stem == "t15-paragraph-indents-spacing":
        assert doc.paragraphs == ["Hanging justify"], doc.paragraphs
        pp = doc.para_props[0]
        assert pp.get("text-align") == "justify", pp
        assert pp.get("margin-left") == "0.5in", pp
        assert pp.get("text-indent") == "-0.25in", pp
        assert pp.get("line-height") == "150%", pp

    elif stem == "t16-page-break-keep":
        assert doc.paragraphs == ["Keep heading", "Page break block"], doc.paragraphs
        p0, p1 = doc.para_props[0], doc.para_props[1]
        assert p0.get("keep-with-next") == "always", p0
        assert p0.get("keep-together") == "always", p0
        assert p1.get("break-before") == "page", p1

    elif stem == "t17-hyperlinks-bookmarks":
        assert doc.paragraphs == ["See Example and Jump"], doc.paragraphs
        assert "TargetSection" in doc.bookmarks, doc.bookmarks
        assert [(l.href, l.text) for l in doc.links] == [
            ("https://example.org/docs", "Example"),
            ("#TargetSection", "Jump"),
        ], doc.links

    elif stem == "t18-footnotes-endnotes":
        assert doc.paragraphs == ["Body with note"], doc.paragraphs
        assert len(doc.notes) == 1, doc.notes
        note = doc.notes[0]
        assert (note.note_class, note.citation, note.body) == (
            "footnote",
            "1",
            "Footnote body text",
        ), note

    elif stem == "t19-inline-image-drawing":
        assert doc.paragraphs == ["Inline image:"], doc.paragraphs
        assert len(doc.frames) == 1, doc.frames
        fr = doc.frames[0]
        assert fr.anchor_type == "as-char", fr
        assert fr.width == "1in" and fr.height == "0.5in", fr
        assert fr.has_image is True, fr
        assert fr.desc == "Sample dot", fr

    elif stem == "t20-decorations-borders":
        assert doc.paragraphs == ["underlined struck sup redtext hi", "Bordered line"], doc.paragraphs
        runs = doc.styled_runs[0]
        assert _find_run(runs, "underlined").underline_style == "solid", runs
        assert _find_run(runs, "struck").line_through_style == "solid", runs
        assert _find_run(runs, "sup").text_position == "super 58%", runs
        assert _find_run(runs, "redtext").color.lower() == "#cc0000", runs
        assert _find_run(runs, "hi").background_color.lower() == "#ffff00", runs
        p1_props = doc.para_props[1]
        assert p1_props.get("border-bottom") == "1.5pt solid #0000ff", p1_props

    elif stem == "t21-revisions-comments":
        assert doc.paragraphs == ["Keep new"], doc.paragraphs
        assert "old" not in " ".join(doc.paragraphs), doc.paragraphs
        assert [(a.creator, a.text) for a in doc.annotations] == [
            ("Reviewer", "Check wording"),
        ], doc.annotations
        changes = {(c.kind, c.creator, c.text) for c in doc.tracked_changes}
        assert ("deletion", "Reviewer", "old") in changes, doc.tracked_changes
        assert ("insertion", "Reviewer", "new") in changes, doc.tracked_changes

    elif stem == "t22-tabs-breaks-spaces":
        assert doc.paragraphs == ["Col1 A B Line2", "Page2"], doc.paragraphs
        assert doc.raw_paragraphs[0] == "Col1\tA   B\nLine2", doc.raw_paragraphs
        assert doc.tab_stops[0] == [("2in", "right"), ("4in", "center")], doc.tab_stops
        assert doc.para_props[1].get("break-before") == "page", doc.para_props

    elif stem == "t23-fonts-scripts":
        assert doc.paragraphs == ["Latin 中文 مرحبا"], doc.paragraphs
        runs = doc.styled_runs[0]
        assert _find_run(runs, "Latin").font_name == "Liberation Serif", runs
        assert _find_run(runs, "中文").font_name_asian == "Noto Sans CJK SC", runs
        assert _find_run(runs, "مرحبا").font_name_complex == "Noto Sans Arabic", runs

    elif stem == "t24-columns-bidi-sdt":
        assert doc.paragraphs == ["Section Heading", "RTL text", "Inside SDT"], doc.paragraphs
        assert doc.headings == [(1, "Section Heading")], doc.headings
        assert doc.para_props[1].get("writing-mode") == "rl-tb", doc.para_props
        assert (2, "0.5in") in doc.column_layouts, doc.column_layouts

    elif stem == "t25-advanced-tables":
        assert doc.paragraphs == ["HdrA", "HdrB", "BodyA", "Nested1", "AfterNested"], doc.paragraphs
        assert len(doc.tables) == 2, doc.tables
        outer, inner = doc.tables[0], doc.tables[1]
        assert outer.header_row_count == 1, outer
        assert [c.text for c in outer.rows[0]] == ["HdrA", "HdrB"], outer.rows[0]
        assert outer.rows[1][0].text == "BodyA" and outer.rows[1][1].text == "AfterNested", outer.rows[1]
        assert inner.rows[0][0].text == "Nested1", inner.rows

    elif stem == "t26-doc-defaults-meta":
        assert doc.paragraphs == ["Default sized line", "Override ten"], doc.paragraphs
        assert _find_run(doc.styled_runs[0], "Default sized line").font_size == "14pt", doc.styled_runs[0]
        assert _find_run(doc.styled_runs[1], "Override ten").font_size == "10pt", doc.styled_runs[1]
        assert doc.meta_title == "Viewer Metadata Spec", doc.meta_title
        assert doc.meta_creator == "Author", doc.meta_creator

    else:
        raise AssertionError(f"unexpected fixture {name}")


def _verify_spreadsheet_pair(
    stem: str,
    xlsx_sheets: dict[str, SheetData],
    ods_sheets: dict[str, SheetData],
    fods_sheets: dict[str, SheetData] | None = None,
) -> None:
    assert list(xlsx_sheets.keys()) == list(ods_sheets.keys()), (
        f"{stem}: sheet names differ xlsx={list(xlsx_sheets)} ods={list(ods_sheets)}"
    )
    for sh_name in xlsx_sheets:
        xs, os_ = xlsx_sheets[sh_name], ods_sheets[sh_name]
        assert xs.merges == os_.merges, f"{stem}/{sh_name}: merges differ {xs.merges} vs {os_.merges}"
        assert set(xs.cells.keys()) == set(os_.cells.keys()), (
            f"{stem}/{sh_name}: cell coords differ {sorted(xs.cells)} vs {sorted(os_.cells)}"
        )
        for coord in sorted(xs.cells):
            xc, oc = xs.cells[coord], os_.cells[coord]
            assert (xc.value_type, xc.value) == (oc.value_type, oc.value), (
                f"{stem}/{sh_name} {coord}: {(xc.value_type, xc.value)} != {(oc.value_type, oc.value)}"
            )
            assert bool(xc.formula) == bool(oc.formula), f"{stem}/{sh_name} {coord}: formula mismatch"
        if fods_sheets is not None:
            assert sh_name in fods_sheets, f"{stem}: FODS missing sheet {sh_name}"
            for coord in sorted(xs.cells):
                xc, fc = xs.cells[coord], fods_sheets[sh_name].cells.get(coord)
                assert fc is not None and fc.value == xc.value, f"{stem} fods mismatch at {coord}: {xc} vs {fc}"

    if stem == "s01-cells-strings-formulas":
        assert list(xlsx_sheets.keys()) == ["Summary", "Data"]
        assert xlsx_sheets["Summary"].cells[(4, 1)].value == "Total"
        assert xlsx_sheets["Summary"].cells[(4, 2)].value == "30"
        assert "SUM" in xlsx_sheets["Summary"].cells[(4, 2)].formula
        assert xlsx_sheets["Data"].cells[(1, 1)].value == "Second sheet note"
    elif stem == "s02-dates-booleans-merges":
        s = xlsx_sheets["Sheet1"]
        assert s.merges == ["A1:B1"], s.merges
        assert s.cells[(1, 1)].value == "Merged Banner"
        assert (s.cells[(2, 2)].value_type, s.cells[(2, 2)].value) == ("boolean", "true")
        assert (s.cells[(3, 2)].value_type, s.cells[(3, 2)].value) == ("date", "2024-03-15")
    else:
        raise AssertionError(f"unexpected spreadsheet fixture {stem}")


def _verify_presentation_pair(
    stem: str,
    pptx_slides: list[SlideData],
    odp_slides: list[SlideData],
    fodp_slides: list[SlideData] | None = None,
) -> None:
    assert len(pptx_slides) == len(odp_slides), f"{stem}: slide count mismatch"
    for idx, (ps, os_) in enumerate(zip(pptx_slides, odp_slides)):
        assert (ps.width_emu, ps.height_emu) == (os_.width_emu, os_.height_emu), (
            f"{stem} slide {idx}: size {(ps.width_emu, ps.height_emu)} vs {(os_.width_emu, os_.height_emu)}"
        )
        assert ps.notes == os_.notes, f"{stem} slide {idx}: notes {ps.notes} vs {os_.notes}"
        assert [
            (sh.placeholder, sh.text_lines) for sh in ps.shapes
        ] == [
            (sh.placeholder, sh.text_lines) for sh in os_.shapes
        ], f"{stem} slide {idx}: shapes {ps.shapes} vs {os_.shapes}"
        if fodp_slides is not None:
            fs = fodp_slides[idx]
            assert [sh.text_lines for sh in ps.shapes] == [sh.text_lines for sh in fs.shapes]

    if stem == "p01-title-body-slide":
        assert (pptx_slides[0].width_emu, pptx_slides[0].height_emu) == (9144000, 6858000)
        assert [(sh.placeholder, sh.text_lines) for sh in pptx_slides[0].shapes] == [
            ("title", ["Quarterly Review"]),
            ("body", ["Point A", "Point B"]),
        ]
    elif stem == "p02-notes-zorder":
        assert [sh.text_lines for sh in pptx_slides[0].shapes] == [["Back"], ["Front"]]
        assert pptx_slides[0].notes == ["Presenter note"]
    else:
        raise AssertionError(f"unexpected presentation fixture {stem}")


def main() -> int:
    failures = 0

    soffice = shutil.which("soffice")
    if not soffice:
        print("SKIP libreoffice writer differential (soffice not found)")
    else:
        targets: list[tuple[str, str, str]] = []
        docx_dir = os.path.join(ROOT, "corpus", "docx")
        for name in sorted(os.listdir(docx_dir)):
            if name.endswith(".docx") and not name.startswith("alloy-"):
                targets.append((name, "docx", os.path.join(docx_dir, name)))

        odt_dir = os.path.join(ROOT, "corpus", "odt")
        for name in sorted(os.listdir(odt_dir)):
            if name.endswith(".odt"):
                targets.append((name, "odt", os.path.join(odt_dir, name)))

        fodt_docs = batch_convert_to_fodt(targets, soffice)
        for name, kind, path in targets:
            try:
                ref_paras = extract_docx_paragraphs(path) if kind == "docx" else extract_odt_paragraphs(path)
                doc = fodt_docs.get(path) or convert_to_fodt(path, soffice)
                verify_fixture(name, kind, ref_paras, doc)
                print(f"OK   {kind}/{name}")
            except Exception as exc:
                print(f"FAIL {kind}/{name}: {exc}", file=sys.stderr)
                failures += 1

    # Cross-format OOXML <-> ODF differential for spreadsheets & presentations (plus FODS/FODP if installed)
    xlsx_dir = os.path.join(ROOT, "corpus", "xlsx")
    ods_dir = os.path.join(ROOT, "corpus", "ods")
    xlsx_stems = {
        os.path.splitext(n)[0]: os.path.join(xlsx_dir, n)
        for n in sorted(os.listdir(xlsx_dir))
        if n.endswith(".xlsx") and not n.startswith("alloy-")
    }
    ods_stems = {
        os.path.splitext(n)[0]: os.path.join(ods_dir, n)
        for n in sorted(os.listdir(ods_dir))
        if n.endswith(".ods") and not n.startswith("alloy-")
    }
    if set(xlsx_stems) != set(ods_stems):
        print(f"FAIL spreadsheet stem mismatch: xlsx={sorted(xlsx_stems)} ods={sorted(ods_stems)}", file=sys.stderr)
        failures += 1

    localc = shutil.which("localc")
    fods_map: dict[str, dict[str, SheetData]] = {}
    if soffice and localc:
        ss_targets = [
            *((os.path.basename(p), "xlsx", p) for p in xlsx_stems.values()),
            *((os.path.basename(p), "ods", p) for p in ods_stems.values()),
        ]
        fods_map = batch_convert(ss_targets, soffice, "fods", parse_fods)  # type: ignore[assignment]
    else:
        print("SKIP libreoffice fods (localc not installed)")

    for stem in sorted(set(xlsx_stems) & set(ods_stems)):
        try:
            _verify_spreadsheet_pair(
                stem,
                extract_xlsx_sheets(xlsx_stems[stem]),
                extract_ods_sheets(ods_stems[stem]),
                fods_map.get(xlsx_stems[stem]),
            )
            if stem in ods_stems and fods_map.get(ods_stems[stem]):
                _verify_spreadsheet_pair(
                    stem,
                    extract_xlsx_sheets(xlsx_stems[stem]),
                    extract_ods_sheets(ods_stems[stem]),
                    fods_map.get(ods_stems[stem]),
                )
            print(f"OK   spreadsheet/{stem}")
        except Exception as exc:
            print(f"FAIL spreadsheet/{stem}: {exc}", file=sys.stderr)
            failures += 1

    pptx_dir = os.path.join(ROOT, "corpus", "pptx")
    odp_dir = os.path.join(ROOT, "corpus", "odp")
    pptx_stems = {
        os.path.splitext(n)[0]: os.path.join(pptx_dir, n)
        for n in sorted(os.listdir(pptx_dir))
        if n.endswith(".pptx") and not n.startswith("alloy-")
    }
    odp_stems = {
        os.path.splitext(n)[0]: os.path.join(odp_dir, n)
        for n in sorted(os.listdir(odp_dir))
        if n.endswith(".odp") and not n.startswith("alloy-")
    }
    if set(pptx_stems) != set(odp_stems):
        print(f"FAIL presentation stem mismatch: pptx={sorted(pptx_stems)} odp={sorted(odp_stems)}", file=sys.stderr)
        failures += 1

    loimpress = shutil.which("loimpress")
    fodp_map: dict[str, list[SlideData]] = {}
    if soffice and loimpress:
        pr_targets = [
            *((os.path.basename(p), "pptx", p) for p in pptx_stems.values()),
            *((os.path.basename(p), "odp", p) for p in odp_stems.values()),
        ]
        fodp_map = batch_convert(pr_targets, soffice, "fodp", parse_fodp)  # type: ignore[assignment]
    else:
        print("SKIP libreoffice fodp (loimpress not installed)")

    for stem in sorted(set(pptx_stems) & set(odp_stems)):
        try:
            _verify_presentation_pair(
                stem,
                extract_pptx_slides(pptx_stems[stem]),
                extract_odp_slides(odp_stems[stem]),
                fodp_map.get(pptx_stems[stem]),
            )
            if stem in odp_stems and fodp_map.get(odp_stems[stem]):
                _verify_presentation_pair(
                    stem,
                    extract_pptx_slides(pptx_stems[stem]),
                    extract_odp_slides(odp_stems[stem]),
                    fodp_map.get(odp_stems[stem]),
                )
            print(f"OK   presentation/{stem}")
        except Exception as exc:
            print(f"FAIL presentation/{stem}: {exc}", file=sys.stderr)
            failures += 1

    if failures:
        print(f"{failures} differential failure(s)", file=sys.stderr)
        return 1
    print("Differential verification passed for all corpus fixtures")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
