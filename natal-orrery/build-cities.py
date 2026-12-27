#!/usr/bin/env python3
"""Build the offline birthplace list for the Mazalot Orrery from GeoNames cities15000 (CC BY 4.0).

Usage: python3 build-cities.py [--min-pop N] [--target FILE] [--dry]
--target defaults to src/data/cities.js beside this script; a path you give is resolved from the current directory.
(--html is the old name of --target and still works.) Run `node build.mjs` afterwards to rebuild the page.

Fetches cities15000.zip, admin1CodesASCII.txt and countryInfo.txt from
download.geonames.org (build time only; the page never fetches anything), writes a
compact list and, unless --dry, replaces the block between the markers
/*CITIES-BEGIN*/ and /*CITIES-END*/ in the target file (written to a temp file and
renamed, so the target is never half-written). --dry still checks that the target
exists and holds both markers.

Data layout (one JS object; src/app/unpack.js reads it back when the birthplace search is first used):
  n: how many towns. Every other field is a column, raw deflate in base64.
  tables: JSON [IANA zones, regions, countries]; names: UTF-8, one a line
  country, region, lat, lng: the step from the town before (country one byte, the others two); lat and lng in hundredths of a degree
  zone: index of the zone; rank: the town's place by population, 0 the largest
  Two-byte columns hold all the low bytes, then all the high ones; steps are zigzag-coded.
  The rows stand by country, region and latitude, because neighbours pack best; rank puts them back in order.
"""
import base64, io, json, os, re, sys, urllib.request, zipfile, zlib

BASE = 'https://download.geonames.org/export/dump/'
here = os.path.dirname(os.path.abspath(__file__))
args = sys.argv[1:]
def opt(name, default):
    return args[args.index(name) + 1] if name in args else default
min_pop = int(opt('--min-pop', 22000))
target = os.path.abspath(opt('--target', opt('--html', os.path.join(here, 'src', 'data', 'cities.js'))))  # --html: old name of --target
dry = '--dry' in args

# Check the target before any download, so a wrong path fails at once instead of after the network fetch.
if not os.path.isfile(target): sys.exit('target not found: ' + target)
src = open(target, encoding='utf-8').read()
pat = re.compile(r'/\*CITIES-BEGIN\*/.*?/\*CITIES-END\*/', re.S)
if not pat.search(src): sys.exit('markers not found in ' + target)

def get(name):
    with urllib.request.urlopen(BASE + name, timeout=120) as r:
        return r.read()

z = zipfile.ZipFile(io.BytesIO(get('cities15000.zip')))
rows = z.read('cities15000.txt').decode('utf-8').splitlines()
# Two entries are written in Russian script, matched by GeoNames id (never by English name):
# city 473247, and first-level region 826294 (the region that city is in).
CITY_NAME_OVERRIDE = {'473247': 'Владимир'}
REGION_NAME_OVERRIDE = {'826294': 'Владимирская область'}
adm = {}
for l in get('admin1CodesASCII.txt').decode('utf-8').splitlines():
    p = l.split('\t')
    if len(p) >= 4: adm[p[0]] = REGION_NAME_OVERRIDE.get(p[3], p[1])
    elif len(p) >= 2: adm[p[0]] = p[1]
ctry = {}
for l in get('countryInfo.txt').decode('utf-8').splitlines():
    if l.startswith('#'): continue
    p = l.split('\t')
    if len(p) > 4: ctry[p[0]] = p[4]

zones, regions, countries = [], [], []
zi, ri, ci = {}, {}, {}
def idx(tab, d, v):
    if v not in d: d[v] = len(tab); tab.append(v)
    return d[v]
# pack:begin
def pack(zones, regions, countries, towns):
    """towns: (name, region index, country index, zone index, lat, lng) with the largest first -> the JS object as text"""
    def col(b):
        best = None
        for strategy in (zlib.Z_DEFAULT_STRATEGY, zlib.Z_FILTERED):
            c = zlib.compressobj(9, zlib.DEFLATED, -15, 9, strategy); d = c.compress(b) + c.flush()
            if best is None or len(d) < len(best): best = d
        return base64.b64encode(best).decode('ascii')
    pairs = lambda v: bytes(x & 255 for x in v) + bytes(x >> 8 for x in v)
    def zigzag(x):
        x = (x + 32768) % 65536 - 32768
        return 2 * x if x >= 0 else -2 * x - 1
    steps = lambda v: [zigzag(a - b) for a, b in zip(v, [0] + v)]
    rows = sorted(enumerate(towns), key=lambda e: (e[1][2], e[1][1], e[1][4], e[0]))
    if len(rows) > 65535: sys.exit('too many towns for a two-byte rank')
    country = [r[2] for _, r in rows]
    data = {'n': len(rows),
            'tables': col(json.dumps([zones, regions, countries], ensure_ascii=False, separators=(',', ':')).encode('utf-8')),
            'names': col('\n'.join(r[0] for _, r in rows).encode('utf-8')),
            'country': col(bytes(a - b for a, b in zip(country, [0] + country))),
            'region': col(pairs(steps([r[1] for _, r in rows]))), 'zone': col(pairs([r[3] for _, r in rows])),
            'lat': col(pairs(steps([round(r[4] * 100) for _, r in rows]))), 'lng': col(pairs(steps([round(r[5] * 100) for _, r in rows]))),
            'rank': col(pairs([i for i, _ in rows]))}
    return json.dumps(data, separators=(',', ':'))
# pack:end
ents = []
for l in rows:
    p = l.split('\t')
    pop = int(p[14] or 0)
    if pop < min_pop or not p[17]: continue
    cc = p[8]
    reg = adm.get(cc + '.' + p[10], '')
    ents.append((pop, p[1].replace('\t', ' '), p[0], reg, ctry.get(cc, cc), p[17], float(p[4]), float(p[5])))
ents.sort(key=lambda e: (-e[0], e[1]))
out = []
for pop, name, gid, reg, country, zone, lat, lng in ents:
    name = CITY_NAME_OVERRIDE.get(gid, name)
    out.append((name, idx(regions, ri, reg), idx(countries, ci, country), idx(zones, zi, zone), lat, lng))
js = pack(zones, regions, countries, out)
block = '/*CITIES-BEGIN*/window.CITIES=' + js + ';/*CITIES-END*/'
print('cities: %d (min population %d), zones %d, regions %d, countries %d, bytes %d'
      % (len(out), min_pop, len(zones), len(regions), len(countries), len(block.encode('utf-8'))))
if dry:
    print('dry run: nothing written; target and markers found in', target)
    sys.exit(0)
src = open(target, encoding='utf-8').read()  # again: the download took a while, and the file may have been edited meanwhile
new, n = pat.subn(lambda m: block, src, count=1)
if n != 1:
    sys.exit('the city markers are gone from %s; nothing written' % target)
tmp = target + '.tmp'
open(tmp, 'w', encoding='utf-8').write(new)
os.replace(tmp, target)
print('wrote', target, '(now run: node build.mjs)')
