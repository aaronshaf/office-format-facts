---
id: "iwork/numbers-tst-tables"
title: "iWork Numbers Document Hierarchy, Tiled TST Cell Storage, and TSCE Calculation Engine"
format: "iwork"
elements: ["TN.DocumentArchive","TN.SheetArchive","TST.TableInfoArchive","TST.TableModelArchive","TST.DataStore","TST.Tile","TST.TileRowInfo","TST.TableDataList","TST.HeaderStorage","TST.HeaderStorageBucket","TST.MergeRegionMapArchive","TST.ConditionalStyleSetArchive","TST.ConditionalStyleRule","TST.CellStyleArchive","TSCE.CalculationEngineArchive","TSCE.ASTNodeArrayArchive","TSCE.CFUUIDArchive","TSCH.ChartDrawableArchive","TSCH.ChartGridArchive"]
facts: ["iwork.numbers.documentAndSheetHierarchy","iwork.numbers.tableModelAndDataStore","iwork.numbers.tiledRowStorage256","iwork.numbers.cellStorageBinaryV3V5","iwork.numbers.decimal128NumericPrecision","iwork.numbers.appleEpoch2001","iwork.numbers.dataListLookupTables","iwork.numbers.headerStorageBuckets","iwork.numbers.mergedCellRanges","iwork.numbers.conditionalHighlightingAndFormats","iwork.numbers.calculationEngineAndAst","iwork.numbers.tableUuidCrossReferences","iwork.numbers.cachedCellValuesPrecedence","iwork.numbers.numbersChartArchives","iwork.numbers.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# iWork Numbers Document Hierarchy, Tiled TST Cell Storage, and TSCE Calculation Engine

**What a viewer does with it:** open `TN.DocumentArchive` in `Index/Document.iwa`, traverse each `TN.SheetArchive` canvas to gather its independent `TST.TableInfoArchive` tables and `TSCH` charts, unpack 256-row `TST.Tile` buffers into v3 or v5 binary cell records, convert 2001-01-01 timestamps and 32-bit `TST.TableDataList` keys, apply header buckets, merged ranges, and conditional rules, and display cached formula values without running the `TSCE` engine.

## Document root, sheet canvases, and table models

A Numbers workbook starts at `TN.DocumentArchive` (archive ID `1` in `Index/Document.iwa`), which holds an ordered list of `TN.SheetArchive` references. Unlike Excel or Calc, where each sheet is a single infinite grid, each Numbers sheet is a free-form 2D canvas carrying a `name` and a `drawable_infos` list of positioned `TSD` drawables—hosting zero or more independent named `TST.TableInfoArchive` tables alongside shapes, textboxes, and charts.

Each `TST.TableInfoArchive` wraps a `TST.TableModelArchive` defining the logical table: `table_name`, `number_of_rows`, `number_of_columns`, `number_of_header_rows`, `number_of_header_columns`, `number_of_footer_rows`, `header_rows_frozen`, `header_columns_frozen`, and `base_data_store` pointing to its `TST.DataStore`.

## 256-row tiles and v3/v5 binary cell records

`TST.DataStore` divides rows into fixed-height tiles (`TST.Tile`, typically `256` rows per tile) persisted in `Index/Tables/Tile*.iwa`. Inside each tile, `TST.TileRowInfo` records carry `tile_row_index`, `cell_count`, `cell_storage_buffer` (or `cell_storage_buffer_pre_bnc` in older pre-BNC files), and `cell_offsets`, an array of 16-bit offsets into the row buffer where `0xFFFF` marks an empty cell.

Individual cell entries packed into `cell_storage_buffer` use compact little-endian binary structs:

- **Version byte**: `3` for pre-BNC files and `5` for modern Numbers.
- **Cell data type byte**: `0` (empty), `2` (number), `3` (text), `5` (date), `6` (bool), `7` (duration), `8` (formula-error), or `9` (rich-text).
- **Flags bitmask**: selects which trailing optional IDs are present—cell style ID, text style ID, conditional style ID, formula ID, control spec, comment ID, and format ID.
- **Typed payload**: binary IEEE-754 `float64` (v3) or 128-bit `Decimal128` (v5) for numbers, floating-point seconds for dates and durations, or 32-bit lookup keys for indexed tables.

## Decimal128 precision and the 2001 reference epoch

Modern Numbers (cell storage v5) encodes numeric cell payloads as **IEEE 754-2008 `decimal128`**—a 16-byte little-endian base-10 floating-point format offering 34 decimal digits of precision. Storing decimal fractions natively in base 10 eliminates the binary floating-point rounding artifacts common to 64-bit binary IEEE-754 doubles in Excel and v3 cells.

Date and time cells record floating-point seconds relative to `2001-01-01T00:00:00Z` (Apple Cocoa / Core Foundation reference date), which sits `978307200` seconds after the 1970-01-01 Unix epoch. Readers convert stored values to Unix timestamps by adding `978307200` rather than applying Excel's 1900/1904 day serial rules.

## DataList lookup tables, header buckets, merges, and conditional styles

`TST.DataStore` deduplicates shared strings, formulas, errors, rich text, formats, and comments into indexed `TST.TableDataList` archives (`Index/Tables/DataList*.iwa`), each referenced by 32-bit keys inside cell records:

- `string_table` and `rich_text_table` for plain and formatted text cells.
- `formula_table` and `formula_error_table` for formula definitions and error objects.
- `format_table_pre_bnc` and `custom_format_table` for cell value formatting.
- `comment_storage_table` for cell comment payloads.

Row heights, column widths, default row/column styles, and visibility flags live in `TST.HeaderStorage` / `TST.HeaderStorageBucket` (`Index/Tables/HeaderStorageBucket*.iwa`), mapping sparse row or column indices to `size` (in points) and a `hiding_state` bitmask distinguishing user-hidden, filtered, and summary-collapsed bands. Merged cell blocks reside in `TST.MergeRegionMapArchive` (or `merge_owner_archive`) as `(origin_row, origin_col, num_rows, num_cols)` rectangles; only the top-left anchor cell carries the displayed value. Conditional formatting is stored in `TST.ConditionalStyleSetArchive` as an ordered list of `TST.ConditionalStyleRule` predicates paired with target `TST.CellStyleArchive` and `TSWP.ParagraphStyleArchive` overrides, attached to cells via `conditional_style_id`.

## TSCE calculation engine, RPN ASTs, table UUIDs, and cached values

`Index/CalculationEngine.iwa` (`TSCE.CalculationEngineArchive`) stores the calculation dependency graph and UUID-keyed table registry. Each formula in `formula_table` is encoded as a **Reverse Polish Notation (RPN)** AST node array (`TSCE.ASTNodeArrayArchive`) containing explicit function IDs, cell and range coordinate nodes with sticky/absolute flags, operators, and literals.

Cross-table formula references in modern Numbers address target tables by **128-bit table UUID** (`TSCE.CFUUIDArchive`) rather than mutable sheet or table display names, keeping references intact across renames. Like OOXML and ODF, every formula cell stores both its `formula_id` and its last evaluated cached value directly inside the tile cell record, so read-only viewers can display accurate results without re-evaluating `TSCE` RPN ASTs.

## Embedded TSCH charts

Embedded charts (`TSCH.ChartDrawableArchive`) record the chart family (bar, column, line, area, pie, scatter, bubble, or stacked, in 2D or 3D), series and category labels, cached series values in `TSCH.ChartGridArchive`, and optional live `TSCE` formula links back to `TST` tables.

## Viewer checklist

- Start from `TN.DocumentArchive` (archive ID `1`) to enumerate every `TN.SheetArchive` canvas and render multiple independent `TST.TableInfoArchive` tables alongside shapes, textboxes, and `TSCH` charts.
- Decode 256-row `TST.Tile` archives in `Index/Tables/Tile*.iwa` and treat `0xFFFF` in `cell_offsets` as an empty cell.
- Support both v3 (`cell_storage_buffer_pre_bnc`, `float64`) and v5 (`cell_storage_buffer`, 16-byte little-endian `decimal128`) binary cell records and read only flag-enabled optional IDs.
- Shift date timestamps from `2001-01-01T00:00:00Z` to Unix epoch by adding `978307200` seconds.
- Resolve 32-bit `TST.TableDataList` keys (`string_table`, `rich_text_table`, formats, `formula_error_table`, `comment_storage_table`) and apply `HeaderStorageBucket` sizes/hiding bits and `MergeRegionMapArchive` spans.
- Render cached typed values from tile cell records for formula cells and from `TSCH.ChartGridArchive` for charts without re-evaluating `TSCE` RPN ASTs.
