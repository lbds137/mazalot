"""eclipses() against the real 2026-2028 sky. The expected events are the real
eclipses of those years — Feb 6 annular and Aug 2 total solar in 2027, a rare year
of three penumbral lunars with no umbral one, the Dec 31 2028 total lunar — with
times pinned to Swiss Ephemeris's own answers within a two-hour tolerance, so an SE
version bump cannot redden the suite while a wrong kind, type or date still fails.
All coordinates are bare city-style points; no chart data. Runs wherever the
ephemeris files are fetched (the wrapper and .claude/cloud/setup.sh both do it);
skips, with the reason named, where they are not."""
import os

import pytest

import engine as E

HAS_EPHE = E.ephe_ready()

EPHE_REASON = ("ephemeris files missing from ~/.local/share/swisseph (seas_18.se1): "
               "run ./transits once, its first step fetches them")

if os.environ.get("MAZALOT_EPHE_REQUIRED") == "1":
    # The cloud run: .claude/cloud/setup.sh guarantees these files, so a skipped
    # tier would hide a broken setup behind a green rc. Fail collection instead.
    if not HAS_EPHE:
        pytest.fail(EPHE_REASON + " MAZALOT_EPHE_REQUIRED=1 forbids skipping.")
else:
    pytestmark = pytest.mark.skipif(not HAS_EPHE, reason=EPHE_REASON)

LONDON = (0.0, 51.5, 0.0)   # bare coordinates, no chart data


def test_2027_eclipses_types_and_times():
    evs = E.eclipses(E.julday((2027, 1, 1, 0)), 365)
    got = [(E.date_of(e.jd), e.kind, e.type) for e in evs]
    assert got == [
        ("2027-02-06", "solar", "annular"),
        ("2027-02-20", "lunar", "penumbral"),
        ("2027-07-18", "lunar", "penumbral"),
        ("2027-08-02", "solar", "total"),
        ("2027-08-17", "lunar", "penumbral"),
    ]
    probed = ((2027, 2, 6, 15.9941), (2027, 2, 20, 23.2147), (2027, 7, 18, 16.0501),
              (2027, 8, 2, 10.1115), (2027, 8, 17, 7.2309))
    for e, ut in zip(evs, probed):
        assert abs(e.jd - E.julday(ut)) < 2 / 24


def test_max_longitudes_sit_on_the_luminaries():
    # at a solar maximum the Moon stands on the Sun; at a lunar one, opposite it.
    # dist() on |diff| because diff() is signed: an opposition comes back as -180+x.
    # The lunar pin stays wide: greatest eclipse is not exact opposition — the Moon's
    # latitude offsets the longitude (≤0.14° measured on 2027's three penumbraals).
    for e in E.eclipses(E.julday((2027, 1, 1, 0)), 365):
        d = abs(E.diff(e.moon_lon, e.sun_lon))
        assert d == pytest.approx(0.0 if e.kind == "solar" else 180.0,
                                  abs=0.1 if e.kind == "solar" else 2.0)


def test_penumbral_only_year_shape():
    # 2027 has no umbral lunar: every lunar event is penumbral-only, its span
    # bracketing the maximum
    for e in (x for x in E.eclipses(E.julday((2027, 1, 1, 0)), 365) if x.kind == "lunar"):
        assert e.type == "penumbral"
        assert e.partial == (0.0, 0.0) and e.totality == (0.0, 0.0)
        assert 0 < e.penumbral[0] < e.jd < e.penumbral[1]


def test_umbral_lunar_phases_bracket_the_max():
    # the Dec 31 2028 total lunar: probed partial 15.13-18.61, totality 16.27-17.46 UT
    evs = E.eclipses(E.julday((2028, 12, 15, 0)), 20)
    (e,) = [x for x in evs if x.kind == "lunar"]
    assert (E.date_of(e.jd), e.type) == ("2028-12-31", "total")
    assert abs(e.partial[0] - E.julday((2028, 12, 31, 15.1282))) < 2 / 24
    assert abs(e.partial[1] - E.julday((2028, 12, 31, 18.6095))) < 2 / 24
    assert e.partial[0] < e.totality[0] < e.jd < e.totality[1] < e.partial[1] < e.penumbral[1]


def test_local_solar_visibility_london():
    evs = E.eclipses(E.julday((2027, 1, 1, 0)), 365, geo=LONDON)
    by_date = {E.date_of(e.jd): e for e in evs}
    aug = by_date["2027-08-02"]   # the total path crosses Spain; London sees a big partial
    assert aug.local is not None
    assert aug.local.tot_begin == 0.0 and aug.local.tot_end == 0.0
    assert abs(aug.local.max - E.julday((2027, 8, 2, 9.0042))) < 0.1
    assert 0.45 < aug.local.magnitude < 0.60
    assert 0 < aug.local.begin < aug.local.max < aug.local.end
    assert 30 < aug.local.alt_max < 50
    feb = by_date["2027-02-06"]   # the annular is Antarctic; nothing observable from London
    assert feb.local is None


def test_local_lunar_moonset_mid_eclipse():
    evs = E.eclipses(E.julday((2026, 8, 1, 0)), 31, geo=LONDON)
    (e,) = [x for x in evs if x.kind == "lunar"]
    assert (E.date_of(e.jd), e.type) == ("2026-08-28", "partial")
    assert e.totality == (0.0, 0.0) and 0 < e.partial[0] < e.jd < e.partial[1]
    loc = e.local
    assert loc is not None
    assert loc.set > loc.max       # probed: the Moon sets mid-partial in London
    assert loc.end == 0.0          # so the partial's end stayed below the horizon


def test_without_geo_no_local_data():
    for e in E.eclipses(E.julday((2027, 1, 1, 0)), 365):
        assert e.local is None


def test_window_caps_apply():
    with pytest.raises(E.ChartError):
        E.eclipses(E.julday((2027, 1, 1, 0)), 0)
    with pytest.raises(E.ChartError):
        E.eclipses(E.julday((2027, 1, 1, 0)), E.MAX_SCAN_DAYS + 1)
