# imagery
- Made world/data/img_mid.webp (2048x2048, 11.7 m/px) and img_far.webp (2048x2212, 48.8 m/px, model axes as in DEVGUIDE) from the
  single clear date 17 May 2025 (cloud 0-0.1 %, one satellite pass per square, so no seams or colour matching needed). Script: world/imagery.py.
- Water (SCL 6 + dark/turquoise pixels) replaced by smooth deep-blue-green, lighter within ~200 m of shores; land colours
  dilated 25 m over the shoreline; black bog-pool specks painted over; cast removed and shadows lifted.
- Checked crosses (out/check.py): An Spidéal pier, Rossaveal, Dún Aonghasa, Cliffs of Moher, Kylemore Lough all on the right spot (<1 px mid, ~1 px far).
## For others
- Brief point "Inis Oírr lighthouse 53.0390,-9.5140" lies ~2.5 km south of the island in open sea (island is ~53.06-53.07 N); that coordinate is wrong.
- Mountain relief shading (Twelve Bens, Burren terraces) is baked into the photo colours.
