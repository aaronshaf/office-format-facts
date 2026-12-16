---
id: "shared/bibliography"
title: "Bibliography (Sources, Source, and citation fields): packaging, contributor model, Office rules"
format: "ooxml"
elements: ["b:Sources","b:Source","b:Author","b:NameList","b:Person","b:Corporate","b:Tag","b:Guid","b:LCID","b:RefOrder","b:SourceType","b:Title","b:Year","b:Month","b:Day","b:YearAccessed","b:MonthAccessed","b:DayAccessed","b:Publisher","b:URL"]
facts: ["shared.bib.packagingPart","shared.bib.rootAndSourcesAttributes","shared.bib.styleSelectionFallback","shared.bib.styleNameValues","shared.bib.sourceEntry","shared.bib.coreIdentityFields","shared.bib.tagValueSpace","shared.bib.guidDedupe","shared.bib.sourceTypeEnum","shared.bib.authorContainer","shared.bib.authorRoleForms","shared.bib.nameListPerson","shared.bib.titleVenueAndIdentifierFields","shared.bib.dateFields","shared.bib.caseAndPatentFields","shared.bib.citationField","shared.bib.bibliographyField","shared.bib.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Bibliography (`b:Sources`)

**What a viewer does with it:** find the Bibliography part from the document part, read the style choice from the `b:Sources` root, index each `b:Source` by its `b:Tag`, render contributors and fields in the chosen style, then resolve `CITATION` and `BIBLIOGRAPHY` field codes against those tags.

## Packaging

The Bibliography part is an XML part (`application/xml`) with a bibliography root namespace. It is linked from the document part by a `customXml`-suffixed relationship, internal to the package. A package holds zero or one such part. Implicit links come from the main document, a workbook, a handout master, a notes master, a notes slide, a slide, a slide layout, and a slide master. A presentation part is not on that list, unlike the Additional Characteristics part. The only implicit target a bibliography part may have is a Custom XML Data Storage Properties part. The folder and item file name are a producer convention.

## Root and style selection

- `b:Sources` is the root. It holds zero or more `b:Source` entries.
- Three optional `ST_String` attributes sit on the root: `SelectedStyle` (a file that drives formatting), `StyleName` (a documentation-style name), and `URI` (which version of a named style).
- If `SelectedStyle` names a file that is unusable, fall back to `StyleName` and `URI`.
- Ten well-defined style names exist: APA, Chicago, GB7714, GOST - Name Soft, GOST - Title Sort, ISO 690 First Element and Date, ISO 690 Numerical Reference, MLA, SIST02, and Turabian. Any other name is implementation-defined, so keep it as an opaque string.

## Source entry and core identity

`b:Source` is a bag of child elements. The schema allows any child, any number of times, in any order. Word keeps only the first instance of each child.

- `b:Tag` is the lookup key. Field codes match against it.
- `b:Guid` is an `ST_String`, not a validated GUID, even though examples show braced GUIDs.
- `b:LCID` carries an `ST_Lang` (BCP 47 tag, such as `ja-JP`) despite its name.
- `b:RefOrder` is a sort key; `b:SourceType` takes one of 17 enumerated values (see below).

### Tag value space

`b:Tag` is an unconstrained `ST_String` in the schema. The 255-character limit is a prose claim, and the older bibliography string type named ST_String255 was removed from the schema. Word limits tags to 1–32 characters, so keep tags within that range.

### Copy-time dedupe (Word)

When a source is copied between documents, Word looks for an entry with the same `Tag`. If the GUIDs match, or the destination already has the copied GUID, no new entry is made. Keep `Tag` and `Guid` consistent when merging sources.

## Source types

`b:SourceType` values (17): `Art`, `ArticleInAPeriodical`, `Book`, `BookSection`, `Case`, `ConferenceProceedings`, `DocumentFromInternetSite`, `ElectronicSource`, `Film`, `InternetSite`, `Interview`, `JournalArticle`, `Misc`, `Patent`, `Performance`, `Report`, `SoundRecording`. `Misc` is the recommended vehicle for extension. Render an unfamiliar type with generic fields rather than dropping the entry.

## Contributors

`b:Author` is the contributors container inside a source. Its role children may appear in any order and count in the schema, but Word keeps one instance of each role and requires schema order.

Role elements:

- **NameList only** (a required `b:NameList`): `Artist`, `BookAuthor`, `Compiler`, `Composer`, `Conductor`, `Counsel`, `Director`, `Editor`, `Interviewee`, `Interviewer`, `Inventor`, `ProducerName`, `Translator`, `Writer`.
- **NameList or Corporate** (optional choice): `Author`, `Performer`.

`b:Corporate` (a single string) is legal only under `Author` and `Performer`. Use `b:NameList` for people.

`b:NameList` holds one or more `b:Person`. A person has `b:Last`, `b:First`, and `b:Middle`, in that schema sequence. The schema allows repeats, but Word reads only the first of each.

## Titles, venues, and identifiers

All of these are `ST_String`: `Title`, `ShortTitle`, `BookTitle`, `JournalName`, `PeriodicalTitle`, `PublicationTitle`, `ConferenceName`, `InternetSiteTitle`, `AlbumTitle`, `BroadcastTitle`, `Publisher`, `Edition`, `Issue`, `Volume`, `NumberVolumes`, `Pages`, `ChapterNumber`, `Version`, `Medium`, `City`, `CountryRegion`, `StateProvince`, `Institution`, `Department`, `ProductionCompany`, `Distributor`, `Broadcaster`, `Station`, `Theater`, `StandardNumber`, `URL`, and `Comments`.

- `Pages` is a free range string; it is not split into start and end.
- The namespace defines no series element.

## Dates

`Year`, `Month`, `Day` (created or published) and `YearAccessed`, `MonthAccessed`, `DayAccessed` (accessed) are all `ST_String`. The schema does not validate calendar values, and the examples mix full month names with abbreviations. Word reads `YearAccessed` as a year even though its prose calls it a month. Follow Word.

## Legal, patent, recording, and thesis fields

`Court`, `CaseNumber`, `AbbreviatedCaseNumber`, `Reporter` (case law); `PatentNumber`, `Type` (patent); `RecordingNumber`; `ThesisType`. All are `ST_String`. The spec defines no thesis source type, so `ThesisType` has no fixed owner. Read the case and patent fields for the matching source type, and show them only when present.

## Citation field (`CITATION`)

- The field argument is a `Tag`. The field renders that source using the style from `SelectedStyle`.
- `\l` sets the language. A source's own `LCID` overrides it in Word.
- `\f` prefix, `\s` suffix, `\p` page, `\v` volume.
- `\n` hides the author, `\t` hides the title, `\y` hides the year.
- `\m` adds a second `Tag` to the same citation result.

The spec's field-value text for `CITATION` repeats the wording for `COMMENTS`. Word renders the formatted citation; do not use that line as the result text.

## Bibliography field (`BIBLIOGRAPHY`)

- Renders every source in the document using the style from `SelectedStyle`.
- `\l` gives the language for sources without their own `LCID`.
- `\f` keeps only sources in the named language. Without an argument it falls back to the `\l` value. If `\f` and `\l` name different locales, Word uses the `\f` locale.
- `\m` keeps only sources whose tag matches. Word accepts repeated `\m`.
- Integer LCIDs are accepted in addition to BCP 47 tags for `\l` and `\f`.

## Viewer checklist

1. Find the Bibliography part through its relationship from the document part; use at most one.
2. Read the `Sources` attributes. Prefer a known style; fall back on `StyleName` and `URI`; keep unknown names as strings.
3. Index sources by `Tag`. Take the first instance of each child element.
4. Format contributors from the `Author` container in schema order, using `NameList` or `Corporate` per role.
5. Resolve `CITATION` and `BIBLIOGRAPHY` switches against `Tag` and `LCID`. Accept integer LCIDs as well as tags.
6. Treat `YearAccessed` as a year. Keep all date parts as strings.
