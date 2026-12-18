"""Chiron's range behaviour, pinned (the behaviour already exists): outside the
seed data's JD window or the fetched asteroid file's coverage, E.position raises
ChartError naming the JD limit or the missing seas_XX file; inside, it returns a
finite longitude and speed. All data made up (the repo's hard rule)."""
import math
import os

import pytest
import swisseph as swe

import engine as E

HAS_EPHE = E.ephe_ready()

EPHE_REASON = ("ephemeris files missing from ~/.local/share/swisseph (seas_18.se1): "
               "run ./transits once, its first step fetches them")

requires_ephe = pytest.mark.skipif(not HAS_EPHE and os.environ.get("MAZALOT_EPHE_REQUIRED") != "1",
                                   reason=EPHE_REASON)


def chiron(year):
    """Chiron's (longitude, speed) call at noon UTC on Jan 1 of `year`."""
    return E.position(E.julday((year, 1, 1, 12.0)), swe.CHIRON)


def test_seed_range_raise():
    """Years outside the seed data's own JD window raise ChartError carrying
    swe's 'restricted to JD' wording (exact bounds not pinned — float
    formatting). This fires before any file is opened, so no skip."""
    for year in (500, 5000):
        with pytest.raises(E.ChartError) as e:
            chiron(year)
        assert "restricted to JD" in str(e.value), year


@requires_ephe
def test_outside_fetched_file_raise():
    """Years inside the seed window but outside the fetched seas_18 file's
    coverage raise ChartError naming the missing seas_XX file."""
    if not HAS_EPHE:
        pytest.fail(EPHE_REASON + " MAZALOT_EPHE_REQUIRED=1 forbids skipping.")

    for year, missing in ((1000, "seas_06"), (3000, "seas_30")):
        with pytest.raises(E.ChartError) as e:
            chiron(year)
        assert missing in str(e.value), year


@requires_ephe
def test_in_range_positions():
    """Positive control: inside the fetched file's window Chiron positions
    compute — the pins above are not 'always raises'."""
    if not HAS_EPHE:
        pytest.fail(EPHE_REASON + " MAZALOT_EPHE_REQUIRED=1 forbids skipping.")

    lon, speed = chiron(2000)
    assert 0.0 <= lon < 360.0
    assert math.isfinite(lon) and math.isfinite(speed) and abs(speed) < 1.0  # finite; speed sane
