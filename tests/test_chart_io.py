"""load_chart and with_tz: every error path raises a user-facing ValueError, the
time/house-system defaults hold, and charts are immutable."""
import json
from dataclasses import FrozenInstanceError
from datetime import datetime

import pytest

import engine as E

EXAMPLE = {"name": "T", "datetime_utc": "2000-01-01T12:00", "lat": 51.4779, "lon": 0.0,
           "house_system": "P", "tz": "UTC"}


def write_chart(tmp_path, raw):
    p = tmp_path / "chart.json"
    p.write_text(json.dumps(raw), encoding="utf-8")
    return p


def test_load_chart_full_example(tmp_path):
    chart = E.load_chart(write_chart(tmp_path, EXAMPLE))
    assert chart.name == "T"
    assert chart.birth_ut == (2000, 1, 1, 12.0)
    assert chart.lat == 51.4779 and chart.lon == 0.0
    assert chart.house_system == "P" and chart.tz == "UTC"


def test_load_chart_time_components(tmp_path):
    raw = dict(EXAMPLE, datetime_utc="2000-01-01T12:30:15")
    chart = E.load_chart(write_chart(tmp_path, raw))
    assert chart.birth_ut == pytest.approx((2000, 1, 1, 12 + 30 / 60 + 15 / 3600))


def test_load_chart_offset_converted_to_ut(tmp_path):
    """An offset-bearing datetime_utc is converted to UT, not read as wall-clock."""
    raw = dict(EXAMPLE, datetime_utc="2000-01-01T17:00+05:00")  # 12:00 UT
    chart = E.load_chart(write_chart(tmp_path, raw))
    assert chart.birth_ut == (2000, 1, 1, 12.0)


def test_load_chart_offset_negative_and_fractional(tmp_path):
    """The conversion holds for west-of-UTC offsets too (made-up values)."""
    raw = dict(EXAMPLE, datetime_utc="2000-01-01T09:30:15-04:30")  # 14:00:15 UT
    chart = E.load_chart(write_chart(tmp_path, raw))
    assert chart.birth_ut == (2000, 1, 1, 14.0 + 15 / 3600)


def test_load_chart_offset_rolls_over_midnight(tmp_path):
    """00:30+05:00 is 1999-12-31 19:30 UT - the date itself moves, not just the hour."""
    raw = dict(EXAMPLE, datetime_utc="2000-01-01T00:30+05:00")
    chart = E.load_chart(write_chart(tmp_path, raw))
    assert chart.birth_ut == (1999, 12, 31, 19.5)


def test_load_chart_calendar_overflow_is_user_facing(tmp_path):
    """An offset pushing the moment off the calendar reads as the normal chart error."""
    raw = dict(EXAMPLE, datetime_utc="0001-01-01T00:00+05:00")  # year 0 does not exist
    with pytest.raises(ValueError, match="Cannot read chart file"):
        E.load_chart(write_chart(tmp_path, raw))


def test_no_path_at_all(monkeypatch):
    monkeypatch.delenv("MAZALOT_CHART", raising=False)
    with pytest.raises(ValueError, match="No chart"):
        E.load_chart()


def test_env_var_used(tmp_path, monkeypatch):
    p = write_chart(tmp_path, EXAMPLE)
    monkeypatch.setenv("MAZALOT_CHART", str(p))
    assert E.load_chart().name == "T"


def test_arg_beats_env(tmp_path, monkeypatch):
    monkeypatch.setenv("MAZALOT_CHART", str(tmp_path / "does-not-exist.json"))
    p = write_chart(tmp_path, EXAMPLE)
    assert E.load_chart(str(p)).name == "T"


def test_missing_file(tmp_path):
    with pytest.raises(ValueError, match="Cannot read chart file"):
        E.load_chart(tmp_path / "nope.json")


def test_malformed_json(tmp_path):
    p = tmp_path / "chart.json"
    p.write_text("{not json", encoding="utf-8")
    with pytest.raises(ValueError, match="Cannot read chart file"):
        E.load_chart(p)


def test_missing_datetime_key(tmp_path):
    with pytest.raises(ValueError, match="Cannot read chart file"):
        E.load_chart(write_chart(tmp_path, {"lat": 0.0, "lon": 0.0}))


def test_non_numeric_lat(tmp_path):
    with pytest.raises(ValueError, match="Cannot read chart file"):
        E.load_chart(write_chart(tmp_path, dict(EXAMPLE, lat="north")))


def test_unknown_tz(tmp_path):
    with pytest.raises(ValueError, match="Unknown time zone"):
        E.load_chart(write_chart(tmp_path, dict(EXAMPLE, tz="Mars/Olympus_Mons")))


@pytest.mark.parametrize("bad_tz", [None, 5])
def test_non_string_tz_is_a_user_facing_error(tmp_path, bad_tz):
    """ZoneInfo raises TypeError for a non-string tz; it must meet the same
    user-facing ValueError as an unknown name."""
    with pytest.raises(ValueError, match="Unknown time zone"):
        E.load_chart(write_chart(tmp_path, dict(EXAMPLE, tz=bad_tz)))


@pytest.mark.parametrize("raw_hs, expected", [
    (None, "P"),      # JSON null -> Placidus (the 190cf92 fix)
    ("placidus", "P"),  # words are cut to the Swiss Ephemeris letter
    ("k", "K"),
    ("", "P"),
])
def test_house_system_defaults(tmp_path, raw_hs, expected):
    raw = dict(EXAMPLE, house_system=raw_hs)
    chart = E.load_chart(write_chart(tmp_path, raw))
    assert chart.house_system == expected


def test_name_defaults_empty(tmp_path):
    raw = {k: v for k, v in EXAMPLE.items() if k != "name"}
    assert E.load_chart(write_chart(tmp_path, raw)).name == ""


def test_charts_are_frozen():
    chart = E.Chart(name="T", birth_ut=(2000, 1, 1, 12.0), lat=0.0, lon=0.0, house_system="P")
    with pytest.raises(FrozenInstanceError):
        chart.lat = 1.0


def test_with_tz():
    chart = E.Chart(name="T", birth_ut=(2000, 1, 1, 12.0), lat=0.0, lon=0.0, house_system="P")
    moved = E.with_tz(chart, "Asia/Kolkata")
    assert moved.tz == "Asia/Kolkata"
    assert moved.lat == 0.0 and moved.birth_ut == chart.birth_ut  # nothing else moves
    assert moved.tzinfo.utcoffset(datetime(2000, 1, 1)).total_seconds() == 19800


def test_with_tz_rejects_unknown():
    chart = E.Chart(name="T", birth_ut=(2000, 1, 1, 12.0), lat=0.0, lon=0.0, house_system="P")
    with pytest.raises(ValueError, match="Unknown time zone"):
        E.with_tz(chart, "Nowhere/Nothing")
    with pytest.raises(ValueError, match="Unknown time zone"):
        E.with_tz(chart, 5)  # non-string: TypeError from ZoneInfo, same user-facing shape
