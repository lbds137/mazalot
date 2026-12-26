---
id: TASK-54
title: >-
  natal-orrery: in Synastry with sidereal display, the zodiac rings look offset
  by the ayanamsa
status: Done
assignee: []
created_date: '2026-12-26T05:28:15Z'
updated_date: '2026-12-26T20:30:24Z'
labels: []
dependencies: []
priority: medium
ordinal: 54000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found 2026-12-26 while fixing the same offset in Composite and Davison (PR #163). From code reading only, not yet reproduced: sidFrame (src/app/03-wheel-diamond-3d.js) returns sid + ayanamsa for every layer but sidereal and the joint ones, while Synastry with S.synSid draws its points at their sidereal longitude. Check Synastry, then any other layer that can show sidereal longitudes.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Also carries #163's last review lows (joint ring cards): decan cards in joint layers with sidereal on list by the tropical decan while the ring follows the signs drawn; sidereal mansions and the outer decan ring still use the natal ayanamsa (ringAy) there; frameAy reads the ayanamsa back from L.inner[0] (store it on the layer); star test parses posShort text (expose BEHEN_NOW/ALF_NOW on T); no test where a Davison planet's latitude decides the MUL.APIN path; 'Davison chart / composite' and 'Davison / midpoint' wording repeated (one helper).

Reproduced on made-up charts: in Synastry (and partnerless Composite/Davison) with sidereal display on, sidFrame added the ayanamsa (+23.636 deg) while the points were drawn at their sidereal longitude, shifting the serpent, nakshatra, karma knot, lunar mansion, star, galactic-plane and outer cultural rings. Fixed by storing L.sid and L.ay on layer(), unifying ringAy(L), passing L through mansion and outer decan helpers, clarifying Golden Dawn decan method text for joint sidereal layers, adding jointNoun/jointDateWord helpers, exposing BEHEN_NOW/ALF_NOW on T, and adding browser tests covering sidereal Synastry, partnerless joint fallbacks, sidereal mansions/outer decans at L.ay, and Davison MUL.APIN planetary latitude.
<!-- SECTION:NOTES:END -->
