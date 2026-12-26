# Delivery
- The website is GitHub Pages, built from the branch `dev-v6` (seen in the Pages deployments of the repository). A push to `dev-v6` is therefore live
  about a minute later. `main` holds the same releases as merge commits.
- `tools/release.sh <v>` builds, exports the model and runs every check into `out/verify<v>/`; `ship.sh` refuses to push unless all of them
  passed and the page is byte for byte the checked one. The claude.ai page is published from `out/rel<v>/preview.html`.
- Rollback: `git revert` the release commit on `dev-v6` and push, or publish an older version of the claude.ai page.
- No secrets, no server, no build service: one static page, its library copy and the model file.
