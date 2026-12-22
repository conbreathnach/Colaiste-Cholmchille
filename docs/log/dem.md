# dem: elevation and water grids

## Done
- `world/dem.py` makes near_dem, near_water, far_dem, far_water (sources and licences in its docstring). Inputs: six Copernicus GLO-30
  tiles in `<dir>/dem/`, `water_far.pkl` (Overture base/water) and `bld_near.pkl`. Delete `<dir>/water_cache.pkl` if the inputs change;
  set FORCE=1 to recompute the cached signed distances.
- Raw deflate: near_dem 27.6 kB, near_water 11.2 kB, far_dem 735 kB, far_water 480 kB. readGrid decodes all four within half a step.
- Datum +0.45 m. Against 20 spot levels on the site plan: mean -0.08 m, sd 0.34 m (worst -0.91 m at the road's west end).
- Far-grid summits: Mweelrea 809 (814), Benbaun 721 (729), Diamond Hill 432 (442), Errisbeg 289 (300), Slieve Elva 343 (344),
  Inis Meáin 79 (80), Inis Oírr 60 (64). Twelve Bens and Maumturk summits are within 7 m of the 30 m source.

## Limits
- Derryclare, Corcogemore, Letterbreckaun, Cashel Hill, Abbey Hill: the check coordinates were approximate (from memory), so these are not verified
  one by one. The Cliffs of Moher high point reads 183-189 against 214.
- far_water is clamped to +-200 m (not 254) to meet the size limit.
- River areas are water in the water grids, but their heights are left as surveyed (not flattened).
- 6 of 1049 far lake outlines still vary by more than 0.5 m (multi-part or overlapping outlines).
