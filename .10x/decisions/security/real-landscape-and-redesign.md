# What could go wrong, and what we do about it
- The page is one static file without a server side, login, form or database. It takes no input except the mouse, keys and touch, so there is nothing to inject into.
- The code uses no innerHTML, eval, fetch, cookies, workers or address parameters. All text on the page is set as text.
- Kept in the visitor's browser only: the chosen drawing quality, and for one visit two marks for restarting after a lost graphics card or a missing library copy.
- Other servers: the website asks none in normal use. The 3D library lies beside it (vendor/three), the typefaces travel in the page (vendor/fonts) since 28 December;
  the public copy of the library (cdn.jsdelivr.net, fixed version 0.170.0) is asked only if the own copy is missing, and by the preview on claude.ai.
- Not in the repository: council drawings, photos, keys, names of private persons. Neighbouring buildings are described by planning file number only.
- Accepted: no integrity hash on the public library copy (it cannot be checked from the build machine, a wrong hash would stop the page).
