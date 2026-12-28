# Security review, 28 December 2026 (version 6.11 and the typefaces after it)

Checked: all of src/, template.html, build.py, tools/, the list of tracked files, the addresses the page asks.

| Question | Finding |
| --- | --- |
| Can someone else's text run as code? | No. No innerHTML, outerHTML, document.write, eval, new Function, text timers, postMessage or address parameters. |
| Does the page send anything? | No. No fetch, XMLHttpRequest, WebSocket, beacon or form. |
| What does it store? | `cc-quality` in localStorage; `cc-restart` and `cc-lib` in sessionStorage. No personal data. |
| Whom does it contact? | Until 6.11: Google Fonts (sees the visitor's address). Fixed: the four font files are in vendor/fonts and inside the page. The 3D library comes from vendor/three. |
| Links to other sites | Open with rel=noopener. |
| Secrets, private data in the repository | None found: no keys, no council PDFs, no photos, no .env, no names of private persons. |
| Third-party parts | three.js 0.170.0 (MIT), IBM Plex and Uncial Antiqua (SIL OFL), map data as credited in the page. Licences lie beside the files. |
| Left open | No integrity hash for the public library copy (preview on claude.ai, and the fallback of the website): cannot be checked from the build machine. |

Verdict: nothing that must be fixed before release.
