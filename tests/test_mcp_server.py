"""The MCP stdio server (mcp_server.py) over the real engine.

Two tiers. The protocol, validation and transport tests need no ephemeris files
(pyswisseph loads without them). The round trips, the altitude function and the
eclipse equivalence run wherever the files are fetched, with the skip pattern of
tests/test_eclipses.py. Every tool argument is the example chart's made-up values
(examples/chart.example.json), typed out here: no test reads a chart file, and the
hard rule holds: no real person's chart data anywhere in this file."""
import json
import logging
import subprocess
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from string import ascii_letters
from types import SimpleNamespace
from zoneinfo import available_timezones

import pytest
import swisseph as swe

import engine as E
import mcp_server as M
from conftest import EPHE_REASON, HAS_EPHE, fail_strict_missing

ROOT = Path(__file__).parent.parent
SERVER = str(ROOT / "mcp_server.py")

# The cloud run: .claude/cloud/setup.sh guarantees these files, so a skipped
# tier would hide a broken setup behind a green rc. Fail collection instead.
fail_strict_missing()

# Only the ephemeris tier skips: the protocol tier is meant to run without the files.
needs_ephe = pytest.mark.skipif(not HAS_EPHE, reason=EPHE_REASON)

TOOL_NAMES = ["mazalot_natal", "mazalot_transits", "mazalot_eclipses", "mazalot_year"]
ECLIPSE_TYPES = {"total", "annular", "annular-total", "partial", "penumbral"}
VERSION_KEY = "io.modelcontextprotocol/protocolVersion"

# examples/chart.example.json, made up: the only birth data these tests ever pass.
EXAMPLE = {"datetime_utc": "2000-01-01T12:00", "lat": 51.4779, "lon": 0.0, "tz": "UTC"}


def rpc(method, params=None, rid=1, _meta=None):
    """One tools-style request dict; `_meta` carries a stated protocol version when given."""
    request = {"jsonrpc": "2.0", "method": method}
    if rid is not None:
        request["id"] = rid
    params = dict(params or {})
    if _meta is not None:
        params["_meta"] = _meta
    if params:
        request["params"] = params
    return request


def call(name, arguments, _meta=None):
    return M.handle(rpc("tools/call", {"name": name, "arguments": arguments}, _meta=_meta))


def message_of(response):
    """The server's message for a failed call, whichever of the two channels carries it."""
    if "error" in response:
        return response["error"]["message"]
    return response["result"]["content"][0]["text"]


def result_of(response):
    """The parsed JSON document of a successful tool call."""
    assert "error" not in response, response
    result = response["result"]
    assert result["isError"] is False
    assert [c["type"] for c in result["content"]] == ["text"]
    return json.loads(result["content"][0]["text"])


LOCAL_TIMES = ("begin", "max", "end", "tot_begin", "tot_end", "rise", "set")


def serialized(local, tz):
    """The tool's serialization rule for an EclipseLocal, written out independently:
    the seven LOCAL_TIMES entries as ISO strings in the chart's zone or null when 0.0,
    ltype and max_at as strings, the rest as floats."""
    out = {f: getattr(local, f) for f in ("magnitude", "obscuration", "alt_max", "ltype", "max_at")}
    for f in LOCAL_TIMES:
        out[f] = None if getattr(local, f) == 0.0 else E.dt_of(getattr(local, f), tz).isoformat()
    return out


def example_chart():
    return E.chart_from_args(name="", datetime_utc=EXAMPLE["datetime_utc"], lat=EXAMPLE["lat"],
                             lon=EXAMPLE["lon"], house_system="P", tz=EXAMPLE["tz"])


def run_server(lines, timeout=10):
    """The server as a real subprocess: `lines` on its stdin, then EOF. Returns
    (stdout bytes, stderr text, return code, seconds it ran)."""
    started = time.perf_counter()
    proc = subprocess.run([sys.executable, SERVER], cwd=ROOT, capture_output=True, timeout=timeout,
                          input=b"".join(line + b"\n" for line in lines))
    return (proc.stdout, proc.stderr.decode("utf-8", "replace"), proc.returncode,
            time.perf_counter() - started)


def wire(request):
    return json.dumps(request).encode("utf-8")


INITIALIZE = wire(rpc("initialize", {"protocolVersion": "2025-06-18", "capabilities": {},
                                     "clientInfo": {"name": "test", "version": "0"}}, rid=1))
INITIALIZED = wire(rpc("notifications/initialized", rid=None))


# ---------------------------------------------------------------- no ephemeris needed


def test_unknown_tool_is_a_protocol_error():
    response = call("mazalot_nothing", {})
    assert "result" not in response          # not an isError result: the RPC itself failed
    assert response["error"]["code"] == -32602
    assert response["id"] == 1 and response["jsonrpc"] == "2.0"


def test_execution_error_shape(monkeypatch):
    monkeypatch.setattr(M.E, "ephe_ready", lambda: False)   # the files are "missing"
    response = call("mazalot_natal", EXAMPLE)
    assert "error" not in response           # success-shaped
    result = response["result"]
    assert result["isError"] is True
    assert [c["type"] for c in result["content"]] == ["text"]
    assert "./mcp-server" in result["content"][0]["text"]
    # any other engine ChartError passes through as an execution error, with its message
    monkeypatch.setattr(M.E, "ephe_ready", lambda: True)
    response = call("mazalot_natal", dict(EXAMPLE, lat=89.9))   # Placidus past the polar circle
    assert "error" not in response and response["result"]["isError"] is True
    assert "polar circles" in message_of(response)


