"""Chiron's range behaviour, pinned (the behaviour already exists): outside the
seed data's JD window or the fetched asteroid file's coverage, E.position raises
ChartError naming the JD limit or the missing seas_XX file; inside, it returns a
finite longitude and speed. All data made up (the repo's hard rule)."""
import os

import pytest
import swisseph as swe

import engine as E

HAS_EPHE = E.ephe_ready()

EPHE_REASON = ("ephemeris files missing from ~/.local/share/swisseph (seas_18.se1): "
               "run ./transits once, its first step fetches them")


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


@pytest.mark.skipif(not HAS_EPHE and os.environ.get("MAZALOT_EPHE_REQUIRED") != "1",
                    reason=EPHE_REASON)
def test_outside_fetched_file_raise():
    """Years inside the seed window but outside the fetched seas_18 file's
    coverage raise ChartError naming the missing seas_XX file."""
    for year, missing in ((1000, "seas_06"), (3000, "seas_30")):
        with pytest.raises(E.ChartError) as e:
            chiron(year)
        assert missing in str(e.value), year


@pytest.mark.skipif(not HAS_EPHE and os.environ.get("MAZALOT_EPHE_REQUIRED") != "1",
                    reason=EPHE_REASON)
def test_in_range_positions():
    """Positive control: inside the fetched file's window Chiron positions
    compute — the pins above are not 'always raises'."""
    lon, speed = chiron(2000)
    assert 0.0 <= lon < 360.0
    assert speed == speed and abs(speed) < 1.0  # finite (NaN fails the comparison)
