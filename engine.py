#!/usr/bin/env python3
"""Shared engine for mazalot: every calculation takes a Chart and returns data.

No printing and no module-level chart state: the CLI tools (transits.py, natal.py) and
the MCP server are thin printers and servers over this module. Formatted strings
belong to the printers; here everything comes back as numbers, tuples and names.
"""
import json
import math
import os
import time
from bisect import bisect_right
from dataclasses import dataclass, replace
from datetime import datetime, timedelta, timezone, tzinfo
from functools import lru_cache
from typing import NamedTuple, Optional
from zoneinfo import ZoneInfo

import swisseph as swe

# The ephemeris files' directory; MAZALOT_EPHE_PATH moves it (a leading ~ is
# expanded). Read once at import, so set it in the environment before Python
# starts — changing it after engine is imported does nothing (the path is already
# handed to Swiss Ephemeris below).
EPHE_PATH = os.path.expanduser(
    os.environ.get("MAZALOT_EPHE_PATH") or "~/.local/share/swisseph"
)
swe.set_ephe_path(EPHE_PATH)
# Every ayanamsa in mazalot is Lahiri, so the sidereal mode is set once here rather than
# threaded through every call. Change it here if a chart ever needs another zodiac.
swe.set_sid_mode(swe.SIDM_LAHIRI)


class ChartError(ValueError):
    """A chart or calculation failure a user can act on: a bad chart field, or Swiss
    Ephemeris refusing a request (a house system that cannot work at that latitude, a
    missing data file). Callers catch this one type; anything else escaping the engine
    is a bug in mazalot, not bad input.

    `public` is the text for a caller who must not see this machine's paths (the MCP
    server). It is None when the message itself is safe to pass on."""

    def __init__(self, message, public=None):
        super().__init__(message)
        self.public = public


# Swiss Ephemeris names its data directory in its own error text, so none of that text is public.
EPHE_PUBLIC = ("Swiss Ephemeris could not answer this request. Most often the date is outside the "
               "range of the data files (about 1800 to 2399, shorter for some bodies), or a data "
               "file is missing.")


class CircumpolarError(ChartError):
    """The circumpolar family of hora failures: "no planetary hour" is the astronomical
    answer there, not a malfunction, so the printers may downlabel it to empty rulers.
    It is the only subclass downlabelled that way; any other ChartError from hora
    reaches the printers as a failure note instead, so a missing ephemeris file can
    never print as an astronomical claim."""


def _swe(what, fn, *args):
    """Run a Swiss Ephemeris call, wrapping its Error into a ChartError that names it."""
    try:
        return fn(*args)
    except swe.Error as e:
        raise ChartError(f"{what} failed: {e}", public=EPHE_PUBLIC) from e


# The clock changes before 1970 that the tz database leaves out by default, so that ZoneInfo gives Stockholm the
# history of Berlin. The orrery page reads the same file; natal-orrery/build-old-zones.py writes it and explains it.
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "natal-orrery", "src", "data",
                       "old-zones.json"), encoding="utf-8") as _f:
    OLD_ZONES = json.load(_f)
_UNIX = datetime(1970, 1, 1)


class OldZone(tzinfo):
    """A zone with its own offsets up to `end`, and those of its ZoneInfo from then on. A clock
    time that happens twice, or not at all, follows `fold` as ZoneInfo does (PEP 495)."""

    def __init__(self, zone, row):
        self.key = zone.key
        self._zone = zone
        end, first, *changes = row
        after = _UNIX.replace(tzinfo=timezone.utc) + timedelta(seconds=end)
        last = round(after.astimezone(zone).utcoffset().total_seconds())
        # The table stays in charge for a day past `end`: the ZoneInfo can have a change of its own at that very
        # moment, from an offset this zone never had, and would read the clock times around it by that.
        self._times = [*changes[::2], end, end + 86400]
        self._offsets = [first, *changes[1::2], last, last]
        # Each change as a clock reading: by the larger of its two offsets for fold=0, so that a
        # repeated time is still the first one, and by the smaller for fold=1.
        steps = list(zip(self._times, self._offsets, self._offsets[1:]))
        self._walls = ([t + max(a, b) for t, a, b in steps], [t + min(a, b) for t, a, b in steps])

    def _step(self, dt):
        """How many changes lie before the clock time `dt`."""
        return bisect_right(self._walls[dt.fold], (dt.replace(tzinfo=None) - _UNIX).total_seconds())

    def utcoffset(self, dt):
        if dt is None:
            return None
        i = self._step(dt)
        if i == len(self._times):
            return self._zone.utcoffset(dt.replace(tzinfo=self._zone))
        return timedelta(seconds=self._offsets[i])

    def dst(self, dt):
        """What the ZoneInfo says from `end` on; None, for not known, before it."""
        if dt is None or self._step(dt) < len(self._times):
            return None
        return self._zone.dst(dt.replace(tzinfo=self._zone))

    def __reduce__(self):
        return _old_zone, (self.key,)

    def tzname(self, dt):
        """The abbreviation from `end` on; the offset, such as +01:00, before it (the file has no names)."""
        if dt is None:
            return None
        if self._step(dt) == len(self._times):
            return self._zone.tzname(dt.replace(tzinfo=self._zone))
        return str(timezone(self.utcoffset(dt)))[3:] or "+00:00"

    def fromutc(self, dt):
        t = (dt.replace(tzinfo=None) - _UNIX).total_seconds()
        i = bisect_right(self._times, t)
        if i == len(self._times):
            return self._zone.fromutc(dt.replace(tzinfo=self._zone)).replace(tzinfo=self)
        # the second pass of a repeated clock time
        again = i > 0 and t - self._times[i - 1] < self._offsets[i - 1] - self._offsets[i]
        return (dt + timedelta(seconds=self._offsets[i])).replace(fold=int(again))


@lru_cache(maxsize=None)
def _old_zone(key) -> OldZone:
    return OldZone(ZoneInfo(key), OLD_ZONES["old"][OLD_ZONES["zones"][key]])


_OLD_NAMES = {name.lower(): name for name in OLD_ZONES["zones"]}
# When the towns of each zone gave up the mean time of their own longitude, in Unix seconds.
_MEAN_END = {name.lower(): end for end, *names in OLD_ZONES["mean"] for name in names}


def zone_of(key) -> tzinfo:
    """The time zone named `key`, with its history before 1970. Raises what ZoneInfo raises.
    Where the file system ignores case, ZoneInfo takes europe/stockholm too, so the table does as well."""
    zone = ZoneInfo(key)
    old = _OLD_NAMES.get(key.lower())
    return _old_zone(old) if old else zone


def _true_obliquity(jd) -> float:
    """The true obliquity at jd, in degrees. calc_ut's ECL_NUT needs no ephemeris files."""
    return _swe("Computing the obliquity", swe.calc_ut, jd, swe.ECL_NUT)[0][0]


SIGNS = ["Ari", "Tau", "Gem", "Can", "Leo", "Vir", "Lib", "Sco", "Sag", "Cap", "Aqu", "Pis"]


