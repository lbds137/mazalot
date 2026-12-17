---
id: TASK-1
title: Decide licence before the repo goes public
status: Done
assignee: []
created_date: '2026-12-17T17:02:00Z'
updated_date: '2026-12-17T17:19:00Z'
labels:
  - licensing
dependencies: []
priority: high
ordinal: 1000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Owner decision covering three linked questions: pyswisseph is AGPL-3.0 while the repo says MIT; redistribution terms for Swiss Ephemeris data files; and the vendored se01181s.se1 (asteroid 1181) riding branch ephe-ast1, which cloud and CI setups fetch from this repo. Blocks going public or hosting.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Data-file terms research (12-17): no separate stated terms for the .se1 files exist. Sources: aloistr/swisseph LICENSE (dual licence AGPL or professional; grants use, copy, modify, redistribute with notice preservation; no data-file carve-out; authors names only in the notice) https://raw.githubusercontent.com/aloistr/swisseph/master/LICENSE ; official readme download + legal sections (files incl. asteroid astN sets distributed via the official GitHub repo and the official public Dropbox area; Read LICENSE.TXT points at the same licence) https://github.com/aloistr/swisseph/blob/master/readme.md ; Astrodienst download page states the same two channels, no separate data-file terms https://www.astro.com/swisseph/swedownload_e.htm . Conclusion: redistribution of se01181s.se1 on branch ephe-ast1 is permitted under the AGPL option with the notice preserved; a copy of the notice rides beside the file on that branch. Licence decision: whole repo AGPL-3.0-only (Lila 12-17 via Deck: yes, Machlokets already are; orrery included, Nevae does not care).
<!-- SECTION:NOTES:END -->
