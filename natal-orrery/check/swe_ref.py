"""Reference values from Swiss Ephemeris for checking the orrery engine.
Usage: swe_ref.py OUT.json  -> {jd_ut: {mean, true, intp, perg, chiron, ast}} for dates 1900-2100 every 97.3 days, plus three fixed neutral dates (2000-01-01, 2010-06-21, 2024-04-08, 12:00 UT)."""
import json, sys, os
import swisseph as swe

swe.set_ephe_path(os.path.expanduser("~/.local/share/swisseph"))
F = swe.FLG_SWIEPH
out = {}
jds = [swe.julday(2000, 1, 1, 12), swe.julday(2010, 6, 21, 12), swe.julday(2024, 4, 8, 12)] + [swe.julday(1900, 1, 1, 0) + 97.3 * k for k in range(751)]
for jd in jds:
    row = {}
    for name, body in (("mean", swe.MEAN_APOG), ("true", swe.OSCU_APOG), ("intp", swe.INTP_APOG), ("perg", swe.INTP_PERG),
                       ("chiron", swe.CHIRON), ("ast", swe.AST_OFFSET + 1181)):
        try:
            xx, flag = swe.calc_ut(jd, body, F)
            if not flag & swe.FLG_SWIEPH:
                sys.exit("jd %s %s: Swiss files missing, Swiss fell back to Moshier (flag %d)" % (jd, name, flag))
            row[name] = xx[0]
        except swe.Error as e:
            print("jd %s %s: %s" % (jd, name, e), file=sys.stderr)
            row[name] = None
    out[repr(jd)] = row
with open(sys.argv[1], "w") as f:
    json.dump(out, f)
print(len(out), "dates;", out[repr(jds[0])])
