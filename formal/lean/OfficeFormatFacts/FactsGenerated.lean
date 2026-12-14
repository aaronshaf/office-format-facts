/-
  AUTO-GENERATED from facts/*.json — do not edit by hand.
  Regenerate: make generate
-/
namespace OfficeFormatFacts.FactsGenerated

def factIds : List String := ["odf.ns.text", "odf.p.attrs", "odf.p.content", "odf.span", "odf.s", "odf.weight", "odf.style", "odf.size", "odf.style.resolution", "odf.lo.autostyles", "odf.lo.toggle-import", "opc.container", "opc.part-name.rules", "opc.content-types.override", "opc.relationships", "opc.docx.main", "opc.odf.container", "opc.odf.mimetype", "style.ooxml.order", "style.ooxml.toggle", "style.ooxml.basedOn.cycle", "style.odf.order", "style.odf.percent", "units.half-point", "units.twip", "units.emu", "units.percent-ooxml", "units.percent-odf", "units.color.hex-rgb", "units.universal-measure", "wml.ns", "wml.p.children", "wml.p.attrs", "wml.r.children", "wml.t.space", "wml.b.type", "wml.onoff.lexical", "wml.b.scope", "wml.sz.unit", "wml.sz.lexical", "wml.szCs.independent", "wml.toggle.xor", "wml.default.size"]

def onOffTrueTokens : List String := ["true", "1", "on"]
def onOffFalseTokens : List String := ["false", "0", "off"]

def onOffLexicalComplete : Bool :=
  onOffTrueTokens.length = 3 ∧ onOffFalseTokens.length = 3

theorem onOff_lexical_count : onOffLexicalComplete := by decide

end OfficeFormatFacts.FactsGenerated
