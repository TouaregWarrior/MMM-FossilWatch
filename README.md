# MMM-FossilWatch

Discover the prehistoric life recorded near your location with [MagicMirror²](https://magicmirror.builders/), by TouaregWarrior.

MMM-FossilWatch - Enter your latitude and longitude to explore recorded fossils from the surrounding area, from ancient marine organisms to later prehistoric animals.

## Example

![MMM-FossilWatch running on MagicMirror](example.png)

## Features

- Real documented fossil occurrences from the Paleobiology Database.
- 49,451 qualifying UK occurrences bundled for immediate offline search.
- Coordinate-based searches worldwide when online coverage is available.
- Rotating records with a right-aligned counter and configurable search radius.
- Plain-English group names, recorded scientific names and geological ages.
- 56 bundled fossil group illustrations and short educational facts.
- Optional formation, environment, distance, compass direction and known-taxa count.
- Variety sorting to alternate fossil groups rather than repeat similar records.
- Optional illustrated-only filtering and preference for illustrated records.
- Persistent cache, conservative refresh schedule and automatic fallback to saved data.
- Compact exhibit layout with larger artwork alongside specimen details, a combined location/radius line, and a subtle recorded-fossil-types footer.
- Adjustable width, optional artwork and no API key.

## Requirements

MagicMirror² and Node.js 20 or newer. Internet access is required for live refresh and searches outside the bundled coverage. No additional npm dependencies, external image requests or API key.

## Installation

Extract the ZIP into `~/MagicMirror/modules`, so the entry file is `~/MagicMirror/modules/MMM-FossilWatch/MMM-FossilWatch.js`.

Or clone the GitHub repository:

```bash
cd ~/MagicMirror/modules
git clone https://github.com/TouaregWarrior/MMM-FossilWatch.git
```

Add the configuration below and restart MagicMirror.

## Updating

Replace the module directory using a newer release archive, or, when installed from Git:

```bash
cd ~/MagicMirror/modules/MMM-FossilWatch
git pull
```

Restart MagicMirror. The cache is stored outside the module directory and survives updates.

## Configuration

```js
{
    module: "MMM-FossilWatch",
    position: "top_right",
    config: {
        width: "450px",
        header: "Fossil Watch",
        latitude: 53.1000,
        longitude: -1.1000,
        locationName: "Doncaster",
        searchRadiusKm: 25,
        maxRecords: 5,
        sortBy: "variety",
        illustratedOnly: false,
        preferIllustrated: true,
        rotationInterval: 10000,
        autoUpdate: true,
        updateInterval: 2592000000,
        showIllustrations: true,
        showFacts: true,
        showUpdateTime: true,
        showPageCounter: true
    }
},
```

Use decimal degrees (negative longitude west of Greenwich). Right-click a location in a map service to retrieve coordinates. You can use six decimal places; the module does not round the configured coordinates. The default example is central Doncaster, not a private home. Do not publish private home coordinates in public configuration files. Queries to public services include a bounding box centred on the configured location.

## Configuration Options

| Option | Default | Description |
|---|---|---|
| width | 400px | Module width |
| header | Fossil Watch | Custom heading |
| fontSize | 14px | Body font size |
| lineHeight | 1.25 | Unitless line-height multiplier |
| minContentHeight | 190px | Minimum content height; use 0px to disable |
| latitude | 53.5228 | Latitude |
| longitude | -1.1285 | Longitude |
| locationName | Doncaster | Display label |
| searchRadiusKm | 25 | Search radius in km, clamped to 1–100 |
| maxRecords | 5 | Maximum distinct taxa displayed, 1–25 |
| sortBy | variety | variety, nearest, oldest, youngest or name |
| illustratedOnly | false | Only select records with a supported local illustration; can produce fewer than maxRecords |
| preferIllustrated | true | Prioritise illustrated records before applying the display limit, filling any remaining slots with other records |
| rotationInterval | 10000 | Record rotation in milliseconds, minimum 1000 |
| autoUpdate | true | Low-frequency live refresh; false uses bundled and saved records only |
| updateInterval | 2592000000 | Refresh interval in ms, default 30 days, minimum 7 days |
| showUpdateTime | true | Show snapshot or successful refresh time in header |
| showPageCounter | true | Right-aligned record counter |
| showLocation | true | Show configured location name in the compact context line |
| showIllustrations | true | Representative fossil group artwork |
| showFacts | true | General educational fact where known |
| showDistance | true | Approximate distance |
| showDirection | true | Include compass direction when distance is displayed |
| showKnownTaxa | true | Show distinct recorded fossil types (taxa) in the footer, not specimen count |
| showFormation | true | Recorded geological formation |
| showEnvironment | true | Recorded depositional context, when sufficiently specific |
| showRadius | true | Show search radius alongside the location |
| displayMode | detailed | compact hides illustrations |
| useColour | true | Use colour artwork; false displays grayscale |

Each record represents a named taxon, not an individual specimen. `preferIllustrated: true` sorts illustrated records first, retaining the chosen sort order within each artwork tier, and fills any remaining slots with unillustrated records. `illustratedOnly: true` excludes unillustrated records entirely, even when fewer than the requested maximum are available. Set both flags to false to restore unfiltered ordering. These selection options are independent of `showIllustrations` (whether artwork is drawn). The footer continues to count **all** recorded fossil types within the search radius, not only selected or illustrated records. `variety` selects the nearest qualifying member of each distinct recognised group before repeating groups, while retaining the full known-taxa count. `nearest` orders strictly by approximate distance. `oldest` and `youngest` use recorded age limits; `name` sorts scientific names alphabetically. Unknown ages are placed after known ones in age-based sorting.

## Illustration and fact coverage

| Coverage of the 49,451 bundled occurrence records | Before | v0.2.0 |
|---|---:|---:|
| Recognised English group name | 95.1% | 96.4% |
| Representative artwork | 82.8% | 90.3% |
| Educational fact | 81.7% | 91.2% |

These figures count occurrence records, not unique taxa, and describe bundled UK coverage only. Worldwide live records can have different classification completeness. Specific orders take priority over broad classifications where supported; broad land-plant classes alone do not justify a horsetail or ginkgo picture. Unrecognised or ambiguous records retain the recorded scientific name or general group without invented imagery.

Version 0.2.1 also adds four representative illustrations and conservative, literature-supported name matching when classification is incomplete. Exact verified names, such as Thalattosuchia, Punctaconchus midfordensis, Tubulites permianus and Chondrites (including verified species), are recognised in addition to order/class rules. Tubulites is illustrated from its documented tube morphology only; its original organism is uncertain. The trace fossil illustration depicts a branching trace, not the animal that produced it. Artwork coverage now reaches 90.34%, fact coverage 91.28%, and English group names 96.44% of the same bundled occurrences. Only exact verified names are used for this fallback; unknown names remain unguessed.

## Data Sources and Attribution

The [Paleobiology Database (PBDB)](https://paleobiodb.org/) publishes literature-derived fossil occurrence records. This module uses its [occurrence API](https://paleobiodb.org/data1.2/occs/list_doc.html). On 21 December 2026 the UK API download returned 63,672 occurrences and identified the response licence as [CC0](https://creativecommons.org/publicdomain/zero/1.0/). The compressed local snapshot (`data/uk-fossils.json.gz`) retains 49,451 records after excluding unsuitable coordinates, missing names/identifiers and explicitly unknown localities. Political-unit centroids, whole-degree and one-decimal-degree locations are excluded using [PBDB coordinate basis and precision codes](https://paleobiodb.org/data1.2/general/basis_precision_doc.html). Source and retrieval metadata are embedded in the snapshot. The module credits PBDB and its contributors here rather than on the display, in accordance with the CC0 licence returned by the API. No specimen photos are downloaded or bundled. The 56 locally bundled fossil thumbnails are AI-generated representative group illustrations, not photographs of the exact species or local specimens. A picture and fact appear only when the recorded classification supports them; unfamiliar or missing classifications do not receive a guessed identification or artwork. The heading shows a plain-English group where available, with the scientific name underneath in brackets; this is not a literal species-name translation. Facts describe the wider group, not the individual specimen.

The module shows distinct recorded taxa, choosing the nearest qualifying occurrence for each name; this is neither a count of individual fossils nor evidence of fossils directly under the configured address. Distances are approximate and rounded to whole kilometres; collection coordinates can be estimates. The older/younger age limits and finer geological interval are supplied by PBDB, not dates of discovery. If the complete age range fits within a single rounded module geological period, its familiar period name is shown instead of the finer interval. Numeric ages are shown in Ma (million years ago). Groups are mapped from recorded classification when possible. General background sources include the [Natural History Museum fossil mollusc collection](https://www.nhm.ac.uk/our-science/services/collections/palaeontology/fossil-molluscs.html), [NHM fossil guide](https://www.nhm.ac.uk/discover/fantastic-fossils.html), [BGS fossil guides](https://www.bgs.ac.uk/discovering-geology/fossils-and-geological-time/), [Queensland Museum tusk shells](https://www.museum.qld.gov.au/learn-and-discover/animals-of-queensland/molluscs/tusk-shells), [NPS fossil bryozoans](https://www.nps.gov/articles/000/fossil-bryozoans.htm) and [NHM prehistoric plants](https://www.nhm.ac.uk/discover/how-to-grow-a-dinosaur-garden.html), [NHM Jurassic marine reptiles](https://www.nhm.ac.uk/discover/meet-the-monsters-of-the-jurassic-seas.html), [NHM pterosaurs](https://www.nhm.ac.uk/discover/the-truth-about-pterosaurs.html), [NHM fossil fishes](https://www.nhm.ac.uk/our-science/services/collections/palaeontology/fossil-fish.html) and [NPS foraminifera guide](https://home.nps.gov/goga/learn/education/limestone-faq.htm).  Formation and depositional environment are shown only when supplied and useful; the latter is not necessarily the animal's precise habitat. Records may represent historical literature, not accessible collecting sites. Do not use this module to locate or excavate specimens; permissions and conservation restrictions may apply. No assumption is made based on mapped local bedrock.

Further background references for the expanded groups:
- [BGS: corals](https://www.bgs.ac.uk/discovering-geology/fossils-and-geological-time/corals/), [graptolites](https://www.bgs.ac.uk/discovering-geology/fossils-and-geological-time/graptolites/) and [fossil fish](https://www.bgs.ac.uk/discovering-geology/fossils-and-geological-time/fish/).
- [Sam Noble Oklahoma Museum of Natural History: cephalopods](https://samnoblemuseum.ou.edu/common-fossils-of-oklahoma/invertebrate-fossils/cephalopods/).
- [Digital Atlas of Ancient Life: jawless vertebrates](https://www.digitalatlasofancientlife.org/learn/chordata/jawless-vertebrates/) and [Palaeontology Online: acanthodians](https://www.palaeontologyonline.com/?p=3678).
- [US National Park Service: major dinosaur groups](https://www.nps.gov/subjects/fossils/major-groups-of-dinosaurs.htm), [plant fossils](https://www.nps.gov/subjects/fossils/plant-fossils.htm) and [seed plants](https://www.nps.gov/dena/learn/nature/seed-plants.htm).
- [Cambridge University Press: squamate evolution](https://doi.org/10.1017/9781108938891.004).
- [Oxford University Museum of Natural History: crustaceans](https://learningzone.oumnh.ox.ac.uk/crustaceans), [other fossil arthropods](https://learningzone.oumnh.ox.ac.uk/other-fossil-arthropods) and [barnacle relationships](https://learningzone.oumnh.ox.ac.uk/mollusc-correct-answer).
- [Royal Ontario Museum: hyoliths](https://www.rom.on.ca/news-releases/palaeontologists-classify-mysterious-ancient-cone-shaped-sea-creatures).
- [Rhynie chert terrestrial invertebrates](https://pmc.ncbi.nlm.nih.gov/articles/PMC5745329/) and [Natural History Museum: horseshoe crabs](https://www.nhm.ac.uk/discover/news/2021/august/310-million-year-old-fossil-horseshoe-crab-brain.html).
- [Trinity College Dublin Geological Museum: echinoderms](https://trinitygeologicalmuseum.com/fossils/echinoderms/).
- [Plant diversity teaching notes: cycads and Bennettitales](https://m.savalli.us/BIO113/Labs/08.Plants.html).

Additional references for the v0.2.1 name mappings:
- [Thalattosuchian crocodylomorphs from the Sinemurian of the UK](https://doi.org/10.1093/zoolinnean/zlae079).
- [Vinn and Taylor: Microconchid tubeworms from the Jurassic of England and France](https://www.app.pan.pl/article/item/app52-391.html).
- [BGS: Durham and West Hartlepool geological memoir](https://webapps.bgs.ac.uk/memoirs/docs/B01504.html), discussing Tubulites morphology and uncertainty about its affinity.
- [Trace fossils of the Isle of Rügen](https://www.cambridge.org/core/journals/netherlands-journal-of-geosciences/article/trace-fossils-from-the-maastrichtian-chalk-of-the-isle-of-rugen-northeast-germany/51E2BCEC8650028510752ABBBBCF1D58) and [trace fossil assemblages of the Western Carpathians](https://doi.org/10.1007/s41513-024-00261-x), for Chondrites and the named trace species.

The facts are original group-level summaries; no third-party specimen photographs are redistributed.

The snapshot is immediately searchable offline. A background geographic bounding-box request (maximum 3,000 records) followed by exact radial filtering is made when data reaches the configured age or no qualifying bundled data is present. One refresh per day across module instances (normally one request; searches crossing the antimeridian use two bounded requests), with a persistent seven-day cooldown on HTTP 403 and minimum one-day on other errors, honoring Retry-After. Cached results survive restarts using `~/.cache/MMM-FossilWatch/fossils-v1.json` or the equivalent XDG cache directory. Complete newer results replace records in the requested search; capped results supplement the bundled snapshot and are flagged. Only the search centre/radius determines the cache entry; changing sort or record limit needs no additional request. Set `autoUpdate: false` for offline-only fossil searches. Location coordinates are sent to PBDB when a live refresh is needed. Bundled coverage is UK-only and not exhaustive. Live searches support coordinates worldwide, where PBDB coverage and availability permit. Outside the UK the first search requires the public service to return records; after a successful search the local cache can be used offline. The header reports the snapshot or successful refresh time, not the time the slide last rotated.

To regenerate the bundled snapshot for a future release, download the full UK response and run the included Node script:

```bash
curl -L 'https://paleobiodb.org/data1.2/occs/list.json?cc=UK&show=coords,loc,strat,env,class&limit=all&datainfo&rowcount' -o /tmp/uyf-pbdb-uk.json
node scripts/build-fossil-snapshot.js /tmp/uyf-pbdb-uk.json
```

## Notifications

No public notifications. Internal messages: `FW_FETCH` and `FW_RESULT`.

## Development

Run `npm test` for parser, distance, filtering, offline snapshot, cache, artwork and display tests. Live availability and rendering on a real mirror require integration testing.

## Support

If you find this module useful, please consider buying me a coffee to support its continued development.

All my MagicMirror modules are developed and maintained in my spare time.

[![Buy Me a Coffee](https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png)](https://buymeacoffee.com/touaregwarrior)

## License

[MIT](LICENSE). Paleobiology Database records retain their CC0 licence; sources and artwork notes are above.

## Changelog

[CHANGELOG.md](CHANGELOG.md)
