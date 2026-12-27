#!/usr/bin/env python3
"""MCP stdio server over the engine: four tools (mazalot_natal, mazalot_transits,
mazalot_eclipses, mazalot_year) for agent clients.

Speaks MCP over stdio — one process, newline-delimited UTF-8 JSON-RPC on stdin and
stdout — targeting MCP spec revision 2026-07-28 (built to the seyag mcp-server skill).
stdout carries protocol messages and nothing else; logs go to stderr. Each tool returns
one JSON document in text content (no outputSchema in v1). Birth data arrives as tool
arguments and is never stored or logged, and no message of this module's own repeats it;
of the engine's, only the polar-house rejection names a latitude, the one it turns away.
A sequential read loop serves every request on the main thread: nothing runs
concurrently, so pyswisseph's thread safety never comes into play.
"""
import json
import logging
import os
import sys
import time
import traceback
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

import swisseph as swe

import engine as E

SERVER_NAME = "mazalot"
VERSION = "0.1.0"
PROTOCOL_VERSION = "2026-07-28"
# The protocol revisions initialize may echo: the legacy ones whose response shapes this
# server serves, and its own. Anything else a client states gets PROTOCOL_VERSION.
_SUPPORTED_VERSIONS = frozenset({"2024-11-05", "2025-03-26", "2025-06-18", "2025-11-25", PROTOCOL_VERSION})
MAX_DAYS = E.MAX_SCAN_DAYS

# A body at least this far under the horizon at an eclipse's maximum cannot be seen in
# any phase of it, so its local search is skipped (local_view): reaching the horizon from
# -60 takes 4 h or more at the maximal ~15.5 deg/h diurnal rate, longer than any eclipse
# phase's <=3.5 h half-span from maximum.
_LOCAL_MIN_ALT = -60.0

_VERSION_KEY = "io.modelcontextprotocol/protocolVersion"
_SCHEMA = "https://json-schema.org/draft/2020-12/schema"

# ---------------------------------------------------------------- tool descriptors

_DT = {"type": "string", "description": (
    "Birth moment as an ISO 8601 string, e.g. 2000-01-01T12:00. A timestamp without offset reads as UT; "
    "a trailing Z counts as UTC; an offset-bearing timestamp (2000-01-01T17:30+05:30) is converted to UT.")}
_LAT = {"type": "number", "minimum": -90, "maximum": 90, "description": (
    "Birth latitude in decimal degrees, north positive, e.g. 51.4779. Placidus and Koch houses are "
    "rejected above the polar circles (about 66.5 degrees).")}
_LON = {"type": "number", "minimum": -180, "maximum": 180, "description": (
    "Birth longitude in decimal degrees, east positive, e.g. 0.0.")}
_HOUSE = {"type": "string", "default": "Placidus", "description": (
    "House system: one of Swiss Ephemeris's names ("
    + ", ".join(E.HOUSE_NAMES.values()) + ") or its letter ("
    + ", ".join(E.HOUSE_NAMES) + "). Default Placidus.")}
_TZ = {"type": "string", "default": "UTC", "description": (
    "IANA zone name, e.g. Asia/Kolkata, for the times the result shows (and for reading a start date or "
    "default year). Default UTC. It does not move the birth moment: datetime_utc already says whether it "
    "is UT or offset-bearing.")}
_FAST = {"type": "boolean", "default": False, "description": (
    "Include the fast movers Sun, Moon, Mercury and Venus. Default false.")}


# The hour each tool reads its `start` at, on the chart's clock (the CLIs' --date: transits
# at noon, eclipses at midnight). The schema text, _validate and the tools all read it here.
# mazalot_year takes a `year`, not a `start`: it opens at midnight, _need_ut_day's default.
_START_HOUR = {"mazalot_transits": 12, "mazalot_eclipses": 0}


def _start(tool):
    hour = {0: "local midnight", 12: "noon"}[_START_HOUR[tool]]
    return {"type": "string", "format": "date", "description": (
        "Window start as a calendar date, YYYY-MM-DD, e.g. 2027-03-01, read as "
        + hour + " on the chart's clock (tz). Default: now.")}


