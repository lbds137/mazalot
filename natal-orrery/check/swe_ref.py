"""Reference values from Swiss Ephemeris for checking the orrery engine.
Usage: swe_ref.py OUT.json  -> {jd_ut: {mean, true, intp, chiron, ast}} for dates 1900-2100 every 97 days, plus three fixed neutral dates (2000-01-01, 2010-06-21, 2024-04-08, 12:00 UT)."""
import json, sys, os
import swisseph as swe

swe.set_ephe_path(os.path.expanduser("~/.local/share/swisseph"))
F = swe.FLG_SWIEPH
out = {}
jds = [swe.julday(2000, 1, 1, 12), swe.julday(2010, 6, 21, 12), swe.julday(2024, 4, 8, 12)] + [swe.julday(1900, 1, 1, 0) + 97.3 * k for k in range(751)]
for jd in jds:
    row = {}
    for name, body in (("mean", swe.MEAN_APOG), ("true", swe.OSCU_APOG), ("intp", swe.INTP_APOG),
                       ("chiron", swe.CHIRON), ("ast", swe.AST_OFFSET + 1181)):
        try:
            row[name] = swe.calc_ut(jd, body, F)[0][0]
        except Exception as e:
            row[name] = None
    out[repr(jd)] = row
json.dump(out, open(sys.argv[1], "w"))
print(len(out), "dates;", out[repr(jds[0])])
