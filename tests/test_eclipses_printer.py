"""Pure tests of eclipses.py's printer helpers — hand-made Eclipse/EclipseLocal rows,
no ephemeris files and therefore no skip logic. The rows exercise the zero-contact
shapes Swiss Ephemeris hands back when a place sees only part of an eclipse: a
contact it cannot see comes back 0.0, and hm(0.0) would crash (revjul(0.0) is year
-4712), which is what the visibility() branches guard against."""
import re
from datetime import timezone

import pytest

import engine as E
import eclipses

JD_MAX = E.julday((2027, 8, 2, 10.25))   # 10:15 UT 2027-08-02, the example chart's labelled test sky
UTC = timezone.utc


def solar_local(**kw):
    defaults = dict(begin=E.julday((2027, 8, 2, 9)), max=JD_MAX,
                    end=E.julday((2027, 8, 2, 12)), tot_begin=E.julday((2027, 8, 2, 10.5)),
                    tot_end=E.julday((2027, 8, 2, 11.5)), magnitude=1.0, obscuration=1.0,
                    alt_max=30.0, rise=0.0, set=0.0, ltype="total")
    defaults.update(kw)
    return E.EclipseLocal(**defaults)


def solar_total(**kw):
    defaults = dict(jd=JD_MAX, kind="solar", type="total", sun_lon=0.0, moon_lon=0.0,
                    partial=(0.0, 0.0), totality=(0.0, 0.0), penumbral=(0.0, 0.0), local=None)
    defaults.update(kw)
    return E.Eclipse(**defaults)


def lunar_total(**kw):
    defaults = dict(jd=JD_MAX, kind="lunar", type="total", sun_lon=0.0, moon_lon=180.0,
                    partial=(JD_MAX - 2 / 24, JD_MAX + 2 / 24),
                    totality=(JD_MAX - 1 / 24, JD_MAX + 1 / 24),
                    penumbral=(JD_MAX - 3 / 24, JD_MAX + 3 / 24),
                    local=E.EclipseLocal(begin=JD_MAX - 2 / 24, max=JD_MAX, end=JD_MAX + 2 / 24,
                                         tot_begin=JD_MAX - 1 / 24, tot_end=JD_MAX + 1 / 24,
                                         magnitude=1.3, obscuration=0.0, alt_max=25.0,
                                         rise=0.0, set=0.0, ltype="total"))
    defaults.update(kw)
    return E.Eclipse(**defaults)


def test_solar_sets_during_totality():
    # the Sun sets mid-totality: tot_end is invisible (0.0) and hm(0.0) must never run
    ev = solar_total(local=solar_local(end=0.0, tot_end=0.0, set=JD_MAX + 1 / 24))
    out = eclipses.visibility(ev, UTC)
    assert "total from" in out
    assert "sunset" in out and "mid-eclipse" in out


def test_solar_rises_during_totality():
    ev = solar_total(local=solar_local(begin=0.0, tot_begin=0.0, rise=JD_MAX - 1 / 24))
    out = eclipses.visibility(ev, UTC)
    assert "total until" in out


def test_global_total_seen_as_partial():
    # a central eclipse elsewhere reads as a bare partial from here: percentage wording
    ev = solar_total(local=solar_local(tot_begin=0.0, tot_end=0.0, magnitude=0.55, obscuration=0.45))
    out = eclipses.visibility(ev, UTC)
    assert "of the Sun's diameter covered" in out
    assert "of the disc" in out
    assert "magnitude" not in out


def test_full_central_view():
    ev = solar_total(local=solar_local())
    out = eclipses.visibility(ev, UTC)
    assert "magnitude" in out
    assert "total " in out


def test_not_observable():
    ev = solar_total()
    assert eclipses.visibility(ev, UTC) == "not observable from the chart's place"