TOOLS = [
    {"name": "mazalot_natal",
     "title": "Natal chart",
     "description": (
         "The natal chart for one birth moment and place, as facts: the Lahiri ayanamsa, every listed "
         "point's sidereal and tropical longitude, the twelve tropical house cusps, the chara karakas "
         "ranked, the karakamsa with its co-tenants, and the settings used. Sidereal longitudes are Lahiri "
         "(tropical minus the ayanamsa). Longitudes are degrees in [0, 360). No interpretation."),
     "inputSchema": {"$schema": _SCHEMA, "type": "object", "additionalProperties": False,
                     "required": ["datetime_utc", "lat", "lon"],
                     "properties": {"datetime_utc": _DT, "lat": _LAT, "lon": _LON,
                                    "house_system": _HOUSE, "tz": _TZ}}},
    {"name": "mazalot_transits",
     "title": "Transits to a natal chart",
     "description": (
         "Transits to the natal chart: where every tracked body stands at the window start (longitude "
         "and retrograde flag), which of them are within orb of a natal point, and every exact hit and "
         "station in the following days. Longitudes are tropical, in degrees. Times are ISO strings in "
         "the chart's zone (tz), with the Julian day beside them. Without fast, Sun, Moon, Mercury and "
         "Venus are left out of the aspect lists."),
     "inputSchema": {"$schema": _SCHEMA, "type": "object", "additionalProperties": False,
                     "required": ["datetime_utc", "lat", "lon"],
                     "properties": {"datetime_utc": _DT, "lat": _LAT, "lon": _LON,
                                    "house_system": _HOUSE, "tz": _TZ, "start": _start("mazalot_transits"),
                                    "days": {"type": "number", "exclusiveMinimum": 0, "maximum": MAX_DAYS,
                                             "default": 60, "description": (
                                                 f"How many days to scan for exact hits and stations: "
                                                 f"greater than 0, at most {MAX_DAYS}. Default 60.")},
                                    "orb": {"type": "number", "exclusiveMinimum": 0, "maximum": 30,
                                            "default": 1.5, "description": (
                                                "Orb in degrees for the aspects listed as in orb now: "
                                                "greater than 0, at most 30. Default 1.5.")},
                                    "fast": _FAST}}},
    {"name": "mazalot_eclipses",
     "title": "Solar and lunar eclipses",
     "description": (
         "Every solar and lunar eclipse in the window: the time of maximum (UTC and the chart's zone), "
         "the type, the luminaries' tropical longitudes, the eclipsed body's sidereal Lahiri sign and "
         "nakshatra, the lunar phases' global times (solar rows carry nulls there), and the view from "
         "the birth place (local maximum, contacts, magnitudes and the "
         "body's altitude; a contact below the horizon there is null; when the maximum itself is below the "
         "horizon, max_at is 'rise' or 'set', and max, the magnitudes and the altitude are those of that "
         "moment, else max_at is '') — or null there when nothing of the eclipse is observable from that place."),
     "inputSchema": {"$schema": _SCHEMA, "type": "object", "additionalProperties": False,
                     "required": ["datetime_utc", "lat", "lon"],
                     "properties": {"datetime_utc": _DT, "lat": _LAT, "lon": _LON, "tz": _TZ,
                                    "start": _start("mazalot_eclipses"),
                                    "days": {"type": "number", "exclusiveMinimum": 0, "maximum": MAX_DAYS,
                                             "default": 365, "description": (
                                                 f"How many days the window lasts: greater than 0, at most "
                                                 f"{MAX_DAYS}. Default 365.")}}}},
    {"name": "mazalot_year",
     "title": "Year events",
     "description": (
         "One calendar year for the natal chart: every exact transit hit and station, every sidereal "
         "(Lahiri) sign ingress of the tracked bodies, retrograde re-entries included, and every eclipse "
         "with what is observable from the birth place. Ingress sign indices are sidereal: 0 is Aries "
         "through 11 is Pisces. Longitudes are tropical, in degrees. Times are "
         "ISO strings in the chart's zone (tz), with the Julian day beside them. Without fast, Sun, Moon, "
         "Mercury and Venus are left out of the transits."),
     "inputSchema": {"$schema": _SCHEMA, "type": "object", "additionalProperties": False,
                     "required": ["datetime_utc", "lat", "lon"],
                     "properties": {"datetime_utc": _DT, "lat": _LAT, "lon": _LON,
                                    "house_system": _HOUSE, "tz": _TZ,
                                    "year": {"type": "integer", "minimum": 1, "maximum": 9999, "description": (
                                        "Calendar year to report, e.g. 2027. Default: the current year on "
                                        "the chart's clock (tz).")},
                                    "fast": _FAST}}},
]

