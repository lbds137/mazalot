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


def test_scan_events_station_on_the_aspect_reports_the_exact(monkeypatch):
    """A station exactly ON an aspect angle within one step: the parabola touches
    the target at its vertex and both step endpoints sit on the same side, so a
    sign test on the endpoints alone has no flip to find. The scan splits such a
    step at the station time, which turns the touch into a visible endpoint flip.
    The half-windows share that boundary zero, so one target must not record twice."""
    jd0 = 2460000.0

    def fake_position(t, body):
        d = t - (jd0 + 0.375)
        return 90.0 + 4.0 * d * d, 8.0 * d   # station at exactly 90 at t = jd0 + 0.375

    monkeypatch.setattr(E, "position", fake_position)
    events = E.scan_events(jd0, [("Mars", swe.MARS)], [("Sun", 90.0)], days=1)
    exacts = [e for e in events if e.kind == "exact"]
    assert len(exacts) == 1
    ev = exacts[0]
    assert (ev.body, ev.aspect, ev.natal) == ("Mars", "conj", "Sun")
    assert ev.jd == pytest.approx(jd0 + 0.375, abs=1e-6)
    assert len([e for e in events if e.kind == "station"]) == 1


def test_scan_events_double_crossing_inside_a_station_step(monkeypatch):
    """The real-world shape: the mover dips past the aspect angle around its
    station, crossing the exact angle twice inside one 0.25-day step while both
    endpoints sit on the same (positive) side. Both crossings must report."""
    jd0 = 2460000.0

    def fake_position(t, body):
        d = t - (jd0 + 0.375)
        return 90.0 + 4.0 * d * d - 0.02, 8.0 * d   # dips 0.02 degrees past 90

    monkeypatch.setattr(E, "position", fake_position)
    events = E.scan_events(jd0, [("Mars", swe.MARS)], [("Sun", 90.0)], days=1)
    exacts = [e for e in events if e.kind == "exact"]
    assert len(exacts) == 2
    half = 0.02 ** 0.5 / 2   # 4d^2 = 0.02 at d = +-0.07071
    assert exacts[0].jd == pytest.approx(jd0 + 0.375 - half, abs=1e-6)
    assert exacts[1].jd == pytest.approx(jd0 + 0.375 + half, abs=1e-6)
    assert exacts[0].retro is True and exacts[1].retro is False
    stations = [e for e in events if e.kind == "station"]
    assert len(stations) == 1
    assert stations[0].jd == pytest.approx(jd0 + 0.375, abs=1e-6)


def test_scan_events_skips_node_stations(monkeypatch):
    jd0 = 2460000.0

    def fake_position(t, body):
        return 50.0 + (t - jd0), 5.0 - (t - jd0) * 20.0

    monkeypatch.setattr(E, "position", fake_position)
    assert E.scan_events(jd0, [("N.Node", swe.MEAN_NODE)], [("Sun", 200.0)], days=1) == []


def test_scan_events_rejects_non_positive_days():
    with pytest.raises(E.ChartError, match=r"days must be positive, got 0"):
        E.scan_events(2460000.0, [("Mars", swe.MARS)], [("Sun", 95.0)], days=0)
    with pytest.raises(E.ChartError, match=r"days must be positive, got -3"):
        E.scan_events(2460000.0, [("Mars", swe.MARS)], [("Sun", 95.0)], days=-3)
    with pytest.raises(E.ChartError, match=r"days must be positive, got nan"):
        E.scan_events(2460000.0, [("Mars", swe.MARS)], [("Sun", 95.0)], days=float("nan"))


def test_scan_events_rejects_a_window_past_the_cap():
    """The cap bounds the sweep, and the engine refuses rather than silently
    scanning a shorter window than the caller asked for. The regex names the
    constant, so a policy change updates this pin with it."""
    with pytest.raises(E.ChartError, match=rf"scan cap of {E.MAX_SCAN_DAYS}"):
        E.scan_events(2460000.0, [("Mars", swe.MARS)], [("Sun", 95.0)], days=E.MAX_SCAN_DAYS + 1)


def test_scan_events_accepts_a_window_at_the_cap(monkeypatch):
    """Boundary pin: the cap is inclusive. A coarse step keeps the accepted walk
    short; the fine walk at the default step belongs to the steps cap."""
    patch_positions(monkeypatch, {})
    assert E.scan_events(2460000.0, [("Mars", swe.MARS)], [("Sun", 95.0)],
                         days=E.MAX_SCAN_DAYS, step=30.5) == []