# The spec's bad values, each with a second bad value of the same kind whose repr is
# distinctive (the fixed text for `days` legitimately contains "0": "0 (exclusive)").
_MISSING = object()
BAD = [
    ("mazalot_natal", "datetime_utc", "not a date!!!", "1999-99-99T99:99"),
    ("mazalot_natal", "lat", 999, 98.7654321),
    ("mazalot_natal", "lon", "abc", "zz-not-a-number-zz"),
    ("mazalot_transits", "days", 0, -0.75),
    ("mazalot_transits", "days", 4000, 12345.678),
    ("mazalot_transits", "orb", -1, 31.5),
    ("mazalot_transits", "start", "March", "later this month"),
    ("mazalot_year", "year", 0, -77),
    # beyond the spec's list: an offset that leaves the representable calendar (the engine's
    # third datetime echo site), and a bool, which float() would happily take
    ("mazalot_natal", "datetime_utc", "0001-01-01T00:00+05:00", "0001-01-01T00:00+14:00"),
    ("mazalot_natal", "lat", True, False),
    # a required argument left out, and a misspelled one (the name is the caller's text too)
    ("mazalot_transits", "lat", _MISSING, _MISSING),
    ("mazalot_transits", "latt", 51.4779, 12.3),
    # a zone or a house system the engine would refuse by name: judged here, so the engine's
    # own rejection (which quotes the value) never fires. "Polich-Page" and "Krusinski" are
    # the names a first-letter cut would land on the wrong system; Z and Q are no letter
    ("mazalot_natal", "tz", "Not/AZone", "No/Such_Zone"),
    ("mazalot_natal", "house_system", "Polich-Page", "Krusinski"),
    ("mazalot_natal", "house_system", "Z", "Q"),
    ("mazalot_natal", "house_system", " Z ", " Q "),
]


def arguments_for(arg, value):
    if value is _MISSING:
        return {key: v for key, v in EXAMPLE.items() if key != arg}
    return dict(EXAMPLE, **{arg: value})


@pytest.mark.parametrize("tool,arg,bad,twin", BAD,
                         ids=[f"{t}.{a}={'missing' if b is _MISSING else repr(b)}" for t, a, b, _ in BAD])
def test_bad_arguments_error_value_free(tool, arg, bad, twin):
    response = call(tool, arguments_for(arg, bad))
    # validation failures are the protocol channel (malformed arguments), and the
    # message is a fixed text: the same whatever the bad value was
    assert "result" not in response, response
    assert response["error"]["code"] == -32602
    text = message_of(response)
    assert text == message_of(call(tool, arguments_for(arg, twin))), (text, arg)
    if bad is not _MISSING:
        for form in (repr(twin), str(twin)):
            assert form not in text, (form, text)
        if not (arg == "days" and bad == 0):      # the fixed text's own "0 (exclusive)" names that digit
            for form in (repr(bad), str(bad)):
                assert form not in text, (form, text)
    if arg == "lat" and bad == 999:
        # positive control: the SAME bad lat through the engine seam does echo it,
        # so the server's pre-validation is what removed it
        with pytest.raises(E.ChartError) as info:
            E.chart_from_args(name="", datetime_utc=EXAMPLE["datetime_utc"], lat=999, lon=0.0)
        assert "999" in str(info.value)


# house_system and tz, value by value: what the engine takes (E._checked_house, E._checked_zone)
# the server takes too, and nothing more. The lists are extended, never shrunk.
HOUSE_OK = [None, "", " ", "  \t ", "P", "p", "Placidus", "placidus", "PLACIDUS", "k", "KOCH",
            "Regiomontanus", "R", "O", "Campanus", "C", "equal", "E", "whole sign", "W",
            " Alcabitius ", "B", "topocentric", "T"]
HOUSE_BAD = ["Polich-Page", "Krusinski", "Z", "Q", "Pl", "PP", "banana", "equal house", "whole-sign",
             5, 5.0, True, [], {}, "Р"]      # a Cyrillic Er: not R
TZ_OK = [None, "UTC", "Asia/Kolkata", "America/New_York", "Etc/GMT+5", "America/Argentina/Buenos_Aires"]
TZ_BAD = ["Not/AZone", "", " ", "utc", "asia/kolkata", "Asia/Kolkata ", "UTC ", "Mars/Olympus", "banana",
          5, 5.0, True, [], {}]


