# ADR-002: Draw the far landscape in a first pass with its own depth range

**Status:** Accepted  **Date:** 2026-12-21  **Feature:** real-landscape-and-redesign

## Context
Walking needs a near plane of 0.08 m; the Twelve Bens are 35 km away. One 24-bit depth buffer cannot cover both.

## Decision
A detailed square of 2.4 km each way holds the school and its neighbourhood. Everything beyond lives in a second scene. While the
camera is inside the square, that scene is drawn first with a depth range of hundreds of metres to 150 km, the depth buffer is
cleared and the school scene is drawn over it. This is exact, because the square is convex: nothing outside it can hide anything
inside it. When the camera leaves the square both scenes share one depth range. Terrain beyond the square is one instanced,
height-textured patch with continuous level of detail.

## Alternatives considered
| Alternative | Pros | Cons | Why not |
|---|---|---|---|
| Logarithmic depth buffer | One pass | Writes depth in every fragment, no early rejection, slow on phones | Speed |
| Reversed float depth | Precise | Needs newer browser support and an off-screen target | Reach |
| Painted panorama | Very cheap | You cannot travel into it | Not what was asked |

## Consequences
Positive: no flicker near or far, little extra cost. Negative: two scenes to light and fog alike. Risk: a visible seam at the
square's edge, handled by matching heights, colours and haze, and by checking it from many places.
