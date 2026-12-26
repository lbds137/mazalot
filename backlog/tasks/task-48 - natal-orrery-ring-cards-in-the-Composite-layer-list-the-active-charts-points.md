---
id: TASK-48
title: 'natal-orrery: ring cards in the Composite layer list the active chart''s points'
status: Done
assignee: []
created_date: '2026-12-25T06:42:06Z'
updated_date: '2026-12-26T21:04:24Z'
labels: []
dependencies: []
priority: low
ordinal: 48000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found 2026-12-25 by the fresh-context review of PR #153 (nit, non-blocking, pre-existing): in the Composite layer, ring cards for nakshatra/mansion/star/constellation selections (ringCard, src/app/03-wheel-diamond-3d.js:246 area) still enumerate the ACTIVE chart's points, unlabelled, while the PR's composite cards now read only the layer's midpoints and its comment claims composite cards 'never read the active chart's birth data'. Ring cards were outside that PR's claims, so it was not widened. Fix: guard ringCard with isComposite(L) like inspectSel does for elementCard — either read the layer's own points or label the source chart. Check the same claim for the other ring-card kinds (decan, profection) while in there.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-25 EST: Guarded ringCard (nak, knot, mans, star, alf, const), decanCard, profCard, and cringCard with isComposite(L) so Composite and Davison ring cards read L.inner and label the joint chart instead of the active birth chart. Added red-before-fix browser test in inside.spec.mjs.

2026-12-26 EST: Cross-reference closed — the sidereal-ring follow-up noted in Final Summary shipped in PR #169 (f0ec922, TASK-54 Done).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Merged as ee229c7 (PR #163): ring cards in Composite and Davison layers read the joint chart; the outer ring is drawn for the joint date and the nakshatra and knot rings at the joint ayanamsa, in both zodiacs (sidereal-framed mansions still count from the birth ayanamsa, TASK-54).
<!-- SECTION:FINAL_SUMMARY:END -->
