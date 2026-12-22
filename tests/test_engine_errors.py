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
    with pytest.raises(E.ChartError, match=r"polar circles \(past 66\.55\d degrees"):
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


def test_seam_polar_limit_display_floors(monkeypatch):
    """.2f rounds the limit up (66.5556 displays as 'past 66.56'),
    which can read above the latitude the check just rejected ('past 66.56 ... got
    66.5557'). The displayed limit floors to three decimals so it can never exceed
    the rejected latitude."""
    monkeypatch.setattr(E, "_true_obliquity", lambda jd: 23.4344)   # limit = 66.5556
    with pytest.raises(E.ChartError, match=r"past 66\.555 degrees .*got 66\.5557;"):
        E.chart_from_args("T", "2000-01-01T12:00", 66.5557, 0.0, "P", "UTC")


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


def test_seam_margin_sits_below_the_real_swisseph_edge():
    """The accept-side pin for the obliquity-following seam limit: the engine's own
    margin must leave room below swe.houses' true failure edge, so a latitude just
    under the limit still computes twelve cusps at a year-1000 moment. Called the
    way natal_chart calls it; natal_chart itself needs Chiron, whose asteroid file
    only covers 1800-2399."""
    jd = E.julday((1000, 6, 1, 12.0))
    lat = 90 - E._true_obliquity(jd) - E.POLAR_HOUSE_MARGIN - 0.005
    cusps, _ = E._swe("Computing houses", swe.houses, jd, lat, 0.0, b"P")
    assert len(cusps) == 12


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
    these guards a June birth at 66N produced the Mars day ruler and an hour number
    in the millions. The mock's events span nothing, tripping the span check."""
    monkeypatch.setattr(swe, "rise_trans", lambda *args: (0, [100.5]))
    c = chart(0.0, "E")
    with pytest.raises(E.ChartError, match="implausible sunrise or sunset"):
        E.hora(c, (2026, 6, 21, 12.0))


def test_hora_rejects_rise_set_far_from_the_chart(monkeypatch):
    """The guard's anchor: three events that agree with each other (every span inside
    1.2 days) but anchored 500 days from the chart moment must still be rejected —
    the hour math assumes rise <= jd < nxt."""
    def coherent_but_far(start, body, kind, geo):
        base = swe.julday(2026, 6, 21, 12.0) - 500.0
        if kind == swe.CALC_SET:
            return 0, [base + 0.33]
        if start < base + 0.1:          # the advance query from that rise: next rise far ahead
            return 0, [base + 501.0]
        if start < base + 1.0:          # the next-rise search from the sunset
            return 0, [base + 1.1]
        return 0, [base]                # the first rise search from jd - 1

    monkeypatch.setattr(swe, "rise_trans", coherent_but_far)
    c = chart(0.0, "E")
    with pytest.raises(E.ChartError, match="implausible sunrise or sunset"):
        E.hora(c, (2026, 6, 21, 12.0))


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


def test_birth_sensitivity_survives_a_circumpolar_hora(monkeypatch):
    """A chart the seam accepts can still have no planetary hour (70N in December,
    Equal houses, is a valid chart): birth_sensitivity hands the printers None for
    the rulers instead of aborting the report. natal_chart is faked so the pin stays
    ephemeris-free; the real path runs in the smoke tier."""
    def circumpolar(c, ut):
        raise E.CircumpolarError("The Sun never rises at latitude 70.0 on this date "
                                 "(polar night); the planetary hour has no answer here.")
    monkeypatch.setattr(E, "hora", circumpolar)
    pts = [("Ascendant", 0.0)] + [(n, 0.0) for n, _ in E.POINTS]
    monkeypatch.setattr(E, "natal_chart", lambda c: E.NatalChart(0.0, (), pts, 0.0))
    b = E.birth_sensitivity(chart(70.0, "E"), (2026, 12, 21, 12.0))
    assert b.day_ruler is None
    assert b.hour_ruler is None
    assert b.hora_note is None
    assert isinstance(b.yogas, list)  # the rest of the row is intact


