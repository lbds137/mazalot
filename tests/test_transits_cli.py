"""The transits, eclipses and year CLIs' argument error paths: --days checks exit
before any chart file or ephemeris access, so those need no fixtures — if the
check ever moved below load_chart, these would fail with a chart error instead of
SystemExit. The --tz/--date/--year wraps need a valid chart file, built here as
made-up JSON (field shape of examples/chart.example.json)."""
import json
import os
import sys

import pytest

import eclipses
import engine as E
import transits
import year

HAS_EPHE = E.ephe_ready()

EPHE_REASON = ("ephemeris files missing from ~/.local/share/swisseph (seas_18.se1): "
               "run ./transits once, its first step fetches them")


def made_up_chart(tmp_path):
    """A made-up chart file: the example chart's field shape, synthetic values."""
    p = tmp_path / "made-up.json"
    p.write_text(json.dumps({
        "name": "Made-up chart (made-up data)",
        "datetime_utc": "2000-01-01T12:00",
        "lat": 51.4779,
        "lon": 0.0,
        "house_system": "P",
        "tz": "UTC",
    }))
    return str(p)


def test_cli_rejects_days_out_of_range(monkeypatch):
    monkeypatch.delenv("MAZALOT_CHART", raising=False)
    monkeypatch.setattr(sys, "argv", ["transits", "--days", "0"])
    with pytest.raises(SystemExit) as e:
        transits.main()
    assert "days must be positive, got 0" in str(e.value.code)

    monkeypatch.setattr(sys, "argv", ["transits", "--days", str(E.MAX_SCAN_DAYS + 1)])
    with pytest.raises(SystemExit) as e:
        transits.main()
    assert f"scan cap of {E.MAX_SCAN_DAYS}" in str(e.value.code)
    assert str(E.MAX_SCAN_DAYS + 1) in str(e.value.code)


def test_eclipses_cli_rejects_days_out_of_range(monkeypatch):
    monkeypatch.delenv("MAZALOT_CHART", raising=False)
    monkeypatch.setattr(sys, "argv", ["eclipses", "--days", "0"])
    with pytest.raises(SystemExit) as e:
        eclipses.main()
    assert "days must be positive, got 0" in str(e.value.code)

    monkeypatch.setattr(sys, "argv", ["eclipses", "--days", str(E.MAX_SCAN_DAYS + 1)])
    with pytest.raises(SystemExit) as e:
        eclipses.main()
    assert f"scan cap of {E.MAX_SCAN_DAYS}" in str(e.value.code)
    assert str(E.MAX_SCAN_DAYS + 1) in str(e.value.code)


def test_bad_tz_exits_with_message(monkeypatch, tmp_path):
    chart = made_up_chart(tmp_path)
    for mod, argv in ((transits, ["transits", "--chart", chart, "--tz", "Not/AZone"]),
                      (eclipses, ["eclipses", "--chart", chart, "--tz", "Not/AZone"]),
                      (year, ["year", "--chart", chart, "--tz", "Not/AZone"])):
        monkeypatch.delenv("MAZALOT_CHART", raising=False)
        monkeypatch.setattr(sys, "argv", argv)
        with pytest.raises(SystemExit) as e:
            mod.main()
        assert "--tz" in str(e.value.code), argv
        assert "Not/AZone" in str(e.value.code), argv


def test_bad_date_exits_with_message(monkeypatch, tmp_path):
    chart = made_up_chart(tmp_path)
    for mod, argv in ((transits, ["transits", "--chart", chart, "--date", "2027-13-99"]),
                      (eclipses, ["eclipses", "--chart", chart, "--date", "2027-13-99"])):
        monkeypatch.delenv("MAZALOT_CHART", raising=False)
        monkeypatch.setattr(sys, "argv", argv)
        with pytest.raises(SystemExit) as e:
            mod.main()
        assert "--date" in str(e.value.code), argv
        assert "not YYYY-MM-DD" in str(e.value.code), argv


def test_non_integer_year_exits_through_argparse(monkeypatch):
    # --year goes through argparse type=int: a non-integer exits before the chart
    # file is even read
    monkeypatch.delenv("MAZALOT_CHART", raising=False)
    monkeypatch.setattr(sys, "argv", ["year", "--year", "twenty"])
    with pytest.raises(SystemExit):
        year.main()


def test_bad_year_exits_with_message(monkeypatch, tmp_path):
    # a year datetime cannot build (0 and 10000 are both out of range): the wrap
    # exits with the --year prefix before any ephemeris access
    chart = made_up_chart(tmp_path)
    for y in (0, 10000):
        monkeypatch.delenv("MAZALOT_CHART", raising=False)
        monkeypatch.setattr(sys, "argv", ["year", "--chart", chart, "--year", str(y)])
        with pytest.raises(SystemExit) as e:
            year.main()
        assert "--year" in str(e.value.code), y
        assert str(y) in str(e.value.code), y


@pytest.mark.skipif(not HAS_EPHE and os.environ.get("MAZALOT_EPHE_REQUIRED") != "1",
                    reason=EPHE_REASON)
def test_year_main_smoke(monkeypatch, tmp_path, capsys):
    if not HAS_EPHE:
        pytest.fail(EPHE_REASON + " MAZALOT_EPHE_REQUIRED=1 forbids skipping.")
    chart = made_up_chart(tmp_path)
    monkeypatch.delenv("MAZALOT_CHART", raising=False)
    monkeypatch.setattr(sys, "argv", ["year", "--chart", chart, "--year", "2027",
                                      "--tz", "America/New_York"])
    year.main()
    out = capsys.readouterr().out
    assert "Year events for 2027 (2027-01-01 to 2028-01-01)" in out
    for title in ("Transits", "Ingresses", "Eclipses"):
        assert f"\n{title}\n" in out, title
