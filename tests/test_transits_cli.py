"""The transits and eclipses CLIs' --days check: it exits before any chart file or
ephemeris access, so these need no fixtures — if the check ever moved below
load_chart, these would fail with a chart error instead of SystemExit."""
import sys

import pytest

import eclipses
import engine as E
import transits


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
