"""Writes natal-orrery/src/data/old-zones.json: the older clock changes that the tz database leaves out by default.
Usage: python3 natal-orrery/build-old-zones.py [--check]
  --check   write nothing; exit 1 if the file differs from a fresh build
Needs the network and `zic` (part of glibc or the tz code). Run `node natal-orrery/build.mjs` after.

Zones that agree since 1970 are merged in the tz database: Europe/Stockholm is a second name for Europe/Berlin, so a birth
in Stockholm in July 1943 gets Berlin's summer time. The lost history is in the file `backzone` of the same release. This
script compiles the release with and without `backzone` and keeps, for each name whose clock differs, the offsets up to the
moment from which the two agree again.

Before standard time each town kept the mean time of its own longitude, but the tz database gives the whole zone the mean
time of one city. So this script also writes down when the towns of each zone gave up their own time.

The file holds {"tz": release, "zones": {name: index into "old"}, "old": [[end, first offset, time, offset, time, offset, ...]],
"mean": [[end, name, name, ...], ...]}. Times are Unix seconds, offsets are seconds east of Greenwich, and each offset holds
from its time on. From `end` on in "old", the zone data of the browser or of Python is right. Before `end` in "mean", the
clocks went by the longitude of each place, and "old" and the zone data hold only the city's. The page (src/app/time.js) and
engine.py both read this file."""
import hashlib
import io
import json
import os
import re
import struct
import subprocess
import sys
import tarfile
import tempfile
import urllib.request

RELEASE = '2026f'
URL = f'https://data.iana.org/time-zones/releases/tzdata{RELEASE}.tar.gz'
SHA256 = '01b4a91cec5167ed48c11e8ab78f2048cead78ce94b0cafcad0ae8c5a3044d3d'  # of that file; change it with RELEASE
FILES = ('africa', 'antarctica', 'asia', 'australasia', 'europe', 'northamerica', 'southamerica', 'etcetera', 'factory', 'backward')
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'data', 'old-zones.json')
START = -10**12  # stands for "always": zic opens some files with a transition far before any clock


def with_backzone(main, backzone, listed):
    """The tz source with the zones of backzone that zone.tab lists, one or more a country, and their second names. The
    tz Makefile makes the same choice of zones with PACKRATLIST=zone.tab, but in 2026f it leaves the second names with the
    merged zone: Iceland stays with Africa/Abidjan, although backzone has "Link Atlantic/Reykjavik Iceland". Here such a
    line is followed. backzone holds other zones too, such as America/Rainy_River and Asia/Harbin,
    which the maintainers dropped because they doubt the data; those stay merged."""
    kept, own, inside = [], set(), True
    for line in re.sub(r'^#PACKRATLIST\s+zone\.tab\s+', '', backzone, flags=re.MULTILINE).split('\n'):
        kind, *rest = line.split() or ['']
        if kind == 'Zone':
            inside, name = rest[0] in listed, rest[0]
        elif kind == 'Link':
            inside, name = rest[0] in listed, rest[1]
        elif kind == 'Rule':
            inside, name = True, None
        elif not line[:1].isspace():
            continue  # a comment or an empty line; an indented line goes on with the zone above it
        else:
            name = None
        if inside:
            kept.append(line)
            if name:
                own.add(name)

    def merged(line):
        link = re.match(r'Link\s+\S+\s+(\S+)', line)
        return link and link[1] in own
    return '\n'.join([line for line in main.split('\n') if not merged(line)] + kept) + '\n'


def clocks(path):
    """[(time, offset, name), ...] of a compiled zone file (RFC 9636), the changes of the summer-time flag alone left out."""
    with open(path, 'rb') as f:
        data = f.read()

    def counts(at):
        return struct.unpack('>6l', data[at + 20:at + 44])  # isut, isstd, leap, time, type, char
    isut, isstd, leap, times, types, chars = counts(0)
    at = 44 + times * 5 + types * 6 + chars + leap * 8 + isstd + isut  # the second block has 64-bit times
    _, _, _, times, types, chars = counts(at)
    at += 44
    when = struct.unpack(f'>{times}q', data[at:at + 8 * times])
    which = data[at + 8 * times:at + 9 * times]
    at += 9 * times
    names = data[at + 6 * types:at + 6 * types + chars]
    kinds = [struct.unpack('>lbB', data[at + 6 * i:at + 6 * i + 6]) for i in range(types)]
    kinds = [(off, names[start:names.index(b'\0', start)].decode('ascii')) for off, _, start in kinds]
    out = [(START, *kinds[0])]
    for t, i in zip(when, which):
        if t <= START / 100:
            out = [(START, *kinds[i])]
        elif kinds[i] != out[-1][1:]:
            out.append((t, *kinds[i]))
    return out


