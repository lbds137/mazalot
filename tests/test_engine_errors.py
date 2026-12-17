"""The engine's domain error: compute-time Swiss Ephemeris failures come out as
ChartError (a ValueError), never as raw swisseph internals; the construction seam
raises ChartError too and rejects polar Placidus/Koch up front. All data made up
(the repo's hard rule)."""
import json

import pytest
import swisseph as swe

import engine as E


def chart(lat=0.0, house="P"):
    return E.chart_from_args("T", "2000-01-01T12:00", lat, 0.0, house, "UTC")


def test_chart_error_is_a_value_error():
    """Printers and MCP callers catch ValueError; ChartError must be one."""
    assert issubclass(E.ChartError, ValueError)


def raw_chart(lat=80.0, house="P"):
    """A Chart built directly, bypassing the seam — the backstop's domain."""
    return E.Chart(name="T", birth_ut=(2000, 1, 1, 12.0), lat=lat, lon=0.0, house_system=house)


def test_polar_backstop_for_raw_charts():
    """The seam rejects polar Placidus/Koch before construction, but raw Charts bypass
    it; natal_chart and natal_points keep the TASK-4 wrap so a compute-time houses
    failure still surfaces as ChartError naming the call."""
    with pytest.raises(E.ChartError, match=r"Computing houses \(Placidus\) at latitude 80.0"):
        E.natal_chart(raw_chart())
    with pytest.raises(E.ChartError, match="Computing houses"):
        E.natal_points(raw_chart(-80.0))


def test_polar_koch_backstop_same_shape():
    with pytest.raises(E.ChartError, match="Computing houses \\(Koch\\)"):
        E.natal_chart(raw_chart(80.0, "K"))


def test_equal_houses_work_at_the_pole():
    """Equal houses are defined everywhere — the wrapping must not over-reject."""
    nc = E.natal_chart(chart(89.0, "E"))
    assert len(nc.cusps) == 12


def test_position_wraps_out_of_range_jd():
    """A Julian day far outside the ephemeris range makes calc_ut raise swe.Error;
    the engine wraps it into a ChartError naming the call. A sane jd still
    computes (control — the Sun is ~280 degrees on 2000-01-01)."""
    with pytest.raises(E.ChartError, match="Computing the position of Sun"):
        E.position(1e9, swe.SUN)
    lon, _ = E.position(E.julday((2000, 1, 1, 12.0)), swe.SUN)
    assert 279 <= lon % 360 <= 281


def test_seam_raises_chart_error():
    with pytest.raises(E.ChartError, match="latitude"):
        E.chart_from_args("T", "2000-01-01T12:00", 95.0, 0.0)
    with pytest.raises(E.ChartError, match="Unsupported house system"):
        E.chart_from_args("T", "2000-01-01T12:00", 0.0, 0.0, "Q")


@pytest.mark.parametrize("house", ["P", "K", "Placidus", "koch"])
def test_seam_rejects_polar_houses(house):
    """Placidus and Koch are undefined above the polar circles; the seam rejects them
    before any calculation, by letter or by name."""
    with pytest.raises(E.ChartError, match=r"polar circles \(past 66\.55 degrees"):
        chart(80.0, house)


def test_seam_polar_message_names_the_alternatives():
    """The other seven systems all compute at polar latitudes (probed at 89.9), so the
    error names them instead of leaving the caller stuck."""
    with pytest.raises(E.ChartError) as e:
        chart(80.0)
    msg = str(e.value)
    assert "got 80.0" in msg
    for alt_name in ("Porphyry", "Regiomontanus", "Campanus", "equal", "whole sign",
                     "Alcabitius", "topocentric"):
        assert alt_name in msg


@pytest.mark.parametrize("lat", [66.54, -66.54])
def test_seam_accepts_below_the_polar_circles(lat):
    """swe.houses starts failing between 66.555 and 66.562 (bisected); 66.54 stays
    accepted, both hemispheres."""
    assert chart(lat).lat == lat


@pytest.mark.parametrize("lat", [66.6, -66.6])
def test_seam_rejects_above_the_polar_circles(lat):
    with pytest.raises(E.ChartError, match="houses are undefined"):
        chart(lat)


def test_seam_polar_rejection_is_system_specific():
    """Not an over-rejection: other systems construct fine at polar latitudes."""
    assert chart(80.0, "E").house_system == "E"


def test_seam_polar_limit_follows_obliquity():
    """The failure edge is 90 degrees minus the true obliquity, which drifts with the
    date: latitude 66.5 sits above the limit for a year-1000 chart but below it for
    year 2000."""
    with pytest.raises(E.ChartError, match="polar circles"):
        E.chart_from_args("T", "1000-06-01T12:00", 66.5, 0.0, "P")
    assert E.chart_from_args("T", "2000-06-01T12:00", 66.5, 0.0, "P").lat == 66.5


