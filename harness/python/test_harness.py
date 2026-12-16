"""Unit tests for the zero-dependency Python 3 conformance harness."""

from __future__ import annotations

import hashlib
import json
from pathlib import Path
import sys
import unittest

HERE = Path(__file__).resolve().parent
if str(HERE) not in sys.path:
    sys.path.insert(0, str(HERE))

import run as harness_run  # noqa: E402
from run import (  # noqa: E402
    CONFORMANCE_DIR,
    SUITE_FILES,
    ViewerOracle,
    compute_sources_sha256,
    deep_equal,
    reference_oracle,
    run_all_suites_detailed,
)


class ReferenceHarnessTests(unittest.TestCase):
    def test_deep_equal_handles_key_order_and_numeric_tolerance(self) -> None:
        self.assertTrue(
            deep_equal({"a": 1, "b": {"x": 12, "y": "ok"}}, {"b": {"y": "ok", "x": 12.0}, "a": 1.0})
        )
        self.assertTrue(deep_equal({"points": 10.5}, {"points": 10.50000000001}))
        self.assertFalse(deep_equal({"a": 1}, {"a": 1, "b": 2}))
        self.assertFalse(deep_equal(None, {}))
        self.assertFalse(deep_equal([1, 2], [2, 1]))
        self.assertFalse(deep_equal(True, 1))
        self.assertFalse(deep_equal(False, 0))

    def test_suite_files_covers_every_json_file_in_conformance(self) -> None:
        disk = sorted(p.name for p in CONFORMANCE_DIR.iterdir() if p.is_file() and p.name.endswith(".json"))
        self.assertEqual(len(SUITE_FILES), 59)
        self.assertEqual(sorted(SUITE_FILES), disk)

    def test_custom_viewer_oracle_contract_works_as_drop_in_swap(self) -> None:
        class CustomOracle(ViewerOracle):
            def evaluate(self, suite: str, inp: dict[str, object]) -> object:
                return {"bold": bool(inp.get("directBold"))}

        custom = CustomOracle()
        self.assertEqual(custom.evaluate("style-resolution", {"directBold": True}), {"bold": True})

    def test_reference_oracle_handles_key_edge_cases_across_suites(self) -> None:
        self.assertEqual(
            reference_oracle.evaluate(
                "opc",
                {
                    "contentTypes": {
                        "defaults": [["xml", "application/xml"]],
                        "overrides": [["/Word/Document.xml", "main/xml"]],
                    },
                    "part": "/word/document.xml",
                },
            ),
            {"contentType": "main/xml"},
        )
        self.assertEqual(reference_oracle.evaluate("units", {"token": "maybe"}), {"bool": None})
        self.assertEqual(
            reference_oracle.evaluate(
                "style-resolution",
                {
                    "styles": [
                        {"id": "A", "basedOn": "B", "bold": True},
                        {"id": "B", "basedOn": "A", "bold": True},
                    ],
                    "targetStyle": "A",
                },
            ),
            {"bold": False},
        )
        self.assertEqual(
            reference_oracle.evaluate("paragraph-layout", {"left": 720, "firstLine": 400, "hanging": 360}),
            {"firstLineX": 360},
        )
        self.assertEqual(
            reference_oracle.evaluate("links-notes", {"relTarget": "https://example.org", "anchor": "S1"}),
            {"href": "https://example.org#S1"},
        )
        self.assertEqual(
            reference_oracle.evaluate("drawings", {"total": 1000, "leftPct1000": 70000, "rightPct1000": 40000}),
            {"extent": 0},
        )
        self.assertEqual(
            reference_oracle.evaluate("decorations-borders", {"highlight": "yellow", "shdFill": "cccccc"}),
            {"bg": "#FFFF00"},
        )
        self.assertEqual(
            reference_oracle.evaluate(
                "revisions-comments",
                {
                    "mode": "original",
                    "pieces": [
                        {"kind": "plain", "text": "Keep "},
                        {"kind": "del", "text": "old "},
                        {"kind": "ins", "text": "new"},
                    ],
                },
            ),
            {"text": "Keep old "},
        )
        self.assertEqual(
            reference_oracle.evaluate(
                "tabs-breaks",
                {"inherited": [720], "cleared": [720], "custom": [1800], "defaultStep": 720, "currentX": 500},
            ),
            {"nextX": 1800},
        )
        self.assertEqual(reference_oracle.evaluate("fonts-scripts", {"codePoint": 20013}), {"slot": "eastAsia"})
        self.assertEqual(reference_oracle.evaluate("columns-bidi-sdt", {"wmlOutlineLvl": 9}), {"odfLevel": None})
        self.assertEqual(reference_oracle.evaluate("spreadsheet-cells", {"colName": "XFD"}), {"colIndex": 16384})
        self.assertEqual(reference_oracle.evaluate("presentation-slides", {"hundredthPt": 2400}), {"points": 24})
        self.assertEqual(
            reference_oracle.evaluate("tables-advanced", {"headerFlags": [True, False, True]}),
            {"repeatCount": 1},
        )
        self.assertEqual(reference_oracle.evaluate("settings-metadata", {"defaultTabStop": 0}), {"twips": 720})
        self.assertEqual(
            reference_oracle.evaluate("spreadsheet-formats", {"isAbs": False, "coord": 2, "delta": 1}),
            {"coord": 3},
        )
        self.assertEqual(reference_oracle.evaluate("drawing-transforms", {"rot": -5400000}), {"angle": 16200000})
        self.assertEqual(reference_oracle.evaluate("charts", {"cw12Deg": 180}), {"ccw3Angle": 270})
        self.assertEqual(reference_oracle.evaluate("math-equations", {"expr": ")("}), {"balanced": False})
        self.assertEqual(reference_oracle.evaluate("security-packaging", {"zipPath": "../x"}), {"safe": False})
        self.assertEqual(
            reference_oracle.evaluate("theme-colors", {"channel": 100, "tint100k": 50000}),
            {"channel": 177},
        )
        self.assertEqual(
            reference_oracle.evaluate(
                "markup-compat",
                {
                    "supported": ["wps"],
                    "choices": [
                        {"reqs": ["ext"], "body": "no"},
                        {"reqs": ["wps"], "body": "yes"},
                    ],
                    "fallback": "fb",
                },
            ),
            {"branch": "yes"},
        )
        self.assertEqual(
            reference_oracle.evaluate(
                "spreadsheet-tables-filters",
                {"fitToPage": True, "rawScale": 100, "fitScalePct": 5},
            ),
            {"scale": 10},
        )
        self.assertEqual(reference_oracle.evaluate("formula-semantics", {"token": "#VALUE!"}), {"canonical": True})
        self.assertEqual(
            reference_oracle.evaluate("presentation-transitions", {"cx": 12192000, "cy": 6858000}),
            {"aspect": "16:9"},
        )
        self.assertEqual(
            reference_oracle.evaluate("spreadsheet-validation", {"sheetProtected": True, "cellLockedAttr": None}),
            {"locked": True},
        )
        self.assertEqual(reference_oracle.evaluate("presentation-text-layout", {"showAttr": False}), {"hidden": True})
        self.assertEqual(
            reference_oracle.evaluate("spreadsheet-pivottables", {"cacheFields": ["Region", "Amount"], "fldIdx": -2}),
            {"field": "Values"},
        )
        self.assertEqual(
            reference_oracle.evaluate("form-controls", {"checkedAttr": None, "defaultAttr": True}),
            {"checked": True},
        )
        self.assertEqual(reference_oracle.evaluate("spreadsheet-views-outlines", {"zoomScale": None}), {"zoom": 100})
        self.assertEqual(
            reference_oracle.evaluate(
                "presentation-comments-shows",
                {"authors": [{"id": 10, "name": "Ada"}], "authorId": 10},
            ),
            {"author": "Ada"},
        )
        self.assertEqual(
            reference_oracle.evaluate("spreadsheet-page-setup", {"headerRaw": "CenterOnly"}),
            {"left": "", "center": "CenterOnly", "right": ""},
        )
        self.assertEqual(reference_oracle.evaluate("connectors-lines", {"lineWidthEmu": None}), {"widthEmu": 9525})

    def test_run_all_suites_passes_all_conformance_suites(self) -> None:
        suites, cases, fails = run_all_suites_detailed()
        self.assertEqual(suites, 59)
        self.assertEqual(cases, 684)
        self.assertEqual(fails, 0)

    def test_dist_bundle_sources_sha256_and_embedded_conformance_match(self) -> None:
        root = CONFORMANCE_DIR.parent
        bundle = json.loads((root / "dist" / "office-format-facts.bundle.json").read_text(encoding="utf-8"))
        self.assertEqual(bundle["bundle_version"], 1)

        pairs: list[tuple[str, Path]] = []
        for dir_name, skip in (
            ("facts", "facts.schema.json"),
            ("mappings", "mappings.schema.json"),
            ("conformance", ""),
        ):
            for entry in (root / dir_name).iterdir():
                if not entry.name.endswith(".json") or entry.name == skip:
                    continue
                pairs.append((f"{dir_name}/{entry.name}", entry))
        pairs.sort(key=lambda item: item[0])
        h = hashlib.sha256()
        for rel, abs_path in pairs:
            h.update(f"{rel}\0".encode("utf-8"))
            h.update(abs_path.read_bytes())
            h.update(b"\n")
        expected_sha = h.hexdigest()
        self.assertEqual(bundle["sources_sha256"], expected_sha)
        self.assertEqual(compute_sources_sha256(root), expected_sha)

        embedded = bundle["conformance"]
        self.assertEqual(len(embedded), bundle["counts"]["conformance_suites"])
        checked = 0
        for stem, suite in embedded.items():
            disk_suite = json.loads((root / "conformance" / f"{stem}.json").read_text(encoding="utf-8"))
            self.assertTrue(deep_equal(suite, disk_suite), f"embedded suite {stem} differs from disk")
            for c in suite["cases"]:
                got = reference_oracle.evaluate(suite["suite"], c["input"])
                self.assertTrue(deep_equal(got, c["expected"]), c["id"])
                checked += 1
        self.assertEqual(checked, bundle["counts"]["conformance_cases"])

        verified_suites, verified_cases = harness_run.verify_bundle(root)
        self.assertEqual(verified_suites, 59)
        self.assertEqual(verified_cases, 684)

    def test_deterministic_prng_property_sweeps_preserve_formal_invariants(self) -> None:
        state = 0x9E3779B9

        def next_u32() -> int:
            nonlocal state
            state = (state ^ (state << 13)) & 0xFFFFFFFF
            state = (state ^ (state >> 17)) & 0xFFFFFFFF
            state = (state ^ (state << 5)) & 0xFFFFFFFF
            return state

        for _ in range(500):
            r = next_u32()
            base = (r & 1) == 1
            toggle = ((r >> 1) & 1) == 1
            once = reference_oracle.evaluate("style-resolution", {"paraBold": base, "charBold": toggle})["bold"]
            twice = reference_oracle.evaluate("style-resolution", {"paraBold": once, "charBold": toggle})["bold"]
            self.assertEqual(twice, base)

            rot = (r % 80_000_000) - 40_000_000
            angle = reference_oracle.evaluate("drawing-transforms", {"rot": rot})["angle"]
            self.assertTrue(0 <= angle < 21_600_000)

            deg = r % 360
            ccw = reference_oracle.evaluate("charts", {"cw12Deg": deg})["ccw3Angle"]
            back = reference_oracle.evaluate("charts", {"cw12Deg": ccw})["ccw3Angle"]
            self.assertEqual(back, deg)

            channel = (r >> 8) % 300
            amt = (r >> 16) % 150_000
            t_out = reference_oracle.evaluate("theme-colors", {"channel": channel, "tint100k": amt})["channel"]
            s_out = reference_oracle.evaluate("theme-colors", {"channel": channel, "shade100k": amt})["channel"]
            self.assertTrue(0 <= t_out <= 255)
            self.assertTrue(0 <= s_out <= 255)
            if channel <= 255:
                self.assertEqual(reference_oracle.evaluate("theme-colors", {"channel": channel, "tint100k": 0}), {"channel": channel})
                self.assertEqual(
                    reference_oracle.evaluate("theme-colors", {"channel": channel, "shade100k": 100000}),
                    {"channel": channel},
                )

            coord = r % 500
            delta = (r >> 10) % 200
            fwd = reference_oracle.evaluate("spreadsheet-formats", {"isAbs": False, "coord": coord, "delta": delta})["coord"]
            rev = reference_oracle.evaluate("spreadsheet-formats", {"isAbs": False, "coord": fwd, "delta": -delta})["coord"]
            self.assertEqual(rev, coord)

            self.assertEqual(
                reference_oracle.evaluate("security-packaging", {"zipPath": f"a{r % 17}/../x.xml"}),
                {"safe": False},
            )

            fr_idx = reference_oracle.evaluate(
                "markup-compat",
                {
                    "frameSupported": ["draw:object"],
                    "children": ["draw:text-box" if (r & 4) == 0 else "draw:object", "draw:object", "draw:image"],
                },
            )["index"]
            self.assertIsNotNone(fr_idx)
            self.assertTrue(0 <= fr_idx < 3)

            sc_val = reference_oracle.evaluate(
                "spreadsheet-tables-filters",
                {
                    "fitToPage": (r & 8) != 0,
                    "rawScale": (r >> 10) % 600,
                    "fitScalePct": (r >> 20) % 600,
                },
            )["scale"]
            self.assertTrue(10 <= sc_val <= 400)

            tag = f"t{r % 19}"
            self.assertEqual(
                reference_oracle.evaluate(
                    "spreadsheet-tables-filters",
                    {
                        "cfRules": [
                            {"priority": 1, "stopIfTrue": True, "styleTag": tag, "matched": True},
                            {"priority": 2, "stopIfTrue": False, "styleTag": "tail", "matched": True},
                        ],
                    },
                ),
                {"applied": [tag]},
            )

            p_ok = f"/word/part{r % 97}.xml"
            self.assertEqual(reference_oracle.evaluate("opc", {"partName": p_ok}), {"valid": True})
            self.assertEqual(
                reference_oracle.evaluate(
                    "opc",
                    {
                        "contentTypes": {
                            "defaults": [["xml", "application/xml"]],
                            "overrides": [[p_ok.upper(), "override/type"]],
                        },
                        "part": p_ok,
                    },
                ),
                {"contentType": "override/type"},
            )

            d_serial = r % 50_000
            o1904 = reference_oracle.evaluate("formula-semantics", {"date1904": True, "serial": d_serial})["offsetDays"]
            o1900 = reference_oracle.evaluate("formula-semantics", {"date1904": False, "serial": d_serial + 1462})[
                "offsetDays"
            ]
            self.assertEqual(o1904, o1900)
            self.assertEqual(
                reference_oracle.evaluate("formula-semantics", {"leftError": "#DIV/0!", "rightError": "#N/A"}),
                {"error": "#DIV/0!"},
            )

            cnt = 2 + (r % 10)
            cur = r % cnt
            if cur + 1 < cnt:
                dst = reference_oracle.evaluate(
                    "presentation-transitions",
                    {"slideCount": cnt, "currentIdx": cur, "action": "next"},
                )["targetIdx"]
                self.assertIsNotNone(dst)
                self.assertLess(dst, cnt)
            revealed_count = reference_oracle.evaluate(
                "presentation-transitions",
                {"clicks": r % 4, "steps": ["withPrev", "onClick", "afterPrev", "onClick"]},
            )["revealed"]
            self.assertTrue(0 <= revealed_count <= 4)

            v = r % 100
            lo = (r >> 8) % 50
            hi = lo + ((r >> 16) % 40)
            bet = reference_oracle.evaluate("spreadsheet-validation", {"op": "between", "val": v, "lo": lo, "hi": hi})[
                "valid"
            ]
            nbet = reference_oracle.evaluate(
                "spreadsheet-validation", {"op": "notBetween", "val": v, "lo": lo, "hi": hi}
            )["valid"]
            self.assertEqual(nbet, not bet)
            self.assertEqual(
                reference_oracle.evaluate("spreadsheet-validation", {"authors": ["A", "B"], "authorId": 2 + (r % 5)}),
                {"author": None},
            )

            fs = reference_oracle.evaluate("presentation-text-layout", {"rawFontScale": r % 200_000})["fontScale"]
            self.assertTrue(1000 <= fs <= 100_000)
            self.assertEqual(
                reference_oracle.evaluate("presentation-text-layout", {"rawFontScale": fs}),
                {"fontScale": fs},
            )
            ol = reference_oracle.evaluate("presentation-text-layout", {"outlineLevel": r % 20})["level"]
            self.assertTrue(0 <= ol < 9)
            self.assertEqual(
                reference_oracle.evaluate(
                    "presentation-text-layout",
                    {"buNone": True, "buChar": "*", "buAutoNum": None, "inherited": "char"},
                ),
                {"kind": "none"},
            )

            axes = ["axisRow", "axisCol", "axisPage", "axisValues"]
            ax = axes[r % len(axes)]
            ori = reference_oracle.evaluate("spreadsheet-pivottables", {"ooxmlAxis": ax})["odfOrientation"]
            self.assertEqual(reference_oracle.evaluate("spreadsheet-pivottables", {"odfOrientation": ori}), {"ooxmlAxis": ax})
            self.assertEqual(
                reference_oracle.evaluate("spreadsheet-pivottables", {"cacheFields": ["A", "B"], "fldIdx": -2}),
                {"field": "Values"},
            )
            self.assertEqual(
                reference_oracle.evaluate(
                    "spreadsheet-pivottables", {"cacheFields": ["A", "B"], "fldIdx": 2 + (r % 5)}
                ),
                {"field": None},
            )

            cb = (r & 1) == 1
            self.assertEqual(
                reference_oracle.evaluate("form-controls", {"checkedAttr": cb, "defaultAttr": not cb}),
                {"checked": cb},
            )
            st = reference_oracle.evaluate(
                "form-controls",
                {"tristate": False, "currentState": "unknown", "defaultState": "unknown"},
            )["state"]
            self.assertNotEqual(st, "unknown")
            self.assertEqual(
                reference_oracle.evaluate(
                    "form-controls", {"entries": ["X", "Y"], "resultIdx": 2 + (r % 5), "defaultIdx": 0}
                ),
                {"selected": None},
            )
            max_len = 1 + (r % 6)
            truncated = reference_oracle.evaluate(
                "form-controls", {"textValue": "abcdefghij", "maxLength": max_len}
            )["text"]
            self.assertLessEqual(len(truncated), max_len)

            raw_z = r % 800
            clamped_z = reference_oracle.evaluate("spreadsheet-views-outlines", {"zoomScale": raw_z})["zoom"]
            self.assertTrue(10 <= clamped_z <= 400)
            grp_depth = r % 20
            lvl_cap = reference_oracle.evaluate("spreadsheet-views-outlines", {"odfGroupDepth": grp_depth})[
                "outlineLevel"
            ]
            self.assertLessEqual(lvl_cap, 7)
            self.assertEqual(
                reference_oracle.evaluate("spreadsheet-views-outlines", {"outlineLevel": lvl_cap}),
                {"valid": True},
            )
            req_ht = 10 + (r % 40)
            self.assertEqual(
                reference_oracle.evaluate(
                    "spreadsheet-views-outlines",
                    {"customHeight": False, "ht": req_ht, "defaultRowHeight": 15},
                ),
                {"heightPt": 15},
            )

            miss_id = 100 + (r % 50)
            self.assertEqual(
                reference_oracle.evaluate(
                    "presentation-comments-shows",
                    {
                        "authors": [{"id": 5, "name": "Ada"}, {"id": 9, "name": "Lin"}],
                        "authorId": miss_id,
                    },
                ),
                {"author": None},
            )
            show_refs = ["s3", "missing", "s1"]
            deck = ["s1", "s2", "s3"]
            filtered = reference_oracle.evaluate(
                "presentation-comments-shows", {"deck": deck, "showRefs": show_refs}
            )["slides"]
            self.assertLessEqual(len(filtered), len(show_refs))
            for s in filtered:
                self.assertIn(s, deck)
            self.assertEqual(
                reference_oracle.evaluate("presentation-comments-shows", {"loopAttr": (r & 1) == 1, "mode": "kiosk"}),
                {"loop": True},
            )
            total_slides = 1 + (r % 12)
            start_slide = 1 + ((r >> 3) % 10)
            end_slide = 1 + ((r >> 6) % 15)
            range_slides = reference_oracle.evaluate(
                "presentation-comments-shows",
                {"totalSlides": total_slides, "start": start_slide, "end": end_slide},
            )["slides"]
            self.assertLessEqual(len(range_slides), total_slides)
            for n in range_slides:
                self.assertTrue(1 <= n <= total_slides)

            br_row = 1 + (r % 200)
            odf_br = reference_oracle.evaluate("spreadsheet-page-setup", {"ooxmlBreakAfter": br_row})[
                "odfBreakBefore"
            ]
            self.assertEqual(odf_br, br_row + 1)
            self.assertEqual(
                reference_oracle.evaluate("spreadsheet-page-setup", {"odfBreakBefore": odf_br}),
                {"ooxmlBreakAfter": br_row},
            )
            po = "downThenOver" if (r & 1) == 0 else "overThenDown"
            odf_po = reference_oracle.evaluate("spreadsheet-page-setup", {"ooxmlPageOrder": po})["odfPageOrder"]
            self.assertEqual(
                reference_oracle.evaluate("spreadsheet-page-setup", {"odfPageOrder": odf_po}),
                {"ooxmlPageOrder": po},
            )
            self.assertEqual(
                reference_oracle.evaluate(
                    "spreadsheet-page-setup",
                    {"useFirstPageNumber": False, "firstPageNumber": 1 + (r % 99)},
                ),
                {"firstPage": None},
            )
            self.assertEqual(
                reference_oracle.evaluate("spreadsheet-page-setup", {"headerRaw": f"&LL{r}&CC{r}&RR{r}"}),
                {"left": f"L{r}", "center": f"C{r}", "right": f"R{r}"},
            )

            raw_w = (r * 100000) % 25000000
            clamped_w = reference_oracle.evaluate("connectors-lines", {"lineWidthEmu": raw_w})["widthEmu"]
            self.assertLessEqual(clamped_w, 20116800)
            caps = ["flat", "rnd", "sq"]
            c_in = caps[r % len(caps)]
            svg_cap = reference_oracle.evaluate("connectors-lines", {"ooxmlCap": c_in})["svgCap"]
            self.assertEqual(reference_oracle.evaluate("connectors-lines", {"svgCap": svg_cap}), {"ooxmlCap": c_in})
            routes = ["straightConnector1", "bentConnector3", "curvedConnector3", "line"]
            rt_in = routes[r % len(routes)]
            odf_rt = reference_oracle.evaluate("connectors-lines", {"ooxmlConnector": rt_in})["odfType"]
            self.assertEqual(
                reference_oracle.evaluate("connectors-lines", {"odfType": odf_rt}),
                {"ooxmlConnector": rt_in},
            )
            self.assertEqual(
                reference_oracle.evaluate(
                    "connectors-lines", {"shapeIds": [2, 3], "startId": 2, "endId": 100 + (r % 50)}
                ),
                {"valid": False},
            )


if __name__ == "__main__":
    unittest.main()
