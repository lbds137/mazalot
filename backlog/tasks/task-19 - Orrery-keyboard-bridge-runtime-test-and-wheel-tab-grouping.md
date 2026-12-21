---
id: TASK-19
title: 'Orrery: keyboard-bridge runtime test and wheel tab-stop grouping'
status: Deferred
assignee: []
created_date: '2026-12-18T21:58:00Z'
updated_date: '2026-12-18T22:10:05Z'
labels:
  - review-lows
dependencies: []
priority: medium
ordinal: 19000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Two items filed from PR #45's round-1 review (both checked against the PR head tree), deferred 2026-12-18 after PR #45 merged (round 2 shipped the bridge fixes; its review PASSed with six lows — the two below carry over, four new ones join):

- [ ] Runtime coverage of the keyboard bridge: nothing tests Enter/Space, the arrow walk, the repeat guard or the SVG dispatch at runtime — the static checks cannot catch a `t.click()` TypeError on SVGElement, which is exactly the class of bug the round-1 review caught (finding 1: the bridge's `t.click()` at orrery/build/src/ui.js:999 throws on the new SVG `g.pt`/`g.hn`/`polygon.hn` targets). A small DOM-level test (happy-dom or jsdom) over the built page would pin: Enter on a focused `g.pt` dispatches the click without throwing, the arrow walk moves focus and flips tabindex, a single-row table no-ops, a held Enter does not re-fire. Filed rather than ridden along because it needs a devDependency decision (happy-dom vs jsdom) and a CI wiring choice (orrery-fresh or a node test step) — a spend/manifest call, not an engineering-only one. (PR #45 round 2 finding 5 re-raises it: static.js checks the built page's text only.)
- [ ] The wheel's tab stops: every planet and house on the SVG wheel is its own Tab stop (roughly 20-35) in SVG source order, not zodiac order; consider one roving group for the wheel like the row tables have (PR #45 round 1 review, finding 5's third bullet; round 2 finding 1 re-raises it — the tables got roving tabindex, the wheel did not).
- [ ] Focus ring on SVG targets: `.click:focus-visible { outline…; outline-offset:-2px }` applies to SVG `g`/`polygon` too, and browsers draw outline on SVG inconsistently (inset offset on a `g` especially) — the focused wheel point or house may show no visible indicator; a stroke-based rule (`.pt.click:focus-visible .hit { stroke: var(--gold); stroke-width:2.5 }`, one for `.hn` too) would be reliable (PR #45 round 2 finding 2).
- [ ] The kb-hint text omits Space: it says "Press Enter to open details" but the bridge also accepts Space (PR #45 round 2 finding 3).
- [ ] The kb-hint span reads as stray text in screen-reader browse mode (it sits visible to assistive tech at the end of `<body>`); the reviewer says `aria-describedby` still resolves when the target is `hidden`, so `<span id="kb-hint" hidden>` would keep the description and drop the stray text — verify that claim against current browser/spec behavior before adopting (it would replace the clip-rect pattern, whose reason was announcement) and optionally add `margin:-1px` if kept (PR #45 round 2 finding 4).
- [ ] No Home/End keys: the WAI-ARIA grid/listbox pattern expects Home/End to jump to first/last rows — optional (PR #45 round 2 finding 6).

The natal page has the same bridge, ported from PR #45 in PR #59 (`natal-orrery/src/app/04-tabs-render-events.js`). The runtime test's DOM-dependency call made here covers it too, and its wheel tab stops raise the same grouping question. TASK-22 covers natal's checks that need no DOM.

Deferred with trigger: the next PR that touches the orrery keyboard sites (`orrery/build/src/ui.js` keydown bridge or `orrery/check/static.js`) promotes this task — check `git log --oneline -- orrery/build/src/ui.js orrery/check/static.js`. Blocker: the runtime test's dependency choice and the wheel grouping are owner calls (spend/manifest, design); nothing here blocks any shipping surface — the shipped static checks pin the reachable static behavior.
<!-- SECTION:DESCRIPTION:END -->