def test_hm_day_marks():
    day = E.dt_of(JD_MAX, UTC).date()
    assert eclipses.hm(JD_MAX, UTC, day) == "10:15"
    assert eclipses.hm(E.julday((2027, 8, 3, 12)), UTC, day).endswith("+1d")
    assert eclipses.hm(E.julday((2027, 8, 1, 12)), UTC, day).endswith("-1d")


def test_lunar_total_spans():
    ev = lunar_total()
    out = eclipses.visibility(ev, UTC)
    assert "partial" in out
    assert "total" in out
    assert "umbral magnitude" in out
    assert "partial from" not in out and "partial until" not in out


@pytest.mark.parametrize("contacts, label", [
    ({}, "annular-total 10:30–11:29"),
    ({"tot_end": 0.0}, "annular-total from 10:30"),
    ({"tot_begin": 0.0}, "annular-total until 11:29"),
])
def test_empty_ltype_falls_back_to_global_type(contacts, label):
    # a hand-built row with the NamedTuple's default ltype="": the span labels
    # fall back to the global type instead of rendering as bare times
    ev = solar_total(type="annular-total", local=solar_local(ltype="", **contacts))
    assert label in eclipses.visibility(ev, UTC)


@pytest.mark.parametrize("alt_max", [-0.3, -0.5])
def test_solar_alt_max_just_below_zero_reads_up(alt_max):
    # alt_max in [-0.5, 0): the branch must branch on the rounded value, so this
    # reads as barely up, never "below the horizon" and never "-0°". -0.5 itself is
    # in: round() takes a half to the even neighbour, 0
    ev = solar_total(local=solar_local(alt_max=alt_max))
    out = eclipses.visibility(ev, UTC)
    assert "Sun 0° up at max" in out
    assert "below the horizon" not in out
    assert "-0°" not in out


def test_solar_alt_max_below_minus_half_rounds_below_horizon():
    # the far side of the same boundary: a rounded -1 keeps the below-horizon
    # wording, so the branch change cannot flip this side
    ev = solar_total(local=solar_local(alt_max=-0.6))
    out = eclipses.visibility(ev, UTC)
    assert "max below the horizon (-1°)" in out
    assert "up at max" not in out


@pytest.mark.parametrize("alt_max", [-0.3, -0.5])
def test_lunar_alt_max_just_below_zero_reads_up(alt_max):
    ev = lunar_total(local=lunar_total().local._replace(alt_max=alt_max))
    out = eclipses.visibility(ev, UTC)
    assert "Moon 0° up at max" in out
    assert "below the horizon" not in out
    assert "-0°" not in out


def test_lunar_alt_max_below_minus_half_rounds_below_horizon():
    # the far side of the same boundary, as for the Sun
    ev = lunar_total(local=lunar_total().local._replace(alt_max=-0.6))
    out = eclipses.visibility(ev, UTC)
    assert "below the horizon (-1°)" in out
    assert "up at max" not in out


def test_solar_below_horizon_wording():
    # the Sun is under the horizon at the local maximum: the degree stays, the
    # "up at max" claim must not
    ev = solar_total(local=solar_local(alt_max=-5.0))
    out = eclipses.visibility(ev, UTC)
    assert "max below the horizon (-5°)" in out
    assert "up at max" not in out


def test_lunar_below_horizon_wording():
    ev = lunar_total(local=lunar_total().local._replace(alt_max=-5.0))
    out = eclipses.visibility(ev, UTC)
    assert "max below the horizon (-5°)" in out
    assert "up at max" not in out


def test_solar_central_spans_labelled_by_local_type():
    # a hybrid is globally annular-total but locally total at its central point:
    # the span labels come from the row's ltype, not the global type
    ev = solar_total(type="annular-total", local=solar_local(ltype="total"))
    out = eclipses.visibility(ev, UTC)
    assert "total 10:30–11:29" in out
    assert "annular-total" not in out


