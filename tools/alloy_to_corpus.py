#!/usr/bin/env python3
"""Materialize Alloy corpus_* runs as minimal DOCX packages under corpus/docx/.

Alloy 6.2's `-t json` solution files drop the first atom of multi-atom
signatures, so instances are read from the faithful `-t xml` solution format
instead. `tools/run_alloy.sh` keeps using the JSON receipt for SAT/UNSAT.
"""
from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
import urllib.request
import zipfile
from xml.etree import ElementTree as ET
from zipfile import ZipInfo

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
ALLOY_DIR = os.path.join(ROOT, "formal", "alloy")
OUT_DIR = os.path.join(ROOT, "corpus", "docx")
XLSX_OUT_DIR = os.path.join(ROOT, "corpus", "xlsx")
PPTX_OUT_DIR = os.path.join(ROOT, "corpus", "pptx")
CACHE_DIR = os.path.join(ROOT, "tools", ".cache")
JAR = os.path.join(CACHE_DIR, "org.alloytools.alloy.dist-6.2.0.jar")
ZIP_TIME = (1980, 1, 1, 0, 0, 0)

CONTENT_TYPES = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
</Types>"""

CORE_PROPS = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <dc:title>alloy corpus fixture</dc:title>
</cp:coreProperties>"""

STYLES = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"/>"""

ROOT_RELS = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>"""

DOC_RELS_DEFAULT = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>"""


def _zip_write(zf: zipfile.ZipFile, name: str, data: str) -> None:
    info = ZipInfo(name, date_time=ZIP_TIME)
    zf.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED)


