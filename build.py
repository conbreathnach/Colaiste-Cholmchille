"""Build the website.

  python3 build.py [out.html]     development build (default out/test.html)
  python3 build.py --release      index.html (the live page) and out/artifact.html
  --no-world                      with either: leave the map data out (a page of the school alone, about 0.9 MB)

src/*.js are concatenated in name order into one module, building.json (made by trace/gen.py) is put in place of
/*__BLD__*/null, and every file in world/data is embedded as a base64 block the page decodes at run time (see
src/05-world-data.js): *.bin is raw-deflated, images are embedded as they are. Files named near*.bin go before the app
script, because the first frame needs them; everything else goes after it, so the school shows while the rest arrives.
"""
import base64, glob, os, shutil, subprocess, sys, zlib
HERE = os.path.dirname(os.path.abspath(__file__))
MIME = {'.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.bin': 'application/octet-stream', '.json': 'application/json'}

def block(path):
    name, ext = os.path.splitext(os.path.basename(path))
    raw = open(path, 'rb').read()
    if ext in ('.bin', '.json'):
        c = zlib.compressobj(9, zlib.DEFLATED, -15); z = c.compress(raw) + c.flush(); flag = ' data-z="1"'
    else:
        z, flag = raw, ''
    print(f'  data {name}{ext}: {len(raw)} -> {len(z)} bytes')
    return f'<script type="text/plain" id="w-{name}" data-mime="{MIME[ext]}"{flag}>{base64.b64encode(z).decode()}</script>\n'

# the typefaces travel in the page (vendor/fonts, SIL Open Font License): no visitor's browser has to ask another server for them,
# and the tests see the same lettering as everybody else. The first one is variable, from light to bold.
FONTS = [('IBM Plex Sans', '100 700', 'ibm-plex-sans-latin'), ('IBM Plex Mono', '400', 'ibm-plex-mono-latin-400'), ('IBM Plex Mono', '500', 'ibm-plex-mono-latin-500'),
         ('Uncial Antiqua', '400', 'uncial-antiqua-latin')]
def fonts():
    rule = "@font-face { font-family: '%s'; font-style: normal; font-weight: %s; font-display: swap; src: url(data:font/woff2;base64,%s) format('woff2'); }"
    return '\n'.join(rule % (fam, w, base64.b64encode(open(os.path.join(HERE, 'vendor', 'fonts', f + '.woff2'), 'rb').read()).decode()) for fam, w, f in FONTS)

def page():
    src = ''.join(open(f, encoding='utf-8').read() + '\n' for f in sorted(glob.glob(os.path.join(HERE, 'src', '*.js'))))
    assert '/*__BLD__*/null' in src
    src = src.replace('/*__BLD__*/null', open(os.path.join(HERE, 'building.json'), encoding='utf-8').read())
    assert '</script' not in src
    if shutil.which('node'): # two files using one name, or a typing error, stop the build here
        r = subprocess.run(['node', '--input-type=module', '--check'], input=src, text=True, capture_output=True)
        if r.returncode: sys.exit('the joined script has an error:\n' + '\n'.join(l[:300] for l in r.stderr.split('\n')[:6]))
    t = open(os.path.join(HERE, 'template.html'), encoding='utf-8').read()
    data = [f for f in sorted(glob.glob(os.path.join(HERE, 'world', 'data', '*'))) if os.path.splitext(f)[1] in MIME and '--no-world' not in sys.argv]
    near = [f for f in data if os.path.basename(f).startswith('near')]
    for tag in ('/*__APP__*/', '/*__FONTS__*/', '<!--__WORLD_NEAR__-->', '<!--__WORLD_FAR__-->'):
        assert t.count(tag) == 1, tag
    t = t.replace('/*__FONTS__*/', fonts())
    t = t.replace('<!--__WORLD_NEAR__-->', ''.join(block(f) for f in near)).replace('<!--__WORLD_FAR__-->', ''.join(block(f) for f in data if f not in near))
    return t.replace('/*__APP__*/', src), src

# Where index.html takes the 3D library from: the copy in vendor/ beside it, so the website needs no other server; the public copy
# when the page is opened from disk (browsers do not load modules from files) or the copy beside it is missing.
LIBRARY = '''<script>
(() => {
  const near = { three: './vendor/three/three.module.min.js', 'three/addons/': './vendor/three/addons/' };
  const far = { three: 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js', 'three/addons/': 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/' };
  let other = location.protocol === 'file:'; try { other = other || sessionStorage.getItem('cc-lib') === 'far'; } catch (e) { /* no storage: the copy beside the page */ }
  window.__otherLib = () => { if (other) return false; try { sessionStorage.setItem('cc-lib', 'far'); } catch (e) { return false; } location.reload(); return true; };
  const s = document.createElement('script'); s.type = 'importmap'; s.textContent = JSON.stringify({ imports: other ? far : near }); document.currentScript.after(s);
})();
</script>'''

def main():
    p, src = page()
    os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
    # the frame of a complete document: test pages and index.html have it, a host with its own skeleton adds the same
    head = ('<!doctype html><html lang="en"><head><meta charset="utf-8">'
            '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
            '<style>:root{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}'
            'body{margin:0;font:14px system-ui,-apple-system,sans-serif}img{max-width:100%}[hidden]{display:none!important}</style></head><body>\n')
    doc = head + p + '\n</body></html>\n'
    if '--release' not in sys.argv:
        names = [a for a in sys.argv[1:] if not a.startswith('--')]; out = names[0] if names else os.path.join(HERE, 'out', 'test.html')
        open(out, 'w', encoding='utf-8').write(doc); print(out, len(doc.encode()), 'bytes'); return
    # the page content (a host that wraps pages in its own skeleton takes this one) ...
    open(os.path.join(HERE, 'out', 'artifact.html'), 'w', encoding='utf-8').write(p)
    # the same page as one complete document for claude.ai (its publishing tool no longer adds the frame round a page itself)
    frame = ('<!doctype html><html lang="en"><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover">'
             '<style>:root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}'
             'html{scroll-padding-top:env(safe-area-inset-top,0px)}body{margin:0;padding:0;font:14px -apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#000}'
             'img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}</style></head><body>\n')
    about = ('<meta name="claude:search" content="Interactive 3D model of a secondary school: the planned extension and refurbishment of Coláiste Cholmcille in Indreabhán, '
             'Co. Galway. Orbit round it, walk through every room and floor, fly a drone, take the tour, move the clock from morning to night, or travel to the Aran Islands, '
             'Connemara and the Clare hills. Also known as: school walkthrough, virtual tour, architectural visualisation, BIM-style building viewer.">\n')
    t = '</title>\n'; assert p.count(t) >= 1
    open(os.path.join(HERE, 'out', 'preview.html'), 'w', encoding='utf-8').write(frame + p.replace(t, t + about, 1) + '\n</body></html>\n')
    # ... and the same page as a complete document, for GitHub Pages or opening from disk
    a = doc.index('<script type="importmap">'); b = doc.index('</script>', a) + len('</script>')
    open(os.path.join(HERE, 'index.html'), 'w', encoding='utf-8').write(doc[:a] + LIBRARY + doc[b:])
    print('index.html and out/artifact.html written,', len(p.encode()), 'bytes,', src.count('\n'), 'lines of JS')

main()