def test_scan_events_rejects_a_non_positive_step():
    with pytest.raises(E.ChartError, match=r"step must be positive, got 0"):
        E.scan_events(2460000.0, [("Mars", swe.MARS)], [("Sun", 95.0)], days=1, step=0)
    with pytest.raises(E.ChartError, match=r"step must be positive, got -0.25"):
        E.scan_events(2460000.0, [("Mars", swe.MARS)], [("Sun", 95.0)], days=1, step=-0.25)
    with pytest.raises(E.ChartError, match=r"step must be positive, got nan"):
        E.scan_events(2460000.0, [("Mars", swe.MARS)], [("Sun", 95.0)], days=1, step=float("nan"))


def test_scan_events_rejects_a_step_count_past_the_cap():
    """A tiny step drives the same walk through the other knob: days/step, not
    days alone, is what the cap has to bound."""
    with pytest.raises(E.ChartError, match=rf"cap of {E.MAX_SCAN_STEPS} "):
        E.scan_events(2460000.0, [("Mars", swe.MARS)], [("Sun", 95.0)], days=120, step=0.005)


def test_scan_events_rejects_a_step_coarser_than_the_window():
    """A step larger than the window (or an infinite one) leaves no step to walk;
    the answer must be an error, not a silent empty list."""
    with pytest.raises(E.ChartError, match=r"step must not be larger than days"):
        E.scan_events(2460000.0, [("Mars", swe.MARS)], [("Sun", 95.0)], days=10, step=30.5)
    with pytest.raises(E.ChartError, match=r"step must not be larger than days"):
        E.scan_events(2460000.0, [("Mars", swe.MARS)], [("Sun", 95.0)], days=10, step=float("inf"))


def test_scan_events_accepts_a_fine_step_under_the_steps_cap(monkeypatch):
    """A fine-resolution acceptance pin: 1/8192 is exact in binary, so the ratio
    lands on 8192 steps, well under the cap. The next test pins the cap itself."""
    patch_positions(monkeypatch, {})
    assert E.scan_events(2460000.0, [("Mars", swe.MARS)], [("Sun", 95.0)],
                         days=1, step=1 / 8192) == []


def test_scan_events_stops_at_the_last_full_step(monkeypatch):
    """The documented early end: days=1 at step=0.3 walks three full steps, and the
    walk's last position call lands on 0.9 — never past the truncated window."""
    jd0 = 2460000.0
    calls = []

    def fake_position(t, body):
        calls.append(t)
        return 200.0, 0.05

    monkeypatch.setattr(E, "position", fake_position)
    assert E.scan_events(jd0, [("Mars", swe.MARS)], [("Sun", 95.0)], days=1, step=0.3) == []
    # exact: the walk computes the same jd0 + i * step expression, so the truncated
    # endpoint is pinned to the bit
    assert calls == [jd0 + i * 0.3 for i in range(4)]


def test_scan_events_accepts_the_steps_cap_boundary(monkeypatch):
    """days at the window cap and the default step land on exactly MAX_SCAN_STEPS
    steps — the coarsest walk the scan still accepts at full length."""
    patch_positions(monkeypatch, {})
    assert E.scan_events(2460000.0, [("Mars", swe.MARS)], [("Sun", 95.0)],
                         days=E.MAX_SCAN_DAYS, step=0.25) == []


def test_scan_events_reports_two_natal_points_sharing_a_target(monkeypatch):
    """Two natal points whose aspect targets coincide as floats (35 + 60 == 155 - 60)
    are two distinct labelled hits; the boundary dedupe keys on the hit's identity,
    not on the shared target longitude."""
    jd0 = 2460000.0

    def fake_position(t, body):
        if body == swe.MARS:
            return 104.0 - (t - jd0) * 20.0, -20.0   # crosses 95° at t = jd0 + 0.45
        return 999.0, 0.1

    monkeypatch.setattr(E, "position", fake_position)
    events = E.scan_events(jd0, [("Mars", swe.MARS)], [("Sun", 35.0), ("Moon", 155.0)], days=1)
    exacts = [e for e in events if e.kind == "exact"]
    assert [(e.natal, e.aspect) for e in exacts] == [("Sun", "sext"), ("Moon", "sext")]
    assert all(e.jd == pytest.approx(jd0 + 0.45, abs=1e-6) for e in exacts)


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


