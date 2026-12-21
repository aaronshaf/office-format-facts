import OfficeFormatFacts.IworkIwa
import OfficeFormatFacts.Units
import OfficeFormatFacts.OPC
import OfficeFormatFacts.StyleResolution
import OfficeFormatFacts.Mapping
import OfficeFormatFacts.Tables
import OfficeFormatFacts.Fields
import OfficeFormatFacts.Numbering
import OfficeFormatFacts.PageLayout
import OfficeFormatFacts.ParagraphLayout
import OfficeFormatFacts.LinksNotes
import OfficeFormatFacts.Drawings
import OfficeFormatFacts.DecorationsBorders
import OfficeFormatFacts.RevisionsComments
import OfficeFormatFacts.TabsBreaks
import OfficeFormatFacts.FontsScripts
import OfficeFormatFacts.ColumnsBidiSdt
import OfficeFormatFacts.Spreadsheets
import OfficeFormatFacts.Presentations
import OfficeFormatFacts.AdvancedTables
import OfficeFormatFacts.SettingsMetadata
import OfficeFormatFacts.SpreadsheetFormats
import OfficeFormatFacts.DrawingTransforms
import OfficeFormatFacts.Charts
import OfficeFormatFacts.MathEquations
import OfficeFormatFacts.SecurityPackaging
import OfficeFormatFacts.ThemeColors
import OfficeFormatFacts.MarkupCompat
import OfficeFormatFacts.SpreadsheetTablesFilters
import OfficeFormatFacts.FormulaSemantics
import OfficeFormatFacts.PresentationTransitions
import OfficeFormatFacts.SpreadsheetValidation
import OfficeFormatFacts.PresentationTextLayout
import OfficeFormatFacts.PivotTables
import OfficeFormatFacts.FormControls
import OfficeFormatFacts.SpreadsheetViewsOutlines
import OfficeFormatFacts.PresentationCommentsShows
import OfficeFormatFacts.SpreadsheetPageSetup
import OfficeFormatFacts.ConnectorsLines
import OfficeFormatFacts.PdfSyntaxXref
import OfficeFormatFacts.PdfPagesBoxes
import OfficeFormatFacts.PdfGraphicsCtm
import OfficeFormatFacts.PdfFontsSecurity
import OfficeFormatFacts.PdfPatternsOcgSig
import OfficeFormatFacts.PdfPathsExtGState
import OfficeFormatFacts.PdfInteractiveStructure
import OfficeFormatFacts.PdfCryptoAndFilters
import OfficeFormatFacts.PdfDocFormatting
import OfficeFormatFacts.PdfShadingAndComposition
import OfficeFormatFacts.PdfColorAndProducers
import OfficeFormatFacts.PresentationVisualsMedia
import OfficeFormatFacts.PresentationMastersAnim
import OfficeFormatFacts.PdfArchivalAndForms
import OfficeFormatFacts.PdfViewerEdgeCases
import OfficeFormatFacts.PdfImageAndFunctions
import OfficeFormatFacts.VmlMetafiles
import OfficeFormatFacts.DmlGuidesEffects
import OfficeFormatFacts.WmlModern

open OfficeFormatFacts.Units
open OfficeFormatFacts.OPC
open OfficeFormatFacts.StyleResolution
open OfficeFormatFacts.Mapping
open OfficeFormatFacts.Tables
open OfficeFormatFacts.Fields
open OfficeFormatFacts.Numbering
open OfficeFormatFacts.PageLayout
open OfficeFormatFacts.ParagraphLayout
open OfficeFormatFacts.LinksNotes
open OfficeFormatFacts.Drawings
open OfficeFormatFacts.DecorationsBorders
open OfficeFormatFacts.RevisionsComments
open OfficeFormatFacts.TabsBreaks
open OfficeFormatFacts.FontsScripts
open OfficeFormatFacts.ColumnsBidiSdt
open OfficeFormatFacts.Spreadsheets
open OfficeFormatFacts.Presentations
open OfficeFormatFacts.AdvancedTables
open OfficeFormatFacts.SettingsMetadata
open OfficeFormatFacts.SpreadsheetFormats
open OfficeFormatFacts.DrawingTransforms
open OfficeFormatFacts.Charts
open OfficeFormatFacts.MathEquations
open OfficeFormatFacts.SecurityPackaging
open OfficeFormatFacts.ThemeColors
open OfficeFormatFacts.MarkupCompat
open OfficeFormatFacts.SpreadsheetTablesFilters
open OfficeFormatFacts.FormulaSemantics
open OfficeFormatFacts.PresentationTransitions
open OfficeFormatFacts.SpreadsheetValidation
open OfficeFormatFacts.PresentationTextLayout
open OfficeFormatFacts.PivotTables
open OfficeFormatFacts.FormControls
open OfficeFormatFacts.SpreadsheetViewsOutlines
open OfficeFormatFacts.PresentationCommentsShows
open OfficeFormatFacts.SpreadsheetPageSetup
open OfficeFormatFacts.ConnectorsLines
open OfficeFormatFacts.PdfSyntaxXref
open OfficeFormatFacts.PdfPagesBoxes
open OfficeFormatFacts.PdfGraphicsCtm
open OfficeFormatFacts.PdfFontsSecurity
open OfficeFormatFacts.PdfPatternsOcgSig
open OfficeFormatFacts.PdfPathsExtGState
open OfficeFormatFacts.PdfInteractiveStructure
open OfficeFormatFacts.PdfCryptoAndFilters
open OfficeFormatFacts.PdfDocFormatting
open OfficeFormatFacts.PdfShadingAndComposition
open OfficeFormatFacts.PdfColorAndProducers
open OfficeFormatFacts.PresentationVisualsMedia
open OfficeFormatFacts.PresentationMastersAnim
open OfficeFormatFacts.PdfArchivalAndForms
open OfficeFormatFacts.PdfViewerEdgeCases
open OfficeFormatFacts.PdfImageAndFunctions
open OfficeFormatFacts.VmlMetafiles
open OfficeFormatFacts.DmlGuidesEffects
open OfficeFormatFacts.WmlModern
open OfficeFormatFacts.IworkIwa

def jsonEsc (s : String) : String :=
  s.foldl
    (fun acc c =>
      if c == '\\' then acc ++ "\\\\"
      else if c == '"' then acc ++ "\\\""
      else if c == '\n' then acc ++ "\\n"
      else acc.push c)
    ""

def jsonStr (s : String) : String := "\"" ++ jsonEsc s ++ "\""

def jsonBool (b : Bool) : String := if b then "true" else "false"

def jsonOptBool (o : Option Bool) : String :=
  match o with
  | some b => jsonBool b
  | none => "null"

def jsonOptNat (o : Option Nat) : String :=
  match o with
  | some n => toString n
  | none => "null"

def jsonOptStr (o : Option String) : String :=
  match o with
  | some s => jsonStr s
  | none => "null"

def jsonStrList (xs : List String) : String :=
  "[" ++ String.intercalate "," (xs.map jsonStr) ++ "]"

def parseComplexPieces (raw : List String) : List ComplexPiece :=
  raw.foldl
    (fun acc s =>
      if s == "begin" then acc ++ [.marker .begin]
      else if s == "separate" then acc ++ [.marker .separate]
      else if s == "end" then acc ++ [.marker .end]
      else if s.startsWith "instr" then acc ++ [.hiddenInstr s]
      else if s.startsWith "result:" then acc ++ [.resultText (s.drop 7).toString]
      else acc)
    []

def header (suite : String) : String :=
  "{\n  \"suite\": " ++ jsonStr suite ++
  ",\n  \"source\": \"formal/lean reference model\",\n  \"cases\": [\n"

def footer : String := "  ]\n}\n"

def unitsCases : String :=
  let hp21 := halfPointsToDecimalStr 21
  let hp24 := halfPointsToDecimalStr 24
  let tw240 := twipsToDecimalStr 240
  let tw30 := twipsToDecimalStr 30
  "    {\"id\":\"halfPoints-21\",\"input\":{\"halfPoints\":21},\"expected\":{\"points\":" ++ hp21 ++ "}},\n" ++
  "    {\"id\":\"halfPoints-24\",\"input\":{\"halfPoints\":24},\"expected\":{\"points\":" ++ hp24 ++ "}},\n" ++
  "    {\"id\":\"twips-240\",\"input\":{\"twips\":240},\"expected\":{\"points\":" ++ tw240 ++ "}},\n" ++
  "    {\"id\":\"twips-30\",\"input\":{\"twips\":30},\"expected\":{\"points\":" ++ tw30 ++ "}},\n" ++
  "    {\"id\":\"onoff-true\",\"input\":{\"token\":" ++ jsonStr "on" ++ "},\"expected\":{\"bool\":" ++ jsonBool (Option.get! (parseOnOff "on")) ++ "}},\n" ++
  "    {\"id\":\"onoff-false\",\"input\":{\"token\":" ++ jsonStr "off" ++ "},\"expected\":{\"bool\":" ++ jsonBool (Option.get! (parseOnOff "off")) ++ "}},\n" ++
  "    {\"id\":\"onoff-invalid\",\"input\":{\"token\":" ++ jsonStr "maybe" ++ "},\"expected\":{\"bool\":" ++ jsonOptBool (parseOnOff "maybe") ++ "}},\n" ++
  "    {\"id\":\"dml-angle-90deg\",\"input\":{\"dmlAngle\":5400000},\"expected\":{\"degrees\":" ++ toString (dmlAngleToDegFloor 5400000) ++ "}},\n" ++
  "    {\"id\":\"dml-fixed-pct-50\",\"input\":{\"dmlFixedPct\":50000},\"expected\":{\"percent\":" ++ toString (dmlFixedPctToPctFloor 50000) ++ "}},\n" ++
  "    {\"id\":\"wml-tbl-width-pct-5000\",\"input\":{\"wmlTblWidthType\":\"pct\",\"wmlTblW\":5000},\"expected\":{\"unit\":" ++ jsonStr (wmlTblWidthResolve "pct" 5000).1 ++ ",\"value\":" ++ (wmlTblWidthResolve "pct" 5000).2 ++ "}},\n" ++
  "    {\"id\":\"wml-tbl-width-dxa-240\",\"input\":{\"wmlTblWidthType\":\"dxa\",\"wmlTblW\":240},\"expected\":{\"unit\":" ++ jsonStr (wmlTblWidthResolve "dxa" 240).1 ++ ",\"value\":" ++ (wmlTblWidthResolve "dxa" 240).2 ++ "}},\n" ++
  "    {\"id\":\"odf-rel-star-1-of-4\",\"input\":{\"starWeight\":1,\"starTotal\":4},\"expected\":{\"percent\":" ++ toString (odfStarSharePct 1 4) ++ "}}\n"

def opcCases : String :=
  let equiv := partNamesEquivalent "/Word/Document.xml" "/word/document.xml"
  let u1 := uniqueIds [{ id := "rId1", relType := "t", target := "a" }, { id := "rId2", relType := "t", target := "b" }]
  let u2 := uniqueIds [{ id := "rId1", relType := "t", target := "a" }, { id := "rId1", relType := "t", target := "b" }]
  let ctOv := resolveContentType
    { defaults := [("xml", "application/xml")], overrides := [("/Word/Document.xml", "application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml")] }
    "/word/document.xml"
  let ctRels := resolveContentType
    { defaults := [("rels", "application/vnd.openxmlformats-package.relationships+xml")], overrides := [] }
    "/_rels/.rels"
  "    {\"id\":\"part-valid-main\",\"input\":{\"partName\":" ++ jsonStr "/word/document.xml" ++ "},\"expected\":{\"valid\":" ++ jsonBool (isValidPartName "/word/document.xml") ++ "}},\n" ++
  "    {\"id\":\"part-invalid-double-slash\",\"input\":{\"partName\":" ++ jsonStr "/word//document.xml" ++ "},\"expected\":{\"valid\":" ++ jsonBool (isValidPartName "/word//document.xml") ++ "}},\n" ++
  "    {\"id\":\"part-invalid-trailing-slash\",\"input\":{\"partName\":" ++ jsonStr "/word/" ++ "},\"expected\":{\"valid\":" ++ jsonBool (isValidPartName "/word/") ++ "}},\n" ++
  "    {\"id\":\"part-invalid-trailing-dot\",\"input\":{\"partName\":" ++ jsonStr "/word/doc." ++ "},\"expected\":{\"valid\":" ++ jsonBool (isValidPartName "/word/doc.") ++ "}},\n" ++
  "    {\"id\":\"part-invalid-backslash\",\"input\":{\"partName\":" ++ jsonStr "/word/a\\b.xml" ++ "},\"expected\":{\"valid\":" ++ jsonBool (isValidPartName "/word/a\\b.xml") ++ "}},\n" ++
  "    {\"id\":\"part-invalid-space\",\"input\":{\"partName\":" ++ jsonStr "/word/a b.xml" ++ "},\"expected\":{\"valid\":" ++ jsonBool (isValidPartName "/word/a b.xml") ++ "}},\n" ++
  "    {\"id\":\"part-invalid-pct-slash\",\"input\":{\"partName\":" ++ jsonStr "/word/a%2Fb.xml" ++ "},\"expected\":{\"valid\":" ++ jsonBool (isValidPartName "/word/a%2Fb.xml") ++ "}},\n" ++
  "    {\"id\":\"part-equiv-case\",\"input\":{\"partA\":" ++ jsonStr "/Word/Document.xml" ++ ",\"partB\":" ++ jsonStr "/word/document.xml" ++ "},\"expected\":{\"equivalent\":" ++ jsonBool equiv ++ "}},\n" ++
  "    {\"id\":\"rels-unique\",\"input\":{\"ids\":[\"rId1\",\"rId2\"]},\"expected\":{\"uniqueIds\":" ++ jsonBool u1 ++ "}},\n" ++
  "    {\"id\":\"rels-duplicate\",\"input\":{\"ids\":[\"rId1\",\"rId1\"]},\"expected\":{\"uniqueIds\":" ++ jsonBool u2 ++ "}},\n" ++
  "    {\"id\":\"ct-override-beats-default\",\"input\":{\"contentTypes\":{\"defaults\":[[\"xml\",\"application/xml\"]],\"overrides\":[[\"/Word/Document.xml\",\"application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml\"]]},\"part\":\"/word/document.xml\"},\"expected\":{\"contentType\":" ++ jsonOptStr ctOv ++ "}},\n" ++
  "    {\"id\":\"ct-default-dotfile-rels\",\"input\":{\"contentTypes\":{\"defaults\":[[\"rels\",\"application/vnd.openxmlformats-package.relationships+xml\"]],\"overrides\":[]},\"part\":\"/_rels/.rels\"},\"expected\":{\"contentType\":" ++ jsonOptStr ctRels ++ "}}\n"

def styleCases : String :=
  let r1 := resolveRun 22 { pStyle := { b := some true }, cStyle := { b := some true }, direct := {}, text := "" }
  let r2 := resolveRun 22 { pStyle := { b := some true }, cStyle := { b := some false }, direct := {}, text := "" }
  let r3 := resolveRun 22 { pStyle := { b := some true }, cStyle := { b := some true }, direct := { b := some false }, text := "" }
  let cycleBold := (resolveChain cycleStyleTable "A").b.getD false
  let missingParent : StyleTable :=
    [("A", { basedOn := some "Z", props := { b := some true } })]
  let missingBold := (resolveChain missingParent "A").b.getD false
  let inherited : StyleTable :=
    [("A", { basedOn := none, props := { b := some true } }),
     ("B", { basedOn := some "A", props := {} })]
  let inheritedBold := (resolveChain inherited "B").b.getD false
  let togBCs := isToggleProperty "w:bCs"
  let togDstrike := isToggleProperty "w:dstrike"
  let odfPct150 := resolveOdfPercentFontSize 12 150
  let linkRun := resolveLinkedStyleRole true true
  let linkPara := resolveLinkedStyleRole false true
  "    {\"id\":\"toggle-cancel\",\"input\":{\"paraBold\":true,\"charBold\":true},\"expected\":{\"bold\":" ++ jsonBool r1.fmt.bold ++ "}},\n" ++
  "    {\"id\":\"toggle-para-only\",\"input\":{\"paraBold\":true,\"charBold\":false},\"expected\":{\"bold\":" ++ jsonBool r2.fmt.bold ++ "}},\n" ++
  "    {\"id\":\"direct-wins\",\"input\":{\"paraBold\":true,\"charBold\":true,\"directBold\":false},\"expected\":{\"bold\":" ++ jsonBool r3.fmt.bold ++ "}},\n" ++
  "    {\"id\":\"basedOn-cycle\",\"input\":{\"styles\":[{\"id\":\"A\",\"basedOn\":\"B\",\"bold\":true},{\"id\":\"B\",\"basedOn\":\"A\",\"bold\":true}],\"targetStyle\":\"A\"},\"expected\":{\"bold\":" ++ jsonBool cycleBold ++ "}},\n" ++
  "    {\"id\":\"basedOn-missing-parent\",\"input\":{\"styles\":[{\"id\":\"A\",\"basedOn\":\"Z\",\"bold\":true}],\"targetStyle\":\"A\"},\"expected\":{\"bold\":" ++ jsonBool missingBold ++ "}},\n" ++
  "    {\"id\":\"basedOn-inherit\",\"input\":{\"styles\":[{\"id\":\"A\",\"bold\":true},{\"id\":\"B\",\"basedOn\":\"A\"}],\"targetStyle\":\"B\"},\"expected\":{\"bold\":" ++ jsonBool inheritedBold ++ "}},\n" ++
  "    {\"id\":\"toggle-prop-bCs-true\",\"input\":{\"toggleProp\":\"w:bCs\"},\"expected\":{\"isToggle\":" ++ jsonBool togBCs ++ "}},\n" ++
  "    {\"id\":\"toggle-prop-dstrike-false\",\"input\":{\"toggleProp\":\"w:dstrike\"},\"expected\":{\"isToggle\":" ++ jsonBool togDstrike ++ "}},\n" ++
  "    {\"id\":\"odf-percent-font-size-150\",\"input\":{\"parentPt\":12,\"percent\":150},\"expected\":{\"fontSizePt\":" ++ toString odfPct150 ++ "}},\n" ++
  "    {\"id\":\"linked-style-run-context\",\"input\":{\"isRunContext\":true,\"hasLinkedChar\":true},\"expected\":{\"role\":" ++ jsonStr linkRun ++ "}},\n" ++
  "    {\"id\":\"linked-style-para-context\",\"input\":{\"isRunContext\":false,\"hasLinkedChar\":true},\"expected\":{\"role\":" ++ jsonStr linkPara ++ "}}\n"

def tablesCases : String :=
  let gs := gridSpanCols 0
  let slots := rowColumnSlots [1, 2, 1]
  let vc := cellVisible (vMergeFromAttr (some "continue"))
  let vo := cellVisible (vMergeFromAttr none)
  let vr := cellVisible (vMergeFromAttr (some "restart"))
  let effSlots := effectiveRowSlots 1 [2, 1] 1
  let bpsFull := tblWidthPctToBps 5000
  let bpsHalf := tblWidthPctToBps 2500
  let covTrue := odfCoveredCellHidden true
  let covFalse := odfCoveredCellHidden false
  "    {\"id\":\"grid-span-default\",\"input\":{\"gridSpan\":0},\"expected\":{\"cols\":" ++ toString gs ++ "}},\n" ++
  "    {\"id\":\"row-slots\",\"input\":{\"spans\":[1,2,1]},\"expected\":{\"slots\":" ++ toString slots ++ "}},\n" ++
  "    {\"id\":\"vmerge-continue\",\"input\":{\"vMerge\":" ++ jsonStr "continue" ++ "},\"expected\":{\"visible\":" ++ jsonBool vc ++ "}},\n" ++
  "    {\"id\":\"vmerge-omitted-attr\",\"input\":{\"vMerge\":null},\"expected\":{\"visible\":" ++ jsonBool vo ++ "}},\n" ++
  "    {\"id\":\"vmerge-restart\",\"input\":{\"vMerge\":" ++ jsonStr "restart" ++ "},\"expected\":{\"visible\":" ++ jsonBool vr ++ "}},\n" ++
  "    {\"id\":\"row-slots-grid-before-after\",\"input\":{\"gridBefore\":1,\"spans\":[2,1],\"gridAfter\":1},\"expected\":{\"slots\":" ++ toString effSlots ++ "}},\n" ++
  "    {\"id\":\"tbl-width-pct-100\",\"input\":{\"pctFiftieths\":5000},\"expected\":{\"basisPoints\":" ++ toString bpsFull ++ "}},\n" ++
  "    {\"id\":\"tbl-width-pct-50\",\"input\":{\"pctFiftieths\":2500},\"expected\":{\"basisPoints\":" ++ toString bpsHalf ++ "}},\n" ++
  "    {\"id\":\"odf-covered-cell-hidden\",\"input\":{\"coveredCell\":true},\"expected\":{\"hidden\":" ++ jsonBool covTrue ++ "}},\n" ++
  "    {\"id\":\"odf-normal-cell-visible\",\"input\":{\"coveredCell\":false},\"expected\":{\"hidden\":" ++ jsonBool covFalse ++ "}}\n"

def fieldsCases : String :=
  let nestedInstr := complexDisplayText nestedInInstrPieces
  let nestedResult := complexDisplayText nestedInResultPieces
  let simple := simpleFieldDisplay "3" "PAGE"
  let flatJson := parseComplexPieces ["begin", "instr", "separate", "result:1", "end"]
  let orphanEnd := complexDisplayText (parseComplexPieces ["end", "begin", "instr", "separate", "result:b", "end"])
  let refDirty := fieldDirtyRefresh true false false
  let refLocked := fieldDirtyRefresh true true true
  let odfFixed := odfFieldFixedRefresh true
  let childLink := isSimpleFieldChildAllowed "w:hyperlink"
  let childPara := isSimpleFieldChildAllowed "w:p"
  "    {\"id\":\"simple-result\",\"input\":{\"instr\":" ++ jsonStr "PAGE" ++ ",\"result\":" ++ jsonStr "3" ++ "},\"expected\":{\"text\":" ++ jsonStr simple ++ "}},\n" ++
  "    {\"id\":\"complex-display\",\"input\":{\"pieces\":[\"begin\",\"instr\",\"separate\",\"result:1\",\"end\"]},\"expected\":{\"text\":" ++ jsonStr (complexDisplayText flatJson) ++ "}},\n" ++
  "    {\"id\":\"complex-nested-in-instr\",\"input\":{\"pieces\":[\"begin\",\"instr\",\"begin\",\"instr\",\"separate\",\"result:inner\",\"end\",\"separate\",\"result:outer\",\"end\"]},\"expected\":{\"text\":" ++ jsonStr nestedInstr ++ "}},\n" ++
  "    {\"id\":\"complex-nested-in-result\",\"input\":{\"pieces\":[\"begin\",\"instr\",\"separate\",\"result:A\",\"begin\",\"instr\",\"separate\",\"result:B\",\"end\",\"result:C\",\"end\"]},\"expected\":{\"text\":" ++ jsonStr nestedResult ++ "}},\n" ++
  "    {\"id\":\"complex-orphan-end\",\"input\":{\"pieces\":[\"end\",\"begin\",\"instr\",\"separate\",\"result:b\",\"end\"]},\"expected\":{\"text\":" ++ jsonStr orphanEnd ++ "}},\n" ++
  "    {\"id\":\"field-dirty-triggers-refresh\",\"input\":{\"dirty\":true,\"locked\":false,\"updateFields\":false},\"expected\":{\"refresh\":" ++ jsonBool refDirty ++ "}},\n" ++
  "    {\"id\":\"field-locked-blocks-refresh\",\"input\":{\"dirty\":true,\"locked\":true,\"updateFields\":true},\"expected\":{\"refresh\":" ++ jsonBool refLocked ++ "}},\n" ++
  "    {\"id\":\"odf-fixed-blocks-refresh\",\"input\":{\"odfFixed\":true},\"expected\":{\"refresh\":" ++ jsonBool odfFixed ++ "}},\n" ++
  "    {\"id\":\"fldSimple-allows-hyperlink\",\"input\":{\"simpleChildTag\":\"w:hyperlink\"},\"expected\":{\"allowed\":" ++ jsonBool childLink ++ "}},\n" ++
  "    {\"id\":\"fldSimple-rejects-paragraph\",\"input\":{\"simpleChildTag\":\"w:p\"},\"expected\":{\"allowed\":" ++ jsonBool childPara ++ "}}\n"