def _write_docx(
    path: str,
    document_xml: str,
    root_rels: str = ROOT_RELS,
    doc_rels: str = DOC_RELS_DEFAULT,
    extra_parts: dict[str, str] | None = None,
    content_types: str = CONTENT_TYPES,
) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with zipfile.ZipFile(path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        _zip_write(zf, "[Content_Types].xml", content_types)
        _zip_write(zf, "_rels/.rels", root_rels)
        _zip_write(zf, "docProps/core.xml", CORE_PROPS)
        _zip_write(zf, "word/_rels/document.xml.rels", doc_rels)
        _zip_write(zf, "word/document.xml", document_xml)
        _zip_write(zf, "word/styles.xml", STYLES)
        if extra_parts:
            for part_name, body in sorted(extra_parts.items()):
                _zip_write(zf, part_name, body)


class Instance:
    """Atoms per signature and tuples per field from an Alloy XML solution."""

    def __init__(self, root: ET.Element) -> None:
        inst = root.find("instance")
        if inst is None:
            raise ValueError("no <instance> in Alloy XML solution")
        self.atoms: dict[str, list[str]] = {}
        for sig in inst.findall("sig"):
            label = sig.get("label", "").split("/")[-1]
            self.atoms[label] = [a.get("label", "") for a in sig.findall("atom")]
        self.fields: dict[str, list[list[str]]] = {}
        for fld in inst.findall("field"):
            self.fields.setdefault(fld.get("label", ""), []).extend(
                [a.get("label", "") for a in tup.findall("atom")] for tup in fld.findall("tuple")
            )

    def lookup(self, field: str, atom: str) -> str:
        """Single value of a `one` field for `atom` (atom labels lose their $n suffix)."""
        vals = [t[1] for t in self.fields.get(field, []) if t and t[0] == atom]
        if len(vals) != 1:
            raise ValueError(f"expected exactly one {field} for {atom}, got {vals}")
        return vals[0]


def _base(atom: str) -> str:
    """`Start$0` -> `Start`."""
    return atom.split("$", 1)[0]


ALLOY_URL = (
    "https://repo1.maven.org/maven2/org/alloytools/org.alloytools.alloy.dist/6.2.0/"
    "org.alloytools.alloy.dist-6.2.0.jar"
)


def _ensure_jar() -> None:
    """Fetch the pinned Alloy jar when absent (`make generate` runs before run_alloy.sh)."""
    if os.path.isfile(JAR):
        return
    os.makedirs(CACHE_DIR, exist_ok=True)
    print(f"downloading Alloy 6.2.0 from Maven Central -> {JAR}")
    tmp = JAR + ".tmp"
    with urllib.request.urlopen(ALLOY_URL, timeout=180) as resp, open(tmp, "wb") as out:
        shutil.copyfileobj(resp, out)
    os.replace(tmp, JAR)


def _run_alloy(als: str, command: str) -> Instance:
    _ensure_jar()
    stem = als.replace(".als", "")
    out_dir = os.path.join(CACHE_DIR, "alloy-xml", stem)
    subprocess.run(
        ["java", "-jar", JAR, "exec", "-q", "-f", "-t", "xml", "-c", command, "-o", out_dir,
         os.path.join(ALLOY_DIR, als)],
        check=True,
        cwd=ALLOY_DIR,
        stdout=subprocess.DEVNULL,
    )
    with open(os.path.join(out_dir, "receipt.json"), encoding="utf-8") as fh:
        receipt = json.load(fh)
    sol = (receipt.get("commands", {}).get(command, {}).get("solution")) or []
    if not any(isinstance(x, dict) and x.get("instances") for x in sol):
        raise ValueError(f"{command} in {als} is UNSAT")
    xml_path = os.path.join(out_dir, f"{command}-solution-0.xml")
    return Instance(ET.parse(xml_path).getroot())


REL_TARGETS = {
    "WordMain": (
        "http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument",
        "word/document.xml",
    ),
    "OtherPart": (
        "http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties",
        "docProps/core.xml",
    ),
}

DOC_BODY_PLAIN = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body><w:p><w:r><w:t>{text}</w:t></w:r></w:p><w:sectPr/></w:body>
</w:document>"""


def build_dup_relids_from_instance(inst: Instance) -> str:
    """Package relationships exactly as the instance lists them (duplicate rIds included)."""
    rels: list[tuple[str, str, str]] = []
    for atom in sorted(inst.atoms.get("Relationship", [])):
        rid = f"rId{inst.lookup('relId', atom)}"
        typ, target = REL_TARGETS[_base(inst.lookup("target", atom))]
        rels.append((rid, typ, target))
    ids = [r[0] for r in rels]
    if len(ids) < 2 or len(ids) == len(set(ids)):
        raise ValueError(f"instance has no duplicate relationship id: {ids}")
    lines = [
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">',
    ]
    for rid, typ, target in rels:
        lines.append(f'  <Relationship Id="{rid}" Type="{typ}" Target="{target}"/>')
    lines.append("</Relationships>")
    out = os.path.join(OUT_DIR, "alloy-dup-relids.docx")
    _write_docx(out, DOC_BODY_PLAIN.format(text="duplicate relationship ids"), "\n".join(lines))
    return out


def build_lonely_bookmark_from_instance(inst: Instance) -> str:
    """Bookmark markers in document order; a Start whose name never gets an End is left open."""
    markers: list[tuple[int, str, str]] = []
    for atom in inst.atoms.get("Marker", []):
        pos = int(inst.lookup("pos", atom))
        kind = _base(inst.lookup("kind", atom))
        name = _base(inst.lookup("name", atom))
        markers.append((pos, kind, name))
    markers.sort(key=lambda m: (m[0], m[1] != "Start", m[2]))
    starts = {n for _, k, n in markers if k == "Start"}
    ends = {n for _, k, n in markers if k == "End"}
    if not (starts - ends):
        raise ValueError(f"instance has no Start without a matching End: {markers}")
    parts: list[str] = []
    for _pos, kind, name in markers:
        bid = int("".join(ch for ch in name if ch.isdigit()))
        if kind == "Start":
            parts.append(f'<w:bookmarkStart w:id="{bid}" w:name="{name}"/>')
        else:
            parts.append(f'<w:bookmarkEnd w:id="{bid}"/>')
    body = f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body><w:p>
    {"".join(parts)}
    <w:r><w:t>unclosed bookmark</w:t></w:r>
  </w:p><w:sectPr/></w:body>
</w:document>"""
    out = os.path.join(OUT_DIR, "alloy-lonely-bookmark.docx")
    _write_docx(out, body)
    return out


HEADER_PARTS = {
    "Header1": "header1.xml",
    "Header2": "header2.xml",
}


def build_missing_header_target_from_instance(inst: Instance) -> str:
    """Section headerReference pointing to a header part omitted from the ZIP package."""
    present = {_base(t[1]) for t in inst.fields.get("parts", []) if len(t) >= 2}
    refs: list[tuple[str, str]] = []
    for atom in sorted(inst.atoms.get("HeaderRef", [])):
        slot = _base(inst.lookup("slot", atom)).lower()
        target = _base(inst.lookup("target", atom))
        refs.append((slot, target))
    if not any(target not in present for _, target in refs):
        raise ValueError(f"instance has no missing header target: refs={refs}, present={present}")

    rel_lines = [
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">',
        '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>',
    ]
    sect_lines: list[str] = []
    has_first = False
    for idx, (slot, target) in enumerate(refs, start=2):
        rid = f"rId{idx}"
        part = HEADER_PARTS[target]
        rel_lines.append(
            f'  <Relationship Id="{rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="{part}"/>'
        )
        sect_lines.append(f'<w:headerReference w:type="{slot}" r:id="{rid}"/>')
        if slot == "first":
            has_first = True
    rel_lines.append("</Relationships>")
    if has_first:
        sect_lines.append("<w:titlePg/>")

    extra_parts: dict[str, str] = {}
    for target in sorted(present):
        if target in HEADER_PARTS:
            part = HEADER_PARTS[target]
            extra_parts[f"word/{part}"] = (
                '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
                '<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
                f"<w:p><w:r><w:t>{part}</w:t></w:r></w:p></w:hdr>"
            )

    body = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" '
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">\n'
        '  <w:body><w:p><w:r><w:t>missing header part target</w:t></w:r></w:p>'
        f'<w:sectPr>{"".join(sect_lines)}</w:sectPr></w:body>\n'
        "</w:document>"
    )
    out = os.path.join(OUT_DIR, "alloy-missing-header-target.docx")
    _write_docx(out, body, doc_rels="\n".join(rel_lines), extra_parts=extra_parts)
    return out


