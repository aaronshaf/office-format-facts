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
];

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
    segs.iter().all(|s| !s.is_empty() && *s != "." && *s != "..")
}

fn eval_units(input: &Value) -> Value {
    if let Some(hp) = input.get("halfPoints").and_then(|v| v.as_u64()) {
        let points = hp as f64 / 2.0;
        return json!({ "points": points });
    }
    if let Some(tok) = input.get("token").and_then(|v| v.as_str()) {
        return json!({ "bool": parse_onoff(tok).unwrap() });
    }
    if let Some(t) = input.get("twips").and_then(|v| v.as_u64()) {
        return json!({ "points": t / 20 });
    }
    panic!("units input {:?}", input);
}

fn eval_opc(input: &Value) -> Value {
    if let Some(name) = input.get("partName").and_then(|v| v.as_str()) {
        return json!({ "valid": valid_part(name) });
    }
    if let Some(ids) = input.get("ids").and_then(|v| v.as_array()) {
        let mut seen = std::collections::HashSet::new();
        let unique = ids.iter().all(|id| {
            id.as_str().map(|s| seen.insert(s)).unwrap_or(false)
        });
        return json!({ "uniqueIds": unique });
    }
    panic!("opc input {:?}", input);
}

fn eval_style(input: &Value) -> Value {
    if let Some(direct) = input.get("directBold") {
        return json!({ "bold": direct.as_bool().unwrap() });
    }
    let para = input.get("paraBold").and_then(|v| v.as_bool()).unwrap_or(false);
    let chr = input.get("charBold").and_then(|v| v.as_bool()).unwrap_or(false);
    json!({ "bold": para ^ chr })
}

fn eval_tables(input: &Value) -> Value {
    if let Some(span) = input.get("gridSpan").and_then(|v| v.as_u64()) {
        return json!({ "cols": std::cmp::max(span, 1) });
    }
    if let Some(spans) = input.get("spans").and_then(|v| v.as_array()) {
        let slots: u64 = spans
            .iter()
            .filter_map(|v| v.as_u64())
            .map(|s| std::cmp::max(s, 1))
            .sum();
        return json!({ "slots": slots });
    }
    if let Some(vm) = input.get("vMerge").and_then(|v| v.as_str()) {
        return json!({ "visible": vm != "continue" });
    }
    panic!("tables input {:?}", input);
}

fn eval_fields(input: &Value) -> Value {
    if let Some(result) = input.get("result").and_then(|v| v.as_str()) {
        return json!({ "text": result });
    }
    if let Some(pieces) = input.get("pieces").and_then(|v| v.as_array()) {
        let mut mode = false;
        let mut out = String::new();
        for piece in pieces {
            let s = piece.as_str().unwrap_or("");
            match s {
                "begin" => mode = false,
                "separate" => mode = true,
                "end" => break,
                _ if s.starts_with("instr") => {}
                _ if let Some(rest) = s.strip_prefix("result:") => {
                    if mode {
                        out.push_str(rest);
                    }
                }
                _ => {}
            }
        }
        return json!({ "text": out });
    }
    panic!("fields input {:?}", input);
}

fn eval_numbering(input: &Value) -> Value {
    if input.get("baseStart").is_some() {
        let base = input["baseStart"].as_u64().unwrap();
        let display = input
            .get("overrideStart")
            .and_then(|v| v.as_u64())
            .unwrap_or(base);
        return json!({ "display": display });
    }
    if let Some(level) = input.get("levelAttr").and_then(|v| v.as_u64()) {
        return json!({ "ilvl": level - 1 });
    }
    if let Some(n) = input.get("counter").and_then(|v| v.as_u64()) {
        return json!({ "value": n, "next": n + 1 });
    }
    panic!("numbering input {:?}", input);
}

pub fn reference_evaluate(suite: &str, input: &Value) -> Value {
    match suite {
        "units" => eval_units(input),
        "opc" => eval_opc(input),
        "style-resolution" => eval_style(input),
        "tables" => eval_tables(input),
        "fields" => eval_fields(input),
        "numbering" => eval_numbering(input),
        other => panic!("unknown suite {other}"),
    }
}

pub fn run_suite(path: &Path) -> Result<usize, Box<dyn std::error::Error>> {
    let suite: Suite = serde_json::from_str(&fs::read_to_string(path)?)?;
    let mut fails = 0;
    for case in &suite.cases {
        let got = reference_evaluate(&suite.suite, &case.input);
        if got != case.expected {
            eprintln!("FAIL {}: expected {:?} got {:?}", case.id, case.expected, got);
            fails += 1;
        }
    }
    Ok(fails)
}