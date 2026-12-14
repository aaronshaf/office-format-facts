#!/usr/bin/env python3
"""Generate formal/lean/OfficeFormatFacts/FactsGenerated.lean from facts JSON."""
from __future__ import annotations

import glob
import json
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT = os.path.join(ROOT, "formal", "lean", "OfficeFormatFacts", "FactsGenerated.lean")


def main() -> None:
    tokens_true: list[str] = []
    tokens_false: list[str] = []
    fact_ids: list[str] = []
    for path in sorted(glob.glob(os.path.join(ROOT, "facts", "*.json"))):
        if path.endswith("facts.schema.json"):
            continue
        data = json.load(open(path, encoding="utf-8"))
        for f in data.get("facts", []):
            fact_ids.append(f["id"])
            if f.get("id") == "wml.onoff.lexical":
                v = f.get("value", {})
                tokens_true = v.get("true", [])
                tokens_false = v.get("false", [])
    body = """/-
  AUTO-GENERATED from facts/*.json — do not edit by hand.
  Regenerate: make generate
-/
import OfficeFormatFacts.Units

namespace OfficeFormatFacts.FactsGenerated

open OfficeFormatFacts.Units

"""
    body += f"def factIds : List String := {json.dumps(fact_ids)}\n\n"
    body += f"def onOffTrueTokens : List String := {json.dumps(tokens_true)}\n"
    body += f"def onOffFalseTokens : List String := {json.dumps(tokens_false)}\n\n"
    body += "def onOffLexicalComplete : Bool :=\n"
    body += f"  onOffTrueTokens.length = {len(tokens_true)} ∧ onOffFalseTokens.length = {len(tokens_false)}\n\n"
    body += "theorem onOff_lexical_count : onOffLexicalComplete := by decide\n\n"
    body += (
        "theorem onOff_true_tokens_valid :\n"
        "    onOffTrueTokens.all (fun s => parseOnOff s == some true) = true := by decide\n\n"
    )
    body += (
        "theorem onOff_false_tokens_valid :\n"
        "    onOffFalseTokens.all (fun s => parseOnOff s == some false) = true := by decide\n\n"
    )
    body += (
        "theorem factIds_unique : factIds.length == factIds.eraseDups.length := by native_decide\n\n"
    )
    body += "end OfficeFormatFacts.FactsGenerated\n"
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(body)
    print(f"wrote {OUT}")


if __name__ == "__main__":
    main()