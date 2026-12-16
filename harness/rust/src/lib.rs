//! Stub harness: load conformance vectors and run against reference semantics.
use serde::Deserialize;
use serde_json::{json, Value};
use std::fs;
use std::path::Path;

#[derive(Debug, Deserialize)]
pub struct Suite {
    pub suite: String,
    pub cases: Vec<Case>,
}

#[derive(Debug, Deserialize)]
pub struct Case {
    pub id: String,
    pub input: Value,
    pub expected: Value,
}

pub const SUITE_FILES: &[&str] = &[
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
];

pub trait ViewerOracle {
    fn evaluate(&self, suite: &str, input: &Value) -> Value;
}

pub struct ReferenceOracle;

fn parse_onoff(tok: &str) -> Option<bool> {
    match tok {
        "true" | "1" | "on" => Some(true),
        "false" | "0" | "off" => Some(false),
        _ => None,
    }
}

fn valid_part(name: &str) -> bool {
    if !name.starts_with('/') {
        return false;
    }
    if name.len() > 1 && name.ends_with('/') {
        return false;
    }
    if name.contains("//") {
        return false;
    }
    let rest = name.trim_start_matches('/');
    let segs: Vec<&str> = rest.split('/').collect();
    segs.iter().all(|s| {
        if s.is_empty() || *s == "." || *s == ".." || s.ends_with('.') {
            return false;
        }
        if s.chars()
            .any(|c| c == '\\' || c == '#' || c == '?' || c.is_whitespace() || (c as u32) < 32 || (c as u32) == 127)
        {
            return false;
        }
        let lower = s.to_ascii_lowercase();
        !lower.contains("%2f") && !lower.contains("%5c")
    })
}

fn part_extension(part_name: &str) -> Option<&str> {
    let last_seg = part_name.rsplit('/').next()?;
    let dot = last_seg.rfind('.')?;
    let ext = &last_seg[dot + 1..];
    if ext.is_empty() { None } else { Some(ext) }
}

fn part_names_equivalent(a: &str, b: &str) -> bool {
    a.eq_ignore_ascii_case(b)
}

fn json_float_eq(a: f64, b: f64) -> bool {
    (a - b).abs() < 1e-9
}

pub fn values_equal(a: &Value, b: &Value) -> bool {
    match (a, b) {
        (Value::Null, Value::Null) => true,
        (Value::Bool(x), Value::Bool(y)) => x == y,
        (Value::Number(x), Value::Number(y)) => {
            json_float_eq(x.as_f64().unwrap_or(0.0), y.as_f64().unwrap_or(0.0))
        }
        (Value::String(x), Value::String(y)) => x == y,
        (Value::Array(x), Value::Array(y)) => {
            x.len() == y.len() && x.iter().zip(y.iter()).all(|(l, r)| values_equal(l, r))
        }
        (Value::Object(x), Value::Object(y)) => {
            x.len() == y.len()
                && x.iter().all(|(k, v)| y.get(k).is_some_and(|ov| values_equal(v, ov)))
        }
        _ => false,
    }
}

fn resolve_chain(input: &Value, target: &str) -> Value {
    let styles = input["styles"].as_array().unwrap();
    let fuel = styles.len() + 1; // one per style plus a missing terminal ancestor
    let mut table: std::collections::HashMap<String, (Option<String>, Option<bool>)> =
        std::collections::HashMap::new();
    for s in styles {
        let id = s["id"].as_str().unwrap().to_string();
        let based_on = s.get("basedOn").and_then(|v| v.as_str()).map(str::to_string);
        let bold = s.get("bold").and_then(|v| v.as_bool());
        table.insert(id, (based_on, bold));
    }

    fn go(
        table: &std::collections::HashMap<String, (Option<String>, Option<bool>)>,
        sid: &str,
        fuel: usize,
        vis: &[String],
    ) -> Option<bool> {
        if vis.iter().any(|v| v == sid) || fuel == 0 {
            return None;
        }
        // A missing style contributes nothing (same as Lean/Python/TypeScript).
        let Some((based_on, bold)) = table.get(sid) else {
            return Some(false);
        };
        let mut base = false;
        if let Some(pid) = based_on {
            base = go(table, pid, fuel - 1, &[vis, &[sid.to_string()]].concat())?;
        }
        Some(bold.unwrap_or(base))
    }

    let bold = go(&table, target, fuel, &[]).unwrap_or(false);
    json!({ "bold": bold })
}

fn complex_display(pieces: &[Value]) -> String {
    let mut stack: Vec<bool> = Vec::new();
    let mut out = String::new();
    for piece in pieces {
        let s = piece.as_str().unwrap_or("");
        if s == "begin" {
            stack.insert(0, false);
        } else if s == "separate" {
            if !stack.is_empty() {
                stack[0] = true;
            }
        } else if s == "end" {
            if !stack.is_empty() {
                stack.remove(0);
            }
        } else if let Some(rest) = s.strip_prefix("result:") {
            if !stack.is_empty() && stack.iter().all(|&b| b) {
                out.push_str(rest);
            }
        }
    }
    out
}

fn eval_units(input: &Value) -> Value {
    if let Some(hp) = input.get("halfPoints").and_then(|v| v.as_u64()) {
        let points = hp as f64 / 2.0;
        return json!({ "points": points });
    }
    if let Some(tok) = input.get("token").and_then(|v| v.as_str()) {
        match parse_onoff(tok) {
            Some(b) => return json!({ "bool": b }),
            None => return json!({ "bool": Value::Null }),
        }
    }
    if let Some(t) = input.get("twips").and_then(|v| v.as_u64()) {
        let points = t as f64 / 20.0;
        return json!({ "points": points });
    }
    if let Some(a) = input.get("dmlAngle").and_then(|v| v.as_u64()) {
        return json!({ "degrees": a / 60_000 });
    }
    if let Some(v) = input.get("dmlFixedPct").and_then(|v| v.as_u64()) {
        return json!({ "percent": v.min(100_000) / 1000 });
    }
    if let (Some(wt), Some(w)) = (
        input.get("wmlTblWidthType").and_then(|v| v.as_str()),
        input.get("wmlTblW").and_then(|v| v.as_u64()),
    ) {
        return match wt {
            "pct" => json!({ "unit": "percent", "value": w / 50 }),
            "dxa" => json!({ "unit": "points", "value": w as f64 / 20.0 }),
            "nil" => json!({ "unit": "points", "value": 0 }),
            _ => json!({ "unit": "auto", "value": 0 }),
        };
    }
    if let (Some(w), Some(tot)) = (
        input.get("starWeight").and_then(|v| v.as_u64()),
        input.get("starTotal").and_then(|v| v.as_u64()),
    ) {
        let pct = if tot == 0 { 0 } else { (w * 100) / tot };
        return json!({ "percent": pct });
    }
    panic!("units input {:?}", input);
}

fn eval_opc(input: &Value) -> Value {
    if let Some(name) = input.get("partName").and_then(|v| v.as_str()) {
        return json!({ "valid": valid_part(name) });
    }
    if let (Some(a), Some(b)) = (
        input.get("partA").and_then(|v| v.as_str()),
        input.get("partB").and_then(|v| v.as_str()),
    ) {
        return json!({ "equivalent": part_names_equivalent(a, b) });
    }
    if let Some(ids) = input.get("ids").and_then(|v| v.as_array()) {
        let mut seen = std::collections::HashSet::new();
        let unique = ids
            .iter()
            .all(|id| id.as_str().map(|s| seen.insert(s)).unwrap_or(false));
        return json!({ "uniqueIds": unique });
    }
    if let (Some(ct), Some(part)) = (
        input.get("contentTypes"),
        input.get("part").and_then(|v| v.as_str()),
    ) {
        if let Some(overrides) = ct.get("overrides").and_then(|v| v.as_array()) {
            for entry in overrides {
                if let (Some(ov_part), Some(mime)) = (
                    entry.get(0).and_then(|v| v.as_str()),
                    entry.get(1).and_then(|v| v.as_str()),
                ) {
                    if part_names_equivalent(ov_part, part) {
                        return json!({ "contentType": mime });
                    }
                }
            }
        }
        if let Some(ext) = part_extension(part) {
            if let Some(defaults) = ct.get("defaults").and_then(|v| v.as_array()) {
                for entry in defaults {
                    if let (Some(def_ext), Some(mime)) = (
                        entry.get(0).and_then(|v| v.as_str()),
                        entry.get(1).and_then(|v| v.as_str()),
                    ) {
                        if def_ext.eq_ignore_ascii_case(ext) {
                            return json!({ "contentType": mime });
                        }
                    }
                }
            }
        }
        return json!({ "contentType": Value::Null });
    }
    panic!("opc input {:?}", input);
}

fn eval_style(input: &Value) -> Value {
    if let Some(prop) = input.get("toggleProp").and_then(|v| v.as_str()) {
        let is_toggle = matches!(
            prop,
            "w:b" | "w:bCs" | "w:caps" | "w:emboss" | "w:i" | "w:iCs"
                | "w:imprint" | "w:outline" | "w:shadow" | "w:smallCaps" | "w:strike" | "w:vanish"
        );
        return json!({ "isToggle": is_toggle });
    }
    if let (Some(parent), Some(pct)) = (
        input.get("parentPt").and_then(|v| v.as_u64()),
        input.get("percent").and_then(|v| v.as_u64()),
    ) {
        return json!({ "fontSizePt": (parent * pct + 50) / 100 });
    }
    if let (Some(is_run), Some(has_linked)) = (
        input.get("isRunContext").and_then(|v| v.as_bool()),
        input.get("hasLinkedChar").and_then(|v| v.as_bool()),
    ) {
        let role = if is_run && has_linked { "linked-char" } else { "para-only" };
        return json!({ "role": role });
    }
    if input.get("styles").is_some() {
        let target = input["targetStyle"].as_str().unwrap();
        return resolve_chain(input, target);
    }
    if let Some(direct) = input.get("directBold") {
        return json!({ "bold": direct.as_bool().unwrap() });
    }
    let para = input
        .get("paraBold")
        .and_then(|v| v.as_bool())
        .unwrap_or(false);
    let chr = input
        .get("charBold")
        .and_then(|v| v.as_bool())
        .unwrap_or(false);
    json!({ "bold": para ^ chr })
}

fn eval_tables(input: &Value) -> Value {
    if let Some(span) = input.get("gridSpan").and_then(|v| v.as_u64()) {
        return json!({ "cols": std::cmp::max(span, 1) });
    }
    if let (Some(before), Some(spans), Some(after)) = (
        input.get("gridBefore").and_then(|v| v.as_u64()),
        input.get("spans").and_then(|v| v.as_array()),
        input.get("gridAfter").and_then(|v| v.as_u64()),
    ) {
        let mid: u64 = spans
            .iter()
            .filter_map(|v| v.as_u64())
            .map(|s| std::cmp::max(s, 1))
            .sum();
        return json!({ "slots": before + mid + after });
    }
    if let Some(spans) = input.get("spans").and_then(|v| v.as_array()) {
        let slots: u64 = spans
            .iter()
            .filter_map(|v| v.as_u64())
            .map(|s| std::cmp::max(s, 1))
            .sum();
        return json!({ "slots": slots });
    }
    if let Some(pct) = input.get("pctFiftieths").and_then(|v| v.as_u64()) {
        return json!({ "basisPoints": pct * 2 });
    }
    if let Some(cov) = input.get("coveredCell").and_then(|v| v.as_bool()) {
        return json!({ "hidden": cov });
    }
    if input.get("vMerge").is_some() {
        let visible = match input.get("vMerge") {
            Some(Value::Null) => false,
            Some(v) => v.as_str().unwrap_or("") != "continue",
            None => false,
        };
        return json!({ "visible": visible });
    }
    panic!("tables input {:?}", input);
}

fn eval_fields(input: &Value) -> Value {
    if let (Some(dirty), Some(locked), Some(upd)) = (
        input.get("dirty").and_then(|v| v.as_bool()),
        input.get("locked").and_then(|v| v.as_bool()),
        input.get("updateFields").and_then(|v| v.as_bool()),
    ) {
        return json!({ "refresh": !locked && (dirty || upd) });
    }
    if let Some(fixed) = input.get("odfFixed").and_then(|v| v.as_bool()) {
        return json!({ "refresh": !fixed });
    }
    if let Some(tag) = input.get("simpleChildTag").and_then(|v| v.as_str()) {
        let allowed = matches!(tag, "w:r" | "w:hyperlink" | "w:fldSimple");
        return json!({ "allowed": allowed });
    }
    if let Some(result) = input.get("result").and_then(|v| v.as_str()) {
        return json!({ "text": result });
    }
    if let Some(pieces) = input.get("pieces").and_then(|v| v.as_array()) {
        return json!({ "text": complex_display(pieces) });
    }
    panic!("fields input {:?}", input);
}

fn eval_numbering(input: &Value) -> Value {
    if let Some(raw) = input.get("rawIlvl").and_then(|v| v.as_u64()) {
        return json!({ "ilvl": std::cmp::min(raw, 8) });
    }
    if let Some(num_id) = input.get("numId").and_then(|v| v.as_u64()) {
        return json!({ "suppressed": num_id == 0 });
    }
    if let (Some(has_list), Some(cont_num)) = (
        input.get("hasContinueList").and_then(|v| v.as_bool()),
        input.get("continueNumbering").and_then(|v| v.as_bool()),
    ) {
        let mode = if has_list {
            "continue-list"
        } else if cont_num {
            "continue-numbering"
        } else {
            "restart"
        };
        return json!({ "mode": mode });
    }
    if input.get("baseStart").is_some() {
        let base = input["baseStart"].as_u64().unwrap();
        let display = input
            .get("overrideStart")
            .and_then(|v| v.as_u64())
            .unwrap_or(base);
        return json!({ "display": display });
    }
    if let Some(level) = input.get("levelAttr").and_then(|v| v.as_u64()) {
        return json!({ "ilvl": level.saturating_sub(1) });
    }
    if let Some(n) = input.get("counter").and_then(|v| v.as_u64()) {
        return json!({ "value": n, "next": n + 1 });
    }
    panic!("numbering input {:?}", input);
}

fn eval_page_layout(input: &Value) -> Value {
    if let Some(w) = input.get("widthTwips").and_then(|v| v.as_u64()) {
        let h = input["heightTwips"].as_u64().unwrap();
        let ml = input["marginLeft"].as_u64().unwrap();
        let mr = input["marginRight"].as_u64().unwrap();
        let mt = input["marginTop"].as_u64().unwrap();
        let mb = input["marginBottom"].as_u64().unwrap();
        return json!({
            "widthTwips": w.saturating_sub(ml + mr),
            "heightTwips": h.saturating_sub(mt + mb),
        });
    }
    if let Some(even_and_odd) = input.get("evenAndOdd").and_then(|v| v.as_bool()) {
        let title_pg = input["titlePg"].as_bool().unwrap();
        let is_first = input["isFirstPage"].as_bool().unwrap();
        let is_even = input["isEvenPage"].as_bool().unwrap();
        let slot = if title_pg && is_first {
            "first"
        } else if even_and_odd && is_even {
            "even"
        } else {
            "default"
        };
        return json!({ "slot": slot });
    }
    if let Some(sections) = input.get("sections").and_then(|v| v.as_array()) {
        if sections.is_empty() {
            return json!({ "ownerSection": Value::Null });
        }
        let slot = input["slot"].as_str().unwrap();
        let key = match slot {
            "first" => "hasFirst",
            "even" => "hasEven",
            _ => "hasDefault",
        };
        let sec_idx = input["sectionIndex"].as_u64().unwrap() as usize;
        let start = sec_idx.min(sections.len() - 1);
        let mut owner: Option<usize> = None;
        for i in (0..=start).rev() {
            if sections[i].get(key).and_then(|v| v.as_bool()).unwrap_or(false) {
                owner = Some(i);
                break;
            }
        }
        return json!({ "ownerSection": owner });
    }
    if let (Some(pu), Some(is_right)) = (
        input.get("pageUsage").and_then(|v| v.as_str()),
        input.get("isRightPage").and_then(|v| v.as_bool()),
    ) {
        let allowed = match pu {
            "all" | "mirrored" => true,
            "left" => !is_right,
            "right" => is_right,
            _ => false,
        };
        return json!({ "allowed": allowed });
    }
    if let (Some(mirror), Some(is_even)) = (
        input.get("mirrorMargins").and_then(|v| v.as_bool()),
        input.get("isEvenPage").and_then(|v| v.as_bool()),
    ) {
        let ml = input["marginLeft"].as_u64().unwrap();
        let mr = input["marginRight"].as_u64().unwrap();
        let eff = if mirror && is_even { mr } else { ml };
        return json!({ "effectiveLeftTwips": eff });
    }
    if let Some(st) = input.get("sectionType").and_then(|v| v.as_str()) {
        return json!({ "forcesBreak": st != "continuous" });
    }
    if let (Some(p1), Some(soft), Some(pb), Some(sup)) = (
        input.get("isPage1").and_then(|v| v.as_bool()),
        input.get("isSoftBreak").and_then(|v| v.as_bool()),
        input.get("isPageBreakBefore").and_then(|v| v.as_bool()),
        input.get("suppressSpBfAfterPgBrk").and_then(|v| v.as_bool()),
    ) {
        let out = if p1 || soft { true } else if pb { sup } else { false };
        return json!({ "suppressed": out });
    }
    if let Some(ch) = input.get("continuousPgSzChanged").and_then(|v| v.as_bool()) {
        return json!({ "newSheet": ch });
    }
    if input.get("odfMasterPageName").is_some() {
        let brk = input
            .get("odfMasterPageName")
            .and_then(|v| v.as_str())
            .map(|s| !s.is_empty())
            .unwrap_or(false);
        return json!({ "forcesBreak": brk });
    }
    if let (Some(mt), Some(mh), Some(c), Some(g), Some(dyn_)) = (
        input.get("marginTop").and_then(|v| v.as_u64()),
        input.get("minHeight").and_then(|v| v.as_u64()),
        input.get("contentHeight").and_then(|v| v.as_u64()),
        input.get("gap").and_then(|v| v.as_u64()),
        input.get("dynamicSpacing").and_then(|v| v.as_bool()),
    ) {
        let eff_gap = if dyn_ { g.saturating_sub(c) } else { g };
        return json!({ "bodyOffsetTwips": mt + mh.max(c) + eff_gap });
    }
    if let (Some(soft), Some(empty), Some(sp), Some(pb)) = (
        input.get("isSoftBreak").and_then(|v| v.as_bool()),
        input.get("isEmpty").and_then(|v| v.as_bool()),
        input.get("hasSpace").and_then(|v| v.as_bool()),
        input.get("hasPageBreakBefore").and_then(|v| v.as_bool()),
    ) {
        return json!({ "absorbed": soft && empty && !sp && !pb });
    }
    if let (Some(fl), Some(tr), Some(pts)) = (
        input.get("hdrIsFloating").and_then(|v| v.as_bool()),
        input.get("hdrTrailingEmptyAfterTable").and_then(|v| v.as_bool()),
        input.get("hdrContentPts").and_then(|v| v.as_u64()),
    ) {
        return json!({ "flowPts": if fl || tr { 0 } else { pts } });
    }
    if let (Some(c), Some(t), Some(rf), Some(off)) = (
        input.get("containerMilli").and_then(|v| v.as_i64()),
        input.get("tileMilli").and_then(|v| v.as_i64()),
        input.get("refFracPct").and_then(|v| v.as_i64()),
        input.get("offsetPct").and_then(|v| v.as_i64()),
    ) {
        return json!({ "originMilli": (rf * (c - t) + off * t) / 100 });
    }
    if let Some(cls) = input.get("odfMasterPresClass").and_then(|v| v.as_str()) {
        let lo = matches!(cls, "title" | "outline" | "subtitle" | "notes" | "page" | "handout");
        return json!({ "layoutOnly": lo });
    }
    if let (Some(p1), Some(sec), Some(sw)) = (
        input.get("isDocPage1").and_then(|v| v.as_bool()),
        input.get("isSectionStart").and_then(|v| v.as_bool()),
        input.get("isSoftWrap").and_then(|v| v.as_bool()),
    ) {
        return json!({ "preserved": !p1 && sec && !sw });
    }
    if let (Some(sp), Some(sz)) = (
        input.get("pBdrSpacePt").and_then(|v| v.as_u64()),
        input.get("pBdrSzEighthPt").and_then(|v| v.as_u64()),
    ) {
        return json!({ "outsetEighthPt": sp * 8 + sz });
    }
    panic!("page-layout input {:?}", input);
}

fn eval_paragraph_layout(input: &Value) -> Value {
    if let Some(left) = input.get("left").and_then(|v| v.as_i64()) {
        let fl = input["firstLine"].as_i64().unwrap();
        let hanging = input["hanging"].as_i64().unwrap();
        let x = if hanging > 0 { left - hanging } else { left + fl };
        return json!({ "firstLineX": x });
    }
    if let Some(rule) = input.get("lineRule").and_then(|v| v.as_str()) {
        let line = input["line"].as_u64().unwrap();
        if rule == "auto" {
            return json!({ "percent": (line * 100) / 240 });
        }
        return json!({ "twips": line });
    }
    if let Some(model) = input.get("model").and_then(|v| v.as_str()) {
        let after_prev = input["afterPrev"].as_u64().unwrap();
        let before_curr = input["beforeCurr"].as_u64().unwrap();
        let contextual = input["contextual"].as_bool().unwrap();
        let gap = if contextual {
            0
        } else if model == "ooxml" {
            after_prev.max(before_curr)
        } else {
            after_prev + before_curr
        };
        return json!({ "gapTwips": gap });
    }
    if let Some(jc) = input.get("wmlJc").and_then(|v| v.as_str()) {
        let align = match jc {
            "both" | "distribute" => Some("justify"),
            "center" => Some("center"),
            "left" | "start" => Some("start"),
            "right" | "end" => Some("end"),
            _ => None,
        };
        return json!({ "align": align });
    }
    if let Some(lr) = input.get("checkLineRule").and_then(|v| v.as_str()) {
        return json!({ "valid": matches!(lr, "auto" | "exact" | "atLeast") });
    }
    if input.get("widowControl").is_some() {
        let en = input.get("widowControl").and_then(|v| v.as_bool()).unwrap_or(true);
        return json!({ "enabled": en });
    }
    if let Some(hr) = input.get("heightRule").and_then(|v| v.as_str()) {
        let lv = input["lineVal"].as_u64().unwrap();
        let ct = input["contentTwips"].as_u64().unwrap();
        let h = match hr {
            "exact" => lv,
            "atLeast" => lv.max(ct),
            "auto" => (ct * lv) / 240,
            _ => ct,
        };
        return json!({ "heightTwips": h });
    }
    if let (Some(lh), Some(pitch), Some(snap)) = (
        input.get("lineHeightTwips").and_then(|v| v.as_u64()),
        input.get("gridPitchTwips").and_then(|v| v.as_u64()),
        input.get("snapEnabled").and_then(|v| v.as_bool()),
    ) {
        let h = if snap && pitch > 0 {
            ((lh + pitch - 1) / pitch) * pitch
        } else {
            lh
        };
        return json!({ "heightTwips": h });
    }
    if let Some(fk) = input.get("odfFoKind").and_then(|v| v.as_str()) {
        let fv = input["foVal"].as_u64().unwrap();
        let al = input["atLeastVal"].as_u64().unwrap();
        let ex = input["extraSpacing"].as_u64().unwrap();
        let ct = input["contentTwips"].as_u64().unwrap();
        let h = match fk {
            "normal" => ct,
            "fixed" => fv,
            "pct" => (ct * fv) / 100,
            _ => al.max(ct + ex),
        };
        return json!({ "heightTwips": h });
    }
    if let (Some(pct), Some(red)) = (
        input.get("spcPct").and_then(|v| v.as_u64()),
        input.get("lnSpcReduction").and_then(|v| v.as_u64()),
    ) {
        return json!({ "effectivePct": pct.saturating_sub(red) });
    }
    if let Some(ta) = input.get("wmlTextAlign").and_then(|v| v.as_str()) {
        let odf = match ta {
            "top" => Some("top"),
            "center" => Some("middle"),
            "baseline" => Some("baseline"),
            "bottom" => Some("bottom"),
            "auto" => Some("auto"),
            _ => None,
        };
        return json!({ "odfVerticalAlign": odf });
    }
    if let (Some(th), Some(l240), Some(inl)) = (
        input.get("textHeightTwips").and_then(|v| v.as_u64()),
        input.get("line240").and_then(|v| v.as_u64()),
        input.get("inlineObjTwips").and_then(|v| v.as_u64()),
    ) {
        let scaled = (th * l240) / 240;
        let extra = scaled.saturating_sub(th);
        return json!({ "heightTwips": scaled.max(inl + extra) });
    }
    if let (Some(ex), Some(desc)) = (
        input.get("exactTwips").and_then(|v| v.as_u64()),
        input.get("descentTwips").and_then(|v| v.as_u64()),
    ) {
        return json!({ "baselineY": ex.saturating_sub(desc) });
    }
    if let (Some(hp), Some(l240)) = (
        input.get("pMarkFontHalfPts").and_then(|v| v.as_u64()),
        input.get("line240").and_then(|v| v.as_u64()),
    ) {
        return json!({ "heightTwips": ((hp * 10) * l240) / 240 });
    }
    if let (Some(asc), Some(desc), Some(fs)) = (
        input.get("ascentThousandths").and_then(|v| v.as_u64()),
        input.get("descentAbsThousandths").and_then(|v| v.as_u64()),
        input.get("fontSizePts").and_then(|v| v.as_u64()),
    ) {
        return json!({ "heightPts": ((asc + desc) * fs) / 1000 });
    }
    panic!("paragraph-layout input {:?}", input);
}

