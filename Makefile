.PHONY: check-all check-fast tools-build generate fetch-specs validate-json lean alloy similarity conformance fuzz visual-baselines hooks help

TSC := ./harness/typescript/node_modules/.bin/tsc

help:
	@echo "Targets:"
	@echo "  check-all      Run full local verification (same as tools/check-all)"
	@echo "  check-fast     Selective fast checks for working-tree changes (pre-commit)"
	@echo "  tools-build    Compile tools/src/*.ts into tools/dist/"
	@echo "  generate       Regenerate FactsGenerated, inventory, conformance JSON, corpus"
	@echo "  fetch-specs    Download upstream specs into spec-cache/gate-text"
	@echo "  validate-json  JSON Schema validation for facts/, mappings/, pages/"
	@echo "  lean           Build formal/lean library"
	@echo "  alloy          Run formal/alloy models"
	@echo "  similarity     Similarity gate (needs fetch-specs)"
	@echo "  conformance    Run Rust & TypeScript conformance harnesses"
	@echo "  fuzz           Seeded property fuzzing + TS/Python/Rust differential (post-merge CI)"
	@echo "  visual-baselines  Compare corpus render fingerprints (needs LibreOffice + poppler)"
	@echo "  hooks          Enable .githooks/pre-commit (staged checks)"

check-all:
	bash tools/check-all

check-fast:
	bash tools/pre-commit-staged.sh --working-tree

tools-build:
	@if [ ! -x "$(TSC)" ]; then npm --prefix harness/typescript install --silent; fi
	"$(TSC)" -p tools/tsconfig.json

generate: tools-build
	node tools/dist/facts-to-lean.js
	cd formal/lean && lake exe exportConformance
	node tools/dist/alloy-to-corpus.js
	node tools/dist/build-corpus-table.js
	node tools/dist/build-corpus-extended.js
	node tools/dist/build-corpus-office.js
	node tools/dist/build-corpus-pdf.js
	node tools/dist/export-bundle.js
	node tools/dist/facts-to-pages.js

fetch-specs: tools-build
	node tools/dist/fetch-specs.js

validate-json: tools-build
	node tools/dist/validate-facts.js

lean:
	cd formal/lean && lake build

alloy:
	bash tools/run_alloy.sh

similarity: fetch-specs
	node tools/dist/similarity-gate.js

conformance:
	bash tools/run_harness_stubs.sh

fuzz:
	bash tools/run-fuzz.sh

visual-baselines: tools-build
	node tools/dist/corpus-visual-baselines.js --check

hooks:
	chmod +x .githooks/pre-commit tools/pre-commit-staged.sh
	git config core.hooksPath .githooks
	@echo "core.hooksPath set to .githooks (pre-commit runs staged checks)"
