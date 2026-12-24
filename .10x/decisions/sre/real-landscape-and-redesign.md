# Keeping it up
- The page has no server side. What can fail: the browser (old, no WebGL, lost graphics card), the network (library, fonts), our own code.
- 24 December: versions 6.4 and 6.5 did not start on computers with more than four cores (crowd storage for 560 people, 602 made). Found by the owner, not by us:
  every test ran as a small computer. Since then `tools/devices.cjs` starts the page as six kinds of device, and storage grows as needed.
- If the page does not start it names the cause in brackets. If the library copy beside it is missing it takes the public one. A lost graphics card reloads it once.
- Runbook: ask for the text of the message, start that version with `tools/devices.cjs`, fix, release; or roll back first (see devops).
- Budgets watched at every release: 145 draw calls and 560,000 triangles in the overview including the landscape, 8 MB page, ready within 30 s in software rendering.
