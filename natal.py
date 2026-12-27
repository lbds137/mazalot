#!/usr/bin/env python3
"""
A natal chart in every system side by side (Swiss Ephemeris), as Markdown.

Start it with the script beside this file, which sets everything up on its first run:
  ./natal --chart PATH [--shift-minutes N] [--tz ZONE] > natal-table.md
The chart file is a small JSON (see examples/chart.example.json); MAZALOT_CHART works instead of --chart.

Tropical (Placidus and whole-sign houses), sidereal (Lahiri) with nakshatra, pada, lord and deity,
Vedic whole-sign house, navamsa (D9) and draconic (mean node at 0 Aries); then the Jaimini chara
karakas, the Karakamsa, Rahu/Ketu and serpent nakshatras, gandanta, the Vimshottari dasha, the Pancha
Mahapurusha yogas and the points at the nodal bendings; the worship (D20) and past-karma (D60) charts
with their deities, the liberation markers and the sky at birth; with what changes if the birth time
is N minutes earlier than the chart's (default 55). Sources for the deity lists and the Algol ephemeris are in
the comments beside them.
"""
import argparse
import sys

import engine as E
from engine import SIGNS


def fmt(lon):
    minutes = round(lon % 360 * 60) % (360 * 60)
    sign, m = divmod(minutes, 30 * 60)
    return f"{m // 60:2d}°{m % 60:02d}' {SIGNS[sign]}"


def nak_str(sid):
    name, pada, lord, deity = E.nakshatra_of(sid)
    return f"{name} {pada} ({lord}; {deity})"


