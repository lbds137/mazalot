"""eclipses() against the real 2026-2028 sky. The expected events are the real
eclipses of those years — Feb 6 annular and Aug 2 total solar in 2027, a rare year
of three penumbral lunars with no umbral one, the Dec 31 2028 total lunar — with
times pinned to Swiss Ephemeris's own answers within a two-hour tolerance, so an SE
version bump cannot redden the suite while a wrong kind, type or date still fails.
All coordinates are bare city-style points; no chart data. Runs wherever the
ephemeris files are fetched (the wrapper and .claude/cloud/setup.sh both do it);
skips, with the reason named, where they are not."""
import json
import re
from datetime import timezone
from pathlib import Path

import pytest

import eclipses
import engine as E
from conftest import gate_module

gate_module(globals())

LONDON = (0.0, 51.5, 0.0)   # bare coordinates, no chart data
PACIFIC = (-137.666, -0.632, 0.0)   # bare coordinates on the hybrid's central path, no chart data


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


def test_types_match_nasa_from_1800_to_2200():
    # the catalogue file is the outside source: copied from NASA's century tables, not from this code
    nasa = json.loads((Path(__file__).parent.parent / "natal-orrery" / "check" / "eclipse-types.json")
                      .read_text(encoding="utf-8"))
    names = {"A": "annular", "T": "total", "H": "annular-total", "P": "partial", "N": "penumbral"}
    catalogue = {(kind, (int(year), int(row[:2]), int(row[2:4]))): names[row[4]]
                 for kind, key in (("solar", "sol"), ("lunar", "lun"))
                 for year, rows in nasa[key].items() for row in rows.split()}
    start, end = E.julday((1800, 2, 1, 0)), E.julday((2201, 1, 1, 0))
    # a day in from each end: an eclipse next to 0h there can fall outside the scan by the difference of the clocks
    listed = {(kind, d) for kind, d in catalogue if start + 1 <= E.julday((*d, 12)) < end - 1}
    seen, wrong = set(), []
    while start < end:
        span = min(3650, end - start)
        for e in E.eclipses(start, span):
            # their clock and ours differ by up to minutes, so a maximum near 0h can carry the day before
            dates = [tuple(map(int, E.date_of(jd).split("-"))) for jd in (e.jd, e.jd - 0.25)]
            found = next(((e.kind, d) for d in dates if (e.kind, d) in catalogue), None)
            want = catalogue.get(found)
            if found:
                seen.add(found)
            if e.type != want:
                wrong.append((dates[0], e.kind, e.type, want))
        start += span
    assert len(listed) > 1800
    assert wrong == []
    assert listed - seen == set()   # none that NASA lists is missed


def test_no_totality_is_claimed_where_nasa_has_none():
    # 1948-05-09: Swiss Ephemeris finds a moment of totality on the path, NASA has it annular
    (ev,) = [e for e in E.eclipses(E.julday((1948, 5, 9, 0)), 2) if e.kind == "solar"]
    lon, lat = E.swe.sol_eclipse_where(ev.jd, E.swe.FLG_SWIEPH)[1][:2]
    assert E.eclipse_local(ev, (lon, lat, 0.0)).ltype == "annular"


def test_max_longitudes_sit_on_the_luminaries():
    # at a solar maximum the Moon stands on the Sun; at a lunar one, opposite it.
    # |diff| because diff() is signed: an opposition comes back as -180+x. The lunar
    # pin stays wide: greatest eclipse is not exact opposition — the Moon's
    # latitude offsets the longitude (≤0.14° measured on 2027's three penumbras).
    for e in E.eclipses(E.julday((2027, 1, 1, 0)), 365):
        d = abs(E.diff(e.moon_lon, e.sun_lon))
        assert d == pytest.approx(0.0 if e.kind == "solar" else 180.0,
                                  abs=0.1 if e.kind == "solar" else 0.5)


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


def test_hybrid_is_locally_total():
    # the annular-total hybrid: globally annular-total, but total at its central
    # point — the local type is decoded from the local search's flag, not taken
    # from the global one. This also pins the _SOLAR_TYPES bit ordering: an SE
    # version bump that changes the flag's bits redden here. The alt_max
    # tolerance is likewise self-sourced from the pinned search, so an SE bump
    # that shifts the maximum's altitude redden here too.
    evs = E.eclipses(E.julday((2031, 11, 1, 0)), 31, geo=PACIFIC)
    (e,) = [x for x in evs if x.kind == "solar"]
    assert (E.date_of(e.jd), e.type) == ("2031-11-14", "annular-total")
    assert e.local is not None
    assert e.local.ltype == "total"
    assert abs(e.local.tot_begin - E.julday((2031, 11, 14, 21 + 5 / 60))) < 10 / 1440
    assert abs(e.local.tot_end - E.julday((2031, 11, 14, 21 + 6 / 60))) < 10 / 1440
    assert e.local.magnitude == pytest.approx(1.006, abs=0.01)
    assert e.local.alt_max == pytest.approx(72, abs=3)


