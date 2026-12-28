#!/bin/bash
# Build a release and run every check on it: bash tools/release.sh 6.3
# Writes out/rel<version>/ (index.html, artifact.html, README.md, the GLB) and out/verify<version>/, then prints a summary.
cd "$(dirname "$0")/.."; V=$1; R=out/rel$V; C=out/verify$V
rm -rf "$R" "$C"; mkdir -p "$R" "$C"
python3 build.py --release | tail -1; cp index.html out/artifact.html out/preview.html README.md "$R/"
cp "$R/index.html" "$C/checked.html"   # what was checked: only this very file may go live
bash tools/verify.sh "$R/index.html" "$C" > /dev/null 2>&1 || true
[ -f "$C/colaiste-cholmcille.glb" ] && cp "$C/colaiste-cholmcille.glb" "$R/"
bash tools/summary.sh "$C"
