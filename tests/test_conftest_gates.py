"""Pins conftest's require_ephe gate itself: a literal caller skips (or, under
MAZALOT_EPHE_REQUIRED=1, fails) only when the ephemeris files are actually
missing, and returns normally when they are present — the HAS_EPHE check is
read inside the call, so a bare call behaves correctly on any machine.
Monkeypatching conftest's HAS_EPHE stands in for the files on disk; pytest.skip
raises Skipped, so "returns normally" is assertable as no exception."""
import pytest

import conftest


def test_require_ephe_returns_normally_when_ephe_present(monkeypatch):
    monkeypatch.setattr(conftest, "HAS_EPHE", True)
    monkeypatch.delenv("MAZALOT_EPHE_REQUIRED", raising=False)
    conftest.require_ephe()          # pytest.skip would raise Skipped here


def test_require_ephe_returns_normally_when_strict_and_present(monkeypatch):
    monkeypatch.setattr(conftest, "HAS_EPHE", True)
    monkeypatch.setenv("MAZALOT_EPHE_REQUIRED", "1")
    conftest.require_ephe()          # strict mode fails only on a missing set


def test_require_ephe_skips_with_shared_reason_when_missing(monkeypatch):
    monkeypatch.setattr(conftest, "HAS_EPHE", False)
    monkeypatch.delenv("MAZALOT_EPHE_REQUIRED", raising=False)
    with pytest.raises(pytest.skip.Exception) as e:
        conftest.require_ephe()
    assert conftest.EPHE_REASON in str(e.value)


def test_require_ephe_fails_when_strict_and_missing(monkeypatch):
    """The state CI and the cloud suite rely on: a missing set is a failure, not a skip."""
    monkeypatch.setattr(conftest, "HAS_EPHE", False)
    monkeypatch.setenv("MAZALOT_EPHE_REQUIRED", "1")
    with pytest.raises(pytest.fail.Exception) as e:
        conftest.require_ephe()
    assert conftest.EPHE_REASON in str(e.value)
    assert "forbids skipping" in str(e.value)
