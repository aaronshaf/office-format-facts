/-
  AUTO-GENERATED from facts/*.json — do not edit by hand.
  Regenerate: make generate
-/
import OfficeFormatFacts.Units
import OfficeFormatFacts.TabsBreaks
import OfficeFormatFacts.Spreadsheets
import OfficeFormatFacts.Presentations
import OfficeFormatFacts.DrawingTransforms
import OfficeFormatFacts.SpreadsheetFormats
import OfficeFormatFacts.ThemeColors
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

namespace OfficeFormatFacts.FactsGenerated

open OfficeFormatFacts.Units
open OfficeFormatFacts.TabsBreaks
open OfficeFormatFacts.Spreadsheets
open OfficeFormatFacts.Presentations
open OfficeFormatFacts.DrawingTransforms
open OfficeFormatFacts.SpreadsheetFormats
open OfficeFormatFacts.ThemeColors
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

def factIds : List String := ["dml.chart.packaging", "dml.chart.seriesCache", "dml.chart.axisOrientation", "dml.chart.pieAngles", "dml.chart.legendPos", "dml.charts.viewer", "dml.connector.shape", "dml.line.widthCap", "dml.line.joins", "dml.line.dashes", "dml.line.arrows", "dml.line.fillAndNoFill", "dml.connectorsLines.viewer", "dml.xfrm.angleUnits", "dml.xfrm.flipFlags", "dml.group.coordSpace", "dml.presetGeom.adjusts", "dml.slideTable", "dml.shapesTransforms.viewer", "dml.color.schemeSlots", "dml.color.tintShade", "dml.color.sysAndAlpha", "dml.fill.gradFill", "dml.themeColors.viewer", "mce.ns", "mce.alternateContent", "mce.choice.requires", "mce.fallback", "mce.ignorable", "mce.processContent", "mce.viewer", "odf.chart.subdocument", "odf.chart.seriesCellRange", "odf.chart.axisScale", "odf.chart.pieAngle", "odf.charts.viewer", "odf.color.hexLiterals", "odf.color.drawOpacity", "odf.gradient.decl", "odf.themeColors.viewer", "odf.columns", "odf.writingMode", "odf.language", "odf.heading.outline", "odf.text.section", "odf.toc", "odf.columnsBidi.viewer", "odf.calc.dataPilotTables", "odf.calc.dataPilotSource", "odf.calc.dataPilotField", "odf.calc.dataPilotGrandTotal", "odf.calc.dataPilotMaterialized", "odf.calcDataPilot.viewer", "odf.text.underline", "odf.text.linethrough", "odf.text.position", "odf.text.color", "odf.text.background", "odf.border.shorthand", "odf.border.padding", "odf.decorations.viewer", "odf.draw.connector", "odf.draw.strokeWidthCap", "odf.draw.strokeDash", "odf.draw.markers", "odf.draw.gluePoints", "odf.drawConnectorsLines.viewer", "odf.draw.transformList", "odf.draw.customShape", "odf.draw.group", "odf.draw.frameTable", "odf.shapesTables.viewer", "odf.field.simple", "odf.field.sequence", "odf.field.sequence-decl", "odf.field.user", "odf.field.nesting", "odf.field.viewer", "odf.fontFaceDecls", "odf.font.latin", "odf.font.asian", "odf.font.complex", "odf.font.genericFallback", "odf.font.charsetQuote", "odf.fonts.viewer", "odf.foreign.strip", "odf.foreign.processContent", "odf.frame.fallbackOrder", "odf.foreign.attrs", "odf.foreign.meta", "odf.foreign.viewer", "odf.forms.container", "odf.forms.checkboxState", "odf.forms.listSelection", "odf.forms.textInput", "odf.forms.controlAnchor", "odf.formsControls.viewer", "odf.draw.frame", "odf.draw.image", "odf.draw.fallback", "odf.draw.anchorType", "odf.draw.wrap", "odf.draw.altText", "odf.draw.clip", "odf.draw.viewer", "odf.link", "odf.link.anchor", "odf.bookmark.point", "odf.bookmark.range", "odf.note.inline", "odf.note.citationBody", "odf.notes-configuration", "odf.linksNotes.viewer", "odf.math.subdocument", "odf.math.mfrac", "odf.math.scripts", "odf.math.fenced", "odf.math.viewer", "odf.list.structure", "odf.list-item", "odf.list-level-style", "odf.list.continue", "odf.list.nesting", "odf.list.viewer", "odf.of.prefixAndErrorTokens", "odf.of.matrixArrayAttrs", "odf.of.sheetRefBrackets", "odf.of.rangeOperators", "odf.of.nullDateEpoch", "odf.openFormulaErrorsArrays.viewer", "odf.page-layout", "odf.page.geometry", "odf.master-page", "odf.master-page.apply", "odf.header-footer", "odf.header-footer.display", "odf.page.margin-model", "odf.page.viewer", "odf.p.align", "odf.p.indents", "odf.p.margins", "odf.p.line-height", "odf.p.keep", "odf.p.breaks", "odf.p.writing-mode", "odf.p.layout.viewer", "odf.impress.annotations", "odf.impress.annotationAuthor", "odf.impress.customShows", "odf.impress.showSettings", "odf.impress.showPause", "odf.impressCommentsShows.viewer", "odf.impress.hiddenPage", "odf.impress.headerFooterDecls", "odf.impress.masterLayout", "odf.draw.textAutofit", "odf.draw.textLists", "odf.impressLayoutTextHf.viewer", "odf.impress.container", "odf.impress.pageGeometry", "odf.impress.placeholders", "odf.impress.textBox", "odf.impress.zOrder", "odf.impress.notes", "odf.impress.viewer", "odf.pres.pageDimensions", "odf.pres.transitionAttrs", "odf.pres.smilAnim", "odf.pres.clickGroups", "odf.pres.eventJump", "odf.presTransitions.viewer", "odf.trackedChanges.container", "odf.change.insertion", "odf.change.deletion", "odf.change.formatChange", "odf.annotation", "odf.annotation.range", "odf.revisions.viewer", "odf.security.manifestEncryption", "odf.security.externalXlink", "odf.security.macros", "odf.security.viewer", "odf.meta.part", "odf.settings.part", "odf.defaultStyle", "odf.compat.config", "odf.meta.readOnly", "odf.settingsMeta.viewer", "odf.calc.annotation", "odf.calc.contentValidations", "odf.calc.sheetProtection", "odf.calc.cellHyperlink", "odf.calc.validationErrorDisplay", "odf.calcAnnotationsValidation.viewer", "odf.calc.container", "odf.calc.cellTypes", "odf.calc.displayText", "odf.calc.repeats", "odf.calc.formula", "odf.calc.merges", "odf.calc.dateEpoch", "odf.calc.viewer", "odf.dataStyle.kinds", "odf.dataStyle.styleMap", "odf.calc.namedExpressions", "odf.calc.formulaRelShift", "odf.calc.freezeSplit", "odf.spreadsheetFormats.viewer", "odf.calc.pageLayout", "odf.calc.pageMargins", "odf.calc.headerFooterRegions", "odf.calc.manualBreaks", "odf.calc.repeatHeaderRows", "odf.calcPageSetupBreaks.viewer", "odf.calc.databaseRange", "odf.calc.rowVisibility", "odf.calc.condFormatMap", "odf.calc.printRanges", "odf.calc.scaleToPages", "odf.tablesFiltersPrint.viewer", "odf.calc.viewSettings", "odf.calc.writingModeGrid", "odf.calc.rowColGroups", "odf.calc.colWidth", "odf.calc.rowHeight", "odf.calcViewsOutlines.viewer", "odf.tblHeaderRows", "odf.tblKeepTogether", "odf.tblRowHeight", "odf.tblCellPadding", "odf.tblBorderModel", "odf.tblNested", "odf.tblAdv.viewer", "odf.table.ns", "odf.table.children", "odf.table-column.attrs", "odf.table-row.children", "odf.table-cell.attrs", "odf.table-cell.spans", "odf.table-column.width", "odf.table-cell.content", "odf.tabStops", "odf.tabStopDistance", "odf.tab.inline", "odf.lineBreak", "odf.spaces.repeated", "odf.softPageBreak", "odf.tabsBreaks.viewer", "odf.ns.text", "odf.p.attrs", "odf.p.content", "odf.span", "odf.s", "odf.weight", "odf.style", "odf.size", "odf.style.resolution", "odf.lo.autostyles", "odf.lo.toggle-import", "omml.ns", "omml.fraction", "omml.scripts", "omml.delimiters", "omml.runs", "omml.math.viewer", "opc.container", "opc.part-name.rules", "opc.content-types.override", "opc.relationships", "opc.docx.main", "opc.odf.container", "opc.odf.mimetype", "opc.security.oleEncryption", "opc.security.zipTraversal", "opc.security.externalRels", "opc.security.macros", "opc.security.viewer", "pml.comments.parts", "pml.comments.authorKey", "pml.customShows.def", "pml.showPr.modes", "pml.showPr.flags", "pml.showPr.slideSelection", "pml.commentsShows.viewer", "pml.slide.hidden", "pml.layoutMaster.rels", "pml.headerFooter.flags", "dml.bodyPr.autofit", "dml.text.bullets", "pml.layoutTextHf.viewer", "pml.ns", "pml.slideList", "pml.slideSize", "pml.hierarchy", "pml.placeholder", "pml.shapeTree", "pml.textBody", "pml.notes", "pml.viewer", "pml.slideSize.presets", "pml.transition.basic", "pml.timing.smilTree", "pml.timing.clickGroups", "pml.hlinkClick.slideJump", "pml.transition.advTm", "pml.transitionsTiming.viewer", "sml.comments.part", "sml.validation.types", "sml.validation.operators", "sml.protection.cellLockDefault", "sml.hyperlinks.sheetRels", "sml.validation.listFormula", "sml.commentsValidation.viewer", "sml.numFmt.builtinIds", "sml.numFmt.sections", "sml.formula.shared", "sml.definedNames", "sml.pane.freeze", "sml.formatsFormulas.viewer", "sml.formula.errorTokens", "sml.formula.arraySpill", "sml.formula.sheetRefQuoting", "sml.formula.rangeOperators", "sml.formula.errorPropagation", "sml.formula.date1904Workbook", "sml.formulasErrorsArrays.viewer", "sml.pageSetup.orientationOrder", "sml.pageSetup.margins", "sml.pageSetup.firstPage", "sml.headerFooter.sections", "sml.pageBreaks.afterIndex", "sml.printTitles.repeat", "sml.pageSetupBreaks.viewer", "sml.pivot.parts", "sml.pivot.location", "sml.pivot.axes", "sml.pivot.subtotals", "sml.pivot.grandTotals", "sml.pivot.cachedGrid", "sml.pivot.viewer", "sml.table.part", "sml.table.rowBands", "sml.autoFilter.hiddenRows", "sml.cf.priorityStopIfTrue", "sml.print.areaTitles", "sml.print.fitToScale", "sml.tablesFiltersPrint.viewer", "sml.view.sheetViews", "sml.view.freezePanes", "sml.outline.levels", "sml.outline.collapsedState", "sml.sizing.columns", "sml.sizing.rows", "sml.viewsOutlines.viewer", "sml.ns", "sml.workbook.sheets", "sml.cell.ref", "sml.cell.types", "sml.sharedStrings", "sml.formula.cached", "sml.dates.epoch", "sml.mergeCells", "sml.styles.xf", "sml.viewer", "style.ooxml.order", "style.ooxml.toggle", "style.ooxml.basedOn.cycle", "style.odf.order", "style.odf.percent", "units.half-point", "units.twip", "units.emu", "units.eighth-point", "units.percent-ooxml", "units.percent-odf", "units.color.hex-rgb", "units.universal-measure", "wml.sectPr.cols", "wml.sectPr.vAlign", "wml.sectPr.bidi", "wml.rPr.rtl", "wml.pPr.outlineLvl", "wml.sdt", "wml.mc.alternateContent", "wml.txbxContent", "wml.columnsBidiSdt.viewer", "wml.rPr.underline", "wml.rPr.strike", "wml.rPr.vertAlign", "wml.rPr.color", "wml.rPr.highlight", "wml.rPr.shd.precedence", "wml.pBdr.edges", "wml.border.nil-vs-none", "wml.decorations.viewer", "wml.drawing.root", "wml.drawing.inline", "wml.drawing.anchor", "wml.drawing.extent", "wml.drawing.blip", "wml.drawing.wrap", "wml.drawing.srcRect", "wml.drawing.docPr", "wml.media.part", "wml.drawing.viewer", "wml.fldSimple", "wml.fldChar.kinds", "wml.complexField.shape", "wml.instrText.attrs", "wml.field.nesting", "wml.field.viewer.simple", "wml.field.viewer.complex", "wml.field.locked", "wml.rFonts.slots", "wml.rFonts.theme", "wml.rFonts.themePrecedence", "wml.theme.fontScheme", "wml.fontTable.part", "wml.script.routing", "wml.rPr.csFlag", "wml.fonts.fallback", "wml.fonts.viewer", "wml.ffData.legacyFields", "wml.ffData.checkBoxState", "wml.ffData.ddListIndex", "wml.sdt.controls", "wml.sdt.uniqueId", "wml.sdt.locking", "wml.formsControls.viewer", "wml.hyperlink", "wml.hyperlink.anchor", "wml.bookmark.range", "wml.bookmark.internal", "wml.footnotes.part", "wml.endnotes.part", "wml.footnote.special", "wml.footnote.ref", "wml.note.pr", "wml.linksNotes.viewer", "wml.numbering.part", "wml.abstractNum", "wml.lvl.index", "wml.num.instance", "wml.p.numPr", "wml.lvlOverride", "wml.lvl.start", "wml.lvlRestart", "wml.numRestart", "wml.numbering.viewer", "wml.pPr.jc", "wml.pPr.ind", "wml.pPr.spacing.beforeAfter", "wml.pPr.spacing.collapse", "wml.pPr.spacing.line", "wml.pPr.keepNext", "wml.pPr.keepLines", "wml.pPr.pageBreakBefore", "wml.r.br.page", "wml.pPr.bidi", "wml.ns", "wml.p.children", "wml.p.attrs", "wml.r.children", "wml.t.space", "wml.b.type", "wml.onoff.lexical", "wml.b.scope", "wml.sz.unit", "wml.sz.lexical", "wml.szCs.independent", "wml.toggle.xor", "wml.default.size", "wml.ins", "wml.del", "wml.del.paraBreak", "wml.move.range", "wml.comments.part", "wml.comment.range", "wml.comment.ref", "wml.revisions.viewerMode", "wml.revisions.viewer", "wml.sectPr.placement", "wml.sectPr.type", "wml.pgSz", "wml.pgMar", "wml.headerFooter.refs", "wml.titlePg", "wml.evenAndOddHeaders", "wml.headerFooter.inherit", "wml.cols", "wml.sectPr.viewer", "wml.docProps.core", "wml.docProps.app", "wml.settings.part", "wml.compat.mode", "wml.styles.docDefaults", "wml.styles.defaultFlag", "wml.settingsMeta.viewer", "wml.tblLook.flags", "wml.tblBorders.conflict", "wml.trPr.cantSplit", "wml.trPr.tblHeader", "wml.trPr.trHeight", "wml.tblCellMar.defaults", "wml.tbl.nested", "wml.tblAdv.viewer", "wml.tbl.children", "wml.tblGrid.children", "wml.gridCol.w", "wml.tr.children", "wml.tc.children", "wml.tc.gridSpan", "wml.tc.vMerge", "wml.tc.vMerge.viewer", "wml.tc.hMerge", "wml.tc.tcW", "wml.tbl.width.layout", "wml.tabs.custom", "wml.tabs.clear", "wml.tabs.default", "wml.tab.inline", "wml.br", "wml.cr", "wml.inline.hyphens", "wml.sym", "wml.tabsBreaks.viewer"]

def onOffTrueTokens : List String := ["true", "1", "on"]
def onOffFalseTokens : List String := ["false", "0", "off"]

def onOffLexicalComplete : Bool :=
  onOffTrueTokens.length = 3 ∧ onOffFalseTokens.length = 3

theorem onOff_lexical_count : onOffLexicalComplete := by decide

theorem onOff_true_tokens_valid :
    onOffTrueTokens.all (fun s => parseOnOff s == some true) = true := by decide

theorem onOff_false_tokens_valid :
    onOffFalseTokens.all (fun s => parseOnOff s == some false) = true := by decide

theorem factIds_unique : factIds.length == factIds.eraseDups.length := by native_decide

theorem fact_twips_per_point : TWIPS_PER_POINT = 20 := by decide
theorem fact_emu_per_inch : EMU_PER_INCH = 914400 := by decide
theorem fact_emu_per_point : EMU_PER_POINT = 12700 := by decide
theorem fact_eighths_per_point : EIGHTHS_PER_POINT = 8 := by decide
theorem fact_default_tab_stop : DEFAULT_TAB_STOP_TWIPS = 720 := by decide
theorem fact_excel_1904_offset : EXCEL_1904_OFFSET_DAYS = 1462 := by decide
theorem fact_excel_fake_leap_serial : EXCEL_1900_FAKE_LEAP_SERIAL = 60 := by decide
theorem fact_pml_hundredth_pt : HUNDREDTH_PT_PER_PT = 100 := by decide
theorem fact_dml_full_turn : FULL_TURN_ANGLE = 21600000 := by decide
theorem fact_numfmt_custom_min : CUSTOM_NUMFMT_MIN_ID = 164 := by decide
theorem fact_numfmt_max_sections : MAX_NUMFMT_SECTIONS = 4 := by decide
theorem fact_clr_scheme_slots_count : SCHEME_SLOTS_COUNT = 12 := by decide
theorem fact_min_print_scale : MIN_PRINT_SCALE = 10 := by decide
theorem fact_max_print_scale : MAX_PRINT_SCALE = 400 := by decide
theorem fact_canonical_error_count : CANONICAL_ERROR_COUNT = 7 := by decide
theorem fact_slide_4_3_cx_emu : SLIDE_4_3_CX_EMU = 9144000 := by decide
theorem fact_slide_16_9_cx_emu : SLIDE_16_9_CX_EMU = 12192000 := by decide
theorem fact_slide_std_cy_emu : SLIDE_STD_CY_EMU = 6858000 := by decide
theorem fact_validation_type_count : VALIDATION_TYPE_COUNT = 8 := by decide
theorem fact_max_outline_levels : MAX_OUTLINE_LEVELS = 9 := by decide
theorem fact_default_font_scale : DEFAULT_FONT_SCALE = 100000 := by decide
theorem fact_default_lr_inset_emu : DEFAULT_LR_INSET_EMU = 91440 := by decide
theorem fact_default_tb_inset_emu : DEFAULT_TB_INSET_EMU = 45720 := by decide
theorem fact_pivot_subtotal_count : PIVOT_SUBTOTAL_COUNT = 11 := by decide
theorem fact_pivot_values_field_index : PIVOT_VALUES_FIELD_INDEX = (-2) := by decide
theorem fact_sdt_lock_mode_count : SDT_LOCK_MODE_COUNT = 4 := by decide
theorem fact_max_sheet_outline_level : MAX_OUTLINE_LEVEL = 7 := by decide
theorem fact_min_sheet_zoom : MIN_SHEET_ZOOM = 10 := by decide
theorem fact_max_sheet_zoom : MAX_SHEET_ZOOM = 400 := by decide
theorem fact_default_row_height_pt : DEFAULT_ROW_HEIGHT_PT = 15 := by decide
theorem fact_show_mode_count : SHOW_MODE_COUNT = 3 := by decide
theorem fact_default_kiosk_restart_ms : DEFAULT_KIOSK_RESTART_MS = 300000 := by decide
theorem fact_paper_letter_code : PAPER_LETTER_CODE = 1 := by decide
theorem fact_paper_a4_code : PAPER_A4_CODE = 9 := by decide
theorem fact_page_order_count : PAGE_ORDER_COUNT = 2 := by decide
theorem fact_default_line_width_emu : DEFAULT_LINE_WIDTH_EMU = 9525 := by decide
theorem fact_max_line_width_emu : MAX_LINE_WIDTH_EMU = 20116800 := by decide
theorem fact_preset_dash_count : PRESET_DASH_COUNT = 11 := by decide
theorem fact_arrow_type_count : ARROW_TYPE_COUNT = 6 := by decide
theorem fact_connector_route_count : CONNECTOR_ROUTE_COUNT = 4 := by decide

end OfficeFormatFacts.FactsGenerated
