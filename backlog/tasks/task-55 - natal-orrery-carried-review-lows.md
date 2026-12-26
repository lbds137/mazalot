---
id: TASK-55
title: 'natal-orrery: carried review lows'
status: To Do
assignee: []
created_date: '2026-12-26T21:04:45Z'
updated_date: '2026-12-26T21:07:27Z'
labels:
  - review-lows
  - natal-orrery
dependencies: []
priority: low
ordinal: 55000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Open review-lows card for natal-orrery. New review lows for this area land here and fold into the next PR touching their files.

Carried from TASK-19 (PR #45 round 1/2, scoped to natal-orrery after orrery/ was removed in TASK-25):
- Wheel tab-stop grouping: each planet/house glyph on the SVG wheel is its own Tab stop (pinned by behaviour.spec.mjs:176); consider roving tabindex for the wheel if design review wants it.
- kb-hint browse-mode stray text (natal-orrery/src/index.html:36): verify whether `<span id="kb-hint" hidden>` still resolves `aria-describedby` across target browsers/AT before replacing the clip-rect pattern (or add `margin:-1px` if kept).

Carried from docs/local/next-pr-lows.md:
- PR #148 round 1: share an `ishtaSeat()` helper returning `{ ak, kk, seat, occ }` across `your-layer.js`, `tally.js`, `release-markers.js`, and `whose-you-are.js`.
- PR #75 round 1(a): compute `galactic`, `planetNodes`, `interpPerigee`, and `deepSkyNatal` eclipse walks lazily when their switches are on (~0.2 s measured on reopening a saved chart).
- Eclipse hits: cache or defer `ecList` per span (~1 s for 50 years).
- PR #115 low 2: single-pass `headOf` in `natal-orrery/src/app/04-tabs-render-events.js` if pane sizes grow.
- PR #117: replace the fixed 1.5 s wait in the 3D speed test with polling if a slow runner ever flakes it.
- PR #119: guard a single 3D caption part wider than the 3D canvas.
- Cross-family review (91283f5..8c9c79b): inspect rendered `tree-of-life.js` text sizes (`.jysvg text{font-size:11px}` vs `13`/`9` attributes) and `--panel` vs `--panel2` halo; measure stacked star-name click targets in `03-wheel-diamond-3d.js` (vertical padding 2) in the browser before changing.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-26 EST — PR #170 review round 1 (PASS, natal-orrery/check/whose-you-are.js): (1) tighten Jaimini check from ±1.0 pp to Math.round(got) === exp (or comment why ±1.0 covers seed noise); (2) optionally comment that buildFastSky/fastShadbala mirror v5Chart()/shadbala(); (3) optionally comment that vm context stubs satisfy the ten loaded source files; (4) note ~10-22 s runtime in file header.

2026-12-26 EST — PR #171 review round 1 (PASS, natal-orrery TASK-47): (1) build.mjs KEEP_COMMENT: consider restoring /\(c\)\s*\d{4}/i so year-prefixed copyright lines survive without matching list items; (2) inside.spec.mjs:802: give L.ay === ay its own field (natalAy) and assertion message instead of reusing wholeSid/'cusps'; (3) check/cells.js: commit cutOneLine edge-case self-checks (CRLF, trailing comment, EOF, wrapped '}'); (4) check/cells.js: preserve SyntaxError ({ cause: e } or e.message) in cutOneLine catch; (5) check/cells.js: anchor cutOneLine search to start of line (/^function <name>\(/m).
<!-- SECTION:NOTES:END -->