def test_house_and_tz_validation_matches_engine(monkeypatch):
    monkeypatch.setattr(M.E, "ephe_ready", lambda: False)   # an accepted call stops at the files
    zones = sorted(available_timezones())

    # None on either side is an absent argument: the server reads a null tz as its default
    # (UTC, in _chart), so the engine is asked without the key too
    def engine_takes(**override):
        args = {key: EXAMPLE[key] for key in ("datetime_utc", "lat", "lon")}
        override = {key: v for key, v in override.items() if v is not None}
        try:
            E.chart_from_args(name="", **{**args, **override})
        except E.ChartError:
            return False
        return True

    def server_takes(**override):
        args = {key: v for key, v in {**EXAMPLE, **override}.items() if v is not None}   # absent = default
        return "error" not in call("mazalot_natal", args)

    houses = HOUSE_OK + HOUSE_BAD
    houses += [form for letter, name in E.HOUSE_NAMES.items()
               for form in (letter, letter.lower(), name, name.lower(), name.upper(), f" {name} ")]
    houses += [c for c in ascii_letters if c.upper() not in E.HOUSE_NAMES]   # every letter that is no system
    zones = TZ_OK + TZ_BAD + zones + [zone[:-1] for zone in zones[::20]]
    # the oracle discriminates: each list holds values the engine takes and values it refuses
    assert any(engine_takes(house_system=v) for v in houses) and not all(engine_takes(house_system=v) for v in houses)
    assert any(engine_takes(tz=v) for v in zones) and not all(engine_takes(tz=v) for v in zones)
    disagreements = [(arg, repr(v)) for arg, values in (("house_system", houses), ("tz", zones))
                     for v in values if engine_takes(**{arg: v}) != server_takes(**{arg: v})]
    assert disagreements == []


def test_calendar_edge_rejected_value_free(monkeypatch):
    """January 1 of year 1 on an east-of-UTC clock is before the first representable moment
    once converted to UT: jd_of's astimezone raised OverflowError, answered -32603 as though
    the server had a bug. It is a bad argument, refused with a fixed text."""
    east = ("Asia/Kolkata", "Asia/Tokyo")
    year_edges = [("mazalot_year", {"year": 1, "tz": tz}) for tz in east]
    # transits reads its start at noon, so its min edge needs a zone far enough east of
    # UTC that even noon lands before the first representable moment
    start_edges = ([("mazalot_eclipses", {"start": "0001-01-01", "tz": tz}) for tz in east]
                   + [("mazalot_transits", {"start": "0001-01-01", "tz": "Etc/GMT-14"})])
    for tool, extra in year_edges + start_edges:         # the real engine path: no stub
        response = call(tool, dict(EXAMPLE, **extra))
        assert "result" not in response and response["error"]["code"] == -32602, (tool, extra)
        text = message_of(response)
        for form in ("Kolkata", "Tokyo", "Asia", "+05", "+09"):
            assert form not in text, (form, text)
    texts = {message_of(call(tool, dict(EXAMPLE, **extra))) for tool, extra in year_edges + start_edges}
    assert texts == {M._MSG_YEAR_TZ, M._MSG_START_TZ}       # one text for year, one for start: never the zone
    # control: year 1 where the clock is UTC or west of it, and the day after in an east zone,
    # pass validation still — the engine's own range check owns those. The files are
    # "missing", so a validated call stops there, before any engine call
    monkeypatch.setattr(M.E, "ephe_ready", lambda: False)
    for tool, extra in (("mazalot_year", {"year": 1, "tz": "UTC"}),
                        ("mazalot_year", {"year": 1, "tz": "America/Los_Angeles"}),
                        ("mazalot_year", {"year": 2, "tz": "Asia/Kolkata"}),
                        ("mazalot_eclipses", {"start": "0001-01-01", "tz": "UTC"}),
                        ("mazalot_eclipses", {"start": "0001-01-02", "tz": "Asia/Kolkata"}),
                        ("mazalot_transits", {"start": "0001-01-01", "tz": "UTC"})):
        response = call(tool, dict(EXAMPLE, **extra))
        assert "error" not in response and response["result"]["isError"] is True, (tool, extra)
        assert "./mcp-server" in message_of(response)      # past validation: the missing files stopped it


def test_transits_start_validates_at_noon_far_edge(monkeypatch):
    """Transits reads its start at noon on the chart's clock, and noon in a zone twelve
    hours west of UTC converts past the calendar's end, which jd_of answered as an
    internal error. Validation reads the same noon the tool does, so the call is refused
    as a bad argument before any engine call."""
    monkeypatch.setattr(M.E, "ephe_ready", lambda: True)
    response = call("mazalot_transits", dict(EXAMPLE, start="9999-12-31", tz="Etc/GMT+12", days=1))
    assert "result" not in response and response["error"]["code"] == -32602
    assert message_of(response) == M._MSG_START_TZ


def test_transits_start_validates_at_noon_min_edge(monkeypatch):
    """The mirror edge: a start on January 1 of year 1 in a zone five hours east of UTC
    was refused at hour 0, though the noon the tool actually reads converts fine. The
    noon check accepts it, and the call stops at the files, past validation."""
    monkeypatch.setattr(M.E, "ephe_ready", lambda: False)   # an accepted call stops at the files
    response = call("mazalot_transits", dict(EXAMPLE, start="0001-01-01", tz="Etc/GMT-5", days=1))
    assert "error" not in response and response["result"]["isError"] is True
    assert "./mcp-server" in message_of(response)


def test_eclipses_start_validates_at_midnight_far_edge(monkeypatch):
    """Eclipses reads its start at midnight, so the last day of the calendar twelve hours
    west of UTC, which transits refuses, converts and is accepted here."""
    monkeypatch.setattr(M.E, "ephe_ready", lambda: False)   # an accepted call stops at the files
    response = call("mazalot_eclipses", dict(EXAMPLE, start="9999-12-31", tz="Etc/GMT+12", days=1))
    assert "error" not in response and response["result"]["isError"] is True
    assert "./mcp-server" in message_of(response)