fn eval_links_notes(input: &Value) -> Value {
    if input.get("relTarget").is_some() || input.get("anchor").is_some() {
        let rel = input.get("relTarget").and_then(|v| v.as_str());
        let anchor = input.get("anchor").and_then(|v| v.as_str());
        let href = match (rel, anchor) {
            (Some(t), Some(a)) => Some(format!("{t}#{a}")),
            (Some(t), None) => Some(t.to_string()),
            (None, Some(a)) => Some(format!("#{a}")),
            (None, None) => None,
        };
        return json!({ "href": href });
    }
    if let Some(bm) = input.get("bookmarkName").and_then(|v| v.as_str()) {
        return json!({ "internal": bm.starts_with('_') });
    }
    if input.get("noteType").is_some() {
        let nt = input.get("noteType").and_then(|v| v.as_str());
        let vis = !matches!(
            nt,
            Some("separator") | Some("continuationSeparator") | Some("continuationNotice")
        );
        return json!({ "visible": vis });
    }
    if let Some(restart) = input.get("restart").and_then(|v| v.as_str()) {
        let start_at = input["startAt"].as_u64().unwrap();
        let current = input["current"].as_u64().unwrap();
        let new_page = input["newPage"].as_bool().unwrap();
        let new_sect = input["newSect"].as_bool().unwrap();
        let nxt = match restart {
            "continuous" => current + 1,
            "eachSect" => {
                if new_sect { start_at } else { current + 1 }
            }
            "eachPage" => {
                if new_page || new_sect { start_at } else { current + 1 }
            }
            _ => panic!("unknown restart {restart}"),
        };
        return json!({ "next": nxt });
    }
    if let Some(odf_restart) = input.get("odfRestart").and_then(|v| v.as_str()) {
        let wml = match odf_restart {
            "document" => Some("continuous"),
            "chapter" => Some("eachSect"),
            "page" => Some("eachPage"),
            _ => None,
        };
        return json!({ "wmlRestart": wml });
    }
    if input.get("customMark").is_some() {
        let custom = input
            .get("customMark")
            .and_then(|v| v.as_str())
            .map(|s| !s.is_empty())
            .unwrap_or(false);
        return json!({ "custom": custom });
    }
    if let Some(pos) = input.get("footnotePos").and_then(|v| v.as_str()) {
        let valid = matches!(pos, "pageBottom" | "beneathText" | "sectEnd" | "docEnd");
        return json!({ "valid": valid });
    }
    if let Some(hps) = input.get("noteRunHps").and_then(|v| v.as_u64()) {
        return json!({ "milliPt": (hps * 500 * 65) / 100 });
    }
    panic!("links-notes input {:?}", input);
}

fn eval_drawings(input: &Value) -> Value {
    if let Some(emu) = input.get("emu").and_then(|v| v.as_u64()) {
        let dpi = input["dpi"].as_u64().unwrap();
        return json!({ "px": (emu * dpi) / 914400 });
    }
    if let Some(total) = input.get("total").and_then(|v| v.as_u64()) {
        let l = input["leftPct1000"].as_u64().unwrap();
        let r = input["rightPct1000"].as_u64().unwrap();
        let extent = if l + r >= 100000 {
            0
        } else {
            (total * (100000 - (l + r))) / 100000
        };
        return json!({ "extent": extent });
    }
    if let Some(wrap) = input.get("wmlWrap").and_then(|v| v.as_str()) {
        let odf = match wrap {
            "wrapNone" => Some("run-through"),
            "wrapSquare" => Some("parallel"),
            "wrapTopAndBottom" => Some("none"),
            "wrapTight" | "wrapThrough" => Some("dynamic"),
            _ => None,
        };
        return json!({ "odfWrap": odf });
    }
    if let Some(anchor) = input.get("wmlAnchor").and_then(|v| v.as_str()) {
        let odf = match anchor {
            "inline" => Some("as-char"),
            "anchor" => Some("paragraph"),
            _ => None,
        };
        return json!({ "odfAnchor": odf });
    }
    if let Some(wm) = input.get("odfWrapMode").and_then(|v| v.as_str()) {
        let allows = matches!(wm, "left" | "right" | "parallel" | "dynamic" | "biggest");
        return json!({ "allowsSideText": allows });
    }
    if let Some(behind) = input.get("behindDoc").and_then(|v| v.as_bool()) {
        return json!({ "layer": if behind { "behind-text" } else { "in-front" } });
    }
    if let (Some(has_obj), Some(has_ole), Some(has_img)) = (
        input.get("hasObj").and_then(|v| v.as_bool()),
        input.get("hasOle").and_then(|v| v.as_bool()),
        input.get("hasImage").and_then(|v| v.as_bool()),
    ) {
        let kind = if has_obj {
            "object"
        } else if has_ole {
            "object-ole"
        } else if has_img {
            "image"
        } else {
            "none"
        };
        return json!({ "kind": kind });
    }
    if let Some(m) = input.get("wmfMagic").and_then(|v| v.as_u64()) {
        return json!({ "valid": m == 0x9AC6_CDD7 });
    }
    if let (Some(lo), Some(hi), Some(inch)) = (
        input.get("wmfLo").and_then(|v| v.as_i64()),
        input.get("wmfHi").and_then(|v| v.as_i64()),
        input.get("wmfInch").and_then(|v| v.as_i64()),
    ) {
        let twips = if inch <= 0 { 0 } else { ((hi - lo) * 1440) / inch };
        return json!({ "twips": twips });
    }
    if let Some(mm) = input.get("wmfMapMode").and_then(|v| v.as_u64()) {
        return json!({ "isotropic": mm == 7 });
    }
    panic!("drawings input {:?}", input);
}

impl ViewerOracle for ReferenceOracle {
    fn evaluate(&self, suite: &str, input: &Value) -> Value {
        reference_evaluate(suite, input)
    }
}

fn normalize_ooxml_color(val: &str) -> Option<String> {
    if val != "auto" && val.len() == 6 && val.chars().all(|c| c.is_ascii_hexdigit()) {
        Some(format!("#{}", val.to_ascii_uppercase()))
    } else {
        None
    }
}

fn highlight_hex(name: &str) -> Option<&'static str> {
    match name {
        "yellow" => Some("#FFFF00"),
        "green" => Some("#00FF00"),
        "cyan" => Some("#00FFFF"),
        "magenta" => Some("#FF00FF"),
        "blue" => Some("#0000FF"),
        "red" => Some("#FF0000"),
        "darkBlue" => Some("#000080"),
        "darkCyan" => Some("#008080"),
        "darkGreen" => Some("#008000"),
        "darkMagenta" => Some("#800080"),
        "darkRed" => Some("#800000"),
        "darkYellow" => Some("#808000"),
        "darkGray" => Some("#808080"),
        "lightGray" => Some("#C0C0C0"),
        "black" => Some("#000000"),
        "white" => Some("#FFFFFF"),
        _ => None,
    }
}

fn eval_decorations_borders(input: &Value) -> Value {
    if let Some(e) = input.get("borderEighths").and_then(|v| v.as_u64()) {
        let clamped = if e == 0 { 0 } else { e.clamp(2, 96) };
        return json!({ "eighths": clamped });
    }
    if let Some(e) = input.get("eighthsToPt").and_then(|v| v.as_u64()) {
        return json!({ "points": (e as f64) / 8.0 });
    }
    if let Some(c) = input.get("ooxmlColor").and_then(|v| v.as_str()) {
        return json!({ "css": normalize_ooxml_color(c) });
    }
    if input.get("highlight").is_some() || input.get("shdFill").is_some() {
        let hl = input
            .get("highlight")
            .and_then(|v| v.as_str())
            .and_then(highlight_hex)
            .map(str::to_string);
        let bg = hl.or_else(|| {
            input
                .get("shdFill")
                .and_then(|v| v.as_str())
                .and_then(normalize_ooxml_color)
        });
        return json!({ "bg": bg });
    }
    if input.get("directBorder").is_some() || input.get("inheritedBorder").is_some() {
        let direct = input.get("directBorder").and_then(|v| v.as_str());
        let inh = input.get("inheritedBorder").and_then(|v| v.as_str());
        let border = match direct {
            Some("nil") | Some("none") => None,
            Some(v) => Some(v),
            None => inh,
        };
        return json!({ "border": border });
    }
    if let Some(va) = input.get("wmlVertAlign").and_then(|v| v.as_str()) {
        let odf = match va {
            "superscript" => Some("super 58%"),
            "subscript" => Some("sub 58%"),
            "baseline" => Some("0% 100%"),
            _ => None,
        };
        return json!({ "odfTextPosition": odf });
    }
    if let Some(ul) = input.get("underlineStyle").and_then(|v| v.as_str()) {
        let valid = matches!(
            ul,
            "single"
                | "words"
                | "double"
                | "thick"
                | "dotted"
                | "dottedHeavy"
                | "dash"
                | "dashedHeavy"
                | "dashLong"
                | "dashLongHeavy"
                | "dotDash"
                | "dashDotHeavy"
                | "dotDotDash"
                | "dashDotDotHeavy"
                | "wave"
                | "wavyHeavy"
                | "wavyDouble"
                | "none"
        );
        return json!({ "valid": valid });
    }
    if let Some(sv) = input.get("shdVal").and_then(|v| v.as_str()) {
        let css = if sv == "nil" {
            None
        } else if sv == "solid" {
            input
                .get("shdColorHex")
                .and_then(|v| v.as_str())
                .and_then(normalize_ooxml_color)
        } else {
            input
                .get("shdFillHex")
                .and_then(|v| v.as_str())
                .and_then(normalize_ooxml_color)
        };
        return json!({ "css": css });
    }
    panic!("decorations-borders input {:?}", input);
}

fn eval_revisions_comments(input: &Value) -> Value {
    if let (Some(mode), Some(pieces)) = (
        input.get("mode").and_then(|v| v.as_str()),
        input.get("pieces").and_then(|v| v.as_array()),
    ) {
        let mut out = String::new();
        for p in pieces {
            let kind = p["kind"].as_str().unwrap();
            let text = p["text"].as_str().unwrap();
            match (kind, mode) {
                ("plain", _)
                | ("ins", "final")
                | ("ins", "allMarkup")
                | ("del", "original")
                | ("del", "allMarkup") => out.push_str(text),
                _ => {}
            }
        }
        return json!({ "text": out });
    }
    if let (Some(starts), Some(ends), Some(cid)) = (
        input.get("starts").and_then(|v| v.as_array()),
        input.get("ends").and_then(|v| v.as_array()),
        input.get("cid").and_then(|v| v.as_u64()),
    ) {
        let has_s = starts.iter().any(|v| v.as_u64() == Some(cid));
        let has_e = ends.iter().any(|v| v.as_u64() == Some(cid));
        return json!({ "balanced": has_s && has_e });
    }
    if let Some(attr) = input.get("trackChangesAttr") {
        let active = match attr {
            Value::Null => true,
            v => v.as_bool().unwrap_or(true),
        };
        return json!({ "active": active });
    }
    if let Some(attr) = input.get("resolvedAttr") {
        let resolved = match attr {
            Value::Null => false,
            v => v.as_bool().unwrap_or(false),
        };
        return json!({ "resolved": resolved });
    }
    if let (Some(vm), Some(ck)) = (
        input.get("viewMode").and_then(|v| v.as_str()),
        input.get("changeKind").and_then(|v| v.as_str()),
    ) {
        let vis = match vm {
            "allMarkup" => true,
            "final" => ck == "ins" || ck == "moveTo",
            "original" => ck == "del" || ck == "moveFrom",
            _ => false,
        };
        return json!({ "visible": vis });
    }
    panic!("revisions-comments input {:?}", input);
}

fn eval_tabs_breaks(input: &Value) -> Value {
    if let Some(inh) = input.get("inherited").and_then(|v| v.as_array()) {
        let cleared: Vec<u64> = input["cleared"].as_array().unwrap().iter().map(|v| v.as_u64().unwrap()).collect();
        let mut stops: Vec<u64> = inh
            .iter()
            .map(|v| v.as_u64().unwrap())
            .filter(|x| !cleared.contains(x))
            .collect();
        stops.extend(input["custom"].as_array().unwrap().iter().map(|v| v.as_u64().unwrap()));
        let cur = input["currentX"].as_u64().unwrap();
        let step = input["defaultStep"].as_u64().unwrap();
        let next_x = stops
            .into_iter()
            .filter(|&s| s > cur)
            .min()
            .unwrap_or_else(|| if step == 0 { cur } else { ((cur / step) + 1) * step });
        return json!({ "nextX": next_x });
    }
    if input.get("odfSpaceAttr").is_some() {
        let n = input.get("odfSpaceAttr").and_then(|v| v.as_u64()).unwrap_or(1);
        return json!({ "spaces": n });
    }
    if input.get("wmlBreakType").is_some() {
        let k = input.get("wmlBreakType").and_then(|v| v.as_str()).unwrap_or("textWrapping");
        return json!({ "kind": k });
    }
    if let Some(tv) = input.get("tabVal").and_then(|v| v.as_str()) {
        return json!({ "skipped": tv == "bar" || tv == "clear" });
    }
    if let Some(tl) = input.get("tabLeader").and_then(|v| v.as_str()) {
        let valid = matches!(
            tl,
            "none" | "dot" | "hyphen" | "underscore" | "heavy" | "middleDot"
        );
        return json!({ "valid": valid });
    }
    if input.get("wmlClear").is_some() {
        let clr = input.get("wmlClear").and_then(|v| v.as_str()).unwrap_or("none");
        return json!({ "clear": clr });
    }
    if let (Some(left), Some(hang), Some(step), Some(cur)) = (
        input.get("leftTwips").and_then(|v| v.as_u64()),
        input.get("hangingTwips").and_then(|v| v.as_u64()),
        input.get("defaultStep").and_then(|v| v.as_u64()),
        input.get("currentX").and_then(|v| v.as_u64()),
    ) {
        let mut stops: Vec<u64> = input
            .get("custom")
            .and_then(|v| v.as_array())
            .map(|a| a.iter().filter_map(|x| x.as_u64()).collect())
            .unwrap_or_default();
        if hang > 0 {
            stops.push(left);
        }
        let next_x = stops
            .into_iter()
            .filter(|&s| s > cur)
            .min()
            .unwrap_or_else(|| if step == 0 { cur } else { ((cur / step) + 1) * step });
        return json!({ "nextX": next_x });
    }
    panic!("tabs-breaks input {:?}", input);
}

fn eval_fonts_scripts(input: &Value) -> Value {
    if let Some(cp) = input.get("codePoint").and_then(|v| v.as_u64()) {
        let slot = if cp <= 0x007F {
            "ascii"
        } else if (0x0590..=0x077F).contains(&cp) || (0x0900..=0x0D7F).contains(&cp) {
            "cs"
        } else if (0x3000..=0x9FFF).contains(&cp) || (0xAC00..=0xD7AF).contains(&cp) || (0xF900..=0xFAFF).contains(&cp) {
            "eastAsia"
        } else {
            "hAnsi"
        };
        return json!({ "slot": slot });
    }
    if input.get("themeFont").is_some() || input.get("literalFont").is_some() {
        let f = input
            .get("themeFont")
            .and_then(|v| v.as_str())
            .or_else(|| input.get("literalFont").and_then(|v| v.as_str()))
            .or_else(|| input.get("fallbackFont").and_then(|v| v.as_str()));
        return json!({ "font": f });
    }
    if let Some(fam) = input.get("wmlFamily").and_then(|v| v.as_str()) {
        let odf = match fam {
            "roman" => Some("roman"),
            "swiss" => Some("swiss"),
            "modern" => Some("modern"),
            "script" => Some("script"),
            "decorative" => Some("decorative"),
            "auto" => Some("system"),
            _ => None,
        };
        return json!({ "odfGeneric": odf });
    }
    if let Some(p) = input.get("fontPitch").and_then(|v| v.as_str()) {
        let valid = matches!(p, "fixed" | "variable" | "default");
        return json!({ "valid": valid });
    }
    if let (Some(ambig), Some(hint), Some(base)) = (
        input.get("isAmbiguous").and_then(|v| v.as_bool()),
        input.get("hintSlot").and_then(|v| v.as_str()),
        input.get("baseSlot").and_then(|v| v.as_str()),
    ) {
        let slot = if ambig { hint } else { base };
        return json!({ "slot": slot });
    }
    if let Some(slot) = input.get("scriptSlot").and_then(|v| v.as_str()) {
        let suffix = match slot {
            "eastAsia" => "-asian",
            "cs" => "-complex",
            _ => "",
        };
        return json!({ "suffix": suffix });
    }
    if let Some(tf) = input.get("dmlTypeface").and_then(|v| v.as_str()) {
        let resolved = match tf {
            "+mj-lt" => input["majorLt"].as_str().unwrap(),
            "+mn-lt" => input["minorLt"].as_str().unwrap(),
            "+mj-ea" => input["majorEa"].as_str().unwrap(),
            "+mn-ea" => input["minorEa"].as_str().unwrap(),
            "+mj-cs" => input["majorCs"].as_str().unwrap(),
            "+mn-cs" => input["minorCs"].as_str().unwrap(),
            lit => lit,
        };
        return json!({ "typeface": resolved });
    }
    if input.get("childTheme").is_some() || input.get("childLit").is_some() {
        let ct = input.get("childTheme").and_then(|v| v.as_str());
        let cl = input.get("childLit").and_then(|v| v.as_str());
        let pt = input.get("parentTheme").and_then(|v| v.as_str());
        let pl = input.get("parentLit").and_then(|v| v.as_str());
        let (theme, literal) = match (ct, cl) {
            (Some(t), _) => (Some(t), cl.or(pl)),
            (None, Some(l)) => (None, Some(l)),
            (None, None) => (pt, pl),
        };
        return json!({ "theme": theme, "literal": literal });
    }
    if let Some(pos) = input.get("odttfBytePos").and_then(|v| v.as_u64()) {
        let idx = if pos < 32 { Some(15 - (pos % 16)) } else { None };
        return json!({ "keyIndex": idx });
    }
    if let (Some(sz), Some(km)) = (
        input.get("fontHalfPts").and_then(|v| v.as_u64()),
        input.get("kernMinHalfPts").and_then(|v| v.as_u64()),
    ) {
        return json!({ "enabled": km > 0 && sz >= km });
    }
    if let Some(f) = input.get("eotFlags").and_then(|v| v.as_u64()) {
        let kind = if (f & 0x0000_0004) != 0 {
            "mtxCompressed"
        } else if (f & 0x1000_0000) != 0 {
            "xor50"
        } else {
            "rawSfnt"
        };
        return json!({ "payloadKind": kind });
    }
    if let Some(u) = input.get("odfFontUri").and_then(|v| v.as_str()) {
        let safe = !u.is_empty()
            && !u.starts_with("http:")
            && !u.starts_with("https:")
            && !u.starts_with("file:")
            && !u.starts_with("//")
            && !u.starts_with('/')
            && !u.split('/').any(|seg| seg == "..");
        return json!({ "safeLocal": safe });
    }
    panic!("fonts-scripts input {:?}", input);
}

fn eval_columns_bidi_sdt(input: &Value) -> Value {
    if let Some(w) = input.get("contentWidthTwips").and_then(|v| v.as_u64()) {
        let n = input["numCols"].as_u64().unwrap();
        let g = input["gapTwips"].as_u64().unwrap();
        let cw = if n <= 1 { w } else { w.saturating_sub((n - 1) * g) / n };
        return json!({ "colWidthTwips": cw });
    }
    if let Some(b) = input.get("wmlBidi").and_then(|v| v.as_bool()) {
        return json!({ "writingMode": if b { "rl-tb" } else { "lr-tb" } });
    }
    if let Some(lvl) = input.get("wmlOutlineLvl").and_then(|v| v.as_u64()) {
        let odf = if lvl < 9 { Some(lvl + 1) } else { None };
        return json!({ "odfLevel": odf });
    }
    if let (Some(sup), Some(choices)) = (
        input.get("supported").and_then(|v| v.as_array()),
        input.get("choices").and_then(|v| v.as_array()),
    ) {
        let sups: Vec<&str> = sup.iter().filter_map(|v| v.as_str()).collect();
        let mut chosen = input["fallback"].as_str().unwrap();
        for ch in choices {
            if sups.contains(&ch["requires"].as_str().unwrap()) {
                chosen = ch["value"].as_str().unwrap();
                break;
            }
        }
        return json!({ "chosen": chosen });
    }
    if let Some(wm) = input.get("odfWritingMode").and_then(|v| v.as_str()) {
        let valid = matches!(
            wm,
            "lr-tb"
                | "rl-tb"
                | "tb-rl"
                | "tb-lr"
                | "lr"
                | "rl"
                | "tb"
                | "page"
                | "bt-lr"
                | "sideways-lr"
        );
        return json!({ "valid": valid });
    }
    if let (Some(dm), Some(cv)) = (
        input.get("displayMode").and_then(|v| v.as_str()),
        input.get("condVal").and_then(|v| v.as_bool()),
    ) {
        let vis = match dm {
            "none" => false,
            "condition" => cv,
            _ => true,
        };
        return json!({ "visible": vis });
    }
    if let Some(raw) = input.get("rawCols").and_then(|v| v.as_u64()) {
        let cols = if raw == 0 {
            1
        } else if raw > 45 {
            45
        } else {
            raw
        };
        return json!({ "cols": cols });
    }
    if let (Some(eq), Some(parent_sp)) = (
        input.get("equalWidth").and_then(|v| v.as_bool()),
        input.get("parentSpaceTwips").and_then(|v| v.as_u64()),
    ) {
        let gutter = if !eq {
            input.get("colSpaceTwips").and_then(|v| v.as_u64()).unwrap_or(0)
        } else {
            parent_sp
        };
        return json!({ "gutterTwips": gutter });
    }
    if let Some(child_cnt) = input.get("colChildCount").and_then(|v| v.as_u64()) {
        let raw = input.get("numAttr").and_then(|v| v.as_u64()).unwrap_or(child_cnt);
        let cols = if raw == 0 { 1 } else { raw.min(45) };
        return json!({ "cols": cols });
    }
    panic!("columns-bidi-sdt input {:?}", input);
}

fn eval_spreadsheet_cells(input: &Value) -> Value {
    if let Some(s) = input.get("colName").and_then(|v| v.as_str()) {
        let idx = if s.is_empty() || !s.bytes().all(|b| b.is_ascii_uppercase()) {
            None
        } else {
            let mut acc: u64 = 0;
            for b in s.bytes() {
                acc = acc * 26 + u64::from(b - b'A' + 1);
            }
            Some(acc)
        };
        return json!({ "colIndex": idx });
    }
    if let Some(n) = input.get("colIndex").and_then(|v| v.as_u64()) {
        let name = if n == 0 {
            None
        } else {
            let mut cur = n;
            let mut buf = Vec::new();
            while cur > 0 {
                cur -= 1;
                buf.push((b'A' + (cur % 26) as u8) as char);
                cur /= 26;
            }
            buf.reverse();
            Some(buf.into_iter().collect::<String>())
        };
        return json!({ "colName": name });
    }
    if let Some(s1904) = input.get("serial1904").and_then(|v| v.as_u64()) {
        return json!({ "serial1900": s1904 + 1462 });
    }
    if let (Some(d1904), Some(serial)) = (
        input.get("date1904").and_then(|v| v.as_bool()),
        input.get("serial").and_then(|v| v.as_u64()),
    ) {
        return json!({ "fakeLeap": !d1904 && serial == 60 });
    }
    if let (Some(sst), Some(idx)) = (
        input.get("sst").and_then(|v| v.as_array()),
        input.get("idx").and_then(|v| v.as_u64()),
    ) {
        let val = sst.get(idx as usize).and_then(|v| v.as_str());
        return json!({ "value": val });
    }
    if let Some(ct) = input.get("cellType").and_then(|v| v.as_str()) {
        let valid = matches!(ct, "b" | "d" | "e" | "inlineStr" | "n" | "s" | "str");
        return json!({ "valid": valid });
    }
    if input.get("sheetState").is_some() {
        let st = input
            .get("sheetState")
            .and_then(|v| v.as_str())
            .filter(|s| !s.is_empty())
            .unwrap_or("visible");
        return json!({ "state": st });
    }
    if let (Some(col), Some(row)) = (
        input.get("gridCol").and_then(|v| v.as_u64()),
        input.get("gridRow").and_then(|v| v.as_u64()),
    ) {
        return json!({ "inBounds": (1..=16_384).contains(&col) && (1..=1_048_576).contains(&row) });
    }
    panic!("spreadsheet-cells input {:?}", input);
}

