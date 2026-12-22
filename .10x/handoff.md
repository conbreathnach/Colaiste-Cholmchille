# Handoff

**To:** whoever leads the next session of Version 6 (branch `dev-v6`; the live site is `main`, Version 5).

- Spec: `.10x/specs/2026-12-21-real-landscape-and-redesign-design.md`; decisions: ADR 001 to 003; state: `.10x/status.md`.
- Developer guide with coordinates, data formats, budgets and tools: `docs/DEVGUIDE.md`. Every helper keeps a log in `docs/log/<name>.md`.
- Each helper works in its own git worktree on a local branch `w6/<name>`; the lead reviews the diff, merges into `dev-v6`, regenerates
  `building.json` when `trace/` changed, builds and runs `tools/smoke.cjs`. Before a release: `tools/verify.sh`, then the export.
- Nothing goes to `main` or to the published page before the second round of independent checks is clean.

Helper ids (resume by id when the name no longer resolves): nearworld a0039478c568545cc, farworld a849aeb7776727812, ext1955 acd54315d8043d18b,
extnew a75c7360f236d95d6, shell a4c69eb3c4f2370ff, rooms a9b9da148a711c69c, parking a586436470406a079, intspecial a57bd6226144ed46a,
neighbours a0a184f3066afc04e, actors ac630d43eb2f48333, props aad2d5a932a253b23.
