//! Stub harness: load conformance vectors and run against a viewer implementation.
use serde::Deserialize;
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
    pub input: serde_json::Value,
    pub expected: serde_json::Value,
}

/// Replace with your viewer's parser/resolver.
pub fn stub_evaluate(_suite: &str, input: &serde_json::Value) -> serde_json::Value {
    input.clone()
}

pub fn run_suite(path: &Path) -> Result<usize, Box<dyn std::error::Error>> {
    let suite: Suite = serde_json::from_str(&fs::read_to_string(path)?)?;
    let mut fails = 0;
    for case in &suite.cases {
        let got = stub_evaluate(&suite.suite, &case.input);
        if got != case.expected {
            eprintln!("FAIL {}: expected {:?} got {:?}", case.id, case.expected, got);
            fails += 1;
        }
    }
    Ok(fails)
}