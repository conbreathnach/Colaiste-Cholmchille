# Handoff
- Read docs/DEVGUIDE.md first, then the spec and ADRs.
- Each strand works on branch `w6/<name>` and keeps a log in docs/log/<name>.md; merge order is in decisions/engineering-manager.
- After each merge: `python3 trace/gen.py trace building.json` if trace/ changed, `python3 build.py`, `node tools/smoke.cjs out/test.html`.
- Never build with `--release` or push to `main` before the full verification.