fn eval_presentation_slides(input: &Value) -> Value {
    if let Some(hp) = input.get("hundredthPt").and_then(|v| v.as_u64()) {
        return json!({ "points": hp / 100 });
    }
    if input.get("slideVal").is_some() || input.get("layoutVal").is_some() || input.get("masterVal").is_some() {
        let val = input
            .get("slideVal")
            .and_then(|v| v.as_str())
            .or_else(|| input.get("layoutVal").and_then(|v| v.as_str()))
            .or_else(|| input.get("masterVal").and_then(|v| v.as_str()));
        return json!({ "resolved": val });
    }
    if let Some(ph) = input.get("pmlPh").and_then(|v| v.as_str()) {
        let odf = match ph {
            "title" | "ctrTitle" => Some("title"),
            "subTitle" => Some("subtitle"),
            "body" => Some("outline"),
            "dt" => Some("date-time"),
            "ftr" => Some("footer"),
            "sldNum" => Some("page-number"),
            _ => None,
        };
        return json!({ "odfClass": odf });
    }
    if let Some(idx) = input.get("bgRefIdx").and_then(|v| v.as_u64()) {
        let list = if idx == 0 || idx == 1000 {
            "none"
        } else if idx < 1000 {
            "fillStyleLst"
        } else {
            "bgFillStyleLst"
        };
        return json!({ "list": list });
    }
    if let (Some(l), Some(s)) = (
        input.get("layoutShowMaster").and_then(|v| v.as_bool()),
        input.get("slideShowMaster").and_then(|v| v.as_bool()),
    ) {
        return json!({ "paintMaster": l && s });
    }
    if let Some(ph) = input.get("checkPhType").and_then(|v| v.as_str()) {
        let valid = matches!(
            ph,
            "title" | "body" | "ctrTitle" | "subTitle" | "dt" | "sldNum" | "ftr" | "hdr"
                | "obj" | "chart" | "tbl" | "clipArt" | "dgm" | "media" | "sldImg" | "pic"
        );
        return json!({ "valid": valid });
    }
    panic!("presentation-slides input {:?}", input);
}

fn eval_tables_advanced(input: &Value) -> Value {
    if input.get("cellBorder").is_some() && input.get("tableBorder").is_some() {
        let cb = input.get("cellBorder").and_then(|v| v.as_str());
        let tb = input.get("tableBorder").and_then(|v| v.as_str());
        let resolved = match cb {
            Some("nil") => None,
            Some(b) => Some(b),
            None => tb,
        };
        return json!({ "resolved": resolved });
    }
    if let Some(h_rule) = input.get("hRule").and_then(|v| v.as_str()) {
        let spec = input.get("specTwips").and_then(|v| v.as_u64()).unwrap_or(0);
        let content = input.get("contentTwips").and_then(|v| v.as_u64()).unwrap_or(0);
        let height = match h_rule {
            "exact" => spec,
            "atLeast" => spec.max(content),
            _ => content,
        };
        return json!({ "heightTwips": height });
    }
    if let Some(flags) = input.get("headerFlags").and_then(|v| v.as_array()) {
        let mut count: u64 = 0;
        for f in flags {
            if f.as_bool() == Some(true) {
                count += 1;
            } else {
                break;
            }
        }
        return json!({ "repeatCount": count });
    }
    if input.get("hasDirect").is_some() {
        let g = |k: &str| input.get(k).and_then(|v| v.as_bool()).unwrap_or(false);
        let band = if g("hasDirect") {
            "direct"
        } else if g("hasFirstRow") {
            "firstRow"
        } else if g("hasLastRow") {
            "lastRow"
        } else if g("hasFirstCol") {
            "firstColumn"
        } else if g("hasLastCol") {
            "lastColumn"
        } else if g("hasBand") {
            "band"
        } else {
            "table"
        };
        return json!({ "band": band });
    }
    if let Some(tl) = input.get("tblLayout").and_then(|v| v.as_str()) {
        return json!({ "valid": matches!(tl, "fixed" | "autofit") });
    }
    if input.get("defaultMarginTwips").is_some() {
        let mar = input
            .get("cellMarginTwips")
            .and_then(|v| v.as_u64())
            .or_else(|| input.get("tblMarginTwips").and_then(|v| v.as_u64()))
            .unwrap_or_else(|| input["defaultMarginTwips"].as_u64().unwrap());
        return json!({ "marginTwips": mar });
    }
    if input.get("cantSplit").is_some() {
        let cs = input.get("cantSplit").and_then(|v| v.as_bool()).unwrap_or(false);
        return json!({ "cantSplit": cs });
    }
    panic!("tables-advanced input {:?}", input);
}

fn eval_settings_metadata(input: &Value) -> Value {
    if input.get("docDefault").is_some() {
        let resolved = ["direct", "runStyle", "paraStyle", "tblStyle", "docDefault"]
            .iter()
            .find_map(|k| input.get(*k).and_then(|v| v.as_str()));
        return json!({ "resolved": resolved });
    }
    if let Some(v) = input.get("defaultTabStop") {
        let twips = v.as_u64().filter(|&n| n > 0).unwrap_or(720);
        return json!({ "twips": twips });
    }
    if let Some(mode) = input.get("compatMode").and_then(|v| v.as_u64()) {
        return json!({ "modern": mode >= 15 });
    }
    if let Some(z) = input.get("zoom").and_then(|v| v.as_u64()) {
        return json!({ "percent": z.max(10).min(500) });
    }
    if let Some(vm) = input.get("viewMode").and_then(|v| v.as_str()) {
        let valid = matches!(vm, "none" | "print" | "outline" | "masterPages" | "normal" | "web");
        return json!({ "valid": valid });
    }
    if input.get("trackRevisions").is_some() {
        let en = input.get("trackRevisions").and_then(|v| v.as_bool()).unwrap_or(false);
        return json!({ "enabled": en });
    }
    panic!("settings-metadata input {:?}", input);
}

fn eval_spreadsheet_formats(input: &Value) -> Value {
    if let Some(id) = input.get("numFmtId").and_then(|v| v.as_u64()) {
        let cat = if id == 0 {
            "general"
        } else if (1..=4).contains(&id) {
            "number"
        } else if id == 9 || id == 10 {
            "percent"
        } else if (14..=17).contains(&id) || id == 22 {
            "datetime"
        } else if (18..=21).contains(&id) {
            "time"
        } else if id == 49 {
            "text"
        } else if id >= 164 {
            "custom"
        } else {
            "other"
        };
        return json!({ "category": cat });
    }
    if let Some(sec_count) = input.get("secCount").and_then(|v| v.as_u64()) {
        let val = input["val"].as_i64().unwrap();
        let is_text = input["isText"].as_bool().unwrap();
        let section = if sec_count <= 1 {
            0
        } else if is_text {
            if sec_count >= 4 { 3 } else { 0 }
        } else if sec_count == 2 {
            if val < 0 { 1 } else { 0 }
        } else if val > 0 {
            0
        } else if val < 0 {
            1
        } else {
            2
        };
        return json!({ "section": section });
    }
    if let Some(is_abs) = input.get("isAbs").and_then(|v| v.as_bool()) {
        let coord = input["coord"].as_i64().unwrap();
        let delta = input["delta"].as_i64().unwrap();
        let out = if is_abs { coord } else { (coord + delta).max(0) };
        return json!({ "coord": out });
    }
    if let Some(has_local) = input.get("hasLocalSheet").and_then(|v| v.as_bool()) {
        let lid = input["localSheetId"].as_u64().unwrap();
        let aid = input["activeSheetId"].as_u64().unwrap();
        return json!({ "visible": !has_local || lid == aid });
    }
    if let Some(split_val) = input.get("splitVal").and_then(|v| v.as_i64()) {
        let max_bound = input["maxBound"].as_i64().unwrap().max(0);
        return json!({ "split": split_val.max(0).min(max_bound) });
    }
    panic!("spreadsheet-formats input {:?}", input);
}

fn eval_drawing_transforms(input: &Value) -> Value {
    if let Some(rot) = input.get("rot").and_then(|v| v.as_i64()) {
        return json!({ "angle": rot.rem_euclid(21_600_000) });
    }
    if let Some(base) = input.get("base").and_then(|v| v.as_bool()) {
        let flip = input["flip"].as_bool().unwrap();
        return json!({ "flipped": base != flip });
    }
    if let Some(off) = input.get("off").and_then(|v| v.as_i64()) {
        let ext = input["ext"].as_i64().unwrap().max(0);
        let ch_off = input["chOff"].as_i64().unwrap();
        let ch_ext = input["chExt"].as_i64().unwrap().max(0);
        let coord = input["coord"].as_i64().unwrap();
        let pos = if ch_ext == 0 {
            off + coord
        } else {
            off + ((coord - ch_off) * ext).div_euclid(ch_ext)
        };
        return json!({ "pos": pos });
    }
    if let Some(ext) = input.get("ext").and_then(|v| v.as_i64()) {
        let ch_ext = input["chExt"].as_i64().unwrap().max(0);
        let child_ext = input["childExt"].as_i64().unwrap().max(0);
        let size = if ch_ext == 0 {
            child_ext
        } else {
            (child_ext * ext) / ch_ext
        };
        return json!({ "size": size });
    }
    if let Some(r) = input.get("rotToDeg").and_then(|v| v.as_i64()) {
        return json!({ "degrees": r.rem_euclid(21_600_000) / 60_000 });
    }
    if let Some(prst) = input.get("presetGeom").and_then(|v| v.as_str()) {
        let valid = matches!(
            prst,
            "rect"
                | "roundRect"
                | "ellipse"
                | "triangle"
                | "rightArrow"
                | "line"
                | "straightConnector1"
                | "bentConnector3"
        );
        return json!({ "valid": valid });
    }
    if let Some(deg) = input.get("odfDegCCW").and_then(|v| v.as_i64()) {
        let cw = ((360 - deg.rem_euclid(360)) * 60_000).rem_euclid(21_600_000);
        return json!({ "dmlCW": cw });
    }
    panic!("drawing-transforms input {:?}", input);
}

fn eval_charts(input: &Value) -> Value {
    if let Some(is_lit) = input.get("isLit").and_then(|v| v.as_bool()) {
        let cached = input.get("cachedVal").and_then(|v| v.as_str());
        let lit = input.get("litVal").and_then(|v| v.as_str());
        let val = if is_lit { lit.or(cached) } else { cached.or(lit) };
        return json!({ "value": val });
    }
    if let Some(orient) = input.get("orient").and_then(|v| v.as_str()) {
        return json!({ "reversed": orient == "maxMin" });
    }
    if let Some(orient) = input.get("flipOrient").and_then(|v| v.as_str()) {
        let out = if orient == "maxMin" { "minMax" } else { "maxMin" };
        return json!({ "orient": out });
    }
    if let Some(deg) = input.get("pieDeg").and_then(|v| v.as_i64()) {
        return json!({ "angle": deg.rem_euclid(360) });
    }
    if let Some(deg) = input.get("cw12Deg").and_then(|v| v.as_i64()) {
        return json!({ "ccw3Angle": (90 - deg).rem_euclid(360) });
    }
    if let Some(mode) = input.get("dispBlanksAs").and_then(|v| v.as_str()) {
        let odf = match mode {
            "gap" => "leave-gap",
            "span" => "ignore",
            _ => "use-zero",
        };
        return json!({ "odfEmptyCells": odf });
    }
    if let Some(mode) = input.get("odfEmptyCells").and_then(|v| v.as_str()) {
        let ooxml = match mode {
            "leave-gap" => "gap",
            "ignore" => "span",
            "use-zero" => "zero",
            _ => "gap",
        };
        return json!({ "dispBlanksAs": ooxml });
    }
    if let Some(b) = input.get("logBase").and_then(|v| v.as_u64()) {
        return json!({ "valid": (2..=1000).contains(&b) });
    }
    if let (Some(del), Some(has_tx), Some(sc)) = (
        input.get("autoTitleDeleted").and_then(|v| v.as_bool()),
        input.get("hasExplicitTx").and_then(|v| v.as_bool()),
        input.get("seriesCount").and_then(|v| v.as_u64()),
    ) {
        let out: Option<String> = if del || has_tx {
            None
        } else if sc == 1 {
            Some(
                input
                    .get("firstSeriesName")
                    .and_then(|v| v.as_str())
                    .unwrap_or("Chart Title")
                    .to_string(),
            )
        } else if sc > 1 {
            Some("Chart Title".to_string())
        } else {
            None
        };
        return json!({ "autoTitle": out });
    }
    if let (Some(s), Some(g), Some(ov)) = (
        input.get("barSeriesCount").and_then(|v| v.as_i64()),
        input.get("gapWidthPct").and_then(|v| v.as_i64()),
        input.get("overlapPct").and_then(|v| v.as_i64()),
    ) {
        let u = if s == 0 { g } else { s * 100 - (s - 1) * ov + g };
        return json!({ "totalUnits": u });
    }
    if input.get("roundedCorners").is_some() {
        let en = input.get("roundedCorners").and_then(|v| v.as_bool()).unwrap_or(false);
        return json!({ "enabled": en });
    }
    if let (Some(cache), Some(linked)) = (
        input.get("cacheFormatCode").and_then(|v| v.as_str()),
        input.get("sourceLinked").and_then(|v| v.as_bool()),
    ) {
        let axis = input.get("axisFormatCode").and_then(|v| v.as_str());
        let out = if !linked { axis.unwrap_or(cache) } else { cache };
        return json!({ "formatCode": out });
    }
    if let (Some(fh), Some(ps)) = (
        input.get("followsH").and_then(|v| v.as_bool()),
        input.get("precedesS").and_then(|v| v.as_bool()),
    ) {
        return json!({ "isMinutes": fh || ps });
    }
    if let (Some(mn), Some(mx)) = (
        input.get("lineDataMin").and_then(|v| v.as_i64()),
        input.get("lineDataMax").and_then(|v| v.as_i64()),
    ) {
        return json!({ "anchorsZero": mn > 0 && mx >= mn && 6 * (mx - mn) >= mx });
    }
    if let Some(id) = input.get("chartExLayoutId").and_then(|v| v.as_str()) {
        let valid = matches!(
            id,
            "boxWhisker" | "waterfall" | "funnel" | "treemap" | "sunburst" | "histogram" | "paretoLine" | "regionMap"
        );
        return json!({ "valid": valid });
    }
    if input.get("lineMarkerSymbol").is_some() {
        let paints = input.get("lineMarkerSymbol").and_then(|v| v.as_str()) != Some("none");
        return json!({ "paintsMarker": paints });
    }
    panic!("charts input {:?}", input);
}

fn eval_math_equations(input: &Value) -> Value {
    if let Some(tag) = input.get("ommlTag").and_then(|v| v.as_str()) {
        let out = match tag {
            "f" => Some("mfrac"),
            "sSup" => Some("msup"),
            "sSub" => Some("msub"),
            "sSubSup" => Some("msubsup"),
            "r" => Some("mi"),
            _ => None,
        };
        return json!({ "mathMlTag": out });
    }
    if let Some(tag) = input.get("mathMlTag").and_then(|v| v.as_str()) {
        let out = match tag {
            "mfrac" => Some("f"),
            "msup" => Some("sSup"),
            "msub" => Some("sSub"),
            "msubsup" => Some("sSubSup"),
            "mi" => Some("r"),
            _ => None,
        };
        return json!({ "ommlTag": out });
    }
    if let Some(raw) = input.get("rawFracType") {
        let out = raw.as_str().filter(|s| !s.is_empty()).unwrap_or("bar");
        return json!({ "fracType": out });
    }
    if let Some(expr) = input.get("expr").and_then(|v| v.as_str()) {
        let mut depth: i64 = 0;
        let mut ok = true;
        for ch in expr.chars() {
            if ch == '(' {
                depth += 1;
            } else if ch == ')' {
                depth -= 1;
                if depth < 0 {
                    ok = false;
                    break;
                }
            }
        }
        return json!({ "balanced": ok && depth == 0 });
    }
    if let Some(ll) = input.get("checkLimLoc").and_then(|v| v.as_str()) {
        return json!({ "valid": matches!(ll, "undOvr" | "subSup") });
    }
    if let Some(raw) = input.get("rawLimLoc") {
        let out = raw.as_str().filter(|s| !s.is_empty()).unwrap_or("undOvr");
        return json!({ "limLoc": out });
    }
    if let Some(raw) = input.get("rawMatrixAlign") {
        let out = raw.as_str().filter(|s| !s.is_empty()).unwrap_or("center");
        return json!({ "align": out });
    }
    panic!("math-equations input {:?}", input);
}

fn eval_security_packaging(input: &Value) -> Value {
    if let Some(has_ole) = input.get("hasOleEncrypted").and_then(|v| v.as_bool()) {
        let has_odf = input["hasOdfManifestEnc"].as_bool().unwrap();
        let container = if has_ole {
            "ooxml-ole-encrypted"
        } else if has_odf {
            "odf-manifest-encrypted"
        } else {
            "unencrypted"
        };
        return json!({ "container": container });
    }
    if let Some(is_ext) = input.get("isExternal").and_then(|v| v.as_bool()) {
        let opt = input["userOptIn"].as_bool().unwrap();
        return json!({ "allowed": !is_ext || opt });
    }
    if let Some(zp) = input.get("zipPath").and_then(|v| v.as_str()) {
        let safe = !zp.is_empty()
            && !zp.starts_with('/')
            && !zp.contains('\\')
            && zp.split('/').all(|s| !s.is_empty() && s != "." && s != "..");
        return json!({ "safe": safe });
    }
    if let Some(hex) = input.get("magicHex").and_then(|v| v.as_str()) {
        return json!({ "cfbfEncrypted": hex.eq_ignore_ascii_case("D0CF11E0A1B11AE1") });
    }
    if let (Some(mode), Some(enf)) = (
        input.get("wmlEditMode").and_then(|v| v.as_str()),
        input.get("enforcement").and_then(|v| v.as_bool()),
    ) {
        return json!({ "allowRender": true, "advisoryActive": enf && mode != "none" });
    }
    if let Some(ct) = input.get("macroContentType").and_then(|v| v.as_str()) {
        let action = match ct {
            "application/vnd.ms-office.vbaProject" => "vba-project-skip",
            "application/vnd.ms-word.document.macroEnabled.main+xml"
            | "application/vnd.ms-excel.sheet.macroEnabled.main+xml"
            | "application/vnd.ms-powerpoint.presentation.macroEnabled.main+xml" => "macro-main-render",
            _ => "standard",
        };
        return json!({ "action": action });
    }
    panic!("security-packaging input {:?}", input);
}

fn eval_theme_colors(input: &Value) -> Value {
    if let Some(slot) = input.get("slot").and_then(|v| v.as_str()) {
        let mapped = match slot {
            "bg1" => "lt1",
            "tx1" => "dk1",
            "bg2" => "lt2",
            "tx2" => "dk2",
            other => other,
        };
        return json!({ "themeSlot": mapped });
    }
    if let Some(t) = input.get("tint100k").and_then(|v| v.as_u64()) {
        let c0 = input["channel"].as_u64().unwrap().min(255);
        let tt = t.min(100_000);
        return json!({ "channel": c0 + ((255 - c0) * tt) / 100_000 });
    }
    if let Some(s) = input.get("shade100k").and_then(|v| v.as_u64()) {
        let c0 = input["channel"].as_u64().unwrap().min(255);
        let ss = s.min(100_000);
        return json!({ "channel": (c0 * ss) / 100_000 });
    }
    if let Some(pos) = input.get("gradPos").and_then(|v| v.as_i64()) {
        return json!({ "pos": pos.max(0).min(100_000) });
    }
    if let Some(idx) = input.get("fmtSchemeIdx").and_then(|v| v.as_u64()) {
        return if idx == 0 || idx == 1000 {
            json!({ "list": "none", "index": 0 })
        } else if idx < 1000 {
            json!({ "list": "fillStyleLst", "index": idx })
        } else {
            json!({ "list": "bgFillStyleLst", "index": idx - 1000 })
        };
    }
    if let Some(val) = input.get("sysClrVal").and_then(|v| v.as_str()) {
        if let Some(last) = input.get("lastClr").and_then(|v| v.as_str()) {
            return json!({ "rgb": last });
        }
        let rgb = match val {
            "windowText" => Some("000000"),
            "window" => Some("FFFFFF"),
            _ => None,
        };
        return json!({ "rgb": rgb });
    }
    panic!("theme-colors input {:?}", input);
}

fn eval_markup_compat(input: &Value) -> Value {
    if let Some(reqs) = input.get("reqs").and_then(|v| v.as_array()) {
        let sup: Vec<&str> = input["supported"]
            .as_array()
            .unwrap()
            .iter()
            .filter_map(|x| x.as_str())
            .collect();
        let matches = reqs
            .iter()
            .all(|r| r.as_str().map(|s| sup.contains(&s)).unwrap_or(false));
        return json!({ "matches": matches });
    }
    if let Some(choices) = input.get("choices").and_then(|v| v.as_array()) {
        let sup: Vec<&str> = input["supported"]
            .as_array()
            .unwrap()
            .iter()
            .filter_map(|x| x.as_str())
            .collect();
        let mut branch = input.get("fallback").and_then(|v| v.as_str()).map(|s| s.to_string());
        for ch in choices {
            let reqs = ch["reqs"].as_array().unwrap();
            if reqs.iter().all(|r| r.as_str().map(|s| sup.contains(&s)).unwrap_or(false)) {
                branch = ch["body"].as_str().map(|s| s.to_string());
                break;
            }
        }
        return json!({ "branch": branch });
    }
    if let Some(ctx) = input.get("inTextContext").and_then(|v| v.as_bool()) {
        let proc_val = input["processAttr"].as_bool().unwrap_or(ctx);
        return json!({ "process": proc_val });
    }
    if let Some(fsup) = input.get("frameSupported").and_then(|v| v.as_array()) {
        let sup: Vec<&str> = fsup.iter().filter_map(|x| x.as_str()).collect();
        let children = input["children"].as_array().unwrap();
        let idx = children
            .iter()
            .position(|c| c.as_str().map(|s| sup.contains(&s)).unwrap_or(false));
        return json!({ "index": idx });
    }
    if let (Some(understood), Some(active)) = (
        input.get("understood").and_then(|v| v.as_array()),
        input.get("activeMustUnderstand").and_then(|v| v.as_array()),
    ) {
        let u: Vec<&str> = understood.iter().filter_map(|x| x.as_str()).collect();
        let abort = active
            .iter()
            .any(|ns| ns.as_str().map(|s| !u.contains(&s)).unwrap_or(false));
        return json!({ "abort": abort });
    }
    if let (Some(ign), Some(pats), Some(p), Some(l)) = (
        input.get("ignorable").and_then(|v| v.as_array()),
        input.get("processPatterns").and_then(|v| v.as_array()),
        input.get("elemPrefix").and_then(|v| v.as_str()),
        input.get("elemLocal").and_then(|v| v.as_str()),
    ) {
        let ign_ok = ign.iter().any(|x| x.as_str() == Some(p));
        let wild = format!("{p}:*");
        let qname = format!("{p}:{l}");
        let pat_ok = pats
            .iter()
            .any(|x| x.as_str() == Some(wild.as_str()) || x.as_str() == Some(qname.as_str()));
        return json!({ "unwrap": ign_ok && pat_ok });
    }
    panic!("markup-compat input {:?}", input);
}

fn eval_spreadsheet_tables_filters(input: &Value) -> Value {
    let row_visible = |odf_vis: Option<&str>, ooxml_hidden: bool| -> bool {
        if ooxml_hidden {
            false
        } else {
            !matches!(odf_vis, Some("filter") | Some("collapse"))
        }
    };
    if let Some(hid) = input.get("ooxmlHidden").and_then(|v| v.as_bool()) {
        let vis = input.get("odfVis").and_then(|v| v.as_str());
        return json!({ "visible": row_visible(vis, hid) });
    }
    if let Some(rows) = input.get("rows").and_then(|v| v.as_array()) {
        let count = rows
            .iter()
            .filter(|r| {
                let vis = r.get("odfVis").and_then(|v| v.as_str());
                let hid = r["ooxmlHidden"].as_bool().unwrap_or(false);
                row_visible(vis, hid)
            })
            .count();
        return json!({ "visibleCount": count });
    }
    if let Some(rules) = input.get("cfRules").and_then(|v| v.as_array()) {
        let mut applied: Vec<String> = Vec::new();
        for rule in rules {
            if !rule["matched"].as_bool().unwrap_or(false) {
                continue;
            }
            if let Some(tag) = rule["styleTag"].as_str() {
                applied.push(tag.to_string());
            }
            if rule["stopIfTrue"].as_bool().unwrap_or(false) {
                break;
            }
        }
        return json!({ "applied": applied });
    }
    if let Some(total) = input.get("totalRows").and_then(|v| v.as_u64()) {
        let header = input["headerRows"].as_u64().unwrap_or(0);
        let totals = input["totalsRows"].as_u64().unwrap_or(0);
        let shown = input["totalsShown"].as_bool().unwrap_or(false);
        let active = if shown { totals } else { 0 };
        return json!({ "dataRows": total.saturating_sub(header + active) });
    }
    if let Some(fit) = input.get("fitToPage").and_then(|v| v.as_bool()) {
        let chosen = if fit {
            input["fitScalePct"].as_u64().unwrap_or(100)
        } else {
            input["rawScale"].as_u64().unwrap_or(100)
        };
        return json!({ "scale": chosen.clamp(10, 400) });
    }
    panic!("spreadsheet-tables-filters input {:?}", input);
}