def test_year_start_still_guards_at_midnight(monkeypatch):
    """The year tool reads January 1 at midnight, so its guard stays at hour 0: year 1 in
    a zone fourteen hours east of UTC still cannot convert, while the far edge of the
    year's clock — midnight there, unlike transits' noon — stays inside the calendar."""
    monkeypatch.setattr(M.E, "ephe_ready", lambda: False)   # an accepted call stops at the files
    response = call("mazalot_year", dict(EXAMPLE, year=1, tz="Etc/GMT-14"))
    assert "result" not in response and response["error"]["code"] == -32602
    assert message_of(response) == M._MSG_YEAR_TZ
    # midnight in that same zone is fourteen hours east of UTC: January 1 of the last
    # year converts to the morning of December 31 of the one before, inside the calendar
    response = call("mazalot_year", dict(EXAMPLE, year=9999, tz="Etc/GMT-14"))
    assert "error" not in response and response["result"]["isError"] is True
    assert "./mcp-server" in message_of(response)


def test_invalid_id_is_invalid_request():
    """JSON-RPC 2.0 lets an id be a string, a number or null; MCP forbids null, so an id
    of any other type than string or number is invalid — answered as such, under id
    null, and never run."""
    for rid in (True, False, None, {}, [], [1], {"a": 1}):
        for method in ("ping", "tools/list", "mazalot_nothing"):
            response = M.handle({"jsonrpc": "2.0", "id": rid, "method": method})
            assert response["error"] == {"code": -32600,
                                         "message": "Invalid Request: id must be a string or a number."}, (rid, method)
            assert response["id"] is None and "result" not in response
        # a notification is never answered, whatever id it was sent with
        assert M.handle({"jsonrpc": "2.0", "id": rid, "method": "notifications/initialized"}) is None
    # control: every usable id is answered under that id — 0 and "" are values, not absences
    for rid in (0, 1, 2.5, "", "abc"):
        assert M.handle({"jsonrpc": "2.0", "id": rid, "method": "ping"}) == {"jsonrpc": "2.0", "id": rid, "result": {}}
    assert M.handle({"jsonrpc": "2.0", "method": "ping"}) is None    # no id: a notification


def test_missing_ephe_text_names_no_path(monkeypatch):
    monkeypatch.setattr(M.E, "ephe_ready", lambda: False)   # the files are "missing"
    text = message_of(call("mazalot_natal", EXAMPLE))
    assert "./mcp-server" in text
    # where the files belong is the operator's business (the start log on stderr says it):
    # no component of the host path reaches the protocol channel
    for part in Path(E.EPHE_PATH).parts:
        if part != "/":                                  # "./mcp-server" has a slash of its own
            assert part not in text, part


def assert_refused_without_path(response):
    assert response["result"]["isError"] is True, response
    assert message_of(response) == E.EPHE_PUBLIC
    for part in Path(E.EPHE_PATH).parts:
        if part != "/":
            assert part not in message_of(response), part
    # parts such as "share" or "data" may occur elsewhere in the envelope; the whole path may not
    assert E.EPHE_PATH not in json.dumps(response)


def swiss_error(*_args):
    raise swe.Error(f"SwissEph file 'se00000s.se1' not found in PATH '{E.EPHE_PATH}/'")


@pytest.mark.parametrize("calc_ut", [swiss_error, lambda jd, body, flags=0: ((23.4,) * 6, swe.FLG_MOSEPH)],
                         ids=["swiss-error", "moshier-fallback"])
def test_ephemeris_failure_text_names_no_path(monkeypatch, calc_ut):
    monkeypatch.setattr(M.E, "ephe_ready", lambda: True)   # the protocol tier has no files
    monkeypatch.setattr(E.swe, "calc_ut", calc_ut)
    assert_refused_without_path(call("mazalot_natal", EXAMPLE))


@needs_ephe
@pytest.mark.parametrize("name, extra", [
    ("mazalot_natal", {"datetime_utc": "1500-03-03T12:00"}),
    ("mazalot_natal", {"datetime_utc": "9999-03-03T12:00"}),
    ("mazalot_transits", {"start": "2399-12-01", "days": 60}),     # only the far end is outside
    ("mazalot_eclipses", {"start": "1500-01-01", "days": 60}),     # no eclipse in the window
    ("mazalot_eclipses", {"start": "2399-12-01", "days": 60}),
    ("mazalot_year", {"year": 2500}),
])
def test_dates_outside_the_files_are_refused_without_a_path(name, extra):
    assert_refused_without_path(call(name, {**EXAMPLE, **extra}))


