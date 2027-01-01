---
id: TASK-126
title: 'natal-orrery: a Get the asteroids button, one click, no file hunting'
status: In Progress
assignee:
  - mazalot
created_date: '2027-01-01T20:09:51Z'
updated_date: '2027-01-01T21:13:34Z'
labels:
  - natal-orrery
dependencies: []
priority: high
type: feature
ordinal: 126000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Lammy small fix, build order place 3: a Get the asteroids button, one click, no file hunting. Today the page loads asteroid positions from a file the user picks by hand: the flow lives in src/panels/asteroids.js and src/app/overlays.js (input[data-astfile]; the pane says No asteroid file is loaded until a file is chosen; once loaded it is kept for the next visit, pinned by browser/behaviour.spec.mjs:1251). The data file is optional/Natal_Orrery-asteroids.js, kept out of review diffs and rebuild-checked in CI (TASK-24) and built by .claude/cloud/setup.sh. The page already reaches out to the network only when asked (TASK-98 CSP posture), so click-to-fetch fits it. Open at design time: where the built file is served from (the Pages site is the natural host, not yet confirmed). Made-up charts only in any test or fixture.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 One click loads the asteroid data with no local file hunt
- [ ] #2 Made-up charts only in any test or fixture
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Source: Lammy small-fixes list item 1b, via Lila via Pixelbook 2027-01-01.

Lammy detail 2027-01-01 via Pixelbook: keep the data a separate file; offer the button on the first visit, part of the onboarding where someone makes their first natal chart; one click fetches the file and the browser keeps it from then on. Claims from Lammy's Claude to check against the code at design time (not yet verified here): the website serves the file itself (one line in the publish step); a downloaded copy of the page fetches it from the website; the existing Load asteroid file button stays for offline use; the page security settings already allow the download; the data is Swiss Ephemeris, AGPL, so keep its credit line. Nothing is fetched before the click; fully automatic fetching is not part of this and would be Lila's call.

Review low F2 (PR 281, 2027-01-01): these notes named src/app/overlays.js as the asteroid input; wrong — the file picker lives only in src/panels/asteroids.js (input[data-astfile] and its 'No asteroid file is loaded' message, pinned at browser/behaviour.spec.mjs:1251). overlays.js is not part of the flow.
<!-- SECTION:NOTES:END -->
