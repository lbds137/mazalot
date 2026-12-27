"""Heliacal risings and settings from Swiss Ephemeris for check/star-depth.js: 21 stars at nine latitudes, from January 2001.
Usage: swe_star_depth.py EPHE_DIR OUT.json
The output is not kept in the repo."""
import json
import sys
from concurrent.futures import ProcessPoolExecutor
from itertools import product

import swisseph as swe

EPHE, START = sys.argv[1], 2451910.5
STARS = ("Sirius Vega Aldebaran Spica Antares Regulus Alphecca Algol Capella Procyon Arcturus Betelgeuse Rigel Pollux "
         "Altair Deneb Fomalhaut Alcyone Bellatrix Castor Denebola").split()
LATITUDES = (-40, -25, -10, 10, 25, 30, 35, 45, 50)
AIR, OBSERVER = [1013.25, 15, 40, .25], [36, 1, 0, 1, 0, 0]


def dates(case):
    star, lat = case
    swe.set_ephe_path(EPHE)
    place = swe.fixstar2_ut(star, START, swe.FLG_SWIEPH | swe.FLG_EQUATORIAL)[0]
    out = []
    for kind, event in (("rise", swe.HELIACAL_RISING), ("set", swe.HELIACAL_SETTING)):
        try:
            jd = swe.heliacal_ut(START, [10, lat, 100], AIR, OBSERVER, star, event, swe.FLG_SWIEPH)[0]
        except swe.Error:   # a star that never sets, or never rises, has no such date
            continue
        out.append({"star": star, "mag": swe.fixstar2_mag(star)[0], "ra": place[0], "dec": place[1],
                    "lat": lat, "lng": 10, "k": kind, "jd": jd})
    return out


if __name__ == "__main__":
    with ProcessPoolExecutor(4) as pool:
        rows = [row for part in pool.map(dates, product(STARS, LATITUDES)) for row in part]
    with open(sys.argv[2], "w") as f:
        json.dump(rows, f)
    print(len(rows), "dates,", 2 * len(STARS) * len(LATITUDES) - len(rows), "cases skipped")
