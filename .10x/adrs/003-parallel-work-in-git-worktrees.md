# ADR-003: One git worktree and one owner per area

**Status:** Accepted  **Date:** 2026-12-21  **Feature:** real-landscape-and-redesign

## Context
Seventeen strands of work touch about twenty source files at once.

## Decision
Every strand has its own branch and worktree, a written list of the functions it owns, and extension points (`HOOK` in
`src/00-core.js`) so that new parts live in new files. The lead reviews each diff, merges, rebuilds and tests after each merge.
Only a build that passed every check reaches `main`, which is the live site.

## Alternatives considered
| Alternative | Pros | Cons | Why not |
|---|---|---|---|
| Everyone in one folder | No merges | Broken builds for everyone, lost edits | Unsafe |
| One strand after another | Simple | Many times slower | Too slow |

## Consequences
Positive: work survives interruptions, faults can be traced. Negative: merge effort in `50-school.js` and `55-furniture.js`.
