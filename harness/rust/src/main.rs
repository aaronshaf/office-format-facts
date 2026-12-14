use office_format_facts_harness::{run_suite, SUITE_FILES};
use std::path::PathBuf;

fn main() {
    let root = PathBuf::from(env!("CARGO_MANIFEST_DIR"))
        .join("../..")
        .join("conformance");
    let mut total = 0usize;
    for name in SUITE_FILES {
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
        eprintln!("{total} conformance failures");
        std::process::exit(1);
    }
    println!("harness: all reference conformance cases passed");
}