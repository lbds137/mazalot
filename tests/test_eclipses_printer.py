"""Pure tests of eclipses.py's printer helpers — hand-made Eclipse/EclipseLocal rows,
no ephemeris files and therefore no skip logic. The rows exercise the zero-contact
shapes Swiss Ephemeris hands back when a place sees only part of an eclipse: a
contact it cannot see comes back 0.0, and hm(0.0) would crash (revjul(0.0) is year
-4712), which is what the visibility() branches guard against."""
from datetime import timezone

import engine as E
import eclipses

JD_MAX = E.julday((2027, 8, 2, 10.25))   # 10:15 UT 2027-08-02, the example chart's labelled test sky
UTC = timezone.utc


def solar_local(**kw):
    defaults = dict(begin=E.julday((2027, 8, 2, 9)), max=JD_MAX,
                    end=E.julday((2027, 8, 2, 12)), tot_begin=E.julday((2027, 8, 2, 10.5)),
                    tot_end=E.julday((2027, 8, 2, 11.5)), magnitude=1.0, obscuration=1.0,
                    alt_max=30.0, rise=0.0, set=0.0)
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
                                         rise=0.0, set=0.0))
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
