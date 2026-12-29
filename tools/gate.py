#!/usr/bin/env python3
"""Compares the checks of a new release with those of the last one: gate.py out/verify6.9 out/verify6.8
Ends with 0 only if nothing got worse beyond a small margin. ship.sh still tests on its own that every check passed."""
import json, re, sys
new, old = sys.argv[1:3]
read = lambda d, f: open(f'{d}/{f}').read()
bad = []
def test(name, a, b, ok):
    print(f"{'ok  ' if ok else 'BAD '} {name}: {b} -> {a}")
    if not ok: bad.append(name)
def counts(d): return {k: int(v) for k, v in re.findall(r'^(\w+): (\d+)$', read(d, 'float.log'), re.M)}
def overlap(d): # the largest pair of surfaces in one plane that both face the viewer, in square metres
    return max([float(m.group(1)) for l in read(d, 'zfight.log').split('\n')[1:] if '(opp)' not in l for m in [re.match(r'\d+ ([\d.]+) ', l)] if m] or [0])
def perf(d, f): t = read(d, f); return [int(re.search(rf'"{k}":(\d+)', t).group(1)) for k in ('mainCalls', 'mainTris')]
def steps(d, k): return read(d, f'walk{k}.log').count('"x"')
def flick(d): # places where two colours lie in one plane and can be seen; six when the older release had no such check
    try: m = re.search(r'seen (\d+)', read(d, 'flicker.log')); return int(m.group(1)) if m else 999
    except FileNotFoundError: return 6
A, B = counts(new), counts(old)
for k, room in (('loose', 25), ('hover', 6), ('sunk', 2), ('offwall', 2)): test(k, A.get(k, 0), B.get(k, 0), A.get(k, 0) <= B.get(k, 0) + room)
test('overlapping surfaces m2', overlap(new), overlap(old), overlap(new) <= max(3.0, overlap(old) * 1.2))
test('flicker spots', flick(new), flick(old), flick(new) <= max(flick(old), 4) + 2)
for f, calls, tris in (('perf_over.json', 150, 600000), ('perf_walk.json', 185, 820000)):
    a, b = perf(new, f), perf(old, f); test(f, a, b, a[0] <= calls and a[1] <= tris)
for k in (1, 2, 3): test(f'walk{k} steps', steps(new, k), steps(old, k), steps(new, k) >= steps(old, k) - 1)
for f in ('propwall.log', 'propprop.log', 'face.log'):
    n = lambda d: sum(1 for l in read(d, f).split('\n') if re.match(r'^(\[|\w+.* \d+/\d+|\d+ \w)', l)); test(f, n(new), n(old), n(new) <= n(old) + 1)
print('GATE OPEN' if not bad else 'GATE CLOSED: ' + ', '.join(bad)); sys.exit(1 if bad else 0)