fn eval_formula_semantics(input: &Value) -> Value {
    const ERRORS: [&str; 7] = ["#NULL!", "#DIV/0!", "#VALUE!", "#REF!", "#NAME?", "#NUM!", "#N/A"];
    if let Some(tok) = input.get("token").and_then(|v| v.as_str()) {
        return json!({ "canonical": ERRORS.contains(&tok) });
    }
    if input.get("leftError").is_some() {
        let err = input["leftError"]
            .as_str()
            .or_else(|| input["rightError"].as_str())
            .map(|s| s.to_string());
        return json!({ "error": err });
    }
    if let (Some(rows), Some(cols)) = (
        input.get("rows").and_then(|v| v.as_u64()),
        input.get("cols").and_then(|v| v.as_u64()),
    ) {
        return json!({ "cells": rows * cols });
    }
    if let Some(name) = input.get("sheetName").and_then(|v| v.as_str()) {
        let mut chars = name.chars();
        let simple = match chars.next() {
            Some(c) if c.is_alphabetic() || c == '_' => chars.all(|c| c.is_alphanumeric() || c == '_'),
            _ => false,
        };
        return json!({ "quoted": !simple });
    }
    if let (Some(date1904), Some(serial)) = (
        input.get("date1904").and_then(|v| v.as_bool()),
        input.get("serial").and_then(|v| v.as_u64()),
    ) {
        let off = if date1904 { serial + 1462 } else { serial };
        return json!({ "offsetDays": off });
    }
    if let Some(name) = input.get("xlfnName").and_then(|v| v.as_str()) {
        let stripped = ["_xlfn._xlws.", "_xlfn.", "_xlpm."]
            .iter()
            .find_map(|p| name.strip_prefix(p))
            .unwrap_or(name);
        return json!({ "stripped": stripped });
    }
    if let (Some(idx), Some(count)) = (
        input.get("cmOneBased").and_then(|v| v.as_u64()),
        input.get("metadataCount").and_then(|v| v.as_u64()),
    ) {
        return json!({ "valid": idx >= 1 && idx <= count });
    }
    if let (Some(direct), Some(kind)) = (
        input.get("isDirectScalar").and_then(|v| v.as_bool()),
        input.get("argKind").and_then(|v| v.as_str()),
    ) {
        let coerced = match kind {
            "number" => true,
            "bool" | "numericText" => direct,
            _ => false,
        };
        return json!({ "coerced": coerced });
    }
    if let (Some(n), Some(d)) = (
        input.get("modN").and_then(|v| v.as_i64()),
        input.get("modD").and_then(|v| v.as_i64()),
    ) {
        // Floor modulo: adjust the truncated remainder so it takes the divisor's sign,
        // matching Lean's `n - d * Int.fdiv n d`. (`rem_euclid` is not sign-of-divisor.)
        let result = if d == 0 {
            None
        } else {
            let mut r = n.wrapping_rem(d);
            if r != 0 && ((r < 0) != (d < 0)) {
                r += d;
            }
            Some(r)
        };
        return json!({ "result": result });
    }
    if let Some(p00) = input.get("power00OpenFormula").and_then(|v| v.as_bool()) {
        let result = if p00 { "1" } else { "#NUM!" };
        return json!({ "result": result });
    }
    if let Some(spec) = input.get("structRefSpec").and_then(|v| v.as_str()) {
        let valid = matches!(spec, "#All" | "#Data" | "#Headers" | "#Totals" | "#This Row");
        return json!({ "valid": valid });
    }
    if let (Some(s), Some(e), Some(total)) = (
        input.get("startSheet").and_then(|v| v.as_u64()),
        input.get("endSheet").and_then(|v| v.as_u64()),
        input.get("totalSheets").and_then(|v| v.as_u64()),
    ) {
        let count = if s <= e && e < total { e - s + 1 } else { 0 };
        return json!({ "sheetCount": count });
    }
    if let Some(pos) = input.get("x14AxisPos").and_then(|v| v.as_str()) {
        let valid = matches!(pos, "automatic" | "middle" | "none");
        return json!({ "valid": valid });
    }
    panic!("formula-semantics input {:?}", input);
}

fn eval_presentation_transitions(input: &Value) -> Value {
    if let Some(spd) = input.get("speed").and_then(|v| v.as_str()) {
        let ms = match spd {
            "fast" => 500,
            "slow" => 1000,
            _ => 750,
        };
        return json!({ "ms": ms });
    }
    if let (Some(cx), Some(cy)) = (
        input.get("cx").and_then(|v| v.as_u64()),
        input.get("cy").and_then(|v| v.as_u64()),
    ) {
        let aspect = if cx == 0 || cy == 0 {
            "custom"
        } else if cx * 9 == cy * 16 {
            "16:9"
        } else if cx * 3 == cy * 4 {
            "4:3"
        } else {
            "custom"
        };
        return json!({ "aspect": aspect });
    }
    if let (Some(clicks), Some(steps)) = (
        input.get("clicks").and_then(|v| v.as_u64()),
        input.get("steps").and_then(|v| v.as_array()),
    ) {
        let mut rem = clicks;
        let mut revealed = 0u64;
        for step in steps {
            if step.as_str() == Some("onClick") {
                if rem == 0 {
                    break;
                }
                rem -= 1;
            }
            revealed += 1;
        }
        return json!({ "revealed": revealed });
    }
    if let (Some(cnt), Some(cur), Some(act)) = (
        input.get("slideCount").and_then(|v| v.as_u64()),
        input.get("currentIdx").and_then(|v| v.as_u64()),
        input.get("action").and_then(|v| v.as_str()),
    ) {
        let target = if cnt == 0 {
            None
        } else {
            match act {
                "first" => Some(0),
                "last" => Some(cnt - 1),
                "next" if cur + 1 < cnt => Some(cur + 1),
                "prev" if cur > 0 && cur - 1 < cnt => Some(cur - 1),
                _ => None,
            }
        };
        return json!({ "targetIdx": target });
    }
    panic!("presentation-transitions input {:?}", input);
}

fn eval_spreadsheet_validation(input: &Value) -> Value {
    if let Some(sp) = input.get("sheetProtected").and_then(|v| v.as_bool()) {
        if let Some(odf) = input.get("odfProtect").and_then(|v| v.as_str()) {
            let locked = sp && matches!(odf, "protected" | "formula-hidden" | "hidden-and-protected");
            return json!({ "locked": locked });
        }
        let cell_locked = input.get("cellLockedAttr").and_then(|v| v.as_bool()).unwrap_or(true);
        return json!({ "locked": sp && cell_locked });
    }
    if let (Some(op), Some(val), Some(lo), Some(hi)) = (
        input.get("op").and_then(|v| v.as_str()),
        input.get("val").and_then(|v| v.as_i64()),
        input.get("lo").and_then(|v| v.as_i64()),
        input.get("hi").and_then(|v| v.as_i64()),
    ) {
        let valid = match op {
            "between" => lo <= val && val <= hi,
            "notBetween" => !(lo <= val && val <= hi),
            "equal" => val == lo,
            "notEqual" => val != lo,
            "lessThan" => val < lo,
            "lessThanOrEqual" => val <= lo,
            "greaterThan" => val > lo,
            "greaterThanOrEqual" => val >= lo,
            _ => false,
        };
        return json!({ "valid": valid });
    }
    if let (Some(authors), Some(aid)) = (
        input.get("authors").and_then(|v| v.as_array()),
        input.get("authorId").and_then(|v| v.as_u64()),
    ) {
        let author = authors.get(aid as usize).and_then(|v| v.as_str()).map(|s| s.to_string());
        return json!({ "author": author });
    }
    if let Some(raw) = input.get("listRaw").and_then(|v| v.as_str()) {
        let s = raw.strip_prefix('"').unwrap_or(raw);
        let s = s.strip_suffix('"').unwrap_or(s);
        let items: Vec<String> = s.split(',').map(|x| x.trim().to_string()).collect();
        return json!({ "items": items });
    }
    panic!("spreadsheet-validation input {:?}", input);
}

fn eval_presentation_text_layout(input: &Value) -> Value {
    let obj = input.as_object().expect("presentation-text-layout expects object");
    if obj.contains_key("showAttr") {
        let shown = obj.get("showAttr").and_then(|v| v.as_bool()).unwrap_or(true);
        return json!({ "hidden": !shown });
    }
    if obj.contains_key("hfFlag") {
        let enabled = obj.get("hfFlag").and_then(|v| v.as_bool()).unwrap_or(true);
        return json!({ "enabled": enabled });
    }
    if let Some(raw) = obj.get("rawFontScale").and_then(|v| v.as_u64()) {
        return json!({ "fontScale": raw.min(100_000).max(1_000) });
    }
    if let (Some(base), Some(scale)) = (
        obj.get("baseHundredthPt").and_then(|v| v.as_u64()),
        obj.get("fontScale").and_then(|v| v.as_u64()),
    ) {
        let clamped = scale.min(100_000).max(1_000);
        return json!({ "scaledPt100": (base * clamped) / 100_000 });
    }
    if let Some(lvl) = obj.get("outlineLevel").and_then(|v| v.as_u64()) {
        return json!({ "level": lvl.min(8) });
    }
    if let Some(depth) = obj.get("odfListDepth").and_then(|v| v.as_u64()) {
        return json!({ "level": depth.saturating_sub(1).min(8) });
    }
    if let Some(bu_none) = obj.get("buNone").and_then(|v| v.as_bool()) {
        let kind = if bu_none {
            "none"
        } else if obj.get("buChar").and_then(|v| v.as_str()).is_some() {
            "char"
        } else if obj.get("buAutoNum").and_then(|v| v.as_str()).is_some() {
            "autoNum"
        } else {
            obj.get("inherited").and_then(|v| v.as_str()).unwrap_or("none")
        };
        return json!({ "kind": kind });
    }
    panic!("presentation-text-layout input {:?}", input);
}

fn eval_spreadsheet_pivottables(input: &Value) -> Value {
    let obj = input.as_object().expect("spreadsheet-pivottables expects object");
    if obj.contains_key("subtotalAttr") {
        let subtotal = obj.get("subtotalAttr").and_then(|v| v.as_str()).unwrap_or("sum");
        return json!({ "subtotal": subtotal });
    }
    if let Some(sub) = obj.get("ooxmlSubtotal").and_then(|v| v.as_str()) {
        let mapped = match sub {
            "average" => Some("average"),
            "count" => Some("count"),
            "countNums" => Some("countnums"),
            "max" => Some("max"),
            "min" => Some("min"),
            "product" => Some("product"),
            "stdDev" => Some("stdev"),
            "stdDevp" => Some("stdevp"),
            "sum" => Some("sum"),
            "var" => Some("var"),
            "varp" => Some("varp"),
            _ => None,
        };
        return json!({ "odfFunction": mapped });
    }
    if let Some(ax) = obj.get("ooxmlAxis").and_then(|v| v.as_str()) {
        let mapped = match ax {
            "axisRow" => Some("row"),
            "axisCol" => Some("column"),
            "axisPage" => Some("page"),
            "axisValues" => Some("data"),
            _ => None,
        };
        return json!({ "odfOrientation": mapped });
    }
    if let Some(ori) = obj.get("odfOrientation").and_then(|v| v.as_str()) {
        let mapped = match ori {
            "row" => Some("axisRow"),
            "column" => Some("axisCol"),
            "page" => Some("axisPage"),
            "data" => Some("axisValues"),
            _ => None,
        };
        return json!({ "ooxmlAxis": mapped });
    }
    if obj.contains_key("rowGrandTotals") && obj.contains_key("colGrandTotals") {
        let row_gt = obj.get("rowGrandTotals").and_then(|v| v.as_bool()).unwrap_or(true);
        let col_gt = obj.get("colGrandTotals").and_then(|v| v.as_bool()).unwrap_or(true);
        let display = match (row_gt, col_gt) {
            (true, true) => "both",
            (true, false) => "row",
            (false, true) => "column",
            (false, false) => "none",
        };
        return json!({ "display": display });
    }
    if let (Some(fields), Some(idx)) = (
        obj.get("cacheFields").and_then(|v| v.as_array()),
        obj.get("fldIdx").and_then(|v| v.as_i64()),
    ) {
        let field = if idx == -2 {
            Some("Values".to_string())
        } else if idx < 0 {
            None
        } else {
            fields.get(idx as usize).and_then(|v| v.as_str()).map(|s| s.to_string())
        };
        return json!({ "field": field });
    }
    panic!("spreadsheet-pivottables input {:?}", input);
}

fn eval_form_controls(input: &Value) -> Value {
    let obj = input.as_object().expect("form-controls expects object");
    if obj.contains_key("checkedAttr") && obj.contains_key("defaultAttr") {
        let checked = obj
            .get("checkedAttr")
            .and_then(|v| v.as_bool())
            .or_else(|| obj.get("defaultAttr").and_then(|v| v.as_bool()))
            .unwrap_or(false);
        return json!({ "checked": checked });
    }
    if let Some(tristate) = obj.get("tristate").and_then(|v| v.as_bool()) {
        let raw = obj
            .get("currentState")
            .and_then(|v| v.as_str())
            .or_else(|| obj.get("defaultState").and_then(|v| v.as_str()))
            .unwrap_or("unchecked");
        let state = if raw == "checked" {
            "checked"
        } else if raw == "unknown" && tristate {
            "unknown"
        } else {
            "unchecked"
        };
        return json!({ "state": state });
    }
    if let Some(entries) = obj.get("entries").and_then(|v| v.as_array()) {
        let idx = obj
            .get("resultIdx")
            .and_then(|v| v.as_u64())
            .or_else(|| obj.get("defaultIdx").and_then(|v| v.as_u64()))
            .unwrap_or(0) as usize;
        let selected = entries.get(idx).and_then(|v| v.as_str()).map(|s| s.to_string());
        return json!({ "selected": selected });
    }
    if obj.contains_key("lockMode") {
        let mode = obj.get("lockMode").and_then(|v| v.as_str());
        let editable = mode != Some("contentLocked") && mode != Some("sdtContentLocked");
        let deletable = mode != Some("sdtLocked") && mode != Some("sdtContentLocked");
        return json!({ "editable": editable, "deletable": deletable });
    }
    if let Some(txt) = obj.get("textValue").and_then(|v| v.as_str()) {
        let out = match obj.get("maxLength").and_then(|v| v.as_u64()) {
            None | Some(0) => txt.to_string(),
            Some(n) => txt.chars().take(n as usize).collect(),
        };
        return json!({ "text": out });
    }
    if obj.contains_key("currentValue") && obj.contains_key("defaultValue") {
        let val = obj
            .get("currentValue")
            .and_then(|v| v.as_str())
            .or_else(|| obj.get("defaultValue").and_then(|v| v.as_str()))
            .unwrap_or("");
        return json!({ "value": val });
    }
    panic!("form-controls input {:?}", input);
}

fn eval_spreadsheet_views_outlines(input: &Value) -> Value {
    let obj = input.as_object().expect("spreadsheet-views-outlines expects object");
    if obj.contains_key("zoomScale") {
        let zoom = match obj.get("zoomScale").and_then(|v| v.as_u64()) {
            None => 100,
            Some(z) => z.clamp(10, 400),
        };
        return json!({ "zoom": zoom });
    }
    if let Some(lvl) = obj.get("outlineLevel").and_then(|v| v.as_u64()) {
        return json!({ "valid": lvl <= 7 });
    }
    if let Some(depth) = obj.get("odfGroupDepth").and_then(|v| v.as_u64()) {
        return json!({ "outlineLevel": depth.min(7) });
    }
    if obj.contains_key("showGridLines") && obj.contains_key("rightToLeft") {
        let show = obj.get("showGridLines").and_then(|v| v.as_bool()).unwrap_or(true);
        let rtl = obj.get("rightToLeft").and_then(|v| v.as_bool()).unwrap_or(false);
        return json!({ "showGridLines": show, "rightToLeft": rtl });
    }
    if obj.contains_key("customHeight") {
        let fallback = obj.get("defaultRowHeight").and_then(|v| v.as_u64()).unwrap_or(15);
        let custom = obj.get("customHeight").and_then(|v| v.as_bool()).unwrap_or(false);
        let height_pt = if custom {
            obj.get("ht").and_then(|v| v.as_u64()).unwrap_or(fallback)
        } else {
            fallback
        };
        return json!({ "heightPt": height_pt });
    }
    panic!("spreadsheet-views-outlines input {:?}", input);
}

fn eval_presentation_comments_shows(input: &Value) -> Value {
    let obj = input.as_object().expect("presentation-comments-shows expects object");
    if let (Some(authors), Some(target_id)) = (
        obj.get("authors").and_then(|v| v.as_array()),
        obj.get("authorId").and_then(|v| v.as_u64()),
    ) {
        let found = authors.iter().find_map(|entry| {
            let m = entry.as_object()?;
            let id = m.get("id")?.as_u64()?;
            if id == target_id {
                m.get("name")?.as_str().map(|s| s.to_string())
            } else {
                None
            }
        });
        return json!({ "author": found });
    }
    if let (Some(deck), Some(refs)) = (
        obj.get("deck").and_then(|v| v.as_array()),
        obj.get("showRefs").and_then(|v| v.as_array()),
    ) {
        let deck_set: Vec<&str> = deck.iter().filter_map(|v| v.as_str()).collect();
        let filtered: Vec<&str> = refs
            .iter()
            .filter_map(|v| v.as_str())
            .filter(|s| deck_set.contains(s))
            .collect();
        return json!({ "slides": filtered });
    }
    if obj.contains_key("present") && obj.contains_key("browse") && obj.contains_key("kiosk") {
        let browse = obj.get("browse").and_then(|v| v.as_bool()).unwrap_or(false);
        let kiosk = obj.get("kiosk").and_then(|v| v.as_bool()).unwrap_or(false);
        let mode = if kiosk {
            "kiosk"
        } else if browse {
            "browse"
        } else {
            "present"
        };
        return json!({ "mode": mode });
    }
    if obj.contains_key("loopAttr") && obj.contains_key("mode") {
        let mode = obj.get("mode").and_then(|v| v.as_str()).unwrap_or("present");
        let loop_attr = obj.get("loopAttr").and_then(|v| v.as_bool()).unwrap_or(false);
        return json!({ "loop": mode == "kiosk" || loop_attr });
    }
    if let Some(total) = obj.get("totalSlides").and_then(|v| v.as_u64()) {
        if total == 0 {
            return json!({ "slides": [] });
        }
        let s = obj.get("start").and_then(|v| v.as_u64()).unwrap_or(1).max(1);
        let e = obj.get("end").and_then(|v| v.as_u64()).unwrap_or(total).min(total);
        let slides: Vec<u64> = if s > e { Vec::new() } else { (s..=e).collect() };
        return json!({ "slides": slides });
    }
    panic!("presentation-comments-shows input {:?}", input);
}

fn parse_sml_header_sections(raw: &str) -> (String, String, String) {
    let chars: Vec<char> = raw.chars().collect();
    let mut left = String::new();
    let mut center = String::new();
    let mut right = String::new();
    let mut sec: u8 = 1;
    let mut i = 0;
    while i < chars.len() {
        if chars[i] == '&' && i + 1 < chars.len() {
            match chars[i + 1] {
                'L' => {
                    sec = 0;
                    i += 2;
                    continue;
                }
                'C' => {
                    sec = 1;
                    i += 2;
                    continue;
                }
                'R' => {
                    sec = 2;
                    i += 2;
                    continue;
                }
                '&' => {
                    match sec {
                        0 => left.push('&'),
                        2 => right.push('&'),
                        _ => center.push('&'),
                    }
                    i += 2;
                    continue;
                }
                _ => {}
            }
        }
        match sec {
            0 => left.push(chars[i]),
            2 => right.push(chars[i]),
            _ => center.push(chars[i]),
        }
        i += 1;
    }
    (left, center, right)
}

fn eval_spreadsheet_page_setup(input: &Value) -> Value {
    let obj = input.as_object().expect("spreadsheet-page-setup expects object");
    if let Some(n) = obj.get("ooxmlBreakAfter").and_then(|v| v.as_u64()) {
        return json!({ "odfBreakBefore": n + 1 });
    }
    if let Some(n) = obj.get("odfBreakBefore").and_then(|v| v.as_u64()) {
        let out = if n >= 2 { Some(n - 1) } else { None };
        return json!({ "ooxmlBreakAfter": out });
    }
    if let Some(ord) = obj.get("ooxmlPageOrder").and_then(|v| v.as_str()) {
        let mapped = match ord {
            "downThenOver" => Some("ttb"),
            "overThenDown" => Some("ltr"),
            _ => None,
        };
        return json!({ "odfPageOrder": mapped });
    }
    if let Some(ord) = obj.get("odfPageOrder").and_then(|v| v.as_str()) {
        let mapped = match ord {
            "ttb" => Some("downThenOver"),
            "ltr" => Some("overThenDown"),
            _ => None,
        };
        return json!({ "ooxmlPageOrder": mapped });
    }
    if let Some(code) = obj.get("paperSize").and_then(|v| v.as_u64()) {
        let name = match code {
            1 => Some("letter"),
            5 => Some("legal"),
            8 => Some("a3"),
            9 => Some("a4"),
            11 => Some("a5"),
            _ => None,
        };
        return json!({ "name": name });
    }
    if let Some(use_first) = obj.get("useFirstPageNumber").and_then(|v| v.as_bool()) {
        let fp = if use_first {
            Some(obj.get("firstPageNumber").and_then(|v| v.as_u64()).unwrap_or(1))
        } else {
            None
        };
        return json!({ "firstPage": fp });
    }
    if let Some(raw) = obj.get("headerRaw").and_then(|v| v.as_str()) {
        let (l, c, r) = parse_sml_header_sections(raw);
        return json!({ "left": l, "center": c, "right": r });
    }
    panic!("spreadsheet-page-setup input {:?}", input);
}

fn eval_connectors_lines(input: &Value) -> Value {
    let obj = input.as_object().expect("connectors-lines expects object");
    if obj.contains_key("lineWidthEmu") {
        let w = obj.get("lineWidthEmu").and_then(|v| v.as_u64()).unwrap_or(9525).min(20_116_800);
        return json!({ "widthEmu": w });
    }
    if let Some(cap) = obj.get("ooxmlCap").and_then(|v| v.as_str()) {
        let mapped = match cap {
            "flat" => Some("butt"),
            "rnd" => Some("round"),
            "sq" => Some("square"),
            _ => None,
        };
        return json!({ "svgCap": mapped });
    }
    if let Some(cap) = obj.get("svgCap").and_then(|v| v.as_str()) {
        let mapped = match cap {
            "butt" => Some("flat"),
            "round" => Some("rnd"),
            "square" => Some("sq"),
            _ => None,
        };
        return json!({ "ooxmlCap": mapped });
    }
    if let Some(conn) = obj.get("ooxmlConnector").and_then(|v| v.as_str()) {
        let mapped = match conn {
            "straightConnector1" => Some("line"),
            "bentConnector3" => Some("standard"),
            "curvedConnector3" => Some("curve"),
            "line" => Some("lines"),
            _ => None,
        };
        return json!({ "odfType": mapped });
    }
    if let Some(odf) = obj.get("odfType").and_then(|v| v.as_str()) {
        let mapped = match odf {
            "line" => Some("straightConnector1"),
            "standard" => Some("bentConnector3"),
            "curve" => Some("curvedConnector3"),
            "lines" => Some("line"),
            _ => None,
        };
        return json!({ "ooxmlConnector": mapped });
    }
    if obj.contains_key("arrowType") {
        let at = obj.get("arrowType").and_then(|v| v.as_str());
        let has_marker = matches!(
            at,
            Some("triangle") | Some("stealth") | Some("diamond") | Some("oval") | Some("arrow")
        );
        return json!({ "hasMarker": has_marker });
    }
    if let Some(shape_ids) = obj.get("shapeIds").and_then(|v| v.as_array()) {
        let ids: Vec<u64> = shape_ids.iter().filter_map(|v| v.as_u64()).collect();
        let check = |key: &str| match obj.get(key).and_then(|v| v.as_u64()) {
            None => true,
            Some(id) => ids.contains(&id),
        };
        return json!({ "valid": check("startId") && check("endId") });
    }
    panic!("connectors-lines input {:?}", input);
}

fn eval_pdf_syntax_xref(input: &Value) -> Value {
    if let (Some(revs), Some(obj_num)) = (
        input.get("revisions").and_then(|v| v.as_array()),
        input.get("objNum").and_then(|v| v.as_u64()),
    ) {
        let mut found: Option<u64> = None;
        for rev in revs {
            if let Some(entries) = rev.as_array() {
                for entry in entries {
                    if let Some(pair) = entry.as_array() {
                        if pair.len() >= 2 && pair[0].as_u64() == Some(obj_num) {
                            found = pair[1].as_u64();
                        }
                    }
                }
            }
        }
        return json!({ "offset": found });
    }
    if let (Some(maj), Some(min)) = (
        input.get("major").and_then(|v| v.as_u64()),
        input.get("minor").and_then(|v| v.as_u64()),
    ) {
        return json!({ "valid": (maj == 1 && min <= 7) || (maj == 2 && min == 0) });
    }
    if let Some(st) = input.get("status").and_then(|v| v.as_str()) {
        return json!({ "free": st == "f" });
    }
    panic!("pdf-syntax-xref input {:?}", input);
}

