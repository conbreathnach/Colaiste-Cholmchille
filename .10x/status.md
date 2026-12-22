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
| imagery | merged |
| dem, vectors, nearworld, farworld, travel | running |
| intspecial, grounds, ext1955, extnew | running |
| finishes, props, intclass, intpublic, intcare, landmarks, neighbours | next wave |
