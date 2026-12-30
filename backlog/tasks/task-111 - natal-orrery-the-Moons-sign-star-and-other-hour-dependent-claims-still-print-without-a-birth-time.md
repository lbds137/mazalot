---
id: TASK-111
title: >-
  natal-orrery: the Moon's sign, star and other hour-dependent claims still
  print without a birth time
status: Done
assignee: []
created_date: '2026-12-29T22:30:08Z'
updated_date: '2026-12-30T00:07:54Z'
labels:
  - natal-orrery
dependencies: []
priority: medium
ordinal: 111000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Left from TASK-109, which took the dasha dates, the Inspector houses, the Ascendant and MC on ring cards and the What stands out aspect. Unverified leads from a code-reading sweep (2026-12-29): check each before changing it.
Moon sign, star, pada, tithi or gana asserted as fact: Summary and Inspector overview, Positions, Aspects (aspects to the Moon), wheel tooltips, Sudarsana, Ashtakavarga, special nakshatras and Sarvatobhadra, Kota, Sade sati dates, Trident, Panchanga, Muhurta, Yogas and doshas, Gana, Knots, Ishta, flags, Chakras, mansion and decan tools, Tree of Life.
Houses counted from the guessed Ascendant may still print in Jyotish panels (yogas, doshas, Indu lagna) and in the dasha notes. The Reading tab is already blocked.
Other: the saved picture has no birth-time-unknown caption; lunar return times and Da Yun start age; synastry, davison and composite with an untimed partner when the active chart is timed; progressed Moon dates.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Checked at runtime 2026-12-29: 91 panels of an invented untimed date against its 00:01 and 23:59 twins. Lead by lead:
- Moon sign, star, pada, tithi, gana: confirmed asserted from noon. Lila chose one warning on every panel over hiding what varies. The warning names the day's signs, star and tithi; the Inspector, Positions and Kuta matching name both values; the Chakras syllable and Kota pala are not given, since both go by the pada.
- Houses: refused, or counted from the Moon where the panel says so (the Yogas lead sentence). One Neecha Bhanga sentence said lagna and now says Moon.
- Saved wheel picture: now captioned as drawn for noon.
- Partner without a time: warned on the synastry tab, the relationship layers and the Together quarter.
- Lunar return times, Da Yun start age, progressed Moon dates, davison and composite: left to TASK-113.
<!-- SECTION:NOTES:END -->
