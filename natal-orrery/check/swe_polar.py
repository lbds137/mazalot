"""Reference values from Swiss Ephemeris for charts inside the polar circles, for check/houses.js, at made-up moments and places.
Usage: swe_polar.py OUT.json  -> [{t: [year, month, day, hour UT], lat, lng, asc, mc, sun: the Sun's altitude, c: {system: twelve cusps, tropical}}]
Placidus and Koch are undefined there. The other systems left out turn the Midheaven round in Swiss Ephemeris, where the page uses whole signs."""
import json
import sys

import swisseph as swe

SYSTEMS = {"whole": b"W", "equal": b"A", "porphyry": b"O", "alcabitius": b"B", "morinus": b"M"}
rows = []
for lat, lng in ((67.0, 25.0), (70.0, -150.0), (80.0, 15.0), (-70.0, 100.0)):
    for i in range(10):
        month, hour = 1 + (i * 5) % 12, round((i * 6.7 + lat / 10) % 24, 2)
        jd, cusps = swe.julday(1950 + 7 * i, month, 15, hour), {}
        for name, key in SYSTEMS.items():
            c, ascmc = swe.houses(jd, lat, lng, key)
            cusps[name] = [round(x, 4) for x in c]
        sun = swe.calc_ut(jd, swe.SUN, swe.FLG_MOSEPH)[0]
        altitude = swe.azalt(jd, swe.ECL2HOR, (lng, lat, 0), 0, 0, (sun[0], sun[1], 1.0))[1]
        rows.append({"t": [1950 + 7 * i, month, 15, hour], "lat": lat, "lng": lng, "asc": round(ascmc[0], 4), "mc": round(ascmc[1], 4), "sun": round(altitude, 3), "c": cusps})
with open(sys.argv[1], "w") as f:
    f.write("[\n" + ",\n".join(json.dumps(r) for r in rows) + "\n]\n")
