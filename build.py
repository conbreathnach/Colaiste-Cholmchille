import glob, os, sys
d = os.path.dirname(os.path.abspath(__file__))
src = ''.join(open(f).read() + '\n' for f in sorted(glob.glob(os.path.join(d, 'src', '*.js'))))
bld = open(os.path.join(d, 'building.json')).read()
assert '/*__BLD__*/null' in src
src = src.replace('/*__BLD__*/null', bld)
open(os.path.join(d, 'app.mjs'), 'w').write(src)
page = open(os.path.join(d, 'template.html')).read().replace('/*__APP__*/', src)
if len(sys.argv) > 1:  # test build only: python3 build.py <out.html>
    open(sys.argv[1], 'w').write(page); print(sys.argv[1], len(page)); sys.exit(0)
# 1) artifact page content (the host wraps it in its own skeleton)
out_dir = '/home/user/colaiste-cholmcille'
os.makedirs(out_dir, exist_ok=True)
open(os.path.join(d, 'artifact.html'), 'w').write(page)
# 2) standalone page: same skeleton the host uses, so it works anywhere
skel_head = ('<!doctype html><html lang="en"><head><meta charset="utf-8">'
             '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
             '<style>:root{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}'
             'body{margin:0;font:14px system-ui,-apple-system,sans-serif}img{max-width:100%}[hidden]{display:none!important}</style></head><body>\n')
open(os.path.join(out_dir, 'index.html'), 'w').write(skel_head + page + '\n</body></html>\n')
print('artifact.html', len(page), 'bytes; index.html written;', src.count('\n'), 'JS lines')
