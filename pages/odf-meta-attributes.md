---
id: "odf/meta-attributes"
title: "ODF meta attributes (ODF 1.4 Part 3 §19.321–§19.339)"
format: "ODF 1.4 Schema"
elements: ["meta:document-statistic","meta:template","meta:auto-reload","meta:user-defined"]
facts: ["odf.metaAttributes.hostMap","odf.metaAttributes.statisticsTabulatedCounts","odf.metaAttributes.statisticsImplementationDependent","odf.metaAttributes.embeddedObjectCounts","odf.metaAttributes.templateDate","odf.metaAttributes.autoReloadDelay","odf.metaAttributes.userDefinedName","odf.metaAttributes.userDefinedValueType","odf.metaAttributes.viewerGuidance"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording"
---

# ODF meta attributes (meta:cell-count–meta:word-count)

**What a viewer does with it:** route each `meta:` attribute in this slice by its host element. Document statistics on `meta:document-statistic` are producer-reported tallies, some of which are implementation-dependent. `meta:date` records a template's revision time, `meta:delay` sets an auto-reload interval, and `meta:name` plus `meta:value-type` describe user-defined metadata entries.

## Concepts

Part 3 §19.321–§19.339 covers the `meta:` attributes that describe a document rather than its content. Fifteen of them are counters that a producer writes when it summarises a document. The rest attach to template, auto-reload, and user-defined metadata elements. Counter values are what the producer measured at save time, so they are not guaranteed to match a fresh count of the body.

## Document statistics

All counters below sit on `meta:document-statistic` and take non-negative integers.

**Tabulated counts.** These reflect objects the producer tallied:

- `meta:cell-count` — table cells.
- `meta:draw-count` — drawing shapes.
- `meta:frame-count` — text boxes.
- `meta:image-count` — images.
- `meta:paragraph-count` — paragraphs.
- `meta:table-count` — table elements.

**Implementation-dependent counts.** The producer's tokenizer, layout engine, or line model decides these values:

- `meta:character-count` and `meta:non-whitespace-character-count` — characters, with and without white space.
- `meta:page-count` — pages after the producer's layout.
- `meta:row-count` — lines in the instance.
- `meta:sentence-count`, `meta:syllable-count`, and `meta:word-count` — sentences, syllables, and words.

**Embedded object counts.** `meta:object-count` counts embedded objects stored in the OpenDocument format. `meta:ole-object-count` counts embedded objects stored in another format. The two split embedded objects by storage format rather than by object type.

## Template origin and auto-reload

- `meta:date` on `meta:template` — a `dateTime` recording when the template was last modified before the current document was created from it. It is not the current document's own timestamp.
- `meta:delay` on `meta:auto-reload` — a `duration` giving the reload delay.

## User-defined metadata

On `meta:user-defined`:

- `meta:name` — a string that must be unique among all user-defined entries in the document.
- `meta:value-type` — the type of the entry's content. Allowed values are `boolean` (§18.3.3), `date`, `float`, `time`, and `string`. Omitting the attribute means `string`.

## Viewer checklist

- Route each `meta:` attribute by its host element before interpreting it.
- Show the six tabulated counts as producer-reported values, and add `meta:object-count` and `meta:ole-object-count` only when a total of embedded objects is wanted.
- Treat the seven implementation-dependent counters as approximate, and do not verify them against the body content.
- Read `meta:date` as the template's revision time, not the current document's.
- Schedule an auto-reload only from a `meta:delay` value that parses as a duration.
- Key user-defined properties by `meta:name`, flag duplicate names as nonconforming, and convert each value according to `meta:value-type`, falling back to string.
