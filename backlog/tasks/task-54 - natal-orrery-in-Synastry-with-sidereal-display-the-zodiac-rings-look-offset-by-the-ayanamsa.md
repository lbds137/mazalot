---
id: TASK-54
title: >-
  natal-orrery: in Synastry with sidereal display, the zodiac rings look offset
  by the ayanamsa
status: To Do
assignee: []
created_date: '2026-12-26T05:28:15Z'
updated_date: '2026-12-26T05:35:30Z'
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
<!-- SECTION:NOTES:END -->
