#!/usr/bin/env python3
"""
Transit check against a natal chart (Swiss Ephemeris).

Start it with the script beside this file, which sets everything up on its first run:
  ./transits --chart PATH [--date YYYY-MM-DD] [--days N] [--orb DEGREES] [--fast] [--tz ZONE]
The chart file is a small JSON (see examples/chart.example.json); instead of --chart you can set
the environment variable MAZALOT_CHART to its path.

Prints: where the planets are on the date, which of them are within orb of a natal
point, and every exact hit and station in the next N days (default 60).
Sun, Moon, Mercury and Venus are left out of the aspect lists unless --fast is given.
"""
import argparse
import sys
from datetime import datetime

import engine as E


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--chart", help="natal chart JSON file (default: $MAZALOT_CHART)")
    ap.add_argument("--tz", help="IANA zone for displayed dates (default: the chart's tz, else UTC)")
    ap.add_argument("--date", help="local date YYYY-MM-DD (default: now)")
    ap.add_argument("--days", type=int, default=60,
                    help=f"how far ahead to list exact hits, 1..{E.MAX_SCAN_DAYS} (default 60)")
    ap.add_argument("--orb", type=float, default=1.5, help="orb in degrees for 'in orb now' (default 1.5)")
    ap.add_argument("--fast", action="store_true", help="include Sun, Moon, Mercury, Venus transits")
    args = ap.parse_args()
    try:
        E.check_scan_window(args.days)
    except E.ChartError as e:
        sys.exit(f"--days: {e}")

    try:
        chart = E.load_chart(args.chart)
    except ValueError as e:
        sys.exit(str(e))
    if args.tz:
        try:
            chart = E.with_tz(chart, args.tz)
        except ValueError as e:
            sys.exit(f"--tz: {e}")
    tz = chart.tzinfo
    try:
        when = (datetime.strptime(args.date, "%Y-%m-%d").replace(hour=12, tzinfo=tz)
                if args.date else datetime.now(tz))
    except ValueError as e:
        sys.exit(f"--date: not YYYY-MM-DD: {e}")
    if not E.ephe_ready():
        sys.exit(f"Ephemeris files missing in {E.EPHE_PATH}. Start this tool as ./transits (not transits.py): it downloads them. If MAZALOT_EPHE_PATH is set, the files have to be there.")

    jd0 = E.jd_of(when)
    moving = E.movers(args.fast)
    try:
        natal = E.natal_points(chart)
        positions = []
        for name, body in E.BODIES:
            lon, speed = E.position(jd0, body)
            positions.append((name, lon, speed))
        hits = list(E.aspects_now(jd0, moving, natal, args.orb))
        events = list(E.scan_events(jd0, moving, natal, args.days))
    except E.ChartError as e:
        sys.exit(str(e))

    print(f"Transits for {when:%Y-%m-%d %H:%M %Z}   (natal: {chart.name or 'chart'}, "
          f"{chart.birth_ut[0]:04d}-{chart.birth_ut[1]:02d}-{chart.birth_ut[2]:02d} UT {chart.birth_ut[3]:.2f}h, "
          f"{E.HOUSE_NAMES.get(chart.house_system, chart.house_system)})")
    print("\nPositions")
    angles = dict(natal)
    for name, lon, speed in positions:
        print(f"  {name:13s} {E.fmt(lon)} {'R' if speed < 0 else ' '}    natal {E.fmt(angles[name])}")
    print(f"  {'natal angles':13s} Asc {E.fmt(angles['Asc'])}, MC {E.fmt(angles['MC'])}")

    print(f"\nIn orb now (within {args.orb}°)")
    rows = []
    for hit in hits:
        line = (f"  {hit.mover:13s} {hit.aspect:5s} natal {hit.natal:13s} orb {hit.orb:4.2f}°  "
                f"{'applying' if hit.applying else 'separating'}{'  (retrograde)' if hit.retro else ''}")
        rows.append((hit.orb, line))
    for _, line in sorted(rows):
        print(line)
    if not rows:
        print("  nothing")

    print(f"\nExact hits and stations, next {args.days} days")
    out = []
    for ev in events:
        if ev.kind == "station":
            text = f"{ev.body} {'stations retrograde' if ev.retro else 'stations direct'} at {E.fmt(ev.lon)}"
        else:
            retro = " (retrograde)" if ev.retro else ""
            text = f"{ev.body} {ev.aspect} natal {ev.natal} ({E.fmt(ev.natal_lon)}){retro}"
        out.append((ev.jd, text))
    for t, text in sorted(out):
        print(f"  {E.dt_of(t, tz):%a %Y-%m-%d %H:%M}  {text}")
    if not out:
        print("  nothing")


if __name__ == "__main__":
    main()
