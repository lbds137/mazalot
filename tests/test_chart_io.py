"""Chart construction: load_chart, with_tz and the chart_from_args arg seam. Every
error path raises a user-facing ValueError, the time/house-system defaults hold,
external tool arguments are validated, and charts are immutable."""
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
    """The re-raised error keeps the file path in front of the validation message,
    so the caller knows which chart failed."""
    with pytest.raises(ValueError, match="Cannot read chart file .+Unknown time zone"):
        E.load_chart(write_chart(tmp_path, dict(EXAMPLE, tz="Mars/Olympus_Mons")))


@pytest.mark.parametrize("bad_tz", [None, 5])
def test_non_string_tz_is_a_user_facing_error(tmp_path, bad_tz):
    """ZoneInfo raises TypeError for a non-string tz; it must meet the same
    user-facing ValueError as an unknown name."""
    with pytest.raises(ValueError, match="Unknown time zone"):
        E.load_chart(write_chart(tmp_path, dict(EXAMPLE, tz=bad_tz)))


@pytest.mark.parametrize("raw_hs, expected", [
    (None, "P"),      # JSON null -> Placidus (the 190cf92 fix)
    ("placidus", "P"),  # matched by name (first-letter cutting would land P anyway)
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


def test_zoneinfo_oserror_is_user_facing(monkeypatch):
    """Some older CPython builds raise OSError from ZoneInfo for an unknown zone; it
    must meet the same user-facing ChartError."""
    def boom(*args):
        raise OSError("no tz database")
    monkeypatch.setattr(E, "ZoneInfo", boom)
    with pytest.raises(E.ChartError, match="Unknown time zone"):
        E.chart_from_args("T", "2000-01-01T12:00", 0.0, 0.0, "P", "UTC")


# ---------------------------------------------------------------- chart_from_args:
# the seam external tools (the MCP server) call with raw arguments

def test_chart_from_args_full():
    """Offset-bearing wall clock converts to UT; geo is (lon, lat, height), swe's order."""
    chart = E.chart_from_args(name="T", datetime_utc="2000-01-01T17:00+05:00",
                              lat=12.5, lon=-70.2, house_system="k", tz="Asia/Kolkata")
    assert chart.birth_ut == (2000, 1, 1, 12.0)
    assert chart.geo == (-70.2, 12.5, 0)
    assert chart.house_system == "K" and chart.tz == "Asia/Kolkata"


def test_chart_from_args_naive_reads_as_ut():
    """A naive datetime_utc keeps the documented read-as-UT behaviour; a date-only
    string parses as midnight."""
    chart = E.chart_from_args("T", "2000-01-01T12:00", 0.0, 0.0)
    assert chart.birth_ut == (2000, 1, 1, 12.0)
    assert chart.house_system == "P" and chart.tz == "UTC"
    assert E.chart_from_args("T", "2000-01-01", 0.0, 0.0).birth_ut == (2000, 1, 1, 0.0)


def test_chart_from_args_z_suffix():
    """Trailing Z (any case) counts as UTC — fromisoformat rejects it on Python 3.10,
    so the seam normalizes it before parsing."""
    assert E.chart_from_args("T", "2000-01-01T12:00:00Z", 0.0, 0.0).birth_ut == (2000, 1, 1, 12.0)
    assert E.chart_from_args("T", "2000-01-01T12:00:00z", 0.0, 0.0).birth_ut == (2000, 1, 1, 12.0)


def test_chart_from_args_rejects_non_string_datetime():
    """A bare number must not be coerced into a parseable date (20000101 would read as
    2000-01-01, silently reinterpreting the caller's meaning)."""
    with pytest.raises(ValueError, match="ISO 8601 string"):
        E.chart_from_args("T", 20000101, 0.0, 0.0)


def test_chart_from_args_rejects_unparseable_datetime():
    with pytest.raises(ValueError, match="not an ISO 8601 timestamp"):
        E.chart_from_args("T", "midsummer", 0.0, 0.0)
    with pytest.raises(ValueError, match="not an ISO 8601 timestamp"):
        E.chart_from_args("T", "2000-02-30T12:00", 0.0, 0.0)  # an impossible day


def test_chart_from_args_none_name_is_empty():
    """A null name means no name, not the string \"None\"."""
    assert E.chart_from_args(None, "2000-01-01T12:00", 0.0, 0.0).name == ""


def test_chart_from_args_calendar_overflow():
    with pytest.raises(ValueError, match="representable calendar"):
        E.chart_from_args("T", "0001-01-01T00:00+05:00", 0.0, 0.0)


@pytest.mark.parametrize("field, value", [
    ("lat", 90.5), ("lat", -90.5), ("lat", float("nan")), ("lat", float("inf")),
    ("lon", 180.5), ("lon", -180.5),
])
def test_chart_from_args_rejects_out_of_range_coords(field, value):
    coords = {"lat": 0.0, "lon": 0.0, field: value}
    name = "latitude" if field == "lat" else "longitude"
    with pytest.raises(ValueError, match=f"{name} must be between"):
        E.chart_from_args("T", "2000-01-01T12:00", **coords)


def test_chart_from_args_rejects_unrepresentable_coord():
    """An int too large for a float raised a raw OverflowError before this was caught."""
    with pytest.raises(ValueError, match="latitude must be a number"):
        E.chart_from_args("T", "2000-01-01T12:00", lat=10**400, lon=0.0)


def test_chart_from_args_numeric_string_coords():
    """Numeric strings stay accepted, as the chart-file path always allowed."""
    chart = E.chart_from_args("T", "2000-01-01T12:00", lat="12.5", lon="-70.2")
    assert chart.lat == 12.5 and chart.lon == -70.2


def test_chart_from_args_edge_coords_accepted():
    """The range edges are legal: the poles and the antimeridian are real places.
    Equal houses, since the polar check rejects Placidus up there."""
    chart = E.chart_from_args("T", "2000-01-01T12:00", lat=90.0, lon=-180.0, house_system="E")
    assert chart.lat == 90.0 and chart.lon == -180.0


def test_chart_from_args_rejects_non_numeric_coords():
    with pytest.raises(ValueError, match="latitude must be a number"):
        E.chart_from_args("T", "2000-01-01T12:00", lat="north", lon=0.0)


def test_chart_from_args_rejects_bool_coords():
    """A JSON true/false would happily float() to 1.0/0.0 — rejected instead."""
    with pytest.raises(ValueError, match="latitude must be a number"):
        E.chart_from_args("T", "2000-01-01T12:00", lat=True, lon=0.0)


def test_chart_from_args_house_name_or_letter():
    """Names match HOUSE_NAMES by value, so the cut cannot land the wrong system."""
    assert E.chart_from_args("T", "2000-01-01T12:00", 0.0, 0.0, "Koch").house_system == "K"
    assert E.chart_from_args("T", "2000-01-01T12:00", 0.0, 0.0, "porphyry").house_system == "O"
    assert E.chart_from_args("T", "2000-01-01T12:00", 0.0, 0.0, " whole sign ").house_system == "W"
    assert E.chart_from_args("T", "2000-01-01T12:00", 0.0, 0.0, "alcabitius").house_system == "B"


def test_chart_from_args_rejects_off_whitelist_house():
    """swe.houses silently falls back to Placidus for an unknown letter; the seam must
    not — and the error lists the supported systems so the caller can self-correct."""
    with pytest.raises(ValueError, match="Unsupported house system") as e:
        E.chart_from_args("T", "2000-01-01T12:00", 0.0, 0.0, "Q")
    assert "Placidus" in str(e.value)


def test_chart_from_args_rejects_house_near_misses():
    """Words with no exact name match are rejected, not cut to a first letter that
    lands the wrong system (Polich-Page is topocentric, Krusinski is not Koch); a
    falsy non-empty value (False, 0) is rejected too, not read as the default."""
    for bad in ("Polich-Page", "Krusinski", "Optimal", False, 0):
        with pytest.raises(ValueError, match="Unsupported house system"):
            E.chart_from_args("T", "2000-01-01T12:00", 0.0, 0.0, bad)


def test_chart_from_args_rejects_unknown_tz():
    with pytest.raises(ValueError, match="Unknown time zone"):
        E.chart_from_args("T", "2000-01-01T12:00", 0.0, 0.0, "P", "Mars/Olympus_Mons")


# load_chart delegates to chart_from_args: the same validation, with the file named

def test_load_chart_rejects_out_of_range_coords(tmp_path):
    with pytest.raises(ValueError, match="latitude must be between -90 and 90"):
        E.load_chart(write_chart(tmp_path, dict(EXAMPLE, lat=95.0)))


def test_load_chart_rejects_off_whitelist_house(tmp_path):
    with pytest.raises(ValueError, match="Unsupported house system"):
        E.load_chart(write_chart(tmp_path, dict(EXAMPLE, house_system="Q")))


def test_load_chart_rejects_polar_placidus(tmp_path):
    """The polar rejection fires on the file path too — the same seam underneath."""
    with pytest.raises(ValueError, match="Placidus houses are undefined"):
        E.load_chart(write_chart(tmp_path, dict(EXAMPLE, lat=70.0)))


def test_load_chart_z_suffix(tmp_path):
    raw = dict(EXAMPLE, datetime_utc="2000-01-01T12:00:00Z")
    assert E.load_chart(write_chart(tmp_path, raw)).birth_ut == (2000, 1, 1, 12.0)


@pytest.mark.parametrize("root", ["[1, 2]", '"a string"', "5", "null"])
def test_load_chart_json_root_not_an_object(tmp_path, root):
    p = tmp_path / "chart.json"
    p.write_text(root, encoding="utf-8")
    with pytest.raises(ValueError, match="JSON root is not an object"):
        E.load_chart(p)
