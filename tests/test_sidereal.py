"""Sidereal places against Swiss Ephemeris's own (FLG_SIDEREAL), so the expected values do
not pass through the engine. The moments are made up and picked for a large nutation: an
ayanamsa that leaves nutation out is right by luck where it is near zero. Skips, with the
reason named, where the ephemeris files are not fetched."""
import pytest
import swisseph as swe

import engine as E
from conftest import gate_module

gate_module(globals())

FLAGS = swe.FLG_SWIEPH | swe.FLG_SIDEREAL
ARCSEC = 1 / 3600
# (moment in UT, the sign of nutation in longitude there)
MOMENTS = [((1927, 6, 1, 12.0), -1), ((1973, 6, 1, 12.0), 1), ((2001, 6, 1, 12.0), -1),
           ((2027, 6, 1, 12.0), 1)]


def nutation(jd):
    return swe.calc_ut(jd, swe.ECL_NUT)[0][2]


@pytest.mark.parametrize("moment, sign", MOMENTS)
def test_natal_sidereal_places_match_swiss_ephemeris(moment, sign):
    chart = E.Chart("Made up", moment, 41.0, -87.0, "P")
    assert nutation(chart.jd) * sign > 8 * ARCSEC      # large enough for the slip to show
    expected = {n: swe.calc_ut(chart.jd, b, FLAGS)[0][0] for n, b in E.POINTS}
    expected["S.Node (mean)"] = (expected["N.Node (mean)"] + 180) % 360
    ascmc = swe.houses_ex(chart.jd, chart.lat, chart.lon, b"P", FLAGS)[1]
    expected["Ascendant"], expected["Midheaven"] = ascmc[0], ascmc[1]
    sid = E.natal_chart(chart).sid
    assert set(sid) == set(expected)
    for name, lon in expected.items():
        assert abs(E.diff(sid[name], lon)) < 0.01 * ARCSEC, name


def test_ingresses_sit_on_swiss_ephemeris_sign_boundaries():
    moving = [(n, b) for n, b in E.movers(True) if n != "Moon"]
    events = E.ingresses(swe.julday(2027, 1, 1, 0.0), moving, 365)
    assert len(events) > 30
    ids = dict(moving)
    for ev in events:
        lon = swe.calc_ut(ev.jd, ids[ev.body], FLAGS)[0][0]
        boundary = 30.0 * (ev.from_sign if ev.retro else ev.to_sign)
        assert abs(E.diff(lon, boundary)) < 0.05 * ARCSEC, (ev.body, ev.jd)
