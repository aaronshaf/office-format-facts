import OfficeFormatFacts.Units
import OfficeFormatFacts.OPC
import OfficeFormatFacts.StyleResolution
import OfficeFormatFacts.Mapping
import OfficeFormatFacts.Tables
import OfficeFormatFacts.Fields
import OfficeFormatFacts.Numbering

def main : IO Unit := do
  let units :=
"{\n  \"suite\": \"units\",\n  \"license\": \"CC0-1.0\",\n  \"source\": \"formal/lean reference model\",\n  \"cases\": [\n" ++
"    {\"id\":\"halfPoints-21\",\"input\":{\"halfPoints\":21},\"expected\":{\"points\":10.5}},\n" ++
"    {\"id\":\"onoff-true\",\"input\":{\"token\":\"on\"},\"expected\":{\"bool\":true}},\n" ++
"    {\"id\":\"onoff-false\",\"input\":{\"token\":\"off\"},\"expected\":{\"bool\":false}},\n" ++
"    {\"id\":\"twips-240\",\"input\":{\"twips\":240},\"expected\":{\"points\":12}}\n" ++
"  ]\n}"
  let opc :=
"{\n  \"suite\": \"opc\",\n  \"license\": \"CC0-1.0\",\n  \"source\": \"formal/lean reference model\",\n  \"cases\": [\n" ++
"    {\"id\":\"part-valid-main\",\"input\":{\"partName\":\"/word/document.xml\"},\"expected\":{\"valid\":true}},\n" ++
"    {\"id\":\"part-invalid-double-slash\",\"input\":{\"partName\":\"/word//document.xml\"},\"expected\":{\"valid\":false}},\n" ++
"    {\"id\":\"rels-unique\",\"input\":{\"ids\":[\"rId1\",\"rId2\"]},\"expected\":{\"uniqueIds\":true}}\n" ++
"  ]\n}"
  let style :=
"{\n  \"suite\": \"style-resolution\",\n  \"license\": \"CC0-1.0\",\n  \"source\": \"formal/lean reference model\",\n  \"cases\": [\n" ++
"    {\"id\":\"toggle-cancel\",\"input\":{\"paraBold\":true,\"charBold\":true},\"expected\":{\"bold\":false}},\n" ++
"    {\"id\":\"toggle-para-only\",\"input\":{\"paraBold\":true,\"charBold\":false},\"expected\":{\"bold\":true}},\n" ++
"    {\"id\":\"direct-wins\",\"input\":{\"paraBold\":true,\"charBold\":true,\"directBold\":false},\"expected\":{\"bold\":false}}\n" ++
"  ]\n}"
  let tables :=
"{\n  \"suite\": \"tables\",\n  \"license\": \"CC0-1.0\",\n  \"source\": \"formal/lean reference model\",\n  \"cases\": [\n" ++
"    {\"id\":\"grid-span-default\",\"input\":{\"gridSpan\":0},\"expected\":{\"cols\":1}},\n" ++
"    {\"id\":\"row-slots\",\"input\":{\"spans\":[1,2,1]},\"expected\":{\"slots\":4}},\n" ++
"    {\"id\":\"vmerge-hidden\",\"input\":{\"vMerge\":\"continue\"},\"expected\":{\"visible\":false}}\n" ++
"  ]\n}"
  let fields :=
"{\n  \"suite\": \"fields\",\n  \"license\": \"CC0-1.0\",\n  \"source\": \"formal/lean reference model\",\n  \"cases\": [\n" ++
"    {\"id\":\"simple-result\",\"input\":{\"instr\":\"PAGE\",\"result\":\"3\"},\"expected\":{\"text\":\"3\"}},\n" ++
"    {\"id\":\"complex-display\",\"input\":{\"pieces\":[\"begin\",\"instr\",\"separate\",\"result:1\",\"end\"]},\"expected\":{\"text\":\"1\"}}\n" ++
"  ]\n}"
  let numbering :=
"{\n  \"suite\": \"numbering\",\n  \"license\": \"CC0-1.0\",\n  \"source\": \"formal/lean reference model\",\n  \"cases\": [\n" ++
"    {\"id\":\"override-start\",\"input\":{\"baseStart\":1,\"overrideStart\":5},\"expected\":{\"display\":5}},\n" ++
"    {\"id\":\"odf-level-index\",\"input\":{\"levelAttr\":3},\"expected\":{\"ilvl\":2}},\n" ++
"    {\"id\":\"bump\",\"input\":{\"counter\":2},\"expected\":{\"value\":2,\"next\":3}}\n" ++
"  ]\n}"
  let root := System.FilePath.mk "../../conformance"
  IO.FS.createDirAll root
  IO.FS.writeFile (root / "units.json") units
  IO.FS.writeFile (root / "opc.json") opc
  IO.FS.writeFile (root / "style-resolution.json") style
  IO.FS.writeFile (root / "tables.json") tables
  IO.FS.writeFile (root / "fields.json") fields
  IO.FS.writeFile (root / "numbering.json") numbering
  IO.println "wrote conformance/*.json"