"""The one tier that touches Swiss Ephemeris for real: natal_chart on the made-up
example chart, and the CLIs run end to end. Runs wherever the ephemeris files are
fetched (the wrapper and .claude/cloud/setup.sh both do it); skips, with the reason
named, where they are not."""
import json
import os
from pathlib import Path

import pytest
import swisseph as swe

import eclipses
import engine as E
import natal
import transits
from conftest import EPHE_REASON as _SHARED_EPHE_REASON, fail_strict_missing

REPO = Path(__file__).resolve().parent.parent
EXAMPLE = REPO / "examples" / "chart.example.json"

_AST1_PATH = os.path.join(E.EPHE_PATH, "ast1", "se01181s.se1")
HAS_EPHE = E.ephe_ready() and os.path.exists(_AST1_PATH)

SMOKE_EPHE_EXTRA = (" The smoke tier additionally needs ast1/se01181s.se1"
                    " (asteroid 1181), which the shared gate does not cover.")
EPHE_REASON = _SHARED_EPHE_REASON + SMOKE_EPHE_EXTRA

if os.environ.get("MAZALOT_EPHE_REQUIRED") == "1":
    # The cloud run: .claude/cloud/setup.sh guarantees these files, so a skipped smoke
    # tier would hide a broken setup behind a green rc. Fail collection instead —
    # conftest's guard for the shared four-file gate, then the ast1 file the smoke
    # tier needs beyond it.
    fail_strict_missing()
    if not os.path.exists(_AST1_PATH):
        pytest.fail(EPHE_REASON + " MAZALOT_EPHE_REQUIRED=1 forbids skipping.")
else:
    pytestmark = pytest.mark.skipif(not HAS_EPHE, reason=EPHE_REASON)


# Charter: no person's chart data enters this repo. The example file is labelled
# made-up, and this pins that label so nobody swaps real data in.
def test_example_chart_is_labelled_madeup():
    chart = E.load_chart(str(EXAMPLE))
    assert "made-up" in chart.name


def test_natal_chart_structure():
    chart = E.load_chart(str(EXAMPLE))
    nc = E.natal_chart(chart)
    assert 23.0 < nc.ayan < 25.0                      # Lahiri, early 2000s
    assert len(nc.cusps) == 12
    assert nc.points[0][0] == "Ascendant" and nc.points[1][0] == "Midheaven"
    assert nc.cusps[0] == pytest.approx(dict(nc.points)["Ascendant"], abs=1e-6)
    names = [n for n, _ in nc.points]
    assert names.index("S.Node (mean)") == 14         # inserted after the 12 POINTS rows
    by_name = dict(nc.points)
    assert by_name["S.Node (mean)"] == pytest.approx((by_name["N.Node (mean)"] + 180) % 360)
    assert all(0.0 <= lon < 360.0 for lon in by_name.values())


def test_natal_chart_sid_matches_tropical_minus_ayan():
    chart = E.load_chart(str(EXAMPLE))
    nc = E.natal_chart(chart)
    for n, lon in nc.points:
        assert nc.sid[n] == pytest.approx((lon - nc.ayan) % 360, abs=1e-9)


def test_natal_chart_southern_koch():
    chart = E.Chart(name="S", birth_ut=(2001, 2, 3, 4.05), lat=-33.87, lon=151.21,
                    house_system="K")
    nc = E.natal_chart(chart)
    assert len(nc.cusps) == 12
    assert nc.cusps[0] == pytest.approx(dict(nc.points)["Ascendant"], abs=1e-6)


def test_position_sun_early_january():
    chart = E.load_chart(str(EXAMPLE))
    lon, speed = E.position(chart.jd, swe.SUN)
    assert 275.0 < lon < 285.0                        # the Sun, ~280° on 1 Jan
    assert 0.9 < speed < 1.1                          # about a degree a day, direct


def test_movers_names_match_natal_points():
    chart = E.load_chart(str(EXAMPLE))
    movers_names = {n for n, _ in E.movers(fast=True)}
    natal_names = {n for n, _ in E.natal_points(chart)}
    assert movers_names <= natal_names                # the transit comparison's contract
    assert "Lilith(true)" in natal_names - movers_names  # listed, but not tracked


