"""Aspect geometry, the event scan and the planetary hour, with the ephemeris faked
out: engine.position (and, for hora, the swe rise/set calls) are patched, so these
test the logic on longitudes we chose, not on today's sky."""
import pytest
import swisseph as swe

import engine as E

CHART = E.Chart(name="T", birth_ut=(2000, 1, 1, 12.0), lat=51.5, lon=0.0, house_system="P")


def patch_positions(monkeypatch, overrides):
    """position(jd, body) reads from `overrides` (body id -> (lon, speed)); every other
    body sits at 200° moving slowly direct, where it aspected nothing in these tests."""
    def fake_position(jd, body):
        return overrides.get(body, (200.0, 0.05))
    monkeypatch.setattr(E, "position", fake_position)


def test_aspects_now_hits_exact_square(monkeypatch):
    moving = [(n, b) for n, b in E.movers(True) if n == "Jupiter"]
    patch_positions(monkeypatch, {dict(moving)["Jupiter"]: (88.0, 0.5)})
    hits = E.aspects_now(2460000.0, moving, [("Sun", 178.0)], orb=1.0)
    assert len(hits) == 1
    hit = hits[0]
    assert (hit.mover, hit.aspect, hit.natal) == ("Jupiter", "sqr", "Sun")
    assert hit.orb == pytest.approx(0.0, abs=1e-9)
    assert hit.applying is False and hit.retro is False


def test_aspects_now_conjunction_counted_once(monkeypatch):
    moving = [(n, b) for n, b in E.movers(True) if n == "Venus"]
    patch_positions(monkeypatch, {dict(moving)["Venus"]: (100.0, 0.2)})
    hits = E.aspects_now(2460000.0, moving, [("Moon", 100.0)], orb=0.5)
    assert len(hits) == 1
    assert hits[0].aspect == "conj"


def test_aspects_now_retrograde_applying(monkeypatch):
    moving = [(n, b) for n, b in E.movers(True) if n == "Mars"]
    patch_positions(monkeypatch, {dict(moving)["Mars"]: (92.0, -0.3)})
    hits = E.aspects_now(2460000.0, moving, [("Sun", 90.0)], orb=2.5)
    assert len(hits) == 1
    assert hits[0].applying is True   # 2° past exact, moving backwards toward it
    assert hits[0].retro is True


def test_scan_events_exact_crossing(monkeypatch):
    jd0 = 2460000.0

    def fake_position(t, body):
        if body == swe.MARS:
            return 104.0 - (t - jd0) * 20.0, -20.0   # crosses 95° at t = jd0 + 0.45
        return 999.0, 0.1

    monkeypatch.setattr(E, "position", fake_position)
    events = E.scan_events(jd0, [("Mars", swe.MARS)], [("Sun", 95.0)], days=1)
    assert len(events) == 1
    ev = events[0]
    assert ev.kind == "exact"
    assert (ev.body, ev.aspect, ev.natal, ev.natal_lon) == ("Mars", "conj", "Sun", 95.0)
    assert ev.jd == pytest.approx(jd0 + 0.45, abs=1e-6)
    assert ev.retro is True


def test_scan_events_station(monkeypatch):
    jd0 = 2460000.0

    def fake_position(t, body):
        return 50.0 + (t - jd0), 5.0 - (t - jd0) * 20.0   # speed hits 0 at t = jd0 + 0.25

    monkeypatch.setattr(E, "position", fake_position)
    events = E.scan_events(jd0, [("Mars", swe.MARS)], [("Sun", 200.0)], days=1)
    assert len(events) == 1
    ev = events[0]
    assert ev.kind == "station"
    assert ev.body == "Mars" and ev.retro is True
    assert ev.jd == pytest.approx(jd0 + 0.25, abs=1e-6)
    assert ev.lon == pytest.approx(50.25, abs=1e-6)


def test_scan_events_skips_node_stations(monkeypatch):
    jd0 = 2460000.0

    def fake_position(t, body):
        return 50.0 + (t - jd0), 5.0 - (t - jd0) * 20.0

    monkeypatch.setattr(E, "position", fake_position)
    assert E.scan_events(jd0, [("N.Node", swe.MEAN_NODE)], [("Sun", 200.0)], days=1) == []


def patch_rise_set(monkeypatch, rises, sets):
    """swe.rise_trans answers with the next event of `kind` at or after `start`; the
    sun sits at longitude 0 (declination 0), keeping hora's circumpolar pre-check far
    from its edges."""
    def fake_rise_trans(start, body, kind, geo, *args, **kwargs):
        times = rises if kind == swe.CALC_RISE else sets
        nxt = next((t for t in times if t >= start), None)
        assert nxt is not None, f"no {'rise' if kind == swe.CALC_RISE else 'set'} after {start}"
        return (0, [nxt])

    monkeypatch.setattr(E.swe, "rise_trans", fake_rise_trans)
    monkeypatch.setattr(E.swe, "day_of_week", lambda jd: 0)  # Monday -> Moon
    monkeypatch.setattr(E, "position", lambda jd, body: (0.0, 0.0))


RISES = [99.25, 100.25, 101.25]
SETS = [99.58, 100.58]


def test_hora_daytime(monkeypatch):
    patch_rise_set(monkeypatch, RISES, SETS)
    monkeypatch.setattr(E.swe, "julday", lambda *ut: 100.3)
    # 100.3 is 0.05 days past a 0.33-day daylight: the 1st planetary hour.
    # Monday (Moon) + 1 hour down the Chaldean row = Saturn.
    assert E.hora(CHART, (2000, 1, 1, 12.0)) == ("Moon", "Saturn")


def test_hora_nighttime(monkeypatch):
    patch_rise_set(monkeypatch, RISES, SETS)
    monkeypatch.setattr(E.swe, "julday", lambda *ut: 101.0)
    # 101.0 is 0.42 days past sunset, in a 0.667-day night: hour 12+7=19, Monday+19 -> Venus.
    assert E.hora(CHART, (2000, 1, 1, 12.0)) == ("Moon", "Venus")
