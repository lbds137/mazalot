"""Writes natal-orrery/optional/Natal_Orrery-asteroids.js from the Swiss Ephemeris.
Usage: python natal-orrery/build-asteroids.py [--check] [--out FILE]
  --check   write nothing; exit 1 if the file differs from a fresh build
Needs pyswisseph and the ephemeris files listed in optional/README.md, in ~/.local/share/swisseph or MAZALOT_EPHE_PATH.

For each body, `d` holds the apparent geocentric longitude in whole arcseconds: `start` is the first sample and `d` the
steps after it, as base64 little-endian int16. `h`, for the bodies drawn with an orbit, holds the true heliocentric
x, y, z the same way, in 1e-4 AU. Longitudes are sampled at UT and positions at TT."""
import base64
import json
import os
import struct
import sys

import swisseph as swe

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'optional', 'Natal_Orrery-asteroids.js')
T0, T_END = 2378496.5, 2488068.5  # 1800-01-01 to 2099-12-31
AST = swe.AST_OFFSET
# key, body, label, name, longitude step (days), then position step and orbital period (days) where an orbit is drawn
BODIES = [
    ('chiron', swe.CHIRON, 'Chiron', '2060 Chiron', 10, 60, 18167.4),
    ('ceres', swe.CERES, 'Ceres', '1 Ceres', 8, 30, 1681.6),
    ('pallas', swe.PALLAS, 'Pallas', '2 Pallas', 6, 30, 1686.5),
    ('juno', swe.JUNO, 'Juno', '3 Juno', 8, 30, 1593.9),
    ('vesta', swe.VESTA, 'Vesta', '4 Vesta', 8, 30, 1325.7),
    ('pholus', swe.PHOLUS, 'Pholus', '5145 Pholus', 10, 60, 33580),
    ('ast_lilith', AST + 1181, 'Lilith (1181)', '1181 Lilith', 8, 30, 1588.6),
    ('kaali', AST + 4227, 'Kaali (4227)', '4227 Kaali', 8, 30, 1353.6),
    ('hekate', AST + 100, 'Hekate (100)', '100 Hekate', 8, 30, 1989),
    ('eris', AST + 136199, 'Eris', '136199 Eris', 10, None, None),
    ('sedna', AST + 90377, 'Sedna', '90377 Sedna', 10, None, None),
    ('haumea', AST + 136108, 'Haumea', '136108 Haumea', 10, None, None),
    ('makemake', AST + 136472, 'Makemake', '136472 Makemake', 10, None, None),
    ('orcus', AST + 90482, 'Orcus', '90482 Orcus', 10, None, None),
    ('quaoar', AST + 50000, 'Quaoar', '50000 Quaoar', 10, None, None),
]
HEAD = '''/* Mazalot Orrery asteroid data: Chiron, Ceres, Pallas, Juno, Vesta, Pholus, 1181 Lilith, 4227 Kaali, 100 Hekate, and the dwarf planets and TNOs Eris, Sedna, Haumea, Makemake, Orcus and Quaoar, 1800-2099.
   Derived from the Swiss Ephemeris (Astrodienst AG). Licence: GNU AGPL 3.0 or later, or a Swiss Ephemeris commercial licence.
   Optional: load it into the Mazalot Orrery page with its "Load asteroid file" button. */
'''


def position(calc, t, body, flags=0):
    xx, used = calc(t, body, swe.FLG_SWIEPH | flags)
    # The planet file starts at T0 and a longitude needs the moment before (light time), so that one sample's Earth is the
    # library's built-in one, which differs by less than the rounding here.
    if not used & swe.FLG_SWIEPH and t != T0:
        sys.exit('body %d at %s: the Swiss files are missing and a fallback was used' % (body, t))
    return xx


def pack(steps):
    return base64.b64encode(struct.pack('<%dh' % len(steps), *steps)).decode('ascii')


def samples(step):
    return [T0 + i * step for i in range(int((T_END - T0) // step) + 1)]


def longitudes(body, step):
    v = [round(position(swe.calc_ut, t, body)[0] * 3600) for t in samples(step)]
    return {'start': v[0], 'n': len(v), 'd': pack([(b - a + 648000) % 1296000 - 648000 for a, b in zip(v, v[1:])])}


def orbit(body, step, period):
    flags = swe.FLG_HELCTR | swe.FLG_TRUEPOS | swe.FLG_XYZ
    p = [[round(c * 1e4) for c in position(swe.calc, t, body, flags)[:3]] for t in samples(step)]
    steps = [y - x for a, b in zip(p, p[1:]) for x, y in zip(a, b)]
    return {'step': step, 'start': p[0], 'n': len(p), 'period': period, 'd': pack(steps)}


def build():
    bodies = {}
    for key, body, label, name, step, hstep, period in BODIES:
        bodies[key] = {'label': label, 'name': name, 'step': step, **longitudes(body, step)}
        if hstep:
            bodies[key]['h'] = orbit(body, hstep, period)
    data = {
        'format': 'orrery-asteroids', 'version': 1, 't0': T0, 'tEnd': T_END,
        'unit': 'arcsec, apparent geocentric tropical ecliptic longitude of date',
        'license': 'AGPL-3.0-or-later (derived from the Swiss Ephemeris by Astrodienst AG; a commercial Swiss Ephemeris licence is the alternative)',
        'source': 'Swiss Ephemeris 2.10 files seas_18, se01181s, se04227s, se00100s, s136199s, se90377s, s136108s, s136472s, se90482s, se50000s, sepl_18; heliocentric positions from the same files',
        'bodies': bodies,
        'helioUnit': '1e-4 AU, heliocentric ecliptic x,y,z (true ecliptic and equinox of date), sampled from t0 every h.step days',
    }
    return HEAD + 'window.ORRERY_ASTEROIDS = ' + json.dumps(data, separators=(',', ':')) + ';\n'


def main(args):
    swe.set_ephe_path(os.environ.get('MAZALOT_EPHE_PATH') or os.path.expanduser('~/.local/share/swisseph'))
    out = args[args.index('--out') + 1] if '--out' in args else OUT
    try:
        text = build()
    except swe.Error as e:
        sys.exit('Swiss Ephemeris: %s' % e)
    if '--check' in args:
        with open(out, 'rb') as f:
            if os.path.islink(out) or f.read() != text.encode('utf-8'):
                sys.exit('%s differs from a fresh build: run natal-orrery/build-asteroids.py and commit the result' % out)
        print('asteroid data matches a fresh build')
        return
    with open(out, 'w', encoding='utf-8', newline='\n') as f:
        f.write(text)
    print('wrote', out, len(text), 'characters')


if __name__ == '__main__':
    main(sys.argv[1:])
