#!/bin/bash
# Every automatic check of one build: bash tools/verify.sh out/test.html out/verify [noexport]
# The checks do not depend on each other, so they are started together; tools/lib.cjs lets at most CC_SLOTS (default 3)
# browsers run at once and the others wait for a free place. The two timing runs come last, alone, so nothing disturbs them.
# Logs go to the output folder; times.txt lists the seconds and exit code of each; "ALLDONE" in done.txt marks the end.
cd "$(dirname "$0")/.." || exit 1
export CC_PRIO=1   # before the other tools in the queue for a browser
H="${1:-out/test.html}"; O="${2:-out/verify}"
mkdir -p "$O"; rm -f "$O/done.txt" "$O/times.txt"
run() { # name, log file, command...
  local n="$1" log="$2" t=$SECONDS; shift 2
  "$@" > "$O/$log" 2>&1; local c=$?
  echo "$n $((SECONDS - t))s exit $c" >> "$O/times.txt"
}
run smoke smoke.log node tools/smoke.cjs "$H" &
run devices devices.log node tools/devices.cjs "$H" "$O/devices" &   # as a PC, laptop, small window, old PC, tablet and phone
grep -q "__otherLib = " "$H" && run offline offline.log node tools/offline.cjs "$H" &   # only the release page has a library copy beside it
run qa qa.log node tools/qa.cjs "$H" &
run facecheck face.log node tools/facecheck.cjs "$H" &
for i in 1 2 3 4 5 6; do run "walk$i" "walk$i.log" node tools/walktest.cjs "$H" "tools/walk$i.json" "$O/w$i" & done
run zfight zfight.log node tools/zfight.cjs "$H" "$O/zfight.json" arch &
run propwall propwall.log node tools/propwall.cjs "$H" "$O/propwall.json" &
run ringcheck ringcheck.log node tools/ringcheck.cjs "$H" 48 &     # the big meshes are drawn only as far as they are in view: no pixel may differ
run propprop propprop.log node tools/propprop.cjs "$H" "$O/propprop.json" &
run flicker flicker.log node tools/flicker.cjs "$H" "$O/flicker.json" &   # two colours in one plane, between different objects
run floatcheck float.log node tools/floatcheck.cjs "$H" "$O/float.json" &
if [ "$3" != noexport ]; then
  ( run export export.log node tools/export.cjs "$H" "$O/colaiste-cholmcille.glb"
    run validate validate.log node tools/validate.cjs "$O/colaiste-cholmcille.glb" ) &
fi
wait
run perf_overview perf_over.json node tools/perf.cjs "$H" ''
run perf_walk perf_walk.json node tools/perf.cjs "$H" '__app.startWalk(46, -24, Math.PI, 0)'
echo ALLDONE > "$O/done.txt"
