# Status

**Feature:** real-landscape-and-redesign (Version 6)  **Phase:** implementation, first swarm running in waves
**Live:** Version 6.5 (22 December, 12:10 UTC: 6.1 brought the real landscape, walking range, drone and travel list; 6.2 field walls, hedges, trees and the old stair tower) on `main` and the artifact. Work goes on in `dev-v6`; each release goes to `main` only after every check has passed.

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
| nearworld (land, roads, houses, walls, hedges, trees) | merged to f76c47c; 69bff6d (collisions) to merge; polish going on |
| farworld (sea, islands, mountains, sky) | merged to 6264564; 4a3b3a5 (cliff gaps) to merge; polish going on |
| ext1955 (outside of the 1955 school and the special-needs wing) | merged to 2311619; entrance ramp, steps, handrails, stone texture going on |
| shell (walls of the retained building) | merged to 162d407 (stair tower, lobby, link); special-needs wing and front block going on |
| rooms (inner walls and doors of the new building) | base merged in (0aa7798), toilets being refitted, then to merge |
| actors (people, vehicles, trees) | running, nothing merged yet |
| intspecial (plan corrections) | merged; furniture still to do |
| props2 (second round on the small objects), extnew, intspecial, neighbours | next free places |
| landmarks, finishes, intclass, intpublic, intcare | next wave, as fresh helpers |
| second swarm: independent checks | after the merges |

**Found by the plan overlays:** the second floor sat 0.51 m too far south (wrong sheet offset), the old stair tower was 5.7 m wide
instead of 3.4 m, the special-needs wing was only roughly traced, and several inner walls and doors of the new building were wrong.

**Usage limit:** one 5-hour window is about 25 M weighted tokens; ten helpers at once spend it in 20 minutes and every interruption costs
about 0.5 M per helper to resume. So: five to seven at a time, each finishing its job; wake-ups are scheduled just after each reset.
