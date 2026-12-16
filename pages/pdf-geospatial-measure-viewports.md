---
id: "pdf/geospatial-measure-viewports"
title: "PDF viewports, rectilinear and geospatial measure dictionaries, and extended point data"
format: "pdf"
elements: ["VP","Viewport","BBox","Measure","RL","GEO","NumberFormat","PROJCS","GEOGCS","WKT","EPSG","GPTS","LPTS","Bounds","PDU","PtData","LineDimension","PolyLineDimension","PolygonDimension","CYX"]
facts: ["pdf.geomeas.pageViewportArray","pdf.geomeas.viewportOverlapPrecedence","pdf.geomeas.measureSubtypeRlGeo","pdf.geomeas.rectilinearMeasureKeys","pdf.geomeas.numberFormatDictionary","pdf.geomeas.geospatialMeasureKeys","pdf.geomeas.coordinateSystemDictionaries","pdf.geomeas.ptDataCloudSubtype","pdf.geomeas.annotationMeasureAttachment","pdf.geomeas.userSpaceConversionFactor","pdf.geomeas.gptsOrderAndRounding","pdf.geomeas.wktStringSanitization","pdf.geomeas.viewerChecklist"]
tests: ["corpus/pdf/d14-actions-transitions-measure.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF viewports, rectilinear and geospatial measure dictionaries, and extended point data

**What a viewer does with it:** pick the active page viewport by overlap order, convert pointer coordinates through rectilinear scale strings or geospatial calibration points, format numbers with NumberFormat dictionaries, honour per-annotation measure overrides on dimension markup, and ingest CRS text safely.

## Page viewports and hit testing

A page may include a VP array of viewport dictionaries. Each entry optionally types itself Viewport, always supplies a BBox rectangle in default user space, and may add a Name label, a Measure dictionary, and PDF 2.0 PtData. Array order stacks viewports back-to-front; when bounding boxes overlap, the last entry that contains the cursor defines the scale context.

## Rectilinear measure (RL)

A measure dictionary with subtype RL carries a required R ratio string plus NumberFormat arrays for horizontal and vertical axes (X and optional Y), distances (D), areas (A), and optional angle or slope formats (T and S). An O point sets the origin in user space; CYX converts Y units to X when axes differ.

Each NumberFormat dictionary labels units with U, converts from 1/72 inch user space through C, and selects display style F (decimal, fraction, round, or truncate) with precision D, optional fraction exactness FD, and decorative prefix or suffix strings.

## Geospatial measure (GEO) and coordinate systems

GEO measure ties normalized viewport space to latitude and longitude. Bounds holds an optional unit-square polygon; GCS names the geographic or projected system; DCS and PDU refine display; GPTS lists latitude-longitude control points in degrees with optional LPTS normalized partners.

Coordinate system dictionaries type themselves PROJCS for projected planes or GEOCS for geographic datums and supply CRS prose through WKT and/or an integer EPSG code.

PDF 2.0 PtData with subtype Cloud names LAT, LON, and ALT channels in a Names array with parallel XPTS samples for supplemental spot heights.

## Annotation overrides and safety

Line, polyline, and polygon measurement annotations set IT to LineDimension, PolyLineDimension, or PolygonDimension and may attach a local Measure dictionary that overrides page VP defaults inside the annotation rectangle.

GPTS pairs list latitude before longitude even when external CRS conventions differ. Readouts should round with the active NumberFormat rules. WKT strings are untrusted prose: cap length, strip controls, and parse only through hardened CRS libraries.

## Viewer checklist

- Use the last matching VP entry for overlapping regions.
- Branch RL versus GEO and respect annotation-local measure on dimension markup.
- Convert user units with NumberFormat C and display style F.
- Interpolate GEO points with latitude-first GPTS ordering.
- Sanitize WKT before geospatial ingestion.