def nth(h):
    return f"{h}{ {1: 'st', 2: 'nd', 3: 'rd'}.get(h, 'th') }"


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--chart", help="natal chart JSON file (default: $MAZALOT_CHART)")
    ap.add_argument("--tz", help="IANA zone for the local calendar day (default: the chart's tz, else UTC)")
    ap.add_argument("--shift-minutes", type=float, default=55,
                    help="the last table compares the chart's birth time with this many minutes earlier (default 55)")
    args = ap.parse_args()
    try:
        chart = E.load_chart(args.chart)
    except ValueError as e:
        sys.exit(str(e))
    if args.tz:
        try:
            chart = E.with_tz(chart, args.tz)
        except ValueError as e:
            sys.exit(f"--tz: {e}")
    if not E.ephe_ready():
        sys.exit(f"Ephemeris files missing in {E.EPHE_PATH}. Start this tool as ./natal (not natal.py): it downloads them. If MAZALOT_EPHE_PATH is set, the files have to be there.")

    try:
        nc = E.natal_chart(chart)
    except E.ChartError as e:
        sys.exit(str(e))
    ayan, cusps, pts, node = nc
    p = dict(pts)
    sid = nc.sid
    asc_sign = int(p["Ascendant"] // 30)
    lagna = int(sid["Ascendant"] // 30)
    hname = E.HOUSE_NAMES.get(chart.house_system, chart.house_system)

    print(f"# {chart.name or 'Natal chart'}: every system side by side\n")
    print("Built by `natal` (Swiss Ephemeris; birth data from the chart file: "
          f"{chart.birth_ut[0]:04d}-{chart.birth_ut[1]:02d}-{chart.birth_ut[2]:02d} UT {chart.birth_ut[3]:.2f}h, {chart.lat:.2f}, "
          f"{chart.lon:.2f}, {hname} houses). Lahiri ayanamsa {fmt(ayan).strip()[:-4]}. Draconic = tropical minus the mean "
          "North Node. Vedic house = whole sign from the sidereal lagna.\n")
    print(f"| Point | Tropical | {hname} | Whole sign | Sidereal | Nakshatra (pada; lord; deity) "
          "| Vedic house | D9 | Draconic |")
    print("|---|---|---|---|---|---|---|---|---|")
    for name, lon in pts:
        ph = "" if name in ("Ascendant", "Midheaven") else E.placidus_house(lon, cusps)
        ws = (int(lon // 30) - asc_sign) % 12 + 1
        vh = (int(sid[name] // 30) - lagna) % 12 + 1
        print(f"| {name} | {fmt(lon)} | {ph} | {ws} | {fmt(sid[name])} | {nak_str(sid[name])} | {vh} | "
              f"{SIGNS[E.navamsa_sign(sid[name])]} | {fmt(lon - node)} |")

    print(f"\n## {hname} house cusps\n")
    print("Tropical. The 1st and 7th are the Ascendant axis, the 10th and 4th the Midheaven axis.\n")
    print("| House | Cusp | House | Cusp |")
    print("|---|---|---|---|")
    for i in range(6):
        print(f"| {i + 1} | {fmt(cusps[i])} | {i + 7} | {fmt(cusps[i + 6])} |")

    ranked = E.chara_karakas(sid)
    print("\n## Jaimini chara karakas\n")
    print("Ranked by degree within the sidereal sign, highest first; the birth time barely moves them.\n")
    for role, planet in zip(E.KARAKAS, ranked):
        print(f"- {role}: **{planet}** ({sid[planet] % 30:.2f}° into {SIGNS[int(sid[planet] // 30)]}, "
              f"D9 {SIGNS[E.navamsa_sign(sid[planet])]})")

    ak = ranked[0]
    kk = SIGNS[E.navamsa_sign(sid[ak])]
    there = E.karakamsa_cotenants(sid, ak)
    print("\n## Karakamsa\n")
    print(f"D9 sign of the Atmakaraka ({ak}): **{kk}**. Also in D9 {kk}: {', '.join(there) or 'nothing'}. "
          "The sign holds at either birth time; its D9 house depends on the D9 lagna.")

    print("\n## Rahu, Ketu and serpent nakshatras\n")
    print("Points in nakshatras ruled by Rahu or Ketu, or presided over by serpents (Ashlesha: the Nagas; "
          "U.Bhadrapada: Ahirbudhnya).\n")
    rows = [f"- {n}: {nak_str(s)}" + (" (birth-time dependent)" if n == "Ascendant" else "")
            for n, s in E.serpent_points(sid)]
    print("\n".join(rows) or "- none")

    print("\n## Gandanta\n")
    print("Broad band: the last 3°20' of a water sign or the first 3°20' of a fire sign (stricter definitions use "
          "about a degree).\n")
    rows = [f"- {n}: {fmt(s).strip()}" for n, s in E.gandanta_points(sid)]
    print("\n".join(rows) or "- none")

    print("\n## Vimshottari dasha\n")
    print("From the sidereal Moon only, so the birth time barely moves it; 365.25-day years, good to a few days.\n")
    now = E.now_jd()
    vt = E.vimshottari(sid["Moon"], chart.jd, now)
    print("| Mahadasha | From | To |")
    print("|---|---|---|")
    for m in vt.mahas:
        if m.end > chart.jd and m.start < now + 40 * 365.25:
            print(f"| {m.lord}{' (current)' if m.current else ''} | {E.date_of(m.start)} | {E.date_of(m.end)} |")
    if vt.antars:
        print(f"\nAntardashas of the current {vt.current_md} mahadasha:\n")
        print("| Antardasha | From | To |")
        print("|---|---|---|")
        for m in vt.antars:
            print(f"| {vt.current_md}–{m.lord}{' (current)' if m.current else ''} | {E.date_of(m.start)} | {E.date_of(m.end)} |")

    print("\n## At the nodal bendings\n")
    print("Points within 3° of a square to the mean nodal axis.\n")
    rows = [f"- {n}: {off:.2f}° from exact" for n, off in E.near_bendings(pts, node)]
    print("\n".join(rows) or "- none")

    d20_lagna = E.d20_of(sid["Ascendant"])[0]
    print("\n## Worship chart (D20)\n")
    print("The vimshamsha cuts each sign into twenty parts of 1°30', each under a goddess (BPHS 6.18-21), and is "
          f"read for devotion and practice. It rises in **{SIGNS[d20_lagna]}** at the chart's birth time; the D20 lagna changes about "
          "every six minutes of birth time, so the houses depend on an accurate birth time, but the goddesses on the "
          "planets do not. Edge = arcminutes to the nearer boundary; under about 5' another ayanamsa could "
          "change the goddess.\n")
    print("| Point | D20 sign | D20 house | Goddess | Edge |")
    print("|---|---|---|---|---|")
    for n, s in E.shown(sid):
        sign, goddess, e = E.d20_of(s)
        print(f"| {n} | {SIGNS[sign]} | {(sign - d20_lagna) % 12 + 1} | {goddess} | {e:.0f}' |")

    print("\n## Past-karma chart (D60)\n")
    print("The shashtiamsha cuts each sign into sixty parts of 30', each with a named deity (BPHS 6.33-41), "
          "in order for odd signs and reversed for even ones. Translations disagree on the names from the "
          "fifth onward and shift by a slot from about the 42nd, so both lists are given: A is Santhanam's, "
          "B the Wikipedia list with its natures. The rising sign changes every "
          "two minutes of birth time, so only the planets and points are listed.\n")
    print("| Point | D60 sign | List A | List B (nature) | Edge |")
    print("|---|---|---|---|---|")
    for n, s in E.shown(sid):
        if n in ("Ascendant", "Midheaven"):
            continue
        sign, a, (b, nature), e = E.d60_of(s)
        print(f"| {n} | {SIGNS[sign]} | {a} | {b} ({nature}) | {e:.1f}' |")

    lib = E.liberation_markers(sid, ak, kk, lagna)
    print("\n## Liberation markers\n")
    print("Jyotish looks for moksha in the 12th house, the 12th from the karakamsa and Ketu. Rows marked * "
          "depend on the exact birth time.\n")
    print("| Marker | In this chart |")
    print("|---|---|")
    print(f"| Atmakaraka in a moksha sign (Cancer, Scorpio, Pisces) | "
          f"{'Present' if lib.ak_sign in (3, 7, 11) else 'Absent'}: {ak} in {SIGNS[lib.ak_sign]} |")
    print(f"| Karakamsa | {kk} |")
    print(f"| 12th from the karakamsa | {SIGNS[lib.twelfth]}: {', '.join(lib.twelfth_occupants) or 'empty'}; "
          f"ruled by {lib.twelfth_lord} |")
    ishta = ", ".join(f"{n}: {v or 'not in the checked list'}" for n, v in lib.ishta_choices)
    print(f"| Ishta devata (Jaimini: the planet there, else its lord) | {ishta} (Mars variants: Hanuman, "
          f"Narasimha) |")
    print(f"| Ketu in the 12th from the karakamsa (Jaimini's classic marker) | "
          f"{'Present' if lib.ketu_in_twelfth else 'Absent'} |")
    print(f"| Rahu's nakshatra | {nak_str(sid['N.Node (mean)'])} |")
    print("| Moksha houses occupied in the D1 (4th, 8th, 12th) * | "
          + "; ".join(f"{h}th: {', '.join(v) or 'empty'}" for h, v in lib.moksha_houses.items()) + " |")
    print(f"| Vimala yoga (12th lord in the 6th, 8th or 12th) * | "
          f"{'Present' if lib.vimala_lord_house in (6, 8, 12) else 'Absent'}: "
          f"{lib.vimala_lord} in the {nth(lib.vimala_lord_house)} |")
    print(f"| Ketu in a moksha house of the D9 * | "
          f"{'Present' if lib.ketu_d9_house in (4, 8, 12) else 'Absent'}: Ketu in the {nth(lib.ketu_d9_house)} |")

    try:
        sd = E.sky_data(chart)
    except E.ChartError as e:
        sys.exit(str(e))
    print("\n## The sky at birth\n")
    weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    print(f"- **Algol** (Beta Persei, the demon's head) at {fmt(sd.algol_lon).strip()}, {sd.algol_alt:.0f}° above the "
          f"horizon; it culminates {abs(sd.algol_peak_h):.1f} hours {'after' if sd.algol_peak_h > 0 else 'before'} the birth. "
          f"Nearest planet: {sd.algol_nearest}, {sd.algol_nearest_sep:.1f}° away in longitude. "
          f"{sd.algol_phase_days:.2f} days after a primary minimum and {sd.algol_period_days - sd.algol_phase_days:.2f} before the next "
          f"(Jetsu's ephemeris, good to about ±0.2 days), so "
          f"{'at full brightness' if sd.algol_bright else 'in or near eclipse'}.")
    if sd.hora_note is not None:   # a blank note still means a failure, never a circumpolar Sun
        note = " ".join(sd.hora_note.split()) or "the calculation failed without giving a reason"
        if not note.endswith((".", "!", "?")):
            note += "."
        print(f"- **Day and hour:** the planetary day and hour have no answer here: "
              f"{note} The calendar says {weekdays[sd.civil_weekday]}.")
    elif sd.day_ruler is None:
        print(f"- **Day and hour:** the Sun neither rises nor sets around this birth "
              f"(circumpolar), so the planetary day and hour have no answer; the calendar "
              f"says {weekdays[sd.civil_weekday]}.")
    else:
        planetary = E.DAY_RULERS.index(sd.day_ruler)
        calendar = "" if planetary == sd.civil_weekday else f", though the calendar says {weekdays[sd.civil_weekday]}"
        print(f"- **Day and hour:** the planetary day runs from sunrise, so the birth falls on the day of the "
              f"**{sd.day_ruler}** ({weekdays[planetary]}{calendar}), in the planetary hour of "
              f"**{sd.hour_ruler}**.")
    print(f"- **Venus** {abs(sd.venus_elong):.1f}° {'east' if sd.venus_elong > 0 else 'west'} of the Sun, an "
          f"{'evening' if sd.venus_elong > 0 else 'morning'} star, {sd.venus_days_since_conj:.0f} days after her "
          f"{'superior (behind the Sun)' if sd.venus_superior else 'inferior (between Earth and Sun)'} conjunction "
          f"({E.date_of(sd.venus_conj_jd)}).")
    print("- **Above the horizon:** " + ", ".join(f"{n} {a:.0f}°" for n, a in sd.above_horizon) + ".")

    print("\n## What depends on the birth time\n")
    print("| Time (UT) | Tropical Asc | Sidereal lagna | D9 lagna | D20 lagna | Mahapurusha yogas "
          "| Planetary hour |")
    print("|---|---|---|---|---|---|---|")
    hm = lambda h: "%02d:%02d" % divmod(round(h * 60) % 1440, 60)

    def row(ut, label):
        try:
            b = E.birth_sensitivity(chart, ut)
        except E.ChartError as e:
            sys.exit(str(e))
        yogas = ", ".join(f"{yoga} ({planet} in {SIGNS[s]}, house {house})"
                          for yoga, planet, s, house in b.yogas) or "none"
        return (f"| {label} | {fmt(b.asc_tropical)} | {fmt(b.asc_sidereal)} {nak_str(b.asc_sidereal)} | "
                f"{SIGNS[b.d9_lagna]} | {SIGNS[b.d20_sign]} ({b.d20_goddess}) | {yogas} | "
                f"{'no hour (see note)' if b.hora_note is not None else b.hour_ruler or 'no hour (circumpolar)'} |")

    print(row(chart.birth_ut, f"{hm(chart.birth_ut[3])} (chart)"))
    earlier = (*chart.birth_ut[:3], chart.birth_ut[3] - args.shift_minutes / 60)
    print(row(earlier, f"{hm(earlier[3])} ({args.shift_minutes:g} min earlier)"))


if __name__ == "__main__":
    main()