def test_aspects_now_and_scan_sanity():
    chart = E.load_chart(str(EXAMPLE))
    natal = E.natal_points(chart)
    natal_names = {n for n, _ in natal}
    hits = E.aspects_now(chart.jd, E.movers(False), natal, orb=1.0)
    for hit in hits:
        assert hit.orb <= 1.0
        assert hit.natal in natal_names
        assert hit.aspect in {a for a, _ in E.ASPECTS}
    events = E.scan_events(chart.jd, E.movers(False), natal, days=5)
    for ev in events:
        assert chart.jd <= ev.jd <= chart.jd + 5
        assert ev.kind in ("exact", "station")


def test_natal_cli_end_to_end(capsys, monkeypatch):
    monkeypatch.setattr("sys.argv", ["natal", "--chart", str(EXAMPLE)])
    natal.main()
    out = capsys.readouterr().out
    for section in ("# Example (made-up data): every system side by side",
                    "## Jaimini chara karakas", "## Karakamsa",
                    "## Rahu, Ketu and serpent nakshatras", "## Gandanta",
                    "## Vimshottari dasha", "## At the nodal bendings",
                    "## Worship chart (D20)", "## Past-karma chart (D60)",
                    "## Liberation markers", "## The sky at birth",
                    "## What depends on the birth time"):
        assert section in out, f"natal output lost section {section!r}"


def test_transits_cli_end_to_end(capsys, monkeypatch):
    monkeypatch.setattr("sys.argv", ["transits", "--chart", str(EXAMPLE),
                                     "--date", "2026-06-01", "--days", "3", "--fast",
                                     "--tz", "UTC"])
    transits.main()
    out = capsys.readouterr().out
    assert "Transits for 2026-06-01 12:00 UTC" in out
    for section in ("Positions", "In orb now", "Exact hits and stations, next 3 days"):
        assert section in out, f"transits output lost section {section!r}"


def test_eclipses_cli_end_to_end(capsys, monkeypatch):
    monkeypatch.setattr("sys.argv", ["eclipses", "--chart", str(EXAMPLE),
                                     "--date", "2027-01-01", "--days", "365"])
    eclipses.main()
    out = capsys.readouterr().out
    assert "Eclipses from 2027-01-01 to 2028-01-01 (next 365 days)" in out
    assert "annular solar eclipse" in out and "total solar eclipse" in out
    assert "penumbral lunar eclipse" in out
    assert "not observable from the chart's place" in out   # the Feb 6 annular misses Greenwich
    assert "visible here: max" in out                        # the Aug 2 total is a big partial there
    assert "nakshatra" in out


# hora's real-ephemeris behaviour around the polar circles. All dates made up.

def test_hora_rejects_polar_night():
    """Inside the Arctic Circle in winter the Sun never rises; the planetary hour has
    no answer and must say so before rise_trans is even asked."""
    c = E.chart_from_args("T", "2026-12-21T12:00", 70.0, 0.0, "E", "UTC")
    with pytest.raises(E.ChartError, match="never rises.*polar night"):
        E.hora(c, (2026, 12, 21, 12.0))


def test_hora_rejects_midnight_sun():
    """Midsummer inside the Arctic Circle the Sun never sets — rise_trans's own
    circumpolar flag is not trusted for this (it fires late and its grazing band
    returns garbage); the geometry pre-check answers first."""
    c = E.chart_from_args("T", "2026-06-21T12:00", 70.0, 0.0, "E", "UTC")
    with pytest.raises(E.ChartError, match="never sets.*midnight sun"):
        E.hora(c, (2026, 6, 21, 12.0))


def test_hora_rejects_at_the_pole():
    """The horizon formula divides by cos(latitude), so the pole needs its own
    answer: the Sun there is permanently circumpolar."""
    c = E.chart_from_args("T", "2026-06-21T12:00", 90.0, 0.0, "E", "UTC")
    with pytest.raises(E.ChartError, match="At the pole"):
        E.hora(c, (2026, 6, 21, 12.0))


def test_hora_works_below_the_grazing_band():
    """The control the garbage bug broke: at 65N on the June solstice (a Sunday in
    2026) the day ruler is the Sun, not whatever rise_trans hallucinated."""
    c = E.chart_from_args("T", "2026-06-21T12:00", 65.0, 0.0, "E", "UTC")
    assert E.hora(c, (2026, 6, 21, 12.0)) == ("Sun", "Jupiter")


