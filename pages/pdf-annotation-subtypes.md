---
id: "pdf/annotation-subtypes"
title: "PDF annotation subtypes, QuadPoints, borders, replies, and redaction"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["Highlight","Underline","Squiggly","StrikeOut","QuadPoints","FreeText","Line","Square","Circle","Polygon","PolyLine","Ink","Stamp","Popup","IRT","Caret","FileAttachment","Redact","BS","BE","FixedPrint"]
facts: ["pdf.annot.textMarkupQuadPoints","pdf.annot.freeText","pdf.annot.lineAndEndings","pdf.annot.squareAndCircle","pdf.annot.polygonAndPolyLine","pdf.annot.ink","pdf.annot.stamp","pdf.annot.popupAndReplies","pdf.annot.caret","pdf.annot.fileAttachment","pdf.annot.redactPdf20","pdf.annot.borderVsBsAndAs","pdf.annot.watermarkAndLinkHighlight"]
tests: ["corpus/pdf/d16-annotation-subtypes.pdf", "corpus/pdf/alloy-pdf-dangling-popup.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF annotation subtypes, QuadPoints, borders, replies, and redaction

**What a viewer does with it:** render annotation `/AP /N` appearances keyed by `/AS`, synthesize fallback geometry for markup/shape/callout/stamp subtypes when `/AP` is absent, decode `/QuadPoints` in Z-order, reconstruct `/Popup` and `/IRT` reply threads, and distinguish pending `/Redact` overlays from finalized redactions.

## Text markup, FreeText, and Link hit regions

- **Text markup (`Highlight`, `Underline`, `Squiggly`, `StrikeOut`)**: `/QuadPoints` supplies `8 * N` numbers in Z-order (`top-left, top-right, bottom-left, bottom-right`, clarified in ISO 32000-2); `/C` and `/CA` set colour and opacity.
- **FreeText**: uses `/DA` (default appearance), `/Q` (quadding 0/1/2), optional `/RC`/`/DS` rich text, `/CL` callout line, `/IT` intent, and `/RD` inset.
- **Link & Watermark**: `/Link` supports `/H` (`/N`, `/I`, `/O`, `/P`) and `/QuadPoints` for multi-line hit regions; `/Watermark` uses `/FixedPrint` (`/Matrix`, `/H`, `/V`) to pin size/position.

## Vector geometry, Ink, Stamp, Caret, and FileAttachment

- **Line**: `/L` `[x1 y1 x2 y2]`, `/LE` endings (`Square`, `Circle`, `Diamond`, `OpenArrow`, `ClosedArrow`, `Butt`, `ROpenArrow`, `RClosedArrow`, `Slash`, `None`), leader lines (`/LL`, `/LLE`, `/LLO`), and captions (`/Cap`, `/CP`, `/CO`).
- **Square, Circle, Polygon, PolyLine**: `/BS` overrides legacy `/Border`; `/BE /S /C` draws cloudy borders expanded into `/Rect` with logical inset `/RD`; `/IC` fills closed shapes; `/Vertices` holds flat coordinate pairs.
- **Ink, Stamp, Caret, FileAttachment**: `/InkList` holds stroke arrays; `/Stamp` uses `/AP /N` with standard `/Name` fallbacks (`Approved`, `Draft`, `Confidential`, etc.); `/Caret` uses `/Sy` (`/P` or `/None`); `/FileAttachment` links `/FS` with icon `/Name`.

## Popups, reply threads, and Redact (PDF 2.0)

- **Popups & replies**: `/Popup` references its owning markup annotation via `/Parent` and initial state `/Open`; `/IRT` + `/RT` (`/R` or `/Group`) build threaded comments and `/StateModel`/`/State` track review status.
- **Redact (PDF 2.0)**: `/Subtype /Redact` carries `/QuadPoints`, `/IC`, `/OverlayText`, `/Repeat`, `/DA`, `/Q`, and optional `/RO`; it only marks pending regions and does not remove underlying content until applied.

## Viewer checklist

- Decode `/QuadPoints` in Z-order (`TL, TR, BL, BR`) to avoid twisted highlight quads.
- Look up `/AP /N` subdictionaries by `/AS` and let `/BS` override legacy `/Border`.
- Treat `/Redact` annotations as pending review marks unless redaction has been applied.
- Sanitize filenames and prompt users before opening `/FileAttachment` payloads.
