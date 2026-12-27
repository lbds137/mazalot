"""Pure tests of year.py's line formatters and section assembly — hand-made
TransitEvent/Ingress/Eclipse rows, no ephemeris files and therefore no skip
logic. ayanamsa is fixed to a constant so the sidereal sign an eclipse line
reports is decided by the test, not by the sky. All fixture data is made up."""
from datetime import datetime, timezone

import pytest

import engine as E
import year

UTC = timezone.utc
JD = E.julday((2027, 6, 15, 12.0))   # a made-up noon: lines stamp it Tue 2027-06-15 12:00

AYAN = 24.0   # fixed ayanamsa: sidereal lon = tropical lon - 24


def eclipse_row(**kw):
    defaults = dict(jd=JD, kind="lunar", type="penumbral", sun_lon=114.0 + AYAN,
                    moon_lon=114.0, partial=(0.0, 0.0), totality=(0.0, 0.0),
                    penumbral=(0.0, 0.0), local=None)
    defaults.update(kw)
    return E.Eclipse(**defaults)


def local_view(**kw):
    defaults = dict(begin=JD - 2 / 24, max=JD, end=JD + 2 / 24, tot_begin=0.0,
                    tot_end=0.0, magnitude=0.4, obscuration=0.3, alt_max=20.0,
                    rise=0.0, set=0.0)
    defaults.update(kw)
    return E.EclipseLocal(**defaults)


def test_forward_ingress_wording():
    ev = E.Ingress(jd=JD, body="Saturn", retro=False, from_sign=11, to_sign=0)
    line = year.ingress_line(ev, UTC)
    assert "Saturn enters Ari (from Pis)" in line
    assert "2027-06-15 12:00" in line


def test_retro_ingress_wording():
    ev = E.Ingress(jd=JD, body="Jupiter", retro=True, from_sign=4, to_sign=3)
    line = year.ingress_line(ev, UTC)
    assert "Jupiter retrogrades back into Can (from Leo)" in line


def test_node_ingress_wording():
    # the mean node is always retrograde: its sign changes are its normal motion,
    # so they read as entries, not re-entries
    ev = E.Ingress(jd=JD, body="N.Node", retro=True, from_sign=1, to_sign=0)
    line = year.ingress_line(ev, UTC)
    assert "N.Node enters Ari (from Tau)" in line
    assert "retrogrades" not in line


def test_station_line():
    ev = E.TransitEvent(jd=JD, kind="station", body="Saturn", retro=True, lon=354.0)
    assert year.transit_line(ev) == "Saturn stations retrograde at 24°00' Pis"


def test_exact_hit_line():
    ev = E.TransitEvent(jd=JD, kind="exact", body="Mars", retro=False,
                        aspect="sqr", natal="Sun", natal_lon=114.0)
    line = year.transit_line(ev)
    assert line == "Mars sqr natal Sun (24°00' Can)"


def test_eclipse_line_not_observable(monkeypatch):
    monkeypatch.setattr(E, "ayanamsa", lambda jd: AYAN)
    ev = eclipse_row()
    line = year.eclipse_line(ev, UTC)
    assert "2027-06-15 12:00" in line
    assert "penumbral lunar eclipse" in line
    assert "barely visible" in line
    assert "Moon in Can" in line
    assert "not observable from the chart's place" in line


def test_eclipse_line_local_view(monkeypatch):
    monkeypatch.setattr(E, "ayanamsa", lambda jd: AYAN)
    ev = eclipse_row(local=local_view())
    line = year.eclipse_line(ev, UTC)
    assert "visible from the chart's place, local max 12:00" in line
    assert "not observable" not in line


def test_eclipse_line_penumbra_note_only_for_penumbral(monkeypatch):
    monkeypatch.setattr(E, "ayanamsa", lambda jd: AYAN)
    ev = eclipse_row(type="total", local=local_view())
    assert "barely visible" not in year.eclipse_line(ev, UTC)


def test_header_names_year_chart_place():
    chart = E.Chart(name="Made-up (made-up data)", birth_ut=(2000, 1, 1, 12.0),
                    lat=51.5, lon=0.0, house_system="P")
    h = year.header(2027, E.julday((2027, 1, 1, 0.0)), 365, chart)
    assert "2027" in h
    assert "2028-01-01" in h          # the covered range's end
    assert "Made-up (made-up data)" in h
    assert "51.50" in h and "0.00" in h


def test_header_local_dates_eastern_zone():
    chart = E.Chart(name="Made-up (made-up data)", birth_ut=(2000, 1, 1, 12.0),
                    lat=51.5, lon=0.0, house_system="P")
    chart = E.with_tz(chart, "Asia/Kolkata")
    jd0 = E.jd_of(datetime(2027, 1, 1, 0, 0, tzinfo=chart.tzinfo))
    h = year.header(2027, jd0, 365, chart)
    assert "2027-01-01" in h          # the covered range opens at local midnight
    assert "2028-01-01" in h          # and closes on local New Year's Eve's end


def test_empty_section_prints_nothing(capsys):
    year.print_section("Eclipses", [])
    out = capsys.readouterr().out
    assert "Eclipses" in out
    assert "  nothing" in out


def test_filled_section_lists_lines(capsys):
    ev = E.Ingress(jd=JD, body="Saturn", retro=False, from_sign=11, to_sign=0)
    year.print_section("Ingresses", [year.ingress_line(ev, UTC)])
    out = capsys.readouterr().out
    assert "Ingresses" in out
    assert "Saturn enters Ari" in out
    assert "nothing" not in out


def test_transit_lines_sort_by_time():
    late = E.TransitEvent(jd=JD + 1, kind="exact", body="Mars", retro=False,
                          aspect="conj", natal="Sun", natal_lon=114.0)
    early = E.TransitEvent(jd=JD, kind="station", body="Saturn", retro=True, lon=354.0)
    lines = year.transit_lines([late, early], UTC)
    assert len(lines) == 2
    assert "Saturn stations retrograde" in lines[0]   # earlier event first
    assert "Mars conj natal Sun" in lines[1]


def test_eclipse_line_best_at_moonset(monkeypatch):
    monkeypatch.setattr(E, "ayanamsa", lambda jd: AYAN)
    line = year.eclipse_line(eclipse_row(local=local_view(max_at="set")), UTC)
    assert "visible from the chart's place, best at moonset 12:00" in line
    assert "local max" not in line
