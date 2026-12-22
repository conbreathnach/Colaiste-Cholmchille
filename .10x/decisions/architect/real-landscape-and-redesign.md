# System design
- Data scripts (world/*.py) -> world/data/* in model axes -> build.py embeds -> src/05-world-data.js decodes.
- Detailed square (2.4 km each way) in the main scene; everything else in FAR.scene. See ADR-001 and ADR-002.
- worldY(x, z) is the one height function for cameras; terrainY for things that stand on the drawn ground near the school.
- Failure modes: data block missing or undecodable -> the school still works with sky and haze; a failing extension is logged and skipped.
