---
id: "pdf/actions-transitions-measure"
title: "PDF actions, additional-actions triggers, transitions, threads, and measurement viewports"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["A","AA","Next","Named","URI","SetOCGState","Hide","OpenAction","Trans","Dur","Threads","VP","Measure","RL","GEO","GoToDp"]
facts: ["pdf.action.standardTypes","pdf.action.nextChaining","pdf.action.additionalActionsTriggers","pdf.action.namedActions","pdf.action.setOcgStateAndHide","pdf.action.uriAndBase","pdf.page.transitions","pdf.nav.articleThreads","pdf.measure.viewports","pdf.measure.rectilinearDict","pdf.measure.geospatial","pdf.action.goToDocumentPartPdf20","pdf.action.openActionPrecedence"]
tests: ["corpus/pdf/d14-actions-transitions-measure.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF actions, additional-actions triggers, transitions, threads, and measurement viewports

**What a viewer does with it:** classify standard PDF actions by safety policy, traverse `/Next` chains with cycle guards, apply `/Trans` and `/Dur` in presentation mode, follow `/Threads` article beads, and convert user-space coordinates into real-world or geographic units via `/VP` and `/Measure`.

## Action types, `/Next` chaining, and `/AA` triggers

- **Standard `/S` types**: in-document navigation (`GoTo`, `GoToR`, `GoToE`, PDF 2.0 `GoToDp`, `Thread`, `Named`), external/script (`URI`, `Launch`, `JavaScript`, `SubmitForm`, `ImportData`), and interactive/media (`Hide`, `ResetForm`, `SetOCGState`, `Rendition`, `Trans`, `GoTo3DView`, PDF 2.0 `RichMediaExecute`; `Sound` and `Movie` deprecated in PDF 2.0).
- **Chaining & open action**: `/Next` chains a single action or array sequentially (must guard against cycles). Catalog `/OpenAction` may be a destination array or an action dictionary.
- **Trigger events (`/AA`)**: page (`O`, `C`), annotation (`E`, `X`, `D`, `U`, `Fo`, `Bl`, `PO`, `PC`, `PV`, `PI`), form field (`K`, `F`, `V`, `C`), and catalog (`WC`, `WS`, `DS`, `WP`, `DP`).
- **Named, URI, Hide, and OCG actions**: standardized `/Named` `/N` values are `NextPage`, `PrevPage`, `FirstPage`, and `LastPage`; `URI` resolves relative links against catalog `/URI /Base` and optionally appends `?x,y` when `/IsMap` is true; `SetOCGState` toggles layers without JavaScript; `Hide` toggles annotation visibility.

## Page transitions and article threads

- **Presentations**: page `/Trans` defines slide transition style `/S` (`Split`, `Blinds`, `Box`, `Wipe`, `Dissolve`, `Glitter`, `R`, `Fly`, `Push`, `Cover`, `Uncover`, `Fade`), duration `/D` (default `1.0` s), dimension `/Dm`, motion `/M`, direction `/Di`, and scale `/SS`; page `/Dur` sets auto-advance seconds.
- **Article threads**: catalog `/Threads` links doubly-linked circular bead rings (`/N`, `/V`, `/P`, `/R`) for multi-column reading order.

## Measurement viewports (`/VP`) and geospatial features

- **Viewports**: page `/VP` is an ordered array of viewport dictionaries (`/BBox`, `/Name`, `/Measure`, PDF 2.0 `/PtData`) where later overlapping viewports win.
- **Rectilinear (`/Subtype /RL`)**: `/R` scale string plus `/X`, `/Y`, `/D`, `/A` number-format arrays (`/C` conversion factor, `/U` unit label, `/D` denominator, `/F` rounding mode).
- **Geospatial (`/Subtype /GEO`, ISO 32000-2)**: `/GCS` (`/PROJCS` or `/GEOGCS` via `/WKT` or `/EPSG`), `/GPTS` lat/lon pairs, `/LPTS` unit-square coordinates, and `/Bounds`.

## Viewer checklist

- Enforce a strict allowlist on `/S` action types and URI schemes; gate `Launch`, `JavaScript`, `SubmitForm`, and `/AA` triggers behind user consent.
- Guard `/Next` action chains and `/Threads` bead rings against cycles.
- Use the last matching `/VP` entry when multiple viewports overlap at a cursor point.
