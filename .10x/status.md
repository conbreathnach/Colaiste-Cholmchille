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
| imagery, dem, vectors, grounds | merged |
| intspecial (plan corrections) | merged; furniture still running |
| nearworld, farworld, travel, neighbours | running |
| ext1955, extnew | running |
| shell (retained building retraced from the plans), rooms (inner walls of the new building), parking (bays and planting) | running; added after the plan overlays showed errors |
| finishes, props, intclass, intpublic, intcare, landmarks | next wave |

**Found by the plan overlays (22 December):** the second floor sat 0.51 m too far south (wrong sheet offset), the old stair tower was 5.7 m wide
instead of 3.4 m, the special-needs wing was only roughly traced, and several inner walls and doors of the new building were wrong.
