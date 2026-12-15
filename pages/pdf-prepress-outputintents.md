---
id: "pdf/prepress-outputintents"
title: "PDF output intents, overprint, halftones, and prepress page boxes"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["OutputIntents","OutputIntent","S","GTS_PDFX","GTS_PDFA1","ISO_PDFE1","OutputConditionIdentifier","OutputCondition","RegistryName","Info","DestOutputProfile","N","ExtGState","OP","op","OPM","BG","BG2","UCR","UCR2","TR","TR2","HT","HalftoneType","UseBlackPtComp","SM","FL","SA","SeparationInfo","PrinterMark","TrapNet","DPartRoot","TrimBox","BleedBox","ArtBox","CropBox","MediaBox"]
facts: ["pdf.prepress.outputIntentDictionary","pdf.prepress.destOutputProfile","pdf.prepress.overprintFlags","pdf.prepress.overprintModeZeroComponent","pdf.prepress.blackGenerationUndercolour","pdf.prepress.halftoneDictionary","pdf.prepress.blackPointCompensation","pdf.prepress.smoothnessFlatnessStrokeAdjust","pdf.prepress.separationInfo","pdf.prepress.printerMarkAndTrapNetAnnotations","pdf.prepress.dPartRoot","pdf.prepress.trimBleedArtBoxDefaults"]
tests: ["corpus/pdf/d06-colors-transparency.pdf", "corpus/pdf/d10-tagged-structure.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF output intents, overprint, halftones, and prepress page boxes

**What a print tool does with it:** read the output intent to learn what printing condition the file was prepared for, then apply the graphics-state controls that change how colour composes on the press: overprint, black generation and undercolour removal, halftones, and the flatness and smoothness tolerances. Page boxes tell it where the trim and bleed lie. A plain on-screen viewer can ignore most of this, but a viewer that gets overprint or the page boxes wrong will print something different from what it shows.

## Output intents

The catalog's `OutputIntents` array holds output intent dictionaries. Each has a subtype `S` that names the family of the intent: `GTS_PDFX` for print exchange, `GTS_PDFA1` for archival files, or `ISO_PDFE1` for engineering. `OutputConditionIdentifier` is the text string that names the printing condition, and `OutputCondition`, `RegistryName`, and `Info` add description and registry information. The `DestOutputProfile` is an ICC profile stream. Its component count `N` must match the condition's colour model, so four for CMYK. A checker should compare `N` against the condition before it trusts the profile, because a mismatch converts colours without any error.

## Overprint

Overprint is set in an `ExtGState`. `OP` controls stroking overprint, and `op` controls non-stroking overprint. When `op` is absent it follows `OP`. `OPM` is the overprint mode, `0` or `1`, and its default is `0`.

Mode `1` matters only for DeviceCMYK paint. With mode `1`, a channel whose value is zero leaves the colour already on the page untouched in that channel. With mode `0`, the zero value paints over the channel. This is the difference that keeps a black text object on top of a colour from knocking the colour out. A viewer that ignores mode `1` paints white over knocked-out plates.

## Colour-separation controls

Black generation (`BG`, or `BG2`) and undercolour removal (`UCR`, or `UCR2`) are functions that decide how much black replaces the other inks. The transfer function (`TR`, or `TR2`) is applied to each component before output and can invert a channel silently. The `*2` variants (`BG2`, `UCR2`, `TR2`) also accept the name `/Default` to restore the output device's built-in function, and `TR` / `TR2` additionally accept `/Identity` to apply no transfer modification.

Halftones (`HT`) are device-specific screens. The dictionary type selects the method: type `1` for a single frequency and angle with a spot function, type `5` for per-colorant halftones, type `6` for a threshold array, and types `10` and `16` for stream halftones. A viewer that cannot honour a type should fall back to its default screen, not substitute a different frequency quietly.

PDF 2.0 adds `UseBlackPtComp` to an `ExtGState`, with the values `/ON`, `/OFF`, or `/Default` (where `/Default` defers to the conforming reader's or output device's default black point compensation setting). A 1.7 reader ignores it, so the same page can show different shadow detail in a 2.0 reader.

## Flatness, smoothness, and stroke adjustment

`SM` is the smoothness tolerance and `FL` the flatness tolerance in device pixels. A large flatness turns curves into visible polygons, and a large smoothness lets a renderer approximate curves more coarsely. `SA` is the stroke adjustment flag, default `false`. When it is on, thin strokes are nudged to land on pixel edges, which affects printed sharpness. `FL` is set through the graphics state rather than through an `ExtGState`.

## Separations, printer's marks, and trap networks

`SeparationInfo` is a page-level entry that prepress tools use to describe a single-colour separation page, carrying required `Pages` (pages representing the same composite page), `DeviceColorant` (name or string identifying the colorant), and optional `ColorSpace` (separation colour space). A general viewer does not need to draw from it.

Printer's marks are annotations with subtype `PrinterMark`, such as crop or registration marks, and `MarkStyle` names the style. A `TrapNet` annotation carries the trap network for the page. It is not meant for normal display, so a viewer should hide it. Whether it is hidden by the no-view flag or by its subtype alone still needs settling.

`DPartRoot` in the catalog points at a tree of document parts in PDF 2.0 (`DPartRoot` holds `DPartRootNode` and optional `NodeNameList`). Each `DPart` node groups contiguous pages via `Start` and `End` references (plus `DParts` children, `Parent`, and optional `DPM` metadata), so a print tool can address one part without splitting the file.

## Page boxes for print

`MediaBox` is the full physical sheet. `CropBox` defaults to the `MediaBox`. `TrimBox`, `BleedBox`, and `ArtBox` each default to the `CropBox`. A print tool that reads `TrimBox` when it is absent gets the crop region, which is wrong whenever the crop box includes a bleed margin, so it should check whether the trim box was really set.

## Viewer and preflight checklist

- Read the output intent identifier and check `N` against the condition's colour model.
- Honour overprint mode `1` for CMYK paint, and when `op` is absent, take its value from `OP`.
- Apply `BG`, `UCR`, and `TR` in print paths, and fall back to the default halftone when a type is unknown.
- Hide `TrapNet` annotations in normal display, and show `PrinterMark` annotations only in print output.
- Resolve `TrimBox` and `BleedBox` through their defaults before any print crop is computed.
