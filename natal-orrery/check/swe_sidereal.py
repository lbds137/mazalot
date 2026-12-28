"""Sidereal reference values from Swiss Ephemeris for check/sidereal.js: made-up moments, no one's birth.
Usage: swe_sidereal.py OUT.json. Dates run over 1900 to 2050 (later, the length of the day is a guess and moves the Moon) and
are kept where nutation is large (over 12 arcseconds either way), since an ayanamsa that leaves it out is right by luck elsewhere."""
import json, os, sys
import swisseph as swe

swe.set_ephe_path(os.path.expanduser("~/.local/share/swisseph"))
F, LAT, LNG = swe.FLG_SWIEPH, 41.9, -87.6
S = F | swe.FLG_SIDEREAL
TNP = ("cupido", "hades", "zeus", "kronos", "apollon", "admetos", "vulkanus", "poseidon")
MODES = (("lahiri", swe.SIDM_LAHIRI), ("raman", swe.SIDM_RAMAN), ("kp", swe.SIDM_KRISHNAMURTI), ("ss", swe.SIDM_SURYASIDDHANTA), ("chitra", swe.SIDM_TRUE_CITRA))


def lon(jd, body, flags):
    xx, got = swe.calc_ut(jd, body, flags)
    if body < swe.FICT_OFFSET and not got & swe.FLG_SWIEPH:  # from there up are the Hamburg points, worked from orbital elements
        sys.exit("jd %s body %s: Swiss files missing, Swiss fell back to Moshier (flag %d). Nothing written." % (jd, body, got))
    return round(xx[0], 6)


rows = []
for k in range(560):
    jd = swe.julday(1900, 1, 1, 0) + 97.3 * k
    nut = swe.calc_ut(jd, swe.ECL_NUT)[0][2] * 3600
    if abs(nut) < 12 or k % 4:
        continue
    row = {"jd": round(jd, 4), "nut": round(nut, 2), "sun": {}}
    for name, mode in MODES:
        swe.set_sid_mode(mode)
        row["sun"][name] = lon(jd, swe.SUN, S)
    swe.set_sid_mode(swe.SIDM_LAHIRI)
    row["moon"], row["node"], row["lilith"] = (lon(jd, b, S) for b in (swe.MOON, swe.MEAN_NODE, swe.MEAN_APOG))
    row["nodeTrop"], row["lilithTrop"] = (lon(jd, b, F) for b in (swe.MEAN_NODE, swe.MEAN_APOG))
    row["tnp"] = {name: lon(jd, body, F) for body, name in enumerate(TNP, swe.FICT_OFFSET)}
    row["asc"] = round(swe.houses_ex(jd, LAT, LNG, b"W", swe.FLG_SIDEREAL)[1][0], 6)
    rows.append(row)
with open(sys.argv[1], "w") as f:
    json.dump({"lat": LAT, "lng": LNG, "rows": rows}, f)
print(len(rows), "moments, nutation", min(r["nut"] for r in rows), "to", max(r["nut"] for r in rows), "arcseconds")
