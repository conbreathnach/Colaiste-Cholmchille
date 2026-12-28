#!/bin/bash
# Short summary of the checks in one folder made by verify.sh; accepted leftovers are listed in .10x/handoff.md
C=$1; grep -v "exit 0" "$C/times.txt" | sed 's/^/FAILED: /'; cat "$C/done.txt" 2>/dev/null || echo "not finished"
cat "$C/devices.log"
echo "smoke: $(tail -1 "$C/smoke.log")  qa: $(grep errors "$C/qa.log")  model file: $(cut -c1-40 "$C/validate.log") $(tail -1 "$C/export.log" | grep -o '[0-9]* bytes')"
echo "facecheck:"; tail -4 "$C/face.log" | grep '^\[' | cut -c1-200
echo "propwall:"; cut -c1-160 "$C/propwall.log"; echo "propprop:"; cut -c1-160 "$C/propprop.log"
echo "floatcheck: $(grep '^[a-z]*:' "$C/float.log" | tr '\n' ' ')"
echo "zfight: $(head -1 "$C/zfight.log")"; grep -v "(opp)" "$C/zfight.log" | sed -n 2,7p | cut -c1-150
for f in perf_over perf_walk; do echo "$f: $(grep -o '"mainCalls":[0-9]*,"mainTris":[0-9]*' "$C/$f.json")"; done
[ -f "$C/offline.log" ] && echo "library copy: $(tail -1 "$C/offline.log" | cut -c1-120)"
for k in 1 2 3 4 5 6; do [ -f "$C/walk$k.log" ] && echo "walk$k: $(grep -c '"x"' "$C/walk$k.log") steps, last $(grep '"x"' "$C/walk$k.log" | tail -1 | cut -c1-120)"; done
