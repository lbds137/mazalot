---
id: TASK-55
title: 'natal-orrery: carried review lows'
status: To Do
assignee: []
created_date: '2026-12-26T21:04:45Z'
updated_date: '2026-12-26T21:35:00Z'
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
- Wheel tab-stop grouping: current per-glyph stops on the SVG wheel (behaviour.spec.mjs:176 pins merged clusters as one stop); consider roving tabindex for the wheel if design review wants it.
- kb-hint browse-mode stray text (`natal-orrery/src/index.html:36`): verify whether `<span id="kb-hint" hidden>` still resolves `aria-describedby` across target browsers/AT before replacing the clip-rect pattern (or add `margin:-1px` if kept).

Moved from docs/local/next-pr-lows.md:
- PR #75 round 1(a): compute `galactic`, `planetNodes`, `interpPerigee`, and `deepSkyNatal` eclipse walks lazily when their switches are on (~0.2 s measured on reopening a saved chart).
- Cross-family review (`91283f5..8c9c79b`): inspect rendered `tree-of-life.js` text sizes (`.jysvg text{font-size:11px}` vs `13`/`9` attributes) and `--panel` vs `--panel2` halo; measure stacked star-name click targets in `03-wheel-diamond-3d.js` (vertical padding 2) in the browser before changing.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-26 EST (PR #172): consolidated open natal-orrery review lows from TASK-19, docs/local/next-pr-lows.md, PR #170 round 1 and PR #171 round 1 into Description.

2026-12-26 EST (PR #173): shipped the first code-only review-lows batch and removed them from Description — PR #148 `ishtaSeat()` shared helper in `src/jyotish/points-more.js` (used by `your-layer.js`, `tally.js`, `release-markers.js`, `whose-you-are.js`); TASK-19 keyboard-bridge runtime gap tests (`Enter` on focused `g.pt` and single-row table arrow no-op in `browser/behaviour.spec.mjs`); PR #170 lows in `check/whose-you-are.js` (`Math.round(got) === exp`, parity/stub/runtime comments); PR #171 lows (`\(c\)\s*\d{4}` in `build.mjs`, `natalAy` field in `browser/inside.spec.mjs`, `cutOneLine` line anchor, `{ cause: e }` and edge-case self-checks in `check/cells.js`). Also cleaned up PR #172 round-2 findings #1 (deduped these notes) and #5 (`docs/local/next-pr-lows.md` headings).

2026-12-26 EST (fix/task-55-code-lows-2): shipped the second code-only review-lows batch and removed them from Description — PR #173 round-1 lows (two-row positive control in single-row arrow test, `wholeSid`/`natalAy` exclusive-mode guard in `inside.spec.mjs`, regex-escaped `name` + `$f` self-check in `check/cells.js`, seven-or-eight note restored in `tally.js`); PR #119 single-part word-wrap fallback in 3D canvas captions (`src/app/03-wheel-diamond-3d.js`) with narrow-canvas browser test; PR #117 polling + rate measurement replacing the fixed 1.5 s sleep in the 3D speed test (`browser/behaviour.spec.mjs`); PR #115 low 2 single-pass `underHead()` in `src/app/04-tabs-render-events.js`. Also closed the `ecList` caching item as already shipped (`EC_CACHE` 6-entry LRU in `src/panels/eclipses.js:2-11`).
<!-- SECTION:NOTES:END -->
