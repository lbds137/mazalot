"""Clock history before 1970 that the tz database leaves out by default (engine.OLD_ZONES). The expected values are what
zdump prints for each zone compiled from the file backzone of tz 2026f, not what old-zones.json holds. A second
name, such as Iceland, goes by the zone in backzone's own Link line. Made-up dates."""

import copy
import pickle
from datetime import datetime, timedelta, timezone

import pytest

import engine as E


def offset(hours=0, minutes=0, seconds=0):
    return timedelta(hours=hours, minutes=minutes, seconds=seconds)


# zone, clock time, offset, the moment in UT
CASES = [
    ("Europe/Stockholm", datetime(1943, 7, 1, 12), offset(1), datetime(1943, 7, 1, 11)),       # Berlin had summer time
    ("Europe/Oslo", datetime(1962, 7, 1, 12), offset(2), datetime(1962, 7, 1, 10)),            # Berlin had none
    ("Atlantic/Reykjavik", datetime(1950, 1, 15, 12), offset(-1), datetime(1950, 1, 15, 13)),
    ("Europe/Amsterdam", datetime(1930, 6, 1, 12), offset(1, 19, 32), datetime(1930, 6, 1, 10, 40, 28)),
    ("Arctic/Longyearbyen", datetime(1962, 7, 1, 12), offset(2), datetime(1962, 7, 1, 10)),    # a second name of Oslo
    ("Iceland", datetime(1950, 1, 15, 12), offset(-1), datetime(1950, 1, 15, 13)),             # and of Reykjavik
    ("Europe/Stockholm", datetime(2024, 7, 1, 12), offset(2), datetime(2024, 7, 1, 10)),       # after the table ends
    ("Europe/Berlin", datetime(1943, 7, 1, 12), offset(2), datetime(1943, 7, 1, 10)),          # not in the table
]


@pytest.mark.parametrize("zone, clock, off, ut", CASES)
def test_offset_both_ways(zone, clock, off, ut):
    tz = E.zone_of(zone)
    local = clock.replace(tzinfo=tz)
    assert local.utcoffset() == off
    assert local.astimezone(timezone.utc) == ut.replace(tzinfo=timezone.utc)
    back = ut.replace(tzinfo=timezone.utc).astimezone(tz)
    assert (back.replace(tzinfo=None), back.fold) == (clock, 0)


def test_a_repeated_and_a_skipped_clock_time():
    """Oslo, 1962: 03:00 became 02:00 on 16 September at 01:00 UT, and 02:00 became 03:00 on 18 March at 01:00 UT."""
    oslo = E.zone_of("Europe/Oslo")
    twice = datetime(1962, 9, 16, 2, 30, tzinfo=oslo)
    assert (twice.utcoffset(), twice.replace(fold=1).utcoffset()) == (offset(2), offset(1))
    for hour, fold in ((0, 0), (1, 1)):
        seen = datetime(1962, 9, 16, hour, 30, tzinfo=timezone.utc).astimezone(oslo)
        assert (seen.hour, seen.minute, seen.fold) == (2, 30, fold)
    never = datetime(1962, 3, 18, 2, 30, tzinfo=oslo)
    assert (never.utcoffset(), never.replace(fold=1).utcoffset()) == (offset(1), offset(2))


def test_the_name_of_the_clock():
    stockholm = E.zone_of("Europe/Stockholm")
    assert datetime(1943, 7, 1, tzinfo=stockholm).tzname() == "+01:00"
    assert datetime(2024, 7, 1, tzinfo=stockholm).tzname() == "CEST"
    assert datetime(1950, 7, 1, tzinfo=E.zone_of("Atlantic/Reykjavik")).tzname() == "+00:00"
    assert datetime(1930, 6, 1, tzinfo=E.zone_of("Europe/Amsterdam")).tzname() == "+01:19:32"


def test_summer_time_is_known_only_after_the_table():
    stockholm = E.zone_of("Europe/Stockholm")
    assert datetime(1943, 7, 1, tzinfo=stockholm).dst() is None
    assert datetime(2024, 7, 1, tzinfo=stockholm).dst() == timedelta(hours=1)