def test_unsupported_protocol_version():
    stated = {VERSION_KEY: "2025-06-18"}
    for method, params in (("tools/call", {"name": "mazalot_natal", "arguments": EXAMPLE}),
                           ("tools/list", {}), ("server/discover", {})):
        response = M.handle(rpc(method, params, _meta=stated))
        assert "result" not in response and response["error"]["code"] == -32022, method
        assert "2026-07-28" in response["error"]["data"]["supported"]
    # a matching version passes the gate, and an unstated one is accepted: the unknown
    # tool's -32602 is the proof the call got past it (no ephemeris needed)
    for meta in ({VERSION_KEY: M.PROTOCOL_VERSION}, None):
        response = call("mazalot_nothing", {}, _meta=meta)
        assert response["error"]["code"] == -32602
    # the legacy handshake is the compatibility path: never version-gated
    response = M.handle(rpc("initialize", {"protocolVersion": "2025-06-18"}, _meta=stated))
    assert "error" not in response
    assert M.PROTOCOL_VERSION == "2026-07-28"


def test_discover_and_initialize():
    response = M.handle(rpc("initialize", {"protocolVersion": "2025-06-18", "capabilities": {},
                                           "clientInfo": {"name": "test", "version": "0"}}))
    result = response["result"]
    assert result["protocolVersion"] == "2025-06-18"      # echoes the client's
    assert result["serverInfo"]["name"] == "mazalot"
    assert result["serverInfo"]["version"] == M.VERSION
    assert result["capabilities"] == {"tools": {"listChanged": False}}
    discover = M.handle(rpc("server/discover", {}))["result"]
    assert discover["protocolVersion"] == "2026-07-28"
    assert discover["serverInfo"] == result["serverInfo"]
    assert discover["capabilities"] == result["capabilities"]
    bare = M.handle(rpc("initialize", {"protocolVersion": 5}))["result"]
    assert bare["protocolVersion"] == "2026-07-28"        # nothing usable stated
    # ping is the base-protocol keepalive: an empty result, in either protocol era
    assert M.handle(rpc("ping"))["result"] == {}
    assert M.handle(rpc("ping", _meta={VERSION_KEY: "2025-06-18"}))["result"] == {}
    # the tool list is one fixed set: names, order, and every schema a closed 2020-12 object
    tools = M.handle(rpc("tools/list"))["result"]["tools"]
    assert [t["name"] for t in tools] == TOOL_NAMES
    assert tools == M.handle(rpc("tools/list", {"cursor": ""}))["result"]["tools"] == list(M.TOOLS)
    for tool in tools:
        assert tool["title"] and tool["description"]
        schema = tool["inputSchema"]
        assert schema["$schema"] == "https://json-schema.org/draft/2020-12/schema"
        assert schema["type"] == "object" and schema["additionalProperties"] is False
        assert sorted(schema["required"]) == ["datetime_utc", "lat", "lon"]
        assert set(schema["required"]) <= set(schema["properties"])
    assert json.loads(json.dumps(tools)) == tools          # a JSON document, nothing richer
    assert [sorted(t["inputSchema"]["properties"]) for t in tools] == [
        ["datetime_utc", "house_system", "lat", "lon", "tz"],
        ["datetime_utc", "days", "fast", "house_system", "lat", "lon", "orb", "start", "tz"],
        ["datetime_utc", "days", "lat", "lon", "start", "tz"],
        ["datetime_utc", "fast", "house_system", "lat", "lon", "tz", "year"]]
    starts = {t["name"]: t["inputSchema"]["properties"]["start"]["description"]
              for t in tools if "start" in t["inputSchema"]["properties"]}
    assert set(starts) == {"mazalot_transits", "mazalot_eclipses"}
    assert "read as noon on" in starts["mazalot_transits"]
    assert "read as local midnight on" in starts["mazalot_eclipses"]


