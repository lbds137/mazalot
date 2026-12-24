---
id: TASK-42
title: >-
  natal-orrery: a composite with an untimed partner draws Aries as the lagna
  with houses 1 to 12
status: To Do
assignee: []
created_date: '2026-12-24T17:49:01Z'
labels: []
dependencies: []
priority: medium
ordinal: 42000
---

Found by the cross-family review of 91283f5..8c9c79b (GLM 5.4, read-only; full text
in ~/.local/state/deck-job/maz-review.log). Older than that range, still on main.

A composite (Diamond, South or East) with a partner whose birth time is unknown
draws Aries (LAGNA 00°00′) as the lagna and numbers houses 1 to 12.

- `src/app/02-layers.js:205` sets `out.asc = 0` as a placeholder; line 207 sets
  `out.compositeNoTime`, and `git grep compositeNoTime` finds no reader in src or
  check — the guard it was meant for is not wired anywhere.
- The chart styles guard only with `tu()`, which looks at the main chart alone:
  `chart-styles.js:40` (diamond), `03-wheel-diamond-3d.js:462` (3D), and the
  caption at `04-tabs-render-events.js:49`.
- The reviewer ran the draw functions at 8c9c79b and got `LAGNA 00°00′` with
  twelve house numbers (read + run probe, not a browser test).

Suggested shape: one "this layer has no lagna" check used by all three sites,
plus a test with a timed chart and an untimed partner in each style. Also check
whether line 216 (`out.asc = 0` again) can reach them.
