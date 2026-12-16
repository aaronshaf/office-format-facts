---
id: "dml/ink-extensions-and-actions"
title: "Ink context nodes, ink actions, and 2016 brush effects (MS-ODRAWXML §2.11, §2.21, §2.30)"
format: "ooxml"
elements: ["msink:context","msink:property","sourceLink","destinationLink","iact:actions","actionGroup","action","actionData","actionDataGroup","property"]
facts: ["dml.inkExt.namespaces","dml.inkExt.contentPartPackaging","dml.inkExt.ctxNodeHierarchy","dml.inkExt.knownCtxNodeTypes","dml.inkExt.ctxNodeTypeGatedAttrs","dml.inkExt.ctxLinksAndRefs","dml.inkExt.ctxSemanticTypes","dml.inkExt.pointUnitsAndBinaryProperty","dml.inkExt.inkActionsRoot","dml.inkExt.inkActionAndGroup","dml.inkExt.inkActionTypesAndDataNames","dml.inkExt.inkActionDataPayloads","dml.inkExt.inkActionPropertiesAndReplay","dml.inkExt.extendedBrushProperties","dml.inkExt.inkEffectsPresets","dml.inkExt.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Ink context nodes, ink actions, and 2016 brush effects

**What a viewer does with it:** decode `msink:context` inside InkML `traceGroup` trees to inspect handwriting/math/drawing structure and cross-shape links, execute `iact:actions` timelines for incremental stroke add/erase/transform replay (or show the `mc:Fallback` `p:pic`), and shade `inkEffects` textures using High Metric `anchorX`/`anchorY` and `scaleFactor`.

## Namespaces and packaging

Three MS-ODRAWXML schemas govern ink structure, replay actions, and textured brushes (`dml.inkExt.namespaces`):

| Area | Path under `schemas.microsoft.com` | Schema prefix |
|---|---|---|
| Ink analysis context (`§2.11`) | `ink/2010/main` | `msink` |
| PowerPoint ink actions (`§2.21`) | `office/powerpoint/2014/inkAction` | `iact` |
| Ink brush effects (`§2.30`) | `office/drawing/2016/ink` | none in table (simple types only) |

`dml.inkExt.contentPartPackaging`: slides reference ink content parts via `p:contentPart/@r:id` inside `mc:AlternateContent/mc:Choice` (with `p:pic` in `mc:Fallback`; PowerPoint also hosts `iact:actions` there). Inside an InkML part, `msink:context` sits strictly under `inkml:traceGroup` -> `inkml:annotationXML` -> `emma:interpretation` -> `msink:context`.

## Ink context nodes (`msink:context`)

`dml.inkExt.ctxNodeHierarchy`: `CT_CtxNode` requires `@type` (`ST_CtxNodeType`), takes optional `@id` (`ST_Guid`) and `@rotatedBoundingBox` (`ST_Points`, valid on every type), and sequences `property`, `sourceLink`, and `destinationLink` children. Nested `traceGroup` elements build logical trees such as `writingRegion` -> `paragraph` -> `line` -> `inkWord`/`inkBullet`/`textWord` or `mathRegion` -> `mathEquation` -> `mathStruct` -> math leaves.

`dml.inkExt.knownCtxNodeTypes`: `ST_KnownCtxNodeType` defines **23** built-in node types (`root`, `unclassifiedInk`, `writingRegion`, `analysisHint`, `object`, `inkDrawing`, `image`, `paragraph`, `line`, `inkBullet`, `inkWord`, `textWord`, `customRecognizer`, `mathRegion`, `mathEquation`, `mathStruct`, `mathSymbol`, `mathIdentifier`, `mathOperator`, `mathNumber`, `nonInkDrawing`, `groupNode`, `mixedDrawing`), unioned with `ST_Guid` for custom types.

`dml.inkExt.ctxNodeTypeGatedAttrs`: specialized `CT_CtxNode` attributes are strictly gated by `@type`:

| Required `@type` | Permitted attributes (defaults) |
|---|---|
| `paragraph` | `@alignmentLevel` (`0`), `@contentType` (`0`) |
| `line` | `@ascender`, `@descender`, `@baseline`, `@midline` (`ST_Points`, default `"0,0"`) |
| `customRecognizer` | `@customRecognizerId` (`ST_Guid`) |
| `mathEquation` / `mathStruct` / `mathSymbol` | `@mathML` / `@mathStruct` / `@mathSymbol` respectively (`""`) |
| `inkDrawing`, `nonInkDrawing`, `mixedDrawing` | `@beginModifierType` (`""`), `@endModifierType` (`""`), `@rotationAngle` (`0` deg), `@hotPoints`, `@centroid`, `@shapeName` (`""`) |
| `nonInkDrawing` | `@shapeGeometry` (`ST_Points`) |
| `writingRegion` or any drawing type | `@semanticType` (`ST_SemanticType`, default `"none"`) |

`dml.inkExt.ctxLinksAndRefs` & `dml.inkExt.ctxSemanticTypes`: `sourceLink` and `destinationLink` (`CT_CtxLink`) pair `@direction` (`to`, `from`, or undirected `with`) with `@ref` (`ST_Ref`: `ST_Guid` for another context node, or `unsignedInt` for a DrawingML shape ID). `ST_KnownSemanticType` supplies **11** tokens (`none`, `underline`, `strikethrough`, `highlight`, `scratchOut`, `verticalRange`, `callout`, `enclosure`, `comment`, `container`, `connector`) unioned with `unsignedInt`.

`dml.inkExt.pointUnitsAndBinaryProperty`: `ST_Point` encodes `-?[0-9]+,-?[0-9]+` in **1/1000 cm** (Himetric); `ST_Points` is a whitespace-separated list of `ST_Point`. `ST_Guid` uses braced uppercase RFC 4122 hex (`{8-4-4-4-12}`), and `msink:property` (`CT_Property`) stores opaque `hexBinary` tagged by `@type` (`ST_Guid`).

## PowerPoint ink actions (`iact:actions`)

`dml.inkExt.inkActionsRoot`: `iact:actions` (`CT_Actions`, PowerPoint Feb 2015 update and later) carries optional `inkml:definitions`, an unbounded choice of `actionGroup` and `action`, required `@lengthUnit` and `@timeUnit`, and optional `@xml:id`.

`dml.inkExt.inkActionAndGroup` & `dml.inkExt.inkActionTypesAndDataNames`: both `action` and `actionGroup` require `@type` (`ST_ActionType`) and decimal `@startTime` (in `@timeUnit`). Reserved action types require specific named `actionData`/`actionDataGroup` children:
- **`add`**: one child named `"stroke"` or `"path"`
- **`remove`**: one child named `"stroke"`
- **`transform`**: two children named `"target"` and `"path"`

User-defined string tokens remain open via `ST_ActionTypeUser` and `ST_DataNameUser`.

`dml.inkExt.inkActionDataPayloads`: `CT_ActionData` contains optional `transform` (`inkml:CT_Matrix`) plus zero or more `inkml:trace` / `inkml:traceView` elements, with optional `@xml:id`, `@name` (default `"stroke"`), and `@ref` (`anyURI`). `CT_ActionDataGroup` bundles one or more `actionData` elements under a shared `@name`.

`dml.inkExt.inkActionPropertiesAndReplay`: `CT_ActionProperty` (`property`) takes required `@name` and optional `@value` (default `"ink"`). Reserved `@name="dataType"` accepts `"ink"`, `"pointEraser"`, or `"strokeEraser"`; reserved `@name="style"` accepts `"instant"`, which renders the action immediately without playing per-sample timing inside `CT_ActionData`.

## 2016 extended brush properties

`dml.inkExt.extendedBrushProperties` & `dml.inkExt.inkEffectsPresets`: MS-ODRAWXML §2.30 extends `inkml:brushProperty/@name` with four properties (`ST_ExtendedBrushPropertyName`):
- `inkEffects` (default `"none"`): one of 10 `ST_InkEffectsType` presets — `none`, `pencil`, `rainbow`, `galaxy`, `gold`, `silver`, `lava`, `ocean`, `rosegold`, `bronze`
- `anchorX`, `anchorY` (default `0`): texture offsets from top-left in High Metric Units
- `scaleFactor` (default `0.5`): texture zoom multiplier (`1.0` = 100%)

## Viewer checklist

- Paint `p:pic` in `mc:Fallback` when InkML/`iact` is unsupported; otherwise follow `traceGroup -> annotationXML -> interpretation -> msink:context`.
- Respect `@type` gating on `CT_CtxNode` attributes and scale `ST_Point` values from 1/1000 cm.
- Distinguish context-node GUIDs from integer shape IDs in `CT_CtxLink/@ref` and honor `to` / `from` / `with`.
- Drive `iact:actions` replay from `@lengthUnit` / `@timeUnit` and `@startTime`, honoring `pointEraser` vs `strokeEraser` and `style="instant"`.
- Shade `inkEffects` textures using High Metric `anchorX`/`anchorY` and `scaleFactor` (default `0.5`).
