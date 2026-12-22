# Fetch Overture Maps features in a bbox (anonymous S3, through the session proxy) -> geojson-ish pickle
import sys, os, pickle, time
import pyarrow.dataset as ds, pyarrow.compute as pc, pyarrow.fs as fs
import urllib.parse
REL = '2026-12-16.0'
proxy = urllib.parse.urlparse(os.environ.get('HTTPS_PROXY', 'http://127.0.0.1:36339'))
kw = dict(anonymous=True, region='us-west-2', request_timeout=60, connect_timeout=20,
          proxy_options={'scheme': 'http', 'host': proxy.hostname, 'port': proxy.port})
try: S3 = fs.S3FileSystem(tls_ca_file_path='/root/.ccr/ca-bundle.crt', **kw)
except TypeError: S3 = fs.S3FileSystem(**kw)
def fetch(theme, typ, bbox, cols, out):
    t = time.time()
    d = ds.dataset(f'overturemaps-us-west-2/release/{REL}/theme={theme}/type={typ}/', filesystem=S3, format='parquet')
    b = pc.field('bbox')
    flt = (pc.field('bbox', 'xmin') < bbox[2]) & (pc.field('bbox', 'xmax') > bbox[0]) & (pc.field('bbox', 'ymin') < bbox[3]) & (pc.field('bbox', 'ymax') > bbox[1])
    cols = [c for c in cols if c in d.schema.names]
    tb = d.to_table(columns=cols, filter=flt)
    pickle.dump(tb.to_pylist(), open(out, 'wb'))
    print(theme, typ, tb.num_rows, 'rows', round(time.time() - t, 1), 's ->', out, os.path.getsize(out)); sys.stdout.flush()
if __name__ == '__main__':
    near = (-9.47, 53.215, -9.31, 53.275)
    fetch('buildings', 'building', near, ['id', 'geometry', 'height', 'num_floors', 'class', 'subtype', 'names', 'sources', 'roof_shape', 'facade_color', 'roof_color'], 'bld_near.pkl')
