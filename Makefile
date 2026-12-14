.PHONY: check-all generate fetch-specs validate-json lean alloy similarity conformance hooks help

help:
	@echo "Targets:"
	@echo "  check-all      Run full local verification (same as tools/check-all)"
	@echo "  generate       Regenerate FactsGenerated, inventory, conformance JSON, corpus"
	@echo "  fetch-specs    Download upstream specs into spec-cache/gate-text"
	@echo "  validate-json  JSON Schema validation for facts/"
	@echo "  lean           Build formal/lean library"
	@echo "  alloy          Run formal/alloy models"
	@echo "  similarity     Similarity gate (needs fetch-specs)"
	@echo "  conformance    Run conformance/ vectors against reference interpreter"
	@echo "  hooks          Enable .githooks/pre-commit (staged checks)"

check-all:
	bash tools/check-all

generate:
	python3 tools/facts_to_lean.py
	if [[ -f tools/facts_to_pages.py ]]; then python3 tools/facts_to_pages.py; fi
	cd formal/lean && lake exe exportConformance
	if [[ -f tools/alloy_to_corpus.py ]]; then python3 tools/alloy_to_corpus.py; fi
	if [[ -f tools/build_corpus_table.py ]]; then python3 tools/build_corpus_table.py; fi
	if [[ -f tools/build_corpus_extended.py ]]; then python3 tools/build_corpus_extended.py; fi

fetch-specs:
	python3 tools/fetch_specs.py

validate-json:
	python3 tools/validate_facts.py

lean:
	cd formal/lean && lake build

alloy:
	bash tools/run_alloy.sh

similarity: fetch-specs
	python3 tools/similarity_gate.py

conformance:
	python3 tools/run_conformance_check.py

hooks:
	chmod +x .githooks/pre-commit tools/pre-commit-staged.sh
	git config core.hooksPath .githooks
	@echo "core.hooksPath set to .githooks (pre-commit runs staged checks)"