#!/usr/bin/env python3
"""
Solar and lunar eclipses over a window (Swiss Ephemeris).

Start it with the script beside this file, which sets everything up on its first run:
  ./eclipses --chart PATH [--date YYYY-MM-DD] [--days N] [--tz ZONE]
The chart file is a small JSON (see examples/chart.example.json); instead of --chart you can set
the environment variable MAZALOT_CHART to its path.

Prints every solar and lunar eclipse in the next N days (default 365): the global date and time
of maximum, the type, the eclipsed body's sidereal sign and nakshatra, and — from the chart's
place — the local maximum, or the rise or set nearest to it when the maximum is below the horizon,
with the magnitude and the phases that can be seen, when Swiss Ephemeris finds an observable
part of it there.
"""
import argparse
import sys
from datetime import datetime

import engine as E


def nak_str(sid):
    name, pada, lord, deity = E.nakshatra_of(sid)
    return f"{name} {pada} ({lord}; {deity})"


def hm(jd, tz, day):
    """Local HH:MM of a Julian day, marked +1d/-1d when it falls on another calendar
    day than the eclipse maximum (a phase span can cross local midnight)."""
    t = E.dt_of(jd, tz)
    mark = "" if t.date() == day else ("+1d" if t.date() > day else "-1d")
    return f"{t:%H:%M}{mark}"


def moon_up(jd, loc):
    """Whether the Moon is above the horizon at `jd`, a moment of the eclipse, from the
    moonrise and moonset of its local view. With both, the Moon is up between them, or
    outside them when it sets first and rises again."""
    if loc.rise and loc.set:
        return loc.rise <= jd <= loc.set if loc.rise < loc.set else jd <= loc.set or jd >= loc.rise
    return jd >= loc.rise if loc.rise else not loc.set or jd <= loc.set


def lunar_span(label, begin, end, loc, tz, day):
    """One phase of a lunar eclipse as this place sees it: its global times (they are
    the same everywhere), without an end that is below the horizon here."""
    b, e = moon_up(begin, loc), moon_up(end, loc)
    if loc.rise and loc.set and begin < loc.set < loc.rise < end:   # sets during the phase and rises again
        return f"{label} {hm(begin, tz, day)}–{hm(loc.set, tz, day)} and {hm(loc.rise, tz, day)}–{hm(end, tz, day)}"
    if b and e:
        return f"{label} {hm(begin, tz, day)}–{hm(end, tz, day)}"
    if b:
        return f"{label} from {hm(begin, tz, day)}"
    if e:
        return f"{label} until {hm(end, tz, day)}"
    if loc.rise and loc.set and begin < loc.rise < loc.set < end:
        return f"{label} from moonrise to moonset"
    return f"{label} phase below the horizon"