def test_a_zone_can_be_copied():
    t = datetime(1943, 7, 1, 12, tzinfo=E.zone_of("Europe/Stockholm"))
    for again in (pickle.loads(pickle.dumps(t)), copy.deepcopy(t)):
        assert again == t and again.tzinfo is t.tzinfo


def test_the_case_of_a_name_does_not_matter_where_zoneinfo_takes_it(monkeypatch):
    exact = E.ZoneInfo
    monkeypatch.setattr(E, "ZoneInfo", lambda key: exact("Europe/Stockholm" if key == "europe/stockholm" else key))
    assert E.zone_of("europe/stockholm") is E.zone_of("Europe/Stockholm")


def test_every_history_joins_the_zone_data_of_python():
    """From the end of its table on, a zone reads as its ZoneInfo does, and every name in the file is a real zone."""
    for name, row in E.OLD_ZONES["zones"].items():
        end = datetime(1970, 1, 1, tzinfo=timezone.utc) + timedelta(seconds=E.OLD_ZONES["old"][row][0])
        assert end.year <= 1970, name
        for days in (0, 0.5, 2, 400):
            t = end + timedelta(days=days)
            assert t.astimezone(E.zone_of(name)).utcoffset() == t.astimezone(E.ZoneInfo(name)).utcoffset(), (name, days)


def test_a_chart_uses_it():
    chart = E.Chart("Made up", (1943, 7, 1, 11.0), 59.3, 18.1, "P", "Europe/Stockholm")
    assert E.dt_of(chart.jd, chart.tzinfo).replace(microsecond=0, tzinfo=None) in (datetime(1943, 7, 1, 12), datetime(1943, 7, 1, 11, 59, 59))
    assert E.with_tz(chart, "Europe/Oslo").tzinfo is E.zone_of("Europe/Oslo")


@pytest.mark.parametrize("zone, lon, moment, weekday", [
    # 95.94 W is 6:23:46 behind Greenwich, so this is 23:36 on Wednesday 1 June 1870; in Chicago it was 00:09 on Thursday
    ("America/Chicago", -95.94, datetime(1870, 6, 2, 6), 2),
    # Thursday 2 June 1892, 00:30 by the standard time that both had by then
    ("America/Chicago", -95.94, datetime(1892, 6, 2, 6, 30), 3),
    # western France in 1900 had the legal time of Paris, 00:05 on Friday 1 June, though the Sun's time was 23:38
    ("Europe/Paris", -4.49, datetime(1900, 5, 31, 23, 56), 4),
    # Sitka kept the date of Asia before 1867: 135.33 W is 9:01:19, so this is noon on Friday 1 June 1860 there
    ("America/Sitka", -135.33, datetime(1860, 5, 31, 21, 1, 19), 4),
])
def test_the_weekday_before_standard_time_goes_by_the_longitude(zone, lon, moment, weekday):
    chart = E.Chart("Made up", (2000, 1, 1, 12.0), 45.0, lon, "P", zone)
    assert E._weekday_at(chart, moment.replace(tzinfo=timezone.utc)) == weekday


def test_when_the_towns_of_a_zone_gave_up_their_own_time():
    """The dates are those of the tz source. A later mean time of a capital, legal in the whole country, does not count
    (Lima, Lagos, Lisbon in Sao Tome), and a move of the date line does not end it (Alaska 1867, Manila 1844)."""
    ends = {"America/Chicago": 1883, "Europe/Paris": 1891, "America/Lima": 1890, "Africa/Lagos": 1905, "Europe/Lisbon": 1884,
            "Africa/Sao_Tome": 1883, "America/Sitka": 1900, "Asia/Manila": 1899, "Asia/Riyadh": 1947}   # in UT
    for zone, year in ends.items():
        assert (datetime(1970, 1, 1) + timedelta(seconds=E._MEAN_END[zone.lower()])).year == year, zone
    assert "utc" not in E._MEAN_END