def fmt(lon) -> str:
    """One longitude as `12°34' Ari`, the printers' shared display form."""
    lon %= 360
    sign = int(lon // 30)
    deg = lon - 30 * sign
    return f"{int(deg):2d}°{int((deg - int(deg)) * 60):02d}' {SIGNS[sign]}"


# The mean node: the one tracked body that is always retrograde.
NODE_NAME = "N.Node"
POINTS = [
    ("Sun", swe.SUN), ("Moon", swe.MOON), ("Mercury", swe.MERCURY), ("Venus", swe.VENUS),
    ("Mars", swe.MARS), ("Jupiter", swe.JUPITER), ("Saturn", swe.SATURN),
    ("Uranus", swe.URANUS), ("Neptune", swe.NEPTUNE), ("Pluto", swe.PLUTO),
    ("Chiron", swe.CHIRON),  # range note: see BODIES
    ("N.Node (mean)", swe.MEAN_NODE), ("N.Node (true)", swe.TRUE_NODE),
    ("Lilith (mean)", swe.MEAN_APOG), ("Lilith (interp.)", swe.INTP_APOG), ("Lilith (true)", swe.OSCU_APOG),
    ("Asteroid 1181 Lilith", swe.AST_OFFSET + 1181),  # needs ast1/se01181s.se1 (ephe.scryr.io/ephe/ast1/)
]
# The transit report's shorter mover names for the bodies the natal table names longer
# (the mean node and the two Liliths); every other listed name is its own mover name.
MOVER_NAME = {"N.Node (mean)": NODE_NAME, "Lilith (mean)": "Lilith(mean)",
              "Lilith (true)": "Lilith(true)"}
# In the natal table but not among the tracked movers: the true node and interp. Lilith
# were never tracked; the asteroid needs the ast1 file. (The true apogee IS tracked, as
# Lilith(true); UNTRACKED keeps it out of the movers.)
_TABLE_ONLY = {"N.Node (true)", "Lilith (interp.)", "Asteroid 1181 Lilith"}
# Tracked in the transit report but not listed in the natal table.
_MOVER_ONLY = [("Ceres", swe.CERES), ("Pallas", swe.PALLAS), ("Juno", swe.JUNO),
               ("Vesta", swe.VESTA)]
# Chiron's range: valid roughly 675–4650 CE in the seed data (JD
# 1967601.5–3419437.5); with the fetched seas_18.se1 the practical range is
# roughly 1800–2400. Outside either, position() raises ChartError naming the
# JD limit or the missing seas_XX file.
BODIES = [(MOVER_NAME.get(n, n), b) for n, b in POINTS if n not in _TABLE_ONLY] + _MOVER_ONLY
FAST = {"Sun", "Moon", "Mercury", "Venus"}
# The true (osculating) apogee swings by degrees within a month; it is listed, not tracked.
UNTRACKED = {"Lilith(true)"}
ASPECTS = [("conj", 0), ("sext", 60), ("sqr", 90), ("trine", 120), ("opp", 180)]
FLAGS = swe.FLG_SWIEPH | swe.FLG_SPEED
HOUSE_NAMES = {"P": "Placidus", "K": "Koch", "O": "Porphyry", "R": "Regiomontanus", "C": "Campanus",
               "E": "equal", "W": "whole sign", "B": "Alcabitius", "T": "topocentric"}
# Placidus and Koch are undefined above the polar circles: swe.houses raises past
# 90 degrees minus the true obliquity (the failure edge was measured between 66.555
# and 66.562 for the modern era; every other supported system computes fine at 89.9).
# The seam rejects with a small margin so the failure surfaces as a clear rejection
# instead of a compute-time error. The exact limit moves with the birth date —
# obliquity drifts about 0.013 degrees per century.
POLAR_HOUSE_MARGIN = 0.01
# The standard sunrise altitude: the Sun's upper limb plus refraction, the horizon
# rise_trans uses. The circumpolar pre-check must match it, or it rejects short days
# that have a real rise (near 67 degrees north at the winter solstice).
SUNRISE_ALTITUDE = -0.833

NAKSHATRAS = [
    ("Ashwini", "Ashvins"), ("Bharani", "Yama"), ("Krittika", "Agni"), ("Rohini", "Prajapati"),
    ("Mrigashira", "Soma"), ("Ardra", "Rudra"), ("Punarvasu", "Aditi"), ("Pushya", "Brihaspati"),
    ("Ashlesha", "Nagas"), ("Magha", "Pitris"), ("P.Phalguni", "Bhaga"), ("U.Phalguni", "Aryaman"),
    ("Hasta", "Savitar"), ("Chitra", "Tvashtar"), ("Swati", "Vayu"), ("Vishakha", "Indra-Agni"),
    ("Anuradha", "Mitra"), ("Jyeshtha", "Indra"), ("Mula", "Nirriti"), ("P.Ashadha", "Apas"),
    ("U.Ashadha", "Vishvadevas"), ("Shravana", "Vishnu"), ("Dhanishta", "Vasus"),
    ("Shatabhisha", "Varuna"), ("P.Bhadrapada", "Aja Ekapada"), ("U.Bhadrapada", "Ahirbudhnya"),
    ("Revati", "Pushan"),
]
NAK_LORDS = ["Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury"]
# D20 (vimshamsha): BPHS 6.18-21. Odd signs: 6.18-19; 6.18 as printed at enjoylearningsanskrit.com
# drops Jaya (third name), which the metre needs.
# Even signs: 6.20-21. Counted from Aries (movable), Sagittarius (fixed), Leo (dual).
D20_ODD = ("Kali Gauri Jaya Lakshmi Vijaya Vimala Sati Tara Jwalamukhi Shveta Lalita Bagalamukhi "
           "Pratyangira Shachi Raudri Bhavani Varada Jaya Tripura Sumukhi").split()
D20_EVEN = ("Daya Medha Chinnamasta Pishachini Dhumavati Matangi Bala Bhadra Aruna Anala Pingala "
            "Chuchuka Ghora Varahi Vaishnavi Sita Bhuvaneshvari Bhairavi Mangala Aparajita").split()
# D60 (shashtiamsha), BPHS 6.33-41: in order for odd signs, reversed for even. Translations differ, so
# both lists are printed. A: Santhanam's, as listed at barbarapijan.com/bpa/Varga/D60_Shashtyamsha.htm
# (its typos Kindara and Dhannayudha written Kinnara and Dandayudha).
# B: en.wikipedia.org/wiki/Shashtyamsha, with its natures.
D60_A = ("Ghora Rakshasa Deva Kubera Yaksha Kinnara Bhrashta Kulaghna Garala Vahni Maya Purishaka "
         "Apampathi Marutwan Kaala Sarpa Amrita Indu Mridu Komala Heramba Brahma Vishnu Maheshwara Deva "
         "Ardra Kalinasa Kshiteesa Kamalakara Gulika Mrityu Kaala Davagni Ghora Yama Kantaka Sudha Amrita "
         "Purnachandra Vishadagdha Kulanasa Vamshakshaya Utpata Kaala Saumya Komala Sheetala Karaladamshtra "
         "Chandramukhi Praveena Kaalpavaka Dandayudha Nirmala Saumya Krura Atisheetala Amrita Payodhi "
         "Brahmana Indurekha").split()
D60_B = [(n, "benefic" if c == "b" else "malefic") for n, c in (w.split(":") for w in (
    "Ghoransh:m Rakshasa:m Deva:b Kuber:b Rakshogana:b Kinnar:b Bhrshta:m Kulaghna:m Garala:m Agni:m "
    "Maya:m Yama:m Varuna:b Indra:b Kala:m Ahibhaga:b Amrtanshu:b Chandra:b Madu:b Komala:b Padma:b "
    "Vishnu:b Vagash:b Dingchar:b Dava:b Ardra:b Kalanasha:m Kshitish:b Kamalakar:b Manda:m Mrtyu:m "
    "Kala:m Davagni:m Ghora:m Maya:m Kantaka:m Sudha:b Amrta:b Poornachandra:b Vishpradima:m "
    "Kulanasha:m Mukhya:b Vanshakshya:m Utpata:m Kalroopa:b Saomaya:b Mrdu:b Sheetala:b Danshtrakara:m "
    "Indumukha:m Praveena:b Kalagni:m Dandayudha:b Nirmala:b Shubha:b Ashubha:b Atisheeta:b Sudhayoga:b "
    "Bhramana:m Indurekha:b").split())]  # spellings as on the page, diacritics dropped
# Jaimini's ishta devata from the 12th from the karakamsa: Upadesa Sutras 1.2.72-79 as quoted by
# secondary sources (primary text not seen); Mars has variants (Hanuman, Narasimha).
ISHTA = {"Sun": "Shiva", "Moon": "Gauri", "Mars": "Skanda", "Mercury": "Vishnu", "Venus": "Lakshmi",
         "Saturn": "Vishnu"}
SIGN_LORDS = ["Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn",
              "Saturn", "Jupiter"]
# Algol primary minima: HJD 2445641.5135 + 2.86730431 E (TIDAK ephemeris, Jetsu 2021, arXiv 2005.13360;
# observed minima stay within -0.24/+0.15 d of it over 236 years). The eclipse lasts about 10 hours.
ALGOL_EPOCH, ALGOL_PERIOD = 2445641.5135, 2.86730431
CHALDEAN = ["Saturn", "Jupiter", "Mars", "Sun", "Venus", "Mercury", "Moon"]
DAY_RULERS = ["Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Sun"]  # by weekday(): 0 = Monday
KARAKAS = ["Atmakaraka (soul)", "Amatyakaraka (career)", "Bhratrikaraka (allies, teachers)",
           "Matrikaraka (mother)", "Putrakaraka (children, students)", "Gnatikaraka (rivals)",
           "Darakaraka (partner)"]
# Pancha Mahapurusha: the planet in its own or exaltation sign (sidereal) in a kendra from the lagna.
MAHAPURUSHA = {"Mars": ("Ruchaka", {0, 7}, 9), "Mercury": ("Bhadra", {2, 5}, 5),
               "Jupiter": ("Hamsa", {8, 11}, 3), "Venus": ("Malavya", {1, 6}, 11),
               "Saturn": ("Shasha", {9, 10}, 6)}
DASHA_YEARS = {"Ketu": 7, "Venus": 20, "Sun": 6, "Moon": 10, "Mars": 7, "Rahu": 18, "Jupiter": 16,
               "Saturn": 19, "Mercury": 17}
# For error messages: body id to name. Ids repeat across BODIES and POINTS (the mean node,
# the Liliths) with different display names; either is fine in a message, first wins.
BODY_NAMES = {b: n for n, b in reversed(POINTS + BODIES)}


def _houses_what(chart) -> str:
    """The failure label for a chart's swe.houses call, naming the system and latitude."""
    return (f"Computing houses ({HOUSE_NAMES.get(chart.house_system, chart.house_system)}) "
            f"at latitude {chart.lat}")


@dataclass(frozen=True)
class Chart:
    """A birth chart's inputs. birth_ut is (year, month, day, decimal hour) in UT."""
    name: str
    birth_ut: tuple
    lat: float
    lon: float
    house_system: str  # one Swiss Ephemeris house-system letter, e.g. "P"
    tz: str = "UTC"

    @property
    def tzinfo(self) -> tzinfo:
        return zone_of(self.tz)

    @property
    def jd(self) -> float:
        return julday(self.birth_ut)

    @property
    def geo(self) -> tuple:
        """(lon, lat, height), the order Swiss Ephemeris wants."""
        return (self.lon, self.lat, 0)


def _checked_coord(value, name, lo, hi) -> float:
    """float(value) when it lies in [lo, hi]; ValueError naming the range otherwise.
    Numeric strings are accepted; NaN and infinities fail the range test, so they land
    here too."""
    if isinstance(value, bool):
        # a bool would happily float() to 0.0/1.0
        raise ChartError(f"{name} must be a number, got {value!r}.")
    try:
        v = float(value)
    except (TypeError, ValueError, OverflowError) as e:
        # OverflowError: an int too large for a float (e.g. 10**400)
        raise ChartError(f"{name} must be a number, got {value!r}.") from e
    if not lo <= v <= hi:
        raise ChartError(f"{name} must be between {lo} and {hi}, got {v}.")
    return v


def _checked_house(value) -> str:
    """The Swiss Ephemeris house-system letter from a chart arg: a house-system name
    (matched by value) or a single letter, case-insensitive, absent/empty meaning
    Placidus. ValueError for anything else — swe.houses would silently fall back to
    Placidus for unknown letters, and first-letter cutting lands the wrong system for
    some inputs ("Polich-Page" would cut to P, "Krusinski" to K)."""
    word = "" if value is None else str(value).strip().lower()
    if not word:
        return "P"
    for letter, house_name in HOUSE_NAMES.items():
        if house_name.lower() == word:
            return letter
    if len(word) == 1 and word.upper() in HOUSE_NAMES:
        return word.upper()
    valid = ", ".join(f"{k} ({v})" for k, v in HOUSE_NAMES.items())
    raise ChartError(f"Unsupported house system {value!r}; use one of: {valid} (names or single letters).")


def _checked_polar_system(house_system, lat, jd) -> str:
    """The house letter back, rejecting Placidus and Koch above the polar circles,
    where swe.houses raises. The limit follows the birth date: swe.houses fails past
    90 degrees minus the true obliquity, and the obliquity drifts with the date, so
    the check runs against the chart's own obliquity rather than a fixed latitude.
    The rejection belongs at the seam, where the caller can still fix the request;
    raw-constructed Charts bypass it, and natal_chart's wrap stays the backstop
    there. Every other supported system works at any latitude (all seven probed at
    89.9), so the error names them."""
    if house_system in ("P", "K"):
        limit = 90 - _true_obliquity(jd) - POLAR_HOUSE_MARGIN
        if abs(lat) > limit:
            others = ", ".join(f"{k} ({v})" for k, v in HOUSE_NAMES.items() if k not in ("P", "K"))
            shown = math.floor(limit * 1000) / 1000   # floor: never display above the rejected latitude
            raise ChartError(f"{HOUSE_NAMES[house_system]} houses are undefined above the "
                             f"polar circles (past {shown:.3f} degrees at this birth moment), "
                             f"got {lat}; every other supported system works there: {others}.")
    return house_system


def _checked_zone(tz) -> str:
    """The tz string back, after a ZoneInfo sanity check. ChartError when unusable."""
    try:
        zone_of(tz)
    except (KeyError, ValueError, TypeError, OSError) as e:
        # OSError: some older CPython builds raise it here, not ZoneInfoNotFoundError
        raise ChartError(f"Unknown time zone {tz!r}; pass an IANA zone name like Asia/Kolkata.") from e
    return tz


def chart_from_args(name, datetime_utc, lat, lon, house_system=None, tz="UTC") -> Chart:
    """A Chart from external tool arguments (the seam the MCP server calls): every
    field is validated and the birth moment converted to UT, raising ValueError with a
    message that says what to fix. datetime_utc follows the chart-file rule: an
    offset-bearing wall clock is converted to UT, a naive one reads as UT, and a
    trailing "Z" counts as UTC (fromisoformat rejects it on Python 3.10); sub-second
    precision is dropped (the tuple keeps whole seconds). house_system takes a name or
    letter; tz takes an IANA zone; coordinates are degrees, east/north positive, and
    numeric strings are accepted. Placidus and Koch are rejected above the polar
    circles (see _checked_polar_system); every other house system works at any latitude."""
    if not isinstance(datetime_utc, str):
        raise ChartError(f"datetime_utc must be an ISO 8601 string, got {datetime_utc!r}.")
    iso = datetime_utc.strip()
    if iso.endswith(("Z", "z")):
        iso = iso[:-1] + "+00:00"
    try:
        dt = datetime.fromisoformat(iso)
    except (ValueError, TypeError) as e:
        raise ChartError(f"datetime_utc is not an ISO 8601 timestamp: {datetime_utc!r} ({e}).") from e
    try:
        if dt.tzinfo is not None:
            dt = dt.astimezone(timezone.utc)  # an offset-bearing wall clock reads as UT
    except OverflowError as e:
        # an offset that would push the moment past the representable calendar
        # (e.g. 0001-01-01T00:00+05:00) — same user-facing shape as any bad field
        raise ChartError(f"datetime_utc {datetime_utc!r} is outside the representable calendar.") from e
    ut = (dt.year, dt.month, dt.day, dt.hour + dt.minute / 60 + dt.second / 3600)
    lat_v = _checked_coord(lat, "latitude", -90, 90)
    lon_v = _checked_coord(lon, "longitude", -180, 180)
    house = _checked_polar_system(_checked_house(house_system), lat_v, julday(ut))
    return Chart(name="" if name is None else str(name),
                 birth_ut=ut, lat=lat_v, lon=lon_v, house_system=house, tz=_checked_zone(tz))


def load_chart(path=None) -> Chart:
    """Read the chart file (path, else $MAZALOT_CHART) into a Chart.

    Raises ValueError with a user-facing message when the path is missing or unreadable,
    or when a chart field fails validation; the caller decides how to show it.
    """
    path = path or os.environ.get("MAZALOT_CHART")
    if not path:
        raise ChartError("No chart: pass --chart PATH or set MAZALOT_CHART (see examples/chart.example.json).")
    try:
        with open(path, encoding="utf-8") as f:
            raw = json.load(f)
    except (OSError, ValueError, TypeError) as e:
        # ValueError: malformed JSON (JSONDecodeError); TypeError: the JSON root is not an object.
        raise ChartError(f"Cannot read chart file {path}: {e!r}") from e
    if not isinstance(raw, dict):
        raise ChartError(f"Cannot read chart file {path}: the file's JSON root is not an object.")
    try:
        return chart_from_args(name=raw.get("name", ""), datetime_utc=raw["datetime_utc"],
                               lat=raw["lat"], lon=raw["lon"],
                               house_system=raw.get("house_system"), tz=raw.get("tz", "UTC"))
    except KeyError as e:
        raise ChartError(f"Cannot read chart file {path}: missing {e} in the chart file.") from e
    except ValueError as e:
        # the validation messages already say what to fix; the file name is context
        raise ChartError(f"Cannot read chart file {path}: {e}") from e


def with_tz(chart, tz) -> Chart:
    """The chart with its display zone overridden. Raises ChartError for an unknown zone,
    before the caller has printed anything."""
    return replace(chart, tz=_checked_zone(tz))


def ephe_ready() -> bool:
    """True when the files natal_chart, the transits loop and sky_data's fixstars
    read are in place (the wrapper fetches them; a partial set fails the printers'
    gates instead of dying mid-report)."""
    return all(os.path.exists(os.path.join(EPHE_PATH, f))
               for f in ("seas_18.se1", "sepl_18.se1", "semo_18.se1", "sefstars.txt"))


# ---------------------------------------------------------------- time and angles


def julday(ut) -> float:
    """Julian day of (year, month, day, decimal hour) in UT."""
    return swe.julday(*ut)


def jd_of(dt) -> float:
    """Julian day of an aware datetime."""
    u = dt.astimezone(timezone.utc)
    return swe.julday(u.year, u.month, u.day, u.hour + u.minute / 60 + u.second / 3600)


def dt_of(jd, tz) -> datetime:
    """Aware datetime of a Julian day, in the zone `tz`."""
    y, m, d, h = swe.revjul(jd)
    return (datetime(y, m, d, tzinfo=timezone.utc) + timedelta(hours=h)).astimezone(tz)


def date_of(jd) -> str:
    """`YYYY-MM-DD` of a Julian day."""
    return "%04d-%02d-%02d" % swe.revjul(jd)[:3]


def now_jd() -> float:
    """Julian day of today, UT midnight basis (as the dasha tables use)."""
    return swe.julday(*time.gmtime()[:3], 0)


def diff(a, b) -> float:
    """Signed angle a - b in [-180, 180): at opposition both orders give -180."""
    return (a - b + 180) % 360 - 180


def norm360(x) -> float:
    """A longitude already reduced by the caller's `x % 360`, with that modulo's
    exact-360.0 result (a tiny negative dividend wraps to exactly 360.0) read as 0.0.
    The modulo itself stays at the call sites: every one passes `x % 360`."""
    return 0.0 if x == 360.0 else x


def bisect(f, lo, hi) -> float:
    flo = f(lo)
    for _ in range(40):
        mid = (lo + hi) / 2
        fm = f(mid)
        if (fm > 0) == (flo > 0):
            lo, flo = mid, fm
        else:
            hi = mid
    return (lo + hi) / 2


# Window for calling two crossing times the same event: bisection's 40 iterations stall a
# few 1e-7 short of their target at Julian-day magnitudes (float spacing ~5e-10 at 2.4e6;
# measured 1.452e-7 d apart in the station-tangency repro), so an exact touch found from
# either side of a shared boundary lands that far apart. Far below any separable event pair.
BISECT_TIME_EPS = 1e-6


# ---------------------------------------------------------------- positions


def _position_full(jd, body):
    """Full calc_ut result with position()'s Moshier-fallback check."""
    what = f"Computing the position of {BODY_NAMES.get(body, f'body {body}')}"
    res, retflag = _swe(what, swe.calc_ut, jd, body, FLAGS)
    if not retflag & swe.FLG_SWIEPH:
        raise ChartError(
            f"{what}: the positions come from Swiss Ephemeris's built-in Moshier "
            f"ephemeris — the data files in {EPHE_PATH} are missing or incomplete, or do not "
            f"reach this date. ./transits downloads them (transits.py alone does not); or point "
            f"MAZALOT_EPHE_PATH at a complete set.",
            public=EPHE_PUBLIC,
        )
    return res


def position(jd, body):
    """(longitude, speed) of `body` at Julian day `jd`.

    Raises ChartError when Swiss Ephemeris fell back to its built-in Moshier
    ephemeris, so no caller ever silently gets lower-precision positions.
    """
    res = _position_full(jd, body)
    return res[0], res[3]


def _azalt(jd, geo, res3) -> float:
    """Apparent altitude of a body at (lon, lat, dist) `res3` from `geo`
    ((lon, lat, height)), degrees, negative below the horizon."""
    return _swe("Computing an altitude", swe.azalt, jd, swe.ECL2HOR, geo, 0, 10, res3)[1]


def altitude(jd, body, geo) -> float:
    """Apparent altitude of `body` at Julian day `jd` from `geo` ((lon, lat, height)),
    degrees, negative below the horizon."""
    return _azalt(jd, geo, _position_full(jd, body)[:3])


def ayanamsa(jd) -> float:
    """The Lahiri ayanamsa (the one engine-wide sidereal zodiac) at Julian day jd.

    With nutation, like the longitudes of position() it is taken from, so that nutation
    cancels out of the difference. swe.get_ayanamsa_ut leaves it out (up to 19 arcseconds)."""
    return _swe("Computing the ayanamsa", swe.get_ayanamsa_ex_ut, jd, swe.FLG_SWIEPH)[1]


def natal_points(chart) -> list:
    """[(name, longitude)] of the tracked bodies plus Asc and MC at the birth moment.

    The list transit comparison uses: names match movers().
    """
    pts = [(name, position(chart.jd, body)[0]) for name, body in BODIES]
    _, ascmc = _swe(_houses_what(chart), swe.houses, chart.jd, chart.lat, chart.lon,
                    chart.house_system.encode())
    pts += [("Asc", ascmc[0]), ("MC", ascmc[1])]
    return pts


class NatalChart(NamedTuple):
    ayan: float        # Lahiri ayanamsa
    cusps: tuple       # twelve house cusps, tropical
    points: list       # [(name, longitude)] — angles first, then bodies, S.Node after N.Node (mean)
    mean_node: float

    @property
    def sid(self) -> dict:
        """{name: sidereal longitude} of points, the engine-wide Lahiri frame."""
        return {n: norm360((lon - self.ayan) % 360) for n, lon in self.points}


def natal_chart(chart) -> NatalChart:
    """Tropical natal data: ayanamsa, house cusps, all listed points, mean node longitude."""
    jd = chart.jd
    ayan = ayanamsa(jd)
    cusps, ascmc = _swe(_houses_what(chart), swe.houses, jd, chart.lat, chart.lon,
                        chart.house_system.encode())
    pts = [(n, position(jd, b)[0]) for n, b in POINTS]
    node = dict(pts)["N.Node (mean)"]
    pts.insert(12, ("S.Node (mean)", (node + 180) % 360))
    return NatalChart(ayan, cusps, [("Ascendant", ascmc[0]), ("Midheaven", ascmc[1])] + pts, node)


# ---------------------------------------------------------------- transits


def movers(fast=False) -> list:
    """[(name, body id)] the transit report tracks: everything but the untracked true apogee,
    and without the fast personal points unless `fast`."""
    return [(n, b) for n, b in BODIES if n not in UNTRACKED and (fast or n not in FAST)]


class AspectHit(NamedTuple):
    mover: str
    aspect: str
    natal: str
    orb: float        # absolute orb in degrees
    applying: bool
    retro: bool


def aspects_now(jd, moving, natal, orb) -> list:
    """AspectHits within `orb` degrees at Julian day `jd`.

    `moving` is a movers() list, `natal` a natal_points() list. Unsorted.
    """
    hits = []
    for tname, body in moving:
        lon, speed = position(jd, body)
        for nname, nlon in natal:
            for aname, angle in ASPECTS:
                for sgn in ((1,) if angle in (0, 180) else (1, -1)):
                    d = diff(lon, nlon + sgn * angle)
                    if abs(d) <= orb:
                        # applying = the gap is closing
                        hits.append(AspectHit(tname, aname, nname, abs(d),
                                              applying=(d < 0) == (speed > 0), retro=speed < 0))
    return hits


class TransitEvent(NamedTuple):
    jd: float
    kind: str          # "exact" or "station"
    body: str
    retro: bool
    lon: float = 0.0   # station longitude
    aspect: str = ""   # exact hits only
    natal: str = ""
    natal_lon: float = 0.0


class Ingress(NamedTuple):
    jd: float
    body: str
    retro: bool       # the crossing walked backward (direction-derived, not speed)
    from_sign: int    # sidereal sign index left
    to_sign: int      # sidereal sign index entered


# Upper bound for scan_events' window: the walk is linear in days/step, so a bad
# argument could otherwise set the ephemeris walking for years of steps. Ten years
# is far past any window a person reads (the CLI default is 60 days), and the step
# cap keeps a tiny `step` from doing the same damage through the other knob.
MAX_SCAN_DAYS = 3660
MAX_SCAN_STEPS = MAX_SCAN_DAYS * 4   # days/step at the default 0.25-day resolution


def check_scan_window(days):
    """Raise ChartError unless `days` names a window scan_events will walk."""
    if not days > 0:
        raise ChartError(f"days must be positive, got {days}.")
    if days > MAX_SCAN_DAYS:
        raise ChartError(f"days must not exceed the scan cap of {MAX_SCAN_DAYS}, got {days}.")


def scan_events(jd0, moving, natal, days, step=0.25) -> list:
    """Exact hits and stations in the `days` after Julian day `jd0`.

    Walks forward in `step`-day increments and bisects each crossing — the resolution
    the CLI has always used. The walk covers `int(days / step)` full steps: a window
    `step` does not divide exactly (in floating point — 0.1 into 0.3 truncates to 2)
    ends early, and the guards compare exactly too, so a step an ulp over `days` is
    refused. The CLI's integer days over 0.25-day steps always divide.

    A step that contains a station is split at the station time before the aspect
    scan: the approach and the retreat can each cross an aspect angle while the
    step's endpoints sit on the same side, which the endpoint test alone would miss.
    Assumes at most one station per step.

    A touch exactly at the station turns into a shared boundary zero — but only when
    the station's distance to the angle is exactly 0.0 in floating point; a station
    an ulp off the angle reports no exact there. The station time itself is known
    only to bisect's precision, so a crossing inside that gap of the station may
    land in the neighbouring half — inside the dedupe window, so no output changes.

    Ordered by body, then time; sort by jd for display.
    """
    check_scan_window(days)
    if not step > 0:
        raise ChartError(f"step must be positive, got {step}.")
    if days / step > MAX_SCAN_STEPS:
        raise ChartError(f"days/step must stay at or under the scan cap of {MAX_SCAN_STEPS} "
                         f"steps, got {days}/{step}.")
    if days / step < 1:
        raise ChartError(f"step must not be larger than days, got days={days}, step={step}.")
    events = []
    n = int(days / step)
    for tname, body in moving:
        prev_lon, prev_speed = position(jd0, body)
        last_hit = {}   # (natal, aspect, sign) -> last recorded exact time, for BISECT_TIME_EPS
        for i in range(1, n + 1):
            jd = jd0 + i * step
            lon, speed = position(jd, body)
            windows = [(jd - step, prev_lon)]
            if (speed > 0) != (prev_speed > 0) and tname not in (NODE_NAME, "Lilith(mean)"):
                t = bisect(lambda x: position(x, body)[1], jd - step, jd)
                s_lon = position(t, body)[0]
                windows.append((t, s_lon))
                events.append(TransitEvent(jd=t, kind="station", body=tname,
                                           retro=not (speed > 0), lon=s_lon))
            windows.append((jd, lon))
            for nname, nlon in natal:
                for aname, angle in ASPECTS:
                    for sgn in ((1,) if angle in (0, 180) else (1, -1)):
                        target = nlon + sgn * angle
                        for (t_a, lon_a), (t_b, lon_b) in zip(windows, windows[1:]):
                            a, b = diff(lon_a, target), diff(lon_b, target)
                            if (a > 0) != (b > 0) and abs(a) < 10 and abs(b) < 10:
                                t = bisect(lambda x: diff(position(x, body)[0], target), t_a, t_b)
                                key = (nname, aname, sgn)
                                prev = last_hit.get(key)
                                if prev is not None and abs(t - prev) < BISECT_TIME_EPS:
                                    continue   # a touch exactly at the station (or a step
                                    # boundary) fires on both sides of the shared endpoint
                                last_hit[key] = t
                                events.append(TransitEvent(jd=t, kind="exact", body=tname,
                                                           retro=position(t, body)[1] < 0,
                                                           aspect=aname, natal=nname, natal_lon=nlon))
            prev_lon, prev_speed = lon, speed
    return events


def _sid_speed(jd, body):
    """(Sidereal longitude, speed) of `body` at Julian day jd: position() plus the
    same ayanamsa frame math _sid applies — the engine-wide frame (position minus
    the Lahiri ayanamsa), the one the printers convert with."""
    lon, speed = position(jd, body)
    return norm360((lon - ayanamsa(jd)) % 360), speed


def _sid(jd, body):
    """Sidereal longitude of `body` at Julian day jd: the engine-wide frame
    (position minus the Lahiri ayanamsa), the one the printers convert with."""
    return _sid_speed(jd, body)[0]


def ingresses(jd0, moving, days) -> list:
    """Sidereal sign ingresses of `moving` in the `days` after Julian day `jd0`.

    Walks each body one INGRESS_WALK_STEP at a time, splits each step at a speed
    flip the way scan_events splits a station step (a body can cross a boundary
    and return inside one step), and bisects every boundary a sub-window's
    endpoints straddle. The step is fixed, not a parameter — see the
    INGRESS_WALK_STEP comment for the measured rationale, the station split and
    what remains; the one-line consequence: no step knob is offered, and a
    supplied step could skip or double-cross a boundary silently. The frame is the
    engine-wide sidereal one, position() minus ayanamsa() (Lahiri), as in the
    printers, so every surface reports the same signs; Swiss Ephemeris's own
    FLG_SIDEREAL gives the same places (tests/test_sidereal.py). A backward
    crossing is a real retrograde re-entry, and it lands in
    `retro`: the flag is derived from the walked direction, not from the speed —
    the speed sampled at the bisected moment is float noise beside a station, and
    a backward crossing sampled with speed +1e-9 would misprint "enters".
    A retrograde loop crosses
    its boundary several times in a year (Saturn in 2027), so the walk continues
    after a hit and every crossing is reported, undeduped. Like scan_events and
    eclipses(), the searches start strictly after jd0: an ingress whose exact
    moment sits on jd0 is not reported. The window rules of check_scan_window
    apply. The walk covers
    `int(days / INGRESS_WALK_STEP)` full steps, so a fractional trailing window
    is not searched — scan_events truncates the same way, and the CLI always
    passes whole days. Ordered by body, then time like
    scan_events; sort by jd for display.
    """
    check_scan_window(days)
    events = []
    n = int(days / INGRESS_WALK_STEP)

    def crossing(name, body, fa, fb, lo, hi):
        # One window's boundary test — the fa/fb shape: adjacency check, forward or
        # backward target, bisect on the signed sidereal distance, a retro flag
        # derived from the walked direction, never from the speed.
        if fa == fb:
            return
        if fb == (fa + 1) % 12:          # forward crossing
            target = 30.0 * (fa + 1)
        elif fb == (fa - 1) % 12:        # backward crossing
            target = 30.0 * fa
        else:
            raise ChartError(f"{name} moved from sign {fa} to sign {fb} inside one "
                             f"{INGRESS_WALK_STEP}-day ingresses step; the walk would "
                             f"misreport it — INGRESS_WALK_STEP needs re-measuring.")
        t = bisect(lambda x: diff(_sid(x, body), target % 360.0), lo, hi)
        events.append(Ingress(jd=t, body=name, retro=fb == (fa - 1) % 12,
                              from_sign=fa, to_sign=fb))

    for name, body in moving:
        # The % 12 guards are belt-and-braces: redundant with the producer normalization
        # (_sid_speed's norm360 keeps 360.0 out), kept for the walk's samples.
        fa_sid, prev_speed = _sid_speed(jd0, body)
        fa = int(fa_sid // 30) % 12
        for i in range(1, n + 1):
            jd = jd0 + i * INGRESS_WALK_STEP
            fb_sid, speed = _sid_speed(jd, body)
            fb = int(fb_sid // 30) % 12
            split = ((speed > 0) != (prev_speed > 0)
                     and name not in (NODE_NAME, "Lilith(mean)"))
            if fb == fa and not split:
                prev_speed = speed
                continue
            if split:
                t = bisect(lambda x: position(x, body)[1], jd - INGRESS_WALK_STEP, jd)
                fs = int(_sid_speed(t, body)[0] // 30) % 12
                crossing(name, body, fa, fs, jd - INGRESS_WALK_STEP, t)
                crossing(name, body, fs, fb, t, jd)
            else:
                crossing(name, body, fa, fb, jd - INGRESS_WALK_STEP, jd)
            fa = fb
            prev_speed = speed
    return events


# ---------------------------------------------------------------- eclipses

# The step between one same-kind find and the next search in eclipses(): an eclipse's
# whole global span is a few hours and two same-kind eclipses are at least one
# lunation apart (an eclipse needs a new or full moon), so a 1-day step can neither
# re-find an eclipse nor skip the next one.
ECLIPSE_WALK_STEP = 1.0

# Step for ingresses()' sign walk, fixed rather than a parameter: a larger step
# could straddle two sign boundaries. The Moon's sidereal motion peaked at 15.22
# deg/day over a full-2027 walk (measured) and signs are 30 degrees wide, so a
# 1-day step cannot skip or double-cross a boundary; a caller-supplied step would
# silently break that guarantee, so none is offered (ingresses() still raises if a
# future motion change ever breaks it). A step whose endpoints' speeds flip sign
# is split at the station time the way scan_events splits a station step, so a
# body that crosses a boundary and returns inside one step reports both crossings.
# What remains: the walk assumes at most one station per step (same as
# scan_events), and a touch too shallow to show at the split reports no ingress:
# both sub-windows' endpoints stay on the same sign. The split sits at the tropical
# station, while the boundary is sidereal, and the ayanamsa's drift (3.8e-5
# deg/day on average, -0.5e-5 to 10.4e-5 with nutation) turns the sidereal longitude
# around at a slightly different time: up to about four hours away for Pluto, but there
# the longitude is so flat that the touch missed is under 0.03 arcsecond deep for every
# body (measured, 2024-2033). The loud ChartError covers only multi-sign jumps.
INGRESS_WALK_STEP = 1.0


class EclipseLocal(NamedTuple):
    """One eclipse's view from one place. Solar contacts and lunar phase times follow
    the search functions' layouts (see eclipses()); a contact below this place's
    horizon is 0.0, so pair a zero begin/end with rise/set. Swiss Ephemeris zeroes
    those itself for the Moon but not for the Sun, where _solar_local does it.
    When the maximum is below the horizon, Swiss Ephemeris reports the moment of rise
    or set nearest to it instead: max_at then says which, and max, magnitude,
    obscuration and alt_max belong to that moment, not to the maximum.
    ltype names the eclipse type at this place, decoded from the local search's flag:
    a central eclipse can be globally annular-total while totality holds at this spot,
    so it need not match Eclipse.type."""
    begin: float        # solar: first contact; lunar: partial phase begins (UT); 0.0 if not visible
    max: float          # local maximum (UT), up to ~1 h from Eclipse.jd; or rise/set, see max_at
    end: float          # solar: fourth contact; lunar: partial phase ends; 0.0 if not visible
    tot_begin: float    # solar: second contact; lunar: totality begins; 0.0 when no central phase here
    tot_end: float      # solar: third contact; lunar: totality ends; 0.0 likewise
    magnitude: float    # solar: fraction of the diameter covered; lunar: umbral magnitude at max
    obscuration: float  # solar: fraction of the area covered; lunar: penumbral magnitude
    alt_max: float      # apparent altitude of the eclipsed body at local maximum, degrees
    rise: float         # sunrise (solar) or moonrise (lunar) during the eclipse; 0.0 when none
    set: float          # sunset (solar) or moonset (lunar) during the eclipse; 0.0 when none
    ltype: str = ""     # the eclipse type here, from the local search's flag; "" only in hand-built rows
    max_at: str = ""    # "rise" or "set" when the maximum is below the horizon and max is that moment


class Eclipse(NamedTuple):
    """One eclipse: when (global maximum, UT), what kind and type, where the luminaries
    sat, the lunar phase times (global facts — every place sees the shadow entry at the
    same moment), and, when the caller passed `geo`, how it looks from that place.
    Solar phase times make no sense globally (first and last contact happen at
    different places on Earth), so solar events carry only the local view."""
    jd: float            # time of greatest eclipse (UT); strictly after the search start
    kind: str            # "solar" or "lunar"
    type: str            # "total", "annular", "annular-total", "partial" or "penumbral"
    sun_lon: float       # tropical longitudes at maximum (solar: the two are equal)
    moon_lon: float
    partial: tuple       # lunar (partial phase begin, end), UT; solar (0.0, 0.0)
    totality: tuple      # lunar (totality begin, end), UT; solar (0.0, 0.0) — solar totality is local
    penumbral: tuple     # lunar (penumbral phase begin, end), UT; solar (0.0, 0.0)
    local: Optional[EclipseLocal]   # from `geo`; None when no geo passed or not observable there


# Eclipse-type bits of the search functions' return flag, highest priority first: a
# total lunar eclipse also sets partial-phase conditions internally, and the local
# searches add visibility bits (ECL_VISIBLE and friends), so the first matching bit
# names the type and the rest are ignored. Pinned on pyswisseph 2.10.03; re-probe on a
# version bump.
_SOLAR_TYPES = ((swe.ECL_TOTAL, "total"), (swe.ECL_ANNULAR_TOTAL, "annular-total"),
                (swe.ECL_ANNULAR, "annular"), (swe.ECL_PARTIAL, "partial"))
_LUNAR_TYPES = ((swe.ECL_TOTAL, "total"), (swe.ECL_PARTIAL, "partial"),
                (swe.ECL_PENUMBRAL, "penumbral"))


def _eclipse_type(ret, table) -> str:
    for bit, name in table:
        if ret & bit:
            return name
    raise ChartError(f"Swiss Ephemeris reported an eclipse type mazalot does not know "
                     f"(flag {ret}); the type tables in engine.py need a new entry.")


# The solar eclipses of 1800 to 2200 where NASA's catalogue (eclipse.gsfc.nasa.gov/SEcat5/) names another
# type than Swiss Ephemeris. These are marginal cases between annular, total and hybrid
# ("annular-total"), and the orrery page prints NASA's. The keys are Swiss Ephemeris's UT date of the
# maximum, which can differ from the date NASA prints for an eclipse near 0h; tests/test_eclipses.py
# compares every eclipse with the catalogue.
_NASA_SOLAR_TYPES = {
    **dict.fromkeys(((1822, 2, 21), (1840, 3, 4), (1858, 3, 15), (1876, 3, 25), (1927, 1, 3),
                     (1948, 5, 9), (2146, 3, 12), (2191, 4, 23)), "annular"),
    **dict.fromkeys(((1825, 12, 9), (2172, 10, 17)), "annular-total"),
}


def _local_solar_type(jd_max, ret) -> str:
    """The type at one place. Where NASA has no totality anywhere, none is claimed here either."""
    here = _eclipse_type(ret, _SOLAR_TYPES)
    if here == "total" and _NASA_SOLAR_TYPES.get(swe.revjul(jd_max)[:3]) == "annular":
        return "annular"
    return here


def _lunar_phases(tret) -> tuple:
    """((partial begin, end), (totality begin, end), (penumbral begin, end)) from a
    lunar search's tret. Index layout pinned empirically on pyswisseph 2.10.03:
    [2]/[3] partial, [4]/[5] totality, [6]/[7] penumbral ([1] stays 0); a
    penumbral-only eclipse zeroes [2]–[5]."""
    return ((tret[2], tret[3]), (tret[4], tret[5]), (tret[6], tret[7]))


def _matched_local(jd_max, geo, loc_fn, what) -> Optional[tuple]:
    """(ret, tret, attr) when the eclipse whose global maximum is `jd_max` is
    observable from `geo`, else None. The loc search finds the next observable eclipse
    strictly after its start, so the search opens half a day early (a local maximum
    trails or leads the global one by up to about an hour across the Earth) and the
    answer is matched by time: two eclipses of one kind are a lunation apart, so a
    0.4-day match window cannot land on the wrong one. loc_fn returns a different
    (later) eclipse when this one is not observable from geo, and the observable
    criterion is the search's own, not recomputed here. The return flag comes back
    whole for the caller to decode: its type bits name the eclipse type here
    (_eclipse_type), and _solar_local reads which contacts are visible from it; the
    time match, not the flag, decides whether the eclipse is visible at all. Each
    unobservable event costs one search to the next observable one, up to years, and
    that search can pass the end of the ephemeris files: there Swiss Ephemeris falls
    back to Moshier without raising. The time match still returns None for such a
    later eclipse, and an event from eclipses() lies inside the files, whose window
    ends it asks for as positions first."""
    ret, tret, attr = _swe(what, loc_fn, jd_max - 0.5, geo, swe.FLG_SWIEPH)
    if abs(tret[0] - jd_max) > 0.4:
        return None
    return ret, tret, attr


def _max_at(jd_max, rise, set_) -> str:
    """Whether a local search's maximum is really the moment of rise or set: when the
    maximum is below the horizon, the search copies that time into it. The
    flag's ECL_MAX_VISIBLE is not used, since the lunar search can set it while it
    still returns rise or set (10 of 1708 cases at 28 made-up places, 2000-2040)."""
    def same(t):
        return t and abs(jd_max - t) < 1e-8   # a millisecond

    return "rise" if same(rise) else "set" if same(set_) else ""


def _solar_local(jd_max, geo) -> Optional[EclipseLocal]:
    """EclipseLocal of a solar eclipse from `geo` (see _matched_local). tret: [1]
    first contact, [0] local max, [4] fourth contact, [2]/[3] second/third (0.0 for a
    partial), [5]/[6] sunrise/sunset during; attr: [0] magnitude (diameter fraction),
    [2] obscuration (area fraction), [6] apparent solar altitude — layout pinned on
    pyswisseph 2.10.03. The flag's type bits become ltype, which can differ from the
    global type (a hybrid is total here while annular-total elsewhere). The search
    gives the time of a contact even when the Sun is below the horizon then, and only
    the flag's visibility bits tell; such a contact is made 0.0 here."""
    got = _matched_local(jd_max, geo, swe.sol_eclipse_when_loc, "Searching for a visible solar eclipse")
    if got is None:
        return None
    ret, tret, attr = got
    first, second, third, fourth = (
        t if ret & bit else 0.0 for t, bit in zip(tret[1:5], (
            swe.ECL_1ST_VISIBLE, swe.ECL_2ND_VISIBLE, swe.ECL_3RD_VISIBLE, swe.ECL_4TH_VISIBLE)))
    return EclipseLocal(first, tret[0], fourth, second, third,
                        attr[0], attr[2], attr[6], tret[5], tret[6],
                        _local_solar_type(jd_max, ret), _max_at(tret[0], tret[5], tret[6]))


def _lunar_local(jd_max, geo) -> Optional[EclipseLocal]:
    """EclipseLocal of a lunar eclipse from `geo` (see _matched_local). tret phases as
    _lunar_phases plus [8]/[9] moonrise/moonset during; attr: [0] umbral magnitude,
    [1] penumbral magnitude, [6] apparent lunar altitude — layout pinned on
    pyswisseph 2.10.03. The flag's type bits become ltype (the lunar printers label
    their spans with the global type, so this field is informational only). The
    decode still raises on an unknown flag — the same loud contract the global
    type's decode has: a flag mazalot cannot read must never silently label an
    event, so the raise is by design, not an oversight."""
    got = _matched_local(jd_max, geo, swe.lun_eclipse_when_loc, "Searching for a visible lunar eclipse")
    if got is None:
        return None
    ret, tret, attr = got
    return EclipseLocal(tret[2], tret[0], tret[3], tret[4], tret[5],
                        attr[0], attr[1], attr[6], tret[8], tret[9],
                        _eclipse_type(ret, _LUNAR_TYPES), _max_at(tret[0], tret[8], tret[9]))


def eclipse_edge(ev) -> str:
    """What this place sees best of the eclipse `ev` when its maximum is below the horizon: "sunrise",
    "sunset", "moonrise" or "moonset" (EclipseLocal.max_at). Empty when the maximum can be seen."""
    at = ev.local.max_at if ev.local else ""
    return at and ("sun" if ev.kind == "solar" else "moon") + at


def eclipse_local(ev, geo) -> Optional[EclipseLocal]:
    """The local view of the eclipse event `ev` (an Eclipse from eclipses()) from `geo`,
    dispatching on ev.kind; the same Optional[EclipseLocal] contract the geo= path
    has."""
    if ev.kind == "solar":
        return _solar_local(ev.jd, geo)
    if ev.kind == "lunar":
        return _lunar_local(ev.jd, geo)
    raise ChartError(f"eclipse_local: unknown eclipse kind {ev.kind!r}.")


def eclipses(jd0, days, geo=None) -> list:
    """Solar and lunar eclipses in the `days` after Julian day `jd0`, earliest first.

    Swiss Ephemeris searches strictly after the start time, so an eclipse whose
    maximum sits exactly on jd0 is not included. Each kind is walked one find at a
    time, restarting ECLIPSE_WALK_STEP days past each find; the walk bound
    int(days / 29) + 3 follows from the one-lunation lower bound between two
    same-kind eclipses, so it cannot truncate a real eclipse, and a find at or before
    its search start would be a Swiss Ephemeris malfunction, refused loudly rather
    than reported as an event. Lunar phase times are global and come in the `partial`,
    `totality` and `penumbral` tuples. With `geo` (a chart's (lon, lat, height)),
    each event's `local` is the view from that place, or None when the search finds
    no observable phase of the eclipse there — its criterion is stricter than
    above-the-horizon at maximum, so trust it rather than an altitude recomputation.
    The window rules of check_scan_window apply. A window reaching past the ephemeris
    files raises ChartError: the eclipse searches themselves fall back to Moshier without
    saying so, so both ends are asked for as positions first. Only the two ends are
    asked for, so this assumes the data files have no gap inside the window."""
    check_scan_window(days)
    end = jd0 + days
    for edge in (jd0, end):
        for body in (swe.SUN, swe.MOON):
            position(edge, body)
    bound = int(days / 29) + 3
    found = []
    jd = jd0
    for _ in range(bound):
        ret, tret = _swe("Searching for a solar eclipse", swe.sol_eclipse_when_glob,
                         jd, swe.FLG_SWIEPH, 0)
        if not jd < tret[0]:
            raise ChartError(f"The solar eclipse search returned an eclipse at or before "
                             f"its search start ({tret[0]} <= {jd}); refusing to report it.")
        if tret[0] > end:
            break
        found.append(Eclipse(jd=tret[0], kind="solar",
                             type=_NASA_SOLAR_TYPES.get(swe.revjul(tret[0])[:3]) or _eclipse_type(ret, _SOLAR_TYPES),
                             sun_lon=position(tret[0], swe.SUN)[0],
                             moon_lon=position(tret[0], swe.MOON)[0],
                             partial=(0.0, 0.0), totality=(0.0, 0.0), penumbral=(0.0, 0.0),
                             local=None if geo is None else _solar_local(tret[0], geo)))
        jd = tret[0] + ECLIPSE_WALK_STEP
    jd = jd0
    for _ in range(bound):
        ret, tret = _swe("Searching for a lunar eclipse", swe.lun_eclipse_when,
                         jd, swe.FLG_SWIEPH, 0)
        if not jd < tret[0]:
            raise ChartError(f"The lunar eclipse search returned an eclipse at or before "
                             f"its search start ({tret[0]} <= {jd}); refusing to report it.")
        if tret[0] > end:
            break
        partial, totality, penumbral = _lunar_phases(tret)
        found.append(Eclipse(jd=tret[0], kind="lunar", type=_eclipse_type(ret, _LUNAR_TYPES),
                             sun_lon=position(tret[0], swe.SUN)[0],
                             moon_lon=position(tret[0], swe.MOON)[0],
                             partial=partial, totality=totality, penumbral=penumbral,
                             local=None if geo is None else _lunar_local(tret[0], geo)))
        jd = tret[0] + ECLIPSE_WALK_STEP
    return sorted(found, key=lambda e: e.jd)


# ---------------------------------------------------------------- vedic divisions


def navamsa_sign(sid) -> int:
    """D9 (navamsa) sign index of a sidereal longitude."""
    sign, pada = int(sid // 30), int(sid % 30 // (30 / 9))
    start = (sign, sign + 8, sign + 4)[sign % 3]
    return (start + pada) % 12


def nakshatra_of(sid) -> tuple:
    """(name, pada, lord, deity) of a sidereal longitude."""
    i = int(sid // (360 / 27))
    pada = int(sid % (360 / 27) // (360 / 108)) + 1
    name, deity = NAKSHATRAS[i]
    return name, pada, NAK_LORDS[i % 9], deity


def edge_of(sid, width) -> float:
    """Arcminutes to the nearer boundary of a division `width` degrees wide."""
    off = sid % 30 % width
    return min(off, width - off) * 60


def d20_of(sid) -> tuple:
    """(D20 sign index, goddess, arcminutes to the nearer boundary)."""
    sign, part = int(sid // 30), int(sid % 30 // 1.5)
    start = (0, 8, 4)[sign % 3]  # movable from Aries, fixed from Sagittarius, dual from Leo
    return (start + part) % 12, (D20_ODD if sign % 2 == 0 else D20_EVEN)[part], edge_of(sid, 1.5)


def d60_of(sid) -> tuple:
    """(D60 sign index, list-A deity, (list-B deity, nature), arcminutes to the nearer boundary)."""
    sign, part = int(sid // 30), int(sid % 30 * 2)
    k = part if sign % 2 == 0 else 59 - part
    return (sign + part) % 12, D60_A[k], D60_B[k], edge_of(sid, 0.5)


def placidus_house(lon, cusps):
    for h in range(12):
        a, b = cusps[h], cusps[(h + 1) % 12]
        if (lon - a) % 360 < (b - a) % 360:
            return h + 1


def shown(sid) -> list:
    """[(name, sidereal lon)] the divisional tables list: everything but the true node,
    with Ketu named."""
    return [("Ketu (mean)" if n == "S.Node (mean)" else "Rahu (mean)" if n == "N.Node (mean)" else n, s)
            for n, s in sid.items() if n != "N.Node (true)"]


def serpent_points(sid) -> list:
    """[(name, sidereal lon)] of points in nakshatras ruled by Rahu or Ketu, or presided over
    by serpents (Ashlesha: the Nagas; U.Bhadrapada: Ahirbudhnya). Skips the Midheaven and the nodes."""
    rows = []
    for n, s in sid.items():
        if n == "Midheaven" or "Node" in n:
            continue
        i = int(s // (360 / 27))
        if NAK_LORDS[i % 9] in ("Rahu", "Ketu") or NAKSHATRAS[i][0] in ("Ashlesha", "U.Bhadrapada"):
            rows.append((n, s))
    return rows


def gandanta_points(sid) -> list:
    """[(name, sidereal lon)] in the broad gandanta band: the last 3°20' of a water sign or the
    first 3°20' of a fire sign (stricter definitions use about a degree)."""
    rows = []
    for n, s in sid.items():
        if n == "Midheaven" or "Node" in n:
            continue
        sign, deg = int(s // 30), s % 30
        if (sign in (3, 7, 11) and deg >= 30 - 10 / 3) or (sign in (0, 4, 8) and deg < 10 / 3):
            rows.append((n, s))
    return rows


def near_bendings(points, mean_node, within=3.0) -> list:
    """[(name, degrees from exact)] of points within `within` of a square to the mean nodal axis."""
    hits = [(n, abs((lon - mean_node) % 180 - 90)) for n, lon in points if "Node" not in n]
    return [(n, off) for n, off in hits if off <= within]


def chara_karakas(sid) -> list:
    """The seven classical planets ranked by degree within their sidereal sign, highest first."""
    classical = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn"]
    return sorted(classical, key=lambda n: -(sid[n] % 30))


def karakamsa_cotenants(sid, ak) -> list:
    """Names in `sid` sharing the Atmakaraka `ak`'s D9 sign, bar `ak` itself and the
    true (osculating) points."""
    d9 = navamsa_sign(sid[ak])
    true = {"N.Node (true)", "Lilith (true)"}
    return [n for n in sid if n != ak and n not in true and navamsa_sign(sid[n]) == d9]


# ---------------------------------------------------------------- dasha, hora, liberation, sky


class DashaPeriod(NamedTuple):
    lord: str
    start: float
    end: float
    current: bool


class Vimshottari(NamedTuple):
    mahas: list              # [DashaPeriod] all nine mahadashas
    current_md: Optional[str]
    current_start: float
    antars: list             # [DashaPeriod] the current mahadasha's antardashas, [] if none is current


def vimshottari(moon_sid, birth_jd, now_jd) -> Vimshottari:
    """Vimshottari periods from a sidereal Moon. 365.25-day years, good to a few days."""
    i = int(moon_sid // (360 / 27))
    first = i % 9
    start = birth_jd - (moon_sid % (360 / 27)) / (360 / 27) * DASHA_YEARS[NAK_LORDS[first]] * 365.25
    mahas = []
    current_md = current_start = None
    for k in range(9):
        md = NAK_LORDS[(first + k) % 9]
        end = start + DASHA_YEARS[md] * 365.25
        mahas.append(DashaPeriod(md, start, end, start <= now_jd < end))
        if start <= now_jd < end:
            current_md, current_start = md, start
        start = end
    antars = []
    if current_md:
        a = current_start
        for k in range(9):
            ad = NAK_LORDS[(NAK_LORDS.index(current_md) + k) % 9]
            e = a + DASHA_YEARS[current_md] * DASHA_YEARS[ad] / 120 * 365.25
            antars.append(DashaPeriod(ad, a, e, a <= now_jd < e))
            a = e
    return Vimshottari(mahas, current_md, current_start or 0.0, antars)


def hora(chart, ut) -> tuple:
    """(weekday ruler from sunrise, planetary hour ruler) at the chart's place for the time `ut`.

    The planetary hours need a sunrise to anchor on, so a circumpolar place/date has no
    answer: near the polar circles this raises CircumpolarError (the subclass the
    printers may downlabel). rise_trans itself cannot be
    trusted there — its circumpolar flag only fires deep inside the zone, and its grazing
    band (about 65.8-67 near a solstice) returns implausible rise/set values or demands
    wide-range ephemeris files (seplm48/semom48) that make the results worse, not better —
    so the geometry is checked here first and the results are sanity-checked after."""
    jd = swe.julday(*ut)
    lam, _ = position(jd, swe.SUN)
    eps = math.radians(_true_obliquity(jd))
    decl = math.asin(math.sin(eps) * math.sin(math.radians(lam)))
    phi = math.radians(chart.lat)
    if abs(math.cos(phi)) < 1e-9:
        raise CircumpolarError("At the pole the Sun stays on one side of the horizon for "
                               "months around this date; the planetary hour has no answer here.")
    # The standard sunrise formula (h0 = SUNRISE_ALTITUDE): rise_trans's own horizon.
    # The declination is read at jd, but the sunrise anchoring the hour can be up to a
    # day earlier: a birth late on the last day before polar night (or midnight sun)
    # can be rejected although that day had a real rise and set. Over-rejection only —
    # it never yields a wrong hour.
    cos_h0 = (math.sin(math.radians(SUNRISE_ALTITUDE)) - math.sin(phi) * math.sin(decl)) \
        / (math.cos(phi) * math.cos(decl))
    if cos_h0 >= 1:
        raise CircumpolarError(f"The Sun never rises at latitude {chart.lat} on this date "
                               f"(polar night); the planetary hour has no answer here.")
    if cos_h0 <= -1:
        raise CircumpolarError(f"The Sun never sets at latitude {chart.lat} on this date "
                               f"(midnight sun); the planetary hour has no answer here.")
    event = lambda start, kind: _rise_event(chart, start, kind)
    rise = event(jd - 1, swe.CALC_RISE)
    if event(rise + 0.01, swe.CALC_RISE) <= jd:
        rise = event(rise + 0.01, swe.CALC_RISE)
    sset = event(rise, swe.CALC_SET)
    nxt = event(sset, swe.CALC_RISE)
    if (not 0 < sset - rise < 1.2 or not 0 < nxt - rise < 1.2
            or not rise <= jd < nxt):
        # rise_trans's grazing band can "succeed" with garbage (a day ruler weeks off
        # and an hour number in the millions) instead of failing; the anchor check is
        # the invariant the hour math below assumes
        raise ChartError(f"Swiss Ephemeris returned an implausible sunrise or sunset at "
                         f"latitude {chart.lat} on this date; the planetary hour has no "
                         f"answer here.")
    day = DAY_RULERS[_weekday_at(chart, dt_of(rise, timezone.utc))]
    if jd < sset:
        n = int((jd - rise) / ((sset - rise) / 12))
    else:
        n = 12 + int((jd - sset) / ((nxt - sset) / 12))
    return day, CHALDEAN[(CHALDEAN.index(day) + n) % 7]


def _weekday_at(chart, t) -> int:
    """The weekday (0 = Monday) of the aware datetime `t` at the chart's place.

    chart.tz is the zone of the reports: UTC when none was given, or another city's. So its
    clock counts only when it is within 4 hours of the Sun's time at the chart's longitude
    (western China, on Beijing time, is about 3 off). Otherwise local mean time gives the day.
    The difference is taken round the clock, because Kiritimati keeps UTC+14 at 157° west.
    Before standard time the zone has only the mean time of the city it is named after, so
    there the longitude gives the day too, on the zone's side of the date line.
    For the planetary day `t` is a sunrise. A zone of another place, up to 4 hours off, still
    gives its day, because sunrise is far from midnight (close to the polar circles it need
    not be). The calendar day of a birth near midnight needs the place's own zone."""
    here = t.astimezone(chart.tzinfo)
    mean = timedelta(hours=chart.lon / 15)
    gap = (here.utcoffset() - mean).total_seconds() / 3600
    if abs((gap + 12) % 24 - 12) > 4:
        here = t.astimezone(timezone(mean))
    elif t.timestamp() < _MEAN_END.get(chart.tz.lower(), -math.inf):
        here = t.astimezone(timezone(mean + timedelta(days=round(gap / 24))))
    return here.weekday()


def _rise_event(chart, start, kind) -> float:
    """The rise/set Julian day from swe.rise_trans, checking its failure flag: a
    circumpolar search returns res == -2 with tret[0] == 0.0 instead of raising."""
    res, tret = _swe("Finding a sunrise or sunset", swe.rise_trans,
                     start, swe.SUN, kind, chart.geo)
    if res < 0 or not tret[0]:
        raise CircumpolarError(f"No sunrise or sunset found at latitude {chart.lat} "
                               f"(the Sun is circumpolar there around this date); the "
                               f"planetary hour has no answer here.")
    return tret[0]


def _rulers(chart, ut) -> tuple:
    """hora's (day ruler, hour ruler, failure note). A CircumpolarError is the
    astronomical answer: (None, None, None). Any other hora failure — a missing
    ephemeris file, an implausible rise/set — keeps the report alive with the
    reason in the note, so one unanswerable cell never aborts the report and no
    malfunction reads as an astronomical claim."""
    try:
        day, hour = hora(chart, ut)
        return day, hour, None
    except CircumpolarError:
        return None, None, None
    except ChartError as e:
        return None, None, str(e)


class BirthSensitivity(NamedTuple):
    asc_tropical: float
    asc_sidereal: float
    lagna: int          # sidereal lagna sign index
    d9_lagna: int
    d20_sign: int
    d20_goddess: str
    yogas: list         # [(yoga name, planet, sign index, house)]
    day_ruler: str | None    # None when the birth is circumpolar on its date
    hour_ruler: str | None
    hora_note: str | None    # why the rulers are None when the cause was NOT circumpolar


def birth_sensitivity(chart, ut) -> BirthSensitivity:
    """What depends on the birth time, at `ut` (which need not be the chart's birth moment):
    the ascendant in each system, Mahapurusha yogas and the planetary hour."""
    nc = natal_chart(replace(chart, birth_ut=ut))
    sid = nc.sid
    lagna = int(sid["Ascendant"] // 30)
    yogas = []
    for planet, (yoga, signs, exalt) in MAHAPURUSHA.items():
        s = int(sid[planet] // 30)
        house = (s - lagna) % 12 + 1
        if house in (1, 4, 7, 10) and (s in signs or s == exalt):
            yogas.append((yoga, planet, s, house))
    d20_sign, goddess, _ = d20_of(sid["Ascendant"])
    day, hour, note = _rulers(chart, ut)   # note set only when hora failed non-circumpolarly
    return BirthSensitivity(dict(nc.points)["Ascendant"], sid["Ascendant"], lagna,
                            navamsa_sign(sid["Ascendant"]), d20_sign, goddess, yogas, day, hour, note)


class LiberationData(NamedTuple):
    ak_sign: int              # Atmakaraka's sidereal sign index
    twelfth: int              # sign index of the 12th from the karakamsa
    twelfth_occupants: list   # [display name] — nodes named Rahu/Ketu
    twelfth_lord: str
    ishta_choices: list       # [(display name, ishta devata or None)]
    ketu_in_twelfth: bool
    rahu_nak: tuple           # nakshatra_of(rahu)
    moksha_houses: dict       # {house: [display names]} for houses 4, 8, 12
    vimala_lord: str          # lord of the 12th from the lagna
    vimala_lord_house: int
    ketu_d9_house: int


def liberation_markers(sid, ak, kk, lagna) -> LiberationData:
    """Jaimini's moksha markers: the 12th from the karakamsa and its ishta devata, Ketu's part
    in it, the moksha houses, Vimala yoga and Ketu's D9 house."""
    graha = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "N.Node (mean)", "S.Node (mean)"]
    name = lambda n: {"N.Node (mean)": "Rahu", "S.Node (mean)": "Ketu"}.get(n, n)
    twelfth = (SIGNS.index(kk) - 1) % 12
    there = [name(n) for n in graha if navamsa_sign(sid[n]) == twelfth]
    lord = SIGN_LORDS[twelfth]
    source = there or [lord]
    vimala_lord = SIGN_LORDS[(lagna + 11) % 12]
    ketu_d9 = (navamsa_sign(sid["S.Node (mean)"]) - navamsa_sign(sid["Ascendant"])) % 12 + 1
    house = lambda n: (int(sid[n] // 30) - lagna) % 12 + 1
    moksha = {h: [name(n) for n in graha if house(n) == h] for h in (4, 8, 12)}
    return LiberationData(
        ak_sign=int(sid[ak] // 30), twelfth=twelfth, twelfth_occupants=there, twelfth_lord=lord,
        ishta_choices=[(p, ISHTA.get(p)) for p in source], ketu_in_twelfth=navamsa_sign(sid["S.Node (mean)"]) == twelfth,
        rahu_nak=nakshatra_of(sid["N.Node (mean)"]), moksha_houses=moksha,
        vimala_lord=vimala_lord, vimala_lord_house=house(vimala_lord), ketu_d9_house=ketu_d9)


class SkyData(NamedTuple):
    algol_lon: float
    algol_alt: float
    algol_peak_h: float          # culmination relative to the birth; + = after
    algol_nearest: str
    algol_nearest_sep: float
    algol_phase_days: float      # since a primary minimum
    algol_period_days: float
    algol_bright: bool
    day_ruler: str | None        # None when the birth is circumpolar on its date
    hour_ruler: str | None
    civil_weekday: int           # 0 = Monday; the calendar day at the place, which starts at midnight
    venus_elong: float           # signed; + = east of the Sun
    venus_superior: bool
    venus_conj_jd: float
    venus_days_since_conj: float
    above_horizon: list          # [(name, altitude degrees)] highest first
    hora_note: str | None        # why the day/hour rulers are None when the cause was not circumpolar


def sky_data(chart) -> SkyData:
    """The sky at the birth moment: Algol's position and eclipse phase, the planetary day and
    hour, Venus's elongation and last conjunction, and what stood above the horizon."""
    jd = chart.jd
    alt = lambda xx, t=jd: _azalt(t, chart.geo, xx[:3])
    star = _swe("Reading Algol's position", swe.fixstar2_ut, "Algol", jd, 0)[0]
    peak = max(range(-720, 721),
               key=lambda m: alt(_swe("Reading Algol's position", swe.fixstar2_ut,
                                      "Algol", jd + m / 1440, 0)[0], jd + m / 1440))
    phase = (jd - ALGOL_EPOCH) % ALGOL_PERIOD
    from_min = min(phase, ALGOL_PERIOD - phase)
    trop = {n: _position_full(jd, b) for n, b in POINTS[:10]}
    near, sep = min(((n, abs((xx[0] - star[0] + 180) % 360 - 180)) for n, xx in trop.items()),
                    key=lambda t: t[1])
    day, hour, note = _rulers(chart, chart.birth_ut)   # note set only when hora failed non-circumpolarly
    utc = datetime(*chart.birth_ut[:3], tzinfo=timezone.utc) + timedelta(hours=chart.birth_ut[3])
    civil = _weekday_at(chart, utc)   # from birth_ut, because a Julian day can round midnight into the day before
    sun, venus = trop["Sun"], trop["Venus"]
    elong = (venus[0] - sun[0] + 180) % 360 - 180

    def venus_sun(t):
        return _position_full(t, swe.VENUS)[0] - _position_full(t, swe.SUN)[0]

    t = jd
    while ((venus_sun(t) + 180) % 360 - 180) * elong > 0:
        t -= 1
    superior = _position_full(t, swe.VENUS)[2] > 1
    up = sorted(((n, alt(xx)) for n, xx in trop.items() if alt(xx) > 0), key=lambda t: -t[1])
    return SkyData(star[0], alt(star), peak / 60, near, sep, phase, ALGOL_PERIOD, from_min > 0.25,
                   day, hour, civil, elong, superior, t, jd - t, up, note)