fn eval_pdf_pages_boxes(input: &Value) -> Value {
    if let Some(mx0) = input.get("mX0").and_then(|v| v.as_i64()) {
        let my0 = input["mY0"].as_i64().unwrap();
        let mx1 = input["mX1"].as_i64().unwrap();
        let my1 = input["mY1"].as_i64().unwrap();
        let cx0 = input["cX0"].as_i64().unwrap();
        let cy0 = input["cY0"].as_i64().unwrap();
        let cx1 = input["cX1"].as_i64().unwrap();
        let cy1 = input["cY1"].as_i64().unwrap();
        return json!({
            "x0": mx0.max(cx0),
            "y0": my0.max(cy0),
            "x1": mx1.min(cx1),
            "y1": my1.min(cy1),
        });
    }
    if let Some(deg) = input.get("deg").and_then(|v| v.as_i64()) {
        let norm = (deg.rem_euclid(360) / 90) * 90;
        return json!({ "rotate": norm });
    }
    if let (Some(raw), Some(uu)) = (
        input.get("rawPts").and_then(|v| v.as_u64()),
        input.get("userUnitScaled100").and_then(|v| v.as_u64()),
    ) {
        return json!({ "pts": (raw * uu) / 100 });
    }
    if input.get("pageVal").is_some() || input.get("parentVal").is_some() {
        let res = input
            .get("pageVal")
            .and_then(|v| v.as_str())
            .or_else(|| input.get("parentVal").and_then(|v| v.as_str()));
        return json!({ "resolved": res });
    }
    panic!("pdf-pages-boxes input {:?}", input);
}

fn eval_pdf_graphics_ctm(input: &Value) -> Value {
    if let (Some(a), Some(x)) = (
        input.get("a").and_then(|v| v.as_i64()),
        input.get("x").and_then(|v| v.as_i64()),
    ) {
        let b = input["b"].as_i64().unwrap();
        let c = input["c"].as_i64().unwrap();
        let d = input["d"].as_i64().unwrap();
        let e = input["e"].as_i64().unwrap();
        let f = input["f"].as_i64().unwrap();
        let y = input["y"].as_i64().unwrap();
        return json!({ "x": a * x + c * y + e, "y": b * x + d * y + f });
    }
    if let (Some(a), Some(b), Some(c)) = (
        input.get("a").and_then(|v| v.as_i64()),
        input.get("b").and_then(|v| v.as_i64()),
        input.get("c").and_then(|v| v.as_i64()),
    ) {
        let p = a + b - c;
        let pa = (p - a).abs();
        let pb = (p - b).abs();
        let pc = (p - c).abs();
        let pred = if pa <= pb && pa <= pc {
            a
        } else if pb <= pc {
            b
        } else {
            c
        };
        return json!({ "pred": pred });
    }
    if let Some(bm) = input.get("blendMode").and_then(|v| v.as_str()) {
        let valid = matches!(
            bm,
            "Normal" | "Multiply" | "Screen" | "Overlay" | "Darken" | "Lighten"
                | "ColorDodge" | "ColorBurn" | "HardLight" | "SoftLight"
                | "Difference" | "Exclusion" | "Hue" | "Saturation" | "Color" | "Luminosity"
        );
        return json!({ "valid": valid });
    }
    panic!("pdf-graphics-ctm input {:?}", input);
}

fn eval_pdf_fonts_security(input: &Value) -> Value {
    if input.get("toUnicode").is_some() || input.get("encoding").is_some() {
        let t = input
            .get("toUnicode")
            .and_then(|v| v.as_str())
            .or_else(|| input.get("encoding").and_then(|v| v.as_str()));
        return json!({ "text": t });
    }
    if let (Some(mask), Some(bit)) = (
        input.get("pMask").and_then(|v| v.as_u64()),
        input.get("bitPos").and_then(|v| v.as_u64()),
    ) {
        let allowed = bit >= 1 && ((mask >> (bit - 1)) & 1) == 1;
        return json!({ "allowed": allowed });
    }
    if let (Some(v), Some(r)) = (
        input.get("v").and_then(|v| v.as_u64()),
        input.get("r").and_then(|v| v.as_u64()),
    ) {
        let cipher = if v == 1 || v == 2 {
            "RC4"
        } else if v == 4 {
            "AES-128-or-RC4"
        } else if v == 5 && (r == 5 || r == 6) {
            "AES-256"
        } else {
            "unsupported"
        };
        return json!({ "cipher": cipher });
    }
    if let Some(st) = input.get("fontSubtype").and_then(|v| v.as_str()) {
        let valid = matches!(
            st,
            "Type0" | "Type1" | "MMType1" | "Type3" | "TrueType" | "CIDFontType0" | "CIDFontType2"
        );
        return json!({ "valid": valid });
    }
    if let (Some(sym), Some(enc), Some(tu)) = (
        input.get("isSymbolic").and_then(|v| v.as_bool()),
        input.get("hasEncoding").and_then(|v| v.as_bool()),
        input.get("hasNonEmptyToUnicode").and_then(|v| v.as_bool()),
    ) {
        let src = if sym && !enc {
            "embeddedCmap"
        } else if tu {
            "toUnicode"
        } else if enc {
            "encoding"
        } else {
            "embeddedCmap"
        };
        return json!({ "glyphSource": src });
    }
    if let (Some(ms), Some(wc), Some(fs)) = (
        input.get("macStyle").and_then(|v| v.as_u64()),
        input.get("os2WeightClass").and_then(|v| v.as_u64()),
        input.get("os2FsSelection").and_then(|v| v.as_u64()),
    ) {
        return json!({
            "isBold": (ms & 1) != 0 || wc >= 600 || (fs & 32) != 0,
            "isItalic": (ms & 2) != 0 || (fs & 1) != 0,
        });
    }
    if let Some(g) = input.get("aglGlyphName").and_then(|v| v.as_str()) {
        let base = g.split('.').next().unwrap_or(g);
        return json!({ "baseGlyph": base });
    }
    if input.get("toUnicodeCandidate").is_some() {
        let s = input.get("toUnicodeCandidate").and_then(|v| v.as_str());
        let fb = matches!(s, None | Some("") | Some("\u{FFFD}"));
        return json!({ "fallbackToAgl": fb });
    }
    if let Some(len_iv) = input.get("type1LenIV").and_then(|v| v.as_i64()) {
        return json!({ "encrypted": len_iv >= 0 });
    }
    if let (Some(a), Some(b), Some(c), Some(d)) = (
        input.get("fmA").and_then(|v| v.as_i64()),
        input.get("fmB").and_then(|v| v.as_i64()),
        input.get("fmC").and_then(|v| v.as_i64()),
        input.get("fmD").and_then(|v| v.as_i64()),
    ) {
        return json!({ "pureScale": b == 0 && c == 0 && a != 0 && d != 0 });
    }
    if let (Some(sx), Some(sy)) = (
        input.get("trmSxMilli").and_then(|v| v.as_i64()),
        input.get("trmSyMilli").and_then(|v| v.as_i64()),
    ) {
        let aniso = sy > 0 && (sx * 1000 - sy * 1000).abs() > sy * 5;
        return json!({ "anisotropic": aniso });
    }
    panic!("pdf-fonts-security input {:?}", input);
}

fn eval_pdf_patterns_ocg_sig(input: &Value) -> Value {
    if let (Some(pol), Some(states)) = (
        input.get("policy").and_then(|v| v.as_str()),
        input.get("states").and_then(|v| v.as_array()),
    ) {
        let bs: Vec<bool> = states.iter().filter_map(|v| v.as_bool()).collect();
        let vis = match pol {
            "AllOn" => bs.iter().all(|&b| b),
            "AnyOn" => bs.iter().any(|&b| b),
            "AnyOff" => bs.iter().any(|&b| !b),
            "AllOff" => bs.iter().all(|&b| !b),
            _ => bs.iter().any(|&b| b),
        };
        return json!({ "visible": vis });
    }
    if let Some(t) = input.get("shadingType").and_then(|v| v.as_u64()) {
        return json!({ "valid": (1..=7).contains(&t) });
    }
    if let Some(t) = input.get("functionType").and_then(|v| v.as_u64()) {
        return json!({ "valid": matches!(t, 0 | 2 | 3 | 4) });
    }
    if let Some(off1) = input.get("off1").and_then(|v| v.as_u64()) {
        let len1 = input["len1"].as_u64().unwrap();
        let off2 = input["off2"].as_u64().unwrap();
        let len2 = input["len2"].as_u64().unwrap();
        let fl = input["fileLen"].as_u64().unwrap();
        return json!({ "valid": off1 == 0 && off1 + len1 < off2 && off2 + len2 <= fl });
    }
    if let (Some(p), Some(act)) = (
        input.get("docMdpP").and_then(|v| v.as_u64()),
        input.get("action").and_then(|v| v.as_str()),
    ) {
        let ok = match p {
            1 => false,
            2 => act == "fillForm" || act == "sign",
            3 => act == "fillForm" || act == "sign" || act == "annotate",
            _ => false,
        };
        return json!({ "allowed": ok });
    }
    if let (Some(b0), Some(b1), Some(b2)) = (
        input.get("b0").and_then(|v| v.as_u64()),
        input.get("b1").and_then(|v| v.as_u64()),
        input.get("b2").and_then(|v| v.as_u64()),
    ) {
        let enc = if b0 == 0xFE && b1 == 0xFF {
            "UTF-16BE"
        } else if b0 == 0xEF && b1 == 0xBB && b2 == 0xBF {
            "UTF-8"
        } else {
            "PDFDocEncoding"
        };
        return json!({ "encoding": enc });
    }
    panic!("pdf-patterns-ocg-sig input {:?}", input);
}

fn eval_pdf_paths_extgstate(input: &Value) -> Value {
    if let Some(lc) = input.get("lc").and_then(|v| v.as_u64()) {
        return json!({ "valid": lc <= 2 });
    }
    if let Some(lj) = input.get("lj").and_then(|v| v.as_u64()) {
        return json!({ "valid": lj <= 2 });
    }
    if let (Some(eo), Some(crossings)) = (
        input.get("evenOdd").and_then(|v| v.as_bool()),
        input.get("crossings").and_then(|v| v.as_i64()),
    ) {
        let inside = if eo {
            crossings.unsigned_abs() % 2 == 1
        } else {
            crossings != 0
        };
        return json!({ "inside": inside });
    }
    if let Some(hd) = input.get("hexDigits").and_then(|v| v.as_u64()) {
        return json!({ "bytes": (hd + 1) / 2 });
    }
    if let (Some(dec), Some(act)) = (
        input.get("declaredLen").and_then(|v| v.as_u64()),
        input.get("actualLen").and_then(|v| v.as_u64()),
    ) {
        return json!({ "valid": dec > 0 && dec == act });
    }
    if let (Some(ratio), Some(limit)) = (
        input.get("miterRatioScaled1000").and_then(|v| v.as_u64()),
        input.get("miterLimitScaled1000").and_then(|v| v.as_u64()),
    ) {
        return json!({ "bevel": ratio > limit });
    }
    if let (Some(clip), Some(sp), Some(st)) = (
        input.get("hasActiveClip").and_then(|v| v.as_bool()),
        input.get("subpathCount").and_then(|v| v.as_u64()),
        input.get("isStroked").and_then(|v| v.as_bool()),
    ) {
        return json!({ "clipped": clip && (sp > 0 || st) });
    }
    if let (Some(e), Some(l)) = (
        input.get("earlierOpIdx").and_then(|v| v.as_u64()),
        input.get("laterOpIdx").and_then(|v| v.as_u64()),
    ) {
        return json!({ "onTop": l > e });
    }
    if let (Some(bm), Some(cl)) = (
        input.get("hasActiveBlendMode").and_then(|v| v.as_bool()),
        input.get("imageHasActiveClip").and_then(|v| v.as_bool()),
    ) {
        return json!({ "inheritsBlendMode": bm, "inheritsClip": cl });
    }
    panic!("pdf-paths-extgstate input {:?}", input);
}

fn eval_pdf_interactive_structure(input: &Value) -> Value {
    let flag_set = |flags: u64, bit1: u64| bit1 >= 1 && ((flags >> (bit1 - 1)) & 1) == 1;
    if let Some(flags) = input.get("flags").and_then(|v| v.as_u64()) {
        if flag_set(flags, 6) {
            return json!({ "suppressed": flag_set(flags, 2) || flag_set(flags, 6) });
        }
        return json!({ "printable": flag_set(flags, 3) && !flag_set(flags, 2) });
    }
    if let Some(ff) = input.get("ff").and_then(|v| v.as_u64()) {
        return json!({ "readOnly": flag_set(ff, 1) });
    }
    if let Some(at) = input.get("actionType").and_then(|v| v.as_str()) {
        let unsafe_act = matches!(
            at,
            "Launch" | "JavaScript" | "SubmitForm" | "ImportData" | "GoToR" | "URI"
        );
        return json!({ "unsafe": unsafe_act });
    }
    if let Some(st) = input.get("style").and_then(|v| v.as_str()) {
        let valid = matches!(
            st,
            "Split"
                | "Blinds"
                | "Box"
                | "Wipe"
                | "Dissolve"
                | "Glitter"
                | "R"
                | "Fly"
                | "Push"
                | "Cover"
                | "Uncover"
                | "Fade"
        );
        return json!({ "valid": valid });
    }
    if let (Some(pts), Some(num), Some(den)) = (
        input.get("pts").and_then(|v| v.as_u64()),
        input.get("scaleNum").and_then(|v| v.as_u64()),
        input.get("scaleDen").and_then(|v| v.as_u64()),
    ) {
        let units = if den == 0 { 0 } else { (pts * num) / den };
        return json!({ "units": units });
    }
    panic!("pdf-interactive-structure input {:?}", input);
}

fn eval_pdf_crypto_filters(input: &Value) -> Value {
    if let (Some(v), Some(len)) = (
        input.get("v").and_then(|v| v.as_u64()),
        input.get("lengthBits").and_then(|v| v.as_u64()),
    ) {
        let bytes = if v == 1 { 5 } else if v == 5 { 32 } else { len / 8 };
        return json!({ "bytes": bytes });
    }
    if let Some(v) = input.get("v").and_then(|v| v.as_u64()) {
        return json!({ "needsObjKey": (1..=4).contains(&v) });
    }
    if let Some(k) = input.get("k").and_then(|v| v.as_i64()) {
        let mode = if k < 0 { "Group4" } else if k == 0 { "Group3-1D" } else { "Group3-2D" };
        return json!({ "mode": mode });
    }
    if let Some(comp) = input.get("components").and_then(|v| v.as_u64()) {
        return json!({ "colorTransform": if comp == 3 { 1 } else { 0 } });
    }
    if let Some(chars) = input.get("chars").and_then(|v| v.as_u64()) {
        let full = (chars / 5) * 4;
        let rem = chars % 5;
        let bytes = if rem >= 2 { full + (rem - 1) } else { full };
        return json!({ "bytes": bytes });
    }
    if let Some(n) = input.get("coordsLen").and_then(|v| v.as_u64()) {
        return json!({ "quads": if n % 8 == 0 { n / 8 } else { 0 } });
    }
    panic!("pdf-crypto-filters input {:?}", input);
}

fn eval_pdf_doc_formatting(input: &Value) -> Value {
    if let (Some(w0), Some(tj), Some(tfs), Some(tc), Some(tw), Some(sp), Some(tz)) = (
        input.get("w0").and_then(|v| v.as_i64()),
        input.get("tjAdj").and_then(|v| v.as_i64()),
        input.get("tfs").and_then(|v| v.as_i64()),
        input.get("tc").and_then(|v| v.as_i64()),
        input.get("tw").and_then(|v| v.as_i64()),
        input.get("isSingleByteSpace").and_then(|v| v.as_bool()),
        input.get("tzPct").and_then(|v| v.as_i64()),
    ) {
        let tw_term = if sp { tw } else { 0 };
        let unscaled = (w0 - tj) * tfs + (tc + tw_term) * 1000;
        return json!({ "milliPt": (unscaled * tz) / 100 });
    }
    if let (Some(x0), Some(y0), Some(x1), Some(y1), Some(rot)) = (
        input.get("x0").and_then(|v| v.as_i64()),
        input.get("y0").and_then(|v| v.as_i64()),
        input.get("x1").and_then(|v| v.as_i64()),
        input.get("y1").and_then(|v| v.as_i64()),
        input.get("rotDeg").and_then(|v| v.as_i64()),
    ) {
        let w = x1 - x0;
        let h = y1 - y0;
        let r = rot.rem_euclid(360);
        let (vw, vh) = if r == 90 || r == 270 { (h, w) } else { (w, h) };
        return json!({ "width": vw, "height": vh });
    }
    if let (Some(top), Some(py)) = (
        input.get("cropTopY").and_then(|v| v.as_i64()),
        input.get("pdfY").and_then(|v| v.as_i64()),
    ) {
        return json!({ "screenY": top - py });
    }
    if let Some(tr) = input.get("trClip").and_then(|v| v.as_u64()) {
        return json!({ "clips": (4..=7).contains(&tr) });
    }
    if let Some(tr) = input.get("trFill").and_then(|v| v.as_u64()) {
        return json!({ "fills": matches!(tr, 0 | 2 | 4 | 6) });
    }
    if let (Some(mb), Some(cc)) = (
        input.get("isMultiByte").and_then(|v| v.as_bool()),
        input.get("charCode").and_then(|v| v.as_u64()),
    ) {
        return json!({ "applies": !mb && cc == 32 });
    }
    if let (Some(tfs), Some(sy)) = (
        input.get("tfs").and_then(|v| v.as_i64()),
        input.get("tmScaleY").and_then(|v| v.as_i64()),
    ) {
        return json!({ "pts": (tfs * sy).unsigned_abs() });
    }
    if let (Some(tj), Some(sw)) = (
        input.get("tjAdj").and_then(|v| v.as_i64()),
        input.get("spaceWidth").and_then(|v| v.as_i64()),
    ) {
        let gap = -tj;
        let regime = if gap < 100 {
            "kerning"
        } else if gap * 2 < sw {
            "tracking"
        } else if gap * 2 < sw * 3 {
            "wordSpace"
        } else {
            "tabularJump"
        };
        return json!({ "regime": regime });
    }
    if let Some(s) = input.get("baseFontSuffix").and_then(|v| v.as_str()) {
        let w = match s {
            "-Blk" | "-BlkCn" | "-Black" => 900,
            "-Bd" | "-BdIt" | "-Bold" => 700,
            "-Dm" | "-SemiBd" | "-Demi" => 600,
            _ => 400,
        };
        return json!({ "weight": w });
    }
    panic!("pdf-doc-formatting input {:?}", input);
}

fn eval_pdf_shading_composition(input: &Value) -> Value {
    if let (Some(ab), Some(as_)) = (
        input.get("ab").and_then(|v| v.as_u64()),
        input.get("as").and_then(|v| v.as_u64()),
    ) {
        return json!({ "alphaMilli": ab + as_ - (ab * as_) / 1000 });
    }
    if let (Some(op), Some(cb), Some(cs)) = (
        input.get("op").and_then(|v| v.as_str()),
        input.get("cb").and_then(|v| v.as_i64()),
        input.get("cs").and_then(|v| v.as_i64()),
    ) {
        let milli = match op {
            "Multiply" => (cb * cs) / 1000,
            "Screen" => cb + cs - (cb * cs) / 1000,
            "Difference" => (cb - cs).abs(),
            _ => panic!("unknown blend op {}", op),
        };
        return json!({ "milli": milli });
    }
    if let (Some(r), Some(g), Some(b)) = (
        input.get("r").and_then(|v| v.as_u64()),
        input.get("g").and_then(|v| v.as_u64()),
        input.get("b").and_then(|v| v.as_u64()),
    ) {
        return json!({ "lumMilli": (300 * r + 590 * g + 110 * b) / 1000 });
    }
    if let Some(c) = input.get("outlineCount").and_then(|v| v.as_i64()) {
        return json!({ "collapsed": c < 0 });
    }
    if let Some(pl) = input.get("pageLayout").and_then(|v| v.as_str()) {
        return json!({ "soloCover": pl == "TwoPageRight" || pl == "TwoColumnRight" });
    }
    panic!("pdf-shading-composition input {:?}", input);
}

fn eval_pdf_color_producers(input: &Value) -> Value {
    if let (Some(c), Some(m), Some(y), Some(k)) = (
        input.get("c").and_then(|v| v.as_u64()),
        input.get("m").and_then(|v| v.as_u64()),
        input.get("y").and_then(|v| v.as_u64()),
        input.get("k").and_then(|v| v.as_u64()),
    ) {
        return json!({
            "r": 1000 - 1000u64.min(c + k),
            "g": 1000 - 1000u64.min(m + k),
            "b": 1000 - 1000u64.min(y + k),
        });
    }
    if let (Some(a), Some(b), Some(c), Some(d)) = (
        input.get("a").and_then(|v| v.as_i64()),
        input.get("b").and_then(|v| v.as_i64()),
        input.get("c").and_then(|v| v.as_i64()),
        input.get("d").and_then(|v| v.as_i64()),
    ) {
        return json!({ "singular": a * d - b * c == 0 });
    }
    if let (Some(w), Some(h)) = (
        input.get("w").and_then(|v| v.as_i64()),
        input.get("h").and_then(|v| v.as_i64()),
    ) {
        let area = w * h;
        let winding = if area > 0 { 1 } else if area < 0 { -1 } else { 0 };
        return json!({ "winding": winding });
    }
    if let Some(hiv) = input.get("hival").and_then(|v| v.as_u64()) {
        return json!({ "valid": hiv <= 255 });
    }
    if let (Some(o1), Some(g1), Some(o2), Some(g2)) = (
        input.get("obj1").and_then(|v| v.as_u64()),
        input.get("gen1").and_then(|v| v.as_u64()),
        input.get("obj2").and_then(|v| v.as_u64()),
        input.get("gen2").and_then(|v| v.as_u64()),
    ) {
        return json!({ "distinct": o1 != o2 || g1 != g2 });
    }
    if let Some(ri) = input.get("intent").and_then(|v| v.as_str()) {
        let valid = matches!(
            ri,
            "AbsoluteColorimetric" | "RelativeColorimetric" | "Saturation" | "Perceptual"
        );
        return json!({ "valid": valid });
    }
    if let Some(lvl) = input.get("headingLevel").and_then(|v| v.as_u64()) {
        return json!({ "valid": lvl >= 1 });
    }
    panic!("pdf-color-producers input {:?}", input);
}

fn eval_presentation_visuals_media(input: &Value) -> Value {
    if let (Some(orig), Some(st), Some(en)) = (
        input.get("origEmu").and_then(|v| v.as_i64()),
        input.get("startPer100k").and_then(|v| v.as_i64()),
        input.get("endPer100k").and_then(|v| v.as_i64()),
    ) {
        let kept = 100000 - st - en;
        let emu = if kept <= 0 { 0 } else { (orig * kept) / 100000 };
        return json!({ "emu": emu });
    }
    if let Some(idx) = input.get("styleIdx").and_then(|v| v.as_u64()) {
        let list = if idx == 0 {
            "none"
        } else if idx <= 999 {
            "fmtScheme"
        } else if idx >= 1001 {
            "bgFillStyleLst"
        } else {
            "invalid"
        };
        return json!({ "list": list });
    }
    if let Some(is_h) = input.get("isHorizontal").and_then(|v| v.as_bool()) {
        let emu = input
            .get("explicit")
            .and_then(|v| v.as_u64())
            .unwrap_or(if is_h { 91440 } else { 45720 });
        return json!({ "emu": emu });
    }
    if let Some(anc) = input.get("anchor").and_then(|v| v.as_str()) {
        let odf = match anc {
            "t" => Some("top"),
            "ctr" => Some("middle"),
            "b" => Some("bottom"),
            "just" => Some("justify"),
            _ => None,
        };
        return json!({ "odf": odf });
    }
    if let Some(name) = input.get("shapeName").and_then(|v| v.as_str()) {
        return json!({ "explicitPair": name.starts_with("!!") });
    }
    if let (Some(ml), Some(ind)) = (
        input.get("marL").and_then(|v| v.as_i64()),
        input.get("indent").and_then(|v| v.as_i64()),
    ) {
        return json!({ "firstLineEmu": (ml + ind).max(0) });
    }
    panic!("presentation-visuals-media input {:?}", input);
}