# ---------------------------------------------------------------- argument validation

# Every text below is a fixed string with a correctly formatted example. Nothing the
# caller sent is ever repeated: an error is the one place birth data could leak out.
_MSG_DATETIME = ("datetime_utc must be an ISO 8601 string like 2000-01-01T12:00 (a trailing Z reads as "
                 "UTC; an offset-bearing timestamp converts to UT).")
_MSG_LAT = "latitude must be a number between -90 and 90 (decimal degrees, north positive)."
_MSG_LON = "longitude must be a number between -180 and 180 (decimal degrees, east positive)."
_MSG_DAYS = f"days must be a number between 0 (exclusive) and {MAX_DAYS}."
_MSG_ORB = "orb must be a number between 0 (exclusive) and 30 (degrees)."
_MSG_START = "start must be a calendar date like 2027-03-01."
_MSG_YEAR = "year must be a calendar year between 1 and 9999."
_MSG_HOUSE = ("house_system must be a house-system name or letter like Placidus or P ("
              + ", ".join(E.HOUSE_NAMES.values()) + ").")
_MSG_TZ = "tz must be an IANA zone name like Asia/Kolkata."
_MSG_FAST = "fast must be true or false."
_MSG_YEAR_TZ = ("year must be a calendar year the chart's tz can convert to UT (January 1 of "
                "year 1 in a zone east of UTC cannot).")
_MSG_START_TZ = ("start must be a date the chart's tz can convert to UT (0001-01-01 in a zone "
                 "east of UTC cannot).")
# what ZoneInfo raises for a key it cannot use — the set engine's _checked_zone catches
_ZONE_FAILURES = (KeyError, ValueError, TypeError, OSError)


class _Invalid(Exception):
    """An argument failed validation; args[0] is its fixed, value-free message."""


def _need_datetime(v):
    """datetime_utc: exactly what chart_from_args parses, checked here so its echoing
    rejections cannot fire. Its third reject — an offset past the calendar's end — is
    the astimezone call."""
    if isinstance(v, str):
        iso = v.strip()
        if iso.endswith(("Z", "z")):
            iso = iso[:-1] + "+00:00"
        try:
            dt = datetime.fromisoformat(iso)
            if dt.tzinfo is not None:
                dt.astimezone(timezone.utc)
            return
        except (ValueError, TypeError, OverflowError):
            pass
    raise _Invalid(_MSG_DATETIME)


def _need_coord(v, message, lo, hi):
    """lat/lon: a number, or a numeric string, inside [lo, hi] — the forms
    _checked_coord accepts."""
    try:
        ok = not isinstance(v, bool) and lo <= float(v) <= hi   # NaN fails the range
    except (TypeError, ValueError, OverflowError):
        ok = False
    if not ok:
        raise _Invalid(message)


def _need_number(v, message, cap):
    """days/orb: a JSON number with 0 < v <= cap."""
    if isinstance(v, bool) or not isinstance(v, (int, float)) or not 0 < v <= cap:
        raise _Invalid(message)


def _need_date(v):
    """start: a strptime-able YYYY-MM-DD (its ValueError names the text it was given)."""
    if isinstance(v, str):
        try:
            datetime.strptime(v, "%Y-%m-%d")
            return
        except ValueError:
            pass
    raise _Invalid(_MSG_START)


def _need_year(v):
    if isinstance(v, bool) or not isinstance(v, int) or not 1 <= v <= 9999:
        raise _Invalid(_MSG_YEAR)


def _need_house(v):
    """house_system: when present, a string the engine's _checked_house accepts — a
    house-system name or its single letter, in any case, blank meaning Placidus — judged
    here by the same rule, so the engine's rejection (which quotes the value) cannot fire."""
    taken = False
    if isinstance(v, str):
        word = v.strip().lower()
        taken = (not word or len(word) == 1 and word.upper() in E.HOUSE_NAMES
                 or word in (name.lower() for name in E.HOUSE_NAMES.values()))
    if v is not None and not taken:
        raise _Invalid(_MSG_HOUSE)


