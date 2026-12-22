#!/bin/bash
# Every automatic check of one build, one after the other: bash tools/verify.sh out/test.html out/verify [noexport]
# Logs go to the output folder; "ALLDONE" in done.txt marks the end. A summary is printed by tools/verify-summary.py.
cd "$(dirname "$0")/.." || exit 1
H="${1:-out/test.html}"; O="${2:-out/verify}"
mkdir -p "$O"; rm -f "$O/done.txt"
node tools/smoke.cjs "$H" > "$O/smoke.log" 2>&1
node tools/qa.cjs "$H" > "$O/qa.log" 2>&1
node tools/facecheck.cjs "$H" > "$O/face.log" 2>&1
for i in 1 2 3; do node tools/walktest.cjs "$H" tools/walk$i.json "$O/w$i" > "$O/walk$i.log" 2>&1; done
node tools/zfight.cjs "$H" "$O/zfight.json" arch > "$O/zfight.log" 2>&1
node tools/propwall.cjs "$H" "$O/propwall.json" > "$O/propwall.log" 2>&1
node tools/propprop.cjs "$H" "$O/propprop.json" > "$O/propprop.log" 2>&1
node tools/floatcheck.cjs "$H" "$O/float.json" > "$O/float.log" 2>&1
node tools/perf.cjs "$H" '' > "$O/perf_over.json" 2>&1
node tools/perf.cjs "$H" '__app.startWalk(46, -24, Math.PI, 0)' > "$O/perf_walk.json" 2>&1
if [ "$3" != noexport ]; then
  node tools/export.cjs "$H" "$O/colaiste-cholmcille.glb" > "$O/export.log" 2>&1
  node tools/validate.cjs "$O/colaiste-cholmcille.glb" > "$O/validate.log" 2>&1
fi
echo ALLDONE > "$O/done.txt"
