"""ingresses() against the real 2027 sky. The expected crossings are probed Swiss
Ephemeris answers — Makar and Mesha Sankranti among them, plus Saturn's and
Jupiter's retrograde re-entries — with the bisected times pinned to 0.002 d and
the sign and retrograde flags pinned exactly, since the flags are what the 1-day
walk exists to get right. All bodies are ephemeris answers, no chart data. Runs
wherever the ephemeris files are fetched (the wrapper and .claude/cloud/setup.sh
both do it); skips, with the reason named, where they are not."""
import os
from datetime import date

import pytest
import swisseph as swe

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

JD0_2027 = swe.julday(2027, 1, 1, 0.0)
YEAR_DAYS = (date(2028, 1, 1) - date(2027, 1, 1)).days   # 365, calendar length


def by_body(events, name):
    """The year's ingresses of one body, in walk order (body-then-time like
    scan_events; the printer sorts by jd for display)."""
    return [e for e in events if e.body == name]


def test_sun_enters_capricorn_2027():
    evs = E.ingresses(JD0_2027, [("Sun", swe.SUN)], YEAR_DAYS)
    cap = [e for e in evs if e.to_sign == 9]
    assert len(cap) == 1
    ev = cap[0]
    assert abs(ev.jd - E.julday((2027, 1, 14, 15.6006))) < 0.002
    assert (ev.from_sign, ev.to_sign, ev.retro) == (8, 9, False)


def test_sun_enters_aries_wrap_2027():
    # the 0/360 wrap crossing: the target is 30*(11+1) = 360, taken mod 360
    # (0) inside the bisect lambda — same signed-distance test as any boundary
    evs = E.ingresses(JD0_2027, [("Sun", swe.SUN)], YEAR_DAYS)
    ari = [e for e in evs if e.to_sign == 0]
    assert len(ari) == 1
    ev = ari[0]
    assert abs(ev.jd - E.julday((2027, 4, 14, 9.8991))) < 0.002
    assert (ev.from_sign, ev.to_sign, ev.retro) == (11, 0, False)


def test_saturn_2027_forward_and_retro_pair():
    # Saturn's 2027 loop: into Aries in June, retrograde back into Pisces in
    # October — the walk must report both, not stop at the first crossing.
    evs = by_body(E.ingresses(JD0_2027, E.movers(False), YEAR_DAYS), "Saturn")
    assert len(evs) == 2
    fwd, back = evs
    assert abs(fwd.jd - E.julday((2027, 6, 2, 23.23))) < 0.002
    assert (fwd.from_sign, fwd.to_sign, fwd.retro) == (11, 0, False)
    assert abs(back.jd - E.julday((2027, 10, 20, 2.72))) < 0.002
    assert (back.from_sign, back.to_sign, back.retro) == (0, 11, True)


def test_jupiter_retrograde_back_into_cancer():
    evs = by_body(E.ingresses(JD0_2027, E.movers(False), YEAR_DAYS), "Jupiter")
    back = [e for e in evs if e.retro]
    assert len(back) == 1
    ev = back[0]
    assert abs(ev.jd - E.julday((2027, 1, 24, 20.70))) < 0.002
    assert (ev.from_sign, ev.to_sign, ev.retro) == (4, 3, True)


def test_moon_fast_walk_2027_count():
    # the Moon laps the zodiac ~13 times a year; the count pins the walk's
    # completeness (no skipped or doubled boundary) end to end
    moon = [("Moon", dict(E.movers(True))["Moon"])]
    evs = E.ingresses(JD0_2027, moon, YEAR_DAYS)
    assert len(evs) == 160
    assert all(e.body == "Moon" for e in evs)


def test_every_crossing_adjacent_signs():
    # pins the no-skip argument of the 1-day walk: every reported crossing lands
    # in the neighbouring sign, forward or backward, for every tracked body
    evs = E.ingresses(JD0_2027, E.movers(True), YEAR_DAYS)
    assert evs
    for ev in evs:
        assert ((ev.to_sign - ev.from_sign) % 12 == 1
                or (ev.from_sign - ev.to_sign) % 12 == 1), (ev.body, ev.from_sign, ev.to_sign)


def test_retro_matches_crossing_direction():
    # the walked direction is the ground truth: every crossing into the next sign
    # is direct, every one back into the previous sign is retrograde
    evs = E.ingresses(JD0_2027, E.movers(True), YEAR_DAYS)
    assert evs
    for ev in evs:
        if (ev.to_sign - ev.from_sign) % 12 == 1:
            assert not ev.retro, (ev.body, ev.from_sign, ev.to_sign)
        if (ev.to_sign - ev.from_sign) % 12 == 11:
            assert ev.retro, (ev.body, ev.from_sign, ev.to_sign)


def test_retro_derived_from_direction_not_speed(monkeypatch):
    # the discriminating pin: a backward crossing whose speed samples POSITIVE
    # (float noise beside a station) must still read retrograde — the crossing's
    # direction decides, not the speed at the bisected moment
    def fake_position(jd, body):
        return (95.0 - 10.0 * (jd - JD0_2027), 0.5)   # backward: sign 3 -> 2, speed +0.5

    monkeypatch.setattr(E, "position", fake_position)
    monkeypatch.setattr(E, "ayanamsa", lambda jd: 0.0)
    evs = E.ingresses(JD0_2027, [("Fake", 99)], 2)
    assert len(evs) == 1
    ev = evs[0]
    assert (ev.from_sign, ev.to_sign) == (3, 2)
    assert ev.retro is True


def test_default_movers_exclude_moon():
    evs = E.ingresses(JD0_2027, E.movers(False), YEAR_DAYS)
    assert evs
    assert all(e.body != "Moon" for e in evs)
