# ADR-001: Embed prepared map data in the page

**Status:** Accepted  **Date:** 2026-12-21  **Feature:** real-landscape-and-redesign

## Context
The surroundings were invented. Real data is needed for elevation, water, land colour, roads and buildings. The page runs from a
GitHub Pages site, inside a hosted viewer with a strict content policy, and from disk; it must not depend on map servers or keys.

## Decision
Scripts in `world/` turn open data into small files in `world/data/`, already in the model's own axes. `build.py` embeds them as
compressed text blocks. The app script starts before the large blocks have arrived, so the school appears first.

## Alternatives considered
| Alternative | Pros | Cons | Why not |
|---|---|---|---|
| Load map tiles live | Small page, more detail | Keys, servers, content policy, privacy, breaks offline | Fragile |
| Separate data files beside the page | Smaller HTML, cacheable | Fails when the page is opened from disk or saved | Second choice |
| Keep an invented landscape | No work | Not what the owner asked | Rejected |

## Consequences
Positive: one self-contained file, works everywhere, reproducible data. Negative: the page grows from about 0.9 MB to several MB.
Risks: stale data (rerun the scripts), licences (attribution in the page and README).