def numberingCases : String :=
  let d5 := resolveStart 1 (some 5)
  let d0 := resolveStart 1 (some 0)
  let ilvl := odfLevelIndex 3
  let ilvl0 := odfLevelIndex 0
  let (c', v) := bump { next := 2 }
  let cIlvl := clampIlvl 12
  let supZero := isNumZeroSuppressed 0
  let supOne := isNumZeroSuppressed 1
  let contList := odfContinuePrecedence true false
  let contFlag := odfContinuePrecedence false true
  "    {\"id\":\"override-start\",\"input\":{\"baseStart\":1,\"overrideStart\":5},\"expected\":{\"display\":" ++ toString d5 ++ "}},\n" ++
  "    {\"id\":\"override-start-zero\",\"input\":{\"baseStart\":1,\"overrideStart\":0},\"expected\":{\"display\":" ++ toString d0 ++ "}},\n" ++
  "    {\"id\":\"odf-level-index\",\"input\":{\"levelAttr\":3},\"expected\":{\"ilvl\":" ++ toString ilvl ++ "}},\n" ++
  "    {\"id\":\"odf-level-index-zero\",\"input\":{\"levelAttr\":0},\"expected\":{\"ilvl\":" ++ toString ilvl0 ++ "}},\n" ++
  "    {\"id\":\"bump\",\"input\":{\"counter\":2},\"expected\":{\"value\":" ++ toString v ++ ",\"next\":" ++ toString c'.next ++ "}},\n" ++
  "    {\"id\":\"clamp-ilvl-ceiling\",\"input\":{\"rawIlvl\":12},\"expected\":{\"ilvl\":" ++ toString cIlvl ++ "}},\n" ++
  "    {\"id\":\"numid-zero-suppressed\",\"input\":{\"numId\":0},\"expected\":{\"suppressed\":" ++ jsonBool supZero ++ "}},\n" ++
  "    {\"id\":\"numid-positive-active\",\"input\":{\"numId\":1},\"expected\":{\"suppressed\":" ++ jsonBool supOne ++ "}},\n" ++
  "    {\"id\":\"odf-continue-list-precedence\",\"input\":{\"hasContinueList\":true,\"continueNumbering\":false},\"expected\":{\"mode\":" ++ jsonStr contList ++ "}},\n" ++
  "    {\"id\":\"odf-continue-flag-fallback\",\"input\":{\"hasContinueList\":false,\"continueNumbering\":true},\"expected\":{\"mode\":" ++ jsonStr contFlag ++ "}}\n"

def pageLayoutCases : String :=
  let letter : PageBox :=
    { widthTwips := 12240, heightTwips := 15840, marginLeft := 1440, marginRight := 1440, marginTop := 1440, marginBottom := 1440 }
  let land : PageBox :=
    { widthTwips := 15840, heightTwips := 12240, marginLeft := 1080, marginRight := 1080, marginTop := 1440, marginBottom := 1440 }
  let clamped : PageBox :=
    { widthTwips := 2000, heightTwips := 2000, marginLeft := 1500, marginRight := 1500, marginTop := 1000, marginBottom := 1000 }
  let sFirst := headerSlotName (selectHeaderSlot true true true false)
  let sEven := headerSlotName (selectHeaderSlot true true false true)
  let sNoEven := headerSlotName (selectHeaderSlot false false false true)
  let inherited := resolveSectionHeader [{ hasDefault := true }, { hasFirst := true }] 1 .default
  let puMirrored := odfPageUsageAllowsSide "mirrored" false
  let puLeftRight := odfPageUsageAllowsSide "left" true
  let effLeft := effectiveLeftMargin true true 1440 1080
  let breakCont := sectionForcesBreak "continuous"
  "    {\"id\":\"content-box-letter\",\"input\":{\"widthTwips\":12240,\"heightTwips\":15840,\"marginLeft\":1440,\"marginRight\":1440,\"marginTop\":1440,\"marginBottom\":1440},\"expected\":{\"widthTwips\":" ++ toString (contentWidth letter) ++ ",\"heightTwips\":" ++ toString (contentHeight letter) ++ "}},\n" ++
  "    {\"id\":\"content-box-landscape\",\"input\":{\"widthTwips\":15840,\"heightTwips\":12240,\"marginLeft\":1080,\"marginRight\":1080,\"marginTop\":1440,\"marginBottom\":1440},\"expected\":{\"widthTwips\":" ++ toString (contentWidth land) ++ ",\"heightTwips\":" ++ toString (contentHeight land) ++ "}},\n" ++
  "    {\"id\":\"content-box-clamped\",\"input\":{\"widthTwips\":2000,\"heightTwips\":2000,\"marginLeft\":1500,\"marginRight\":1500,\"marginTop\":1000,\"marginBottom\":1000},\"expected\":{\"widthTwips\":" ++ toString (contentWidth clamped) ++ ",\"heightTwips\":" ++ toString (contentHeight clamped) ++ "}},\n" ++
  "    {\"id\":\"slot-titlepg-first\",\"input\":{\"evenAndOdd\":true,\"titlePg\":true,\"isFirstPage\":true,\"isEvenPage\":false},\"expected\":{\"slot\":" ++ jsonStr sFirst ++ "}},\n" ++
  "    {\"id\":\"slot-even-active\",\"input\":{\"evenAndOdd\":true,\"titlePg\":true,\"isFirstPage\":false,\"isEvenPage\":true},\"expected\":{\"slot\":" ++ jsonStr sEven ++ "}},\n" ++
  "    {\"id\":\"slot-even-disabled\",\"input\":{\"evenAndOdd\":false,\"titlePg\":false,\"isFirstPage\":false,\"isEvenPage\":true},\"expected\":{\"slot\":" ++ jsonStr sNoEven ++ "}},\n" ++
  "    {\"id\":\"header-inherit-prev\",\"input\":{\"sections\":[{\"hasDefault\":true},{\"hasFirst\":true}],\"sectionIndex\":1,\"slot\":\"default\"},\"expected\":{\"ownerSection\":" ++ jsonOptNat inherited ++ "}},\n" ++
  "    {\"id\":\"odf-page-usage-mirrored\",\"input\":{\"pageUsage\":\"mirrored\",\"isRightPage\":false},\"expected\":{\"allowed\":" ++ jsonBool puMirrored ++ "}},\n" ++
  "    {\"id\":\"odf-page-usage-left-blocks-right\",\"input\":{\"pageUsage\":\"left\",\"isRightPage\":true},\"expected\":{\"allowed\":" ++ jsonBool puLeftRight ++ "}},\n" ++
  "    {\"id\":\"mirror-margins-even-swaps\",\"input\":{\"mirrorMargins\":true,\"isEvenPage\":true,\"marginLeft\":1440,\"marginRight\":1080},\"expected\":{\"effectiveLeftTwips\":" ++ toString effLeft ++ "}},\n" ++
  "    {\"id\":\"section-continuous-no-break\",\"input\":{\"sectionType\":\"continuous\"},\"expected\":{\"forcesBreak\":" ++ jsonBool breakCont ++ "}},\n" ++
  "    {\"id\":\"wml-space-before-suppressed-soft-break\",\"input\":{\"isPage1\":false,\"isSoftBreak\":true,\"isPageBreakBefore\":false,\"suppressSpBfAfterPgBrk\":false},\"expected\":{\"suppressed\":" ++ jsonBool (suppressesSpaceBeforeAtPageTop false true false false) ++ "}},\n" ++
  "    {\"id\":\"wml-continuous-margin-only-same-sheet\",\"input\":{\"continuousPgSzChanged\":false},\"expected\":{\"newSheet\":" ++ jsonBool (continuousBreakForcesNewSheet false) ++ "}},\n" ++
  "    {\"id\":\"odf-empty-master-page-no-break\",\"input\":{\"odfMasterPageName\":\"\"},\"expected\":{\"forcesBreak\":" ++ jsonBool (odfMasterPageForcesBreak (some "")) ++ "}},\n" ++
  "    {\"id\":\"odf-header-dynamic-spacing-true\",\"input\":{\"marginTop\":1134,\"minHeight\":284,\"contentHeight\":400,\"gap\":284,\"dynamicSpacing\":true},\"expected\":{\"bodyOffsetTwips\":" ++ toString (odfHeaderBodyOffsetTwips 1134 284 400 284 true) ++ "}},\n" ++
  "    {\"id\":\"odf-header-dynamic-spacing-false\",\"input\":{\"marginTop\":1134,\"minHeight\":284,\"contentHeight\":400,\"gap\":284,\"dynamicSpacing\":false},\"expected\":{\"bodyOffsetTwips\":" ++ toString (odfHeaderBodyOffsetTwips 1134 284 400 284 false) ++ "}},\n" ++
  "    {\"id\":\"wml-soft-overflow-empty-absorbed\",\"input\":{\"isSoftBreak\":true,\"isEmpty\":true,\"hasSpace\":false,\"hasPageBreakBefore\":false},\"expected\":{\"absorbed\":" ++ jsonBool (absorbsTrailingEmptyAtSoftBreak true true false false) ++ "}},\n" ++
  "    {\"id\":\"hdr-floating-frame-zero-flow\",\"input\":{\"hdrIsFloating\":true,\"hdrTrailingEmptyAfterTable\":false,\"hdrContentPts\":48},\"expected\":{\"flowPts\":" ++ toString (headerFooterFlowContributionPts true false 48) ++ "}},\n" ++
  "    {\"id\":\"hdr-trailing-empty-after-tbl-zero-flow\",\"input\":{\"hdrIsFloating\":false,\"hdrTrailingEmptyAfterTable\":true,\"hdrContentPts\":12},\"expected\":{\"flowPts\":" ++ toString (headerFooterFlowContributionPts false true 12) ++ "}},\n" ++
  "    {\"id\":\"odf-tile-origin-center-plus-25pct\",\"input\":{\"containerMilli\":1000,\"tileMilli\":200,\"refFracPct\":50,\"offsetPct\":25},\"expected\":{\"originMilli\":" ++ toString (odfTileOriginMilli 1000 200 50 25) ++ "}},\n" ++
  "    {\"id\":\"odf-master-outline-layout-only\",\"input\":{\"odfMasterPresClass\":\"outline\"},\"expected\":{\"layoutOnly\":" ++ jsonBool (isOdfMasterLayoutOnlyPlaceholder "outline") ++ "}},\n" ++
  "    {\"id\":\"wml-section-start-preserves-space-before\",\"input\":{\"isDocPage1\":false,\"isSectionStart\":true,\"isSoftWrap\":false},\"expected\":{\"preserved\":" ++ jsonBool (wmlSpacingBeforePreservedAtBreak false true false) ++ "}},\n" ++
  "    {\"id\":\"wml-pbdr-outset-4pt-plus-1pt\",\"input\":{\"pBdrSpacePt\":4,\"pBdrSzEighthPt\":8},\"expected\":{\"outsetEighthPt\":" ++ toString (pBdrOutsetEighthPt 4 8) ++ "}}\n"

def paragraphLayoutCases : String :=
  let iFirst := firstLineOffsetTwips 720 360 0
  let iHang := firstLineOffsetTwips 720 0 360
  let iBeats := firstLineOffsetTwips 720 400 360
  let lAuto := lineAutoPercent 360
  let gCollapse := ooxmlParaGapTwips 240 120 false
  let gCtx := ooxmlParaGapTwips 240 120 true
  let gOdf := odfParaGapTwips 240 120 false
  let jcBoth := (wmlJcToAlign "both").map alignName
  let lrValid := isValidLineRule "atLeast"
  let wcDef := effectiveWidowControl none
  let lhAtLeast := effectiveLineHeightTwips "atLeast" 240 300
  let snapOn := snapLineHeightToGrid 250 360 true
  let snapOff := snapLineHeightToGrid 250 360 false
  let odfNorm := odfEffectiveLineHeight "normal" 0 400 80 240
  let odfAtLeast := odfEffectiveLineHeight "none" 0 400 80 240
  let dmlRed := dmlEffectiveLinePct 120000 20000
  let taMid := wmlTextAlignToOdf "center"
  let inlAuto := wmlAutoLineWithInlineObj 240 480 600
  let inlSmall := wmlAutoLineWithInlineObj 240 360 100
  let exBase := wmlExactBaselineY 280 50
  let empPara := emptyParaLineHeight 22 240
  let empPara15 := emptyParaLineHeight 24 360
  let pdfVis := pdfVisualLineHeightPts 750 250 12
  "    {\"id\":\"indent-first-line\",\"input\":{\"left\":720,\"firstLine\":360,\"hanging\":0},\"expected\":{\"firstLineX\":" ++ toString iFirst ++ "}},\n" ++
  "    {\"id\":\"indent-hanging\",\"input\":{\"left\":720,\"firstLine\":0,\"hanging\":360},\"expected\":{\"firstLineX\":" ++ toString iHang ++ "}},\n" ++
  "    {\"id\":\"indent-hanging-beats-firstline\",\"input\":{\"left\":720,\"firstLine\":400,\"hanging\":360},\"expected\":{\"firstLineX\":" ++ toString iBeats ++ "}},\n" ++
  "    {\"id\":\"line-auto-360\",\"input\":{\"line\":360,\"lineRule\":\"auto\"},\"expected\":{\"percent\":" ++ toString lAuto ++ "}},\n" ++
  "    {\"id\":\"line-exact-280\",\"input\":{\"line\":280,\"lineRule\":\"exact\"},\"expected\":{\"twips\":280}},\n" ++
  "    {\"id\":\"gap-ooxml-collapse\",\"input\":{\"model\":\"ooxml\",\"afterPrev\":240,\"beforeCurr\":120,\"contextual\":false},\"expected\":{\"gapTwips\":" ++ toString gCollapse ++ "}},\n" ++
  "    {\"id\":\"gap-contextual-zero\",\"input\":{\"model\":\"ooxml\",\"afterPrev\":240,\"beforeCurr\":120,\"contextual\":true},\"expected\":{\"gapTwips\":" ++ toString gCtx ++ "}},\n" ++
  "    {\"id\":\"gap-odf-additive\",\"input\":{\"model\":\"odf\",\"afterPrev\":240,\"beforeCurr\":120,\"contextual\":false},\"expected\":{\"gapTwips\":" ++ toString gOdf ++ "}},\n" ++
  "    {\"id\":\"jc-both-to-justify\",\"input\":{\"wmlJc\":\"both\"},\"expected\":{\"align\":" ++ jsonOptStr jcBoth ++ "}},\n" ++
  "    {\"id\":\"line-rule-atLeast-valid\",\"input\":{\"checkLineRule\":\"atLeast\"},\"expected\":{\"valid\":" ++ jsonBool lrValid ++ "}},\n" ++
  "    {\"id\":\"widow-control-default-true\",\"input\":{\"widowControl\":null},\"expected\":{\"enabled\":" ++ jsonBool wcDef ++ "}},\n" ++
  "    {\"id\":\"line-height-atLeast-grows\",\"input\":{\"heightRule\":\"atLeast\",\"lineVal\":240,\"contentTwips\":300},\"expected\":{\"heightTwips\":" ++ toString lhAtLeast ++ "}},\n" ++
  "    {\"id\":\"line-height-snap-to-grid-on\",\"input\":{\"lineHeightTwips\":250,\"gridPitchTwips\":360,\"snapEnabled\":true},\"expected\":{\"heightTwips\":" ++ toString snapOn ++ "}},\n" ++
  "    {\"id\":\"line-height-snap-to-grid-off\",\"input\":{\"lineHeightTwips\":250,\"gridPitchTwips\":360,\"snapEnabled\":false},\"expected\":{\"heightTwips\":" ++ toString snapOff ++ "}},\n" ++
  "    {\"id\":\"odf-line-height-normal-ignores-atLeast\",\"input\":{\"odfFoKind\":\"normal\",\"foVal\":0,\"atLeastVal\":400,\"extraSpacing\":80,\"contentTwips\":240},\"expected\":{\"heightTwips\":" ++ toString odfNorm ++ "}},\n" ++
  "    {\"id\":\"odf-line-height-atLeast-floor\",\"input\":{\"odfFoKind\":\"none\",\"foVal\":0,\"atLeastVal\":400,\"extraSpacing\":80,\"contentTwips\":240},\"expected\":{\"heightTwips\":" ++ toString odfAtLeast ++ "}},\n" ++
  "    {\"id\":\"dml-lnSpc-autofit-reduction\",\"input\":{\"spcPct\":120000,\"lnSpcReduction\":20000},\"expected\":{\"effectivePct\":" ++ toString dmlRed ++ "}},\n" ++
  "    {\"id\":\"wml-textAlignment-center-to-middle\",\"input\":{\"wmlTextAlign\":\"center\"},\"expected\":{\"odfVerticalAlign\":" ++ jsonOptStr taMid ++ "}},\n" ++
  "    {\"id\":\"wml-auto-inline-obj-not-doubled\",\"input\":{\"textHeightTwips\":240,\"line240\":480,\"inlineObjTwips\":600},\"expected\":{\"heightTwips\":" ++ toString inlAuto ++ "}},\n" ++
  "    {\"id\":\"wml-auto-small-inline-uses-text\",\"input\":{\"textHeightTwips\":240,\"line240\":360,\"inlineObjTwips\":100},\"expected\":{\"heightTwips\":" ++ toString inlSmall ++ "}},\n" ++
  "    {\"id\":\"wml-exact-baseline-offset\",\"input\":{\"exactTwips\":280,\"descentTwips\":50},\"expected\":{\"baselineY\":" ++ toString exBase ++ "}},\n" ++
  "    {\"id\":\"wml-empty-para-11pt-single\",\"input\":{\"pMarkFontHalfPts\":22,\"line240\":240},\"expected\":{\"heightTwips\":" ++ toString empPara ++ "}},\n" ++
  "    {\"id\":\"wml-empty-para-12pt-oneAndHalf\",\"input\":{\"pMarkFontHalfPts\":24,\"line240\":360},\"expected\":{\"heightTwips\":" ++ toString empPara15 ++ "}},\n" ++
  "    {\"id\":\"pdf-visual-line-height-12pt\",\"input\":{\"ascentThousandths\":750,\"descentAbsThousandths\":250,\"fontSizePts\":12},\"expected\":{\"heightPts\":" ++ toString pdfVis ++ "}}\n"

def linksNotesCases : String :=
  let extOnly := resolveHyperlink (some "https://example.org/docs") none
  let anchOnly := resolveHyperlink none (some "TargetSection")
  let extAndAnch := resolveHyperlink (some "https://example.org/docs") (some "TargetSection")
  let internalBm := isInternalBookmark "_GoBack"
  let sepNote := isRealNote (some "separator")
  let normNote := isRealNote none
  let nextPage := nextNoteNumber .eachPage true false 1 4
  let odfChap := odfNoteRestartToWml "chapter"
  let customMark := noteUsesCustomMark (some "*")
  let posValid := isValidFootnotePos "beneathText"
  let posInvalid := isValidFootnotePos "margin"
  let sup8pt := footnoteSuperscriptMilliPt 16
  "    {\"id\":\"link-external-only\",\"input\":{\"relTarget\":\"https://example.org/docs\",\"anchor\":null},\"expected\":{\"href\":" ++ jsonOptStr extOnly ++ "}},\n" ++
  "    {\"id\":\"link-anchor-only\",\"input\":{\"relTarget\":null,\"anchor\":\"TargetSection\"},\"expected\":{\"href\":" ++ jsonOptStr anchOnly ++ "}},\n" ++
  "    {\"id\":\"link-external-and-anchor\",\"input\":{\"relTarget\":\"https://example.org/docs\",\"anchor\":\"TargetSection\"},\"expected\":{\"href\":" ++ jsonOptStr extAndAnch ++ "}},\n" ++
  "    {\"id\":\"bookmark-internal-underscore\",\"input\":{\"bookmarkName\":\"_GoBack\"},\"expected\":{\"internal\":" ++ jsonBool internalBm ++ "}},\n" ++
  "    {\"id\":\"note-separator-filtered\",\"input\":{\"noteType\":\"separator\"},\"expected\":{\"visible\":" ++ jsonBool sepNote ++ "}},\n" ++
  "    {\"id\":\"note-normal-included\",\"input\":{\"noteType\":null},\"expected\":{\"visible\":" ++ jsonBool normNote ++ "}},\n" ++
  "    {\"id\":\"note-restart-each-page\",\"input\":{\"restart\":\"eachPage\",\"newPage\":true,\"newSect\":false,\"startAt\":1,\"current\":4},\"expected\":{\"next\":" ++ toString nextPage ++ "}},\n" ++
  "    {\"id\":\"odf-note-restart-chapter\",\"input\":{\"odfRestart\":\"chapter\"},\"expected\":{\"wmlRestart\":" ++ jsonOptStr odfChap ++ "}},\n" ++
  "    {\"id\":\"note-custom-mark-star\",\"input\":{\"customMark\":\"*\"},\"expected\":{\"custom\":" ++ jsonBool customMark ++ "}},\n" ++
  "    {\"id\":\"footnote-pos-beneathText-valid\",\"input\":{\"footnotePos\":\"beneathText\"},\"expected\":{\"valid\":" ++ jsonBool posValid ++ "}},\n" ++
  "    {\"id\":\"footnote-pos-margin-invalid\",\"input\":{\"footnotePos\":\"margin\"},\"expected\":{\"valid\":" ++ jsonBool posInvalid ++ "}},\n" ++
  "    {\"id\":\"footnote-superscript-8pt-note-run\",\"input\":{\"noteRunHps\":16},\"expected\":{\"milliPt\":" ++ toString sup8pt ++ "}}\n"

def drawingsCases : String :=
  let pxInch := emuToPxFloor OfficeFormatFacts.Drawings.EMU_PER_INCH 96
  let pxHalf := emuToPxFloor 457200 96
  let crop25 := croppedExtent 1000 25000 0
  let cropClamp := croppedExtent 1000 60000 50000
  let wrapOdf := wmlWrapToOdf "wrapSquare"
  let anchOdf := wmlDrawingAnchorToOdf "inline"
  let wrapBig := odfWrapAllowsSideText "biggest"
  let layerBehind := wmlAnchorLayer true
  let fbOle := odfFrameFallbackKind false true true
  let fbImg := odfFrameFallbackKind false false true
  "    {\"id\":\"emu-inch-96dpi\",\"input\":{\"emu\":914400,\"dpi\":96},\"expected\":{\"px\":" ++ toString pxInch ++ "}},\n" ++
  "    {\"id\":\"emu-half-inch-96dpi\",\"input\":{\"emu\":457200,\"dpi\":96},\"expected\":{\"px\":" ++ toString pxHalf ++ "}},\n" ++
  "    {\"id\":\"crop-left-25pct\",\"input\":{\"total\":1000,\"leftPct1000\":25000,\"rightPct1000\":0},\"expected\":{\"extent\":" ++ toString crop25 ++ "}},\n" ++
  "    {\"id\":\"crop-over-100pct-clamped\",\"input\":{\"total\":1000,\"leftPct1000\":60000,\"rightPct1000\":50000},\"expected\":{\"extent\":" ++ toString cropClamp ++ "}},\n" ++
  "    {\"id\":\"wrap-square-to-parallel\",\"input\":{\"wmlWrap\":\"wrapSquare\"},\"expected\":{\"odfWrap\":" ++ jsonOptStr wrapOdf ++ "}},\n" ++
  "    {\"id\":\"anchor-inline-to-as-char\",\"input\":{\"wmlAnchor\":\"inline\"},\"expected\":{\"odfAnchor\":" ++ jsonOptStr anchOdf ++ "}},\n" ++
  "    {\"id\":\"odf-wrap-biggest-side-text\",\"input\":{\"odfWrapMode\":\"biggest\"},\"expected\":{\"allowsSideText\":" ++ jsonBool wrapBig ++ "}},\n" ++
  "    {\"id\":\"wml-anchor-behind-doc\",\"input\":{\"behindDoc\":true},\"expected\":{\"layer\":" ++ jsonStr layerBehind ++ "}},\n" ++
  "    {\"id\":\"odf-frame-fallback-ole\",\"input\":{\"hasObj\":false,\"hasOle\":true,\"hasImage\":true},\"expected\":{\"kind\":" ++ jsonStr fbOle ++ "}},\n" ++
  "    {\"id\":\"odf-frame-fallback-image\",\"input\":{\"hasObj\":false,\"hasOle\":false,\"hasImage\":true},\"expected\":{\"kind\":" ++ jsonStr fbImg ++ "}},\n" ++
  "    {\"id\":\"wmf-placeable-magic-valid\",\"input\":{\"wmfMagic\":2596720087},\"expected\":{\"valid\":" ++ jsonBool (isWmfPlaceableMagic 0x9AC6CDD7) ++ "}},\n" ++
  "    {\"id\":\"wmf-extent-1440-inch-twips\",\"input\":{\"wmfLo\":0,\"wmfHi\":2880,\"wmfInch\":1440},\"expected\":{\"twips\":" ++ toString (wmfExtentTwips 0 2880 1440) ++ "}},\n" ++
  "    {\"id\":\"wmf-mapmode-7-isotropic\",\"input\":{\"wmfMapMode\":7},\"expected\":{\"isotropic\":" ++ jsonBool (wmfIsIsotropicMapMode 7) ++ "}}\n"

def decorationsBordersCases : String :=
  let c0 := clampBorderEighths 0
  let cLow := clampBorderEighths 1
  let cHigh := clampBorderEighths 120
  let ePt := eighthsPtToDecimalStr 12
  let colAuto := normalizeOoxmlColor "auto"
  let colHex := normalizeOoxmlColor "a1b2c3"
  let bg := resolveRunBg (some "yellow") (some "cccccc")
  let bNil := resolveBorderEdge (some "single") (some "nil")
  let vSup := wmlVertAlignToOdf "superscript"
  let ulOk := isValidUnderlineStyle "wavyDouble"
  let shdSolid := shdEffectiveFill "solid" (some "EEEEEE") (some "112233")
  let shdNil := shdEffectiveFill "nil" (some "EEEEEE") (some "112233")
  "    {\"id\":\"border-clamp-zero\",\"input\":{\"borderEighths\":0},\"expected\":{\"eighths\":" ++ toString c0 ++ "}},\n" ++
  "    {\"id\":\"border-clamp-low\",\"input\":{\"borderEighths\":1},\"expected\":{\"eighths\":" ++ toString cLow ++ "}},\n" ++
  "    {\"id\":\"border-clamp-high\",\"input\":{\"borderEighths\":120},\"expected\":{\"eighths\":" ++ toString cHigh ++ "}},\n" ++
  "    {\"id\":\"border-eighths-12\",\"input\":{\"eighthsToPt\":12},\"expected\":{\"points\":" ++ ePt ++ "}},\n" ++
  "    {\"id\":\"color-auto-none\",\"input\":{\"ooxmlColor\":\"auto\"},\"expected\":{\"css\":" ++ jsonOptStr colAuto ++ "}},\n" ++
  "    {\"id\":\"color-hex-upper\",\"input\":{\"ooxmlColor\":\"a1b2c3\"},\"expected\":{\"css\":" ++ jsonOptStr colHex ++ "}},\n" ++
  "    {\"id\":\"bg-highlight-beats-shd\",\"input\":{\"highlight\":\"yellow\",\"shdFill\":\"cccccc\"},\"expected\":{\"bg\":" ++ jsonOptStr bg ++ "}},\n" ++
  "    {\"id\":\"border-nil-overrides\",\"input\":{\"inheritedBorder\":\"single\",\"directBorder\":\"nil\"},\"expected\":{\"border\":" ++ jsonOptStr bNil ++ "}},\n" ++
  "    {\"id\":\"vertalign-super\",\"input\":{\"wmlVertAlign\":\"superscript\"},\"expected\":{\"odfTextPosition\":" ++ jsonOptStr vSup ++ "}},\n" ++
  "    {\"id\":\"underline-wavyDouble-valid\",\"input\":{\"underlineStyle\":\"wavyDouble\"},\"expected\":{\"valid\":" ++ jsonBool ulOk ++ "}},\n" ++
  "    {\"id\":\"shd-solid-uses-color\",\"input\":{\"shdVal\":\"solid\",\"shdFillHex\":\"EEEEEE\",\"shdColorHex\":\"112233\"},\"expected\":{\"css\":" ++ jsonOptStr shdSolid ++ "}},\n" ++
  "    {\"id\":\"shd-nil-clears\",\"input\":{\"shdVal\":\"nil\",\"shdFillHex\":\"EEEEEE\",\"shdColorHex\":\"112233\"},\"expected\":{\"css\":" ++ jsonOptStr shdNil ++ "}}\n"

def revisionsCommentsCases : String :=
  let sample : List RevisionPiece := [.plain "Keep ", .del "old ", .ins "new"]
  let tFinal := renderRevisions .final sample
  let tOrig := renderRevisions .original sample
  let tAll := renderRevisions .allMarkup sample
  let pOk := commentRangeBalanced [1, 2] [2, 1] 2
  let pBad := commentRangeBalanced [1] [] 1
  let trDefault := odfTrackChangesActive none
  let trOff := odfTrackChangesActive (some false)
  let cDone := commentThreadResolved (some true)
  let mvToFinal := revisionChangeVisible "final" "moveTo"
  let mvFromFinal := revisionChangeVisible "final" "moveFrom"
  let piecesJson := "[{\"kind\":\"plain\",\"text\":\"Keep \"},{\"kind\":\"del\",\"text\":\"old \"},{\"kind\":\"ins\",\"text\":\"new\"}]"
  "    {\"id\":\"rev-final-view\",\"input\":{\"mode\":\"final\",\"pieces\":" ++ piecesJson ++ "},\"expected\":{\"text\":" ++ jsonStr tFinal ++ "}},\n" ++
  "    {\"id\":\"rev-original-view\",\"input\":{\"mode\":\"original\",\"pieces\":" ++ piecesJson ++ "},\"expected\":{\"text\":" ++ jsonStr tOrig ++ "}},\n" ++
  "    {\"id\":\"rev-all-markup\",\"input\":{\"mode\":\"allMarkup\",\"pieces\":" ++ piecesJson ++ "},\"expected\":{\"text\":" ++ jsonStr tAll ++ "}},\n" ++
  "    {\"id\":\"comment-range-paired\",\"input\":{\"starts\":[1,2],\"ends\":[2,1],\"cid\":2},\"expected\":{\"balanced\":" ++ jsonBool pOk ++ "}},\n" ++
  "    {\"id\":\"comment-range-unclosed\",\"input\":{\"starts\":[1],\"ends\":[],\"cid\":1},\"expected\":{\"balanced\":" ++ jsonBool pBad ++ "}},\n" ++
  "    {\"id\":\"odf-track-changes-default-true\",\"input\":{\"trackChangesAttr\":null},\"expected\":{\"active\":" ++ jsonBool trDefault ++ "}},\n" ++
  "    {\"id\":\"odf-track-changes-false\",\"input\":{\"trackChangesAttr\":false},\"expected\":{\"active\":" ++ jsonBool trOff ++ "}},\n" ++
  "    {\"id\":\"comment-resolved-true\",\"input\":{\"resolvedAttr\":true},\"expected\":{\"resolved\":" ++ jsonBool cDone ++ "}},\n" ++
  "    {\"id\":\"moveTo-visible-in-final\",\"input\":{\"viewMode\":\"final\",\"changeKind\":\"moveTo\"},\"expected\":{\"visible\":" ++ jsonBool mvToFinal ++ "}},\n" ++
  "    {\"id\":\"moveFrom-hidden-in-final\",\"input\":{\"viewMode\":\"final\",\"changeKind\":\"moveFrom\"},\"expected\":{\"visible\":" ++ jsonBool mvFromFinal ++ "}}\n"

def tabsBreaksCases : String :=
  let t1 := nextTabStop (effectiveTabStops [720] [] [1440]) 720 800
  let t2 := nextTabStop (effectiveTabStops [720] [720] [1800]) 720 500
  let t3 := nextTabStop (effectiveTabStops [] [] []) 720 800
  let t4 := nextTabStop (effectiveTabStops [720] [] []) 720 720
  let s0 := odfSpaceCount none
  let s3 := odfSpaceCount (some 3)
  let bk := wmlBreakKind none
  let skipBar := tabStopSkipsBar "bar"
  let ldrOk := isValidTabLeader "middleDot"
  let ldrBad := isValidTabLeader "wave"
  let clrDef := wmlClearDefault none
  "    {\"id\":\"tab-custom-hit\",\"input\":{\"inherited\":[720],\"cleared\":[],\"custom\":[1440],\"defaultStep\":720,\"currentX\":800},\"expected\":{\"nextX\":" ++ toString t1 ++ "}},\n" ++
  "    {\"id\":\"tab-cleared-falls-to-custom\",\"input\":{\"inherited\":[720],\"cleared\":[720],\"custom\":[1800],\"defaultStep\":720,\"currentX\":500},\"expected\":{\"nextX\":" ++ toString t2 ++ "}},\n" ++
  "    {\"id\":\"tab-default-grid\",\"input\":{\"inherited\":[],\"cleared\":[],\"custom\":[],\"defaultStep\":720,\"currentX\":800},\"expected\":{\"nextX\":" ++ toString t3 ++ "}},\n" ++
  "    {\"id\":\"tab-exact-boundary-advances\",\"input\":{\"inherited\":[720],\"cleared\":[],\"custom\":[],\"defaultStep\":720,\"currentX\":720},\"expected\":{\"nextX\":" ++ toString t4 ++ "}},\n" ++
  "    {\"id\":\"odf-space-omitted\",\"input\":{\"odfSpaceAttr\":null},\"expected\":{\"spaces\":" ++ toString s0 ++ "}},\n" ++
  "    {\"id\":\"odf-space-count-3\",\"input\":{\"odfSpaceAttr\":3},\"expected\":{\"spaces\":" ++ toString s3 ++ "}},\n" ++
  "    {\"id\":\"wml-br-default-type\",\"input\":{\"wmlBreakType\":null},\"expected\":{\"kind\":" ++ jsonStr bk ++ "}},\n" ++
  "    {\"id\":\"tab-bar-skipped\",\"input\":{\"tabVal\":\"bar\"},\"expected\":{\"skipped\":" ++ jsonBool skipBar ++ "}},\n" ++
  "    {\"id\":\"tab-leader-middleDot-valid\",\"input\":{\"tabLeader\":\"middleDot\"},\"expected\":{\"valid\":" ++ jsonBool ldrOk ++ "}},\n" ++
  "    {\"id\":\"tab-leader-wave-invalid\",\"input\":{\"tabLeader\":\"wave\"},\"expected\":{\"valid\":" ++ jsonBool ldrBad ++ "}},\n" ++
  "    {\"id\":\"wml-clear-omitted-none\",\"input\":{\"wmlClear\":null},\"expected\":{\"clear\":" ++ jsonStr clrDef ++ "}},\n" ++
  "    {\"id\":\"tab-hanging-indent-hits-left-stop\",\"input\":{\"custom\":[9072],\"defaultStep\":720,\"leftTwips\":1134,\"hangingTwips\":425,\"currentX\":709},\"expected\":{\"nextX\":" ++ toString (nextTabWithHanging [9072] 720 1134 425 709) ++ "}}\n"

def fontsScriptsCases : String :=
  let sa := scriptSlotName (classifyCodePoint 65)
  let sh := scriptSlotName (classifyCodePoint 233)
  let se := scriptSlotName (classifyCodePoint 20013)
  let sc := scriptSlotName (classifyCodePoint 1575)
  let f1 := resolveFontSlot (some "Calibri") (some "Arial") (some "Liberation Sans")
  let f2 := resolveFontSlot none (some "Arial") (some "Liberation Sans")
  let fg := wmlFamilyToOdfGeneric "auto"
  let pitchFixed := isValidFontPitch "fixed"
  let hintAmbig := resolveHintScriptSlot true "eastAsia" "ascii"
  let hintFixed := resolveHintScriptSlot false "eastAsia" "ascii"
  let csSuffix := odfScriptAttrSuffix "cs"
  let dmlMjLt := resolveDmlThemeToken "+mj-lt" "Calibri Light" "Calibri" "Yu Gothic" "Yu Mincho" "Arial" "Times New Roman"
  let dmlLit := resolveDmlThemeToken "Georgia" "Calibri Light" "Calibri" "Yu Gothic" "Yu Mincho" "Arial" "Times New Roman"
  let (mTheme, mLit) := mergeWmlFontSlot none (some "Arial") (some "minorHAnsi") (some "Calibri")
  let odttf0 := odttfXorKeyIndex 0
  let odttf32 := odttfXorKeyIndex 32
  let kernOn := kerningEnabled 24 24
  "    {\"id\":\"script-ascii-a\",\"input\":{\"codePoint\":65},\"expected\":{\"slot\":" ++ jsonStr sa ++ "}},\n" ++
  "    {\"id\":\"script-hansi-eacute\",\"input\":{\"codePoint\":233},\"expected\":{\"slot\":" ++ jsonStr sh ++ "}},\n" ++
  "    {\"id\":\"script-eastasia-cjk\",\"input\":{\"codePoint\":20013},\"expected\":{\"slot\":" ++ jsonStr se ++ "}},\n" ++
  "    {\"id\":\"script-cs-arabic\",\"input\":{\"codePoint\":1575},\"expected\":{\"slot\":" ++ jsonStr sc ++ "}},\n" ++
  "    {\"id\":\"font-theme-wins\",\"input\":{\"themeFont\":\"Calibri\",\"literalFont\":\"Arial\",\"fallbackFont\":\"Liberation Sans\"},\"expected\":{\"font\":" ++ jsonOptStr f1 ++ "}},\n" ++
  "    {\"id\":\"font-missing-theme-fallback\",\"input\":{\"themeFont\":null,\"literalFont\":\"Arial\",\"fallbackFont\":\"Liberation Sans\"},\"expected\":{\"font\":" ++ jsonOptStr f2 ++ "}},\n" ++
  "    {\"id\":\"font-family-auto-to-system\",\"input\":{\"wmlFamily\":\"auto\"},\"expected\":{\"odfGeneric\":" ++ jsonOptStr fg ++ "}},\n" ++
  "    {\"id\":\"font-pitch-fixed-valid\",\"input\":{\"fontPitch\":\"fixed\"},\"expected\":{\"valid\":" ++ jsonBool pitchFixed ++ "}},\n" ++
  "    {\"id\":\"hint-overrides-ambiguous\",\"input\":{\"isAmbiguous\":true,\"hintSlot\":\"eastAsia\",\"baseSlot\":\"ascii\"},\"expected\":{\"slot\":" ++ jsonStr hintAmbig ++ "}},\n" ++
  "    {\"id\":\"hint-ignored-non-ambiguous\",\"input\":{\"isAmbiguous\":false,\"hintSlot\":\"eastAsia\",\"baseSlot\":\"ascii\"},\"expected\":{\"slot\":" ++ jsonStr hintFixed ++ "}},\n" ++
  "    {\"id\":\"odf-script-suffix-cs\",\"input\":{\"scriptSlot\":\"cs\"},\"expected\":{\"suffix\":" ++ jsonStr csSuffix ++ "}},\n" ++
  "    {\"id\":\"dml-theme-token-mj-lt\",\"input\":{\"dmlTypeface\":\"+mj-lt\",\"majorLt\":\"Calibri Light\",\"minorLt\":\"Calibri\",\"majorEa\":\"Yu Gothic\",\"minorEa\":\"Yu Mincho\",\"majorCs\":\"Arial\",\"minorCs\":\"Times New Roman\"},\"expected\":{\"typeface\":" ++ jsonStr dmlMjLt ++ "}},\n" ++
  "    {\"id\":\"dml-theme-token-literal\",\"input\":{\"dmlTypeface\":\"Georgia\",\"majorLt\":\"Calibri Light\",\"minorLt\":\"Calibri\",\"majorEa\":\"Yu Gothic\",\"minorEa\":\"Yu Mincho\",\"majorCs\":\"Arial\",\"minorCs\":\"Times New Roman\"},\"expected\":{\"typeface\":" ++ jsonStr dmlLit ++ "}},\n" ++
  "    {\"id\":\"wml-rfonts-literal-clears-theme\",\"input\":{\"childTheme\":null,\"childLit\":\"Arial\",\"parentTheme\":\"minorHAnsi\",\"parentLit\":\"Calibri\"},\"expected\":{\"theme\":" ++ jsonOptStr mTheme ++ ",\"literal\":" ++ jsonOptStr mLit ++ "}},\n" ++
  "    {\"id\":\"odttf-xor-key-byte-0\",\"input\":{\"odttfBytePos\":0},\"expected\":{\"keyIndex\":" ++ jsonOptNat odttf0 ++ "}},\n" ++
  "    {\"id\":\"odttf-xor-key-byte-32-none\",\"input\":{\"odttfBytePos\":32},\"expected\":{\"keyIndex\":" ++ jsonOptNat odttf32 ++ "}},\n" ++
  "    {\"id\":\"wml-kern-threshold-met\",\"input\":{\"fontHalfPts\":24,\"kernMinHalfPts\":24},\"expected\":{\"enabled\":" ++ jsonBool kernOn ++ "}},\n" ++
  "    {\"id\":\"eot-subset-0x01-raw-sfnt\",\"input\":{\"eotFlags\":1},\"expected\":{\"payloadKind\":" ++ jsonStr (classifyEotFlags 1) ++ "}},\n" ++
  "    {\"id\":\"eot-mtx-0x04-compressed\",\"input\":{\"eotFlags\":4},\"expected\":{\"payloadKind\":" ++ jsonStr (classifyEotFlags 4) ++ "}},\n" ++
  "    {\"id\":\"eot-xor-0x10000000\",\"input\":{\"eotFlags\":268435456},\"expected\":{\"payloadKind\":" ++ jsonStr (classifyEotFlags 268435456) ++ "}},\n" ++
  "    {\"id\":\"odf-font-uri-local-accepted\",\"input\":{\"odfFontUri\":\"Fonts/Foo.ttf\"},\"expected\":{\"safeLocal\":" ++ jsonBool (isSafeLocalFontUri "Fonts/Foo.ttf") ++ "}},\n" ++
  "    {\"id\":\"odf-font-uri-http-rejected\",\"input\":{\"odfFontUri\":\"https://example.com/a.ttf\"},\"expected\":{\"safeLocal\":" ++ jsonBool (isSafeLocalFontUri "https://example.com/a.ttf") ++ "}}\n"

def columnsBidiSdtCases : String :=
  let c2 := equalColumnWidthTwips 9360 2 720
  let c1 := equalColumnWidthTwips 9360 1 720
  let wm := wmlBidiToOdfWritingMode true
  let ol0 := wmlOutlineToOdfLevel 0
  let ol9 := wmlOutlineToOdfLevel 9
  let mc := selectAlternateBranch ["wml"] [("wps", "shape"), ("wml", "compat")] "plain"
  let wmSideways := isValidOdfWritingMode "sideways-lr"
  let secCond := sectionDisplayVisible "condition" false
  let colsMax := clampWmlColsCount 60
  let colsMin := clampWmlColsCount 0
  let gutUnequal := resolveColsGutterTwips false 720 (some 288)
  let colsFallback := resolveColsCount none 2
  "    {\"id\":\"cols-equal-2\",\"input\":{\"contentWidthTwips\":9360,\"numCols\":2,\"gapTwips\":720},\"expected\":{\"colWidthTwips\":" ++ toString c2 ++ "}},\n" ++
  "    {\"id\":\"cols-single-full\",\"input\":{\"contentWidthTwips\":9360,\"numCols\":1,\"gapTwips\":720},\"expected\":{\"colWidthTwips\":" ++ toString c1 ++ "}},\n" ++
  "    {\"id\":\"bidi-rtl-to-rl-tb\",\"input\":{\"wmlBidi\":true},\"expected\":{\"writingMode\":" ++ jsonStr wm ++ "}},\n" ++
  "    {\"id\":\"outline-lvl-0-to-1\",\"input\":{\"wmlOutlineLvl\":0},\"expected\":{\"odfLevel\":" ++ jsonOptNat ol0 ++ "}},\n" ++
  "    {\"id\":\"outline-lvl-9-body\",\"input\":{\"wmlOutlineLvl\":9},\"expected\":{\"odfLevel\":" ++ jsonOptNat ol9 ++ "}},\n" ++
  "    {\"id\":\"mc-fallback-when-unsupported\",\"input\":{\"supported\":[\"wml\"],\"choices\":[{\"requires\":\"wps\",\"value\":\"shape\"},{\"requires\":\"wml\",\"value\":\"compat\"}],\"fallback\":\"plain\"},\"expected\":{\"chosen\":" ++ jsonStr mc ++ "}},\n" ++
  "    {\"id\":\"odf-writing-mode-sideways-lr\",\"input\":{\"odfWritingMode\":\"sideways-lr\"},\"expected\":{\"valid\":" ++ jsonBool wmSideways ++ "}},\n" ++
  "    {\"id\":\"odf-section-condition-false\",\"input\":{\"displayMode\":\"condition\",\"condVal\":false},\"expected\":{\"visible\":" ++ jsonBool secCond ++ "}},\n" ++
  "    {\"id\":\"wml-cols-clamp-max-45\",\"input\":{\"rawCols\":60},\"expected\":{\"cols\":" ++ toString colsMax ++ "}},\n" ++
  "    {\"id\":\"wml-cols-clamp-min-1\",\"input\":{\"rawCols\":0},\"expected\":{\"cols\":" ++ toString colsMin ++ "}},\n" ++
  "    {\"id\":\"wml-cols-unequal-uses-col-space\",\"input\":{\"equalWidth\":false,\"parentSpaceTwips\":720,\"colSpaceTwips\":288},\"expected\":{\"gutterTwips\":" ++ toString gutUnequal ++ "}},\n" ++
  "    {\"id\":\"wml-cols-count-fallback-to-children\",\"input\":{\"numAttr\":null,\"colChildCount\":2},\"expected\":{\"cols\":" ++ toString colsFallback ++ "}}\n"

def spreadsheetCellsCases : String :=
  let ca := colNameToIndex "A"
  let caa := colNameToIndex "AA"
  let cxfd := colNameToIndex "XFD"
  let i27 := indexToColName 27
  let i0 := indexToColName 0
  let s1900 := serial1904To1900 100
  let fl := isFake1900LeapSerial false 60
  let sst := resolveSharedString ["Alpha", "Beta"] 1
  let ctDate := isValidCellType "d"
  let shVis := effectiveSheetState none
  let inGrid := isWithinXlsxGrid 16384 1048576
  "    {\"id\":\"col-name-A\",\"input\":{\"colName\":\"A\"},\"expected\":{\"colIndex\":" ++ jsonOptNat ca ++ "}},\n" ++
  "    {\"id\":\"col-name-AA\",\"input\":{\"colName\":\"AA\"},\"expected\":{\"colIndex\":" ++ jsonOptNat caa ++ "}},\n" ++
  "    {\"id\":\"col-name-XFD\",\"input\":{\"colName\":\"XFD\"},\"expected\":{\"colIndex\":" ++ jsonOptNat cxfd ++ "}},\n" ++
  "    {\"id\":\"col-index-27\",\"input\":{\"colIndex\":27},\"expected\":{\"colName\":" ++ jsonOptStr i27 ++ "}},\n" ++
  "    {\"id\":\"col-index-zero-none\",\"input\":{\"colIndex\":0},\"expected\":{\"colName\":" ++ jsonOptStr i0 ++ "}},\n" ++
  "    {\"id\":\"date-1904-to-1900\",\"input\":{\"serial1904\":100},\"expected\":{\"serial1900\":" ++ toString s1900 ++ "}},\n" ++
  "    {\"id\":\"date-1900-fake-leap-60\",\"input\":{\"date1904\":false,\"serial\":60},\"expected\":{\"fakeLeap\":" ++ jsonBool fl ++ "}},\n" ++
  "    {\"id\":\"sst-lookup-ok\",\"input\":{\"sst\":[\"Alpha\",\"Beta\"],\"idx\":1},\"expected\":{\"value\":" ++ jsonOptStr sst ++ "}},\n" ++
  "    {\"id\":\"cell-type-iso-date-valid\",\"input\":{\"cellType\":\"d\"},\"expected\":{\"valid\":" ++ jsonBool ctDate ++ "}},\n" ++
  "    {\"id\":\"sheet-state-default-visible\",\"input\":{\"sheetState\":null},\"expected\":{\"state\":" ++ jsonStr shVis ++ "}},\n" ++
  "    {\"id\":\"xlsx-grid-xfd-max-row\",\"input\":{\"gridCol\":16384,\"gridRow\":1048576},\"expected\":{\"inBounds\":" ++ jsonBool inGrid ++ "}}\n"

def presentationSlidesCases : String :=
  let sz := hundredthPtToPtFloor 2400
  let pSlide := resolvePlaceholder (some "S") (some "L") (some "M")
  let pLayout := resolvePlaceholder none (some "L") (some "M")
  let pMaster := resolvePlaceholder none none (some "M")
  let phTitle := pmlPhToOdfClass "ctrTitle"
  let phBody := pmlPhToOdfClass "body"
  let bgFill := resolveBgRefKind 2
  let bgBg := resolveBgRefKind 1001
  let bgNone := resolveBgRefKind 1000
  let showMaster := showMasterShapes true false
  let phHdr := isValidPlaceholderType "hdr"
  "    {\"id\":\"pml-sz-2400-to-24pt\",\"input\":{\"hundredthPt\":2400},\"expected\":{\"points\":" ++ toString sz ++ "}},\n" ++
  "    {\"id\":\"ph-slide-wins\",\"input\":{\"slideVal\":\"S\",\"layoutVal\":\"L\",\"masterVal\":\"M\"},\"expected\":{\"resolved\":" ++ jsonOptStr pSlide ++ "}},\n" ++
  "    {\"id\":\"ph-layout-fallback\",\"input\":{\"slideVal\":null,\"layoutVal\":\"L\",\"masterVal\":\"M\"},\"expected\":{\"resolved\":" ++ jsonOptStr pLayout ++ "}},\n" ++
  "    {\"id\":\"ph-master-fallback\",\"input\":{\"slideVal\":null,\"layoutVal\":null,\"masterVal\":\"M\"},\"expected\":{\"resolved\":" ++ jsonOptStr pMaster ++ "}},\n" ++
  "    {\"id\":\"ph-ctrTitle-to-title\",\"input\":{\"pmlPh\":\"ctrTitle\"},\"expected\":{\"odfClass\":" ++ jsonOptStr phTitle ++ "}},\n" ++
  "    {\"id\":\"ph-body-to-outline\",\"input\":{\"pmlPh\":\"body\"},\"expected\":{\"odfClass\":" ++ jsonOptStr phBody ++ "}},\n" ++
  "    {\"id\":\"bgRef-fillStyleLst\",\"input\":{\"bgRefIdx\":2},\"expected\":{\"list\":" ++ jsonStr bgFill ++ "}},\n" ++
  "    {\"id\":\"bgRef-bgFillStyleLst\",\"input\":{\"bgRefIdx\":1001},\"expected\":{\"list\":" ++ jsonStr bgBg ++ "}},\n" ++
  "    {\"id\":\"bgRef-thousand-none\",\"input\":{\"bgRefIdx\":1000},\"expected\":{\"list\":" ++ jsonStr bgNone ++ "}},\n" ++
  "    {\"id\":\"showMasterSp-slide-hides\",\"input\":{\"layoutShowMaster\":true,\"slideShowMaster\":false},\"expected\":{\"paintMaster\":" ++ jsonBool showMaster ++ "}},\n" ++
  "    {\"id\":\"ph-type-hdr-valid\",\"input\":{\"checkPhType\":\"hdr\"},\"expected\":{\"valid\":" ++ jsonBool phHdr ++ "}}\n"

def tablesAdvancedCases : String :=
  let bd := resolveEdgeBorder (some "double") (some "single")
  let bn := resolveEdgeBorder (some "nil") (some "single")
  let bf := resolveEdgeBorder none (some "single")
  let rhExact := resolveRowHeight "exact" 720 1200
  let rhAtLeast := resolveRowHeight "atLeast" 720 1200
  let rhAuto := resolveRowHeight "auto" 720 1200
  let hdrLead := leadingHeaderCount [true, true, false, true]
  let hdrNonLead := leadingHeaderCount [false, true]
  let band := resolveLookBandPriority false true false true false true
  let layFixed := isValidTblLayout "fixed"
  let marCell := effectiveCellMarginTwips (some 144) (some 108) 108
  let csDef := effectiveCantSplit none
  "    {\"id\":\"border-direct-wins\",\"input\":{\"cellBorder\":\"double\",\"tableBorder\":\"single\"},\"expected\":{\"resolved\":" ++ jsonOptStr bd ++ "}},\n" ++
  "    {\"id\":\"border-nil-clears\",\"input\":{\"cellBorder\":\"nil\",\"tableBorder\":\"single\"},\"expected\":{\"resolved\":" ++ jsonOptStr bn ++ "}},\n" ++
  "    {\"id\":\"border-table-fallback\",\"input\":{\"cellBorder\":null,\"tableBorder\":\"single\"},\"expected\":{\"resolved\":" ++ jsonOptStr bf ++ "}},\n" ++
  "    {\"id\":\"row-height-exact\",\"input\":{\"hRule\":\"exact\",\"specTwips\":720,\"contentTwips\":1200},\"expected\":{\"heightTwips\":" ++ toString rhExact ++ "}},\n" ++
  "    {\"id\":\"row-height-atLeast\",\"input\":{\"hRule\":\"atLeast\",\"specTwips\":720,\"contentTwips\":1200},\"expected\":{\"heightTwips\":" ++ toString rhAtLeast ++ "}},\n" ++
  "    {\"id\":\"row-height-auto\",\"input\":{\"hRule\":\"auto\",\"specTwips\":720,\"contentTwips\":1200},\"expected\":{\"heightTwips\":" ++ toString rhAuto ++ "}},\n" ++
  "    {\"id\":\"header-contiguous-prefix\",\"input\":{\"headerFlags\":[true,true,false,true]},\"expected\":{\"repeatCount\":" ++ toString hdrLead ++ "}},\n" ++
  "    {\"id\":\"header-nonleading-ignored\",\"input\":{\"headerFlags\":[false,true]},\"expected\":{\"repeatCount\":" ++ toString hdrNonLead ++ "}},\n" ++
  "    {\"id\":\"look-firstRow-band\",\"input\":{\"hasDirect\":false,\"hasFirstRow\":true,\"hasLastRow\":false,\"hasFirstCol\":true,\"hasLastCol\":false,\"hasBand\":true},\"expected\":{\"band\":" ++ jsonStr band ++ "}},\n" ++
  "    {\"id\":\"tbl-layout-fixed-valid\",\"input\":{\"tblLayout\":\"fixed\"},\"expected\":{\"valid\":" ++ jsonBool layFixed ++ "}},\n" ++
  "    {\"id\":\"cell-margin-overrides-tbl\",\"input\":{\"cellMarginTwips\":144,\"tblMarginTwips\":108,\"defaultMarginTwips\":108},\"expected\":{\"marginTwips\":" ++ toString marCell ++ "}},\n" ++
  "    {\"id\":\"cantSplit-default-false\",\"input\":{\"cantSplit\":null},\"expected\":{\"cantSplit\":" ++ jsonBool csDef ++ "}}\n"

def settingsMetadataCases : String :=
  let cDirect := resolveCascadeWithDefaults (some "Arial") (some "Times") (some "Courier") (some "Georgia") (some "Calibri")
  let cDefault := resolveCascadeWithDefaults none none none none (some "Calibri")
  let tsUnset := effectiveTabStopDefault none
  let tsZero := effectiveTabStopDefault (some 0)
  let tsCustom := effectiveTabStopDefault (some 1440)
  let cm15 := compatModeAtLeast15 15
  let cm12 := compatModeAtLeast15 12
  let zLow := zoomPercentClamped 2
  let zHigh := zoomPercentClamped 800
  let vmPrint := isValidViewMode "print"
  let vmBad := isValidViewMode "slides"
  let trDef := effectiveTrackRevisions none
  "    {\"id\":\"cascade-direct-wins\",\"input\":{\"direct\":\"Arial\",\"runStyle\":\"Times\",\"paraStyle\":\"Courier\",\"tblStyle\":\"Georgia\",\"docDefault\":\"Calibri\"},\"expected\":{\"resolved\":" ++ jsonOptStr cDirect ++ "}},\n" ++
  "    {\"id\":\"cascade-docDefault-fallback\",\"input\":{\"direct\":null,\"runStyle\":null,\"paraStyle\":null,\"tblStyle\":null,\"docDefault\":\"Calibri\"},\"expected\":{\"resolved\":" ++ jsonOptStr cDefault ++ "}},\n" ++
  "    {\"id\":\"tabstop-unset-720\",\"input\":{\"defaultTabStop\":null},\"expected\":{\"twips\":" ++ toString tsUnset ++ "}},\n" ++
  "    {\"id\":\"tabstop-zero-720\",\"input\":{\"defaultTabStop\":0},\"expected\":{\"twips\":" ++ toString tsZero ++ "}},\n" ++
  "    {\"id\":\"tabstop-custom-1440\",\"input\":{\"defaultTabStop\":1440},\"expected\":{\"twips\":" ++ toString tsCustom ++ "}},\n" ++
  "    {\"id\":\"compat-mode-15-modern\",\"input\":{\"compatMode\":15},\"expected\":{\"modern\":" ++ jsonBool cm15 ++ "}},\n" ++
  "    {\"id\":\"compat-mode-12-legacy\",\"input\":{\"compatMode\":12},\"expected\":{\"modern\":" ++ jsonBool cm12 ++ "}},\n" ++
  "    {\"id\":\"zoom-clamp-low\",\"input\":{\"zoom\":2},\"expected\":{\"percent\":" ++ toString zLow ++ "}},\n" ++
  "    {\"id\":\"zoom-clamp-high\",\"input\":{\"zoom\":800},\"expected\":{\"percent\":" ++ toString zHigh ++ "}},\n" ++
  "    {\"id\":\"view-mode-print-valid\",\"input\":{\"viewMode\":\"print\"},\"expected\":{\"valid\":" ++ jsonBool vmPrint ++ "}},\n" ++
  "    {\"id\":\"view-mode-slides-invalid\",\"input\":{\"viewMode\":\"slides\"},\"expected\":{\"valid\":" ++ jsonBool vmBad ++ "}},\n" ++
  "    {\"id\":\"track-revisions-default-false\",\"input\":{\"trackRevisions\":null},\"expected\":{\"enabled\":" ++ jsonBool trDef ++ "}}\n"

def spreadsheetFormatsCases : String :=
  let nf0 := classifyBuiltinNumFmt 0
  let nf14 := classifyBuiltinNumFmt 14
  let nf164 := classifyBuiltinNumFmt 164
  let sec2Neg := selectNumFmtSection 2 (-5) false
  let sec3Zero := selectNumFmtSection 3 0 false
  let sec4Text := selectNumFmtSection 4 0 true
  let shRelRow := shiftAxis false 2 1
  let shAbsCol := shiftAxis true 3 5
  let scopeGlobal := resolveDefinedNameScope false 0 2
  let scopeLocalMiss := resolveDefinedNameScope true 0 1
  let fzNeg := effectiveFreezeSplit (-3) 100
  let fzClamp := effectiveFreezeSplit 250 100
  "    {\"id\":\"numfmt-builtin-general\",\"input\":{\"numFmtId\":0},\"expected\":{\"category\":" ++ jsonStr nf0 ++ "}},\n" ++
  "    {\"id\":\"numfmt-builtin-datetime\",\"input\":{\"numFmtId\":14},\"expected\":{\"category\":" ++ jsonStr nf14 ++ "}},\n" ++
  "    {\"id\":\"numfmt-custom-threshold\",\"input\":{\"numFmtId\":164},\"expected\":{\"category\":" ++ jsonStr nf164 ++ "}},\n" ++
  "    {\"id\":\"numfmt-sec2-negative\",\"input\":{\"secCount\":2,\"val\":-5,\"isText\":false},\"expected\":{\"section\":" ++ toString sec2Neg ++ "}},\n" ++
  "    {\"id\":\"numfmt-sec3-zero\",\"input\":{\"secCount\":3,\"val\":0,\"isText\":false},\"expected\":{\"section\":" ++ toString sec3Zero ++ "}},\n" ++
  "    {\"id\":\"numfmt-sec4-text\",\"input\":{\"secCount\":4,\"val\":0,\"isText\":true},\"expected\":{\"section\":" ++ toString sec4Text ++ "}},\n" ++
  "    {\"id\":\"shared-shift-relative\",\"input\":{\"isAbs\":false,\"coord\":2,\"delta\":1},\"expected\":{\"coord\":" ++ toString shRelRow ++ "}},\n" ++
  "    {\"id\":\"shared-shift-absolute\",\"input\":{\"isAbs\":true,\"coord\":3,\"delta\":5},\"expected\":{\"coord\":" ++ toString shAbsCol ++ "}},\n" ++
  "    {\"id\":\"defined-name-global\",\"input\":{\"hasLocalSheet\":false,\"localSheetId\":0,\"activeSheetId\":2},\"expected\":{\"visible\":" ++ jsonBool scopeGlobal ++ "}},\n" ++
  "    {\"id\":\"defined-name-local-miss\",\"input\":{\"hasLocalSheet\":true,\"localSheetId\":0,\"activeSheetId\":1},\"expected\":{\"visible\":" ++ jsonBool scopeLocalMiss ++ "}},\n" ++
  "    {\"id\":\"freeze-neg-clamped\",\"input\":{\"splitVal\":-3,\"maxBound\":100},\"expected\":{\"split\":" ++ toString fzNeg ++ "}},\n" ++
  "    {\"id\":\"freeze-upper-clamped\",\"input\":{\"splitVal\":250,\"maxBound\":100},\"expected\":{\"split\":" ++ toString fzClamp ++ "}}\n"

def drawingTransformsCases : String :=
  let aWrap := normDmlAngle 21600000
  let aNeg := normDmlAngle (-5400000)
  let a45 := normDmlAngle 2700000
  let flCancel := applyFlip true true
  let flApply := applyFlip false true
  let gcScale := mapGroupCoord 1000 2000 0 1000 250
  let gcZero := mapGroupCoord 1000 2000 0 0 250
  let geScale := mapGroupExt 2000 1000 400
  let deg90 := dmlAngleToDeg 5400000
  let geomOk := isValidPresetGeom "roundRect"
  let ccw90 := odfDegCCWToDmlCW 90
  "    {\"id\":\"angle-wrap-360\",\"input\":{\"rot\":21600000},\"expected\":{\"angle\":" ++ toString aWrap ++ "}},\n" ++
  "    {\"id\":\"angle-neg-90\",\"input\":{\"rot\":-5400000},\"expected\":{\"angle\":" ++ toString aNeg ++ "}},\n" ++
  "    {\"id\":\"angle-45deg\",\"input\":{\"rot\":2700000},\"expected\":{\"angle\":" ++ toString a45 ++ "}},\n" ++
  "    {\"id\":\"flip-cancel\",\"input\":{\"base\":true,\"flip\":true},\"expected\":{\"flipped\":" ++ jsonBool flCancel ++ "}},\n" ++
  "    {\"id\":\"flip-apply\",\"input\":{\"base\":false,\"flip\":true},\"expected\":{\"flipped\":" ++ jsonBool flApply ++ "}},\n" ++
  "    {\"id\":\"group-coord-scale\",\"input\":{\"off\":1000,\"ext\":2000,\"chOff\":0,\"chExt\":1000,\"coord\":250},\"expected\":{\"pos\":" ++ toString gcScale ++ "}},\n" ++
  "    {\"id\":\"group-coord-zero-chext\",\"input\":{\"off\":1000,\"ext\":2000,\"chOff\":0,\"chExt\":0,\"coord\":250},\"expected\":{\"pos\":" ++ toString gcZero ++ "}},\n" ++
  "    {\"id\":\"group-ext-scale\",\"input\":{\"ext\":2000,\"chExt\":1000,\"childExt\":400},\"expected\":{\"size\":" ++ toString geScale ++ "}},\n" ++
  "    {\"id\":\"dml-angle-to-deg-90\",\"input\":{\"rotToDeg\":5400000},\"expected\":{\"degrees\":" ++ toString deg90 ++ "}},\n" ++
  "    {\"id\":\"preset-geom-roundRect\",\"input\":{\"presetGeom\":\"roundRect\"},\"expected\":{\"valid\":" ++ jsonBool geomOk ++ "}},\n" ++
  "    {\"id\":\"odf-ccw90-to-dml-cw270\",\"input\":{\"odfDegCCW\":90},\"expected\":{\"dmlCW\":" ++ toString ccw90 ++ "}}\n"

def chartsCases : String :=
  let cCached := resolveSeriesValue (some "42.5") false (some "99")
  let cLit := resolveSeriesValue (some "42.5") true (some "18")
  let oRev := reverseFromOoxmlOrient "maxMin"
  let oFwd := reverseFromOoxmlOrient "minMax"
  let fFlip := flipAxisOrientation "minMax"
  let pNorm := normPieDeg (-45)
  let pCcw0 := cw12ToCcw3 0
  let pCcw90 := cw12ToCcw3 90
  "    {\"id\":\"series-cache-preferred\",\"input\":{\"cachedVal\":\"42.5\",\"isLit\":false,\"litVal\":\"99\"},\"expected\":{\"value\":" ++ jsonOptStr cCached ++ "}},\n" ++
  "    {\"id\":\"series-lit-override\",\"input\":{\"cachedVal\":\"42.5\",\"isLit\":true,\"litVal\":\"18\"},\"expected\":{\"value\":" ++ jsonOptStr cLit ++ "}},\n" ++
  "    {\"id\":\"axis-maxmin-reversed\",\"input\":{\"orient\":\"maxMin\"},\"expected\":{\"reversed\":" ++ jsonBool oRev ++ "}},\n" ++
  "    {\"id\":\"axis-minmax-forward\",\"input\":{\"orient\":\"minMax\"},\"expected\":{\"reversed\":" ++ jsonBool oFwd ++ "}},\n" ++
  "    {\"id\":\"axis-flip-orientation\",\"input\":{\"flipOrient\":\"minMax\"},\"expected\":{\"orient\":" ++ jsonStr fFlip ++ "}},\n" ++
  "    {\"id\":\"pie-deg-wrap-neg\",\"input\":{\"pieDeg\":-45},\"expected\":{\"angle\":" ++ toString pNorm ++ "}},\n" ++
  "    {\"id\":\"pie-cw12-0-to-ccw3\",\"input\":{\"cw12Deg\":0},\"expected\":{\"ccw3Angle\":" ++ toString pCcw0 ++ "}},\n" ++
  "    {\"id\":\"pie-cw12-90-to-ccw3\",\"input\":{\"cw12Deg\":90},\"expected\":{\"ccw3Angle\":" ++ toString pCcw90 ++ "}},\n" ++
  "    {\"id\":\"blanks-ooxml-gap-to-odf\",\"input\":{\"dispBlanksAs\":\"gap\"},\"expected\":{\"odfEmptyCells\":" ++ jsonStr (ooxmlDispBlanksToOdf "gap") ++ "}},\n" ++
  "    {\"id\":\"blanks-ooxml-span-to-odf\",\"input\":{\"dispBlanksAs\":\"span\"},\"expected\":{\"odfEmptyCells\":" ++ jsonStr (ooxmlDispBlanksToOdf "span") ++ "}},\n" ++
  "    {\"id\":\"blanks-odf-usezero-to-ooxml\",\"input\":{\"odfEmptyCells\":\"use-zero\"},\"expected\":{\"dispBlanksAs\":" ++ jsonStr (odfEmptyCellsToOoxml "use-zero") ++ "}},\n" ++
  "    {\"id\":\"logbase-10-valid\",\"input\":{\"logBase\":10},\"expected\":{\"valid\":" ++ jsonBool (isValidLogBase 10) ++ "}},\n" ++
  "    {\"id\":\"logbase-1-invalid\",\"input\":{\"logBase\":1},\"expected\":{\"valid\":" ++ jsonBool (isValidLogBase 1) ++ "}},\n" ++
  "    {\"id\":\"logbase-1001-invalid\",\"input\":{\"logBase\":1001},\"expected\":{\"valid\":" ++ jsonBool (isValidLogBase 1001) ++ "}},\n" ++
  "    {\"id\":\"chart-auto-title-single-series\",\"input\":{\"autoTitleDeleted\":false,\"hasExplicitTx\":false,\"seriesCount\":1,\"firstSeriesName\":\"Revenue\"},\"expected\":{\"autoTitle\":" ++ jsonOptStr (resolveChartAutoTitle false false 1 (some "Revenue")) ++ "}},\n" ++
  "    {\"id\":\"chart-auto-title-multi-series\",\"input\":{\"autoTitleDeleted\":false,\"hasExplicitTx\":false,\"seriesCount\":3,\"firstSeriesName\":\"Q1\"},\"expected\":{\"autoTitle\":" ++ jsonOptStr (resolveChartAutoTitle false false 3 (some "Q1")) ++ "}},\n" ++
  "    {\"id\":\"bar-cluster-2s-gap150-neg27\",\"input\":{\"barSeriesCount\":2,\"gapWidthPct\":150,\"overlapPct\":-27},\"expected\":{\"totalUnits\":" ++ toString (barClusterTotalUnits 2 150 (-27)) ++ "}},\n" ++
  "    {\"id\":\"bar-cluster-1s-gap150\",\"input\":{\"barSeriesCount\":1,\"gapWidthPct\":150,\"overlapPct\":0},\"expected\":{\"totalUnits\":" ++ toString (barClusterTotalUnits 1 150 0) ++ "}},\n" ++
  "    {\"id\":\"chart-rounded-corners-default-false\",\"input\":{\"roundedCorners\":null},\"expected\":{\"enabled\":" ++ jsonBool (chartRoundedCornersEnabled none) ++ "}},\n" ++
  "    {\"id\":\"axis-numfmt-overrides-cache-when-unlinked\",\"input\":{\"cacheFormatCode\":\"m/d/yyyy\",\"axisFormatCode\":\"yyyy-mm\",\"sourceLinked\":false},\"expected\":{\"formatCode\":" ++ jsonStr (resolveChartAxisFormatCode "m/d/yyyy" (some "yyyy-mm") false) ++ "}},\n" ++
  "    {\"id\":\"axis-numfmt-keeps-cache-when-linked\",\"input\":{\"cacheFormatCode\":\"m/d/yyyy\",\"axisFormatCode\":\"yyyy-mm\",\"sourceLinked\":true},\"expected\":{\"formatCode\":" ++ jsonStr (resolveChartAxisFormatCode "m/d/yyyy" (some "yyyy-mm") true) ++ "}},\n" ++
  "    {\"id\":\"format-code-m-disambiguation\",\"input\":{\"followsH\":true,\"precedesS\":false},\"expected\":{\"isMinutes\":" ++ jsonBool (isFormatMMinutes true false) ++ "}},\n" ++
  "    {\"id\":\"line-axis-wide-span-anchors-zero\",\"input\":{\"lineDataMin\":20,\"lineDataMax\":100},\"expected\":{\"anchorsZero\":" ++ jsonBool (lineAxisAnchorsAtZero 20 100) ++ "}},\n" ++
  "    {\"id\":\"line-axis-narrow-span-no-zero\",\"input\":{\"lineDataMin\":95,\"lineDataMax\":100},\"expected\":{\"anchorsZero\":" ++ jsonBool (lineAxisAnchorsAtZero 95 100) ++ "}},\n" ++
  "    {\"id\":\"chartex-waterfall-layout-valid\",\"input\":{\"chartExLayoutId\":\"waterfall\"},\"expected\":{\"valid\":" ++ jsonBool (isValidChartExLayoutId "waterfall") ++ "}},\n" ++
  "    {\"id\":\"line-marker-none-suppressed\",\"input\":{\"lineMarkerSymbol\":\"none\"},\"expected\":{\"paintsMarker\":" ++ jsonBool (lineSeriesPaintsMarker (some "none")) ++ "}}\n"

def mathEquationsCases : String :=
  let o2mFrac := ommlToMathMl "f"
  let o2mSup := ommlToMathMl "sSup"
  let m2oFrac := mathMlToOmml "mfrac"
  let fDefault := effectiveFracType none
  let fSkw := effectiveFracType (some "skw")
  let balOk := isParensBalanced "((a+b)/2)"
  let balMiss := isParensBalanced "(a+b"
  let balCloseFirst := isParensBalanced ")a("
  let limValid := isValidOmmlLimLoc "subSup"
  let limDef := effectiveOmmlLimLoc none
  let matDef := effectiveMatrixAlign none
  "    {\"id\":\"omml-f-to-mfrac\",\"input\":{\"ommlTag\":\"f\"},\"expected\":{\"mathMlTag\":" ++ jsonOptStr o2mFrac ++ "}},\n" ++
  "    {\"id\":\"omml-ssup-to-msup\",\"input\":{\"ommlTag\":\"sSup\"},\"expected\":{\"mathMlTag\":" ++ jsonOptStr o2mSup ++ "}},\n" ++
  "    {\"id\":\"mathml-mfrac-to-f\",\"input\":{\"mathMlTag\":\"mfrac\"},\"expected\":{\"ommlTag\":" ++ jsonOptStr m2oFrac ++ "}},\n" ++
  "    {\"id\":\"frac-default-bar\",\"input\":{\"rawFracType\":null},\"expected\":{\"fracType\":" ++ jsonStr fDefault ++ "}},\n" ++
  "    {\"id\":\"frac-explicit-skw\",\"input\":{\"rawFracType\":\"skw\"},\"expected\":{\"fracType\":" ++ jsonStr fSkw ++ "}},\n" ++
  "    {\"id\":\"parens-balanced-nested\",\"input\":{\"expr\":\"((a+b)/2)\"},\"expected\":{\"balanced\":" ++ jsonBool balOk ++ "}},\n" ++
  "    {\"id\":\"parens-unclosed-open\",\"input\":{\"expr\":\"(a+b\"},\"expected\":{\"balanced\":" ++ jsonBool balMiss ++ "}},\n" ++
  "    {\"id\":\"parens-leading-close\",\"input\":{\"expr\":\")a(\"},\"expected\":{\"balanced\":" ++ jsonBool balCloseFirst ++ "}},\n" ++
  "    {\"id\":\"omml-limloc-subSup-valid\",\"input\":{\"checkLimLoc\":\"subSup\"},\"expected\":{\"valid\":" ++ jsonBool limValid ++ "}},\n" ++
  "    {\"id\":\"omml-limloc-default-undOvr\",\"input\":{\"rawLimLoc\":null},\"expected\":{\"limLoc\":" ++ jsonStr limDef ++ "}},\n" ++
  "    {\"id\":\"omml-matrix-align-default-center\",\"input\":{\"rawMatrixAlign\":null},\"expected\":{\"align\":" ++ jsonStr matDef ++ "}}\n"

def securityPackagingCases : String :=
  let cOle := classifyContainerEncryption true false
  let cOdf := classifyContainerEncryption false true
  let cPlain := classifyContainerEncryption false false
  let extDefault := allowExternalFetch true false
  let extOpt := allowExternalFetch true true
  let intDefault := allowExternalFetch false false
  let pValid := isSafeZipEntryPath "word/document.xml"
  let pTrav := isSafeZipEntryPath "word/../escape.xml"
  let pBack := isSafeZipEntryPath "word\\escape.xml"
  let pSlash := isSafeZipEntryPath "/word/document.xml"
  "    {\"id\":\"encrypt-ole-priority\",\"input\":{\"hasOleEncrypted\":true,\"hasOdfManifestEnc\":false},\"expected\":{\"container\":" ++ jsonStr cOle ++ "}},\n" ++
  "    {\"id\":\"encrypt-odf-manifest\",\"input\":{\"hasOleEncrypted\":false,\"hasOdfManifestEnc\":true},\"expected\":{\"container\":" ++ jsonStr cOdf ++ "}},\n" ++
  "    {\"id\":\"encrypt-plain\",\"input\":{\"hasOleEncrypted\":false,\"hasOdfManifestEnc\":false},\"expected\":{\"container\":" ++ jsonStr cPlain ++ "}},\n" ++
  "    {\"id\":\"external-blocked-default\",\"input\":{\"isExternal\":true,\"userOptIn\":false},\"expected\":{\"allowed\":" ++ jsonBool extDefault ++ "}},\n" ++
  "    {\"id\":\"external-opt-in\",\"input\":{\"isExternal\":true,\"userOptIn\":true},\"expected\":{\"allowed\":" ++ jsonBool extOpt ++ "}},\n" ++
  "    {\"id\":\"internal-always-allowed\",\"input\":{\"isExternal\":false,\"userOptIn\":false},\"expected\":{\"allowed\":" ++ jsonBool intDefault ++ "}},\n" ++
  "    {\"id\":\"zip-valid-part\",\"input\":{\"zipPath\":" ++ jsonStr "word/document.xml" ++ "},\"expected\":{\"safe\":" ++ jsonBool pValid ++ "}},\n" ++
  "    {\"id\":\"zip-parent-traversal\",\"input\":{\"zipPath\":" ++ jsonStr "word/../escape.xml" ++ "},\"expected\":{\"safe\":" ++ jsonBool pTrav ++ "}},\n" ++
  "    {\"id\":\"zip-backslash-rejected\",\"input\":{\"zipPath\":" ++ jsonStr "word\\escape.xml" ++ "},\"expected\":{\"safe\":" ++ jsonBool pBack ++ "}},\n" ++
  "    {\"id\":\"zip-leading-slash-rejected\",\"input\":{\"zipPath\":" ++ jsonStr "/word/document.xml" ++ "},\"expected\":{\"safe\":" ++ jsonBool pSlash ++ "}},\n" ++
  "    {\"id\":\"cfbf-magic-detected\",\"input\":{\"magicHex\":\"D0CF11E0A1B11AE1\"},\"expected\":{\"cfbfEncrypted\":" ++ jsonBool (isCfbfMagic "D0CF11E0A1B11AE1") ++ "}},\n" ++
  "    {\"id\":\"cfbf-zip-magic-false\",\"input\":{\"magicHex\":\"504B0304\"},\"expected\":{\"cfbfEncrypted\":" ++ jsonBool (isCfbfMagic "504B0304") ++ "}},\n" ++
  "    {\"id\":\"wml-protection-enforced-advisory\",\"input\":{\"wmlEditMode\":\"readOnly\",\"enforcement\":true},\"expected\":{\"allowRender\":" ++ jsonBool (wmlProtectionStatus "readOnly" true).1 ++ ",\"advisoryActive\":" ++ jsonBool (wmlProtectionStatus "readOnly" true).2 ++ "}},\n" ++
  "    {\"id\":\"wml-protection-unenforced\",\"input\":{\"wmlEditMode\":\"readOnly\",\"enforcement\":false},\"expected\":{\"allowRender\":" ++ jsonBool (wmlProtectionStatus "readOnly" false).1 ++ ",\"advisoryActive\":" ++ jsonBool (wmlProtectionStatus "readOnly" false).2 ++ "}},\n" ++
  "    {\"id\":\"macro-docm-main-render\",\"input\":{\"macroContentType\":\"application/vnd.ms-word.document.macroEnabled.main+xml\"},\"expected\":{\"action\":" ++ jsonStr (classifyMacroContentType "application/vnd.ms-word.document.macroEnabled.main+xml") ++ "}},\n" ++
  "    {\"id\":\"macro-vba-project-skip\",\"input\":{\"macroContentType\":\"application/vnd.ms-office.vbaProject\"},\"expected\":{\"action\":" ++ jsonStr (classifyMacroContentType "application/vnd.ms-office.vbaProject") ++ "}}\n"

def themeColorsCases : String :=
  let cmBg1 := resolveClrMapSlot "bg1"
  let cmAcc1 := resolveClrMapSlot "accent1"
  let tZero := applyTint 100 0
  let tHalf := applyTint 100 50000
  let tClamp := applyTint 300 50000
  let sFull := applyShade 180 100000
  let sHalf := applyShade 200 50000
  let gNeg := clampGradStop (-25)
  let gHigh := clampGradStop 150000
  "    {\"id\":\"clrmap-bg1-to-lt1\",\"input\":{\"slot\":\"bg1\"},\"expected\":{\"themeSlot\":" ++ jsonStr cmBg1 ++ "}},\n" ++
  "    {\"id\":\"clrmap-accent1-passthrough\",\"input\":{\"slot\":\"accent1\"},\"expected\":{\"themeSlot\":" ++ jsonStr cmAcc1 ++ "}},\n" ++
  "    {\"id\":\"tint-zero-identity\",\"input\":{\"channel\":100,\"tint100k\":0},\"expected\":{\"channel\":" ++ toString tZero ++ "}},\n" ++
  "    {\"id\":\"tint-50pct\",\"input\":{\"channel\":100,\"tint100k\":50000},\"expected\":{\"channel\":" ++ toString tHalf ++ "}},\n" ++
  "    {\"id\":\"tint-clamp-255\",\"input\":{\"channel\":300,\"tint100k\":50000},\"expected\":{\"channel\":" ++ toString tClamp ++ "}},\n" ++
  "    {\"id\":\"shade-full-identity\",\"input\":{\"channel\":180,\"shade100k\":100000},\"expected\":{\"channel\":" ++ toString sFull ++ "}},\n" ++
  "    {\"id\":\"shade-50pct\",\"input\":{\"channel\":200,\"shade100k\":50000},\"expected\":{\"channel\":" ++ toString sHalf ++ "}},\n" ++
  "    {\"id\":\"grad-stop-neg-clamp\",\"input\":{\"gradPos\":-25},\"expected\":{\"pos\":" ++ toString gNeg ++ "}},\n" ++
  "    {\"id\":\"grad-stop-upper-clamp\",\"input\":{\"gradPos\":150000},\"expected\":{\"pos\":" ++ toString gHigh ++ "}},\n" ++
  "    {\"id\":\"fmtscheme-idx-0-none\",\"input\":{\"fmtSchemeIdx\":0},\"expected\":{\"list\":" ++ jsonStr (resolveFmtSchemeFill 0).1 ++ ",\"index\":" ++ toString (resolveFmtSchemeFill 0).2 ++ "}},\n" ++
  "    {\"id\":\"fmtscheme-idx-2-fill\",\"input\":{\"fmtSchemeIdx\":2},\"expected\":{\"list\":" ++ jsonStr (resolveFmtSchemeFill 2).1 ++ ",\"index\":" ++ toString (resolveFmtSchemeFill 2).2 ++ "}},\n" ++
  "    {\"id\":\"fmtscheme-idx-1001-bgfill\",\"input\":{\"fmtSchemeIdx\":1001},\"expected\":{\"list\":" ++ jsonStr (resolveFmtSchemeFill 1001).1 ++ ",\"index\":" ++ toString (resolveFmtSchemeFill 1001).2 ++ "}},\n" ++
  "    {\"id\":\"sysclr-windowtext-fallback\",\"input\":{\"sysClrVal\":\"windowText\",\"lastClr\":null},\"expected\":{\"rgb\":" ++ jsonOptStr (resolveSysClrFallback "windowText" none) ++ "}},\n" ++
  "    {\"id\":\"sysclr-window-fallback\",\"input\":{\"sysClrVal\":\"window\",\"lastClr\":null},\"expected\":{\"rgb\":" ++ jsonOptStr (resolveSysClrFallback "window" none) ++ "}},\n" ++
  "    {\"id\":\"sysclr-lastclr-override\",\"input\":{\"sysClrVal\":\"windowText\",\"lastClr\":\"112233\"},\"expected\":{\"rgb\":" ++ jsonOptStr (resolveSysClrFallback "windowText" (some "112233")) ++ "}}\n"

def markupCompatCases : String :=
  let mEmpty := choiceMatches ["w14", "wps"] []
  let mHit := choiceMatches ["w14", "wps"] ["wps"]
  let mMiss := choiceMatches ["w14", "wps"] ["w14", "ext99"]
  let bFirst := selectAlternateBranch ["w14", "wps"] [(["ext99"], "Alt0"), (["wps"], "Alt1"), (["w14"], "Alt2")] (some "Fb")
  let bFallback := selectAlternateBranch ["w14"] [(["ext99"], "Alt0")] (some "Fb")
  let bNone := selectAlternateBranch ["w14"] [(["ext99"], "Alt0")] none
  let pFalse := odfProcessContentEffective true (some false)
  let pTextDef := odfProcessContentEffective true none
  let frObj := selectFirstSupportedFrame ["draw:object", "draw:image"] ["draw:text-box", "draw:object", "draw:image"]
  let frMiss := selectFirstSupportedFrame ["draw:object"] ["svg:svg"]
  "    {\"id\":\"mce-empty-reqs-matches\",\"input\":{\"supported\":[\"w14\",\"wps\"],\"reqs\":[]},\"expected\":{\"matches\":" ++ jsonBool mEmpty ++ "}},\n" ++
  "    {\"id\":\"mce-wps-matches\",\"input\":{\"supported\":[\"w14\",\"wps\"],\"reqs\":[\"wps\"]},\"expected\":{\"matches\":" ++ jsonBool mHit ++ "}},\n" ++
  "    {\"id\":\"mce-partial-miss\",\"input\":{\"supported\":[\"w14\",\"wps\"],\"reqs\":[\"w14\",\"ext99\"]},\"expected\":{\"matches\":" ++ jsonBool mMiss ++ "}},\n" ++
  "    {\"id\":\"mce-first-choice-wins\",\"input\":{\"supported\":[\"w14\",\"wps\"],\"choices\":[{\"reqs\":[\"ext99\"],\"body\":\"Alt0\"},{\"reqs\":[\"wps\"],\"body\":\"Alt1\"},{\"reqs\":[\"w14\"],\"body\":\"Alt2\"}],\"fallback\":\"Fb\"},\"expected\":{\"branch\":" ++ jsonOptStr bFirst ++ "}},\n" ++
  "    {\"id\":\"mce-fallback-selected\",\"input\":{\"supported\":[\"w14\"],\"choices\":[{\"reqs\":[\"ext99\"],\"body\":\"Alt0\"}],\"fallback\":\"Fb\"},\"expected\":{\"branch\":" ++ jsonOptStr bFallback ++ "}},\n" ++
  "    {\"id\":\"mce-no-match-no-fallback\",\"input\":{\"supported\":[\"w14\"],\"choices\":[{\"reqs\":[\"ext99\"],\"body\":\"Alt0\"}],\"fallback\":null},\"expected\":{\"branch\":" ++ jsonOptStr bNone ++ "}},\n" ++
  "    {\"id\":\"odf-process-content-false\",\"input\":{\"inTextContext\":true,\"processAttr\":false},\"expected\":{\"process\":" ++ jsonBool pFalse ++ "}},\n" ++
  "    {\"id\":\"odf-process-content-text-default\",\"input\":{\"inTextContext\":true,\"processAttr\":null},\"expected\":{\"process\":" ++ jsonBool pTextDef ++ "}},\n" ++
  "    {\"id\":\"odf-frame-first-supported\",\"input\":{\"frameSupported\":[\"draw:object\",\"draw:image\"],\"children\":[\"draw:text-box\",\"draw:object\",\"draw:image\"]},\"expected\":{\"index\":" ++ jsonOptNat frObj ++ "}},\n" ++
  "    {\"id\":\"odf-frame-none-supported\",\"input\":{\"frameSupported\":[\"draw:object\"],\"children\":[\"svg:svg\"]},\"expected\":{\"index\":" ++ jsonOptNat frMiss ++ "}},\n" ++
  "    {\"id\":\"mce-must-understand-active-abort\",\"input\":{\"understood\":[\"w\",\"mc\"],\"activeMustUnderstand\":[\"ext99\"],\"unselectedMustUnderstand\":[]},\"expected\":{\"abort\":" ++ jsonBool (mustUnderstandAborts ["w", "mc"] ["ext99"] []) ++ "}},\n" ++
  "    {\"id\":\"mce-must-understand-unselected-exempt\",\"input\":{\"understood\":[\"w\",\"mc\"],\"activeMustUnderstand\":[],\"unselectedMustUnderstand\":[\"ext99\"]},\"expected\":{\"abort\":" ++ jsonBool (mustUnderstandAborts ["w", "mc"] [] ["ext99"]) ++ "}},\n" ++
  "    {\"id\":\"mce-process-content-wildcard\",\"input\":{\"ignorable\":[\"ext\"],\"processPatterns\":[\"ext:*\"],\"elemPrefix\":\"ext\",\"elemLocal\":\"custom\"},\"expected\":{\"unwrap\":" ++ jsonBool (processContentMatches ["ext"] ["ext:*"] "ext" "custom") ++ "}},\n" ++
  "    {\"id\":\"mce-process-content-non-ignorable\",\"input\":{\"ignorable\":[\"w14\"],\"processPatterns\":[\"ext:*\"],\"elemPrefix\":\"ext\",\"elemLocal\":\"custom\"},\"expected\":{\"unwrap\":" ++ jsonBool (processContentMatches ["w14"] ["ext:*"] "ext" "custom") ++ "}}\n"

def spreadsheetTablesFiltersCases : String :=
  let vDef := isRowVisible none false
  let vOoxml := isRowVisible none true
  let vOdfFilt := isRowVisible (some "filter") false
  let vOdfCol := isRowVisible (some "collapse") false
  let cMix := countVisibleRows [(none, false), (some "filter", false), (none, true), (some "visible", false)]
  let cfHalt := evalCfRuleChain
    [ { priority := 1, stopIfTrue := true, styleTag := "high", matched := true },
      { priority := 2, stopIfTrue := false, styleTag := "accent", matched := true } ]
  let cfCont := evalCfRuleChain
    [ { priority := 1, stopIfTrue := false, styleTag := "bold", matched := true },
      { priority := 2, stopIfTrue := false, styleTag := "red", matched := false },
      { priority := 3, stopIfTrue := true, styleTag := "fill", matched := true },
      { priority := 4, stopIfTrue := false, styleTag := "border", matched := true } ]
  let tdWith := tableDataRowCount 10 1 1 true
  let scLow := effectivePrintScale false 5 75
  let scHigh := effectivePrintScale true 100 500
  "    {\"id\":\"row-visible-default\",\"input\":{\"odfVis\":null,\"ooxmlHidden\":false},\"expected\":{\"visible\":" ++ jsonBool vDef ++ "}},\n" ++
  "    {\"id\":\"row-hidden-ooxml\",\"input\":{\"odfVis\":null,\"ooxmlHidden\":true},\"expected\":{\"visible\":" ++ jsonBool vOoxml ++ "}},\n" ++
  "    {\"id\":\"row-hidden-odf-filter\",\"input\":{\"odfVis\":\"filter\",\"ooxmlHidden\":false},\"expected\":{\"visible\":" ++ jsonBool vOdfFilt ++ "}},\n" ++
  "    {\"id\":\"row-hidden-odf-collapse\",\"input\":{\"odfVis\":\"collapse\",\"ooxmlHidden\":false},\"expected\":{\"visible\":" ++ jsonBool vOdfCol ++ "}},\n" ++
  "    {\"id\":\"count-visible-mixed\",\"input\":{\"rows\":[{\"odfVis\":null,\"ooxmlHidden\":false},{\"odfVis\":\"filter\",\"ooxmlHidden\":false},{\"odfVis\":null,\"ooxmlHidden\":true},{\"odfVis\":\"visible\",\"ooxmlHidden\":false}]},\"expected\":{\"visibleCount\":" ++ toString cMix ++ "}},\n" ++
  "    {\"id\":\"cf-stop-if-true-halts\",\"input\":{\"cfRules\":[{\"priority\":1,\"stopIfTrue\":true,\"styleTag\":\"high\",\"matched\":true},{\"priority\":2,\"stopIfTrue\":false,\"styleTag\":\"accent\",\"matched\":true}]},\"expected\":{\"applied\":" ++ jsonStrList cfHalt ++ "}},\n" ++
  "    {\"id\":\"cf-multi-match-continues\",\"input\":{\"cfRules\":[{\"priority\":1,\"stopIfTrue\":false,\"styleTag\":\"bold\",\"matched\":true},{\"priority\":2,\"stopIfTrue\":false,\"styleTag\":\"red\",\"matched\":false},{\"priority\":3,\"stopIfTrue\":true,\"styleTag\":\"fill\",\"matched\":true},{\"priority\":4,\"stopIfTrue\":false,\"styleTag\":\"border\",\"matched\":true}]},\"expected\":{\"applied\":" ++ jsonStrList cfCont ++ "}},\n" ++
  "    {\"id\":\"table-data-rows-with-totals\",\"input\":{\"totalRows\":10,\"headerRows\":1,\"totalsRows\":1,\"totalsShown\":true},\"expected\":{\"dataRows\":" ++ toString tdWith ++ "}},\n" ++
  "    {\"id\":\"print-scale-clamped-low\",\"input\":{\"fitToPage\":false,\"rawScale\":5,\"fitScalePct\":75},\"expected\":{\"scale\":" ++ toString scLow ++ "}},\n" ++
  "    {\"id\":\"print-scale-fit-to-page-clamped-high\",\"input\":{\"fitToPage\":true,\"rawScale\":100,\"fitScalePct\":500},\"expected\":{\"scale\":" ++ toString scHigh ++ "}}\n"

def formulaSemanticsCases : String :=
  let eDiv := isCanonicalError "#DIV/0!"
  let eNa := isCanonicalError "#N/A"
  let eBad := isCanonicalError "Err:502"
  let cLeft := combineError (some "#DIV/0!") (some "#REF!")
  let cRight := combineError none (some "#NAME?")
  let aCnt := arrayCellCount 2 3
  let qSimple := needsSheetQuoting "Sales_2024"
  let qSpace := needsSheetQuoting "Sales Data"
  let qDigit := needsSheetQuoting "2024Q1"
  let off1904 := excelSerialToOffsetDays true 0
  let xlfnX := stripXlfnPrefix "_xlfn.XLOOKUP"
  let xlfnF := stripXlfnPrefix "_xlfn._xlws.FILTER"
  let cmOk := isValidCellMetadataIndex 1 3
  let cmZero := isValidCellMetadataIndex 0 3
  let sumScalar := sumCoercesArg true "bool"
  let sumRange := sumCoercesArg false "bool"
  let modA := spreadsheetMod (-3) 2
  let modB := spreadsheetMod 3 (-2)
  let p00 := powerZeroZeroResult false
  let srThis := isValidStructuredRefSpecifier "#This Row"
  let slices := threeDSheetSliceCount 1 3 5
  let x14Mid := isValidX14DataBarAxisPos "middle"
  "    {\"id\":\"error-div0-valid\",\"input\":{\"token\":" ++ jsonStr "#DIV/0!" ++ "},\"expected\":{\"canonical\":" ++ jsonBool eDiv ++ "}},\n" ++
  "    {\"id\":\"error-na-valid\",\"input\":{\"token\":" ++ jsonStr "#N/A" ++ "},\"expected\":{\"canonical\":" ++ jsonBool eNa ++ "}},\n" ++
  "    {\"id\":\"error-unknown-token\",\"input\":{\"token\":" ++ jsonStr "Err:502" ++ "},\"expected\":{\"canonical\":" ++ jsonBool eBad ++ "}},\n" ++
  "    {\"id\":\"combine-left-error-wins\",\"input\":{\"leftError\":" ++ jsonStr "#DIV/0!" ++ ",\"rightError\":" ++ jsonStr "#REF!" ++ "},\"expected\":{\"error\":" ++ jsonOptStr cLeft ++ "}},\n" ++
  "    {\"id\":\"combine-none-takes-right\",\"input\":{\"leftError\":null,\"rightError\":" ++ jsonStr "#NAME?" ++ "},\"expected\":{\"error\":" ++ jsonOptStr cRight ++ "}},\n" ++
  "    {\"id\":\"array-cell-count-2x3\",\"input\":{\"rows\":2,\"cols\":3},\"expected\":{\"cells\":" ++ toString aCnt ++ "}},\n" ++
  "    {\"id\":\"sheet-quote-simple\",\"input\":{\"sheetName\":" ++ jsonStr "Sales_2024" ++ "},\"expected\":{\"quoted\":" ++ jsonBool qSimple ++ "}},\n" ++
  "    {\"id\":\"sheet-quote-space\",\"input\":{\"sheetName\":" ++ jsonStr "Sales Data" ++ "},\"expected\":{\"quoted\":" ++ jsonBool qSpace ++ "}},\n" ++
  "    {\"id\":\"sheet-quote-digit-start\",\"input\":{\"sheetName\":" ++ jsonStr "2024Q1" ++ "},\"expected\":{\"quoted\":" ++ jsonBool qDigit ++ "}},\n" ++
  "    {\"id\":\"epoch-1904-offset-zero\",\"input\":{\"date1904\":true,\"serial\":0},\"expected\":{\"offsetDays\":" ++ toString off1904 ++ "}},\n" ++
  "    {\"id\":\"xlfn-strip-xlookup\",\"input\":{\"xlfnName\":" ++ jsonStr "_xlfn.XLOOKUP" ++ "},\"expected\":{\"stripped\":" ++ jsonStr xlfnX ++ "}},\n" ++
  "    {\"id\":\"xlfn-strip-xlws-filter\",\"input\":{\"xlfnName\":" ++ jsonStr "_xlfn._xlws.FILTER" ++ "},\"expected\":{\"stripped\":" ++ jsonStr xlfnF ++ "}},\n" ++
  "    {\"id\":\"cm-index-1-of-3-valid\",\"input\":{\"cmOneBased\":1,\"metadataCount\":3},\"expected\":{\"valid\":" ++ jsonBool cmOk ++ "}},\n" ++
  "    {\"id\":\"cm-index-0-invalid\",\"input\":{\"cmOneBased\":0,\"metadataCount\":3},\"expected\":{\"valid\":" ++ jsonBool cmZero ++ "}},\n" ++
  "    {\"id\":\"sum-scalar-bool-coerced\",\"input\":{\"isDirectScalar\":true,\"argKind\":\"bool\"},\"expected\":{\"coerced\":" ++ jsonBool sumScalar ++ "}},\n" ++
  "    {\"id\":\"sum-range-bool-ignored\",\"input\":{\"isDirectScalar\":false,\"argKind\":\"bool\"},\"expected\":{\"coerced\":" ++ jsonBool sumRange ++ "}},\n" ++
  "    {\"id\":\"mod-neg3-by-2\",\"input\":{\"modN\":-3,\"modD\":2},\"expected\":{\"result\":" ++ toString (modA.getD 0) ++ "}},\n" ++
  "    {\"id\":\"mod-3-by-neg2\",\"input\":{\"modN\":3,\"modD\":-2},\"expected\":{\"result\":" ++ toString (modB.getD 0) ++ "}},\n" ++
  "    {\"id\":\"power00-excel-num\",\"input\":{\"power00OpenFormula\":false},\"expected\":{\"result\":" ++ jsonStr p00 ++ "}},\n" ++
  "    {\"id\":\"structref-thisrow-valid\",\"input\":{\"structRefSpec\":" ++ jsonStr "#This Row" ++ "},\"expected\":{\"valid\":" ++ jsonBool srThis ++ "}},\n" ++
  "    {\"id\":\"three-d-slice-1-3-of-5\",\"input\":{\"startSheet\":1,\"endSheet\":3,\"totalSheets\":5},\"expected\":{\"sheetCount\":" ++ toString slices ++ "}},\n" ++
  "    {\"id\":\"x14-databar-axis-middle\",\"input\":{\"x14AxisPos\":" ++ jsonStr "middle" ++ "},\"expected\":{\"valid\":" ++ jsonBool x14Mid ++ "}}\n"

def presentationTransitionsCases : String :=
  let msFast := transitionSpeedMs "fast"
  let msDef := transitionSpeedMs "med"
  let msSlow := transitionSpeedMs "slow"
  let aspWide := classifyAspectRatio 12192000 6858000
  let aspStd := classifyAspectRatio 9144000 6858000
  let aspCustom := classifyAspectRatio 10000000 5000000
  let revZero := countRevealedByClick 0 ["withPrev", "onClick", "afterPrev"]
  let revOne := countRevealedByClick 1 ["withPrev", "onClick", "afterPrev", "onClick"]
  let jmpNext := resolveSlideJumpTarget 5 2 "next"
  let jmpPrev0 := resolveSlideJumpTarget 5 0 "prev"
  "    {\"id\":\"speed-fast\",\"input\":{\"speed\":" ++ jsonStr "fast" ++ "},\"expected\":{\"ms\":" ++ toString msFast ++ "}},\n" ++
  "    {\"id\":\"speed-default-med\",\"input\":{\"speed\":" ++ jsonStr "med" ++ "},\"expected\":{\"ms\":" ++ toString msDef ++ "}},\n" ++
  "    {\"id\":\"speed-slow\",\"input\":{\"speed\":" ++ jsonStr "slow" ++ "},\"expected\":{\"ms\":" ++ toString msSlow ++ "}},\n" ++
  "    {\"id\":\"aspect-16-9\",\"input\":{\"cx\":12192000,\"cy\":6858000},\"expected\":{\"aspect\":" ++ jsonStr aspWide ++ "}},\n" ++
  "    {\"id\":\"aspect-4-3\",\"input\":{\"cx\":9144000,\"cy\":6858000},\"expected\":{\"aspect\":" ++ jsonStr aspStd ++ "}},\n" ++
  "    {\"id\":\"aspect-custom\",\"input\":{\"cx\":10000000,\"cy\":5000000},\"expected\":{\"aspect\":" ++ jsonStr aspCustom ++ "}},\n" ++
  "    {\"id\":\"clicks-zero-with-prev\",\"input\":{\"clicks\":0,\"steps\":[\"withPrev\",\"onClick\",\"afterPrev\"]},\"expected\":{\"revealed\":" ++ toString revZero ++ "}},\n" ++
  "    {\"id\":\"clicks-one-reveals-group\",\"input\":{\"clicks\":1,\"steps\":[\"withPrev\",\"onClick\",\"afterPrev\",\"onClick\"]},\"expected\":{\"revealed\":" ++ toString revOne ++ "}},\n" ++
  "    {\"id\":\"jump-next-valid\",\"input\":{\"slideCount\":5,\"currentIdx\":2,\"action\":" ++ jsonStr "next" ++ "},\"expected\":{\"targetIdx\":" ++ jsonOptNat jmpNext ++ "}},\n" ++
  "    {\"id\":\"jump-prev-at-start\",\"input\":{\"slideCount\":5,\"currentIdx\":0,\"action\":" ++ jsonStr "prev" ++ "},\"expected\":{\"targetIdx\":" ++ jsonOptNat jmpPrev0 ++ "}}\n"

def spreadsheetValidationCases : String :=
  let lUnprot := isCellLocked false (some true)
  let lProtDef := isCellLocked true none
  let lProtFalse := isCellLocked true (some false)
  let odfNone := isOdfCellProtected true "none"
  let odfFh := isOdfCellProtected true "formula-hidden"
  let rBet := validateRangeBounds "between" 10 10 20
  let rNotBet := validateRangeBounds "notBetween" 25 10 20
  let aHit := resolveCommentAuthor ["Alice", "Bob"] 1
  let aOob := resolveCommentAuthor ["Alice"] 2
  let listItems := parseListValidationItems "\"Open, Closed, Hold\""
  "    {\"id\":\"lock-unprotected-sheet\",\"input\":{\"sheetProtected\":false,\"cellLockedAttr\":true},\"expected\":{\"locked\":" ++ jsonBool lUnprot ++ "}},\n" ++
  "    {\"id\":\"lock-protected-default-true\",\"input\":{\"sheetProtected\":true,\"cellLockedAttr\":null},\"expected\":{\"locked\":" ++ jsonBool lProtDef ++ "}},\n" ++
  "    {\"id\":\"lock-protected-explicit-false\",\"input\":{\"sheetProtected\":true,\"cellLockedAttr\":false},\"expected\":{\"locked\":" ++ jsonBool lProtFalse ++ "}},\n" ++
  "    {\"id\":\"odf-protect-none\",\"input\":{\"sheetProtected\":true,\"odfProtect\":" ++ jsonStr "none" ++ "},\"expected\":{\"locked\":" ++ jsonBool odfNone ++ "}},\n" ++
  "    {\"id\":\"odf-protect-formula-hidden\",\"input\":{\"sheetProtected\":true,\"odfProtect\":" ++ jsonStr "formula-hidden" ++ "},\"expected\":{\"locked\":" ++ jsonBool odfFh ++ "}},\n" ++
  "    {\"id\":\"range-between-inclusive\",\"input\":{\"op\":" ++ jsonStr "between" ++ ",\"val\":10,\"lo\":10,\"hi\":20},\"expected\":{\"valid\":" ++ jsonBool rBet ++ "}},\n" ++
  "    {\"id\":\"range-not-between-outside\",\"input\":{\"op\":" ++ jsonStr "notBetween" ++ ",\"val\":25,\"lo\":10,\"hi\":20},\"expected\":{\"valid\":" ++ jsonBool rNotBet ++ "}},\n" ++
  "    {\"id\":\"author-in-bounds\",\"input\":{\"authors\":[\"Alice\",\"Bob\"],\"authorId\":1},\"expected\":{\"author\":" ++ jsonOptStr aHit ++ "}},\n" ++
  "    {\"id\":\"author-out-of-bounds\",\"input\":{\"authors\":[\"Alice\"],\"authorId\":2},\"expected\":{\"author\":" ++ jsonOptStr aOob ++ "}},\n" ++
  "    {\"id\":\"list-items-quoted\",\"input\":{\"listRaw\":" ++ jsonStr "\"Open, Closed, Hold\"" ++ "},\"expected\":{\"items\":" ++ jsonStrList listItems ++ "}}\n"

def presentationTextLayoutCases : String :=
  let sVis := isSlideHidden none
  let sHid := isSlideHidden (some false)
  let hfDef := isHfSlotEnabled none
  let fsMin := clampFontScale 500
  let sfScaled := scaledFontHundredthPt 2400 85000
  let olClamp := clampOutlineLevel 12
  let odfLvl := odfListDepthToOutlineLevel 2
  let bkNone := resolveBulletKind true (some "*") none "char"
  let bkChar := resolveBulletKind false (some "*") none "none"
  let bkAuto := resolveBulletKind false none (some "arabicPeriod") "char"
  "    {\"id\":\"slide-omitted-show-visible\",\"input\":{\"showAttr\":null},\"expected\":{\"hidden\":" ++ jsonBool sVis ++ "}},\n" ++
  "    {\"id\":\"slide-show-false-hidden\",\"input\":{\"showAttr\":false},\"expected\":{\"hidden\":" ++ jsonBool sHid ++ "}},\n" ++
  "    {\"id\":\"hf-omitted-flag-enabled\",\"input\":{\"hfFlag\":null},\"expected\":{\"enabled\":" ++ jsonBool hfDef ++ "}},\n" ++
  "    {\"id\":\"autofit-fontscale-min-clamp\",\"input\":{\"rawFontScale\":500},\"expected\":{\"fontScale\":" ++ toString fsMin ++ "}},\n" ++
  "    {\"id\":\"autofit-scaled-24pt-85pct\",\"input\":{\"baseHundredthPt\":2400,\"fontScale\":85000},\"expected\":{\"scaledPt100\":" ++ toString sfScaled ++ "}},\n" ++
  "    {\"id\":\"outline-level-clamped-max\",\"input\":{\"outlineLevel\":12},\"expected\":{\"level\":" ++ toString olClamp ++ "}},\n" ++
  "    {\"id\":\"odf-list-depth-2-lvl-1\",\"input\":{\"odfListDepth\":2},\"expected\":{\"level\":" ++ toString odfLvl ++ "}},\n" ++
  "    {\"id\":\"bullet-buNone-clears-inherited\",\"input\":{\"buNone\":true,\"buChar\":\"*\",\"buAutoNum\":null,\"inherited\":\"char\"},\"expected\":{\"kind\":" ++ jsonStr bkNone ++ "}},\n" ++
  "    {\"id\":\"bullet-buChar-overrides\",\"input\":{\"buNone\":false,\"buChar\":\"*\",\"buAutoNum\":null,\"inherited\":\"none\"},\"expected\":{\"kind\":" ++ jsonStr bkChar ++ "}},\n" ++
  "    {\"id\":\"bullet-buAutoNum-active\",\"input\":{\"buNone\":false,\"buChar\":null,\"buAutoNum\":\"arabicPeriod\",\"inherited\":\"char\"},\"expected\":{\"kind\":" ++ jsonStr bkAuto ++ "}}\n"

def spreadsheetPivotTablesCases : String :=
  let stDef := resolveSubtotal none
  let stAvg := resolveSubtotal (some "average")
  let fnCnt := ooxmlSubtotalToOdf "countNums"
  let fnStd := ooxmlSubtotalToOdf "stdDevp"
  let axVal := ooxmlAxisToOdf "axisValues"
  let orCol := odfOrientationToOxml "column"
  let gtDef := grandTotalMode none none
  let gtRow := grandTotalMode (some true) (some false)
  let pfVal := resolvePivotFieldRef ["Region", "Amount"] (-2)
  let pfAmt := resolvePivotFieldRef ["Region", "Amount"] 1
  "    {\"id\":\"subtotal-omitted-default-sum\",\"input\":{\"subtotalAttr\":null},\"expected\":{\"subtotal\":" ++ jsonStr stDef ++ "}},\n" ++
  "    {\"id\":\"subtotal-explicit-average\",\"input\":{\"subtotalAttr\":\"average\"},\"expected\":{\"subtotal\":" ++ jsonStr stAvg ++ "}},\n" ++
  "    {\"id\":\"subtotal-countNums-to-odf\",\"input\":{\"ooxmlSubtotal\":\"countNums\"},\"expected\":{\"odfFunction\":" ++ jsonOptStr fnCnt ++ "}},\n" ++
  "    {\"id\":\"subtotal-stdDevp-to-odf\",\"input\":{\"ooxmlSubtotal\":\"stdDevp\"},\"expected\":{\"odfFunction\":" ++ jsonOptStr fnStd ++ "}},\n" ++
  "    {\"id\":\"axis-values-to-odf\",\"input\":{\"ooxmlAxis\":\"axisValues\"},\"expected\":{\"odfOrientation\":" ++ jsonOptStr axVal ++ "}},\n" ++
  "    {\"id\":\"orientation-column-to-ooxml\",\"input\":{\"odfOrientation\":\"column\"},\"expected\":{\"ooxmlAxis\":" ++ jsonOptStr orCol ++ "}},\n" ++
  "    {\"id\":\"grand-totals-omitted-both\",\"input\":{\"rowGrandTotals\":null,\"colGrandTotals\":null},\"expected\":{\"display\":" ++ jsonStr gtDef ++ "}},\n" ++
  "    {\"id\":\"grand-totals-row-only\",\"input\":{\"rowGrandTotals\":true,\"colGrandTotals\":false},\"expected\":{\"display\":" ++ jsonStr gtRow ++ "}},\n" ++
  "    {\"id\":\"field-ref-sentinel-values\",\"input\":{\"cacheFields\":[\"Region\",\"Amount\"],\"fldIdx\":-2},\"expected\":{\"field\":" ++ jsonOptStr pfVal ++ "}},\n" ++
  "    {\"id\":\"field-ref-index-1\",\"input\":{\"cacheFields\":[\"Region\",\"Amount\"],\"fldIdx\":1},\"expected\":{\"field\":" ++ jsonOptStr pfAmt ++ "}}\n"

def formControlsCases : String :=
  let cbDef := resolveCheckbox none (some true)
  let cbOvr := resolveCheckbox (some false) (some true)
  let odfNoTri := resolveOdfCheckboxState false (some "unknown") none
  let odfTri := resolveOdfCheckboxState true (some "unknown") (some "unchecked")
  let ddHit := resolveDropdownEntry ["A", "B"] (some 1) (some 0)
  let ddOob := resolveDropdownEntry ["A", "B"] (some 5) (some 0)
  let edSdt := sdtContentEditable (some "sdtLocked")
  let delSdt := sdtDeletable (some "sdtLocked")
  let edCont := sdtContentEditable (some "contentLocked")
  let delCont := sdtDeletable (some "contentLocked")
  let trunc3 := truncateTextInput "abcdef" (some 3)
  let txtVal := resolveTextControlValue (some "Jane") (some "Default")
  "    {\"id\":\"checkbox-omitted-uses-default\",\"input\":{\"checkedAttr\":null,\"defaultAttr\":true},\"expected\":{\"checked\":" ++ jsonBool cbDef ++ "}},\n" ++
  "    {\"id\":\"checkbox-checked-overrides\",\"input\":{\"checkedAttr\":false,\"defaultAttr\":true},\"expected\":{\"checked\":" ++ jsonBool cbOvr ++ "}},\n" ++
  "    {\"id\":\"odf-checkbox-non-tristate-collapses\",\"input\":{\"tristate\":false,\"currentState\":\"unknown\",\"defaultState\":null},\"expected\":{\"state\":" ++ jsonStr odfNoTri ++ "}},\n" ++
  "    {\"id\":\"odf-checkbox-tristate-keeps-unknown\",\"input\":{\"tristate\":true,\"currentState\":\"unknown\",\"defaultState\":\"unchecked\"},\"expected\":{\"state\":" ++ jsonStr odfTri ++ "}},\n" ++
  "    {\"id\":\"dropdown-result-index-1\",\"input\":{\"entries\":[\"A\",\"B\"],\"resultIdx\":1,\"defaultIdx\":0},\"expected\":{\"selected\":" ++ jsonOptStr ddHit ++ "}},\n" ++
  "    {\"id\":\"dropdown-oob-index-none\",\"input\":{\"entries\":[\"A\",\"B\"],\"resultIdx\":5,\"defaultIdx\":0},\"expected\":{\"selected\":" ++ jsonOptStr ddOob ++ "}},\n" ++
  "    {\"id\":\"sdt-lock-sdtLocked\",\"input\":{\"lockMode\":\"sdtLocked\"},\"expected\":{\"editable\":" ++ jsonBool edSdt ++ ",\"deletable\":" ++ jsonBool delSdt ++ "}},\n" ++
  "    {\"id\":\"sdt-lock-contentLocked\",\"input\":{\"lockMode\":\"contentLocked\"},\"expected\":{\"editable\":" ++ jsonBool edCont ++ ",\"deletable\":" ++ jsonBool delCont ++ "}},\n" ++
  "    {\"id\":\"text-truncate-maxlen-3\",\"input\":{\"textValue\":\"abcdef\",\"maxLength\":3},\"expected\":{\"text\":" ++ jsonStr trunc3 ++ "}},\n" ++
  "    {\"id\":\"text-current-overrides-default\",\"input\":{\"currentValue\":\"Jane\",\"defaultValue\":\"Default\"},\"expected\":{\"value\":" ++ jsonStr txtVal ++ "}}\n"

def spreadsheetViewsOutlinesCases : String :=
  let zmDef := clampSheetZoom none
  let zmMin := clampSheetZoom (some 3)
  let zmMax := clampSheetZoom (some 650)
  let olOk := isValidOutlineLevel 7
  let olBad := isValidOutlineLevel 8
  let odfCap := odfGroupDepthToOoxml 9
  let vfDef := resolveSheetViewFlags none none
  let vfRtl := resolveSheetViewFlags (some false) (some true)
  let rhOvr := resolveRowHeightPt (some true) (some 24) (some 15)
  let rhIgn := resolveRowHeightPt (some false) (some 24) none
  "    {\"id\":\"zoom-omitted-default-100\",\"input\":{\"zoomScale\":null},\"expected\":{\"zoom\":" ++ toString zmDef ++ "}},\n" ++
  "    {\"id\":\"zoom-below-min-clamps-10\",\"input\":{\"zoomScale\":3},\"expected\":{\"zoom\":" ++ toString zmMin ++ "}},\n" ++
  "    {\"id\":\"zoom-above-max-clamps-400\",\"input\":{\"zoomScale\":650},\"expected\":{\"zoom\":" ++ toString zmMax ++ "}},\n" ++
  "    {\"id\":\"outline-level-7-valid\",\"input\":{\"outlineLevel\":7},\"expected\":{\"valid\":" ++ jsonBool olOk ++ "}},\n" ++
  "    {\"id\":\"outline-level-8-invalid\",\"input\":{\"outlineLevel\":8},\"expected\":{\"valid\":" ++ jsonBool olBad ++ "}},\n" ++
  "    {\"id\":\"odf-group-depth-clamps-7\",\"input\":{\"odfGroupDepth\":9},\"expected\":{\"outlineLevel\":" ++ toString odfCap ++ "}},\n" ++
  "    {\"id\":\"sheet-view-defaults\",\"input\":{\"showGridLines\":null,\"rightToLeft\":null},\"expected\":{\"showGridLines\":" ++ jsonBool vfDef.1 ++ ",\"rightToLeft\":" ++ jsonBool vfDef.2 ++ "}},\n" ++
  "    {\"id\":\"sheet-view-hidden-grid-rtl\",\"input\":{\"showGridLines\":false,\"rightToLeft\":true},\"expected\":{\"showGridLines\":" ++ jsonBool vfRtl.1 ++ ",\"rightToLeft\":" ++ jsonBool vfRtl.2 ++ "}},\n" ++
  "    {\"id\":\"row-height-custom-override\",\"input\":{\"customHeight\":true,\"ht\":24,\"defaultRowHeight\":15},\"expected\":{\"heightPt\":" ++ toString rhOvr ++ "}},\n" ++
  "    {\"id\":\"row-height-ignored-without-custom\",\"input\":{\"customHeight\":false,\"ht\":24,\"defaultRowHeight\":null},\"expected\":{\"heightPt\":" ++ toString rhIgn ++ "}}\n"

def presentationCommentsShowsCases : String :=
  let aHit := lookupCommentAuthor [(5, "Ada"), (9, "Lin")] 9
  let aMiss := lookupCommentAuthor [(5, "Ada")] 0
  let csOrd := filterCustomShow ["page1", "page2", "page3"] ["page3", "page1"]
  let csDrop := filterCustomShow ["page1", "page2"] ["page2", "page99", "page1"]
  let mDef := resolveShowMode false false false
  let mKiosk := resolveShowMode true false true
  let lKiosk := resolveShowLoop (some false) "kiosk"
  let lPres := resolveShowLoop none "present"
  let rClamp := resolveSlideRange 3 (some 2) (some 9)
  let rInv := resolveSlideRange 5 (some 4) (some 2)
  let natListStr := fun (xs : List Nat) => "[" ++ String.intercalate "," (xs.map toString) ++ "]"
  "    {\"id\":\"comment-author-key-hit\",\"input\":{\"authors\":[{\"id\":5,\"name\":\"Ada\"},{\"id\":9,\"name\":\"Lin\"}],\"authorId\":9},\"expected\":{\"author\":" ++ jsonOptStr aHit ++ "}},\n" ++
  "    {\"id\":\"comment-author-key-miss\",\"input\":{\"authors\":[{\"id\":5,\"name\":\"Ada\"}],\"authorId\":0},\"expected\":{\"author\":" ++ jsonOptStr aMiss ++ "}},\n" ++
  "    {\"id\":\"custom-show-reorders\",\"input\":{\"deck\":[\"page1\",\"page2\",\"page3\"],\"showRefs\":[\"page3\",\"page1\"]},\"expected\":{\"slides\":" ++ jsonStrList csOrd ++ "}},\n" ++
  "    {\"id\":\"custom-show-drops-unknown\",\"input\":{\"deck\":[\"page1\",\"page2\"],\"showRefs\":[\"page2\",\"page99\",\"page1\"]},\"expected\":{\"slides\":" ++ jsonStrList csDrop ++ "}},\n" ++
  "    {\"id\":\"show-mode-default-present\",\"input\":{\"present\":false,\"browse\":false,\"kiosk\":false},\"expected\":{\"mode\":" ++ jsonStr mDef ++ "}},\n" ++
  "    {\"id\":\"show-mode-kiosk-precedence\",\"input\":{\"present\":true,\"browse\":false,\"kiosk\":true},\"expected\":{\"mode\":" ++ jsonStr mKiosk ++ "}},\n" ++
  "    {\"id\":\"loop-kiosk-overrides-false\",\"input\":{\"loopAttr\":false,\"mode\":\"kiosk\"},\"expected\":{\"loop\":" ++ jsonBool lKiosk ++ "}},\n" ++
  "    {\"id\":\"loop-present-omitted-false\",\"input\":{\"loopAttr\":null,\"mode\":\"present\"},\"expected\":{\"loop\":" ++ jsonBool lPres ++ "}},\n" ++
  "    {\"id\":\"slide-range-clamped\",\"input\":{\"totalSlides\":3,\"start\":2,\"end\":9},\"expected\":{\"slides\":" ++ natListStr rClamp ++ "}},\n" ++
  "    {\"id\":\"slide-range-inverted-empty\",\"input\":{\"totalSlides\":5,\"start\":4,\"end\":2},\"expected\":{\"slides\":" ++ natListStr rInv ++ "}}\n"

def spreadsheetPageSetupCases : String :=
  let brBef := ooxmlBreakAfterToOdfBefore 2
  let brAftOk := odfBreakBeforeToOoxmlAfter 3
  let brAftBad := odfBreakBeforeToOoxmlAfter 1
  let poOdf := ooxmlPageOrderToOdf "overThenDown"
  let poOxml := odfPageOrderToOxml "ttb"
  let pName := paperSizeName 9
  let fpOff := resolveFirstPageNumber false (some 5)
  let fpDef := resolveFirstPageNumber true none
  let hdrLcr := parseSmlHeaderSections "&LConfidential&C&A&RPage &P of &N"
  let hdrAmp := parseSmlHeaderSections "R&&D Summary"
  let jsonOptNat := fun (o : Option Nat) => match o with | some n => toString n | none => "null"
  "    {\"id\":\"break-after-2-is-before-3\",\"input\":{\"ooxmlBreakAfter\":2},\"expected\":{\"odfBreakBefore\":" ++ toString brBef ++ "}},\n" ++
  "    {\"id\":\"break-before-3-is-after-2\",\"input\":{\"odfBreakBefore\":3},\"expected\":{\"ooxmlBreakAfter\":" ++ jsonOptNat brAftOk ++ "}},\n" ++
  "    {\"id\":\"break-before-1-invalid-none\",\"input\":{\"odfBreakBefore\":1},\"expected\":{\"ooxmlBreakAfter\":" ++ jsonOptNat brAftBad ++ "}},\n" ++
  "    {\"id\":\"page-order-overThenDown-to-ltr\",\"input\":{\"ooxmlPageOrder\":\"overThenDown\"},\"expected\":{\"odfPageOrder\":" ++ jsonOptStr poOdf ++ "}},\n" ++
  "    {\"id\":\"page-order-ttb-to-downThenOver\",\"input\":{\"odfPageOrder\":\"ttb\"},\"expected\":{\"ooxmlPageOrder\":" ++ jsonOptStr poOxml ++ "}},\n" ++
  "    {\"id\":\"paper-size-9-a4\",\"input\":{\"paperSize\":9},\"expected\":{\"name\":" ++ jsonOptStr pName ++ "}},\n" ++
  "    {\"id\":\"first-page-disabled-none\",\"input\":{\"useFirstPageNumber\":false,\"firstPageNumber\":5},\"expected\":{\"firstPage\":" ++ jsonOptNat fpOff ++ "}},\n" ++
  "    {\"id\":\"first-page-enabled-default-1\",\"input\":{\"useFirstPageNumber\":true,\"firstPageNumber\":null},\"expected\":{\"firstPage\":" ++ jsonOptNat fpDef ++ "}},\n" ++
  "    {\"id\":\"header-lcr-split\",\"input\":{\"headerRaw\":\"&LConfidential&C&A&RPage &P of &N\"},\"expected\":{\"left\":" ++ jsonStr hdrLcr.1 ++ ",\"center\":" ++ jsonStr hdrLcr.2.1 ++ ",\"right\":" ++ jsonStr hdrLcr.2.2 ++ "}},\n" ++
  "    {\"id\":\"header-amp-escape-and-default-center\",\"input\":{\"headerRaw\":\"R&&D Summary\"},\"expected\":{\"left\":" ++ jsonStr hdrAmp.1 ++ ",\"center\":" ++ jsonStr hdrAmp.2.1 ++ ",\"right\":" ++ jsonStr hdrAmp.2.2 ++ "}}\n"

def connectorsLinesCases : String :=
  let wDef := resolveLineWidthEmu none
  let wMax := resolveLineWidthEmu (some 99999999)
  let cSvg := ooxmlCapToSvg "rnd"
  let cOoxml := svgCapToOoxml "butt"
  let tOdf := ooxmlConnectorToOdf "bentConnector3"
  let tOoxml := odfConnectorToOoxml "curve"
  let aTri := hasArrowMarker (some "triangle")
  let aNone := hasArrowMarker (some "none")
  let eOk := connectorEndpointsValid [2, 3] (some 2) (some 3)
  let eBad := connectorEndpointsValid [2, 3] (some 2) (some 99)
  "    {\"id\":\"line-width-omitted-default\",\"input\":{\"lineWidthEmu\":null},\"expected\":{\"widthEmu\":" ++ toString wDef ++ "}},\n" ++
  "    {\"id\":\"line-width-clamped-max\",\"input\":{\"lineWidthEmu\":99999999},\"expected\":{\"widthEmu\":" ++ toString wMax ++ "}},\n" ++
  "    {\"id\":\"cap-rnd-to-round\",\"input\":{\"ooxmlCap\":\"rnd\"},\"expected\":{\"svgCap\":" ++ jsonOptStr cSvg ++ "}},\n" ++
  "    {\"id\":\"cap-butt-to-flat\",\"input\":{\"svgCap\":\"butt\"},\"expected\":{\"ooxmlCap\":" ++ jsonOptStr cOoxml ++ "}},\n" ++
  "    {\"id\":\"connector-bent-to-standard\",\"input\":{\"ooxmlConnector\":\"bentConnector3\"},\"expected\":{\"odfType\":" ++ jsonOptStr tOdf ++ "}},\n" ++
  "    {\"id\":\"connector-curve-to-curved\",\"input\":{\"odfType\":\"curve\"},\"expected\":{\"ooxmlConnector\":" ++ jsonOptStr tOoxml ++ "}},\n" ++
  "    {\"id\":\"arrow-triangle-present\",\"input\":{\"arrowType\":\"triangle\"},\"expected\":{\"hasMarker\":" ++ jsonBool aTri ++ "}},\n" ++
  "    {\"id\":\"arrow-none-absent\",\"input\":{\"arrowType\":\"none\"},\"expected\":{\"hasMarker\":" ++ jsonBool aNone ++ "}},\n" ++
  "    {\"id\":\"endpoints-both-present\",\"input\":{\"shapeIds\":[2,3],\"startId\":2,\"endId\":3},\"expected\":{\"valid\":" ++ jsonBool eOk ++ "}},\n" ++
  "    {\"id\":\"endpoints-dangling-end\",\"input\":{\"shapeIds\":[2,3],\"startId\":2,\"endId\":99},\"expected\":{\"valid\":" ++ jsonBool eBad ++ "}}\n"

def pdfSyntaxXrefCases : String :=
  let rOver := resolveXrefOffset [[(1, 100), (2, 200)], [(2, 450)]] 2
  let rBase := resolveXrefOffset [[(1, 100), (2, 200)], [(2, 450)]] 1
  let rMiss := resolveXrefOffset [[(1, 100)]] 9
  let v17 := isValidPdfVersion 1 7
  let v20 := isValidPdfVersion 2 0
  let v21 := isValidPdfVersion 2 1
  let freeF := isFreeXrefEntry "f"
  "    {\"id\":\"xref-later-revision-wins\",\"input\":{\"revisions\":[[[1,100],[2,200]],[[2,450]]],\"objNum\":2},\"expected\":{\"offset\":" ++ jsonOptNat rOver ++ "}},\n" ++
  "    {\"id\":\"xref-earlier-revision-fallback\",\"input\":{\"revisions\":[[[1,100],[2,200]],[[2,450]]],\"objNum\":1},\"expected\":{\"offset\":" ++ jsonOptNat rBase ++ "}},\n" ++
  "    {\"id\":\"xref-missing-obj-none\",\"input\":{\"revisions\":[[[1,100]]],\"objNum\":9},\"expected\":{\"offset\":" ++ jsonOptNat rMiss ++ "}},\n" ++
  "    {\"id\":\"pdf-version-1-7-valid\",\"input\":{\"major\":1,\"minor\":7},\"expected\":{\"valid\":" ++ jsonBool v17 ++ "}},\n" ++
  "    {\"id\":\"pdf-version-2-0-valid\",\"input\":{\"major\":2,\"minor\":0},\"expected\":{\"valid\":" ++ jsonBool v20 ++ "}},\n" ++
  "    {\"id\":\"pdf-version-2-1-invalid\",\"input\":{\"major\":2,\"minor\":1},\"expected\":{\"valid\":" ++ jsonBool v21 ++ "}},\n" ++
  "    {\"id\":\"xref-free-entry-f\",\"input\":{\"status\":\"f\"},\"expected\":{\"free\":" ++ jsonBool freeF ++ "}}\n"

def pdfPagesBoxesCases : String :=
  let cb := clampBoxToMedia 0 0 612 792 (-10) 20 700 750
  let r90 := normPageRotate 90
  let rNeg90 := normPageRotate (-90)
  let r450 := normPageRotate 450
  let uu1 := effectivePageDimPts 612 100
  let uu2 := effectivePageDimPts 612 200
  let inh := inheritPageAttr none (some "[0 0 612 792]")
  "    {\"id\":\"cropbox-clamped-to-mediabox\",\"input\":{\"mX0\":0,\"mY0\":0,\"mX1\":612,\"mY1\":792,\"cX0\":-10,\"cY0\":20,\"cX1\":700,\"cY1\":750},\"expected\":{\"x0\":" ++ toString cb.1 ++ ",\"y0\":" ++ toString cb.2.1 ++ ",\"x1\":" ++ toString cb.2.2.1 ++ ",\"y1\":" ++ toString cb.2.2.2 ++ "}},\n" ++
  "    {\"id\":\"rotate-90\",\"input\":{\"deg\":90},\"expected\":{\"rotate\":" ++ toString r90 ++ "}},\n" ++
  "    {\"id\":\"rotate-neg-90-to-270\",\"input\":{\"deg\":-90},\"expected\":{\"rotate\":" ++ toString rNeg90 ++ "}},\n" ++
  "    {\"id\":\"rotate-450-to-90\",\"input\":{\"deg\":450},\"expected\":{\"rotate\":" ++ toString r450 ++ "}},\n" ++
  "    {\"id\":\"userunit-identity-100\",\"input\":{\"rawPts\":612,\"userUnitScaled100\":100},\"expected\":{\"pts\":" ++ toString uu1 ++ "}},\n" ++
  "    {\"id\":\"userunit-double-200\",\"input\":{\"rawPts\":612,\"userUnitScaled100\":200},\"expected\":{\"pts\":" ++ toString uu2 ++ "}},\n" ++
  "    {\"id\":\"page-attr-inherits-parent\",\"input\":{\"pageVal\":null,\"parentVal\":\"[0 0 612 792]\"},\"expected\":{\"resolved\":" ++ jsonOptStr inh ++ "}}\n"

def pdfGraphicsCtmCases : String :=
  let pId := applyCtmPoint 1 0 0 1 0 0 72 720
  let pTr := applyCtmPoint 2 0 0 3 10 20 5 10
  let pa1 := pngPaethPredictor 10 20 15
  let paEq := pngPaethPredictor 42 42 42
  let bmMul := isValidBlendMode "Multiply"
  let bmLum := isValidBlendMode "Luminosity"
  let bmBad := isValidBlendMode "UnknownBlend"
  "    {\"id\":\"ctm-identity\",\"input\":{\"a\":1,\"b\":0,\"c\":0,\"d\":1,\"e\":0,\"f\":0,\"x\":72,\"y\":720},\"expected\":{\"x\":" ++ toString pId.1 ++ ",\"y\":" ++ toString pId.2 ++ "}},\n" ++
  "    {\"id\":\"ctm-scale-translate\",\"input\":{\"a\":2,\"b\":0,\"c\":0,\"d\":3,\"e\":10,\"f\":20,\"x\":5,\"y\":10},\"expected\":{\"x\":" ++ toString pTr.1 ++ ",\"y\":" ++ toString pTr.2 ++ "}},\n" ++
  "    {\"id\":\"paeth-predictor-basic\",\"input\":{\"a\":10,\"b\":20,\"c\":15},\"expected\":{\"pred\":" ++ toString pa1 ++ "}},\n" ++
  "    {\"id\":\"paeth-predictor-equal\",\"input\":{\"a\":42,\"b\":42,\"c\":42},\"expected\":{\"pred\":" ++ toString paEq ++ "}},\n" ++
  "    {\"id\":\"blend-multiply-valid\",\"input\":{\"blendMode\":\"Multiply\"},\"expected\":{\"valid\":" ++ jsonBool bmMul ++ "}},\n" ++
  "    {\"id\":\"blend-luminosity-valid\",\"input\":{\"blendMode\":\"Luminosity\"},\"expected\":{\"valid\":" ++ jsonBool bmLum ++ "}},\n" ++
  "    {\"id\":\"blend-unknown-invalid\",\"input\":{\"blendMode\":\"UnknownBlend\"},\"expected\":{\"valid\":" ++ jsonBool bmBad ++ "}}\n"

def pdfFontsSecurityCases : String :=
  let uTu := resolvePdfCharUnicode (some "A") (some "B")
  let uEnc := resolvePdfCharUnicode none (some "B")
  let permPrint := pdfPermAllows 4 3
  let permCopyOff := pdfPermAllows 4 5
  let cAes256 := selectPdfCipher 5 6
  let cRc4 := selectPdfCipher 2 3
  let ftOk := isValidPdfFontSubtype "Type0"
  let symTt := resolveTrueTypeGlyphSource true false false
  "    {\"id\":\"tounicode-beats-encoding\",\"input\":{\"toUnicode\":\"A\",\"encoding\":\"B\"},\"expected\":{\"text\":" ++ jsonOptStr uTu ++ "}},\n" ++
  "    {\"id\":\"encoding-fallback\",\"input\":{\"toUnicode\":null,\"encoding\":\"B\"},\"expected\":{\"text\":" ++ jsonOptStr uEnc ++ "}},\n" ++
  "    {\"id\":\"perm-bit3-print-allowed\",\"input\":{\"pMask\":4,\"bitPos\":3},\"expected\":{\"allowed\":" ++ jsonBool permPrint ++ "}},\n" ++
  "    {\"id\":\"perm-bit5-copy-denied\",\"input\":{\"pMask\":4,\"bitPos\":5},\"expected\":{\"allowed\":" ++ jsonBool permCopyOff ++ "}},\n" ++
  "    {\"id\":\"cipher-v5-r6-aes256\",\"input\":{\"v\":5,\"r\":6},\"expected\":{\"cipher\":" ++ jsonStr cAes256 ++ "}},\n" ++
  "    {\"id\":\"cipher-v2-r3-rc4\",\"input\":{\"v\":2,\"r\":3},\"expected\":{\"cipher\":" ++ jsonStr cRc4 ++ "}},\n" ++
  "    {\"id\":\"font-subtype-type0-valid\",\"input\":{\"fontSubtype\":\"Type0\"},\"expected\":{\"valid\":" ++ jsonBool ftOk ++ "}},\n" ++
  "    {\"id\":\"symbolic-truetype-empty-tounicode-uses-cmap\",\"input\":{\"isSymbolic\":true,\"hasEncoding\":false,\"hasNonEmptyToUnicode\":false},\"expected\":{\"glyphSource\":" ++ jsonStr symTt ++ "}},\n" ++
  "    {\"id\":\"sfnt-style-os2-bold-fallback\",\"input\":{\"macStyle\":0,\"os2WeightClass\":700,\"os2FsSelection\":0},\"expected\":{\"isBold\":" ++ jsonBool (sfntStyleIsBold 0 700 0) ++ ",\"isItalic\":" ++ jsonBool (sfntStyleIsItalic 0 0) ++ "}},\n" ++
  "    {\"id\":\"sfnt-style-macstyle-italic-fallback\",\"input\":{\"macStyle\":2,\"os2WeightClass\":400,\"os2FsSelection\":0},\"expected\":{\"isBold\":" ++ jsonBool (sfntStyleIsBold 2 400 0) ++ ",\"isItalic\":" ++ jsonBool (sfntStyleIsItalic 2 0) ++ "}},\n" ++
  "    {\"id\":\"agl-strip-suffix-ligature\",\"input\":{\"aglGlyphName\":\"t_h.1\"},\"expected\":{\"baseGlyph\":" ++ jsonStr (stripAglSuffix "t_h.1") ++ "}},\n" ++
  "    {\"id\":\"agl-strip-suffix-stylistic-alt\",\"input\":{\"aglGlyphName\":\"i.noconnect\"},\"expected\":{\"baseGlyph\":" ++ jsonStr (stripAglSuffix "i.noconnect") ++ "}},\n" ++
  "    {\"id\":\"tounicode-fffd-triggers-agl-fallback\",\"input\":{\"toUnicodeCandidate\":\"\\uFFFD\"},\"expected\":{\"fallbackToAgl\":" ++ jsonBool (shouldFallbackToAgl (some "\uFFFD")) ++ "}},\n" ++
  "    {\"id\":\"type1-leniv-0-encrypted\",\"input\":{\"type1LenIV\":0},\"expected\":{\"encrypted\":" ++ jsonBool (type1CharstringEncrypted 0) ++ "}},\n" ++
  "    {\"id\":\"type1-leniv-neg1-unencrypted\",\"input\":{\"type1LenIV\":-1},\"expected\":{\"encrypted\":" ++ jsonBool (type1CharstringEncrypted (-1)) ++ "}},\n" ++
  "    {\"id\":\"fontmatrix-sheared-not-pure-scale\",\"input\":{\"fmA\":1000,\"fmB\":0,\"fmC\":167,\"fmD\":1000},\"expected\":{\"pureScale\":" ++ jsonBool (isPureScaleFontMatrix 1000 0 167 1000) ++ "}},\n" ++
  "    {\"id\":\"trm-anisotropic-w9-096-applies\",\"input\":{\"trmSxMilli\":7680,\"trmSyMilli\":8000},\"expected\":{\"anisotropic\":" ++ jsonBool (anisotropicTrmScaleApplies 7680 8000) ++ "}}\n"

def pdfPatternsOcgSigCases : String :=
  let ocAll := evalOcmdPolicy "AllOn" [true, true]
  let ocAnyOff := evalOcmdPolicy "AnyOff" [true, false]
  let sh2 := isValidPdfShadingType 2
  let fn1 := isValidPdfFunctionType 1
  let brOk := isValidByteRange 0 100 150 50 200
  let mdp2 := docMdpAllows 2 "fillForm"
  let bom8 := detectPdfTextEncoding 239 187 191
  "    {\"id\":\"ocmd-allOn-true\",\"input\":{\"policy\":\"AllOn\",\"states\":[true,true]},\"expected\":{\"visible\":" ++ jsonBool ocAll ++ "}},\n" ++
  "    {\"id\":\"ocmd-anyOff-true\",\"input\":{\"policy\":\"AnyOff\",\"states\":[true,false]},\"expected\":{\"visible\":" ++ jsonBool ocAnyOff ++ "}},\n" ++
  "    {\"id\":\"shading-type-2-valid\",\"input\":{\"shadingType\":2},\"expected\":{\"valid\":" ++ jsonBool sh2 ++ "}},\n" ++
  "    {\"id\":\"function-type-1-invalid\",\"input\":{\"functionType\":1},\"expected\":{\"valid\":" ++ jsonBool fn1 ++ "}},\n" ++
  "    {\"id\":\"byterange-valid\",\"input\":{\"off1\":0,\"len1\":100,\"off2\":150,\"len2\":50,\"fileLen\":200},\"expected\":{\"valid\":" ++ jsonBool brOk ++ "}},\n" ++
  "    {\"id\":\"docmdp-p2-allows-fillForm\",\"input\":{\"docMdpP\":2,\"action\":\"fillForm\"},\"expected\":{\"allowed\":" ++ jsonBool mdp2 ++ "}},\n" ++
  "    {\"id\":\"text-bom-utf8\",\"input\":{\"b0\":239,\"b1\":187,\"b2\":191},\"expected\":{\"encoding\":" ++ jsonStr bom8 ++ "}}\n"

def pdfPathsExtGStateCases : String :=
  let lcOk := isValidLineCap 2
  let ljBad := isValidLineJoin 3
  let eoTwo := fillRuleIncludes true 2
  let nzTwo := fillRuleIncludes false 2
  let hexOdd := hexStringByteLen 5
  let linBad := isValidLinearizedLen 1024 1200
  let miterBevel := miterFallbackToBevel 12500 10000
  let clipCompound := pathRetainsActiveClip true 2 false
  let clipStroked := pathRetainsActiveClip true 1 true
  let pathOverImg := paintsOnTop 2 3
  let imgState := imageDoInheritsState true true
  "    {\"id\":\"linecap-2-valid\",\"input\":{\"lc\":2},\"expected\":{\"valid\":" ++ jsonBool lcOk ++ "}},\n" ++
  "    {\"id\":\"linejoin-3-invalid\",\"input\":{\"lj\":3},\"expected\":{\"valid\":" ++ jsonBool ljBad ++ "}},\n" ++
  "    {\"id\":\"fill-evenodd-2-outside\",\"input\":{\"evenOdd\":true,\"crossings\":2},\"expected\":{\"inside\":" ++ jsonBool eoTwo ++ "}},\n" ++
  "    {\"id\":\"fill-nonzero-2-inside\",\"input\":{\"evenOdd\":false,\"crossings\":2},\"expected\":{\"inside\":" ++ jsonBool nzTwo ++ "}},\n" ++
  "    {\"id\":\"hex-string-5-digits-3-bytes\",\"input\":{\"hexDigits\":5},\"expected\":{\"bytes\":" ++ toString hexOdd ++ "}},\n" ++
  "    {\"id\":\"linearized-length-mismatch\",\"input\":{\"declaredLen\":1024,\"actualLen\":1200},\"expected\":{\"valid\":" ++ jsonBool linBad ++ "}},\n" ++
  "    {\"id\":\"miter-exceeds-limit-bevel\",\"input\":{\"miterRatioScaled1000\":12500,\"miterLimitScaled1000\":10000},\"expected\":{\"bevel\":" ++ jsonBool miterBevel ++ "}},\n" ++
  "    {\"id\":\"clip-compound-re-fstar-retains-clip\",\"input\":{\"hasActiveClip\":true,\"subpathCount\":2,\"isStroked\":false},\"expected\":{\"clipped\":" ++ jsonBool clipCompound ++ "}},\n" ++
  "    {\"id\":\"clip-stroked-path-retains-clip\",\"input\":{\"hasActiveClip\":true,\"subpathCount\":1,\"isStroked\":true},\"expected\":{\"clipped\":" ++ jsonBool clipStroked ++ "}},\n" ++
  "    {\"id\":\"painters-order-path-over-image\",\"input\":{\"earlierOpIdx\":2,\"laterOpIdx\":3},\"expected\":{\"onTop\":" ++ jsonBool pathOverImg ++ "}},\n" ++
  "    {\"id\":\"image-do-inherits-bm-and-clip\",\"input\":{\"hasActiveBlendMode\":true,\"imageHasActiveClip\":true},\"expected\":{\"inheritsBlendMode\":" ++ jsonBool imgState.1 ++ ",\"inheritsClip\":" ++ jsonBool imgState.2 ++ "}}\n"

def pdfInteractiveStructureCases : String :=
  let prOk := annotIsPrintable 4
  let prHid := annotIsPrintable 6
  let noView := annotIsHiddenOrNoView 32
  let roField := fieldIsReadOnly 1
  let jsUnsafe := isUnsafePdfAction "JavaScript"
  let transOk := isValidPageTransition "Dissolve"
  let mScale := measureScaleUnits 72 10 72
  "    {\"id\":\"annot-print-bit3-only\",\"input\":{\"flags\":4},\"expected\":{\"printable\":" ++ jsonBool prOk ++ "}},\n" ++
  "    {\"id\":\"annot-hidden-overrides-print\",\"input\":{\"flags\":6},\"expected\":{\"printable\":" ++ jsonBool prHid ++ "}},\n" ++
  "    {\"id\":\"annot-noview-bit6-suppressed\",\"input\":{\"flags\":32},\"expected\":{\"suppressed\":" ++ jsonBool noView ++ "}},\n" ++
  "    {\"id\":\"field-readonly-bit1\",\"input\":{\"ff\":1},\"expected\":{\"readOnly\":" ++ jsonBool roField ++ "}},\n" ++
  "    {\"id\":\"action-javascript-unsafe\",\"input\":{\"actionType\":\"JavaScript\"},\"expected\":{\"unsafe\":" ++ jsonBool jsUnsafe ++ "}},\n" ++
  "    {\"id\":\"transition-dissolve-valid\",\"input\":{\"style\":\"Dissolve\"},\"expected\":{\"valid\":" ++ jsonBool transOk ++ "}},\n" ++
  "    {\"id\":\"measure-72pt-at-10-per-inch\",\"input\":{\"pts\":72,\"scaleNum\":10,\"scaleDen\":72},\"expected\":{\"units\":" ++ toString mScale ++ "}}\n"

def pdfCryptoAndFiltersCases : String :=
  let kb5 := pdfEncryptKeyBytes 5 128
  let obj5 := pdfEncryptNeedsObjKey 5
  let obj4 := pdfEncryptNeedsObjKey 4
  let ccG4 := ccittModeName (-1)
  let dct3 := dctDefaultColorTransform 3
  let a85 := ascii85DecodedBytes 8
  let qp := quadPointsRectCount 16
  "    {\"id\":\"encrypt-v5-key-32-bytes\",\"input\":{\"v\":5,\"lengthBits\":128},\"expected\":{\"bytes\":" ++ toString kb5 ++ "}},\n" ++
  "    {\"id\":\"encrypt-v5-no-per-object-key\",\"input\":{\"v\":5},\"expected\":{\"needsObjKey\":" ++ jsonBool obj5 ++ "}},\n" ++
  "    {\"id\":\"encrypt-v4-needs-per-object-key\",\"input\":{\"v\":4},\"expected\":{\"needsObjKey\":" ++ jsonBool obj4 ++ "}},\n" ++
  "    {\"id\":\"ccitt-k-neg1-group4\",\"input\":{\"k\":-1},\"expected\":{\"mode\":" ++ jsonStr ccG4 ++ "}},\n" ++
  "    {\"id\":\"dct-3comp-default-transform-1\",\"input\":{\"components\":3},\"expected\":{\"colorTransform\":" ++ toString dct3 ++ "}},\n" ++
  "    {\"id\":\"ascii85-8-chars-6-bytes\",\"input\":{\"chars\":8},\"expected\":{\"bytes\":" ++ toString a85 ++ "}},\n" ++
  "    {\"id\":\"quadpoints-16-nums-2-quads\",\"input\":{\"coordsLen\":16},\"expected\":{\"quads\":" ++ toString qp ++ "}}\n"

def pdfDocFormattingCases : String :=
  let adv := pdfHorizGlyphAdvanceMilliPt 600 (-120) 12 0 2 true 100
  let vp90 := pdfViewportDims 18 18 594 774 90
  let vy := pdfToViewportY 774 720
  let trClip := pdfTextRenderingClips 5
  let trFill := pdfTextRenderingFills 3
  let twCid := pdfWordSpacingApplies true 32
  let effFs := pdfEffectiveFontSize 1 12
  let tjKern := classifyTjAdjustment (-40) 333
  let tjTrack := classifyTjAdjustment (-150) 333
  let tjSpace := classifyTjAdjustment (-330) 333
  let tjTab := classifyTjAdjustment (-700) 333
  "    {\"id\":\"horiz-advance-tj-neg120-space\",\"input\":{\"w0\":600,\"tjAdj\":-120,\"tfs\":12,\"tc\":0,\"tw\":2,\"isSingleByteSpace\":true,\"tzPct\":100},\"expected\":{\"milliPt\":" ++ toString adv ++ "}},\n" ++
  "    {\"id\":\"viewport-rot90-swaps-dims\",\"input\":{\"x0\":18,\"y0\":18,\"x1\":594,\"y1\":774,\"rotDeg\":90},\"expected\":{\"width\":" ++ toString vp90.1 ++ ",\"height\":" ++ toString vp90.2 ++ "}},\n" ++
  "    {\"id\":\"pdf-to-viewport-y-flip\",\"input\":{\"cropTopY\":774,\"pdfY\":720},\"expected\":{\"screenY\":" ++ toString vy ++ "}},\n" ++
  "    {\"id\":\"tr-mode-5-clips\",\"input\":{\"trClip\":5},\"expected\":{\"clips\":" ++ jsonBool trClip ++ "}},\n" ++
  "    {\"id\":\"tr-mode-3-invisible-no-fill\",\"input\":{\"trFill\":3},\"expected\":{\"fills\":" ++ jsonBool trFill ++ "}},\n" ++
  "    {\"id\":\"tw-cid-0x0020-ignored\",\"input\":{\"isMultiByte\":true,\"charCode\":32},\"expected\":{\"applies\":" ++ jsonBool twCid ++ "}},\n" ++
  "    {\"id\":\"effective-font-size-tm-12\",\"input\":{\"tfs\":1,\"tmScaleY\":12},\"expected\":{\"pts\":" ++ toString effFs ++ "}},\n" ++
  "    {\"id\":\"tj-regime-kerning\",\"input\":{\"tjAdj\":-40,\"spaceWidth\":333},\"expected\":{\"regime\":" ++ jsonStr tjKern ++ "}},\n" ++
  "    {\"id\":\"tj-regime-tracking\",\"input\":{\"tjAdj\":-150,\"spaceWidth\":333},\"expected\":{\"regime\":" ++ jsonStr tjTrack ++ "}},\n" ++
  "    {\"id\":\"tj-regime-word-space\",\"input\":{\"tjAdj\":-330,\"spaceWidth\":333},\"expected\":{\"regime\":" ++ jsonStr tjSpace ++ "}},\n" ++
  "    {\"id\":\"tj-regime-tabular-jump\",\"input\":{\"tjAdj\":-700,\"spaceWidth\":333},\"expected\":{\"regime\":" ++ jsonStr tjTab ++ "}},\n" ++
  "    {\"id\":\"basefont-suffix-blkcn-900\",\"input\":{\"baseFontSuffix\":\"-BlkCn\"},\"expected\":{\"weight\":" ++ toString (parseBaseFontWeight "-BlkCn") ++ "}}\n"

def pdfShadingCompositionCases : String :=
  let ua := pdfUnionAlphaMilli 500 500
  let mul := pdfBlendMultiplyMilli 500 800
  let scr := pdfBlendScreenMilli 500 800
  let dif := pdfBlendDiffMilli 300 750
  let lum := pdfLuminosityMilli 1000 500 0
  let col := pdfOutlineInitiallyCollapsed (-3)
  let cov := pdfPageSpreadSoloCover "TwoPageRight"
  "    {\"id\":\"union-alpha-500-500-is-750\",\"input\":{\"ab\":500,\"as\":500},\"expected\":{\"alphaMilli\":" ++ toString ua ++ "}},\n" ++
  "    {\"id\":\"blend-multiply-500-800\",\"input\":{\"op\":\"Multiply\",\"cb\":500,\"cs\":800},\"expected\":{\"milli\":" ++ toString mul ++ "}},\n" ++
  "    {\"id\":\"blend-screen-500-800\",\"input\":{\"op\":\"Screen\",\"cb\":500,\"cs\":800},\"expected\":{\"milli\":" ++ toString scr ++ "}},\n" ++
  "    {\"id\":\"blend-diff-300-750\",\"input\":{\"op\":\"Difference\",\"cb\":300,\"cs\":750},\"expected\":{\"milli\":" ++ toString dif ++ "}},\n" ++
  "    {\"id\":\"pdf-luminosity-1000-500-0\",\"input\":{\"r\":1000,\"g\":500,\"b\":0},\"expected\":{\"lumMilli\":" ++ toString lum ++ "}},\n" ++
  "    {\"id\":\"outline-neg3-collapsed\",\"input\":{\"outlineCount\":-3},\"expected\":{\"collapsed\":" ++ jsonBool col ++ "}},\n" ++
  "    {\"id\":\"page-layout-twopageright-solo-cover\",\"input\":{\"pageLayout\":\"TwoPageRight\"},\"expected\":{\"soloCover\":" ++ jsonBool cov ++ "}}\n"

def pdfColorProducersCases : String :=
  let rgb := pdfCmykToRgbMilli 200 400 0 100
  let sing := pdfIsSingularMatrix 2 4 1 2
  let wNeg := pdfRectWindingSign (-100) 50
  let hiv := pdfIndexedHivalValid 256
  let fck := pdfFontCacheKeysDistinct 12 0 47 0
  let riOk := pdfIsValidRenderingIntent "Perceptual"
  let h7 := pdfHeadingLevelValid 7
  "    {\"id\":\"cmyk-to-rgb-milli\",\"input\":{\"c\":200,\"m\":400,\"y\":0,\"k\":100},\"expected\":{\"r\":" ++ toString rgb.1 ++ ",\"g\":" ++ toString rgb.2.1 ++ ",\"b\":" ++ toString rgb.2.2 ++ "}},\n" ++
  "    {\"id\":\"singular-matrix-2-4-1-2\",\"input\":{\"a\":2,\"b\":4,\"c\":1,\"d\":2},\"expected\":{\"singular\":" ++ jsonBool sing ++ "}},\n" ++
  "    {\"id\":\"rect-neg-width-cw-winding\",\"input\":{\"w\":-100,\"h\":50},\"expected\":{\"winding\":" ++ toString wNeg ++ "}},\n" ++
  "    {\"id\":\"indexed-hival-256-invalid\",\"input\":{\"hival\":256},\"expected\":{\"valid\":" ++ jsonBool hiv ++ "}},\n" ++
  "    {\"id\":\"font-cache-keys-distinct-objnums\",\"input\":{\"obj1\":12,\"gen1\":0,\"obj2\":47,\"gen2\":0},\"expected\":{\"distinct\":" ++ jsonBool fck ++ "}},\n" ++
  "    {\"id\":\"rendering-intent-perceptual-valid\",\"input\":{\"intent\":\"Perceptual\"},\"expected\":{\"valid\":" ++ jsonBool riOk ++ "}},\n" ++
  "    {\"id\":\"pdf20-heading-h7-valid\",\"input\":{\"headingLevel\":7},\"expected\":{\"valid\":" ++ jsonBool h7 ++ "}}\n"

def presentationVisualsMediaCases : String :=
  let cr := cropDimEmu 1000000 10000 20000
  let bgIdx := styleRefListKind 1002
  let insLR := bodyPrInsetEmu none true
  let insTB := bodyPrInsetEmu none false
  let anc := pmlAnchorToOdf "ctr"
  let morph := isMorphExplicitPairName "!!HeroCard"
  let bul := bulletFirstLineEmu 342900 (-342900)
  "    {\"id\":\"srcrect-crop-10pct-20pct\",\"input\":{\"origEmu\":1000000,\"startPer100k\":10000,\"endPer100k\":20000},\"expected\":{\"emu\":" ++ toString cr ++ "}},\n" ++
  "    {\"id\":\"style-ref-idx-1002-bgfill\",\"input\":{\"styleIdx\":1002},\"expected\":{\"list\":" ++ jsonStr bgIdx ++ "}},\n" ++
  "    {\"id\":\"bodypr-default-lr-inset\",\"input\":{\"explicit\":null,\"isHorizontal\":true},\"expected\":{\"emu\":" ++ toString insLR ++ "}},\n" ++
  "    {\"id\":\"bodypr-default-tb-inset\",\"input\":{\"explicit\":null,\"isHorizontal\":false},\"expected\":{\"emu\":" ++ toString insTB ++ "}},\n" ++
  "    {\"id\":\"pml-anchor-ctr-to-middle\",\"input\":{\"anchor\":\"ctr\"},\"expected\":{\"odf\":" ++ jsonOptStr anc ++ "}},\n" ++
  "    {\"id\":\"morph-double-bang-match\",\"input\":{\"shapeName\":\"!!HeroCard\"},\"expected\":{\"explicitPair\":" ++ jsonBool morph ++ "}},\n" ++
  "    {\"id\":\"hanging-bullet-marl-plus-neg-indent\",\"input\":{\"marL\":342900,\"indent\":-342900},\"expected\":{\"firstLineEmu\":" ++ toString bul ++ "}}\n"

def presentationMastersAnimCases : String :=
  let bgLay := resolveSlideBg none (some "layoutGrad") (some "masterSolid")
  let bgDef := resolveSlideBg none none none
  let jmp := ppactionJumpToOdf "endshow"
  let safeProg := isSafePpaction "ppaction://program"
  let mVis := masterShapesVisible true false
  let mot := motionNormToEmu 500 9144000
  let rot := animRotToWholeDeg 21600000
  "    {\"id\":\"bg-cascade-layout-over-master\",\"input\":{\"sldBg\":null,\"layoutBg\":\"layoutGrad\",\"masterBg\":\"masterSolid\"},\"expected\":{\"bg\":" ++ jsonStr bgLay ++ "}},\n" ++
  "    {\"id\":\"bg-cascade-default-white\",\"input\":{\"sldBg\":null,\"layoutBg\":null,\"masterBg\":null},\"expected\":{\"bg\":" ++ jsonStr bgDef ++ "}},\n" ++
  "    {\"id\":\"ppaction-endshow-to-stop\",\"input\":{\"jump\":\"endshow\"},\"expected\":{\"odf\":" ++ jsonOptStr jmp ++ "}},\n" ++
  "    {\"id\":\"ppaction-program-unsafe\",\"input\":{\"actionUri\":\"ppaction://program\"},\"expected\":{\"safe\":" ++ jsonBool safeProg ++ "}},\n" ++
  "    {\"id\":\"show-master-sp-false-hides\",\"input\":{\"layoutShow\":true,\"slideShow\":false},\"expected\":{\"visible\":" ++ jsonBool mVis ++ "}},\n" ++
  "    {\"id\":\"motion-half-slide-width-emu\",\"input\":{\"normMilli\":500,\"sldDimEmu\":9144000},\"expected\":{\"emu\":" ++ toString mot ++ "}},\n" ++
  "    {\"id\":\"anim-rot-360-deg\",\"input\":{\"sixtyThousandths\":21600000},\"expected\":{\"deg\":" ++ toString rot ++ "}}\n"

def pdfArchivalAndFormsCases : String :=
  let a1Ok := isPdfA1Permitted false false "FlateDecode"
  let a1Lzw := isPdfA1Permitted false false "LZWDecode"
  let xConf := pdfXBoxConflict true true
  let subOk := isValidSubsetPrefix "ABCDEF+Helvetica"
  let subBad := isValidSubsetPrefix "Abcdef+Helvetica"
  let qCtr := resolveFormFieldQuadding 1
  let comb := combCellWidthMilliPt 100 5
  let autoDa := isAutoFontSizeDa 0
  let eiOk := isValidInlineImageEnd true true
  "    {\"id\":\"pdfa1-flate-permitted\",\"input\":{\"hasEncrypt\":false,\"hasTransparency\":false,\"filterName\":\"FlateDecode\"},\"expected\":{\"permitted\":" ++ jsonBool a1Ok ++ "}},\n" ++
  "    {\"id\":\"pdfa1-lzw-forbidden\",\"input\":{\"hasEncrypt\":false,\"hasTransparency\":false,\"filterName\":\"LZWDecode\"},\"expected\":{\"permitted\":" ++ jsonBool a1Lzw ++ "}},\n" ++
  "    {\"id\":\"pdfx-trim-and-art-conflict\",\"input\":{\"hasTrimBox\":true,\"hasArtBox\":true},\"expected\":{\"conflict\":" ++ jsonBool xConf ++ "}},\n" ++
  "    {\"id\":\"subset-prefix-valid-6-upper\",\"input\":{\"baseFont\":\"ABCDEF+Helvetica\"},\"expected\":{\"valid\":" ++ jsonBool subOk ++ "}},\n" ++
  "    {\"id\":\"subset-prefix-invalid-lowercase\",\"input\":{\"baseFont\":\"Abcdef+Helvetica\"},\"expected\":{\"valid\":" ++ jsonBool subBad ++ "}},\n" ++
  "    {\"id\":\"form-quadding-1-center\",\"input\":{\"q\":1},\"expected\":{\"align\":" ++ jsonStr qCtr ++ "}},\n" ++
  "    {\"id\":\"comb-100pt-5-cells\",\"input\":{\"rectWidthPts\":100,\"maxLen\":5},\"expected\":{\"cellMilliPt\":" ++ toString comb ++ "}},\n" ++
  "    {\"id\":\"da-0-tf-auto-size\",\"input\":{\"tfSizeMilliPt\":0},\"expected\":{\"autoSize\":" ++ jsonBool autoDa ++ "}},\n" ++
  "    {\"id\":\"inline-image-ei-delimited\",\"input\":{\"prevIsWhitespace\":true,\"nextIsWhitespaceOrDelim\":true},\"expected\":{\"valid\":" ++ jsonBool eiOk ++ "}},\n" ++
  "    {\"id\":\"widget-label-tu-beats-contents\",\"input\":{\"tu\":\"Email address\",\"parentTu\":\"Contact\",\"contents\":\"Enter email\",\"t\":\"email\"},\"expected\":{\"label\":" ++ jsonOptStr (resolveWidgetAccessibleLabel (some "Email address") (some "Contact") (some "Enter email") (some "email")) ++ "}},\n" ++
  "    {\"id\":\"widget-label-parent-tu-fallback\",\"input\":{\"tu\":null,\"parentTu\":\"Shipping address\",\"contents\":\"Line 1\",\"t\":\"addr1\"},\"expected\":{\"label\":" ++ jsonOptStr (resolveWidgetAccessibleLabel none (some "Shipping address") (some "Line 1") (some "addr1")) ++ "}},\n" ++
  "    {\"id\":\"page-tabs-structure-order-valid\",\"input\":{\"pageTabs\":\"S\"},\"expected\":{\"valid\":" ++ jsonBool (isValidPageTabsOrder "S") ++ "}},\n" ++
  "    {\"id\":\"marked-content-artifact-excluded\",\"input\":{\"isArtifact\":true,\"actualText\":\"Page 1\",\"glyphText\":\"1\"},\"expected\":{\"text\":" ++ jsonOptStr (resolveMarkedContentText true (some "Page 1") "1") ++ "}},\n" ++
  "    {\"id\":\"marked-content-actualtext-replaces-glyphs\",\"input\":{\"isArtifact\":false,\"actualText\":\"fi\",\"glyphText\":\"?\"},\"expected\":{\"text\":" ++ jsonOptStr (resolveMarkedContentText false (some "fi") "?") ++ "}},\n" ++
  "    {\"id\":\"table-th-scope-column-valid\",\"input\":{\"tableScope\":\"Column\"},\"expected\":{\"valid\":" ++ jsonBool (isValidTableHeaderScope "Column") ++ "}},\n" ++
  "    {\"id\":\"rtl-extraction-actualtext-precedence\",\"input\":{\"hasActualText\":true,\"hasReversedChars\":true,\"isVisualRtlRun\":true},\"expected\":{\"mode\":" ++ jsonStr (resolveRtlExtractionMode true true true) ++ "}},\n" ++
  "    {\"id\":\"rtl-extraction-visual-rtl-reverses\",\"input\":{\"hasActualText\":false,\"hasReversedChars\":false,\"isVisualRtlRun\":true},\"expected\":{\"mode\":" ++ jsonStr (resolveRtlExtractionMode false false true) ++ "}},\n" ++
  "    {\"id\":\"rtl-bracket-mirror-open-paren\",\"input\":{\"rtlBracket\":\"(\"},\"expected\":{\"mirrored\":" ++ jsonStr (mirrorRtlBracket "(") ++ "}}\n"

def pdfViewerEdgeCasesCases : String :=
  let rb := predictorRowBytes 10 3 8
  let pb := predictorPixelBytes 3 4
  let predOk := isValidPdfPredictor 12
  let predBad := isValidPdfPredictor 5
  let luma := luminosityMilli 1000 500 0
  let encExempt := shouldEncryptPdfObject 7 7 false false
  let fsKey := fileSpecKeyPriority true true false true false
  let genOk := isValidXrefGen 65535
  let hair := clampHairlineWidthMilliPt 0 500
  "    {\"id\":\"predictor-row-10px-rgb-8bpc\",\"input\":{\"columns\":10,\"colors\":3,\"bpc\":8},\"expected\":{\"rowBytes\":" ++ toString rb ++ "}},\n" ++
  "    {\"id\":\"predictor-pixel-3c-4bpc\",\"input\":{\"colors\":3,\"bpc\":4},\"expected\":{\"pixelBytes\":" ++ toString pb ++ "}},\n" ++
  "    {\"id\":\"predictor-12-valid\",\"input\":{\"predictor\":12},\"expected\":{\"valid\":" ++ jsonBool predOk ++ "}},\n" ++
  "    {\"id\":\"predictor-5-invalid\",\"input\":{\"predictor\":5},\"expected\":{\"valid\":" ++ jsonBool predBad ++ "}},\n" ++
  "    {\"id\":\"smask-luma-1000-500-0\",\"input\":{\"rMilli\":1000,\"gMilli\":500,\"bMilli\":0},\"expected\":{\"yMilli\":" ++ toString luma ++ "}},\n" ++
  "    {\"id\":\"encrypt-dict-self-exempt\",\"input\":{\"objNum\":7,\"encryptObjNum\":7,\"isXrefStream\":false,\"isUnencryptedMeta\":false},\"expected\":{\"encrypt\":" ++ jsonBool encExempt ++ "}},\n" ++
  "    {\"id\":\"filespec-uf-beats-f-and-dos\",\"input\":{\"hasUf\":true,\"hasF\":true,\"hasUnix\":false,\"hasDos\":true,\"hasMac\":false},\"expected\":{\"key\":" ++ jsonStr fsKey ++ "}},\n" ++
  "    {\"id\":\"xref-gen-65535-valid\",\"input\":{\"gen\":65535},\"expected\":{\"valid\":" ++ jsonBool genOk ++ "}},\n" ++
  "    {\"id\":\"hairline-0w-clamps-to-1px\",\"input\":{\"lineWidthMilliPt\":0,\"minDevicePixelMilliPt\":500},\"expected\":{\"widthMilliPt\":" ++ toString hair ++ "}}\n"

def pdfImageAndFunctionsCases : String :=
  let ckHit := isColorKeyMasked 250 245 255
  let ckMiss := isColorKeyMasked 240 245 255
  let unmat := unmatteChannelMilli 500 1000 500
  let stMid := selectStitchingSubfunction 500 [250, 750]
  let stEnd := selectStitchingSubfunction 1000 [250, 750]
  let bpsOk := isValidBitsPerSample 12
  let bgSh := shadingUsesBackground false
  let ocgPr := effectiveOcgVisible false true true (some false) (some true)
  let jpx2 := jpxSmaskMode 2
  "    {\"id\":\"colorkey-250-in-245-255\",\"input\":{\"sample\":250,\"minVal\":245,\"maxVal\":255},\"expected\":{\"masked\":" ++ jsonBool ckHit ++ "}},\n" ++
  "    {\"id\":\"colorkey-240-outside-245-255\",\"input\":{\"sample\":240,\"minVal\":245,\"maxVal\":255},\"expected\":{\"masked\":" ++ jsonBool ckMiss ++ "}},\n" ++
  "    {\"id\":\"matte-unpreblend-half-alpha\",\"input\":{\"preblendedMilli\":500,\"matteMilli\":1000,\"alphaMilli\":500},\"expected\":{\"channelMilli\":" ++ toString unmat ++ "}},\n" ++
  "    {\"id\":\"stitching-500-selects-idx-1\",\"input\":{\"x\":500,\"bounds\":[250,750]},\"expected\":{\"index\":" ++ toString stMid ++ "}},\n" ++
  "    {\"id\":\"stitching-1000-selects-last-idx-2\",\"input\":{\"x\":1000,\"bounds\":[250,750]},\"expected\":{\"index\":" ++ toString stEnd ++ "}},\n" ++
  "    {\"id\":\"func0-bps-12-valid\",\"input\":{\"bps\":12},\"expected\":{\"valid\":" ++ jsonBool bpsOk ++ "}},\n" ++
  "    {\"id\":\"shading-sh-ignores-background\",\"input\":{\"isPatternPaint\":false},\"expected\":{\"usesBackground\":" ++ jsonBool bgSh ++ "}},\n" ++
  "    {\"id\":\"ocg-print-usage-off-hides\",\"input\":{\"userSet\":false,\"baseVisible\":true,\"isPrint\":true,\"printState\":false,\"viewState\":true},\"expected\":{\"visible\":" ++ jsonBool ocgPr ++ "}},\n" ++
  "    {\"id\":\"jpx-smask-in-data-2-premultiplied\",\"input\":{\"smaskInData\":2},\"expected\":{\"mode\":" ++ jsonStr jpx2 ++ "}}\n"

def vmlMetafilesCases : String :=
  let pVal := vmlProjectCoord 500 0 1000 200
  let fHalf := vmlFixed65536ToPerMille 32768
  let flip := vmlNormalizeFlip "xy"
  let sigOk := isEmfSignature 1179469088
  let twips := emfFrameHundredthMmToTwips 0 2540
  let stockOk := emfIsStockObject 2147483648
  let slotStock := emfIsStockObject 1
  let idOk := isEmfPlusCommentId 726027589
  let dualOk := emfPlusIsDualMode 1
  let contOk := emfPlusIsContinuation 32768
  "    {\"id\":\"vml-project-midpoint\",\"input\":{\"x\":500,\"coordOrigin\":0,\"coordSize\":1000,\"boxExtent\":200},\"expected\":{\"projected\":" ++ toString pVal ++ "}},\n" ++
  "    {\"id\":\"vml-fixed-65536-half\",\"input\":{\"vmlFixed65536\":32768},\"expected\":{\"perMille\":" ++ toString fHalf ++ "}},\n" ++
  "    {\"id\":\"vml-flip-xy\",\"input\":{\"vmlFlip\":\"xy\"},\"expected\":{\"flipX\":" ++ jsonBool flip.1 ++ ",\"flipY\":" ++ jsonBool flip.2 ++ "}},\n" ++
  "    {\"id\":\"emf-signature-valid\",\"input\":{\"emfSignature\":1179469088},\"expected\":{\"valid\":" ++ jsonBool sigOk ++ "}},\n" ++
  "    {\"id\":\"emf-frame-1inch-twips\",\"input\":{\"emfFrameLo\":0,\"emfFrameHi\":2540},\"expected\":{\"twips\":" ++ toString twips ++ "}},\n" ++
  "    {\"id\":\"emf-stock-object-white-brush\",\"input\":{\"emfIhObject\":2147483648},\"expected\":{\"isStock\":" ++ jsonBool stockOk ++ "}},\n" ++
  "    {\"id\":\"emf-handle-table-slot-1\",\"input\":{\"emfIhObject\":1},\"expected\":{\"isStock\":" ++ jsonBool slotStock ++ "}},\n" ++
  "    {\"id\":\"emfplus-comment-id-valid\",\"input\":{\"emfPlusCommentId\":726027589},\"expected\":{\"valid\":" ++ jsonBool idOk ++ "}},\n" ++
  "    {\"id\":\"emfplus-dual-mode-flag\",\"input\":{\"emfPlusDualFlags\":1},\"expected\":{\"isDual\":" ++ jsonBool dualOk ++ "}},\n" ++
  "    {\"id\":\"emfplus-continuation-flag\",\"input\":{\"emfPlusContFlags\":32768},\"expected\":{\"isContinuation\":" ++ jsonBool contOk ++ "}}\n"

def jsonOptInt (o : Option Int) : String :=
  match o with
  | some n => toString n
  | none => "null"

def dmlGuidesEffectsCases : String :=
  let g1 := evalGuideOp "*/" 1000 25000 100000
  let g2 := evalGuideOp "+-" 500 200 100
  let g3 := evalGuideOp "+/" 300 500 2
  let g4 := evalGuideOp "?:" 1 42 99
  let g5 := evalGuideOp "pin" 0 75000 50000
  let g6 := evalGuideOp "abs" (-360) 0 0
  let b7 := builtInGuideVal "ss" 800 500
  let b8 := builtInGuideVal "cd4" 800 500
  let a9 := clampAlphaModFix 125000
  let s10 := smartArtRenderSource true true
  let p11 := isSemanticSmartArtPoint "node"
  let p12 := isSemanticSmartArtPoint "pres"
  "    {\"id\":\"guide-muldiv\",\"input\":{\"guideOp\":\"*/\",\"x\":1000,\"y\":25000,\"z\":100000},\"expected\":{\"value\":" ++ toString g1 ++ "}},\n" ++
  "    {\"id\":\"guide-addsub\",\"input\":{\"guideOp\":\"+-\",\"x\":500,\"y\":200,\"z\":100},\"expected\":{\"value\":" ++ toString g2 ++ "}},\n" ++
  "    {\"id\":\"guide-adddiv\",\"input\":{\"guideOp\":\"+/\",\"x\":300,\"y\":500,\"z\":2},\"expected\":{\"value\":" ++ toString g3 ++ "}},\n" ++
  "    {\"id\":\"guide-ifelse-pos\",\"input\":{\"guideOp\":\"?:\",\"x\":1,\"y\":42,\"z\":99},\"expected\":{\"value\":" ++ toString g4 ++ "}},\n" ++
  "    {\"id\":\"guide-pin-clamp-high\",\"input\":{\"guideOp\":\"pin\",\"x\":0,\"y\":75000,\"z\":50000},\"expected\":{\"value\":" ++ toString g5 ++ "}},\n" ++
  "    {\"id\":\"guide-abs-neg\",\"input\":{\"guideOp\":\"abs\",\"x\":-360,\"y\":0,\"z\":0},\"expected\":{\"value\":" ++ toString g6 ++ "}},\n" ++
  "    {\"id\":\"builtin-ss\",\"input\":{\"builtInName\":\"ss\",\"w\":800,\"h\":500},\"expected\":{\"value\":" ++ jsonOptInt b7 ++ "}},\n" ++
  "    {\"id\":\"builtin-cd4\",\"input\":{\"builtInName\":\"cd4\",\"w\":800,\"h\":500},\"expected\":{\"value\":" ++ jsonOptInt b8 ++ "}},\n" ++
  "    {\"id\":\"alpha-mod-fix-clamp\",\"input\":{\"alphaModFix\":125000},\"expected\":{\"clamped\":" ++ toString a9 ++ "}},\n" ++
  "    {\"id\":\"smartart-prefers-dsp\",\"input\":{\"hasDspDrawing\":true,\"hasDataModel\":true},\"expected\":{\"source\":" ++ jsonStr s10 ++ "}},\n" ++
  "    {\"id\":\"smartart-node-semantic\",\"input\":{\"smartArtPtType\":\"node\"},\"expected\":{\"semantic\":" ++ jsonBool p11 ++ "}},\n" ++
  "    {\"id\":\"smartart-pres-not-semantic\",\"input\":{\"smartArtPtType\":\"pres\"},\"expected\":{\"semantic\":" ++ jsonBool p12 ++ "}}\n"

def wmlModernCases : String :=
  let trFinal := resolveTrackedFormatView "12pt" "10pt" false
  let trOrig := resolveTrackedFormatView "12pt" "10pt" true
  let doneOne := isCommentResolved (some "1")
  let doneAbsent := isCommentResolved none
  let idOk := isValidW14ParaId "1A2B3C4D"
  let idZero := isValidW14ParaId "00000000"
  let idHigh := isValidW14ParaId "80000000"
  let guidMatch := storeItemGuidsMatch "{abcdef01-0000-4000-8000-00000000000a}" "ABCDEF01-0000-4000-8000-00000000000A"
  "    {\"id\":\"tracked-format-final-parent\",\"input\":{\"parentVal\":\"12pt\",\"changeVal\":\"10pt\",\"showOriginal\":false},\"expected\":{\"value\":" ++ jsonStr trFinal ++ "}},\n" ++
  "    {\"id\":\"tracked-format-original-change\",\"input\":{\"parentVal\":\"12pt\",\"changeVal\":\"10pt\",\"showOriginal\":true},\"expected\":{\"value\":" ++ jsonStr trOrig ++ "}},\n" ++
  "    {\"id\":\"comment-done-one-resolved\",\"input\":{\"doneAttr\":\"1\"},\"expected\":{\"resolved\":" ++ jsonBool doneOne ++ "}},\n" ++
  "    {\"id\":\"comment-done-absent-open\",\"input\":{\"doneAttr\":null},\"expected\":{\"resolved\":" ++ jsonBool doneAbsent ++ "}},\n" ++
  "    {\"id\":\"w14-paraid-valid\",\"input\":{\"hex8\":\"1A2B3C4D\"},\"expected\":{\"valid\":" ++ jsonBool idOk ++ "}},\n" ++
  "    {\"id\":\"w14-paraid-zero-invalid\",\"input\":{\"hex8\":\"00000000\"},\"expected\":{\"valid\":" ++ jsonBool idZero ++ "}},\n" ++
  "    {\"id\":\"w14-paraid-high-bit-invalid\",\"input\":{\"hex8\":\"80000000\"},\"expected\":{\"valid\":" ++ jsonBool idHigh ++ "}},\n" ++
  "    {\"id\":\"storeitem-guid-brace-case-match\",\"input\":{\"guidA\":\"{abcdef01-0000-4000-8000-00000000000a}\",\"guidB\":\"ABCDEF01-0000-4000-8000-00000000000A\"},\"expected\":{\"match\":" ++ jsonBool guidMatch ++ "}}\n"

def odfPdfDeepCases : String :=
  let g1 := evalOdfGeomIf 3 10 20
  let g2 := evalOdfGeomIf 0 10 20
  let v3 := resolveOdfViewBox (some 43200)
  let v4 := resolveOdfViewBox none
  let v5 := resolveOdfViewBox (some 0)
  let i6 := odfIndexRenderSource true
  let i7 := odfIndexRenderSource false
  let a8 := evalAfSimpleCalc "SUM" [1, 2, 3, 4]
  let a9 := evalAfSimpleCalc "AVG" [1, 2, 2]
  let a10 := evalAfSimpleCalc "MIN" [5, -2, 9]
  let r11 := isFullRevisionByteRange 0 100 150 50 200
  let r12 := isFullRevisionByteRange 1 100 150 50 200
  let m13 := fieldMdpLocksField "Include" ["Name", "Total"] "Email"
  let x14 := classifyXfaMode true false
  "    {\"id\":\"odf-geom-if-pos\",\"input\":{\"fn\":\"odfGeomIf\",\"cond\":3,\"a\":10,\"b\":20},\"expected\":{\"value\":" ++ toString g1 ++ "}},\n" ++
  "    {\"id\":\"odf-geom-if-zero-false\",\"input\":{\"fn\":\"odfGeomIf\",\"cond\":0,\"a\":10,\"b\":20},\"expected\":{\"value\":" ++ toString g2 ++ "}},\n" ++
  "    {\"id\":\"odf-viewbox-explicit\",\"input\":{\"fn\":\"odfViewBox\",\"explicitSpan\":43200},\"expected\":{\"span\":" ++ toString v3 ++ "}},\n" ++
  "    {\"id\":\"odf-viewbox-absent-default\",\"input\":{\"fn\":\"odfViewBox\",\"explicitSpan\":null},\"expected\":{\"span\":" ++ toString v4 ++ "}},\n" ++
  "    {\"id\":\"odf-viewbox-nonpositive-default\",\"input\":{\"fn\":\"odfViewBox\",\"explicitSpan\":0},\"expected\":{\"span\":" ++ toString v5 ++ "}},\n" ++
  "    {\"id\":\"odf-index-body-rendered\",\"input\":{\"fn\":\"odfIndexSource\",\"hasIndexBody\":true},\"expected\":{\"source\":" ++ jsonStr i6 ++ "}},\n" ++
  "    {\"id\":\"odf-index-empty-no-regenerate\",\"input\":{\"fn\":\"odfIndexSource\",\"hasIndexBody\":false},\"expected\":{\"source\":" ++ jsonStr i7 ++ "}},\n" ++
  "    {\"id\":\"af-simple-sum\",\"input\":{\"fn\":\"afSimpleCalc\",\"op\":\"SUM\",\"vals\":[1,2,3,4]},\"expected\":{\"value\":" ++ toString a8 ++ "}},\n" ++
  "    {\"id\":\"af-simple-avg-floor\",\"input\":{\"fn\":\"afSimpleCalc\",\"op\":\"AVG\",\"vals\":[1,2,2]},\"expected\":{\"value\":" ++ toString a9 ++ "}},\n" ++
  "    {\"id\":\"af-simple-min-negative\",\"input\":{\"fn\":\"afSimpleCalc\",\"op\":\"MIN\",\"vals\":[5,-2,9]},\"expected\":{\"value\":" ++ toString a10 ++ "}},\n" ++
  "    {\"id\":\"pades-byterange-full-revision\",\"input\":{\"fn\":\"fullRevisionByteRange\",\"off0\":0,\"len0\":100,\"off1\":150,\"len1\":50,\"revEnd\":200},\"expected\":{\"valid\":" ++ jsonBool r11 ++ "}},\n" ++
  "    {\"id\":\"pades-byterange-nonzero-start\",\"input\":{\"fn\":\"fullRevisionByteRange\",\"off0\":1,\"len0\":100,\"off1\":150,\"len1\":50,\"revEnd\":200},\"expected\":{\"valid\":" ++ jsonBool r12 ++ "}},\n" ++
  "    {\"id\":\"fieldmdp-include-miss\",\"input\":{\"fn\":\"fieldMdpLocks\",\"action\":\"Include\",\"fields\":[\"Name\",\"Total\"],\"target\":\"Email\"},\"expected\":{\"locked\":" ++ jsonBool m13 ++ "}},\n" ++
  "    {\"id\":\"xfa-dynamic-stub\",\"input\":{\"fn\":\"xfaMode\",\"hasXfa\":true,\"hasAcroPages\":false},\"expected\":{\"mode\":" ++ jsonStr x14 ++ "}}\n"

def animationsTimingCases : String :=
  let totAuto := animTotalDurationMs 500 2 true
  let totNoAuto := animTotalDurationMs 500 2 false
  let finExit := animFinalFrameVisible true false true
  let finEntr := animFinalFrameVisible false true false
  let initEntr := animInitialFrameVisible true true
  let clickTok := isClickTriggered "clickEffect"
  "    {\"id\":\"autorev-doubles-cycle-total\",\"input\":{\"durMs\":500,\"repeatCount\":2,\"autoRev\":true},\"expected\":{\"totalMs\":" ++ toString totAuto ++ "}},\n" ++
  "    {\"id\":\"no-autorev-total\",\"input\":{\"durMs\":500,\"repeatCount\":2,\"autoRev\":false},\"expected\":{\"totalMs\":" ++ toString totNoAuto ++ "}},\n" ++
  "    {\"id\":\"exit-hides-final-frame\",\"input\":{\"initiallyVisible\":true,\"hasEntrance\":false,\"hasExit\":true},\"expected\":{\"finalVisible\":" ++ jsonBool finExit ++ "}},\n" ++
  "    {\"id\":\"entrance-final-frame-visible\",\"input\":{\"initiallyVisible\":false,\"hasEntrance\":true,\"hasExit\":false},\"expected\":{\"finalVisible\":" ++ jsonBool finEntr ++ "}},\n" ++
  "    {\"id\":\"entrance-hides-initial-frame\",\"input\":{\"initiallyVisible\":true,\"hasEntrance\":true},\"expected\":{\"initialVisible\":" ++ jsonBool initEntr ++ "}},\n" ++
  "    {\"id\":\"click-effect-node-is-click-triggered\",\"input\":{\"nodeType\":" ++ jsonStr "clickEffect" ++ "},\"expected\":{\"clickTriggered\":" ++ jsonBool clickTok ++ "}}\n"

def iworkVarintJson (bs : List Nat) : String :=
  match decodeVarintPrefix bs with
  | some (v, n) => "{\"value\":" ++ toString v ++ ",\"consumed\":" ++ toString n ++ "}"
  | none => "{\"value\":null,\"consumed\":null}"

def iworkIwaCases : String :=
  let hdrOk := decodeIwaChunkHeader 0 44 1 0
  let hdrBad := decodeIwaChunkHeader 1 0 0 0
  let tagV := snappyTagKind 10
  let eraV := classifyIworkEra true true false false
  let tileV := tstTileIndex 300
  let rowV := tstRowInTile 300
  let inBounds := isValidTswpOffset 5 10
  let outBounds := isValidTswpOffset 11 10
  "    {\"id\":\"iwa-chunk-header-valid\",\"input\":{\"op\":\"decode_iwa_chunk_header\",\"b0\":0,\"b1\":44,\"b2\":1,\"b3\":0},\"expected\":{\"length\":" ++ jsonOptNat hdrOk ++ "}},\n" ++
  "    {\"id\":\"iwa-chunk-header-nonzero-type-invalid\",\"input\":{\"op\":\"decode_iwa_chunk_header\",\"b0\":1,\"b1\":0,\"b2\":0,\"b3\":0},\"expected\":{\"length\":" ++ jsonOptNat hdrBad ++ "}},\n" ++
  "    {\"id\":\"varint-prefix-1byte\",\"input\":{\"op\":\"decode_varint_prefix\",\"bytes\":[42]},\"expected\":" ++ iworkVarintJson [42] ++ "},\n" ++
  "    {\"id\":\"varint-prefix-2byte\",\"input\":{\"op\":\"decode_varint_prefix\",\"bytes\":[172,2]},\"expected\":" ++ iworkVarintJson [172, 2] ++ "},\n" ++
  "    {\"id\":\"varint-prefix-truncated\",\"input\":{\"op\":\"decode_varint_prefix\",\"bytes\":[128]},\"expected\":" ++ iworkVarintJson [128] ++ "},\n" ++
  "    {\"id\":\"snappy-tag-copy2\",\"input\":{\"op\":\"snappy_tag_kind\",\"tagByte\":10},\"expected\":{\"kind\":" ++ jsonStr tagV ++ "}},\n" ++
  "    {\"id\":\"classify-iwork-era-flat-beats-legacy\",\"input\":{\"op\":\"classify_iwork_era\",\"hasIndexXml\":true,\"hasIndexIwa\":true,\"hasNestedIndexZip\":false,\"hasEncryptedMarker\":false},\"expected\":{\"era\":" ++ jsonStr eraV ++ "}},\n" ++
  "    {\"id\":\"tst-tile-coords-row-300\",\"input\":{\"op\":\"tst_tile_coords\",\"rowIdx\":300},\"expected\":{\"tile\":" ++ toString tileV ++ ",\"rowInTile\":" ++ toString rowV ++ "}},\n" ++
  "    {\"id\":\"tswp-offset-in-bounds\",\"input\":{\"op\":\"is_valid_tswp_offset\",\"charIndex\":5,\"utf16Len\":10},\"expected\":{\"valid\":" ++ jsonBool inBounds ++ "}},\n" ++
  "    {\"id\":\"tswp-offset-out-of-bounds\",\"input\":{\"op\":\"is_valid_tswp_offset\",\"charIndex\":11,\"utf16Len\":10},\"expected\":{\"valid\":" ++ jsonBool outBounds ++ "}}\n"

def main : IO Unit := do
  let root := System.FilePath.mk "../../conformance"
  IO.FS.createDirAll root
  IO.FS.writeFile (root / "units.json") (header "units" ++ unitsCases ++ footer)
  IO.FS.writeFile (root / "opc.json") (header "opc" ++ opcCases ++ footer)
  IO.FS.writeFile (root / "style-resolution.json") (header "style-resolution" ++ styleCases ++ footer)
  IO.FS.writeFile (root / "tables.json") (header "tables" ++ tablesCases ++ footer)
  IO.FS.writeFile (root / "fields.json") (header "fields" ++ fieldsCases ++ footer)
  IO.FS.writeFile (root / "numbering.json") (header "numbering" ++ numberingCases ++ footer)
  IO.FS.writeFile (root / "page-layout.json") (header "page-layout" ++ pageLayoutCases ++ footer)
  IO.FS.writeFile (root / "paragraph-layout.json") (header "paragraph-layout" ++ paragraphLayoutCases ++ footer)
  IO.FS.writeFile (root / "links-notes.json") (header "links-notes" ++ linksNotesCases ++ footer)
  IO.FS.writeFile (root / "drawings.json") (header "drawings" ++ drawingsCases ++ footer)
  IO.FS.writeFile (root / "decorations-borders.json") (header "decorations-borders" ++ decorationsBordersCases ++ footer)
  IO.FS.writeFile (root / "revisions-comments.json") (header "revisions-comments" ++ revisionsCommentsCases ++ footer)
  IO.FS.writeFile (root / "tabs-breaks.json") (header "tabs-breaks" ++ tabsBreaksCases ++ footer)
  IO.FS.writeFile (root / "fonts-scripts.json") (header "fonts-scripts" ++ fontsScriptsCases ++ footer)
  IO.FS.writeFile (root / "columns-bidi-sdt.json") (header "columns-bidi-sdt" ++ columnsBidiSdtCases ++ footer)
  IO.FS.writeFile (root / "spreadsheet-cells.json") (header "spreadsheet-cells" ++ spreadsheetCellsCases ++ footer)
  IO.FS.writeFile (root / "presentation-slides.json") (header "presentation-slides" ++ presentationSlidesCases ++ footer)
  IO.FS.writeFile (root / "tables-advanced.json") (header "tables-advanced" ++ tablesAdvancedCases ++ footer)
  IO.FS.writeFile (root / "settings-metadata.json") (header "settings-metadata" ++ settingsMetadataCases ++ footer)
  IO.FS.writeFile (root / "spreadsheet-formats.json") (header "spreadsheet-formats" ++ spreadsheetFormatsCases ++ footer)
  IO.FS.writeFile (root / "drawing-transforms.json") (header "drawing-transforms" ++ drawingTransformsCases ++ footer)
  IO.FS.writeFile (root / "charts.json") (header "charts" ++ chartsCases ++ footer)
  IO.FS.writeFile (root / "math-equations.json") (header "math-equations" ++ mathEquationsCases ++ footer)
  IO.FS.writeFile (root / "security-packaging.json") (header "security-packaging" ++ securityPackagingCases ++ footer)
  IO.FS.writeFile (root / "theme-colors.json") (header "theme-colors" ++ themeColorsCases ++ footer)
  IO.FS.writeFile (root / "markup-compat.json") (header "markup-compat" ++ markupCompatCases ++ footer)
  IO.FS.writeFile (root / "spreadsheet-tables-filters.json") (header "spreadsheet-tables-filters" ++ spreadsheetTablesFiltersCases ++ footer)
  IO.FS.writeFile (root / "formula-semantics.json") (header "formula-semantics" ++ formulaSemanticsCases ++ footer)
  IO.FS.writeFile (root / "presentation-transitions.json") (header "presentation-transitions" ++ presentationTransitionsCases ++ footer)
  IO.FS.writeFile (root / "spreadsheet-validation.json") (header "spreadsheet-validation" ++ spreadsheetValidationCases ++ footer)
  IO.FS.writeFile (root / "presentation-text-layout.json") (header "presentation-text-layout" ++ presentationTextLayoutCases ++ footer)
  IO.FS.writeFile (root / "spreadsheet-pivottables.json") (header "spreadsheet-pivottables" ++ spreadsheetPivotTablesCases ++ footer)
  IO.FS.writeFile (root / "form-controls.json") (header "form-controls" ++ formControlsCases ++ footer)
  IO.FS.writeFile (root / "spreadsheet-views-outlines.json") (header "spreadsheet-views-outlines" ++ spreadsheetViewsOutlinesCases ++ footer)
  IO.FS.writeFile (root / "presentation-comments-shows.json") (header "presentation-comments-shows" ++ presentationCommentsShowsCases ++ footer)
  IO.FS.writeFile (root / "spreadsheet-page-setup.json") (header "spreadsheet-page-setup" ++ spreadsheetPageSetupCases ++ footer)
  IO.FS.writeFile (root / "connectors-lines.json") (header "connectors-lines" ++ connectorsLinesCases ++ footer)
  IO.FS.writeFile (root / "pdf-syntax-xref.json") (header "pdf-syntax-xref" ++ pdfSyntaxXrefCases ++ footer)
  IO.FS.writeFile (root / "pdf-pages-boxes.json") (header "pdf-pages-boxes" ++ pdfPagesBoxesCases ++ footer)
  IO.FS.writeFile (root / "pdf-graphics-ctm.json") (header "pdf-graphics-ctm" ++ pdfGraphicsCtmCases ++ footer)
  IO.FS.writeFile (root / "pdf-fonts-security.json") (header "pdf-fonts-security" ++ pdfFontsSecurityCases ++ footer)
  IO.FS.writeFile (root / "pdf-patterns-ocg-sig.json") (header "pdf-patterns-ocg-sig" ++ pdfPatternsOcgSigCases ++ footer)
  IO.FS.writeFile (root / "pdf-paths-extgstate.json") (header "pdf-paths-extgstate" ++ pdfPathsExtGStateCases ++ footer)
  IO.FS.writeFile (root / "pdf-interactive-structure.json") (header "pdf-interactive-structure" ++ pdfInteractiveStructureCases ++ footer)
  IO.FS.writeFile (root / "pdf-crypto-filters.json") (header "pdf-crypto-filters" ++ pdfCryptoAndFiltersCases ++ footer)
  IO.FS.writeFile (root / "pdf-doc-formatting.json") (header "pdf-doc-formatting" ++ pdfDocFormattingCases ++ footer)
  IO.FS.writeFile (root / "pdf-shading-composition.json") (header "pdf-shading-composition" ++ pdfShadingCompositionCases ++ footer)
  IO.FS.writeFile (root / "pdf-color-producers.json") (header "pdf-color-producers" ++ pdfColorProducersCases ++ footer)
  IO.FS.writeFile (root / "presentation-visuals-media.json") (header "presentation-visuals-media" ++ presentationVisualsMediaCases ++ footer)
  IO.FS.writeFile (root / "presentation-masters-anim.json") (header "presentation-masters-anim" ++ presentationMastersAnimCases ++ footer)
  IO.FS.writeFile (root / "pdf-archival-and-forms.json") (header "pdf-archival-and-forms" ++ pdfArchivalAndFormsCases ++ footer)
  IO.FS.writeFile (root / "pdf-viewer-edge-cases.json") (header "pdf-viewer-edge-cases" ++ pdfViewerEdgeCasesCases ++ footer)
  IO.FS.writeFile (root / "pdf-image-and-functions.json") (header "pdf-image-and-functions" ++ pdfImageAndFunctionsCases ++ footer)
  IO.FS.writeFile (root / "vml-metafiles.json") (header "vml-metafiles" ++ vmlMetafilesCases ++ footer)
  IO.FS.writeFile (root / "dml-guides-effects.json") (header "dml-guides-effects" ++ dmlGuidesEffectsCases ++ footer)
  IO.FS.writeFile (root / "wml-modern.json") (header "wml-modern" ++ wmlModernCases ++ footer)
  IO.FS.writeFile (root / "animations-timing.json") (header "animations-timing" ++ animationsTimingCases ++ footer)
  IO.FS.writeFile (root / "odf-pdf-deep.json") (header "odf-pdf-deep" ++ odfPdfDeepCases ++ footer)
  IO.FS.writeFile (root / "iwork-iwa.json") (header "iwork-iwa" ++ iworkIwaCases ++ footer)
  IO.println "wrote conformance/*.json"