fn eval_presentation_masters_anim(input: &Value) -> Value {
    if input.get("sldBg").is_some() || input.get("layoutBg").is_some() || input.get("masterBg").is_some() {
        let bg = input
            .get("sldBg")
            .and_then(|v| v.as_str())
            .or_else(|| input.get("layoutBg").and_then(|v| v.as_str()))
            .or_else(|| input.get("masterBg").and_then(|v| v.as_str()))
            .unwrap_or("white");
        return json!({ "bg": bg });
    }
    if let Some(j) = input.get("jump").and_then(|v| v.as_str()) {
        let odf = match j {
            "nextslide" => Some("next-page"),
            "previousslide" => Some("previous-page"),
            "firstslide" => Some("first-page"),
            "lastslide" => Some("last-page"),
            "endshow" => Some("stop"),
            _ => None,
        };
        return json!({ "odf": odf });
    }
    if let Some(uri) = input.get("actionUri").and_then(|v| v.as_str()) {
        let safe = !uri.starts_with("ppaction://program") && !uri.starts_with("ppaction://hlinkfile");
        return json!({ "safe": safe });
    }
    if let (Some(ls), Some(ss)) = (
        input.get("layoutShow").and_then(|v| v.as_bool()),
        input.get("slideShow").and_then(|v| v.as_bool()),
    ) {
        return json!({ "visible": ls && ss });
    }
    if let (Some(nm), Some(dim)) = (
        input.get("normMilli").and_then(|v| v.as_i64()),
        input.get("sldDimEmu").and_then(|v| v.as_i64()),
    ) {
        return json!({ "emu": (nm * dim) / 1000 });
    }
    if let Some(st) = input.get("sixtyThousandths").and_then(|v| v.as_i64()) {
        return json!({ "deg": st / 60000 });
    }
    panic!("presentation-masters-anim input {:?}", input);
}

fn eval_pdf_archival_and_forms(input: &Value) -> Value {
    if let (Some(enc), Some(tr), Some(f)) = (
        input.get("hasEncrypt").and_then(|v| v.as_bool()),
        input.get("hasTransparency").and_then(|v| v.as_bool()),
        input.get("filterName").and_then(|v| v.as_str()),
    ) {
        let ok = !enc && !tr && !matches!(f, "LZWDecode" | "JBIG2Decode" | "JPXDecode");
        return json!({ "permitted": ok });
    }
    if let (Some(tb), Some(ab)) = (
        input.get("hasTrimBox").and_then(|v| v.as_bool()),
        input.get("hasArtBox").and_then(|v| v.as_bool()),
    ) {
        return json!({ "conflict": tb && ab });
    }
    if let Some(bf) = input.get("baseFont").and_then(|v| v.as_str()) {
        let bytes = bf.as_bytes();
        let valid = bytes.len() >= 7
            && bytes[..6].iter().all(|b| b.is_ascii_uppercase())
            && bytes[6] == b'+';
        return json!({ "valid": valid });
    }
    if let Some(q) = input.get("q").and_then(|v| v.as_u64()) {
        let align = match q {
            1 => "center",
            2 => "right",
            _ => "left",
        };
        return json!({ "align": align });
    }
    if let (Some(w), Some(ml)) = (
        input.get("rectWidthPts").and_then(|v| v.as_u64()),
        input.get("maxLen").and_then(|v| v.as_u64()),
    ) {
        let cell = if ml == 0 { 0 } else { (w * 1000) / ml };
        return json!({ "cellMilliPt": cell });
    }
    if let Some(tf) = input.get("tfSizeMilliPt").and_then(|v| v.as_i64()) {
        return json!({ "autoSize": tf == 0 });
    }
    if let (Some(prev), Some(next)) = (
        input.get("prevIsWhitespace").and_then(|v| v.as_bool()),
        input.get("nextIsWhitespaceOrDelim").and_then(|v| v.as_bool()),
    ) {
        return json!({ "valid": prev && next });
    }
    if input.get("tu").is_some()
        && input.get("parentTu").is_some()
        && input.get("contents").is_some()
        && input.get("t").is_some()
    {
        let label = input
            .get("tu")
            .and_then(|v| v.as_str())
            .or_else(|| input.get("parentTu").and_then(|v| v.as_str()))
            .or_else(|| input.get("contents").and_then(|v| v.as_str()))
            .or_else(|| input.get("t").and_then(|v| v.as_str()));
        return json!({ "label": label });
    }
    if let Some(tabs) = input.get("pageTabs").and_then(|v| v.as_str()) {
        return json!({ "valid": matches!(tabs, "R" | "C" | "S" | "A" | "W") });
    }
    if let (Some(art), Some(g)) = (
        input.get("isArtifact").and_then(|v| v.as_bool()),
        input.get("glyphText").and_then(|v| v.as_str()),
    ) {
        let text = if art {
            None
        } else {
            Some(input.get("actualText").and_then(|v| v.as_str()).unwrap_or(g))
        };
        return json!({ "text": text });
    }
    if let Some(sc) = input.get("tableScope").and_then(|v| v.as_str()) {
        return json!({ "valid": matches!(sc, "Row" | "Column" | "Both") });
    }
    if let (Some(at), Some(rc), Some(vis)) = (
        input.get("hasActualText").and_then(|v| v.as_bool()),
        input.get("hasReversedChars").and_then(|v| v.as_bool()),
        input.get("isVisualRtlRun").and_then(|v| v.as_bool()),
    ) {
        let mode = if at {
            "actualText"
        } else if rc || vis {
            "reverseRtlPreserveLtrAndMirrorBrackets"
        } else {
            "preserveOrder"
        };
        return json!({ "mode": mode });
    }
    if let Some(b) = input.get("rtlBracket").and_then(|v| v.as_str()) {
        let mirrored = match b {
            "(" => ")",
            ")" => "(",
            "[" => "]",
            "]" => "[",
            "{" => "}",
            "}" => "{",
            other => other,
        };
        return json!({ "mirrored": mirrored });
    }
    panic!("pdf-archival-and-forms input {:?}", input);
}

fn eval_pdf_viewer_edge_cases(input: &Value) -> Value {
    if let (Some(cols), Some(colors), Some(bpc)) = (
        input.get("columns").and_then(|v| v.as_u64()),
        input.get("colors").and_then(|v| v.as_u64()),
        input.get("bpc").and_then(|v| v.as_u64()),
    ) {
        return json!({ "rowBytes": (cols * colors * bpc + 7) / 8 });
    }
    if let (Some(colors), Some(bpc)) = (
        input.get("colors").and_then(|v| v.as_u64()),
        input.get("bpc").and_then(|v| v.as_u64()),
    ) {
        return json!({ "pixelBytes": (colors * bpc + 7) / 8 });
    }
    if let Some(p) = input.get("predictor").and_then(|v| v.as_u64()) {
        return json!({ "valid": p == 1 || p == 2 || (10..=15).contains(&p) });
    }
    if let (Some(r), Some(g), Some(b)) = (
        input.get("rMilli").and_then(|v| v.as_u64()),
        input.get("gMilli").and_then(|v| v.as_u64()),
        input.get("bMilli").and_then(|v| v.as_u64()),
    ) {
        return json!({ "yMilli": (300 * r + 590 * g + 110 * b) / 1000 });
    }
    if let (Some(obj), Some(enc), Some(xref), Some(meta)) = (
        input.get("objNum").and_then(|v| v.as_u64()),
        input.get("encryptObjNum").and_then(|v| v.as_u64()),
        input.get("isXrefStream").and_then(|v| v.as_bool()),
        input.get("isUnencryptedMeta").and_then(|v| v.as_bool()),
    ) {
        return json!({ "encrypt": obj != enc && !xref && !meta });
    }
    if let (Some(uf), Some(f), Some(unix), Some(dos), Some(mac)) = (
        input.get("hasUf").and_then(|v| v.as_bool()),
        input.get("hasF").and_then(|v| v.as_bool()),
        input.get("hasUnix").and_then(|v| v.as_bool()),
        input.get("hasDos").and_then(|v| v.as_bool()),
        input.get("hasMac").and_then(|v| v.as_bool()),
    ) {
        let key = if uf {
            "UF"
        } else if f {
            "F"
        } else if unix {
            "Unix"
        } else if dos {
            "DOS"
        } else if mac {
            "Mac"
        } else {
            "none"
        };
        return json!({ "key": key });
    }
    if let Some(gen) = input.get("gen").and_then(|v| v.as_u64()) {
        return json!({ "valid": gen <= 65535 });
    }
    if let (Some(lw), Some(min_px)) = (
        input.get("lineWidthMilliPt").and_then(|v| v.as_u64()),
        input.get("minDevicePixelMilliPt").and_then(|v| v.as_u64()),
    ) {
        return json!({ "widthMilliPt": if lw == 0 { min_px } else { lw } });
    }
    panic!("pdf-viewer-edge-cases input {:?}", input);
}

fn eval_pdf_image_and_functions(input: &Value) -> Value {
    if let (Some(s), Some(lo), Some(hi)) = (
        input.get("sample").and_then(|v| v.as_u64()),
        input.get("minVal").and_then(|v| v.as_u64()),
        input.get("maxVal").and_then(|v| v.as_u64()),
    ) {
        return json!({ "masked": lo <= s && s <= hi });
    }
    if let (Some(c), Some(m), Some(a)) = (
        input.get("preblendedMilli").and_then(|v| v.as_i64()),
        input.get("matteMilli").and_then(|v| v.as_i64()),
        input.get("alphaMilli").and_then(|v| v.as_i64()),
    ) {
        let out = if a <= 0 { m } else { m + ((c - m) * 1000) / a };
        return json!({ "channelMilli": out });
    }
    if let (Some(x), Some(bs)) = (
        input.get("x").and_then(|v| v.as_i64()),
        input.get("bounds").and_then(|v| v.as_array()),
    ) {
        let mut idx = bs.len();
        for (i, b) in bs.iter().enumerate() {
            if x < b.as_i64().unwrap() {
                idx = i;
                break;
            }
        }
        return json!({ "index": idx });
    }
    if let Some(bps) = input.get("bps").and_then(|v| v.as_u64()) {
        return json!({ "valid": matches!(bps, 1 | 2 | 4 | 8 | 12 | 16 | 24 | 32) });
    }
    if let Some(pat) = input.get("isPatternPaint").and_then(|v| v.as_bool()) {
        return json!({ "usesBackground": pat });
    }
    if let (Some(us), Some(bv), Some(ip)) = (
        input.get("userSet").and_then(|v| v.as_bool()),
        input.get("baseVisible").and_then(|v| v.as_bool()),
        input.get("isPrint").and_then(|v| v.as_bool()),
    ) {
        let vis = if us {
            bv
        } else if !bv {
            false
        } else {
            let key = if ip { "printState" } else { "viewState" };
            input.get(key).and_then(|v| v.as_bool()).unwrap_or(true)
        };
        return json!({ "visible": vis });
    }
    if let Some(sm) = input.get("smaskInData").and_then(|v| v.as_u64()) {
        let mode = match sm {
            1 => "unpremultiplied",
            2 => "premultiplied",
            _ => "ignore",
        };
        return json!({ "mode": mode });
    }
    panic!("pdf-image-and-functions input {:?}", input);
}

/// VML projection/flip/fixed-point and EMF/EMF+ header constants (formal/lean VmlMetafiles).
/// Division uses `div_euclid`, which matches Lean's `Int` `/` (Euclidean).
fn eval_vml_metafiles(input: &Value) -> Value {
    if let Some(x) = input.get("x").and_then(|v| v.as_i64()) {
        let origin = input["coordOrigin"].as_i64().unwrap();
        let size = input["coordSize"].as_i64().unwrap();
        let extent = input["boxExtent"].as_i64().unwrap();
        let projected = if size == 0 {
            0
        } else {
            ((x - origin) * extent).div_euclid(size)
        };
        return json!({ "projected": projected });
    }
    if let Some(fixed) = input.get("vmlFixed65536").and_then(|v| v.as_i64()) {
        return json!({ "perMille": (fixed * 1000).div_euclid(65536) });
    }
    if let Some(flip) = input.get("vmlFlip").and_then(|v| v.as_str()) {
        let (flip_x, flip_y) = match flip {
            "x" => (true, false),
            "y" => (false, true),
            "xy" | "yx" => (true, true),
            _ => (false, false),
        };
        return json!({ "flipX": flip_x, "flipY": flip_y });
    }
    if let Some(sig) = input.get("emfSignature").and_then(|v| v.as_u64()) {
        return json!({ "valid": sig == 0x464D_4520 });
    }
    if let (Some(lo), Some(hi)) = (
        input.get("emfFrameLo").and_then(|v| v.as_i64()),
        input.get("emfFrameHi").and_then(|v| v.as_i64()),
    ) {
        return json!({ "twips": ((hi - lo) * 1440).div_euclid(2540) });
    }
    if let Some(ih) = input.get("emfIhObject").and_then(|v| v.as_u64()) {
        return json!({ "isStock": ih >= 0x8000_0000 });
    }
    if let Some(id) = input.get("emfPlusCommentId").and_then(|v| v.as_u64()) {
        return json!({ "valid": id == 0x2B46_4D45 });
    }
    if let Some(flags) = input.get("emfPlusDualFlags").and_then(|v| v.as_u64()) {
        return json!({ "isDual": (flags & 1) != 0 });
    }
    if let Some(flags) = input.get("emfPlusContFlags").and_then(|v| v.as_u64()) {
        return json!({ "isContinuation": (flags & 0x8000) != 0 });
    }
    panic!("vml-metafiles input {:?}", input);
}

/// DrawingML guide operators, built-in guide values, alpha-mod clamp, and SmartArt
/// classification (formal/lean DmlGuidesEffects). Division is Euclidean, matching Lean `Int` `/`.
fn eval_dml_guides_effects(input: &Value) -> Value {
    if let Some(op) = input.get("guideOp").and_then(|v| v.as_str()) {
        let x = input["x"].as_i64().unwrap();
        let y = input["y"].as_i64().unwrap();
        let z = input["z"].as_i64().unwrap();
        let value: i64 = match op {
            "*/" => if z == 0 { 0 } else { (x * y).div_euclid(z) },
            "+-" => x + y - z,
            "+/" => if z == 0 { 0 } else { (x + y).div_euclid(z) },
            "?:" => if x > 0 { y } else { z },
            "abs" => x.abs(),
            "max" => x.max(y),
            "min" => x.min(y),
            "pin" => if y < x { x } else if y > z { z } else { y },
            "val" => x,
            _ => 0,
        };
        return json!({ "value": value });
    }
    if let Some(name) = input.get("builtInName").and_then(|v| v.as_str()) {
        let w = input["w"].as_i64().unwrap();
        let h = input["h"].as_i64().unwrap();
        let value: Option<i64> = match name {
            "l" | "t" => Some(0),
            "r" | "w" => Some(w),
            "b" | "h" => Some(h),
            "hc" | "wd2" => Some(w.div_euclid(2)),
            "vc" | "hd2" => Some(h.div_euclid(2)),
            "ss" => Some(w.min(h)),
            "ls" => Some(w.max(h)),
            "cd2" => Some(10_800_000),
            "cd4" => Some(5_400_000),
            "cd8" => Some(2_700_000),
            "3cd4" => Some(16_200_000),
            _ => None,
        };
        return json!({ "value": value });
    }
    if let Some(amt) = input.get("alphaModFix").and_then(|v| v.as_i64()) {
        return json!({ "clamped": amt.clamp(0, 100_000) });
    }
    if let Some(dsp) = input.get("hasDspDrawing").and_then(|v| v.as_bool()) {
        let has_model = input["hasDataModel"].as_bool().unwrap_or(false);
        let source = if dsp {
            "dspDrawing"
        } else if has_model {
            "dataModelOutline"
        } else {
            "none"
        };
        return json!({ "source": source });
    }
    if let Some(pt) = input.get("smartArtPtType").and_then(|v| v.as_str()) {
        return json!({ "semantic": matches!(pt, "doc" | "node" | "asst") });
    }
    panic!("dml-guides-effects input {:?}", input);
}

/// ODF geometry `if`, viewBox default, index-body source, AFSimple_Calculate, PAdES ByteRange,
/// FieldMDP lock, and XFA mode (formal/lean DmlGuidesEffects, PdfPatternsOcgSig).
/// Division is Euclidean, matching Lean `Int` `/`.
fn eval_odf_pdf_deep(input: &Value) -> Value {
    match input["fn"].as_str().unwrap_or("") {
        "odfGeomIf" => {
            let cond = input["cond"].as_i64().unwrap();
            let value = if cond > 0 {
                input["a"].as_i64().unwrap()
            } else {
                input["b"].as_i64().unwrap()
            };
            json!({ "value": value })
        }
        "odfViewBox" => {
            let span = match input["explicitSpan"].as_i64() {
                Some(v) if v > 0 => v,
                _ => 21_600,
            };
            json!({ "span": span })
        }
        "odfIndexSource" => {
            let source = if input["hasIndexBody"].as_bool().unwrap_or(false) {
                "index-body"
            } else {
                "empty"
            };
            json!({ "source": source })
        }
        "afSimpleCalc" => {
            let vals: Vec<i64> = input["vals"]
                .as_array()
                .unwrap()
                .iter()
                .map(|v| v.as_i64().unwrap())
                .collect();
            let value: i64 = if vals.is_empty() {
                0
            } else {
                match input["op"].as_str().unwrap_or("") {
                    "SUM" => vals.iter().sum::<i64>(),
                    "PRD" => vals.iter().product::<i64>(),
                    "MIN" => *vals.iter().min().unwrap(),
                    "MAX" => *vals.iter().max().unwrap(),
                    "AVG" => vals.iter().sum::<i64>().div_euclid(vals.len() as i64),
                    _ => 0,
                }
            };
            json!({ "value": value })
        }
        "fullRevisionByteRange" => {
            let off0 = input["off0"].as_u64().unwrap();
            let len0 = input["len0"].as_u64().unwrap();
            let off1 = input["off1"].as_u64().unwrap();
            let len1 = input["len1"].as_u64().unwrap();
            let rev_end = input["revEnd"].as_u64().unwrap();
            let valid = off0 == 0 && len0 > 0 && off0 + len0 < off1 && off1 + len1 == rev_end;
            json!({ "valid": valid })
        }
        "fieldMdpLocks" => {
            let target = input["target"].as_str();
            let listed = input["fields"]
                .as_array()
                .unwrap()
                .iter()
                .any(|f| f.as_str() == target);
            let locked = match input["action"].as_str().unwrap_or("") {
                "All" => true,
                "Include" => listed,
                "Exclude" => !listed,
                _ => false,
            };
            json!({ "locked": locked })
        }
        "xfaMode" => {
            let has_xfa = input["hasXfa"].as_bool().unwrap_or(false);
            let has_acro = input["hasAcroPages"].as_bool().unwrap_or(false);
            let mode = if !has_xfa {
                "acroform"
            } else if has_acro {
                "static-xfa"
            } else {
                "dynamic-xfa"
            };
            json!({ "mode": mode })
        }
        other => panic!("odf-pdf-deep fn {other:?}"),
    }
}

/// Lower-cases-to-upper for hex letters `a`..`f`, strips one leading `{` and one trailing `}`
/// (formal/lean WmlModern.normalizeStoreItemGuid).
fn normalize_store_item_guid(s: &str) -> String {
    let t = s.strip_prefix('{').unwrap_or(s);
    let t = t.strip_suffix('}').unwrap_or(t);
    t.chars()
        .map(|c| if ('a'..='f').contains(&c) { c.to_ascii_uppercase() } else { c })
        .collect()
}

/// Tracked-format view, comment done flag, w14:paraId validity, and storeItemID matching
/// (formal/lean WmlModern).
/// Mirrors formal/lean Presentations (animation timing): total duration with autoRev
/// doubling, static final/initial frame visibility, and click-triggered node types.
fn eval_animations_timing(input: &Value) -> Value {
    if let (Some(dur), Some(rep)) = (
        input.get("durMs").and_then(|v| v.as_u64()),
        input.get("repeatCount").and_then(|v| v.as_u64()),
    ) {
        let auto = input.get("autoRev").and_then(|v| v.as_bool()).unwrap_or(false);
        let cycle = if auto { dur * 2 } else { dur };
        return json!({ "totalMs": cycle * rep });
    }
    if input.get("hasExit").is_some() {
        let has_exit = input.get("hasExit").and_then(|v| v.as_bool()).unwrap_or(false);
        let has_entr = input.get("hasEntrance").and_then(|v| v.as_bool()).unwrap_or(false);
        let init = input.get("initiallyVisible").and_then(|v| v.as_bool()).unwrap_or(false);
        let visible = if has_exit {
            false
        } else if has_entr {
            true
        } else {
            init
        };
        return json!({ "finalVisible": visible });
    }
    if let Some(has_entr) = input.get("hasEntrance").and_then(|v| v.as_bool()) {
        let init = input.get("initiallyVisible").and_then(|v| v.as_bool()).unwrap_or(false);
        return json!({ "initialVisible": if has_entr { false } else { init } });
    }
    if let Some(node) = input.get("nodeType").and_then(|v| v.as_str()) {
        return json!({ "clickTriggered": node == "clickEffect" || node == "on-click" });
    }
    panic!("animations-timing input {:?}", input);
}

// Mirrors formal/lean IworkIwa: .iwa chunk header, varint prefix, Snappy tag kind,
// container era priority, TST tile coordinates and TSWP offset bounds.
fn eval_iwork_iwa(input: &Value) -> Value {
    let num = |k: &str| input[k].as_u64().unwrap_or(256);
    let flag = |k: &str| input[k].as_bool().unwrap_or(false);
    match input["op"].as_str().unwrap_or("") {
        "decode_iwa_chunk_header" => {
            let (b0, b1, b2, b3) = (num("b0"), num("b1"), num("b2"), num("b3"));
            let ok = b0 == 0 && b1 < 256 && b2 < 256 && b3 < 256;
            let length: Value = if ok {
                json!(b1 + b2 * 256 + b3 * 65536)
            } else {
                Value::Null
            };
            json!({ "length": length })
        }
        "decode_varint_prefix" => {
            let bytes: Vec<u64> = input["bytes"]
                .as_array()
                .map(|a| a.iter().map(|v| v.as_u64().unwrap_or(256)).collect())
                .unwrap_or_default();
            let mut acc: u64 = 0;
            let mut shift: u32 = 0;
            for (n, &b) in bytes.iter().enumerate() {
                if b >= 256 || n >= 10 {
                    break;
                }
                acc = acc.wrapping_add((b % 128) << shift);
                if b < 128 {
                    return json!({ "value": acc, "consumed": n + 1 });
                }
                shift += 7;
            }
            json!({ "value": Value::Null, "consumed": Value::Null })
        }
        "snappy_tag_kind" => {
            let kind = match input["tagByte"].as_u64().unwrap_or(0) % 4 {
                0 => "literal",
                1 => "copy1",
                2 => "copy2",
                _ => "copy4",
            };
            json!({ "kind": kind })
        }
        "classify_iwork_era" => {
            let era = if flag("hasEncryptedMarker") {
                "encrypted"
            } else if flag("hasIndexIwa") {
                "iwa-flat"
            } else if flag("hasNestedIndexZip") {
                "iwa-nested-zip"
            } else if flag("hasIndexXml") {
                "legacy-09-xml"
            } else {
                "unknown"
            };
            json!({ "era": era })
        }
        "tst_tile_coords" => {
            let r = input["rowIdx"].as_u64().unwrap_or(0);
            json!({ "tile": r / 256, "rowInTile": r % 256 })
        }
        "is_valid_tswp_offset" => {
            let c = input["charIndex"].as_u64().unwrap_or(0);
            let l = input["utf16Len"].as_u64().unwrap_or(0);
            let valid = c <= l;
            json!({ "valid": valid })
        }
        other => panic!("iwork-iwa op {other:?}"),
    }
}

fn eval_wml_modern(input: &Value) -> Value {
    if let Some(parent) = input.get("parentVal").and_then(|v| v.as_str()) {
        let change = input["changeVal"].as_str().unwrap_or("");
        let show_original = input["showOriginal"].as_bool().unwrap_or(false);
        let value = if show_original { change } else { parent };
        return json!({ "value": value });
    }
    if input.get("doneAttr").is_some() {
        return json!({ "resolved": input["doneAttr"].as_str() == Some("1") });
    }
    if let Some(hex) = input.get("hex8").and_then(|v| v.as_str()) {
        let valid = hex.len() == 8
            && hex.bytes().all(|b| b.is_ascii_hexdigit())
            && matches!(u32::from_str_radix(hex, 16), Ok(v) if (1..=0x7FFF_FFFF).contains(&v));
        return json!({ "valid": valid });
    }
    if let Some(a) = input.get("guidA").and_then(|v| v.as_str()) {
        let b = input["guidB"].as_str().unwrap_or("");
        return json!({ "match": normalize_store_item_guid(a) == normalize_store_item_guid(b) });
    }
    panic!("wml-modern input {:?}", input);
}

