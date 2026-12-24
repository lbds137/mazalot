"""Reference house cusps from Swiss Ephemeris for check/houses.js, at made-up moments and places.
Usage: swe_cusps.py OUT.json  -> [{t: [year, month, day, hour UT], lat, lng, c: {system: twelve cusps, tropical}}]"""
import json
import sys

import swisseph as swe

SYSTEMS = {"placidus": b"P", "whole": b"W", "equal": b"A", "porphyry": b"O", "koch": b"K", "regiomontanus": b"R", "campanus": b"C", "alcabitius": b"B"}
rows = []
for t in ((1990, 5, 15, 14.5), (2024, 4, 8, 3.25), (1932, 11, 2, 20.0)):
    for lat, lng in ((40.0, 25.0), (-33.0, -70.0), (60.0, 100.0)):
        rows.append({"t": t, "lat": lat, "lng": lng, "c": {n: [round(x, 4) for x in swe.houses(swe.julday(*t), lat, lng, k)[0]] for n, k in SYSTEMS.items()}})
with open(sys.argv[1], "w") as f:
    f.write("[\n" + ",\n".join(json.dumps(r) for r in rows) + "\n]\n")
