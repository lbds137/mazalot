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

Data layout (one JS object, JSON-encoded):
  z: IANA zone table, a: region-name table, c: country-name table,
  d: one string, entries separated by newline, fields by tab:
     name, region index, country index, zone index, lat, lng (entries are already sorted by population, largest first)
  Indexes are base-36.
"""
import io, json, os, re, sys, urllib.request, zipfile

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
b36 = lambda n: (lambda f: f(f, n))(lambda f, n: '0' if n == 0 else (f(f, n // 36).lstrip('0') + '0123456789abcdefghijklmnopqrstuvwxyz'[n % 36]))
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
    out.append('\t'.join([name, b36(idx(regions, ri, reg)), b36(idx(countries, ci, country)),
                          b36(idx(zones, zi, zone)), '%.2f' % lat, '%.2f' % lng]))
data = {'z': zones, 'a': regions, 'c': countries, 'd': '\n'.join(out)}
js = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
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
