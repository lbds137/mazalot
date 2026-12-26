---
id: TASK-51
title: >-
  natal-orrery: land lbds137/mazalot#165 (per-system Off/Simple/Advanced
  switches) after review fixes
status: Done
assignee: []
created_date: '2026-12-26T02:52:51Z'
updated_date: '2026-12-26T03:35:58Z'
labels: []
dependencies: []
priority: medium
ordinal: 51000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Follow up on Nevae's fork PR lbds137/mazalot#165 (each system Off, Simple or Advanced). Initial full review posted 2026-12-25 with 3 small must-fix items (duplicate sys-*-l DOM IDs when Start here + Showing panel are open; sysFollow() clearing CACHE for stale tlHalo wheel rings; gating yoniKootaBox in synastryPane + loading a partner chart in behaviour.spec.mjs). Lila confirmed keeping the 4-panel Jyotish tab in Simple mode and waiting for Nevae to push (or ask us to push). Remaining: re-verify fixes + fresh build + green CI, ask Lila by name for the fork-PR rebase merge yes, rebase-merge onto main, and close this card.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-25 22:35 EST: Re-reviewed 0615512 (all 3 must-fix + 3 optional items verified, dist byte-identical, CI 100% green after rerunning transient Swiss Ephemeris 503 flake), approved PR #165, and rebase-merged onto main as f30c921 and 255f37d with Lila's in-session merge yes. Author and commit messages intact; changelog lines under Unreleased; no version bump or release tonight.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Landed: lbds137/mazalot#165 -> main f30c921..255f37d, 2026-12-25.
<!-- SECTION:FINAL_SUMMARY:END -->