pub fn reference_evaluate(suite: &str, input: &Value) -> Value {
    match suite {
        "units" => eval_units(input),
        "opc" => eval_opc(input),
        "style-resolution" => eval_style(input),
        "tables" => eval_tables(input),
        "fields" => eval_fields(input),
        "numbering" => eval_numbering(input),
        "page-layout" => eval_page_layout(input),
        "paragraph-layout" => eval_paragraph_layout(input),
        "links-notes" => eval_links_notes(input),
        "drawings" => eval_drawings(input),
        "decorations-borders" => eval_decorations_borders(input),
        "revisions-comments" => eval_revisions_comments(input),
        "tabs-breaks" => eval_tabs_breaks(input),
        "fonts-scripts" => eval_fonts_scripts(input),
        "columns-bidi-sdt" => eval_columns_bidi_sdt(input),
        "spreadsheet-cells" => eval_spreadsheet_cells(input),
        "presentation-slides" => eval_presentation_slides(input),
        "tables-advanced" => eval_tables_advanced(input),
        "settings-metadata" => eval_settings_metadata(input),
        "spreadsheet-formats" => eval_spreadsheet_formats(input),
        "drawing-transforms" => eval_drawing_transforms(input),
        "charts" => eval_charts(input),
        "math-equations" => eval_math_equations(input),
        "security-packaging" => eval_security_packaging(input),
        "theme-colors" => eval_theme_colors(input),
        "markup-compat" => eval_markup_compat(input),
        "spreadsheet-tables-filters" => eval_spreadsheet_tables_filters(input),
        "formula-semantics" => eval_formula_semantics(input),
        "presentation-transitions" => eval_presentation_transitions(input),
        "spreadsheet-validation" => eval_spreadsheet_validation(input),
        "presentation-text-layout" => eval_presentation_text_layout(input),
        "spreadsheet-pivottables" => eval_spreadsheet_pivottables(input),
        "form-controls" => eval_form_controls(input),
        "spreadsheet-views-outlines" => eval_spreadsheet_views_outlines(input),
        "presentation-comments-shows" => eval_presentation_comments_shows(input),
        "spreadsheet-page-setup" => eval_spreadsheet_page_setup(input),
        "connectors-lines" => eval_connectors_lines(input),
        "pdf-syntax-xref" => eval_pdf_syntax_xref(input),
        "pdf-pages-boxes" => eval_pdf_pages_boxes(input),
        "pdf-graphics-ctm" => eval_pdf_graphics_ctm(input),
        "pdf-fonts-security" => eval_pdf_fonts_security(input),
        "pdf-patterns-ocg-sig" => eval_pdf_patterns_ocg_sig(input),
        "pdf-paths-extgstate" => eval_pdf_paths_extgstate(input),
        "pdf-interactive-structure" => eval_pdf_interactive_structure(input),
        "pdf-crypto-filters" => eval_pdf_crypto_filters(input),
        "pdf-doc-formatting" => eval_pdf_doc_formatting(input),
        "pdf-shading-composition" => eval_pdf_shading_composition(input),
        "pdf-color-producers" => eval_pdf_color_producers(input),
        "presentation-visuals-media" => eval_presentation_visuals_media(input),
        "presentation-masters-anim" => eval_presentation_masters_anim(input),
        "pdf-archival-and-forms" => eval_pdf_archival_and_forms(input),
        "pdf-viewer-edge-cases" => eval_pdf_viewer_edge_cases(input),
        "pdf-image-and-functions" => eval_pdf_image_and_functions(input),
        "vml-metafiles" => eval_vml_metafiles(input),
        "dml-guides-effects" => eval_dml_guides_effects(input),
        "wml-modern" => eval_wml_modern(input),
        "animations-timing" => eval_animations_timing(input),
        "iwork-iwa" => eval_iwork_iwa(input),
        "odf-pdf-deep" => eval_odf_pdf_deep(input),
        other => panic!("unknown suite {other}"),
    }
}

