#!/usr/bin/env python3
"""Differential verification of corpus DOCX and ODT fixtures via LibreOffice FODT export."""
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
    extract_docx_paragraphs,
    extract_odt_paragraphs,
    normalize_ws,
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


def batch_convert_to_fodt(targets: list[tuple[str, str, str]], soffice: str) -> dict[str, FodtDoc]:
    """Convert DOCX and ODT batches in two headless soffice calls; fall back per file if omitted."""
    docs: dict[str, FodtDoc] = {}
    tmp = tempfile.mkdtemp(prefix="off-fmt-lo-batch-")
    try:
        for kind in ("docx", "odt"):
            batch = [(name, path) for name, k, path in targets if k == kind]
            if not batch:
                continue
            out_dir = os.path.join(tmp, kind)
            os.makedirs(out_dir, exist_ok=True)
            proc = subprocess.run(
                [soffice, "--headless", "--convert-to", "fodt", "--outdir", out_dir, *[p for _, p in batch]],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                timeout=180,
            )
            if proc.returncode == 0:
                for name, path in batch:
                    fodt_path = os.path.join(out_dir, os.path.splitext(name)[0] + ".fodt")
                    if os.path.isfile(fodt_path) and os.path.getsize(fodt_path) > 0:
                        try:
                            docs[path] = parse_fodt(fodt_path)
                        except Exception:
                            pass
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    return docs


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

    else:
        raise AssertionError(f"unexpected fixture {name}")


def main() -> int:
    soffice = shutil.which("soffice")
    if not soffice:
        print("SKIP libreoffice differential (soffice not found)")
        return 0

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

    failures = 0
    for name, kind, path in targets:
        try:
            ref_paras = extract_docx_paragraphs(path) if kind == "docx" else extract_odt_paragraphs(path)
            doc = fodt_docs.get(path) or convert_to_fodt(path, soffice)
            verify_fixture(name, kind, ref_paras, doc)
            print(f"OK   {kind}/{name}")
        except Exception as exc:
            print(f"FAIL {kind}/{name}: {exc}", file=sys.stderr)
            failures += 1

    if failures:
        print(f"{failures} LibreOffice differential failure(s)", file=sys.stderr)
        return 1
    print(f"LibreOffice differential passed for {len(targets)} corpus fixtures")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
