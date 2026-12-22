---
id: TASK-30
title: 'natal-orrery: land Lammy''s v5/v6 line (PR #74, v5.1 to v6.27) on main'
status: Done
assignee: []
created_date: '2026-12-21T23:02:41Z'
updated_date: '2026-12-22T01:33:55Z'
labels:
  - natal-orrery
dependencies: []
priority: high
ordinal: 30000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
PR #74 (Lambdadeltawitch, open, base contrib) carries the whole v5/v6 line of the Natal Orrery, 2 commits (cec59c8 v6.24 merge, bbfa713 v6.27) on top of the four commits that landed through #75. None of it is on main. Checked 12-21 with git grep on main against refs/pull/74/head: no panchanga, shadbala, varshaphal, tithi pravesha, Kalachakra, ayurdaya, East Indian chart, Nayin, Da Yun, Tzolk'in, manazil, Picatrix, Dendera, MUL.APIN, lensDeity; the TABS list on main (src/app/04-tabs-render-events.js:1) has no Summary or World tab, #74's has both; the panel finder is src/app/find.js, which exists only on #74; check/lens.mjs and src/world/ (7 files) likewise. The diff main to #74 is 65 files, 3597 insertions, 869 deletions (it includes the stack's pre-rebase copies of the work that landed); the feature list is in #74's natal-orrery/CHANGELOG.md. It is held, not rejected: the maintainer comment of 12-21 asks Lammy to rebase onto main (keep main's public-export tooltip wording #65-#68, keep the v6 version tag, rebuild dist). Found by the 12-21 audit of Lammy's suggestions (Lila's question): no task tracked this, so it read to her as dropped. Dry run of her two commits onto main (git merge-tree --name-only, base 36d76ea): 5 conflicting files, natal-orrery/README.md, dist/Natal_Orrery.html (rebuild), src/app/04-tabs-render-events.js, src/app/05-chrome-form-boot.js, src/index.html. The review bot BLOCKed #63 and #75 only because it cannot read single-line blobs (fonts, data); expect the same on a bundle that carries such lines, which would make it an owner merge on a recorded hard-rule sweep. Open for Lila: Lammy rebases (as asked), or Mazalot does the rebase on her branch and she reviews it (the code is a shared base, Lila 12-21).
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Landed 12-21 through PR #99 (merge 05e731b), live on Pages; her two commits kept their authorship (7c5ab05, 1b5d5a8). Mazalot did the rebase. #74 closed with a pointer. Round 3's three lows are fixed in the TASK-34 PR.
<!-- SECTION:NOTES:END -->
