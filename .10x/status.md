# Status

**Feature:** real-landscape-and-redesign (Version 6)  **Phase:** implementation, first swarm running in waves
**Live:** Version 6.6 on GitHub Pages (built from `dev-v6`) and on the claude.ai page. History: 6.1 real landscape, walking range, drone, travel list; 6.2 field walls, hedges, old stair tower; 6.3 inner walls, doors and toilets as approved, granite front; 6.4 new people, real pattern sizes, wide lens; 6.5 granite in real stone sizes; 6.6 repairs the start on faster computers; 6.7 real trees and wild flowers, lockers and dining tables as drawn. each release goes to `main` only after every check has passed.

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
| facades (wt/extnew): outer walls and second floor on their plan lines done; now roof and eaves heights from the sections | running |
| grounds (wt/cmpsite): south side of the school | finishing |
| levels (wt/levels, new): real ground levels of the whole site, then the courtyard as drawn (brief: prompts/levels.md) | next |
| senwing (wt/shell): special-needs wing, then the 1955 floor at 28.96 m (y 0.76 instead of 0.60) | running |
| sizes (wt/scale): ceiling and door heights | running |
| vehicles (wt/actors): cars, van, coach | running |
| finishes, classrooms, public rooms, special rooms, care rooms, small objects (props2) | next, as fresh helpers with the briefs in the scratchpad's prompts/ |
| nearworld, farworld, landmarks, neighbours | paused; unmerged small steps on w6/nearworld and w6/farworld |
| second swarm: independent checks | after the merges |

**Found by the plan overlays:** the second floor sat 0.51 m too far south (wrong sheet offset), the old stair tower was 5.7 m wide
instead of 3.4 m, the special-needs wing was only roughly traced, and several inner walls and doors of the new building were wrong.
**Found by the printed levels (24 December):** the site is modelled flat, the plan falls 2 m along the main road and 1 to 2.7 m to the car park and the lane
behind it; the 1955 floor is 28.96 m, not 28.79 m; the south wing's eaves and the hall roof are 0.7 to 1.1 m too low.

**Usage limit:** one 5-hour window is about 25 M weighted tokens; ten helpers at once spend it in 20 minutes and every interruption costs
about 0.5 M per helper to resume. So: five to seven at a time, each finishing its job; wake-ups are scheduled just after each reset.
