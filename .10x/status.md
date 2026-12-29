# Status

**Feature:** real-landscape-and-redesign (Version 6)  **Phase:** implementation, first swarm running in waves
**Live:** Version 6.17 on GitHub Pages (built from `dev-v6`) and on the claude.ai page. History: 6.1 real landscape, walking range, drone, travel list; 6.2 field walls, hedges, old stair tower; 6.3 inner walls, doors and toilets as approved, granite front; 6.4 new people, real pattern sizes, wide lens; 6.5 granite in real stone sizes; 6.6 repairs the start on faster computers; 6.7 real trees and wild flowers, lockers and dining tables as drawn; 6.8 real cars, south side and special-needs wing as drawn, outer walls and second floor on their plan lines. each release goes to `main` only after every check has passed.

| Phase | State |
|---|---|
| Spec, strategy, design (ADR 001-003), plan | done |
| Implementation, first swarm (17 strands) | running in waves of about nine (all 17 at once used up the usage limit) |
| Merge | as each strand finishes |
| Independent checks (second swarm) | after the merge |
| Verification, export, publish, repository | after the checks |

The owner's newest wish (22 December, evening): focus on the school, compare it with the plans and other reference material, make it feel bigger, publish after every change.

| Strand (worktree in the scratchpad, wt/...) | State |
|---|---|
| rooms, ext1955, people, pattern sizes, lens and opening view, planting, fittings at real size | merged |
| south side of the school, special-needs wing ground floor, outer walls and second floor, vehicles | merged (6.8) |
| facades (wt/extnew): roof and eaves heights (6.9), entrance side (6.10), south, courtyard and east (6.12), second floor, flues, link (6.13), copings, second floor roof (6.14); neutral greys as on the elevations, cappings, holes beside stairs 2 (6.17); wall over the atrium roof, architects' three views compared (6.18) | merged, finished |
| levels (wt/levels): front, lane ends, car park, stone wall, entrance rail and gates on the printed levels (6.13); courtyard, tree grates, treatment plant, service road gates, south wall, play area (6.14); wildflower meadow with its path in place of an invented school garden (6.15); stream on its drawn line with the terraced bank, rail to the culvert (6.18) | merged; door thresholds and the east yard running |
| senwing (wt/shell): the 1955 floor at 28.96 m, its inner walls and doors merged (6.10); the wing's upper floor (6.11); its facade: see senfacade | merged |
| sizes (wt/scale): ceiling and door heights; the special-needs wing's first floor; night light; the 1955 ceilings at 3.6 m | merged (6.11, 1955 in 6.12) |
| intclass (wt/intclass): all general classrooms (6.10), corridors (6.12), stairs and lesson slides (6.13); stairs closed from below, the atrium's last flight clear, ceiling lines that run on, softer hair (6.15) | merged; second look at the classrooms running |
| soft shading where surfaces meet, first picture before the loading screen goes, wall backs only in the cutaway | merged (6.10) |
| intpublic (wt/intpublic): entrance hall, atrium, dining space, servery merged (6.10); sports hall merged (6.12); library, offices, fitness suite merged (6.13); 1955 ground floor (6.14); stores, first-aid office, shower rooms (6.16); its upper rooms | running |
| intspecial: labs, workshops, art, home economics, music furnished as drawn (6.13); what hangs and stands there (6.14); second look: pieces apart, extinguishers, traces of work (6.16) | merged, finished |
| props2: small objects with floating or missing parts rebuilt (6.13); plants with real leaves, faces nobody can see left out (6.15); kitchens, appliances, printers, fitness equipment with real shapes (6.17); every object compared from 14 sides (6.18) | merged, finished |
| senfacade (wt/senfacade): outside of the special-needs wing as on drawing 2402 (6.14); courtyard side and link | running |
| big meshes and the land drawn only as far as they are in view (src/88-ring.js, checked by tools/ringcheck.cjs): a fifth fewer triangles | merged (6.14) |
| finishes, care rooms | next, as fresh helpers with the briefs in the scratchpad's prompts/ |
| nearworld, farworld: roadside walls further out, boulders along the shore, colours into the far land (6.18) | merged |
| neighbours (wt/neighbours): planning files and models of the larger buildings round the school | running since 29 December |
| landmarks (forts, lighthouses, piers, cliffs) | paused, 436 lines unmerged on w6/landmarks |
| room sweep: every room photographed from two corners (tools/roomsweep.cjs) and looked at; faults go to the strand that has the room | all floors looked at (29 December): a skirting gap, now closed |
| flickering: tools/flicker.cjs finds two colours in one plane between different objects; 55 spots down to a few; switchboard, pump set, bin store rebuilt (6.16) | merged; part of every release check |
| second swarm: independent checks | after the merges |

**Found by the plan overlays:** the second floor sat 0.51 m too far south (wrong sheet offset), the old stair tower was 5.7 m wide
instead of 3.4 m, the special-needs wing was only roughly traced, and several inner walls and doors of the new building were wrong.
**Found by the printed levels (24 December):** the site is modelled flat, the plan falls 2 m along the main road and 1 to 2.7 m to the car park and the lane
behind it; the 1955 floor is 28.96 m, not 28.79 m; the south wing's eaves and the hall roof are 0.7 to 1.1 m too low.

**Usage limit:** one 5-hour window is about 25 M weighted tokens; ten helpers at once spend it in 20 minutes and every interruption costs
about 0.5 M per helper to resume. So: five to seven at a time, each finishing its job; wake-ups are scheduled just after each reset.
