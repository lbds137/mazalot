---
id: TASK-10
title: scan_events days cap
status: Done
assignee: []
created_date: '2026-12-17T17:03:00Z'
updated_date: '2026-12-17T21:08:00Z'
labels:
  - engine
dependencies: []
priority: medium
ordinal: 10000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
scan_events should reject non-positive day counts and cap the scan window so a bad argument cannot request an unbounded ephemeris sweep.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
DONE: shipped across four PRs, each merged by the automerge job on its review verdict (BLOCK on #19 round 1 was the one cycle that refused).

PR #16 (7f617d4): the core guard — `days <= 0` and `days > MAX_SCAN_DAYS` (3660, ten years) raise ChartError naming the value; `step <= 0` too; the CLI checks the same constant right after parsing, before any chart file or ephemeris access. Refuse-not-clamp: the caller asked for a window, a clamp would answer a different one. Also folded three of PR #15 round 2's lows (dedupe key on (natal, aspect, sign) instead of the shared target float, float-exact-touch docstring caveat, polar-houses value pin 66\.55\d).

PR #17 (cfa637e), PR #16's round-1 review: the days cap alone did NOT bound the work — days/step is the driver, so step=1e-9 walked a billion calls. MAX_SCAN_STEPS (14640 = the default resolution's count over the window cap) guards the ratio; NaN-proof positive-range guards (`not days > 0`); the bounds live once in E.check_scan_window, engine and CLI both call it; CLI --days exit unit-tested with no fixtures.

PR #18 (2b87455), #17's round-1 review: a step larger than the window (or inf) scanned nothing and returned [] silently — days/step < 1 raises. The truncation disposition (from #17's pre-existing low): documented, not changed — floor is the honest window contract; ceil would report events past the asked-for window.

PR #19 (88a34e0), #18's round-1 review, the bounded round that closed the thread: docstring FP precision (0.3/0.1 truncates to 2; the guards compare exactly, an ulp over days is refused; the CLI's integer days over 0.25-day steps always divide), and the truncation pin counting position calls (days=1 step=0.3 stops at 0.9). Its own round 1 was BLOCK for a good catch: the pin's pytest.approx at default rel=1e-6 tolerates ±2.46 days at jd 2.46e6 — it pinned the count but not the values, so the rescaled-step regression it existed to catch would have passed. Fixed with bit-exact equality (the walk computes the same jd0 + i*step expression) plus calls[-1] < jd0 + 1. Lesson now sitting in this thread: bare-rel approx is unsound for time POSITIONS at Julian-day magnitudes; every other pin in the suite carries abs= (sweep: 40 approx sites, 1 defective).

After each push: the cloud suite ran green on the exact tree before pushing; the ordering slip on #16 was the one exception, self-reported. Remaining cosmetics live in TASK-18: the docstring paragraph reflow, the redundant calls[-1] assert, plus the two PR #15 printer lows for the report PRs.
<!-- SECTION:NOTES:END -->
