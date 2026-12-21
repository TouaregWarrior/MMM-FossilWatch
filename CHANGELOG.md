# Changelog

All notable changes to this project will be documented here.

## [1.0.0] - 2026-12-21

### Changed

- First stable public-release package based on the working v0.2.1 module.
- GitHub-ready README with an actual mirror screenshot and complete attribution.
- Preserve existing layout, configuration, 56 illustrations, bundled data and cache.

## [0.2.1] - 2026-12-21

### Added

- Exact verified scientific-name fallback for selected incomplete classifications, including marine crocodile relatives, microconchids, Tubulites and Chondrites.
- Four local representative illustrations, increasing the collection to 56; preserve uncertainty for tubular and trace fossils.
- Optional illustratedOnly filter and preferIllustrated preference, with preference enabled by default.

### Changed

- Apply artwork preference before record limit, retaining sort order or variety within each tier.
- Preserve the overall recorded fossil count regardless of artwork filters, with a clear empty-state message.
- Retain the existing compact display, offline dataset and persistent live refresh cache.

## [0.2.0] - 2026-12-21

### Added

- 24 additional local representative fossil illustrations, increasing the collection to 52.
- New English group names and educational facts for common missing classifications including graptolites, corals, cephalopods, crustaceans, marine and terrestrial vertebrates, arthropods and fossil plants.
- National snapshot coverage audit and source references in README.

### Changed

- Qualifying artwork coverage rises from 82.8% to 90.3% of the 49,451 bundled UK occurrence records; facts rise from 81.7% to 91.2%.
- Use more specific order-level classification for some broad plant groups; do not guess artwork for ambiguous records.
- Existing compact layout, configuration, offline database, cache and worldwide live search retained.

## [0.1.2] - 2026-12-21

### Changed

- Use the clearer “recorded fossil types” label instead of “known taxa within search radius”.
- Give the location name slightly more visual emphasis than the search radius.
- Retain all configuration options, data and exhibit layout.

## [0.1.1] - 2026-12-21

### Changed

- Combine the location name and search radius in a compact context line.
- Increase the artwork size and display distance, classification and formation beside the illustration.
- Display the total known taxa in a subtle separated footer.
- Retain all existing configuration options, fossil data, cache and display modes; reduce excess spacing.

## [0.1.0] - 2026-12-21

### Added

- Initial standalone release, independent of MMM-UnderYourFeet.
- Real recorded fossil occurrences from PBDB, with an offline UK snapshot of 49,451 qualifying occurrences.
- 28 locally bundled representative group illustrations, plain-English group names, scientific names and facts.
- Coordinate-based radial searches, five sort modes including variety, and configurable record rotation.
- Right-aligned record counter, compact layout and individual display options.
- Persistent refresh cache with conservative rate limiting and failure fallback.
- Worldwide live geographic query support, including antimeridian bounds.
- README with configuration, source attribution and snapshot regeneration instructions.
- Automated tests for offline coverage, data parsing, sorting, caching, assets and display.
