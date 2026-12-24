# Status

**Feature:** real-landscape-and-redesign (Version 6)  **Phase:** implementation, first swarm running in waves
**Live:** Version 6.6 (22 December: 6.1 real landscape, walking range, drone and travel list; 6.2 field walls, hedges, trees, old stair tower; 6.3 inner walls, doors and toilets as approved, granite front; 6.4 new people, patterns at real size, wide lens on foot, larger opening view; 6.5 granite in real stone sizes, fittings on the moved walls) on `main` and the artifact. Work goes on in `dev-v6`; each release goes to `main` only after every check has passed.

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
| rooms, ext1955, people, pattern sizes, lens and opening view | merged and live |
| facades (wt/extnew): second floor and outer walls moved to the plans, then every facade against the elevations | running |
| grounds (wt/cmpsite): south strip, old stone wall, pitch, garden, levels, fences against the site and landscape plans | running |
| senwing (wt/shell): special-needs wing and front block walls, its roof heights and windows | running |
| sizes (wt/scale): fittings at product size, ceiling heights, clear space | running |
| vehicles (wt/actors): cars, van, coach | running |
| finishes, classrooms, public rooms, care rooms, small objects (props2) | next, as fresh helpers with the briefs in the scratchpad's prompts/ |
| nearworld, farworld, landmarks, neighbours | paused; unmerged small steps on w6/nearworld and w6/farworld |
| second swarm: independent checks | after the merges |

**Found by the plan overlays:** the second floor sat 0.51 m too far south (wrong sheet offset), the old stair tower was 5.7 m wide
instead of 3.4 m, the special-needs wing was only roughly traced, and several inner walls and doors of the new building were wrong.

**Usage limit:** one 5-hour window is about 25 M weighted tokens; ten helpers at once spend it in 20 minutes and every interruption costs
about 0.5 M per helper to resume. So: five to seven at a time, each finishing its job; wake-ups are scheduled just after each reset.