def offsets(rows):
    """[(time, offset), ...] of the rows of clocks(), the changes of name alone left out."""
    return [(t, off) for i, (t, off, _) in enumerate(rows) if not i or off != rows[i - 1][1]]


def mean_end(rows):
    """When the towns of a zone gave up the mean time of their own longitude, or None for a zone that never had it. The tz
    database calls that time LMT, but it also uses the name for the mean time of a capital that became the legal time of a
    whole country: Lagos from 1908, Lima from 1890, Lisbon in Sao Tome from 1884. So only the first LMT counts. A jump of
    exactly a day is a move of the date line (Alaska 1867, Manila 1844) and leaves the time of day alone."""
    _, first, name = rows[0]
    if name != 'LMT':
        return None
    return next((t for t, off, name in rows[1:] if name != 'LMT' or (off - first) % 86400), None)


def offset_at(changes, t):
    return [off for when, off in changes if when <= t][-1]


def compile_zones(text, folder):
    """{name: rows of clocks()} for tz source text."""
    source = folder + '.zi'
    with open(source, 'w', encoding='utf-8') as f:
        f.write(text)
    subprocess.run(['zic', '-b', 'fat', '-d', folder, source], check=True)
    return {os.path.relpath(os.path.join(base, name), folder): clocks(os.path.join(base, name))
            for base, _, names in os.walk(folder) for name in names}


# The legal time of Portugal from 1884 was the mean time of Lisbon. The tz source has that as a second line of its own, but with
# the name and the offset of the line before, so the compiled zone does not show the change. Another name brings it out.
LISBON = re.compile(r'(\nZone\s+Europe/Lisbon\s+-0:36:45\s+-\s+LMT\s+1884\n\s+-0:36:45\s+-\s+)LMT(?=\s+1912 )')


def build():
    with urllib.request.urlopen(URL) as answer:
        packed = answer.read()
    found = hashlib.sha256(packed).hexdigest()
    if found != SHA256:
        raise SystemExit(f'{URL} has the SHA-256 {found}, not the one in this script. For a new release, check its signature (.asc) and set SHA256.')
    with tarfile.open(fileobj=io.BytesIO(packed)) as tar:
        text = {name: tar.extractfile(name).read().decode('utf-8') for name in (*FILES, 'backzone', 'zone.tab')}
    main, lines = LISBON.subn(r'\1LisMT', '\n'.join(text[name] for name in FILES))
    if lines != 1:
        raise SystemExit('The lines of Europe/Lisbon in the tz source have changed. Look at them, then at LISBON in this script.')
    listed = {line.split('\t')[2] for line in text['zone.tab'].split('\n') if line and line[0] != '#'}
    with tempfile.TemporaryDirectory() as tmp:
        now = compile_zones(main, os.path.join(tmp, 'main'))
        full = compile_zones(with_backzone(main, text['backzone'], listed), os.path.join(tmp, 'full'))
    zones, old, mean = {}, [], {}
    for name in sorted(full):
        end = mean_end(full[name])
        if end is not None:
            mean.setdefault(end, []).append(name)
        ours, theirs = offsets(full[name]), offsets(now.get(name, []))
        if not theirs or ours == theirs:
            continue
        times = sorted({t for t, _ in ours + theirs})
        last = max(t for t in times if offset_at(ours, t) != offset_at(theirs, t))
        later = [t for t in times if t > last]
        if not later:
            raise SystemExit(f'{name}: the two builds never agree again, so there is no end to write down.')
        row = [later[0], ours[0][1]] + [x for change in ours[1:] if change[0] < later[0] for x in change]
        if row not in old:
            old.append(row)
        zones[name] = old.index(row)
    head = json.dumps({'tz': RELEASE, 'zones': zones}, separators=(',', ':'))[:-1]

    def lines_of(rows):
        return '[\n' + ',\n'.join(json.dumps(row, separators=(',', ':')) for row in rows) + '\n]'
    return head + ',"old":' + lines_of(old) + ',"mean":' + lines_of([end, *names] for end, names in sorted(mean.items())) + '}\n'


if __name__ == '__main__':
    fresh = build()
    if '--check' in sys.argv[1:]:
        with open(OUT, encoding='utf-8') as f:
            if f.read() != fresh:
                sys.exit(f'{OUT} differs from a fresh build of tz {RELEASE}.')
        print('The file is the same as a fresh build.')
    else:
        with open(OUT, 'w', encoding='utf-8') as f:
            f.write(fresh)
        data = json.loads(fresh)
        print(f"Wrote {OUT}: {len(data['zones'])} names, {len(data['old'])} histories, {sum(len(row) - 1 for row in data['mean'])} names with mean time, {len(fresh)} bytes.")