def _need_tz(v):
    """tz: when present, a string ZoneInfo constructs — all the engine's _checked_zone
    asks — so its rejection (which quotes the value) cannot fire."""
    if v is not None:
        try:
            ZoneInfo(v)
        except _ZONE_FAILURES:
            raise _Invalid(_MSG_TZ) from None


def _need_flag(v):
    if v is not None and not isinstance(v, bool):
        raise _Invalid(_MSG_FAST)


_CHART_ARGS = {"datetime_utc": _need_datetime,
               "lat": lambda v: _need_coord(v, _MSG_LAT, -90, 90),
               "lon": lambda v: _need_coord(v, _MSG_LON, -180, 180),
               "house_system": _need_house, "tz": _need_tz}
_VALIDATORS = {
    "mazalot_natal": _CHART_ARGS,
    "mazalot_transits": {**_CHART_ARGS, "start": _need_date,
                         "days": lambda v: _need_number(v, _MSG_DAYS, MAX_DAYS),
                         "orb": lambda v: _need_number(v, _MSG_ORB, 30), "fast": _need_flag},
    "mazalot_eclipses": {**_CHART_ARGS, "start": _need_date,
                         "days": lambda v: _need_number(v, _MSG_DAYS, MAX_DAYS)},
    "mazalot_year": {**_CHART_ARGS, "year": _need_year, "fast": _need_flag},
}
_REQUIRED = ("datetime_utc", "lat", "lon")


def _validate(tool, args):
    """Refuse, with a fixed message, anything outside the tool's argument set: an
    unknown argument name (not repeated — it is the caller's text too), a missing
    required one, or a value of the wrong shape or range. Runs before any engine call."""
    rules = _VALIDATORS[tool]
    if any(key not in rules for key in args):
        raise _Invalid(f"Unknown argument: {tool} takes only {', '.join(rules)}.")
    for key, check in rules.items():
        if key in _REQUIRED or args.get(key) is not None:   # an absent optional argument is a default
            check(args.get(key))
    # A date on the chart's clock has to survive the conversion to UT the tools open with
    # (jd_of): the first day of the calendar in a zone east of UTC lies before the first
    # representable moment there, and that OverflowError was answered as an internal one.
    # Each date-bearing argument converts at the hour its tool reads it — transits' noon,
    # eclipses' and year's midnight — so both edges reject exactly the calls the tool
    # cannot open: noon in a zone twelve hours west of UTC lands past the calendar's end,
    # midnight there does not.
    if "year" in rules and args.get("year") is not None:
        _need_ut_day(datetime(args["year"], 1, 1), args.get("tz"), _MSG_YEAR_TZ)
    elif "start" in rules and args.get("start") is not None:
        _need_ut_day(datetime.strptime(args["start"], "%Y-%m-%d"), args.get("tz"), _MSG_START_TZ,
                     _START_HOUR[tool])


def _need_ut_day(naive, tz, message, hour=0):
    """A calendar day at hour `hour` (0 by default) in zone `tz` (None meaning UTC) must
    convert to UT. The zone was validated already; its construction is guarded anyway."""
    try:
        zone = E.zone_of(tz or "UTC")
    except _ZONE_FAILURES:
        raise _Invalid(_MSG_TZ) from None
    try:
        naive.replace(hour=hour, tzinfo=zone).astimezone(timezone.utc)
    except OverflowError:
        raise _Invalid(message) from None


# ---------------------------------------------------------------- tools


def local_view(ev, geo):
    if geo is None:
        return None
    body = swe.SUN if ev.kind == "solar" else swe.MOON
    try:
        alt = E.altitude(ev.jd, body, geo)
    except E.ChartError:
        alt = None  # any doubt runs the full search; its loud range-end raise stands
    if alt is not None and alt < _LOCAL_MIN_ALT:
        return None
    return E.eclipse_local(ev, geo)


_LOCAL_TIMES = ("begin", "max", "end", "tot_begin", "tot_end", "rise", "set")
_PHASES = ("partial", "totality", "penumbral")   # the Eclipse's global lunar phase spans