CONTENT_TYPES_FOOTNOTES = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/footnotes.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footnotes+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
</Types>"""


def build_dangling_footnote_from_instance(inst: Instance) -> str:
    """Footnote reference targeting an id absent from /word/footnotes.xml."""
    def_atoms = sorted(t[1] for t in inst.fields.get("defs", []) if len(t) >= 2)
    defs: list[tuple[int, str]] = []
    for atom in def_atoms:
        nid = int(inst.lookup("noteId", atom))
        kind = _base(inst.lookup("kind", atom))
        defs.append((nid, kind))
    def_ids = {nid for nid, _ in defs}

    ref_ids = [int(inst.lookup("targetId", atom)) for atom in sorted(inst.atoms.get("FootnoteRef", []))]
    if not any(rid not in def_ids for rid in ref_ids):
        raise ValueError(f"instance has no dangling footnote id: refs={ref_ids}, defs={defs}")

    fn_lines = [
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
        '<w:footnotes xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">',
    ]
    for nid, kind in sorted(defs):
        if kind == "Separator":
            fn_lines.append(f'  <w:footnote w:type="separator" w:id="{nid}"><w:p><w:r><w:separator/></w:r></w:p></w:footnote>')
        else:
            fn_lines.append(f'  <w:footnote w:id="{nid}"><w:p><w:r><w:t>Note {nid}</w:t></w:r></w:p></w:footnote>')
    fn_lines.append("</w:footnotes>")

    doc_rels = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n'
        '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>\n'
        '  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footnotes" Target="footnotes.xml"/>\n'
        '</Relationships>'
    )
    refs_xml = "".join(f'<w:r><w:footnoteReference w:id="{rid}"/></w:r>' for rid in ref_ids)
    body = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">\n'
        f'  <w:body><w:p><w:r><w:t>dangling footnote reference</w:t></w:r>{refs_xml}</w:p><w:sectPr/></w:body>\n'
        '</w:document>'
    )
    out = os.path.join(OUT_DIR, "alloy-dangling-footnote.docx")
    _write_docx(
        out,
        body,
        doc_rels=doc_rels,
        extra_parts={"word/footnotes.xml": "\n".join(fn_lines)},
        content_types=CONTENT_TYPES_FOOTNOTES,
    )
    return out


CONTENT_TYPES_COMMENTS = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/comments.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.comments+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
</Types>"""


def build_dangling_comment_from_instance(inst: Instance) -> str:
    """Comment reference targeting an id absent from /word/comments.xml."""
    def_atoms = sorted(t[1] for t in inst.fields.get("defs", []) if len(t) >= 2)
    def_ids = sorted(int(inst.lookup("commentId", atom)) for atom in def_atoms)
    def_set = set(def_ids)

    ref_ids = [int(inst.lookup("targetId", atom)) for atom in sorted(inst.atoms.get("CommentRef", []))]
    if not any(rid not in def_set for rid in ref_ids):
        raise ValueError(f"instance has no dangling comment id: refs={ref_ids}, defs={def_ids}")

    cm_lines = [
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
        '<w:comments xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">',
    ]
    for cid in def_ids:
        cm_lines.append(
            f'  <w:comment w:id="{cid}" w:author="Reviewer"><w:p><w:r><w:t>Comment {cid}</w:t></w:r></w:p></w:comment>'
        )
    cm_lines.append("</w:comments>")

    doc_rels = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n'
        '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>\n'
        '  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/comments" Target="comments.xml"/>\n'
        '</Relationships>'
    )
    refs_xml = "".join(
        f'<w:commentRangeStart w:id="{rid}"/><w:commentRangeEnd w:id="{rid}"/>'
        f'<w:r><w:commentReference w:id="{rid}"/></w:r>'
        for rid in ref_ids
    )
    body = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">\n'
        f'  <w:body><w:p><w:r><w:t>dangling comment reference</w:t></w:r>{refs_xml}</w:p><w:sectPr/></w:body>\n'
        '</w:document>'
    )
    out = os.path.join(OUT_DIR, "alloy-dangling-comment.docx")
    _write_docx(
        out,
        body,
        doc_rels=doc_rels,
        extra_parts={"word/comments.xml": "\n".join(cm_lines)},
        content_types=CONTENT_TYPES_COMMENTS,
    )
    return out


