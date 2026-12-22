# Status

**Feature:** real-landscape-and-redesign (Version 6)  **Phase:** implementation, first swarm running in waves
**Live:** Version 5 on `main`. Version 6 is on branch `dev-v6` and goes to `main` only after every check has passed.

| Phase | State |
|---|---|
| Spec, strategy, design (ADR 001-003), plan | done |
| Implementation, first swarm (17 strands) | running in waves of about nine (all 17 at once used up the usage limit) |
| Merge | as each strand finishes |
| Independent checks (second swarm) | after the merge |
| Verification, export, publish, repository | after the checks |

| Strand | State |
|---|---|
| imagery, dem, vectors, grounds, travel, parking, props (round 1) | merged |
| intspecial (plan corrections) | merged; furniture still to do |
| nearworld, farworld, ext1955, rooms, shell, actors | running (22 December, 06:50) |
| props2 (second round on the small objects), extnew, intspecial, neighbours | next free places |
| landmarks (after farworld), finishes, intclass, intpublic, intcare (after rooms and shell) | next wave, as fresh helpers |
| second swarm: independent checks | after the merges |

**Found by the plan overlays:** the second floor sat 0.51 m too far south (wrong sheet offset), the old stair tower was 5.7 m wide
instead of 3.4 m, the special-needs wing was only roughly traced, and several inner walls and doors of the new building were wrong.

**Usage limit:** one 5-hour window is about 25 M weighted tokens; ten helpers at once spend it in 20 minutes and every interruption costs
about 0.5 M per helper to resume. So: five to seven at a time, each finishing its job; wake-ups are scheduled just after each reset.
