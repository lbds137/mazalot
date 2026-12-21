---
id: TASK-21
title: 'natal-orrery: land contrib onto main'
status: Done
assignee: []
created_date: '2026-12-20T20:24:01Z'
labels:
  - natal-orrery
dependencies: []
priority: high
ordinal: 21000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
PR #48 (Nevae, Natal Orrery v4.43) is merged into contrib. Before contrib goes to main (comment on PR #48 lists file:line):
Needed: storage prefix natal-orrery. (incl. theme bootstrap); AI scrub misses the solar return date (02-layers.js:146) and synastry partner name (reading.js:95), and the AI note must say positions are sent; keyboard reach for wheel targets (port PR #45 bridge); AGPL source link.
Smaller (ours): alfonsine.js:55 pr.st vs pr.star; plaintext remembered-key warning; CI freshness job for natal-orrery/dist; drop the "keeps its own licence" sentence in optional/README.md; seyag:accessibility pass (light-theme contrast in 3D and astrocartography, colour-only signals).
Possible, unverified: unknown-time D2-D9 lagna from noon chart (02-layers.js:123); linear fixed-star precession (01-state-and-chart.js:112).
Open question to Nevae: provenance of the new prose tables.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Storage prefix changed
- [x] #2 AI scrub covers return date and partner name; note mentions positions
- [x] #3 Wheel targets keyboard-reachable
- [x] #4 AGPL source link present
- [x] #5 CI checks natal-orrery dist freshness
- [x] #6 alfonsine pr.st bug fixed
- [x] #7 Accessibility pass done
<!-- AC:END -->


## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Landed through PRs into contrib, then onto main as #64 (b9eef64, tree d61bb47). GitHub refused #63's rebase merge ("This branch can't be rebased"), so #64 carried contrib rebased onto main. Both reviews BLOCKed only on single-line blobs they could not read (fonts, vendored engine, data tables); the owner merged #64 by hand on a recorded hard-rule sweep and escaping read (#63 comment 7898234839). contrib was then reset to main.

- AC1 storage prefix and AC4 source link: Nevae's #51 (`natal-orrery.` prefix incl. the theme bootstrap; footer AGPL source link). Owner ruling: no copy of old `orrery.` charts.
- AC2 AI scrub: #53 (written-out dates withheld, partner record scrubbed, note says positions are sent, plaintext-key warning), follow-ups in #61 (read-only partner lookup, note names composite and withheld dates) and #62 (one partner pick shared by the relationship layers and the scrub).
- AC3 keyboard: #59 (PR #45's bridge ported; focus rings, roving restore, gone-target fallback to the Inspect tab; wheel aspect lines deliberately left to their table rows). Its runtime-test and wheel-grouping lows stay with TASK-19.
- AC5 CI freshness: #49 (natal-orrery-fresh job; the "keeps its own licence" sentence dropped), tightened in #59 (porcelain check, static check in CI).
- AC6 pr.st: #55, pinned by the static check in #59.
- AC7 accessibility: #60 (3D backdrop and astrocartography lines at 3:1+ drawn, labels 7:1+, WCAG relative luminance in both themes; Agrippa source note for the mansion card).
- Version tag `v4.43+mazalot.1` (owner ruling), in #53.
- Review workflow: #52/#54 leave the generated pages out of the review diff; #58 copies main's workflow onto contrib.

Dispositions of the "possible, unverified" items:
- Noon-chart lagna under unknown time (02-layers.js:123): real, in a narrower form than filed: `layer()` already blanked cusps, ascendant and `vlag` under `tu()` except for composite, but transit, progressed and solar-arc points kept noon-chart houses, the sidereal and divisional captions named the noon rising sign, the reading's "In this chart" card ignored `tu()`, and composite with no partner drew the noon cusps. Fixed in #56.
- Linear fixed-star precession (01-state-and-chart.js:112): ruled out. The code precesses at 50.29″/yr from J2000 (the star epoch); the IAU series 5028.796″T + 1.105″T² differs by at most ~5″ over the form's 1800–2100 range, against a 1.5° (5400″) orb.

Provenance of the new prose tables: answered by Nevae on #48; no licence issue.

#53 review low 4 (solar-arc value in the AI text): ruled out, since directed minus natal positions give the arc exactly and the note says positions are sent.

Also from the reviews: the public export now drops the name and notes (#65, owner ruling); #64's other lows went to TASK-22 and docs/local/next-pr-lows.md.

Filed from this task: TASK-22 (DOM-less check tier for the natal page), TASK-23 (automated contrast check).

Export ruling (Lila 12-21, relayed by Deck from her answer in session 8ef962ec, not typed to this session): "there should just be a variance ... a public export that does whatever the current one does, and a private export that doesn't redact." So the #65 owner ruling (public file carries no name or notes) stands, and a non-redacting private export is wanted. Checked on main: it already exists (Export with Public mode off, and "Export Full Backup JSON" in the Alfonsine panel; chartToFile, src/app/01-state-and-chart.js:258), so nothing new is built. The remaining gap, labels that say which file carries personal data, is TASK-31.
<!-- SECTION:NOTES:END -->
