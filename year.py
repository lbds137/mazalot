#!/usr/bin/env python3
"""
Year events report for a natal chart (Swiss Ephemeris).

Start it with the script beside this file, which sets everything up on its first run:
  ./year --chart PATH [--year YYYY] [--fast] [--tz ZONE]
The chart file is a small JSON (see examples/chart.example.json); instead of --chart you can set
the environment variable MAZALOT_CHART to its path.

Prints, for one calendar year: every exact transit hit and station, every sidereal
sign entry of the tracked bodies (retrograde re-entries included), and every eclipse
with what is observable from the chart's place. Full eclipse contact tables: ./eclipses.
Sun, Moon, Mercury and Venus are left out unless --fast is given. The Moon is the one
exception to the Ingresses promise even under --fast: its sidereal sign changes every
~2.5 days, and ~160 rows would bury the rest of the list.
"""
import argparse
import sys
from datetime import date, datetime

import engine as E


def transit_line(ev):
    """The exact-hit / station wording transits.py prints, as a bare line."""
    if ev.kind == "station":
        return f"{ev.body} {'stations retrograde' if ev.retro else 'stations direct'} at {E.fmt(ev.lon)}"
    retro = " (retrograde)" if ev.retro else ""
    return f"{ev.body} {ev.aspect} natal {ev.natal} ({E.fmt(ev.natal_lon)}){retro}"


def transit_lines(events, tz):
    """The Transits section's lines, time-sorted, stamped like transits.py's."""
    out = [(ev.jd, transit_line(ev)) for ev in events]
    return [f"  {E.dt_of(t, tz):%a %Y-%m-%d %H:%M}  {text}" for t, text in sorted(out)]


def ingress_line(ev, tz):
    """One sidereal sign entry: forward crossings enter, retrograde ones re-enter,
    each naming the sign left. The mean node is the exception: it is always
    retrograde, so its sign changes are its normal motion and read as entries."""
    if ev.retro and ev.body != E.NODE_NAME:
        text = f"{ev.body} retrogrades back into {E.SIGNS[ev.to_sign]} (from {E.SIGNS[ev.from_sign]})"
    else:
        text = f"{ev.body} enters {E.SIGNS[ev.to_sign]} (from {E.SIGNS[ev.from_sign]})"
    return f"  {E.dt_of(ev.jd, tz):%a %Y-%m-%d %H:%M}  {text}"


def eclipse_line(ev, tz):
    """One eclipse at a glance: global maximum, type and kind, the eclipsed body's
    sidereal sign, and what the chart's place sees. The full contact table stays in
    ./eclipses — this line is deliberately short."""
    body = "Sun" if ev.kind == "solar" else "Moon"
    lum = ev.sun_lon if ev.kind == "solar" else ev.moon_lon
    sid = E.norm360((lum - E.ayanamsa(ev.jd)) % 360)
    pen = " (barely visible — the Moon only grazes the penumbra)" if ev.type == "penumbral" else ""
    if ev.local is None:
        note = "not observable from the chart's place"
    else:
        best = f"best at {E.eclipse_edge(ev)}" if ev.local.max_at else "local max"
        note = f"visible from the chart's place, {best} {E.dt_of(ev.local.max, tz):%H:%M}"
    return (f"  {E.dt_of(ev.jd, tz):%a %Y-%m-%d %H:%M}  {ev.type} {ev.kind} eclipse{pen}"
            f" — {body} in {E.SIGNS[int(sid // 30)]}; {note}")


def header(year_no, jd0, days, chart):
    """The report's first line: the year, its covered date range (in the chart's
    local time), chart and place."""
    return (f"Year events for {year_no} "
            f"({E.dt_of(jd0, chart.tzinfo):%Y-%m-%d} to {E.dt_of(jd0 + days, chart.tzinfo):%Y-%m-%d}) "
            f"for {chart.name or 'chart'} at {chart.lat:.2f}, {chart.lon:.2f}")


def print_section(title, lines):
    print(f"\n{title}")
    if lines:
        for line in lines:
            print(line)
    else:
        print("  nothing")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--chart", help="natal chart JSON file (default: $MAZALOT_CHART)")
    ap.add_argument("--year", type=int, help="calendar year to report (default: the current year, on the chart's clock)")
    ap.add_argument("--tz", help="IANA zone for displayed times (default: the chart's tz, else UTC)")
    ap.add_argument("--fast", action="store_true",
                    help="include Sun, Moon, Mercury, Venus (the Moon only in "
                         "Transits, not in Ingresses)")
    args = ap.parse_args()
    try:
        chart = E.load_chart(args.chart)
    except ValueError as e:
        sys.exit(str(e))
    try:
        if args.tz:
            chart = E.with_tz(chart, args.tz)
    except ValueError as e:
        sys.exit(f"--tz: {e}")
    tz = chart.tzinfo
    year_no = args.year if args.year is not None else datetime.now(tz).year
    try:
        jd0 = E.jd_of(datetime(year_no, 1, 1, 0, 0, tzinfo=tz))
        days = (date(year_no + 1, 1, 1) - date(year_no, 1, 1)).days
    except ValueError as e:
        sys.exit(f"--year: {e}")
    if not E.ephe_ready():
        sys.exit(f"Ephemeris files missing in {E.EPHE_PATH}. Start this tool as ./year (not year.py): it downloads them. If MAZALOT_EPHE_PATH is set, the files have to be there.")

    moving = E.movers(args.fast)
    # The Moon only reaches `moving` under --fast, and a sidereal sign change every
    # ~2.5 days buries the Ingresses list — leave `moving` itself untouched for scan_events.
    ing_moving = [(n, b) for n, b in moving if n != "Moon"]

    try:
        natal = E.natal_points(chart)
        transits = E.scan_events(jd0, moving, natal, days)
        ings = E.ingresses(jd0, ing_moving, days)
        evs = E.eclipses(jd0, days, geo=chart.geo)
    except E.ChartError as e:
        sys.exit(str(e))

    print(header(year_no, jd0, days, chart))
    print_section("Transits", transit_lines(transits, tz))
    print_section("Ingresses", [ingress_line(ev, tz) for ev in sorted(ings, key=lambda ev: ev.jd)])
    print_section("Eclipses", [eclipse_line(ev, tz) for ev in evs])


if __name__ == "__main__":
    main()
