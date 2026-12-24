# Handoff

**To:** whoever leads the next session of Version 6 (branch `dev-v6`).

- Spec: `.10x/specs/2026-12-21-real-landscape-and-redesign-design.md`; decisions: ADR 001 to 003; state: `.10x/status.md`.
- Developer guide with coordinates, data formats, budgets and tools: `docs/DEVGUIDE.md`. Every helper keeps a log in `docs/log/<name>.md`.
- **The website is built from `dev-v6`: never push it without a checked release.** Steps: `tools/release.sh <v>` in the background, `tools/summary.sh out/verify<v>`,
  look at pictures, `ship.sh <v> "<text>"` (scratchpad), publish `out/rel<v>/preview.html` to the claude.ai page, look at the Pages deployment.
- Each helper works in its own git worktree on a local branch `w6/<name>`; the lead reads the diff, merges into `dev-v6`, regenerates
  `building.json` when `trace/` changed, builds and runs `tools/smoke.cjs`.
- Known and accepted check results: propwall `bballGoal` 2; propprop kitchenRun x boiler 3; floatcheck loose 129, hover 29, sunk 2 (signpost, park bench), offwall 4;
  zfight's first list of 16,475 pairs is unchanged between releases, only new kinds count.
- Everything the drawings say about ground levels is in the scratchpad's `prompts/levels.md` and will be in `docs/log/levels.md`.
- Still to come: the second round of independent checks, the QA and security reports in `.10x/reviews/`, a look at the live address itself (blocked by the network rules).
