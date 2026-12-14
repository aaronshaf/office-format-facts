import OfficeFormatFacts.Units
import OfficeFormatFacts.OPC
import OfficeFormatFacts.StyleResolution
import OfficeFormatFacts.Mapping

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
  let root := System.FilePath.mk "../../conformance"
  IO.FS.createDirAll root
  IO.FS.writeFile (root / "units.json") units
  IO.FS.writeFile (root / "opc.json") opc
  IO.FS.writeFile (root / "style-resolution.json") style
  IO.println "wrote conformance/units.json, opc.json, style-resolution.json"