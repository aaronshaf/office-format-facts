use office_format_facts_harness::run_suite;
use std::path::PathBuf;

fn main() {
    let root = PathBuf::from(env!("CARGO_MANIFEST_DIR"))
        .join("../..")
        .join("conformance");
    let mut total = 0usize;
    for name in ["units.json", "opc.json", "style-resolution.json"] {
        let path = root.join(name);
        match run_suite(&path) {
            Ok(n) => total += n,
            Err(e) => {
                eprintln!("error {:?}: {}", path, e);
                std::process::exit(2);
            }
        }
    }
    if total > 0 {
        eprintln!("{total} failures (expected with stub — wire your viewer here)");
        std::process::exit(1);
    }
}