def visibility(ev, tz):
    """The view from the chart's place: local maximum (or the rise or set nearest to
    it, when the maximum is below the horizon), the phase spans that can be seen here,
    magnitudes and what cuts the show short. The engine zeroes solar contacts below the
    horizon, and its observable criterion is Swiss Ephemeris's own, so a missing phase
    is never invented."""
    loc = ev.local
    if loc is None:
        return "not observable from the chart's place"
    day = E.dt_of(loc.max, tz).date()
    edge = E.eclipse_edge(ev)
    then = f" at {edge}" if edge else ""      # the magnitudes are of that moment, not of the maximum
    spans = []
    if ev.kind == "solar":
        if loc.tot_begin and loc.tot_end:
            spans.append(f"{loc.ltype or ev.type} {hm(loc.tot_begin, tz, day)}–{hm(loc.tot_end, tz, day)}")
        elif loc.tot_begin:
            spans.append(f"{loc.ltype or ev.type} from {hm(loc.tot_begin, tz, day)}")
        elif loc.tot_end:
            spans.append(f"{loc.ltype or ev.type} until {hm(loc.tot_end, tz, day)}")
        if loc.begin and loc.end:
            spans.append(f"partial {hm(loc.begin, tz, day)}–{hm(loc.end, tz, day)}")
        elif loc.begin:
            spans.append(f"partial from {hm(loc.begin, tz, day)}")
        elif loc.end:
            spans.append(f"partial until {hm(loc.end, tz, day)}")
    elif ev.type == "penumbral":
        spans.append(lunar_span("penumbral", *ev.penumbral, loc, tz, day))
    else:
        spans.append(lunar_span("partial", *ev.partial, loc, tz, day))
        if ev.type == "total":
            spans.append(lunar_span("total", *ev.totality, loc, tz, day))
    body = "Sun" if ev.kind == "solar" else "Moon"
    for name, jd in (("rise", loc.rise), ("set", loc.set)):
        if jd and name != loc.max_at:
            spans.append(f"{body.lower()}{name} {hm(jd, tz, day)} mid-eclipse")
    if ev.kind == "lunar":
        spans.append(f"penumbral magnitude {loc.obscuration:.2f}{then}" if ev.type == "penumbral"
                     else f"umbral magnitude {loc.magnitude:.2f}{then}")
    elif loc.tot_begin or loc.tot_end:
        spans.append(f"magnitude {loc.magnitude:.2f}{then}")
    else:
        spans.append(f"{loc.magnitude:.0%} of the Sun's diameter covered{then}")
        if loc.obscuration:
            spans.append(f"{loc.obscuration:.0%} of the disc{then}")
    if edge:
        return (f"visible here: best at {edge} {hm(loc.max, tz, day)} (the maximum is below the horizon), "
                + ", ".join(spans))
    alt = round(loc.alt_max)
    spans.append(f"max below the horizon ({alt}°)" if alt < 0 else f"{body} {alt}° up at max")
    return f"visible here: max {hm(loc.max, tz, day)}, " + ", ".join(spans)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--chart", help="natal chart JSON file (default: $MAZALOT_CHART)")
    ap.add_argument("--tz", help="IANA zone for displayed times (default: the chart's tz, else UTC)")
    ap.add_argument("--date", help="window start, local date YYYY-MM-DD, read as local midnight (default: now)")
    ap.add_argument("--days", type=int, default=365,
                    help=f"how far ahead to list eclipses, 1..{E.MAX_SCAN_DAYS} (default 365)")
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
        when = (datetime.strptime(args.date, "%Y-%m-%d").replace(tzinfo=tz)
                if args.date else datetime.now(tz))
    except ValueError as e:
        sys.exit(f"--date: not YYYY-MM-DD: {e}")
    if not E.ephe_ready():
        sys.exit(f"Ephemeris files missing in {E.EPHE_PATH}. Start this tool as ./eclipses (not eclipses.py): it downloads them. If MAZALOT_EPHE_PATH is set, the files have to be there.")

    jd0 = E.jd_of(when)

    print(f"Eclipses from {E.dt_of(jd0, tz):%Y-%m-%d} to {E.dt_of(jd0 + args.days, tz):%Y-%m-%d} (next {args.days} days) "
          f"for {chart.name or 'chart'} at {chart.lat:.2f}, {chart.lon:.2f}")
    try:
        evs = E.eclipses(jd0, args.days, geo=chart.geo)
    except E.ChartError as e:
        sys.exit(str(e))
    for ev in evs:
        body = "Sun" if ev.kind == "solar" else "Moon"
        lum = ev.sun_lon if ev.kind == "solar" else ev.moon_lon
        sid = E.norm360((lum - E.ayanamsa(ev.jd)) % 360)
        t = E.dt_of(ev.jd, tz)
        pen = " (barely visible — the Moon only grazes the penumbra)" if ev.type == "penumbral" else ""
        print(f"\n{t:%a %Y-%m-%d %H:%M %Z}  {ev.type} {ev.kind} eclipse{pen}")
        print(f"  {body} {E.fmt(lum)} sidereal {E.fmt(sid)}, nakshatra {nak_str(sid)}")
        print(f"  {visibility(ev, tz)}")
    if not evs:
        print("\n  nothing in this window")


if __name__ == "__main__":
    main()