def test_moonset_partial_wording_end_to_end():
    # the London partial whose Moon sets mid-eclipse there, read through
    # the printer: a partial span, the moonset cut and the umbral magnitude, and
    # never a total span
    evs = E.eclipses(E.julday((2026, 8, 1, 0)), 31, geo=LONDON)
    (e,) = [x for x in evs if x.kind == "lunar"]
    line = eclipses.visibility(e, timezone.utc)
    assert "moonset" in line and "mid-eclipse" in line
    assert "partial" in line
    assert "umbral magnitude" in line
    assert re.search(r"\btotal \d{2}:\d{2}", line) is None


def test_without_geo_no_local_data():
    for e in E.eclipses(E.julday((2027, 1, 1, 0)), 365):
        assert e.local is None


def test_window_caps_apply():
    with pytest.raises(E.ChartError):
        E.eclipses(E.julday((2027, 1, 1, 0)), 0)
    with pytest.raises(E.ChartError):
        E.eclipses(E.julday((2027, 1, 1, 0)), E.MAX_SCAN_DAYS + 1)


INLAND = (16.4, 48.2, 0.0)   # bare coordinates, no chart data


def one_eclipse(day, kind, geo):
    (e,) = [x for x in E.eclipses(E.julday((*day, 0)), 3, geo=geo) if x.kind == kind]
    return e


def test_moonset_before_the_maximum_is_not_called_the_maximum():
    # 2025-03-14: a total eclipse of umbral magnitude 1.18, greatest at 06:59 UT (NASA); the Moon
    # sets here two minutes after the partial phase begins at 05:09
    e = one_eclipse((2025, 3, 13), "lunar", INLAND)
    assert e.type == "total" and abs(e.jd - E.julday((2025, 3, 14, 6 + 59 / 60))) < 2 / 1440
    assert e.local.max_at == "set" and e.local.max == e.local.set < e.partial[0] + 5 / 1440
    assert e.local.magnitude < 0.1 and e.local.end == e.local.tot_begin == e.local.tot_end == 0.0
    line = eclipses.visibility(e, timezone.utc)
    assert line.startswith("visible here: best at moonset 05:11 (the maximum is below the horizon), partial from 05:09, ")
    assert "total phase below the horizon" in line and "umbral magnitude 0.03 at moonset" in line
    assert "max 05" not in line and "08:4" not in line and "up at max" not in line


def test_sunset_before_the_maximum_cuts_the_last_contact():
    # 2026-08-12: the Sun sets here during the partial phase; the search still gives a last contact
    # at 19:03 UT, when the Sun is 8 degrees down
    e = one_eclipse((2026, 8, 11), "solar", INLAND)
    assert e.local.max_at == "set" and e.local.max == e.local.set
    assert e.local.begin > 0 and e.local.end == 0.0
    line = eclipses.visibility(e, timezone.utc)
    assert line.startswith("visible here: best at sunset 18:10 (the maximum is below the horizon), partial from 17:22, ")
    assert "19:0" not in line and "of the Sun's diameter covered at sunset" in line


def test_a_visible_maximum_is_still_the_maximum():
    e = one_eclipse((2025, 9, 6), "lunar", INLAND)   # the Moon rises before the maximum
    assert e.local.max_at == "" and abs(e.local.max - e.jd) < 1 / 1440
    line = eclipses.visibility(e, timezone.utc)
    assert "max 18:11" in line and "partial until 19:56" in line and "total 17:30–18:52" in line
    assert "moonrise 17:23 mid-eclipse" in line


@pytest.mark.parametrize("lat", [-35, 0, 48, 66])
def test_no_contact_is_given_while_the_body_is_down(lat):
    # the altitude is the judge, not the search's own flags; a degree of slack for refraction
    # and for the edge of the disc
    seen = cut = 0
    for lon in (-120, 0, 120):
        geo = (float(lon), float(lat), 0.0)
        for e in E.eclipses(E.julday((2024, 1, 1, 0)), 365 * 4, geo=geo):
            if e.local is None:
                continue
            body = E.swe.SUN if e.kind == "solar" else E.swe.MOON
            for t in (e.local.begin, e.local.tot_begin, e.local.max, e.local.tot_end, e.local.end):
                if t:
                    seen += 1
                    assert E.altitude(t, body, geo) > -1.0, (E.date_of(e.jd), e.kind, geo)
            if e.local.max_at:
                cut += 1
                assert e.local.max == getattr(e.local, e.local.max_at)
            elif e.kind == "lunar":   # the maximum of a lunar eclipse is the same moment everywhere
                assert abs(e.local.max - e.jd) < 1 / 1440
    assert seen > 20 and cut
