"""Download the Overture rows the far file needs (run once; results go to out/far_*.pkl)."""
import sys, os, pickle, time
sys.path.insert(0, os.path.dirname(__file__))
import pyarrow.dataset as ds, pyarrow.compute as pc
from ov_fetch import S3, REL
OUT = os.path.join(os.path.dirname(__file__), '..', 'out'); os.makedirs(OUT, exist_ok=True)
def fetch(theme, typ, bbox, cols, out, extra=None):
    t = time.time()
    d = ds.dataset(f'overturemaps-us-west-2/release/{REL}/theme={theme}/type={typ}/', filesystem=S3, format='parquet')
    f = (pc.field('bbox', 'xmin') < bbox[2]) & (pc.field('bbox', 'xmax') > bbox[0]) & (pc.field('bbox', 'ymin') < bbox[3]) & (pc.field('bbox', 'ymax') > bbox[1])
    if extra is not None: f = f & extra
    cols = [c for c in cols if c in d.schema.names]
    for k in range(4):
        try: tb = d.to_table(columns=cols, filter=f); break
        except Exception as e: print('retry', out, e); time.sleep(3)
    pickle.dump(tb.to_pylist(), open(os.path.join(OUT, out), 'wb'))
    print(out, tb.num_rows, round(time.time() - t, 1), 's'); sys.stdout.flush()
FAR = (-10.35, 52.78, -8.80, 53.76)
SCH = (-9.39 - .40, 53.2446 - .23, -9.39 + .40, 53.2446 + .23)
ARAN = (-9.82, 53.00, -9.45, 53.18)
TOWNS = {'doolin': (-9.45, 52.98, -9.30, 53.06), 'lisd': (-9.35, 52.92, -9.25, 52.98), 'ballyv': (-9.20, 53.09, -9.08, 53.14),
         'letterf': (-10.07, 53.52, -9.98, 53.57), 'clifden': (-10.08, 53.47, -9.96, 53.51), 'roundst': (-9.97, 53.37, -9.88, 53.41),
         'cleggan': (-10.13, 53.54, -10.06, 53.58), 'galway': (-9.12, 53.24, -8.98, 53.31)}
if __name__ == '__main__':
    what = sys.argv[1]
    if what == 'roads':
        cl = ['motorway', 'trunk', 'primary', 'secondary', 'tertiary']
        c = ['id', 'geometry', 'class', 'names', 'road_surface', 'subclass']
        fetch('transportation', 'segment', FAR, c, 'far_roads_major.pkl', (pc.field('subtype') == 'road') & pc.field('class').isin(cl))
        for nm, b in [('sch', SCH), ('aran', ARAN)] + [(k, v) for k, v in TOWNS.items()]:
            fetch('transportation', 'segment', b, c, f'far_roads_minor_{nm}.pkl', pc.field('class').isin(['unclassified', 'residential', 'living_street', 'service']) & (pc.field('subclass').is_null() | (pc.field('subclass') != 'driveway')))
    if what == 'bld':
        for nm, b in [('sch', SCH), ('aran', ARAN)] + [(k, v) for k, v in TOWNS.items()]:
            fetch('buildings', 'building', b, ['id', 'geometry', 'height', 'num_floors', 'class', 'subtype', 'names'], f'far_bld_{nm}.pkl')
    if what == 'misc':
        fetch('base', 'land', FAR, ['id', 'geometry', 'class', 'subtype', 'names', 'elevation'], 'far_land.pkl', pc.field('class').isin(['peak', 'volcano', 'cape', 'island', 'islet', 'cliff', 'beach', 'reef', 'saddle', 'rock']))
        fetch('base', 'water', FAR, ['id', 'geometry', 'class', 'subtype', 'names'], 'far_water.pkl', pc.field('names').is_valid() & pc.field('class').isin(['lake','bay','cape','reservoir','strait','sea','ocean','river']))
        fetch('places', 'place', FAR, ['id', 'geometry', 'names', 'categories', 'confidence'], 'far_places.pkl', pc.field('confidence') > .5)
        fetch('divisions', 'division', FAR, ['id', 'geometry', 'names', 'subtype', 'class', 'population', 'country'], 'far_div.pkl')