def test_hora_works_in_the_southern_winter_band():
    """The mirror band must not over-reject: 66.2S on the June solstice is southern
    winter — a short, ordinary day with a real rise and set."""
    c = E.chart_from_args("T", "2026-06-21T12:00", -66.2, 0.0, "E", "UTC")
    assert E.hora(c, (2026, 6, 21, 12.0)) == ("Sun", "Jupiter")


@pytest.mark.parametrize("place, when, lat, lon, tz, rulers, weekday", [
    # Wednesday noon in Tokyo: the Sun rose at 21h UT on Tuesday
    ("Tokyo", "2021-03-10T03:00", 35.7, 139.7, "Asia/Tokyo", ("Mercury", "Venus"), 2),
    # the same without a zone, or with the reports in another: the longitude gives the day
    ("Tokyo, no zone", "2021-03-10T03:00", 35.7, 139.7, "UTC", ("Mercury", "Venus"), 2),
    ("Tokyo, New York reports", "2021-03-10T03:00", 35.7, 139.7, "America/New_York", ("Mercury", "Venus"), 2),
    # Wednesday 20:00 in Los Angeles, already Thursday in UT, and Thursday 03:00, before sunrise
    ("Los Angeles", "2021-03-11T04:00", 34.0, -118.2, "America/Los_Angeles", ("Mercury", "Mercury"), 2),
    ("Los Angeles, no zone", "2021-03-11T04:00", 34.0, -118.2, "UTC", ("Mercury", "Mercury"), 2),
    ("Los Angeles, before sunrise", "2021-03-11T11:00", 34.0, -118.2, "America/Los_Angeles", ("Mercury", "Venus"), 3),
    # midnight itself belongs to the new calendar day
    ("Los Angeles, midnight", "2021-03-11T08:00", 34.0, -118.2, "America/Los_Angeles", ("Mercury", "Jupiter"), 3),
    # Wednesday noon on Kiritimati, whose longitude is on the American side of the date line
    ("Kiritimati", "2021-03-09T22:00", 1.9, -157.4, "Pacific/Kiritimati", ("Mercury", "Sun"), 2),
])
def test_the_planetary_day_is_the_weekday_of_the_place(place, when, lat, lon, tz, rulers, weekday):
    """The expected rulers are those of the orrery page (planetaryHours in natal-orrery/src/chart/chart.js)."""
    c = E.chart_from_args(place, when, lat, lon, "W", tz)
    assert E.hora(c, c.birth_ut) == rulers
    assert E.sky_data(c).civil_weekday == weekday


def test_hora_rejects_southern_polar_night():
    """The pre-check formula is symmetric: -70 in June is deep southern winter and
    must reject the same way the northern December case does."""
    c = E.chart_from_args("T", "2026-06-21T12:00", -70.0, 0.0, "E", "UTC")
    with pytest.raises(E.ChartError, match="polar night"):
        E.hora(c, (2026, 6, 21, 12.0))


def test_polar_precheck_answers_before_rise_trans(monkeypatch):
    """The geometric pre-check settles a circumpolar birth without ever asking
    rise_trans; if it did ask, the mock fails the test."""
    def explode(*args):
        raise AssertionError("rise_trans must not be called once the pre-check rejected")
    monkeypatch.setattr(swe, "rise_trans", explode)
    c = E.chart_from_args("T", "2026-12-21T12:00", 70.0, 0.0, "E", "UTC")
    with pytest.raises(E.ChartError, match="polar night"):
        E.hora(c, (2026, 12, 21, 12.0))


def test_natal_cli_survives_a_circumpolar_birth(capsys, tmp_path, monkeypatch):
    """The full report keeps its sections and marks the hour on a chart the seam
    accepts but whose planetary hour has no answer (70N in December, Equal houses);
    it must not die with a traceback."""
    chart_file = tmp_path / "circumpolar.json"
    chart_file.write_text(json.dumps({
        "name": "Made-up circumpolar birth", "datetime_utc": "2026-12-21T12:00",
        "lat": 70.0, "lon": 0.0, "house_system": "E", "tz": "UTC"}))
    monkeypatch.setattr("sys.argv", ["natal", "--chart", str(chart_file)])
    natal.main()
    out = capsys.readouterr().out
    for section in ("## The sky at birth", "## What depends on the birth time"):
        assert section in out, f"natal output lost section {section!r}"
    assert "circumpolar" in out
    assert "no hour (circumpolar)" in out