def test_ingresses_wraps_exact_360_sid(monkeypatch):
    """-1e-16 sidereal is exactly 360.0 after the % 360, and int(360.0 // 30) is 12 —
    an out-of-range sign index that used to raise a spurious non-adjacent-sign
    ChartError. The wrapped index makes 360.0 sign 0: a forward 11 -> 0 crossing."""
    jd0 = 2460000.0
    monkeypatch.setattr(E, "ayanamsa", lambda jd: 0.0)
    monkeypatch.setattr(E, "position",
                        lambda jd, body: ((-1.0 if jd == jd0 else -1e-16), 0.0))
    events = E.ingresses(jd0, [("Sun", swe.SUN)], 1)
    assert [(e.from_sign, e.to_sign) for e in events] == [(11, 0)]


def test_sid_returns_normalized_not_360(monkeypatch):
    """_sid normalizes the exact-360.0 float-mod corner: -1e-16 % 360 is 360.0, not
    0.0, so _sid must map it back to 0.0 rather than hand any consumer a 360.0
    longitude."""
    monkeypatch.setattr(E, "ayanamsa", lambda jd: 0.0)
    monkeypatch.setattr(E, "position", lambda jd, body: (-1e-16, 0.0))
    assert E._sid(2460000.0, swe.SUN) == 0.0


def test_ingresses_reports_a_station_split_step(monkeypatch):
    """A body that crosses a boundary in and back out inside one step — both
    endpoints sit in sign 2 (longitude 88) while the mid-step station peaks at 93
    (sign 3) — used to return zero events: the endpoint test saw no sign change.
    The station split bisects the speed flip and reports both crossings: forward
    2 -> 3, then the retrograde re-entry 3 -> 2, both times inside the step."""
    jd0 = 2460000.0
    monkeypatch.setattr(E, "ayanamsa", lambda jd: 0.0)
    monkeypatch.setattr(E, "position", lambda jd, body:
                        (88.0 + 20.0 * (jd - jd0) - 20.0 * (jd - jd0) ** 2,
                         20.0 - 40.0 * (jd - jd0)))
    events = E.ingresses(jd0, [("Sun", swe.SUN)], 1)
    assert [(e.from_sign, e.to_sign, e.retro) for e in events] == [(2, 3, False), (3, 2, True)]
    for e in events:
        assert jd0 < e.jd < jd0 + 1, e.jd


def test_ingresses_ignores_speed_flips_of_node_and_mean_lilith(monkeypatch):
    """The mean node and mean Lilith have no stations (the node's mean motion is always
    backward, Lilith's always forward), so ingresses() never splits their steps. The
    exclusion is defensive and the flips below are manufactured, not something the sky
    does: a monotonic crossing with a fake mid-step speed flip yields exactly the plain
    forward crossing, and a touch that crosses in and back out with both endpoints on
    the same side yields nothing."""
    jd0 = 2460000.0
    monkeypatch.setattr(E, "ayanamsa", lambda jd: 0.0)

    def fake_position(jd, body):
        u = jd - jd0
        speed = 10.0 if u < 0.5 else -10.0
        return 88.0 + 10.0 * u, speed   # longitude rises monotonically 88 -> 98

    monkeypatch.setattr(E, "position", fake_position)
    for name in ("N.Node", "Lilith(mean)"):
        events = E.ingresses(jd0, [(name, swe.SUN)], 1)
        assert [(e.from_sign, e.to_sign, e.retro) for e in events] == [(2, 3, False)], name
    # Same-sign endpoints with a mid-step flip, but a touch that peaks inside sign 3
    # (90.05 at the flip): a non-excluded body would split this step and report two
    # crossings, so the pin discriminates the exclusion instead of passing vacuously.
    def touch_flip(jd, body):
        u = jd - jd0
        return 88.0 + 8.2 * u - 8.2 * u * u, 8.2 - 16.4 * u
    monkeypatch.setattr(E, "position", touch_flip)
    for name in ("N.Node", "Lilith(mean)"):
        assert E.ingresses(jd0, [(name, swe.SUN)], 1) == [], name
