/-
  AUTO-GENERATED from facts/*.json — do not edit by hand.
  Regenerate: make generate
-/
import OfficeFormatFacts.Units

namespace OfficeFormatFacts.FactsGenerated

open OfficeFormatFacts.Units

def factIds : List String := ["odf.field.simple", "odf.field.sequence", "odf.field.sequence-decl", "odf.field.user", "odf.field.nesting", "odf.field.viewer", "odf.list.structure", "odf.list-item", "odf.list-level-style", "odf.list.continue", "odf.list.nesting", "odf.list.viewer", "odf.table.ns", "odf.table.children", "odf.table-column.attrs", "odf.table-row.children", "odf.table-cell.attrs", "odf.table-cell.spans", "odf.table-column.width", "odf.table-cell.content", "odf.ns.text", "odf.p.attrs", "odf.p.content", "odf.span", "odf.s", "odf.weight", "odf.style", "odf.size", "odf.style.resolution", "odf.lo.autostyles", "odf.lo.toggle-import", "opc.container", "opc.part-name.rules", "opc.content-types.override", "opc.relationships", "opc.docx.main", "opc.odf.container", "opc.odf.mimetype", "style.ooxml.order", "style.ooxml.toggle", "style.ooxml.basedOn.cycle", "style.odf.order", "style.odf.percent", "units.half-point", "units.twip", "units.emu", "units.percent-ooxml", "units.percent-odf", "units.color.hex-rgb", "units.universal-measure", "wml.fldSimple", "wml.fldChar.kinds", "wml.complexField.shape", "wml.instrText.attrs", "wml.field.nesting", "wml.field.viewer.simple", "wml.field.viewer.complex", "wml.field.locked", "wml.numbering.part", "wml.abstractNum", "wml.lvl.index", "wml.num.instance", "wml.p.numPr", "wml.lvlOverride", "wml.lvl.start", "wml.lvlRestart", "wml.numRestart", "wml.numbering.viewer", "wml.ns", "wml.p.children", "wml.p.attrs", "wml.r.children", "wml.t.space", "wml.b.type", "wml.onoff.lexical", "wml.b.scope", "wml.sz.unit", "wml.sz.lexical", "wml.szCs.independent", "wml.toggle.xor", "wml.default.size", "wml.tbl.children", "wml.tblGrid.children", "wml.gridCol.w", "wml.tr.children", "wml.tc.children", "wml.tc.gridSpan", "wml.tc.vMerge", "wml.tc.vMerge.viewer", "wml.tc.hMerge", "wml.tc.tcW", "wml.tbl.width.layout"]

def onOffTrueTokens : List String := ["true", "1", "on"]
def onOffFalseTokens : List String := ["false", "0", "off"]

def onOffLexicalComplete : Bool :=
  onOffTrueTokens.length = 3 ∧ onOffFalseTokens.length = 3

theorem onOff_lexical_count : onOffLexicalComplete := by decide

theorem onOff_true_tokens_valid :
    onOffTrueTokens.all (fun s => parseOnOff s == some true) = true := by decide

theorem onOff_false_tokens_valid :
    onOffFalseTokens.all (fun s => parseOnOff s == some false) = true := by decide

theorem factIds_unique : factIds.length == factIds.eraseDups.length := by decide

end OfficeFormatFacts.FactsGenerated