def test_birth_sensitivity_carries_a_non_circumpolar_failure_as_a_note(monkeypatch):
    """A plain ChartError from hora (a missing ephemeris file, say) must neither
    abort the row nor read as an astronomical claim: the rulers come back None
    and the reason rides in hora_note for the printers to show."""
    def broken(c, ut):
        raise E.ChartError("Finding a sunrise or sunset failed: ephemeris file missing.")
    monkeypatch.setattr(E, "hora", broken)
    pts = [("Ascendant", 0.0)] + [(n, 0.0) for n, _ in E.POINTS]
    monkeypatch.setattr(E, "natal_chart", lambda c: E.NatalChart(0.0, (), pts, 0.0))
    b = E.birth_sensitivity(chart(0.0, "E"), (2026, 12, 21, 12.0))
    assert b.day_ruler is None and b.hour_ruler is None
    assert "ephemeris file missing" in b.hora_note
    assert isinstance(b.yogas, list)  # the rest of the row is intact


def test_a_missing_ephemeris_file_becomes_a_note_not_a_crash(monkeypatch):
    """The grazing band takes the real path — the Sun rises and sets, so the
    geometric pre-check passes and rise_trans runs; when it demands the wide-range
    files and raises, the wrapped ChartError reaches the caller as a note, not a
    crash. The rise/set search itself is not faked away."""
    monkeypatch.setattr(E, "position", lambda jd, body: (0.0, 0.0))
    def boom(*args):
        raise swe.Error("file missing: seplm48")
    monkeypatch.setattr(swe, "rise_trans", boom)
    pts = [("Ascendant", 0.0)] + [(n, 0.0) for n, _ in E.POINTS]
    monkeypatch.setattr(E, "natal_chart", lambda c: E.NatalChart(0.0, (), pts, 0.0))
    b = E.birth_sensitivity(chart(0.0, "E"), (2026, 12, 21, 12.0))
    assert b.day_ruler is None and b.hour_ruler is None
    assert "seplm48" in b.hora_note


def test_rulers_passes_through_notes_and_downlabels_only_circumpolar(monkeypatch):
    """Both printers' hour seam, pinned directly on all three paths: a normal hora
    answer passes through untouched, the circumpolar family answers (None, None, None),
    and any other ChartError answers (None, None, reason). A direct pin on the seam
    stops either caller drifting back to an inline except ChartError."""
    c = chart(0.0, "E")

    def working(chart, ut):
        return "Moon", "Saturn"

    def circumpolar(chart, ut):
        raise E.CircumpolarError("polar night")

    def broken(chart, ut):
        raise E.ChartError("Finding a sunrise or sunset failed: ephemeris file missing.")

    monkeypatch.setattr(E, "hora", working)
    assert E._rulers(c, (2026, 12, 21, 12.0)) == ("Moon", "Saturn", None)
    monkeypatch.setattr(E, "hora", circumpolar)
    assert E._rulers(c, (2026, 12, 21, 12.0)) == (None, None, None)
    monkeypatch.setattr(E, "hora", broken)
    day, hour, note = E._rulers(c, (2026, 12, 21, 12.0))
    assert day is None and hour is None
    assert "ephemeris file missing" in note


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


@pytest.mark.parametrize("venus_read", [1, 2, 3],
                         ids=["the planet list", "the conjunction walk", "the superior check"])
def test_sky_data_raises_on_moshier_fallback(monkeypatch, venus_read):
    """calc_ut falling back to Swiss Ephemeris's built-in Moshier ephemeris (retflag
    without FLG_SWIEPH) raises ChartError out of sky_data like it does out of
    position(). sky_data reads Venus at three places; the fallback starts at each in
    turn, so each is pinned on its own (the fake sky puts every body at one longitude,
    so the walk back to the conjunction stops on its first look)."""
    fake_star = ([49.5, 10.0, 0.0], 0)
    monkeypatch.setattr(swe, "fixstar2_ut", lambda *args: fake_star)
    monkeypatch.setattr(E, "hora", lambda chart, ut: ("Moon", "Saturn"))
    reads = []

    def fake_calc_ut(jd, body, flags=0):
        if body == swe.ECL_NUT:   # the obliquity read: needs no ephemeris, pass it through
            return (23.4, 0.0), 0
        if body == swe.VENUS:
            reads.append(jd)
        fell_back = body == swe.VENUS and len(reads) == venus_read
        return (10.0, 0.0, 1.0, 0.0, 0.0, 0.0), flags & ~swe.FLG_SWIEPH if fell_back else flags | swe.FLG_SWIEPH
    monkeypatch.setattr(swe, "calc_ut", fake_calc_ut)
    with pytest.raises(E.ChartError, match="Moshier"):
        E.sky_data(chart(0.0))
    assert len(reads) == venus_read
