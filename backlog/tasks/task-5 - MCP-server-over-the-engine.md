---
id: TASK-5
title: MCP server over the engine
status: Done
assignee: []
created_date: '2026-12-17T17:03:00Z'
updated_date: '2026-12-28T15:06:54Z'
labels:
  - mcp
dependencies:
  - TASK-3
  - TASK-4
priority: medium
ordinal: 5000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Expose natal and transits to agent clients over stdio. Local only: the hosted variant (HTTP + container, Railway) is TASK-17, deferred until Tzurot's tool loop exists. Ordering: after the crash/correctness fixes (TASK-16, 8, 9, 10) and the reports (TASK-6, 7) — built then, it can offer the reports as tools from the start. Constraints: birth data arrives as tool arguments and is never stored or logged; error messages must not echo birth data; pyswisseph thread safety is unverified, so use a single worker or a lock; return structured facts, not interpretation.

Note (PR #20 round 2, engine._matched_local): each eclipse not observable from the place
costs one *_when_loc search that runs forward to the next observable one — possibly years —
and near the end of the se1 range it raises instead of returning None. Fine for the CLI;
bound it here (stop at jd_max plus a tolerance, or a cheap altitude pre-check) and keep the
loud raise honest.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
UNHELD: the shared Seyag `mcp-server` skill landed — seyag PR #783, `a7b05fcf` on seyag main. Build against `plugins/seyag/skills/mcp-server/SKILL.md` + `references/python.md` so nothing needs rework; cite the skill in the task's PR. Re-read the skill if a 6-nit follow-up PR lands there while this is open.

Grounding from the 12-17 spec pass, standard-independent parts preserved for whoever picks it up:
- **Eclipse local-view bound (the PR #20 note):** the years-long forward run happens INSIDE one `swe.*_when_loc` call, so a "stop at jd_max + tolerance" cap cannot work. Shape: engine gains a public `altitude(jd, body, geo)` (extracted from sky_data's azalt lambda at engine.py:1106, same `[1]` index) and a public `eclipse_local(ev, geo)` dispatching to the `_solar_local`/`_lunar_local` pair; the MCP layer pre-checks the eclipsed body's altitude at maximum and skips when_loc only below **-60°** (a body ≥60° under the horizon needs ≥4h at the maximal ~15.5°/h diurnal rate to reach it, past any eclipse phase's ≤3.5h half-span from maximum). A wrong-direction skip would decide visibility wrongly, so any doubt runs the full search; the loud range-end raise stays for the searches that do run.
- **Error sanitization (task constraint: errors must not echo birth data):** value-free rule — the server pre-validates datetime_utc/lat/lon/days/orb so engine's value-echoing ChartError paths (chart_from_args echoes `{datetime_utc!r}`, `{v}` for coordinates) can't fire; the chart name is never echoed. Documented exception: the polar-house rejection passes through (it echoes the caller's own in-range lat in an actionable message).
- **Seam already exists:** `chart_from_args` is documented as "the seam an MCP server will call"; `natal_points`/`movers`/`scan_events`/`ingresses`/`eclipses` cover the reports. Tools take birth data as arguments only (no file paths); a sequential stdio read loop satisfies the thread-safety constraint by construction (no threads, no asyncio). CLIs already guard with `ephe_ready()` except natal.py, which the MCP server must not copy.
- **PR #22 review caveat (12-17):** `sky_data` calls `swe.calc_ut` directly and bypasses position()'s Moshier-fallback check — the MCP natal tool must not present sky_data output as full-precision unless that hole is closed first (carried in TASK-18 / next-pr-lows.md, PR #22 round 1).

Done 12-17 as PR #27 (d409035): `mcp_server.py` + `./mcp-server`, four tools (natal, transits, eclipses, year) over spec rev 2026-07-28, built against the seyag mcp-server skill (cited in the PR body). Engine gained public `altitude()`/`eclipse_local()` and the −60° local-view pre-check; every tool argument is validated value-free before any engine call, so no ChartError path can echo birth data (the polar-house pass-through is documented). The wrappers share a new `wrapper-common.sh`; its first cut had a real bug — a distrobox setup session inheriting the caller's stdin pipe drains it — fixed with `</dev/null` on all three setup lines. Cloud suite green: 237 passed rc=0. Omitted from v1: dashas in the natal tool — follow-up when a client asks. TASK-18's norm360 and karakamsa lines shipped in this PR.

Later (PR #220, 2026-12-28): the local eclipse searches no longer raise past the ephemeris files; they fall back to Moshier without a word. The range-end raise described above is historical.
<!-- SECTION:NOTES:END -->