def _iso(jd, tz) -> str:
    """A Julian day as an ISO string in zone `tz`."""
    return E.dt_of(jd, tz).isoformat()


def _chart(args):
    """The Chart from validated arguments; it lives on the call stack and nowhere else."""
    return E.chart_from_args(name="", datetime_utc=args["datetime_utc"], lat=args["lat"],
                             lon=args["lon"], house_system=args.get("house_system"),
                             tz=args.get("tz") if args.get("tz") is not None else "UTC")


def _settings(chart, houses=True) -> dict:
    """What a result was calculated with. Call it after the calculation: Swiss Ephemeris
    names its planet file (DE number) once it has read one. `houses` is False for a tool
    that uses no house system."""
    return {"birth_utc": _iso(chart.jd, timezone.utc),
            "house_system": E.HOUSE_NAMES[chart.house_system] if houses else None,
            # the words for engine.py's set_sid_mode and for the node its points use: change them together
            "ayanamsa": "Lahiri, true value (nutation included)",
            "node": "mean, where only one node is used",
            "tz": chart.tz,
            "ephemeris": f"Swiss Ephemeris {swe.version}, DE{swe.get_current_file_data(0)[3]}"}


def _when(args, chart, hour) -> datetime:
    """The window start: `start` at `hour` on the chart's clock, else now on it."""
    if args.get("start") is None:
        return datetime.now(chart.tzinfo).replace(microsecond=0)   # jd_of keeps whole seconds
    return datetime.strptime(args["start"], "%Y-%m-%d").replace(hour=hour, tzinfo=chart.tzinfo)


def _event_rows(events, tz) -> list:
    """TransitEvents or Ingresses as dicts, by time, each with an ISO string in `tz`."""
    return [dict(ev._asdict(), local_time=_iso(ev.jd, tz)) for ev in sorted(events, key=lambda ev: ev.jd)]