def test_solar_partial_from_with_sunrise():
    # the Sun rises mid-eclipse: totality never completes here, the partial's end
    # stays below the horizon
    ev = solar_total(local=solar_local(tot_begin=0.0, tot_end=0.0, end=0.0,
                                       magnitude=0.55, obscuration=0.45,
                                       rise=JD_MAX - 1 / 24))
    out = eclipses.visibility(ev, UTC)
    assert "partial from 09:00" in out
    assert "sunrise 09:15 mid-eclipse" in out
    assert "55% of the Sun's diameter covered" in out


def test_lunar_penumbral_branch():
    ev = lunar_total(type="penumbral", partial=(0.0, 0.0), totality=(0.0, 0.0),
                     penumbral=(JD_MAX - 2 / 24, JD_MAX + 2 / 24),
                     local=lunar_total().local._replace(tot_begin=0.0, tot_end=0.0,
                                                        magnitude=0.0, obscuration=0.6))
    out = eclipses.visibility(ev, UTC)
    assert "penumbral 08:15–12:15" in out
    assert "penumbral magnitude 0.60" in out


def test_lunar_partial_only_has_no_total_span():
    ev = lunar_total(type="partial", totality=(0.0, 0.0),
                     local=lunar_total().local._replace(tot_begin=0.0, tot_end=0.0))
    out = eclipses.visibility(ev, UTC)
    assert "partial" in out
    assert "umbral magnitude" in out
    assert re.search(r"\btotal \d{2}:\d{2}", out) is None


def test_lunar_rise_and_set_mid_eclipse():
    loc = lunar_total().local._replace(rise=JD_MAX - 3 / 24, set=JD_MAX + 3 / 24)
    out = eclipses.visibility(lunar_total(local=loc), UTC)
    assert "moonrise 07:15 mid-eclipse" in out
    assert "moonset 13:15 mid-eclipse" in out


H = 1 / 24


@pytest.mark.parametrize("rise,set_,partial,total", [
    (0.0, 0.0, "partial 08:15–12:15", "total 09:15–11:15"),
    (0.0, 1.5, "partial from 08:15", "total 09:15–11:15"),
    (0.0, 0.5, "partial from 08:15", "total from 09:15"),
    (0.0, -1.5, "partial from 08:15", "total phase below the horizon"),
    (-0.5, 0.0, "partial until 12:15", "total until 11:15"),
    (1.5, 0.0, "partial until 12:15", "total phase below the horizon"),
    (-0.5, 0.5, "partial from moonrise to moonset", "total from moonrise to moonset"),
    (1.5, -1.5, "partial 08:15–08:45 and 11:45–12:15", "total phase below the horizon"),   # sets, then rises again
    (0.5, -0.5, "partial 08:15–09:45 and 10:45–12:15", "total 09:15–09:45 and 10:45–11:15"),
])
def test_lunar_phases_are_cut_at_moonrise_and_moonset(rise, set_, partial, total):
    loc = lunar_total().local._replace(rise=rise and JD_MAX + rise * H, set=set_ and JD_MAX + set_ * H)
    parts = eclipses.visibility(lunar_total(local=loc), UTC).split(", ")
    assert partial in parts and total in parts


@pytest.mark.parametrize("kind,at,name", [("solar", "rise", "sunrise"), ("solar", "set", "sunset"),
                                          ("lunar", "rise", "moonrise"), ("lunar", "set", "moonset")])
def test_best_at_rise_or_set(kind, at, name):
    row, loc = (solar_total, solar_local()) if kind == "solar" else (lunar_total, lunar_total().local)
    ev = row(local=loc._replace(max_at=at, **{at: JD_MAX}))
    out = eclipses.visibility(ev, UTC)
    assert out.startswith(f"visible here: best at {name} 10:15 (the maximum is below the horizon), ")
    assert f"at {name}" in out.split("), ", 1)[1]          # the magnitude is of that moment
    assert "mid-eclipse" not in out and "at max" not in out
