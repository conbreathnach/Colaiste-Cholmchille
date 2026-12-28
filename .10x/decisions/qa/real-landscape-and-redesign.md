# How we know a version is good
- `tools/release.sh` builds, `tools/verify.sh` runs all checks side by side, `tools/gate.py` compares them with the last live version. Only then the version is pushed and published.
- Start: six kinds of device (computer, laptop, tablet, phone, small computer, strong computer), with and without the library copy; the log must stay empty.
- Geometry: loose, hovering and sunk objects, surfaces in one plane, objects in walls or in each other, backs of walls, people standing in things.
- Use: six walking routes through all buildings and outside, doors, stairs, lifts, the tour, the drone, the travel list, the download of the model (valid glTF).
- Speed: at most 150 draw calls and 600,000 triangles in the overview, 185 and 820,000 in a full corridor.
- By eye: contact sheets of every changed room or facade beside the approved plan, elevation or section.
- Cannot be tested here: a real graphics card, the address of the live website, screen readers.
