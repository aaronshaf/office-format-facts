import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { listFiles } from "./lib/schema.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");
const OUT = join(ROOT, "formal", "lean", "OfficeFormatFacts", "FactsGenerated.lean");

interface FactItem {
  id: string;
  value: Record<string, unknown>;
}

function main(): void {
  let tokensTrue: string[] = [];
  let tokensFalse: string[] = [];
  const factIds: string[] = [];
  const unitNums: Record<string, number> = {};

  for (const path of listFiles(join(ROOT, "facts"), ".json")) {
    if (path.endsWith("facts.schema.json")) continue;
    const data = JSON.parse(readFileSync(path, "utf8")) as { facts?: FactItem[] };
    for (const f of data.facts ?? []) {
      factIds.push(f.id);
      if (f.id === "wml.onoff.lexical") {
        tokensTrue = (f.value.true as string[]) ?? [];
        tokensFalse = (f.value.false as string[]) ?? [];
      } else if (f.id === "units.twip") {
        unitNums.twips_per_point = Number(f.value.per_point);
      } else if (f.id === "units.emu") {
        unitNums.emu_per_inch = Number(f.value.per_inch);
        unitNums.emu_per_point = Number(f.value.per_point);
      } else if (f.id === "units.eighth-point") {
        unitNums.eighths_per_point = Number(f.value.per_point);
      } else if (f.id === "wml.tabs.default") {
        unitNums.default_tab_stop = Number(f.value.default_twips);
      } else if (f.id === "sml.dates.epoch") {
        unitNums.excel_1904_offset = Number(f.value.offset_days);
        unitNums.excel_fake_leap = Number(f.value.fake_leap_serial);
      } else if (f.id === "pml.textBody") {
        unitNums.pml_hundredth_pt = Number(f.value.per_point);
      } else if (f.id === "dml.xfrm.angleUnits") {
        unitNums.dml_full_turn = Number(f.value.full_turn);
      } else if (f.id === "sml.numFmt.builtinIds") {
        unitNums.numfmt_custom_min = Number(f.value.custom_min_id);
      } else if (f.id === "sml.numFmt.sections") {
        unitNums.numfmt_max_sections = Number(f.value.max_sections);
      } else if (f.id === "dml.color.schemeSlots") {
        unitNums.clr_scheme_slots_count = ((f.value.scheme_slots as string[]) ?? []).length;
      } else if (f.id === "sml.print.fitToScale") {
        unitNums.min_print_scale = Number(f.value.min_scale);
        unitNums.max_print_scale = Number(f.value.max_scale);
      } else if (f.id === "sml.formula.errorTokens") {
        unitNums.canonical_error_count = Number(f.value.count);
      } else if (f.id === "pml.slideSize.presets") {
        unitNums.slide_16_9_cx_emu = Number(f.value.widescreen_16_9_cx_emu);
        unitNums.slide_4_3_cx_emu = Number(f.value.standard_4_3_cx_emu);
        unitNums.slide_std_cy_emu = Number(f.value.standard_cy_emu);
      } else if (f.id === "sml.validation.types") {
        unitNums.validation_type_count = Number(f.value.count);
      } else if (f.id === "dml.text.bullets") {
        unitNums.max_outline_levels = Number(f.value.level_count);
      } else if (f.id === "dml.bodyPr.autofit") {
        unitNums.default_font_scale = Number(f.value.fontScale_default);
        unitNums.default_lr_inset_emu = Number(f.value.default_lr_inset_emu);
        unitNums.default_tb_inset_emu = Number(f.value.default_tb_inset_emu);
      } else if (f.id === "sml.pivot.subtotals") {
        unitNums.pivot_subtotal_count = Number(f.value.count);
      } else if (f.id === "sml.pivot.axes") {
        unitNums.pivot_values_field_index = Number(f.value.values_field_index);
      } else if (f.id === "wml.sdt.locking") {
        unitNums.sdt_lock_mode_count = Number(f.value.count);
      } else if (f.id === "sml.view.sheetViews") {
        unitNums.min_sheet_zoom = Number(f.value.min_zoom);
        unitNums.max_sheet_zoom = Number(f.value.max_zoom);
      } else if (f.id === "sml.outline.levels") {
        unitNums.max_sheet_outline_level = Number(f.value.max_level);
      } else if (f.id === "sml.sizing.rows") {
        unitNums.default_row_height_pt = Number(f.value.default_row_height_pt);
      } else if (f.id === "pml.showPr.modes") {
        unitNums.show_mode_count = Number(f.value.mode_count);
        unitNums.default_kiosk_restart_ms = Number(f.value.kiosk_restart_default_ms);
      } else if (f.id === "sml.pageSetup.orientationOrder") {
        unitNums.paper_letter_code = Number(f.value.paper_letter_code);
        unitNums.paper_a4_code = Number(f.value.paper_a4_code);
        unitNums.page_order_count = Number(f.value.page_order_count);
      } else if (f.id === "dml.line.widthCap") {
        unitNums.default_line_width_emu = Number(f.value.default_width_emu);
        unitNums.max_line_width_emu = Number(f.value.max_width_emu);
      } else if (f.id === "dml.line.dashes") {
        unitNums.preset_dash_count = Number(f.value.preset_count);
      } else if (f.id === "dml.line.arrows") {
        unitNums.arrow_type_count = Number(f.value.type_count);
      } else if (f.id === "dml.connector.shape") {
        unitNums.connector_route_count = Number(f.value.route_count);
      }
    }
  }

  const fmtList = (xs: string[]) => `[${xs.map((s) => JSON.stringify(s)).join(", ")}]`;

  const body = `/-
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
import OfficeFormatFacts.SortedNodup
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
open OfficeFormatFacts.SortedNodup

-- Sorted so uniqueness is an O(n) adjacent check (see SortedNodup.lean).
set_option maxRecDepth 100000 in
def factIds : List String := ${fmtList([...factIds].sort())}

def onOffTrueTokens : List String := ${fmtList(tokensTrue)}
def onOffFalseTokens : List String := ${fmtList(tokensFalse)}

def onOffLexicalComplete : Bool :=
  onOffTrueTokens.length = ${tokensTrue.length} ∧ onOffFalseTokens.length = ${tokensFalse.length}

theorem onOff_lexical_count : onOffLexicalComplete := by decide

theorem onOff_true_tokens_valid :
    onOffTrueTokens.all (fun s => parseOnOff s == some true) = true := by decide

theorem onOff_false_tokens_valid :
    onOffFalseTokens.all (fun s => parseOnOff s == some false) = true := by decide

-- Checked by kernel reduction alone (no compiled-code trust, no added axioms); the
-- elaborator's whnf exceeds its heartbeat budget on a list this long.
theorem factIds_sorted : isStrictlySorted factIds = true := by decide +kernel

theorem factIds_unique : factIds.Nodup :=
  strictly_sorted_implies_nodup factIds factIds_sorted

theorem fact_twips_per_point : TWIPS_PER_POINT = ${unitNums.twips_per_point} := by decide
theorem fact_emu_per_inch : EMU_PER_INCH = ${unitNums.emu_per_inch} := by decide
theorem fact_emu_per_point : EMU_PER_POINT = ${unitNums.emu_per_point} := by decide
theorem fact_eighths_per_point : EIGHTHS_PER_POINT = ${unitNums.eighths_per_point} := by decide
theorem fact_default_tab_stop : DEFAULT_TAB_STOP_TWIPS = ${unitNums.default_tab_stop} := by decide
theorem fact_excel_1904_offset : EXCEL_1904_OFFSET_DAYS = ${unitNums.excel_1904_offset} := by decide
theorem fact_excel_fake_leap_serial : EXCEL_1900_FAKE_LEAP_SERIAL = ${unitNums.excel_fake_leap} := by decide
theorem fact_pml_hundredth_pt : HUNDREDTH_PT_PER_PT = ${unitNums.pml_hundredth_pt} := by decide
theorem fact_dml_full_turn : FULL_TURN_ANGLE = ${unitNums.dml_full_turn} := by decide
theorem fact_numfmt_custom_min : CUSTOM_NUMFMT_MIN_ID = ${unitNums.numfmt_custom_min} := by decide
theorem fact_numfmt_max_sections : MAX_NUMFMT_SECTIONS = ${unitNums.numfmt_max_sections} := by decide
theorem fact_clr_scheme_slots_count : SCHEME_SLOTS_COUNT = ${unitNums.clr_scheme_slots_count} := by decide
theorem fact_min_print_scale : MIN_PRINT_SCALE = ${unitNums.min_print_scale} := by decide
theorem fact_max_print_scale : MAX_PRINT_SCALE = ${unitNums.max_print_scale} := by decide
theorem fact_canonical_error_count : CANONICAL_ERROR_COUNT = ${unitNums.canonical_error_count} := by decide
theorem fact_slide_4_3_cx_emu : SLIDE_4_3_CX_EMU = ${unitNums.slide_4_3_cx_emu} := by decide
theorem fact_slide_16_9_cx_emu : SLIDE_16_9_CX_EMU = ${unitNums.slide_16_9_cx_emu} := by decide
theorem fact_slide_std_cy_emu : SLIDE_STD_CY_EMU = ${unitNums.slide_std_cy_emu} := by decide
theorem fact_validation_type_count : VALIDATION_TYPE_COUNT = ${unitNums.validation_type_count} := by decide
theorem fact_max_outline_levels : MAX_OUTLINE_LEVELS = ${unitNums.max_outline_levels} := by decide
theorem fact_default_font_scale : DEFAULT_FONT_SCALE = ${unitNums.default_font_scale} := by decide
theorem fact_default_lr_inset_emu : DEFAULT_LR_INSET_EMU = ${unitNums.default_lr_inset_emu} := by decide
theorem fact_default_tb_inset_emu : DEFAULT_TB_INSET_EMU = ${unitNums.default_tb_inset_emu} := by decide
theorem fact_pivot_subtotal_count : PIVOT_SUBTOTAL_COUNT = ${unitNums.pivot_subtotal_count} := by decide
theorem fact_pivot_values_field_index : PIVOT_VALUES_FIELD_INDEX = (${unitNums.pivot_values_field_index}) := by decide
theorem fact_sdt_lock_mode_count : SDT_LOCK_MODE_COUNT = ${unitNums.sdt_lock_mode_count} := by decide
theorem fact_max_sheet_outline_level : MAX_OUTLINE_LEVEL = ${unitNums.max_sheet_outline_level} := by decide
theorem fact_min_sheet_zoom : MIN_SHEET_ZOOM = ${unitNums.min_sheet_zoom} := by decide
theorem fact_max_sheet_zoom : MAX_SHEET_ZOOM = ${unitNums.max_sheet_zoom} := by decide
theorem fact_default_row_height_pt : DEFAULT_ROW_HEIGHT_PT = ${unitNums.default_row_height_pt} := by decide
theorem fact_show_mode_count : SHOW_MODE_COUNT = ${unitNums.show_mode_count} := by decide
theorem fact_default_kiosk_restart_ms : DEFAULT_KIOSK_RESTART_MS = ${unitNums.default_kiosk_restart_ms} := by decide
theorem fact_paper_letter_code : PAPER_LETTER_CODE = ${unitNums.paper_letter_code} := by decide
theorem fact_paper_a4_code : PAPER_A4_CODE = ${unitNums.paper_a4_code} := by decide
theorem fact_page_order_count : PAGE_ORDER_COUNT = ${unitNums.page_order_count} := by decide
theorem fact_default_line_width_emu : DEFAULT_LINE_WIDTH_EMU = ${unitNums.default_line_width_emu} := by decide
theorem fact_max_line_width_emu : MAX_LINE_WIDTH_EMU = ${unitNums.max_line_width_emu} := by decide
theorem fact_preset_dash_count : PRESET_DASH_COUNT = ${unitNums.preset_dash_count} := by decide
theorem fact_arrow_type_count : ARROW_TYPE_COUNT = ${unitNums.arrow_type_count} := by decide
theorem fact_connector_route_count : CONNECTOR_ROUTE_COUNT = ${unitNums.connector_route_count} := by decide

end OfficeFormatFacts.FactsGenerated
`;

  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, body);
  console.log(`wrote ${OUT}`);
}

main();