pub fn run_suite(path: &Path) -> Result<usize, Box<dyn std::error::Error>> {
    let suite: Suite = serde_json::from_str(&fs::read_to_string(path)?)?;
    let oracle = ReferenceOracle;
    let mut fails = 0;
    for case in &suite.cases {
        let got = oracle.evaluate(&suite.suite, &case.input);
        if !values_equal(&got, &case.expected) {
            eprintln!(
                "FAIL {}: expected {:?} got {:?}",
                case.id, case.expected, got
            );
            fails += 1;
        }
    }
    Ok(fails)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn twips_30_to_one_point_five() {
        let got = reference_evaluate("units", &json!({ "twips": 30 }));
        assert!(values_equal(&got, &json!({ "points": 1.5 })));
    }

    #[test]
    fn vmerge_null_hidden() {
        let got = reference_evaluate("tables", &json!({ "vMerge": null }));
        assert!(values_equal(
            &got,
            &json!({ "visible": false })
        ));
    }

    #[test]
    fn nested_complex_fields() {
        let pieces = vec![
            "begin",
            "instr",
            "begin",
            "instr",
            "separate",
            "result:inner",
            "end",
            "separate",
            "result:outer",
            "end",
        ];
        let got = reference_evaluate("fields", &json!({ "pieces": pieces }));
        assert!(values_equal(&got, &json!({ "text": "outer" })));
    }

    #[test]
    fn basedon_cycle_bold_false() {
        let input = json!({
            "styles": [{"id": "A", "basedOn": "B"}, {"id": "B", "basedOn": "A"}],
            "targetStyle": "A"
        });
        let got = reference_evaluate("style-resolution", &input);
        assert!(values_equal(&got, &json!({ "bold": false })));
    }

    #[test]
    fn basedon_missing_parent_keeps_child_bold() {
        let input = json!({
            "styles": [{"id": "A", "basedOn": "Z", "bold": true}],
            "targetStyle": "A"
        });
        let got = reference_evaluate("style-resolution", &input);
        assert!(values_equal(&got, &json!({ "bold": true })));
    }

    #[test]
    fn orphan_complex_end_is_ignored() {
        let pieces = vec!["end", "begin", "instr", "separate", "result:b", "end"];
        let got = reference_evaluate("fields", &json!({ "pieces": pieces }));
        assert!(values_equal(&got, &json!({ "text": "b" })));
    }

    #[test]
    fn odf_level_zero_saturates() {
        let got = reference_evaluate("numbering", &json!({ "levelAttr": 0 }));
        assert!(values_equal(&got, &json!({ "ilvl": 0 })));
    }

    #[test]
    fn numeric_twelve_equals_twelve_point_zero() {
        assert!(values_equal(&json!({ "points": 12 }), &json!({ "points": 12.0 })));
    }

    #[test]
    fn page_content_box_landscape() {
        let got = reference_evaluate(
            "page-layout",
            &json!({
                "widthTwips": 15840, "heightTwips": 12240,
                "marginLeft": 1080, "marginRight": 1080,
                "marginTop": 1440, "marginBottom": 1440
            }),
        );
        assert!(values_equal(&got, &json!({ "widthTwips": 13680, "heightTwips": 9360 })));
    }

    #[test]
    fn header_slot_inheritance() {
        let got = reference_evaluate(
            "page-layout",
            &json!({
                "sections": [{"hasDefault": true}, {"hasFirst": true}],
                "sectionIndex": 1,
                "slot": "default"
            }),
        );
        assert!(values_equal(&got, &json!({ "ownerSection": 0 })));
    }

    #[test]
    fn hanging_indent_beats_firstline() {
        let got = reference_evaluate(
            "paragraph-layout",
            &json!({ "left": 720, "firstLine": 400, "hanging": 360 }),
        );
        assert!(values_equal(&got, &json!({ "firstLineX": 360 })));
    }

    #[test]
    fn ooxml_vs_odf_paragraph_gap() {
        let ooxml = reference_evaluate(
            "paragraph-layout",
            &json!({ "model": "ooxml", "afterPrev": 240, "beforeCurr": 120, "contextual": false }),
        );
        let odf = reference_evaluate(
            "paragraph-layout",
            &json!({ "model": "odf", "afterPrev": 240, "beforeCurr": 120, "contextual": false }),
        );
        assert!(values_equal(&ooxml, &json!({ "gapTwips": 240 })));
        assert!(values_equal(&odf, &json!({ "gapTwips": 360 })));
    }

    #[test]
    fn link_combines_rel_and_anchor() {
        let got = reference_evaluate(
            "links-notes",
            &json!({ "relTarget": "https://example.org", "anchor": "Sec2" }),
        );
        assert!(values_equal(&got, &json!({ "href": "https://example.org#Sec2" })));
    }

    #[test]
    fn special_note_separator_hidden() {
        let got = reference_evaluate("links-notes", &json!({ "noteType": "continuationSeparator" }));
        assert!(values_equal(&got, &json!({ "visible": false })));
    }

    #[test]
    fn emu_to_96dpi_pixels() {
        let got = reference_evaluate("drawings", &json!({ "emu": 914400, "dpi": 96 }));
        assert!(values_equal(&got, &json!({ "px": 96 })));
    }

    #[test]
    fn crop_over_100_percent_clamps_to_zero() {
        let got = reference_evaluate(
            "drawings",
            &json!({ "total": 1000, "leftPct1000": 70000, "rightPct1000": 40000 }),
        );
        assert!(values_equal(&got, &json!({ "extent": 0 })));
    }

    #[test]
    fn suite_files_cover_conformance_dir() {
        let dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../conformance");
        let mut on_disk: Vec<String> = fs::read_dir(&dir)
            .expect("read conformance dir")
            .filter_map(|e| e.ok())
            .filter_map(|e| {
                let p = e.path();
                if p.extension().and_then(|s| s.to_str()) == Some("json") {
                    p.file_name().and_then(|s| s.to_str()).map(|s| s.to_string())
                } else {
                    None
                }
            })
            .collect();
        on_disk.sort();
        let mut listed: Vec<String> = SUITE_FILES.iter().map(|s| s.to_string()).collect();
        listed.sort();
        assert_eq!(listed, on_disk);
    }

    #[test]
    fn highlight_beats_shading_in_rust() {
        let got = reference_evaluate(
            "decorations-borders",
            &json!({ "highlight": "yellow", "shdFill": "cccccc" }),
        );
        assert!(values_equal(&got, &json!({ "bg": "#FFFF00" })));
    }

    #[test]
    fn revisions_final_drops_deletions_in_rust() {
        let got = reference_evaluate(
            "revisions-comments",
            &json!({
                "mode": "final",
                "pieces": [
                    { "kind": "plain", "text": "Keep " },
                    { "kind": "del", "text": "old " },
                    { "kind": "ins", "text": "new" }
                ]
            }),
        );
        assert!(values_equal(&got, &json!({ "text": "Keep new" })));
    }

    #[test]
    fn tabs_and_columns_and_sheets_and_slides_in_rust() {
        assert!(values_equal(
            &reference_evaluate(
                "tabs-breaks",
                &json!({ "inherited": [720], "cleared": [720], "custom": [1800], "defaultStep": 720, "currentX": 500 })
            ),
            &json!({ "nextX": 1800 })
        ));
        assert!(values_equal(
            &reference_evaluate("fonts-scripts", &json!({ "codePoint": 20013 })),
            &json!({ "slot": "eastAsia" })
        ));
        assert!(values_equal(
            &reference_evaluate("columns-bidi-sdt", &json!({ "wmlOutlineLvl": 0 })),
            &json!({ "odfLevel": 1 })
        ));
        assert!(values_equal(
            &reference_evaluate("spreadsheet-cells", &json!({ "colName": "XFD" })),
            &json!({ "colIndex": 16384 })
        ));
        assert!(values_equal(
            &reference_evaluate("presentation-slides", &json!({ "hundredthPt": 2400 })),
            &json!({ "points": 24 })
        ));
        assert!(values_equal(
            &reference_evaluate("tables-advanced", &json!({ "hRule": "atLeast", "specTwips": 720, "contentTwips": 1200 })),
            &json!({ "heightTwips": 1200 })
        ));
        assert!(values_equal(
            &reference_evaluate("settings-metadata", &json!({ "zoom": 800 })),
            &json!({ "percent": 500 })
        ));
        assert!(values_equal(
            &reference_evaluate("spreadsheet-formats", &json!({ "numFmtId": 164 })),
            &json!({ "category": "custom" })
        ));
        assert!(values_equal(
            &reference_evaluate("drawing-transforms", &json!({ "rot": -5400000 })),
            &json!({ "angle": 16200000 })
        ));
        assert!(values_equal(
            &reference_evaluate("charts", &json!({ "cw12Deg": 180 })),
            &json!({ "ccw3Angle": 270 })
        ));
        assert!(values_equal(
            &reference_evaluate("math-equations", &json!({ "expr": "(x+(y))" })),
            &json!({ "balanced": true })
        ));
        assert!(values_equal(
            &reference_evaluate("security-packaging", &json!({ "zipPath": "../x" })),
            &json!({ "safe": false })
        ));
        assert!(values_equal(
            &reference_evaluate("theme-colors", &json!({ "channel": 100, "tint100k": 50000 })),
            &json!({ "channel": 177 })
        ));
        assert!(values_equal(
            &reference_evaluate(
                "markup-compat",
                &json!({
                    "supported": ["wps"],
                    "choices": [{ "reqs": ["ext"], "body": "no" }, { "reqs": ["wps"], "body": "yes" }],
                    "fallback": "fb"
                })
            ),
            &json!({ "branch": "yes" })
        ));
        assert!(values_equal(
            &reference_evaluate(
                "spreadsheet-tables-filters",
                &json!({
                    "cfRules": [
                        { "priority": 1, "stopIfTrue": true, "styleTag": "hi", "matched": true },
                        { "priority": 2, "stopIfTrue": false, "styleTag": "lo", "matched": true }
                    ]
                })
            ),
            &json!({ "applied": ["hi"] })
        ));
        assert!(values_equal(
            &reference_evaluate(
                "opc",
                &json!({
                    "contentTypes": { "defaults": [["xml", "application/xml"]], "overrides": [["/Word/Document.xml", "main/xml"]] },
                    "part": "/word/document.xml"
                })
            ),
            &json!({ "contentType": "main/xml" })
        ));
        assert!(values_equal(
            &reference_evaluate("formula-semantics", &json!({ "token": "#DIV/0!" })),
            &json!({ "canonical": true })
        ));
        assert!(values_equal(
            &reference_evaluate("presentation-transitions", &json!({ "cx": 12192000, "cy": 6858000 })),
            &json!({ "aspect": "16:9" })
        ));
        assert!(values_equal(
            &reference_evaluate("spreadsheet-validation", &json!({ "sheetProtected": true, "cellLockedAttr": Value::Null })),
            &json!({ "locked": true })
        ));
        assert!(values_equal(
            &reference_evaluate("presentation-text-layout", &json!({ "showAttr": false })),
            &json!({ "hidden": true })
        ));
        assert!(values_equal(
            &reference_evaluate("spreadsheet-pivottables", &json!({ "cacheFields": ["Region", "Amount"], "fldIdx": -2 })),
            &json!({ "field": "Values" })
        ));
        assert!(values_equal(
            &reference_evaluate("form-controls", &json!({ "checkedAttr": Value::Null, "defaultAttr": true })),
            &json!({ "checked": true })
        ));
        assert!(values_equal(
            &reference_evaluate("spreadsheet-views-outlines", &json!({ "zoomScale": Value::Null })),
            &json!({ "zoom": 100 })
        ));
        assert!(values_equal(
            &reference_evaluate(
                "presentation-comments-shows",
                &json!({ "authors": [{ "id": 10, "name": "Ada" }], "authorId": 10 })
            ),
            &json!({ "author": "Ada" })
        ));
        assert!(values_equal(
            &reference_evaluate("spreadsheet-page-setup", &json!({ "headerRaw": "CenterOnly" })),
            &json!({ "left": "", "center": "CenterOnly", "right": "" })
        ));
        assert!(values_equal(
            &reference_evaluate("connectors-lines", &json!({ "lineWidthEmu": Value::Null })),
            &json!({ "widthEmu": 9525 })
        ));
    }

    fn sha256_hex(input: &[u8]) -> String {
        const K: [u32; 64] = [
            0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
            0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
            0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
            0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
            0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
            0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
            0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
            0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
        ];
        let mut h: [u32; 8] = [
            0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
            0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
        ];
        let mut padded = input.to_vec();
        let bit_len = (input.len() as u64) * 8;
        padded.push(0x80);
        while (padded.len() % 64) != 56 {
            padded.push(0);
        }
        padded.extend_from_slice(&bit_len.to_be_bytes());
        for chunk in padded.chunks_exact(64) {
            let mut w = [0u32; 64];
            for i in 0..16 {
                w[i] = u32::from_be_bytes([chunk[4 * i], chunk[4 * i + 1], chunk[4 * i + 2], chunk[4 * i + 3]]);
            }
            for i in 16..64 {
                let s0 = w[i - 15].rotate_right(7) ^ w[i - 15].rotate_right(18) ^ (w[i - 15] >> 3);
                let s1 = w[i - 2].rotate_right(17) ^ w[i - 2].rotate_right(19) ^ (w[i - 2] >> 10);
                w[i] = w[i - 16].wrapping_add(s0).wrapping_add(w[i - 7]).wrapping_add(s1);
            }
            let [mut a, mut b, mut c, mut d, mut e, mut f, mut g, mut hh] = h;
            for i in 0..64 {
                let s1 = e.rotate_right(6) ^ e.rotate_right(11) ^ e.rotate_right(25);
                let ch = (e & f) ^ ((!e) & g);
                let temp1 = hh.wrapping_add(s1).wrapping_add(ch).wrapping_add(K[i]).wrapping_add(w[i]);
                let s0 = a.rotate_right(2) ^ a.rotate_right(13) ^ a.rotate_right(22);
                let maj = (a & b) ^ (a & c) ^ (b & c);
                let temp2 = s0.wrapping_add(maj);
                hh = g;
                g = f;
                f = e;
                e = d.wrapping_add(temp1);
                d = c;
                c = b;
                b = a;
                a = temp1.wrapping_add(temp2);
            }
            h[0] = h[0].wrapping_add(a);
            h[1] = h[1].wrapping_add(b);
            h[2] = h[2].wrapping_add(c);
            h[3] = h[3].wrapping_add(d);
            h[4] = h[4].wrapping_add(e);
            h[5] = h[5].wrapping_add(f);
            h[6] = h[6].wrapping_add(g);
            h[7] = h[7].wrapping_add(hh);
        }
        h.iter().map(|w| format!("{:08x}", w)).collect()
    }

    #[test]
    fn bundle_sha256_and_embedded_conformance() {
        assert_eq!(sha256_hex(b"abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
        let root = Path::new(env!("CARGO_MANIFEST_DIR")).join("../..");
        let bundle_path = root.join("dist/office-format-facts.bundle.json");
        let bundle: Value = serde_json::from_str(&fs::read_to_string(&bundle_path).expect("read bundle")).unwrap();

        let mut sources: Vec<(String, std::path::PathBuf)> = Vec::new();
        for (dir, skip) in [
            ("facts", Some("facts.schema.json")),
            ("mappings", Some("mappings.schema.json")),
            ("conformance", None),
        ] {
            for ent in fs::read_dir(root.join(dir)).unwrap() {
                let p = ent.unwrap().path();
                if p.extension().and_then(|s| s.to_str()) == Some("json") {
                    let fname = p.file_name().unwrap().to_str().unwrap();
                    if skip == Some(fname) {
                        continue;
                    }
                    sources.push((format!("{dir}/{fname}"), p));
                }
            }
        }
        sources.sort_by(|a, b| a.0.cmp(&b.0));
        let mut digest_input = Vec::new();
        for (rel, abs) in &sources {
            digest_input.extend_from_slice(rel.as_bytes());
            digest_input.push(0);
            digest_input.extend_from_slice(&fs::read(abs).unwrap());
            digest_input.push(b'\n');
        }
        let expected_sha = sha256_hex(&digest_input);
        assert_eq!(bundle["sources_sha256"].as_str().unwrap(), expected_sha);

        let oracle = ReferenceOracle;
        let conf_map = bundle["conformance"].as_object().unwrap();
        let mut checked = 0usize;
        for suite_val in conf_map.values() {
            let suite: Suite = serde_json::from_value(suite_val.clone()).unwrap();
            for case in &suite.cases {
                let got = oracle.evaluate(&suite.suite, &case.input);
                assert!(values_equal(&got, &case.expected), "bundle case {}", case.id);
                checked += 1;
            }
        }
        assert_eq!(checked as u64, bundle["counts"]["conformance_cases"].as_u64().unwrap());
    }

    #[test]
    fn property_sweeps_across_domains() {
        let mut seed: u64 = 0x5eed_1337_beef_cafe;
        let mut next_u64 = || {
            seed ^= seed << 13;
            seed ^= seed >> 7;
            seed ^= seed << 17;
            seed
        };

        for _ in 0..500 {
            let r = next_u64();
            let base = (r & 1) == 1;
            let tog = ((r >> 1) & 1) == 1;
            let once = reference_evaluate("style-resolution", &json!({ "paraBold": base, "charBold": tog }))["bold"]
                .as_bool()
                .unwrap();
            let twice = reference_evaluate("style-resolution", &json!({ "paraBold": once, "charBold": tog }))["bold"]
                .as_bool()
                .unwrap();
            assert_eq!(twice, base);

            let rot = ((r >> 2) as i64 % 80_000_000) - 40_000_000;
            let norm_rot = reference_evaluate("drawing-transforms", &json!({ "rot": rot }))["angle"]
                .as_i64()
                .unwrap();
            assert!((0..21_600_000).contains(&norm_rot));

            let deg = ((r >> 8) % 360) as i64;
            let ccw = reference_evaluate("charts", &json!({ "cw12Deg": deg }))["ccw3Angle"]
                .as_i64()
                .unwrap();
            let back = reference_evaluate("charts", &json!({ "cw12Deg": ccw }))["ccw3Angle"]
                .as_i64()
                .unwrap();
            assert_eq!(back, deg);

            let ch = ((r >> 16) % 300) as u64;
            let amt = ((r >> 24) % 150_000) as u64;
            let t_ch = reference_evaluate("theme-colors", &json!({ "channel": ch, "tint100k": amt }))["channel"]
                .as_u64()
                .unwrap();
            let s_ch = reference_evaluate("theme-colors", &json!({ "channel": ch, "shade100k": amt }))["channel"]
                .as_u64()
                .unwrap();
            assert!(t_ch <= 255 && s_ch <= 255);
            if ch <= 255 {
                assert_eq!(reference_evaluate("theme-colors", &json!({ "channel": ch, "tint100k": 0 }))["channel"], ch);
                assert_eq!(reference_evaluate("theme-colors", &json!({ "channel": ch, "shade100k": 100000 }))["channel"], ch);
            }

            let coord = (r % 500) as i64;
            let delta = ((r >> 12) % 200) as i64;
            let fwd = reference_evaluate("spreadsheet-formats", &json!({ "isAbs": false, "coord": coord, "delta": delta }))["coord"]
                .as_i64()
                .unwrap();
            let rev = reference_evaluate("spreadsheet-formats", &json!({ "isAbs": false, "coord": fwd, "delta": -delta }))["coord"]
                .as_i64()
                .unwrap();
            assert_eq!(rev, coord);

            let bad_path = format!("dir{}/../secret{}.xml", r % 10, r % 99);
            assert_eq!(reference_evaluate("security-packaging", &json!({ "zipPath": bad_path }))["safe"], false);

            let idx_val = reference_evaluate(
                "markup-compat",
                &json!({
                    "frameSupported": ["draw:object"],
                    "children": [
                        if (r & 4) == 0 { "draw:text-box" } else { "draw:object" },
                        "draw:object",
                        "draw:image"
                    ]
                })
            )["index"]
                .as_u64()
                .unwrap();
            assert!(idx_val < 3);

            let sc_val = reference_evaluate(
                "spreadsheet-tables-filters",
                &json!({
                    "fitToPage": (r & 8) != 0,
                    "rawScale": (r >> 10) % 600,
                    "fitScalePct": (r >> 20) % 600
                })
            )["scale"]
                .as_u64()
                .unwrap();
            assert!((10..=400).contains(&sc_val));

            let tag = format!("t{}", r % 19);
            let cf_out = reference_evaluate(
                "spreadsheet-tables-filters",
                &json!({
                    "cfRules": [
                        { "priority": 1, "stopIfTrue": true, "styleTag": tag, "matched": true },
                        { "priority": 2, "stopIfTrue": false, "styleTag": "tail", "matched": true }
                    ]
                })
            );
            assert_eq!(cf_out["applied"], json!([tag]));

            let p_ok = format!("/word/part{}.xml", r % 97);
            assert_eq!(reference_evaluate("opc", &json!({ "partName": p_ok }))["valid"], true);
            assert_eq!(
                reference_evaluate(
                    "opc",
                    &json!({
                        "contentTypes": { "defaults": [["xml", "application/xml"]], "overrides": [[p_ok.to_uppercase(), "override/type"]] },
                        "part": p_ok
                    })
                )["contentType"],
                "override/type"
            );

            let d_serial = r % 50_000;
            let off_1904 = reference_evaluate("formula-semantics", &json!({ "date1904": true, "serial": d_serial }))["offsetDays"]
                .as_u64()
                .unwrap();
            let off_1900 = reference_evaluate("formula-semantics", &json!({ "date1904": false, "serial": d_serial + 1462 }))["offsetDays"]
                .as_u64()
                .unwrap();
            assert_eq!(off_1904, off_1900);
            assert_eq!(
                reference_evaluate("formula-semantics", &json!({ "leftError": "#REF!", "rightError": "#N/A" }))["error"],
                "#REF!"
            );

            let cnt = 2 + (r % 10);
            let cur = r % cnt;
            if cur + 1 < cnt {
                let dst = reference_evaluate(
                    "presentation-transitions",
                    &json!({ "slideCount": cnt, "currentIdx": cur, "action": "next" })
                )["targetIdx"]
                    .as_u64()
                    .unwrap();
                assert!(dst < cnt);
            }
            let rev = reference_evaluate(
                "presentation-transitions",
                &json!({
                    "clicks": r % 4,
                    "steps": ["withPrev", "onClick", "afterPrev", "onClick"]
                })
            )["revealed"]
                .as_u64()
                .unwrap();
            assert!(rev <= 4);

            let v = (r % 100) as i64;
            let lo = ((r >> 8) % 50) as i64;
            let hi = lo + ((r >> 16) % 40) as i64;
            let bet = reference_evaluate("spreadsheet-validation", &json!({ "op": "between", "val": v, "lo": lo, "hi": hi }))["valid"]
                .as_bool()
                .unwrap();
            let nbet = reference_evaluate("spreadsheet-validation", &json!({ "op": "notBetween", "val": v, "lo": lo, "hi": hi }))["valid"]
                .as_bool()
                .unwrap();
            assert_eq!(nbet, !bet);
            assert!(reference_evaluate("spreadsheet-validation", &json!({ "authors": ["A", "B"], "authorId": 2 + (r % 5) }))["author"].is_null());

            let fs = reference_evaluate("presentation-text-layout", &json!({ "rawFontScale": r % 200_000 }))["fontScale"]
                .as_u64()
                .unwrap();
            assert!((1_000..=100_000).contains(&fs));
            let fs_twice = reference_evaluate("presentation-text-layout", &json!({ "rawFontScale": fs }))["fontScale"]
                .as_u64()
                .unwrap();
            assert_eq!(fs_twice, fs);
            let ol = reference_evaluate("presentation-text-layout", &json!({ "outlineLevel": r % 20 }))["level"]
                .as_u64()
                .unwrap();
            assert!(ol < 9);
            assert_eq!(
                reference_evaluate(
                    "presentation-text-layout",
                    &json!({ "buNone": true, "buChar": "*", "buAutoNum": Value::Null, "inherited": "char" })
                )["kind"],
                "none"
            );

            let axes = ["axisRow", "axisCol", "axisPage", "axisValues"];
            let ax = axes[r as usize % axes.len()];
            let ori = reference_evaluate("spreadsheet-pivottables", &json!({ "ooxmlAxis": ax }))["odfOrientation"]
                .as_str()
                .unwrap()
                .to_string();
            assert_eq!(
                reference_evaluate("spreadsheet-pivottables", &json!({ "odfOrientation": ori }))["ooxmlAxis"],
                ax
            );
            assert_eq!(
                reference_evaluate("spreadsheet-pivottables", &json!({ "cacheFields": ["A", "B"], "fldIdx": -2 }))["field"],
                "Values"
            );
            assert!(
                reference_evaluate(
                    "spreadsheet-pivottables",
                    &json!({ "cacheFields": ["A", "B"], "fldIdx": 2 + (r % 5) })
                )["field"]
                .is_null()
            );

            let cb = (r & 1) == 1;
            assert_eq!(
                reference_evaluate("form-controls", &json!({ "checkedAttr": cb, "defaultAttr": !cb }))["checked"],
                cb
            );
            assert_ne!(
                reference_evaluate(
                    "form-controls",
                    &json!({ "tristate": false, "currentState": "unknown", "defaultState": "unknown" })
                )["state"],
                "unknown"
            );
            assert!(
                reference_evaluate(
                    "form-controls",
                    &json!({ "entries": ["X", "Y"], "resultIdx": 2 + (r % 5), "defaultIdx": 0 })
                )["selected"]
                .is_null()
            );
            let max_len = 1 + (r % 6);
            let truncated = reference_evaluate(
                "form-controls",
                &json!({ "textValue": "abcdefghij", "maxLength": max_len })
            )["text"]
                .as_str()
                .unwrap()
                .len() as u64;
            assert!(truncated <= max_len);

            let raw_z = r % 800;
            let clamped_z = reference_evaluate(
                "spreadsheet-views-outlines",
                &json!({ "zoomScale": raw_z })
            )["zoom"]
                .as_u64()
                .unwrap();
            assert!((10..=400).contains(&clamped_z));
            let grp_depth = r % 20;
            let lvl_cap = reference_evaluate(
                "spreadsheet-views-outlines",
                &json!({ "odfGroupDepth": grp_depth })
            )["outlineLevel"]
                .as_u64()
                .unwrap();
            assert!(lvl_cap <= 7);
            assert_eq!(
                reference_evaluate("spreadsheet-views-outlines", &json!({ "outlineLevel": lvl_cap }))["valid"],
                true
            );
            let req_ht = 10 + (r % 40);
            assert_eq!(
                reference_evaluate(
                    "spreadsheet-views-outlines",
                    &json!({ "customHeight": false, "ht": req_ht, "defaultRowHeight": 15 })
                )["heightPt"],
                15
            );

            let miss_id = 100 + (r % 50);
            assert!(
                reference_evaluate(
                    "presentation-comments-shows",
                    &json!({ "authors": [{ "id": 5, "name": "Ada" }, { "id": 9, "name": "Lin" }], "authorId": miss_id })
                )["author"]
                .is_null()
            );
            let show_refs = vec!["s3", "missing", "s1"];
            let deck = vec!["s1", "s2", "s3"];
            let filtered = reference_evaluate(
                "presentation-comments-shows",
                &json!({ "deck": deck, "showRefs": show_refs })
            )["slides"]
                .as_array()
                .unwrap()
                .clone();
            assert!(filtered.len() <= show_refs.len());
            for item in &filtered {
                assert!(deck.contains(&item.as_str().unwrap()));
            }
            assert_eq!(
                reference_evaluate(
                    "presentation-comments-shows",
                    &json!({ "loopAttr": (r & 1) == 1, "mode": "kiosk" })
                )["loop"],
                true
            );
            let total_slides = 1 + (r % 12);
            let st = 1 + ((r >> 3) % 10);
            let en = 1 + ((r >> 6) % 15);
            let range_slides = reference_evaluate(
                "presentation-comments-shows",
                &json!({ "totalSlides": total_slides, "start": st, "end": en })
            )["slides"]
                .as_array()
                .unwrap()
                .clone();
            assert!((range_slides.len() as u64) <= total_slides);
            for s in &range_slides {
                let n = s.as_u64().unwrap();
                assert!((1..=total_slides).contains(&n));
            }

            let br_row = 1 + (r % 200);
            let odf_br = reference_evaluate(
                "spreadsheet-page-setup",
                &json!({ "ooxmlBreakAfter": br_row })
            )["odfBreakBefore"]
                .as_u64()
                .unwrap();
            assert_eq!(odf_br, br_row + 1);
            assert_eq!(
                reference_evaluate("spreadsheet-page-setup", &json!({ "odfBreakBefore": odf_br }))["ooxmlBreakAfter"],
                br_row
            );
            let po = if (r & 1) == 0 { "downThenOver" } else { "overThenDown" };
            let odf_po = reference_evaluate("spreadsheet-page-setup", &json!({ "ooxmlPageOrder": po }))["odfPageOrder"]
                .as_str()
                .unwrap()
                .to_string();
            assert_eq!(
                reference_evaluate("spreadsheet-page-setup", &json!({ "odfPageOrder": odf_po }))["ooxmlPageOrder"],
                po
            );
            assert!(
                reference_evaluate(
                    "spreadsheet-page-setup",
                    &json!({ "useFirstPageNumber": false, "firstPageNumber": 1 + (r % 99) })
                )["firstPage"]
                .is_null()
            );
            let sec_txt = format!("&LL{r}&CC{r}&RR{r}");
            assert_eq!(
                reference_evaluate("spreadsheet-page-setup", &json!({ "headerRaw": sec_txt })),
                json!({ "left": format!("L{r}"), "center": format!("C{r}"), "right": format!("R{r}") })
            );

            let raw_w = r % 25_000_000;
            let clamped_w = reference_evaluate(
                "connectors-lines",
                &json!({ "lineWidthEmu": raw_w })
            )["widthEmu"]
                .as_u64()
                .unwrap();
            assert!(clamped_w <= 20_116_800);
            let caps = ["flat", "rnd", "sq"];
            let c_in = caps[(r as usize) % caps.len()];
            let svg_cap = reference_evaluate("connectors-lines", &json!({ "ooxmlCap": c_in }))["svgCap"]
                .as_str()
                .unwrap()
                .to_string();
            assert_eq!(
                reference_evaluate("connectors-lines", &json!({ "svgCap": svg_cap }))["ooxmlCap"],
                c_in
            );
            let routes = ["straightConnector1", "bentConnector3", "curvedConnector3", "line"];
            let rt_in = routes[(r as usize) % routes.len()];
            let odf_rt = reference_evaluate("connectors-lines", &json!({ "ooxmlConnector": rt_in }))["odfType"]
                .as_str()
                .unwrap()
                .to_string();
            assert_eq!(
                reference_evaluate("connectors-lines", &json!({ "odfType": odf_rt }))["ooxmlConnector"],
                rt_in
            );
            assert_eq!(
                reference_evaluate(
                    "connectors-lines",
                    &json!({ "shapeIds": [2, 3], "startId": 2, "endId": 100 + (r % 50) })
                )["valid"],
                false
            );
        }
    }
}
/// Deterministic property fuzzing against `reference_evaluate` (mirrors harness/typescript/src/fuzz.ts).
///
/// Ignored by default so `cargo test` stays fast. Run with:
///   cargo test --manifest-path harness/rust/Cargo.toml -- --ignored fuzz_algebraic_invariants --nocapture
/// Env: FUZZ_ITERS (default 10000), FUZZ_SEED (decimal or 0x-hex), and FUZZ_JSONL, a file of
/// `{"suite","input","expected"}` lines (from `fuzz.js --emit-differential`) checked for identical
/// inputs across TypeScript, Python and Rust.
#[cfg(test)]
mod fuzz {
    use super::*;

    /// Unwraps an oracle value, or reports the check as failed (never silently passes).
    macro_rules! expect_some {
        ($e:expr, $($arg:tt)*) => {
            match $e {
                Some(v) => v,
                None => return Some(format!($($arg)*)),
            }
        };
    }

    const MAX_COLUMN: i64 = 16384;
    const MAX_REPORTED: usize = 10;

    struct Xorshift32(u32);

    impl Xorshift32 {
        fn new(seed: u32) -> Self {
            Xorshift32(if seed == 0 { 0x9e37_79b9 } else { seed })
        }
        fn next_u32(&mut self) -> u32 {
            let mut x = self.0;
            x ^= x << 13;
            x ^= x >> 17;
            x ^= x << 5;
            self.0 = x;
            x
        }
        /// Uniform integer in [lo, hi], inclusive.
        fn int(&mut self, lo: i64, hi: i64) -> i64 {
            lo + (self.next_u32() as i64) % (hi - lo + 1)
        }
        fn chance(&mut self, p: f64) -> bool {
            (self.next_u32() as f64) / 4_294_967_296.0 < p
        }
        fn pick<T: Copy>(&mut self, xs: &[T]) -> T {
            xs[self.int(0, xs.len() as i64 - 1) as usize]
        }
    }

    fn iters() -> usize {
        std::env::var("FUZZ_ITERS")
            .ok()
            .and_then(|s| s.parse::<usize>().ok())
            .filter(|n| *n > 0)
            .unwrap_or(10_000)
    }

    fn seed() -> u32 {
        match std::env::var("FUZZ_SEED") {
            Ok(s) => {
                let t = s.trim();
                let parsed = match t.strip_prefix("0x") {
                    Some(h) => u32::from_str_radix(h, 16),
                    None => t.parse::<u32>(),
                };
                parsed.unwrap_or(0x5eed_1234)
            }
            Err(_) => 0x5eed_1234,
        }
    }

    fn ev(suite: &str, input: Value) -> Value {
        reference_evaluate(suite, &input)
    }

    fn hex_chars(rng: &mut Xorshift32, n: usize) -> String {
        const HEX: &[u8] = b"0123456789abcdef";
        (0..n)
            .map(|_| {
                let c = HEX[rng.int(0, 15) as usize] as char;
                if rng.chance(0.5) { c.to_ascii_uppercase() } else { c }
            })
            .collect()
    }

    fn random_guid(rng: &mut Xorshift32) -> String {
        format!(
            "{}-{}-{}-{}-{}",
            hex_chars(rng, 8),
            hex_chars(rng, 4),
            hex_chars(rng, 4),
            hex_chars(rng, 4),
            hex_chars(rng, 12)
        )
    }

    fn random_col_name(rng: &mut Xorshift32) -> String {
        let len = rng.int(1, 4);
        (0..len).map(|_| (b'A' + rng.int(0, 25) as u8) as char).collect()
    }

    /// Builds a PAdES ByteRange case; returns the input and whether it is a valid full-revision range.
    fn byte_range_case(rng: &mut Xorshift32) -> (Value, bool) {
        let len0 = rng.int(1, 400);
        let off1 = len0 + rng.int(1, 400);
        let len1 = rng.int(1, 400);
        let base = json!({
            "fn": "fullRevisionByteRange",
            "off0": 0, "len0": len0, "off1": off1, "len1": len1, "revEnd": off1 + len1
        });
        match rng.int(0, 4) {
            0 => (base, true),
            1 => {
                let mut v = base;
                v["off0"] = json!(rng.int(1, 50));
                (v, false)
            }
            2 => {
                let mut v = base;
                v["revEnd"] = json!(off1 + len1 + rng.int(1, 50));
                (v, false)
            }
            3 => {
                let mut v = base;
                v["off1"] = json!(len0);
                v["revEnd"] = json!(len0 + len1);
                (v, false)
            }
            _ => {
                let mut v = base;
                v["len0"] = json!(0);
                (v, false)
            }
        }
    }

    fn check_units(rng: &mut Xorshift32, _i: usize) -> Option<String> {
        let twips = rng.int(0, 2_000_000);
        let pts = expect_some!(ev("units", json!({ "twips": twips }))["points"].as_f64(), "twips={twips}: no numeric points");
        let bigger = expect_some!(ev("units", json!({ "twips": twips + rng.int(0, 5000) }))["points"].as_f64(), "twips: no numeric points");
        if (pts * 20.0 - twips as f64).abs() > 1e-9 {
            return Some(format!("twips={twips}: points*20 != twips (points={pts})"));
        }
        if bigger < pts {
            return Some(format!("twips monotonicity violated at {twips}"));
        }
        let hp = rng.int(0, 2_000_000);
        let hp_pts = expect_some!(ev("units", json!({ "halfPoints": hp }))["points"].as_f64(), "halfPoints={hp}: no numeric points");
        let hp_bigger = expect_some!(ev("units", json!({ "halfPoints": hp + rng.int(0, 5000) }))["points"].as_f64(), "halfPoints: no numeric points");
        if (hp_pts * 2.0 - hp as f64).abs() > 1e-9 {
            return Some(format!("halfPoints={hp}: points*2 != halfPoints (points={hp_pts})"));
        }
        if hp_bigger < hp_pts {
            return Some(format!("halfPoints monotonicity violated at {hp}"));
        }
        None
    }

    fn check_col_index(rng: &mut Xorshift32, i: usize) -> Option<String> {
        let idx = if (i as i64) < MAX_COLUMN { i as i64 + 1 } else { rng.int(1, MAX_COLUMN) };
        let name = ev("spreadsheet-cells", json!({ "colIndex": idx }))["colName"]
            .as_str()
            .map(str::to_owned);
        let Some(name) = name else {
            return Some(format!("colIndex={idx} produced no name"));
        };
        if name.is_empty() || !name.chars().all(|c| c.is_ascii_uppercase()) {
            return Some(format!("colIndex={idx} produced invalid name {name}"));
        }
        let back = ev("spreadsheet-cells", json!({ "colName": name }))["colIndex"].as_i64();
        if back != Some(idx) {
            return Some(format!("colIndex={idx} -> {name} -> {back:?}"));
        }
        None
    }

    fn check_col_name(rng: &mut Xorshift32, _i: usize) -> Option<String> {
        let name = random_col_name(rng);
        let idx = expect_some!(ev("spreadsheet-cells", json!({ "colName": name }))["colIndex"].as_i64(), "colName={name}: no colIndex");
        if idx < 1 {
            return Some(format!("colName={name} produced index {idx}"));
        }
        let back = ev("spreadsheet-cells", json!({ "colIndex": idx }))["colName"].as_str().map(str::to_owned);
        if back.as_deref() != Some(name.as_str()) {
            return Some(format!("colName={name} -> {idx} -> {back:?}"));
        }
        None
    }

    fn check_color(rng: &mut Xorshift32, _i: usize) -> Option<String> {
        let raw = if rng.chance(0.85) {
            hex_chars(rng, 6)
        } else {
            rng.pick(&["auto", "AUTO", "12345", "1234567", "GGGGGG", "", "#ABCDEF"]).to_string()
        };
        let css = ev("decorations-borders", json!({ "ooxmlColor": raw }))["css"].clone();
        let lower = ev("decorations-borders", json!({ "ooxmlColor": raw.to_lowercase() }))["css"].clone();
        let upper = ev("decorations-borders", json!({ "ooxmlColor": raw.to_uppercase() }))["css"].clone();
        if lower != upper {
            return Some(format!("case-insensitivity violated for {raw:?}"));
        }
        let css_str = match css.as_str() {
            Some(s) => s.to_owned(),
            None => return if css.is_null() { None } else { Some(format!("{raw:?} -> {css}")) },
        };
        if css_str != format!("#{}", raw.to_uppercase()) {
            return Some(format!("normalize({raw:?}) = {css_str}"));
        }
        let again = ev("decorations-borders", json!({ "ooxmlColor": &css_str[1..] }))["css"].clone();
        if again != css {
            return Some(format!("not idempotent: {css_str} -> {again}"));
        }
        None
    }

    fn check_byte_range(rng: &mut Xorshift32, _i: usize) -> Option<String> {
        let (input, expect_valid) = byte_range_case(rng);
        let got = ev("odf-pdf-deep", input.clone())["valid"].clone();
        if got != json!(expect_valid) {
            return Some(format!("{input} expected valid={expect_valid} got {got}"));
        }
        None
    }

    fn check_af_simple(rng: &mut Xorshift32, _i: usize) -> Option<String> {
        let n = rng.int(1, 12);
        let vals: Vec<i64> = (0..n).map(|_| rng.int(0, 100_000)).collect();
        let calc = |op: &str| ev("odf-pdf-deep", json!({ "fn": "afSimpleCalc", "op": op, "vals": vals }))["value"].as_i64();
        let (mn, avg, mx, sum) = (
            expect_some!(calc("MIN"), "vals={vals:?}: no MIN"),
            expect_some!(calc("AVG"), "vals={vals:?}: no AVG"),
            expect_some!(calc("MAX"), "vals={vals:?}: no MAX"),
            expect_some!(calc("SUM"), "vals={vals:?}: no SUM"),
        );
        let total: i64 = vals.iter().sum();
        if !(mn <= avg && avg <= mx) {
            return Some(format!("vals={vals:?}: MIN={mn} AVG={avg} MAX={mx}"));
        }
        if sum != total {
            return Some(format!("vals={vals:?}: SUM={sum} expected {total}"));
        }
        if avg != total / n {
            return Some(format!("vals={vals:?}: AVG={avg} not floor(sum/n)"));
        }
        None
    }

    fn check_geom_if(rng: &mut Xorshift32, _i: usize) -> Option<String> {
        let cond = rng.int(-5, 5);
        let a = rng.int(-1000, 1000);
        let b = rng.int(-1000, 1000);
        let geom = |c: i64, x: i64, y: i64| ev("odf-pdf-deep", json!({ "fn": "odfGeomIf", "cond": c, "a": x, "b": y }))["value"].as_i64();
        let expected = if cond > 0 { a } else { b };
        let got = expect_some!(geom(cond, a, b), "if({cond}, {a}, {b}): no value");
        if got != expected {
            return Some(format!("if({cond}, {a}, {b}) = {got}, expected {expected}"));
        }
        let pos = rng.int(1, 1000);
        let non_pos = -rng.int(0, 1000);
        if expect_some!(geom(pos, a, b), "pos: no value") != a {
            return Some(format!("positive cond {pos} did not select a"));
        }
        if expect_some!(geom(non_pos, a, b), "non_pos: no value") != b {
            return Some(format!("non-positive cond {non_pos} did not select b"));
        }
        if expect_some!(geom(cond, a, a), "equal branches: no value") != a {
            return Some(format!("if({cond}, {a}, {a}) did not return {a}"));
        }
        None
    }

    fn check_store_item(rng: &mut Xorshift32, _i: usize) -> Option<String> {
        let guid = random_guid(rng);
        let braces = |r: &mut Xorshift32, s: &str| {
            let body = if r.chance(0.5) { s.to_uppercase() } else { s.to_lowercase() };
            match (r.chance(0.5), body) {
                (true, b) => format!("{{{b}}}"),
                (false, b) => b,
            }
        };
        let variant = braces(rng, &guid);
        let fwd = ev("wml-modern", json!({ "guidA": guid, "guidB": variant }))["match"].clone();
        let bwd = ev("wml-modern", json!({ "guidA": variant, "guidB": guid }))["match"].clone();
        if fwd != json!(true) || bwd != json!(true) {
            return Some(format!("{guid} vs {variant}: forward={fwd} backward={bwd}"));
        }
        // Change one hex digit; the GUIDs must now differ in both directions.
        let mut digits: Vec<char> = guid.chars().filter(|c| *c != '-').collect();
        let pos = rng.int(0, 31) as usize;
        let orig = digits[pos].to_ascii_uppercase();
        let replacement = loop {
            let c = rng.pick(&['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'A', 'B', 'C', 'D', 'E', 'F']);
            if c != orig {
                break c;
            }
        };
        digits[pos] = replacement;
        let d: String = digits.into_iter().collect();
        let mutated = format!("{}-{}-{}-{}-{}", &d[0..8], &d[8..12], &d[12..16], &d[16..20], &d[20..]);
        let f = ev("wml-modern", json!({ "guidA": guid, "guidB": mutated }))["match"].clone();
        let b = ev("wml-modern", json!({ "guidA": mutated, "guidB": guid }))["match"].clone();
        if f != json!(false) || b != json!(false) {
            return Some(format!("{guid} vs mutated {mutated} reported match (forward={f}, backward={b})"));
        }
        None
    }

    type Check = fn(&mut Xorshift32, usize) -> Option<String>;

    #[test]
    #[ignore]
    fn fuzz_algebraic_invariants() {
        let iters = iters();
        let base = seed();
        let properties: &[(&str, Check)] = &[
            ("units: twips/halfPoints round-trip and monotonicity", check_units),
            ("spreadsheet: column index <-> name bijection", check_col_index),
            ("spreadsheet: column name -> index -> name round-trip", check_col_name),
            ("color: OOXML hex normalization idempotent and case-insensitive", check_color),
            ("pdf: PAdES ByteRange full-revision coverage", check_byte_range),
            ("pdf: AFSimple_Calculate bounds", check_af_simple),
            ("odf: geometry if() sign dependence", check_geom_if),
            ("wml: storeItemID GUID symmetry and case-insensitivity", check_store_item),
        ];

        let mut failures: Vec<String> = Vec::new();
        let mut total = 0usize;
        for (idx, (name, check)) in properties.iter().enumerate() {
            let mut rng = Xorshift32::new(base ^ (idx as u32 + 1).wrapping_mul(0x9e37_79b9));
            let mut prop_failures = 0usize;
            for i in 0..iters {
                total += 1;
                if let Some(msg) = check(&mut rng, i) {
                    prop_failures += 1;
                    if prop_failures <= MAX_REPORTED {
                        failures.push(format!("[{name}] iteration {i}: {msg}"));
                    }
                }
            }
            eprintln!("{name}: {iters} cases, {prop_failures} failures");
        }

        if let Ok(path) = std::env::var("FUZZ_JSONL") {
            let text = fs::read_to_string(&path).expect("read FUZZ_JSONL");
            let mut n = 0usize;
            let mut bad = 0usize;
            for (lineno, line) in text.lines().enumerate() {
                if line.trim().is_empty() {
                    continue;
                }
                let rec: Value = serde_json::from_str(line).expect("valid JSONL record");
                let suite = rec["suite"].as_str().expect("suite string");
                let got = reference_evaluate(suite, &rec["input"]);
                n += 1;
                if !values_equal(&got, &rec["expected"]) {
                    bad += 1;
                    if bad <= MAX_REPORTED {
                        failures.push(format!(
                            "[differential] line {}: [{suite}] input={} expected={} got={got}",
                            lineno + 1,
                            rec["input"],
                            rec["expected"]
                        ));
                    }
                }
            }
            assert!(n > 0, "FUZZ_JSONL contained no cases");
            eprintln!("differential (FUZZ_JSONL): {n} cases, {bad} failures");
            total += n;
        }

        eprintln!("fuzz: {total} cases, {} failures", failures.len());
        assert!(failures.is_empty(), "{} failures:\n{}", failures.len(), failures.join("\n"));
    }
}
