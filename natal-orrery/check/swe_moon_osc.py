"""Does the eccentricity-vector formula on Swiss's own Moon state reproduce Swiss OSCU_APOG? Prints max/mean error in arcmin."""
import math, os, sys, swisseph as swe
swe.set_ephe_path(os.path.expanduser("~/.local/share/swisseph"))
mu = (398600.4418 + 4902.800066) * 86400**2 / 149597870.7**3
errs = []
for k in range(751):
    jd = swe.julday(1900, 1, 1, 0) + 97.3 * k
    (x, y, z, vx, vy, vz), moon_flag = swe.calc_ut(jd, swe.MOON, swe.FLG_SWIEPH | swe.FLG_SPEED | swe.FLG_XYZ | swe.FLG_TRUEPOS)
    r = math.hypot(x, y, z); v2 = vx*vx + vy*vy + vz*vz; rv = x*vx + y*vy + z*vz; kk = (v2 - mu / r) / mu
    lon = (math.degrees(math.atan2(kk*y - rv*vy/mu, kk*x - rv*vx/mu)) + 180) % 360
    (ref, *_), apog_flag = swe.calc_ut(jd, swe.OSCU_APOG, swe.FLG_SWIEPH)
    for name, flag in (("Moon", moon_flag), ("true apogee", apog_flag)):
        if not flag & swe.FLG_SWIEPH:
            sys.exit("jd %s %s: Swiss files missing, Swiss fell back to Moshier (flag %d)" % (jd, name, flag))
    errs.append(abs((lon - ref + 540) % 360 - 180) * 60)
print("max %.2f' mean %.2f'" % (max(errs), sum(errs) / len(errs)))