def test_initialize_echoes_supported_versions_only():
    """initialize echoes the client's protocol version only when it is one this server
    serves; anything else — a revision it was not built for, or garbage — is answered with
    the server's own. A blind echo would tell a client asking for "banana" that the server
    speaks banana."""
    supported = {"2024-11-05", "2025-03-26", "2025-06-18", "2025-11-25", "2026-07-28"}
    assert M.PROTOCOL_VERSION in supported

    def answered(stated):
        request = {"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {"protocolVersion": stated}}
        return M.handle(request)["result"]["protocolVersion"]

    for stated in sorted(supported):
        assert answered(stated) == stated, stated
    for stated in ("banana", "", "2026-07-28 ", "2025-06-19", "2024-11-04", "2027-01-01",
                   5, None, True, ["2025-06-18"]):
        assert answered(stated) == M.PROTOCOL_VERSION, stated


def test_local_view_skip_rule(monkeypatch):
    geo = (0.0, 51.4779, 0)
    deep, rising, doubt = (SimpleNamespace(jd=1.0, kind="solar"),
                           SimpleNamespace(jd=2.0, kind="lunar"),
                           SimpleNamespace(jd=3.0, kind="solar"))
    altitudes, searched = [], []

    def altitude(jd, body, place):
        altitudes.append((jd, body, place))
        if jd == 3.0:
            raise E.ChartError("no altitude here")
        return {1.0: -61.0, 2.0: -59.0}[jd]

    def eclipse_local(ev, place):
        searched.append(ev.jd)
        return "searched"

    monkeypatch.setattr(E, "altitude", altitude)
    monkeypatch.setattr(E, "eclipse_local", eclipse_local)
    assert M.local_view(deep, geo) is None                  # 61 degrees down: no search
    assert searched == []
    assert M.local_view(rising, geo) == "searched"          # within 60: the full search
    assert M.local_view(doubt, geo) == "searched"           # any doubt: the full search
    assert searched == [2.0, 3.0]
    assert altitudes == [(1.0, swe.SUN, geo), (2.0, swe.MOON, geo), (3.0, swe.SUN, geo)]
    assert M.local_view(deep, None) is None and len(altitudes) == 3   # no place: nothing computed


def test_stdio_framing_and_parse_error_recovery():
    requests = [
        INITIALIZE,
        INITIALIZED,
        b"\xff this is not JSON, nor UTF-8",       # the garbage line
        b"   ",                                    # blank: skipped, unanswered
        wire(rpc("tools/list", {}, rid=2)),
    ]
    out, err, rc, _ = run_server(requests)
    assert rc == 0, err
    lines = out.decode("utf-8").split("\n")
    assert lines[-1] == "" and len(lines) == 4     # three responses, one line each
    messages = [json.loads(line) for line in lines[:-1]]   # every stdout line is one JSON object
    assert all(isinstance(m, dict) for m in messages)
    assert [m["id"] for m in messages] == [1, None, 2]     # nothing for the notification
    assert messages[0]["result"]["serverInfo"]["name"] == "mazalot"
    assert messages[1]["error"]["code"] == -32700
    assert "method" not in messages[1]                     # a server never originates a request
    after = messages[2]                                    # the request after the garbage line is answered
    assert [t["name"] for t in after["result"]["tools"]] == TOOL_NAMES


def test_stdio_eof_exits_promptly():
    out, err, rc, seconds = run_server([
        INITIALIZE, INITIALIZED,
        wire(rpc("tools/list", {}, rid=2)),
        wire(rpc("server/discover", {}, rid=3)),
        wire(rpc("tools/call", {"name": "mazalot_nothing", "arguments": {}}, rid=4)),
    ])
    assert rc == 0, err
    assert seconds < 10
    messages = [json.loads(line) for line in out.decode("utf-8").splitlines()]
    assert [m["id"] for m in messages] == [1, 2, 3, 4]


def test_stderr_never_carries_arguments():
    bad = {"datetime_utc": "not a date!!!", "lat": 999, "lon": 0.0, "tz": "UTC"}
    out, err, rc, _ = run_server([wire(rpc("tools/call", {"name": "mazalot_natal", "arguments": bad}, rid=5))])
    assert rc == 0
    (response,) = [json.loads(line) for line in out.decode("utf-8").splitlines()]
    assert response["error"]["code"] == -32602
    # argument values never reach stderr; the start log's EPHE_PATH is environment, not
    # an argument, and is exempt by design
    assert "not a date!!!" not in err and "2000-01-01" not in err
    assert "tools/call" in err                           # method names (and durations) are logged


# ---------------------------------------------------------------- ephemeris tier


@needs_ephe
def test_altitude_apparent_and_signed():
    geo = (0.0, 51.4779, 0)
    noon = E.altitude(swe.julday(2026, 12, 17, 12.0), swe.SUN, geo)
    assert noon == pytest.approx(15.15, abs=0.01)        # apparent altitude, not azimuth
    assert E.altitude(swe.julday(2026, 12, 18, 0.0), swe.SUN, geo) < -50   # night side is negative
    # the same mechanism sky_data always used
    chart = example_chart()
    star = swe.fixstar2_ut("Algol", chart.jd, 0)[0][:3]
    assert E.sky_data(chart).algol_alt == pytest.approx(E._azalt(chart.jd, chart.geo, star))


@needs_ephe
def test_natal_round_trip(caplog):
    caplog.set_level(logging.INFO)
    data = result_of(call("mazalot_natal", dict(EXAMPLE, house_system="P")))
    assert set(data) == {"ayanamsa", "points_sidereal", "points_tropical", "cusps_tropical",
                         "chara_karakas", "karakamsa", "settings"}
    assert 0 <= data["ayanamsa"] < 360
    assert 0 <= data["points_sidereal"]["Sun"] < 360 and 0 <= data["points_sidereal"]["Moon"] < 360
    assert len(data["cusps_tropical"]) == 12
    assert data["chara_karakas"] == E.chara_karakas(data["points_sidereal"])
    assert data["karakamsa"] == {"atmakaraka": data["chara_karakas"][0],
                                 "cotenants": E.karakamsa_cotenants(data["points_sidereal"], data["chara_karakas"][0])}
    # the printer's numbers, and sidereal = tropical minus the ayanamsa
    nc = E.natal_chart(example_chart())
    assert data["ayanamsa"] == nc.ayan and data["points_sidereal"] == nc.sid
    assert data["cusps_tropical"] == list(nc.cusps)
    for name, sid in data["points_sidereal"].items():
        assert sid == pytest.approx((data["points_tropical"][name] - data["ayanamsa"]) % 360)
    # numeric strings are accepted exactly as the engine accepts them
    again = result_of(call("mazalot_natal", dict(EXAMPLE, lat="51.4779", datetime_utc="2000-01-01T12:00Z")))
    assert again["ayanamsa"] == data["ayanamsa"]
    # nothing of the birth data reaches the log
    assert "2000-01-01" not in caplog.text and "51.4779" not in caplog.text
    assert "tools/call" in caplog.text                      # the method name does; that and durations are all
    # the same call across a real process boundary (where stdout corruption would show):
    # stdout is protocol-only, and stderr carries no birth data
    request = wire(rpc("tools/call", {"name": "mazalot_natal",
                                      "arguments": dict(EXAMPLE, house_system="P")}, rid=9))
    out, err, rc, _ = run_server([request])
    assert rc == 0, err
    (message,) = [json.loads(line) for line in out.decode("utf-8").splitlines()]
    assert message["id"] == 9 and result_of(message) == data
    assert "2000-01-01" not in err and "51.4779" not in err and "tools/call" in err


@needs_ephe
def test_every_result_names_its_settings():
    # a birth moment with an offset and a house system by name: the settings give what was read
    args = {"datetime_utc": "2000-01-01T17:30+05:30", "lat": 51.4779, "lon": 0.0, "tz": "Asia/Kolkata"}
    want = {"birth_utc": "2000-01-01T12:00:00+00:00", "house_system": "whole sign",
            "ayanamsa": "Lahiri, true value (nutation included)", "node": "mean", "tz": "Asia/Kolkata",
            "ephemeris": f"Swiss Ephemeris {swe.version}, DE441"}   # the DE number of the pinned files
    for tool, extra in (("mazalot_natal", {}), ("mazalot_transits", {"start": "2027-01-01", "days": 3}),
                        ("mazalot_year", {"year": 2027})):
        assert result_of(call(tool, dict(args, house_system="W", **extra)))["settings"] == want, tool
    assert result_of(call("mazalot_natal", args))["settings"]["house_system"] == "Placidus"   # the default
    eclipses = result_of(call("mazalot_eclipses", dict(args, start="2027-01-01", days=60)))
    assert eclipses["settings"] == dict(want, house_system=None)   # no houses are used there


@needs_ephe
def test_transits_round_trip():
    data = result_of(call("mazalot_transits", dict(EXAMPLE, start="2027-01-01", days=60, orb=1.5, fast=False)))
    assert set(data) == {"as_of", "positions", "in_orb", "events", "settings"}
    assert data["as_of"] == "2027-01-01T12:00:00+00:00"  # a start date reads NOON on the chart's clock
    assert list(data["positions"]) == [name for name, _ in E.BODIES]
    chart = example_chart()
    for name, body in E.BODIES:
        lon, speed = E.position(E.jd_of(datetime(2027, 1, 1, 12, tzinfo=chart.tzinfo)), body)
        assert data["positions"][name] == {"longitude": lon, "retrograde": speed < 0}
    orbs = [hit["orb"] for hit in data["in_orb"]]
    assert orbs == sorted(orbs) and data["in_orb"]      # some hits in a 1.5-degree orb
    assert all(set(hit) == set(E.AspectHit._fields) for hit in data["in_orb"])
    jds = [ev["jd"] for ev in data["events"]]
    assert jds == sorted(jds) and len(data["events"]) > 20
    for ev in data["events"]:
        assert set(ev) == set(E.TransitEvent._fields) | {"local_time"}
        assert ev["local_time"] == E.dt_of(ev["jd"], chart.tzinfo).isoformat()
        assert E.julday((2027, 1, 1, 12)) < ev["jd"] <= E.julday((2027, 1, 1, 12)) + 60
    # times come back in the chart's zone
    kolkata = result_of(call("mazalot_transits", dict(EXAMPLE, tz="Asia/Kolkata", start="2027-01-01", days=3)))
    assert kolkata["as_of"] == "2027-01-01T12:00:00+05:30"
    assert all(ev["local_time"].endswith("+05:30") for ev in kolkata["events"])


@needs_ephe
def test_eclipses_round_trip():
    data = result_of(call("mazalot_eclipses", dict(EXAMPLE, start="2027-01-01", days=365)))
    assert set(data) == {"as_of", "days", "eclipses", "settings"}
    assert data["as_of"] == "2027-01-01T00:00:00+00:00" and data["days"] == 365   # start reads LOCAL MIDNIGHT
    evs = data["eclipses"]
    assert [(E.date_of(e["jd"]), e["kind"], e["type"]) for e in evs] == [   # tests/test_eclipses.py's pins
        ("2027-02-06", "solar", "annular"), ("2027-02-20", "lunar", "penumbral"),
        ("2027-07-18", "lunar", "penumbral"), ("2027-08-02", "solar", "total"),
        ("2027-08-17", "lunar", "penumbral")]
    chart = example_chart()
    raw = {ev.jd: ev for ev in E.eclipses(E.jd_of(datetime(2027, 1, 1, tzinfo=chart.tzinfo)), 365, geo=None)}
    for e in evs:
        assert e["kind"] in {"solar", "lunar"} and e["type"] in ECLIPSE_TYPES
        assert set(e) == {"jd", "utc", "local_time", "kind", "type", "sun_lon", "moon_lon", "eclipsed",
                          "phases", "local"}
        assert e["utc"] == E.dt_of(e["jd"], timezone.utc).isoformat()
        assert e["local_time"] == E.dt_of(e["jd"], chart.tzinfo).isoformat()
        body = "Sun" if e["kind"] == "solar" else "Moon"
        lum = e["sun_lon"] if e["kind"] == "solar" else e["moon_lon"]
        sid = (lum - E.ayanamsa(e["jd"])) % 360           # eclipses.py's row, mirrored
        assert e["eclipsed"]["body"] == body
        assert e["eclipsed"]["sidereal_longitude"] == (0.0 if sid == 360.0 else sid)
        assert e["eclipsed"]["sign"] == E.SIGNS[int(sid // 30)]
        name, pada, lord, deity = E.nakshatra_of(sid)
        assert e["eclipsed"]["nakshatra"] == {"name": name, "pada": pada, "lord": lord, "deity": deity}
        # the global phase spans, each end an ISO string in the chart's zone or null (0.0: a
        # phase the eclipse lacks — every solar one)
        truth = raw[e["jd"]]
        assert e["phases"] == {phase: [None if t == 0.0 else E.dt_of(t, chart.tzinfo).isoformat()
                                       for t in getattr(truth, phase)]
                               for phase in ("partial", "totality", "penumbral")}
        if e["kind"] == "solar":
            assert e["phases"] == {"partial": [None, None], "totality": [None, None], "penumbral": [None, None]}
        else:      # 2027's lunars are all penumbral-only: one real span, the other two absent
            assert all(t is not None and t.endswith("+00:00") for t in e["phases"]["penumbral"])
            assert e["phases"]["partial"] == [None, None] and e["phases"]["totality"] == [None, None]
        if e["local"] is not None:
            assert set(e["local"]) == set(E.EclipseLocal._fields)
            for field in ("magnitude", "obscuration", "alt_max"):
                assert isinstance(e["local"][field], float)
            for field in ("begin", "max", "end", "tot_begin", "tot_end", "rise", "set"):
                assert e["local"][field] is None or e["local"][field].endswith("+00:00")
    feb, aug = evs[0], evs[3]                            # the pinned pair: Antarctic annular, then the big partial here
    assert feb["local"] is None
    assert aug["local"] is not None and 30 < aug["local"]["alt_max"] < 50
    assert 0.45 < aug["local"]["magnitude"] < 0.60 and aug["local"]["tot_begin"] is None
    # a window holding a total lunar, so all three spans are real (every lunar 2027
    # brings is penumbral-only, covered above)
    lunars = [e for e in result_of(call("mazalot_eclipses", dict(EXAMPLE, start="2026-02-01", days=45)))["eclipses"]
              if e["kind"] == "lunar"]
    assert [(E.date_of(e["jd"]), e["type"]) for e in lunars] == [("2026-03-03", "total")]
    for phase in ("partial", "totality", "penumbral"):
        assert all(t is not None and t.endswith("+00:00") for t in lunars[0]["phases"][phase])


@needs_ephe
def test_year_round_trip():
    data = result_of(call("mazalot_year", dict(EXAMPLE, year=2027, fast=False)))
    assert set(data) == {"year", "transits", "ingresses", "eclipses", "settings"} and data["year"] == 2027
    for section in ("transits", "ingresses", "eclipses"):
        assert isinstance(data[section], list) and data[section], section
    chart = example_chart()
    for ev in data["transits"]:
        assert set(ev) == set(E.TransitEvent._fields) | {"local_time"}
        assert ev["local_time"] == E.dt_of(ev["jd"], chart.tzinfo).isoformat()
    for ing in data["ingresses"]:
        assert set(ing) == set(E.Ingress._fields) | {"local_time"}
        assert ing["local_time"] == E.dt_of(ing["jd"], chart.tzinfo).isoformat()
    for section in ("transits", "ingresses", "eclipses"):
        assert [x["jd"] for x in data[section]] == sorted(x["jd"] for x in data[section])
    # the same calendar year the year CLI walks: Jan 1 on the chart's clock, 365 days
    assert all(E.julday((2027, 1, 1, 0)) < x["jd"] < E.julday((2028, 1, 1, 0)) for s in ("transits", "ingresses") for x in data[s])
    # the eclipse section is the eclipses tool's shape over the same window
    window = result_of(call("mazalot_eclipses", dict(EXAMPLE, start="2027-01-01", days=365)))
    assert data["eclipses"] == window["eclipses"]


@needs_ephe
def test_local_view_matches_inline_geo():
    chart = example_chart()
    jd0, days = E.julday((2027, 1, 1, 0)), 365           # test_local_solar_visibility_london's window
    inline = {e.jd: e.local for e in E.eclipses(jd0, days, geo=chart.geo)}
    global_only = E.eclipses(jd0, days, geo=None)
    assert all(e.local is None for e in global_only) and {e.jd for e in global_only} == set(inline)
    for ev in global_only:
        assert M.local_view(ev, chart.geo) == inline[ev.jd]   # exact, field for field
    (aug,) = [e for e in global_only if E.date_of(e.jd) == "2027-08-02"]
    assert inline[aug.jd] is not None                           # the pinned observable case is not skipped
    assert inline[aug.jd].magnitude > 0.45                      # the big partial the pin describes
    # and the tool path hands out that same view, serialized
    data = result_of(call("mazalot_eclipses", dict(EXAMPLE, start="2027-01-01", days=365)))
    (row,) = [e for e in data["eclipses"] if e["jd"] == aug.jd]
    assert row["local"] == serialized(inline[aug.jd], chart.tzinfo)
