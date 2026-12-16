---
id: "pdf/pages-boxes"
title: "PDF page tree, inheritance, and page boxes"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["Catalog","Pages","Page","Kids","Count","Parent","Resources","MediaBox","CropBox","BleedBox","TrimBox","ArtBox","Rotate","UserUnit","Contents","PageLabels"]
facts: ["pdf.pages.catalogPagesRoot","pdf.pages.leafRequirements","pdf.pages.inheritable","pdf.pages.mediaBoxRequired","pdf.pages.cropBoxDefault","pdf.pages.bleedTrimArtDefaults","pdf.pages.rectNormalize","pdf.pages.rotate","pdf.pages.userUnit","pdf.pages.contentsArray","pdf.pages.cycleGuard","pdf.pages.countMismatch","pdf.pages.pageLabels","pdf.pages.catalogVersionDelta20"]
tests: ["corpus/pdf/d02-pages-boxes.pdf", "corpus/pdf/alloy-pdf-cyclic-pages.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF page tree, inheritance, and page boxes

**What a viewer does with it:** walk the page tree from the catalog to build the ordered page list, resolve inherited attributes from the nearest ancestor, and choose the displayed region from the page boxes, then apply `UserUnit` and `Rotate` to the initial transform.

## Tree shape and traversal

The catalog's `Pages` entry is the root. Interior nodes are `/Type /Pages` dictionaries with `Kids` and a `Count` total; leaves are `/Type /Page` dictionaries with a `Parent` reference. The root has no `Parent`. `Count` is a cached total; Poppler 24.02 `pdfinfo` and qpdf 11.9 `--show-npages` report `Count` rather than the leaf traversal, so a stale `Count` changes the UI total (and can hide extra `Kids` or make Poppler refuse the file). A `Kids` reference that leads back to an ancestor is malformed, and a viewer must guard against revisiting nodes.

## Inheritance

`Resources`, `MediaBox`, `CropBox`, and `Rotate` inherit from the nearest ancestor that defines them. A leaf that omits one of these must be resolved through its parents, not defaulted locally. `MediaBox` is required somewhere in the chain; the spec gives no default, so a viewer-chosen fallback such as US Letter is used when none is present.

## Page boxes

- `MediaBox` is the physical sheet, `[llx lly urx ury]`.
- `CropBox` defaults to `MediaBox` and is the region shown and printed by default.
- `BleedBox`, `TrimBox`, and `ArtBox` each default to `CropBox`; they serve print production and are not clipped by a typical viewer.
- Rectangles may list corners in any order; normalise them to lower-left then upper-right before use.

## Rotation and user units

`Rotate` must be a multiple of 90 and defaults to 0; positive values rotate the displayed page clockwise. Rotation changes the display, not the content coordinates. `UserUnit` scales the default user space unit; its default of 1 means 1/72 inch per unit.

## Contents and labels

`Contents` is a single stream or an array; an array is read in order as if concatenated with whitespace between the parts. A missing `Contents` gives an empty page. The catalog's `PageLabels` number tree maps zero-based indices to styled labels (`D`, `R`, `r`, `A`, `a`) with an optional prefix and a start value that defaults to 1.

## Version note

The catalog `Version` name can raise the header version and that rule is kept in PDF 2.0. The page-tree and box rules are expected to be unchanged for 2.0, but that claim still needs a clause-by-clause check.

## Viewer checklist

- Traverse `Kids` with a visited set and a depth limit; Poppler and qpdf report `Count` when it disagrees with traversal, so a stale `Count` changes the UI total.
- Resolve `Resources`, `MediaBox`, `CropBox`, and `Rotate` from ancestors before defaulting.
- Normalise every box rectangle, then clip the display to `CropBox`.
- Apply `UserUnit` and `Rotate` in the initial transform, not inside the content stream.
