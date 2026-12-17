"""The engine's domain error: compute-time Swiss Ephemeris failures come out as
ChartError (a ValueError), never as raw swisseph internals, and the construction
seam raises ChartError too. All data made up (the repo's hard rule)."""
import json

import pytest
import swisseph as swe

import engine as E


def chart(lat=0.0, house="P"):
    return E.chart_from_args("T", "2000-01-01T12:00", lat, 0.0, house, "UTC")


def test_chart_error_is_a_value_error():
    """Printers and MCP callers catch ValueError; ChartError must be one."""
    assert issubclass(E.ChartError, ValueError)


def test_polar_placidus_is_user_facing():
    """The TASK-16 probe case: swe.houses raises inside the polar circles for
    Placidus; it must surface as ChartError naming the call, with the latitude
    in the message."""
    with pytest.raises(E.ChartError, match=r"Computing houses \(Placidus\) at latitude 80.0"):
        E.natal_chart(chart(80.0))
    with pytest.raises(E.ChartError, match="Computing houses"):
        E.natal_points(chart(-80.0))


def test_polar_koch_same_shape():
    with pytest.raises(E.ChartError, match="Computing houses \\(Koch\\)"):
        E.natal_chart(chart(80.0, "K"))


def test_equal_houses_work_at_the_pole():
    """Equal houses are defined everywhere — the wrapping must not over-reject."""
    nc = E.natal_chart(chart(89.0, "E"))
    assert len(nc.cusps) == 12


def test_position_wraps_out_of_range_jd():
    """A Julian day far outside the ephemeris range makes calc_ut raise swe.Error;
    the engine wraps it into a ChartError naming the call. A sane jd still
    computes (control — the Sun is ~280 degrees on 2000-01-01)."""
    with pytest.raises(E.ChartError, match="Computing the position of body 0"):
        E.position(1e9, swe.SUN)
    lon, _ = E.position(E.julday((2000, 1, 1, 12.0)), swe.SUN)
    assert 279 <= lon % 360 <= 281


def test_seam_raises_chart_error():
    with pytest.raises(E.ChartError, match="latitude"):
        E.chart_from_args("T", "2000-01-01T12:00", 95.0, 0.0)
    with pytest.raises(E.ChartError, match="Unsupported house system"):
        E.chart_from_args("T", "2000-01-01T12:00", 0.0, 0.0, "Q")


def test_load_chart_wraps_as_chart_error(tmp_path):
    raw = {"name": "T", "datetime_utc": "2000-01-01T12:00", "lat": 95.0, "lon": 0.0}
    p = tmp_path / "chart.json"
    p.write_text(json.dumps(raw), encoding="utf-8")
    with pytest.raises(E.ChartError, match="Cannot read chart file"):
        E.load_chart(str(p))