def _write_pkg(path: str, entries: dict[str, str]) -> str:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with zipfile.ZipFile(path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for name in sorted(entries):
            _zip_write(zf, name, entries[name])
    return path


CONTENT_TYPES_FONTTABLE = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/fontTable.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.fontTable+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
</Types>"""

THEME_SLOTS = {
    "MajorLatin": "majorHAnsi",
    "MinorLatin": "minorHAnsi",
}


def build_missing_theme_from_instance(inst: Instance) -> str:
    """DOCX referencing theme slots (w:asciiTheme) when /word/theme/theme1.xml is absent."""
    if inst.atoms.get("ThemePart"):
        raise ValueError(f"expected no ThemePart, got {inst.atoms.get('ThemePart')}")
    decl_atoms = sorted(t[1] for t in inst.fields.get("decls", []) if len(t) >= 2)
    fonts = sorted({_base(inst.lookup("fname", atom)) for atom in decl_atoms})
    ft_lines = [
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
        '<w:fonts xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">',
    ]
    for fn in fonts:
        ft_lines.append(f'  <w:font w:name="{fn}"/>')
    ft_lines.append("</w:fonts>")

    runs_xml: list[str] = []
    for atom in sorted(inst.atoms.get("RunFontRef", [])):
        slot_key = _base(inst.lookup("slot", atom))
        fb = _base(inst.lookup("fallback", atom))
        theme_val = THEME_SLOTS[slot_key]
        runs_xml.append(
            f'<w:r><w:rPr><w:rFonts w:asciiTheme="{theme_val}" w:ascii="{fb}"/></w:rPr>'
            f'<w:t xml:space="preserve">{theme_val} </w:t></w:r>'
        )

    doc_rels = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n'
        '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>\n'
        '  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/fontTable" Target="fontTable.xml"/>\n'
        '</Relationships>'
    )
    body = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">\n'
        f'  <w:body><w:p>{"".join(runs_xml)}</w:p><w:sectPr/></w:body>\n'
        '</w:document>'
    )
    out = os.path.join(OUT_DIR, "alloy-missing-theme.docx")
    _write_docx(
        out,
        body,
        doc_rels=doc_rels,
        extra_parts={"word/fontTable.xml": "\n".join(ft_lines)},
        content_types=CONTENT_TYPES_FONTTABLE,
    )
    return out


def build_bad_sst_index_from_instance(inst: Instance) -> str:
    """XLSX worksheet whose c/@t='s' index exceeds sharedStrings count."""
    def_atoms = sorted(t[1] for t in inst.fields.get("entries", []) if len(t) >= 2)
    def_indices = sorted(int(inst.lookup("idx", atom)) for atom in def_atoms)
    def_set = set(def_indices)
    cell_indices = [int(inst.lookup("sstIdx", atom)) for atom in sorted(inst.atoms.get("StringCell", []))]
    if not any(ci not in def_set for ci in cell_indices):
        raise ValueError(f"expected out-of-bounds sstIdx: cells={cell_indices}, entries={def_indices}")

    ct = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n'
        '  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n'
        '  <Default Extension="xml" ContentType="application/xml"/>\n'
        '  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>\n'
        '  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>\n'
        '  <Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>\n'
        '</Types>'
    )
    root_rels = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n'
        '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>\n'
        '</Relationships>'
    )
    wb_rels = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n'
        '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>\n'
        '  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>\n'
        '</Relationships>'
    )
    wb = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
        '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">\n'
        '  <sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets>\n'
        '</workbook>'
    )
    si_xml = "".join(f"<si><t>Str {i}</t></si>" for i in def_indices)
    sst = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
        f'<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="{len(def_indices)}" uniqueCount="{len(def_indices)}">'
        f"{si_xml}</sst>"
    )
    cells_xml = "".join(
        f'<c r="A{row}" t="s"><v>{ci}</v></c>' for row, ci in enumerate(cell_indices, start=1)
    )
    sheet = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
        '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">\n'
        f'  <sheetData><row r="1">{cells_xml}</row></sheetData>\n'
        '</worksheet>'
    )
    return _write_pkg(
        os.path.join(XLSX_OUT_DIR, "alloy-bad-sst-index.xlsx"),
        {
            "[Content_Types].xml": ct,
            "_rels/.rels": root_rels,
            "xl/_rels/workbook.xml.rels": wb_rels,
            "xl/workbook.xml": wb,
            "xl/sharedStrings.xml": sst,
            "xl/worksheets/sheet1.xml": sheet,
        },
    )


SLIDE_PARTS = {
    "Slide1": "slide1.xml",
    "Slide2": "slide2.xml",
}


def build_dangling_slide_from_instance(inst: Instance) -> str:
    """PPTX presentation pointing a p:sldId to an omitted slideN.xml part."""
    present = {_base(t[1]) for t in inst.fields.get("parts", []) if len(t) >= 2}
    entries: list[tuple[int, str]] = []
    for atom in sorted(inst.atoms.get("SlideIdEntry", [])):
        sid = 255 + int(inst.lookup("slideId", atom))
        target = _base(inst.lookup("target", atom))
        entries.append((sid, target))
    if not any(t not in present for _, t in entries):
        raise ValueError(f"expected dangling slide target: entries={entries}, present={present}")

    ct_lines = [
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">',
        '  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>',
        '  <Default Extension="xml" ContentType="application/xml"/>',
        '  <Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>',
    ]
    pres_rels = [
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">',
    ]
    sld_ids: list[str] = []
    pkg: dict[str, str] = {}

    for idx, (sid, target) in enumerate(entries, start=1):
        rid = f"rId{idx}"
        part = SLIDE_PARTS[target]
        pres_rels.append(
            f'  <Relationship Id="{rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/{part}"/>'
        )
        sld_ids.append(f'<p:sldId id="{sid}" r:id="{rid}"/>')

    for target in sorted(present):
        part = SLIDE_PARTS[target]
        ct_lines.append(
            f'  <Override PartName="/ppt/slides/{part}" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>'
        )
        pkg[f"ppt/slides/{part}"] = (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
            '<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" '
            'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">\n'
            f'  <p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/></p:spTree></p:cSld>\n'
            '</p:sld>'
        )

    ct_lines.append("</Types>")
    pres_rels.append("</Relationships>")
    pkg["[Content_Types].xml"] = "\n".join(ct_lines)
    pkg["_rels/.rels"] = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n'
        '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>\n'
        '</Relationships>'
    )
    pkg["ppt/_rels/presentation.xml.rels"] = "\n".join(pres_rels)
    pkg["ppt/presentation.xml"] = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
        '<p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" '
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">\n'
        f'  <p:sldIdLst>{"".join(sld_ids)}</p:sldIdLst><p:sldSz cx="9144000" cy="6858000"/>\n'
        '</p:presentation>'
    )
    return _write_pkg(os.path.join(PPTX_OUT_DIR, "alloy-dangling-slide.pptx"), pkg)


BUILDERS = [
    ("packaging.als", "corpus_duplicateRelIds", build_dup_relids_from_instance),
    ("bookmarks.als", "corpus_lonelyStart", build_lonely_bookmark_from_instance),
    ("sections.als", "corpus_missingHeaderTarget", build_missing_header_target_from_instance),
    ("notes.als", "corpus_danglingFootnoteRef", build_dangling_footnote_from_instance),
    ("comments.als", "corpus_danglingCommentRef", build_dangling_comment_from_instance),
    ("fonts.als", "corpus_missingThemePart", build_missing_theme_from_instance),
    ("spreadsheets.als", "corpus_badSharedStringIndex", build_bad_sst_index_from_instance),
    ("presentations.als", "corpus_danglingSlideTarget", build_dangling_slide_from_instance),
]


def main() -> int:
    written: list[str] = []
    for als, command, builder in BUILDERS:
        try:
            path = builder(_run_alloy(als, command))
        except (ValueError, KeyError) as exc:
            print(f"FAIL {command} ({als}): {exc}", file=sys.stderr)
            return 1
        written.append(path)
        print(f"SAT {command} -> {path}")
    print(f"wrote {len(written)} alloy corpus fixtures")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