def test_hora_rejects_polar_night():
    """Inside the Arctic Circle in winter the Sun never rises; the planetary hour has
    no answer and must say so (all fixture data made up)."""
    c = chart(70.0, "E")
    with pytest.raises(E.ChartError, match="never rises.*polar night"):
        E.hora(c, (2026, 12, 21, 12.0))


def test_hora_rejects_midnight_sun():
    """Midsummer inside the Arctic Circle the Sun never sets — rise_trans's own
    circumpolar flag is not trusted for this (it fires late and its grazing band
    returns garbage); the geometry pre-check answers first."""
    c = chart(70.0, "E")
    with pytest.raises(E.ChartError, match="never sets.*midnight sun"):
        E.hora(c, (2026, 6, 21, 12.0))


def test_hora_checks_rise_trans_failure_flag(monkeypatch):
    """rise_trans signals 'no event' by returning a negative flag with a zero jd
    instead of raising; hora must not read the zero as a time."""
    def no_event(start, body, kind, geo):
        return -2, [0.0]
    monkeypatch.setattr(swe, "rise_trans", no_event)
    c = chart(0.0)
    with pytest.raises(E.ChartError, match="No sunrise or sunset found"):
        E.hora(c, (2026, 6, 21, 12.0))


def test_hora_rejects_implausible_rise_trans(monkeypatch):
    """rise_trans's grazing band near a solstice can 'succeed' with garbage — without
    this guard a June birth at 66N produced the Mars day ruler and an hour number in
    the millions."""
    garbage = swe.julday(2026, 1, 1, 12.0) + 500.0

    def wrong(start, body, kind, geo):
        return 0, [garbage]
    monkeypatch.setattr(swe, "rise_trans", wrong)
    c = chart(66.2, "E")
    with pytest.raises(E.ChartError, match="implausible sunrise or sunset"):
        E.hora(c, (2026, 6, 21, 12.0))


def test_hora_works_below_the_grazing_band():
    """The control the garbage bug broke: at 65N on the June solstice (a Sunday in
    2026) the day ruler is the Sun, not whatever rise_trans hallucinated."""
    day, hour = E.hora(chart(65.0, "E"), (2026, 6, 21, 12.0))
    assert day == "Sun"
    assert hour == "Jupiter"


def test_hora_works_in_the_southern_winter_band():
    """The mirror band must not over-reject: 66.2S on the June solstice is southern
    winter — a short, ordinary day with a real rise and set."""
    day, hour = E.hora(chart(-66.2, "E"), (2026, 6, 21, 12.0))
    assert day == "Sun"
    assert hour in E.CHALDEAN


def test_load_chart_wraps_as_chart_error(tmp_path):
    raw = {"name": "T", "datetime_utc": "2000-01-01T12:00", "lat": 95.0, "lon": 0.0}
    p = tmp_path / "chart.json"
    p.write_text(json.dumps(raw), encoding="utf-8")
    with pytest.raises(E.ChartError, match="Cannot read chart file"):
        E.load_chart(str(p))


# the remaining compute-time wraps, pinned by monkeypatch so no ephemeris is needed:
# a raising Swiss Ephemeris call must come out as ChartError naming the call

def test_hora_wraps_rise_trans(monkeypatch):
    """(TASK-8 tracks rise_trans's other failure mode: returning -2 with
    tret[0] == 0.0 for a circumpolar sun, which raises nothing.)"""
    def boom(*args):
        raise swe.Error("circumpolar")
    monkeypatch.setattr(swe, "rise_trans", boom)
    with pytest.raises(E.ChartError, match="Finding a sunrise or sunset"):
        E.hora(chart(0.0), (2000, 1, 1, 12.0))


def test_sky_data_wraps_fixstar2_ut(monkeypatch):
    def boom(*args):
        raise swe.Error("no star file")
    monkeypatch.setattr(swe, "fixstar2_ut", boom)
    with pytest.raises(E.ChartError, match="Reading Algol's position"):
        E.sky_data(chart(0.0))


def test_sky_data_wraps_azalt(monkeypatch):
    """azalt runs after the star read, so fixstar2_ut is faked to isolate the
    altitude wrap (and keep the test ephemeris-free)."""
    fake_star = ([49.5, 10.0, 0.0], 0)
    monkeypatch.setattr(swe, "fixstar2_ut", lambda *args: fake_star)

    def boom(*args):
        raise swe.Error("no horizon")
    monkeypatch.setattr(swe, "azalt", boom)
    with pytest.raises(E.ChartError, match="Computing an altitude"):
        E.sky_data(chart(0.0))