def _eclipse_row(ev, chart) -> dict:
    """One eclipse: the global facts, the eclipsed body's sidereal place (eclipses.py's
    row), and the view from the chart's place through local_view."""
    lum = ev.sun_lon if ev.kind == "solar" else ev.moon_lon
    sid = E.norm360((lum - E.ayanamsa(ev.jd)) % 360)
    name, pada, lord, deity = E.nakshatra_of(sid)
    loc = local_view(ev, chart.geo)
    local = None
    if loc is not None:
        local = loc._asdict()
        for field in _LOCAL_TIMES:   # 0.0 is Swiss Ephemeris's "not seen here"
            local[field] = None if local[field] == 0.0 else _iso(local[field], chart.tzinfo)
    return {"jd": ev.jd, "utc": _iso(ev.jd, timezone.utc), "local_time": _iso(ev.jd, chart.tzinfo),
            "kind": ev.kind, "type": ev.type, "sun_lon": ev.sun_lon, "moon_lon": ev.moon_lon,
            "eclipsed": {"body": "Sun" if ev.kind == "solar" else "Moon", "tropical_longitude": lum,
                         "sidereal_longitude": sid, "sign": E.SIGNS[int(sid // 30)],
                         "nakshatra": {"name": name, "pada": pada, "lord": lord, "deity": deity}},
            # the global phase spans: 0.0 (solar rows, a phase the eclipse lacks) is null
            "phases": {phase: [None if t == 0.0 else _iso(t, chart.tzinfo) for t in getattr(ev, phase)]
                       for phase in _PHASES},
            "local": local}


def _tool_natal(args):
    chart = _chart(args)
    nc = E.natal_chart(chart)
    karakas = E.chara_karakas(nc.sid)
    ak = karakas[0]
    return {"ayanamsa": nc.ayan,
            "points_sidereal": nc.sid,
            "points_tropical": {name: lon for name, lon in nc.points},
            "cusps_tropical": list(nc.cusps),
            "chara_karakas": karakas,
            "karakamsa": {"atmakaraka": ak, "cotenants": E.karakamsa_cotenants(nc.sid, ak)},
            "settings": _settings(chart)}


def _tool_transits(args):
    chart = _chart(args)
    when = _when(args, chart, _START_HOUR["mazalot_transits"])
    jd0 = E.jd_of(when)
    natal = E.natal_points(chart)
    moving = E.movers(args.get("fast") or False)
    positions = {}
    for name, body in E.BODIES:
        lon, speed = E.position(jd0, body)
        positions[name] = {"longitude": lon, "retrograde": speed < 0}
    hits = (hit._asdict() for hit in E.aspects_now(jd0, moving, natal, args.get("orb") or 1.5))
    return {"as_of": when.isoformat(),
            "positions": positions,
            "in_orb": sorted(hits, key=lambda hit: hit["orb"]),
            "events": _event_rows(E.scan_events(jd0, moving, natal, args.get("days") or 60), chart.tzinfo),
            "settings": _settings(chart)}


def _tool_eclipses(args):
    chart = _chart(args)
    when = _when(args, chart, _START_HOUR["mazalot_eclipses"])
    days = args.get("days") or 365
    evs = E.eclipses(E.jd_of(when), days, geo=None)   # global facts only; local_view decides each local search
    return {"as_of": when.isoformat(), "days": days, "eclipses": [_eclipse_row(ev, chart) for ev in evs],
            "settings": _settings(chart, houses=False)}


def _tool_year(args):
    chart = _chart(args)
    tz = chart.tzinfo
    year = args.get("year") if args.get("year") is not None else datetime.now(tz).year
    jd0 = E.jd_of(datetime(year, 1, 1, tzinfo=tz))
    days = (datetime(year, 12, 31) - datetime(year, 1, 1)).days + 1   # Jan 1 to the next Jan 1
    moving = E.movers(args.get("fast") or False)
    return {"year": year,
            "transits": _event_rows(E.scan_events(jd0, moving, E.natal_points(chart), days), tz),
            # unlike year.py's --fast, the Moon stays in ingresses under fast: deliberate —
            # the tool's description scopes fast's exclusion to the transits
            "ingresses": _event_rows(E.ingresses(jd0, moving, days), tz),
            "eclipses": [_eclipse_row(ev, chart) for ev in E.eclipses(jd0, days, geo=None)],
            "settings": _settings(chart)}


_TOOLS = {"mazalot_natal": _tool_natal, "mazalot_transits": _tool_transits,
          "mazalot_eclipses": _tool_eclipses, "mazalot_year": _tool_year}

# ---------------------------------------------------------------- JSON-RPC

_INVALID_REQUEST = "Invalid Request: expected a JSON-RPC request object with a string method."
_INVALID_ID = "Invalid Request: id must be a string or a number."
_VERSIONED = ("tools/list", "tools/call", "server/discover")


def _error(rid, code, message, data=None) -> dict:
    error = {"code": code, "message": message}
    if data is not None:
        error["data"] = data
    return {"jsonrpc": "2.0", "id": rid, "error": error}


def _result(rid, value) -> dict:
    return {"jsonrpc": "2.0", "id": rid, "result": value}


def _text(message, is_error) -> dict:
    return {"content": [{"type": "text", "text": message}], "isError": is_error}


def _server(protocol_version) -> dict:
    return {"protocolVersion": protocol_version,
            "capabilities": {"tools": {"listChanged": False}},
            "serverInfo": {"name": SERVER_NAME, "version": VERSION}}


def _call(rid, params) -> dict:
    name, arguments = params.get("name"), params.get("arguments")
    if arguments is None:
        arguments = {}
    if not isinstance(name, str) or name not in _TOOLS:
        return _error(rid, -32602, "Unknown tool: tools/list names the tools this server offers.")
    if not isinstance(arguments, dict):
        return _error(rid, -32602, "arguments must be a JSON object of the tool's arguments "
                                   "(each tool's inputSchema from tools/list names them).")
    try:
        _validate(name, arguments)
    except _Invalid as e:
        return _error(rid, -32602, e.args[0])
    if not E.ephe_ready():
        # no path here: the protocol channel is the client's, and the start log on stderr
        # has already told the operator where the files belong
        return _result(rid, _text("Ephemeris files missing: start the server as ./mcp-server, "
                                  "which downloads them.", True))
    try:
        data = json.dumps(_TOOLS[name](arguments))
    except E.ChartError as e:
        return _result(rid, _text(str(e), True))
    except Exception as e:
        # a bug, not bad input. The frames and the type go to stderr; the exception's
        # own text is left out, as it may quote an argument.
        logging.error("tool %s raised %s\n%s", name, type(e).__name__,
                      "".join(traceback.format_tb(e.__traceback__)))
        return _error(rid, -32603, "Internal error: the tool failed inside mazalot. The server's "
                                   "stderr log names where.")
    return _result(rid, _text(data, False))


def _dispatch(rid, method, params) -> dict:
    if method == "ping":   # the base-protocol keepalive, in both protocol eras
        return _result(rid, {})
    if method in _VERSIONED:
        meta = params.get("_meta")
        if isinstance(meta, dict) and _VERSION_KEY in meta and meta[_VERSION_KEY] != PROTOCOL_VERSION:
            return _error(rid, -32022, f"Unsupported protocol version: this server speaks "
                                       f"{PROTOCOL_VERSION}.", {"supported": [PROTOCOL_VERSION]})
    if method == "tools/list":
        return _result(rid, {"tools": list(TOOLS)})
    if method == "tools/call":
        return _call(rid, params)
    if method == "server/discover":
        return _result(rid, _server(PROTOCOL_VERSION))
    if method == "initialize":
        stated = params.get("protocolVersion")
        # echo only what this server serves: a blind echo would tell a client asking for
        # "banana" that the server speaks banana
        version = stated if isinstance(stated, str) and stated in _SUPPORTED_VERSIONS else PROTOCOL_VERSION
        return _result(rid, _server(version))
    return _error(rid, -32601, "Unknown method: this server answers initialize, server/discover, ping, "
                               "tools/list and tools/call.")


def handle(request):
    """The response for one parsed request, or None when nothing is due: a notification
    (no "id", or any notifications/* method) is never answered, whatever else is wrong
    with it. JSON-RPC 2.0 lets an id be a string, a number or null; MCP forbids null, so
    an id of any other type than string or number is an Invalid Request — answered under
    id null, and never run."""
    if not isinstance(request, dict) or not isinstance(request.get("method"), str):
        return _error(None, -32600, _INVALID_REQUEST)
    if "id" not in request or request["method"].startswith("notifications/"):
        return None
    rid = request["id"]
    if isinstance(rid, bool) or not isinstance(rid, (str, int, float)):
        return _error(None, -32600, _INVALID_ID)
    params = request.get("params")
    if params is None:
        params = {}
    if not isinstance(params, dict):
        return _error(rid, -32602, "params must be a JSON object.")
    started = time.perf_counter()
    response = _dispatch(rid, request["method"], params)
    logging.info("%s %.1f ms", request["method"], (time.perf_counter() - started) * 1000)
    return response


def _utf8(stream, **options):
    if hasattr(stream, "reconfigure"):   # a real pipe or terminal
        stream.reconfigure(encoding="utf-8", **options)


def main():
    """The stdio loop: one request per line until stdin closes, then exit 0."""
    _utf8(sys.stdin, errors="replace")   # undecodable bytes become a parse error, not a crash
    _utf8(sys.stdout, line_buffering=True)
    _utf8(sys.stderr, line_buffering=True)
    logging.basicConfig(stream=sys.stderr, level=logging.INFO,
                        format="%(asctime)s %(levelname)s %(message)s")
    ready = E.ephe_ready()
    logging.info("%s %s starting: MCP %s; ephemeris %s", SERVER_NAME, VERSION, PROTOCOL_VERSION,
                 "ready" if ready else f"MISSING in {E.EPHE_PATH}: start the server as ./mcp-server, "
                                       f"which downloads them.")
    try:
        for line in sys.stdin:
            if not line.strip():
                continue
            try:
                request = json.loads(line)
            except ValueError:
                # not JSON: answered once, and the connection lives on
                response = _error(None, -32700, "Parse error: each stdin line must be one JSON message.")
            else:
                response = handle(request)
            if response is not None:
                sys.stdout.write(json.dumps(response, ensure_ascii=False) + "\n")
                sys.stdout.flush()
    except BrokenPipeError:
        # the client is gone: park stdout on /dev/null so the interpreter's final flush
        # cannot fail, and leave as at any other EOF
        os.dup2(os.open(os.devnull, os.O_WRONLY), sys.stdout.fileno())
    sys.exit(0)


if __name__ == "__main__":
    main()
