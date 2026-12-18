# Carried lows

Lows from PR review that didn't fit their PR are bundled in backlog TASK-18 (which holds
every open line); new lows land here as they arise and get bundled there. Fold each into
the next same-area PR and tick it in TASK-18 citing that PR. (This file's pre-TASK-18
history is in git.)

## Open

- PR #15 (natal printer tests): nothing runs `natal.main()` through the `hora_note`
  day/hour line or the hour cell — only the circumpolar branch is smoked; add a unit test
  monkeypatching `hora` to raise a plain `ChartError` and checking the note in both spots.
- PR #15 (natal printer): the raw `ChartError` text sits in a Markdown table cell — a `|`
  or newline breaks the table, the note repeats in every shifted row, and the day/hour line
  assumes the note ends with a period; short cell ("no hour (see note)"), full reason once.
- PR #20 round 2 (eclipses printer): reword the local line when the max is below the
  horizon ("max below the horizon (−N°)"), not "visible here: max … −N° up at max".
- PR #20 round 2 (eclipses engine/printer): a hybrid's local central phase is labelled with
  the global type; carry sol_eclipse_when_loc's local-type flag through _matched_local.
- PR #20 round 2 (eclipses tests): pin a hybrid solar type (2031-11-14); add printer cases
  for lunar penumbral, partial-only lunar, moonrise/moonset, solar partial from/until +
  sunrise, negative alt_max, and the end-to-end moonset wording.
- PR #21 round 3 (engine): ingresses() doesn't split steps at stations the way scan_events
  does — a station within one step's motion of a boundary can cross and return unreported
  (documented); fix is ~one extra position() call per step.
- PR #21 round 3 (year): --fast floods the Ingresses section with ~160 Moon rows; leave the
  Moon out of ingresses or say in the help that the flag affects ingresses.
- PR #21 round 3 (year): Lilith(true)'s oscillations print noisy "retrogrades back into"
  lines; node-style wording or exclusion like scan_events' station exclusion.
- PR #21 round 3 (tests): no ChartError-path test for year.main()'s report wrap or
  eclipses.py's E.eclipses wrap; cheap monkeypatch tests, no ephemeris needed.
- PR #22 round 1 (engine): a partial file set (seas_18.se1 present, sepl/semo missing)
  passes ephe_ready() and still dies in a bare traceback at natal_chart (natal.py) or
  transits.py's Positions loop; wrap the calls like eclipses.py/year.py, or extend
  ephe_ready() to the planet/moon files.
- PR #22 round 1 (engine): sky_data calls swe.calc_ut directly and bypasses position()'s
  Moshier check — unreachable from the CLIs today (natal_chart raises first) but a hole
  for public-API callers like the planned MCP server; route through position() or a
  shared retflag check.
- PR #22 round 1 (engine): MAZALOT_EPHE_PATH is used literally; wrap the env read in
  os.path.expanduser so a quoted '~/eph' (or a .env/systemd-set value) works.
- PR #22 round 1 (tests): test_natal_exits_cleanly_without_ephe rebuilds the env dict
  run_py already builds; extract an _env(eph_path) helper.
- PR #24 round 1 (tests): the "skip unless strict, then fail in-body" pair
  (requires_ephe + the pytest.fail guard) repeats across test files; a shared
  conftest.py marker/helper would put it in one place.
- PR #28 round 1 (mcp server): the calendar-edge guard checks hour 0 only, so transits'
  noon escapes as −32603 at the far edge (start=9999-12-31 in Etc/GMT+12 is midnight next
  UT day; runtime-probed). Fix hour-aware `_need_ut_day` (hour=12 transits, hour=0
  eclipses/year), add the far-edge test row, and correct the falsified "the edge cannot
  reach it" comment (mcp_server.py:274-278).
- PR #28 round 1 (mcp server tests): the id-validity docstrings cite JSON-RPC 2.0 ("an id
  is a string or a number"), but the null refusal is MCP's rule ("the ID MUST NOT be
  null"); base JSON-RPC allows null. Name MCP in handle()'s docstring
  (mcp_server.py:504-508) and test_invalid_id_is_invalid_request's (:281) so a later
  reader doesn't "fix" the null case back in.
- TASK-15 worker round 1 (orrery): other click targets stay keyboard-unreachable because
  they are not rows — the Inspector element-card header `<div class="h click" data-key>`
  (orrery/build/src/ui.js:804) and the SVG wheel groups `g.pt[data-key]` (:297, :541),
  `g.hn[data-house]` (:479) and `polygon.hn[data-house]` (:524); the keydown bridge would
  serve the div once it has a tabindex; the SVG groups need their own pattern.
- TASK-15 worker round 1 (repo): licence label inconsistency — package.json says
  `AGPL-3.0-only`, the orrery page footer and orrery/README say `AGPL-3.0`; align the
  forms (SPDX expression vs bare name) before the repo goes public. PR #29 round 1
  seconded it: use the SPDX form `AGPL-3.0-only` in the footer. → SHIPPED in the
  TASK-15 scrub PR: footer, orrery/README and the built page all say `AGPL-3.0-only`.
- PR #29 round 1 (orrery a11y): focusable rows read as plain table rows to screen readers —
  no role or name says "activatable", and `role="button"` on a `tr` would break table
  semantics; options are a real `<button>` in the first cell or an `aria-describedby` hint
  ("Enter opens details") (orrery/build/src/ui.js:634,665,671,678,679).
- PR #29 round 1 (orrery): no `if (ev.repeat) return;` in the row keydown bridge
  (orrery/build/src/ui.js:990) — holding Enter activates the row, focus lands on the
  card's Back button, the next auto-repeat targets that button and fires it, bouncing back
  to the list. Sweep: `git grep -n "addEventListener('keydown'" orrery/build/src/ui.js` →
  3 sites, 1 defective (the Escape handler :1056 is idempotent under repeat; the search
  handler :1257 closes its list on first Enter and its arrow repeats are wanted).
- PR #29 round 1 (orrery a11y): ~30 Tab stops on the aspects tab; a roving tabindex with
  arrow-key navigation inside each row table would keep Tab moving between regions.
- PR #29 round 1 (orrery checks): the pre-public guarantees (no external `<link href>` /
  `<script src>` in the page, `tabindex` on every `class="click"` row, repo URL present)
  live only in scratch gates — extend `orrery/check/` (which already holds the
  ephemeris-comparison scripts) with a small static check script so a regression (font
  link returns, an untabbed row added) goes red.
- PR #29 round 1 (orrery nit): `rel="noopener"` without `target="_blank"` does nothing —
  on the Source link (orrery/build/src/ui.js:952) and both GeoNames links (:949, :1165);
  harmless, consistent with existing usage; drop it or add the target when touched.
  Sweep: `git grep -n 'rel="noopener"' orrery/build/src/ui.js` → 3 sites, 3 harmless.
  → SHIPPED in the TASK-15 scrub PR: the attribute is dropped at all three sites
  (zero behavior change; the Source label also moved to the SPDX `AGPL-3.0-only` form).
- Scrub PR round 1 review (backlog voice): backlog/tasks/task-6:28 and task-7:25 still
  narrate session mechanics ("batched worker dispatch", "the worker also caught a
  regression in my own round-1 spec", "one cloud green stamp on the exact tree") —
  reword to the facts when either file is next touched; the same class likely sits in
  other task files (doc-lint exempts task trackers, so gates do not catch it). Filed
  from the scrub unit's cross-family review round; task-5's instance shipped in the
  same PR. → task-6/7 shipped in PR #34; its "found no other instances" was wrong — the
  first sweep's search terms missed cloud run labels in task-5/9/10/14 (and task-6 lost
  its suite-green sentence in the reword), fixed in PR #35.
- PR #33 round 1 (pages workflow): the deployed page can go stale against its sources —
  `orrery/orrery.html` is a committed build output of `orrery/build/build.js`
  (`src/*`), and nothing checks a fresh `node build/build.js` reproduces the committed
  file; after this PR a forgotten rebuild would quietly serve the old page publicly.
  Add a freshness check (build + diff) in ci.yml or before the copy in the pages job.
- PR #33 round 1 (pages workflow): the deploy fires on every push to `main`, including
  Python/docs/backlog-only changes — harmless but noisy; scope the push trigger with
  `paths: [orrery/orrery.html, .github/workflows/pages.yml]`, keep workflow_dispatch
  for manual redeploys.
- PR #33 round 1 (pages workflow): write-scoped permissions (`pages: write`,
  `id-token: write`) sit at workflow level; move them under `jobs.deploy.permissions`
  and keep workflow level at `contents: read` (ci.yml's style), so a job added later
  cannot inherit OIDC and Pages write.
- PR #33 round 1 (pages workflow): `actions/checkout` keeps its token in `.git/config`;
  `persist-credentials: false` is cheap hardening (no later step needs git auth; the
  upload action only tars `_pages`, so the token is not exposed today).
- PR #33 round 1 (pages workflow): the pin comments say `# v4` where the SHAs are
  exactly `v4.0.0` (upload-pages-artifact) and `v4.0.5` (deploy-pages); write the full
  versions like ci.yml's `# v7.0.1` so the comments stay auditable and Dependabot's
  rewrites precise.
- PR #35 review (backlog/lows files): fold into the next backlog-area PR — the Inspector
  element-card header ref is still `~805` where the grep says `:804` (TASK-18:61 and
  next-pr-lows.md:59; the `~` is approximate, not wrong, but the neighbouring refs are
  now exact); a ragged wrap at next-pr-lows.md:61-62 ("serve the div once it has a"
  sits alone on a short line); task-9:29 still narrates "after the owner picked 'reason
  in the cell' in the structured ask" — the backlog-voice class beyond run labels.

(Folded from this list: PR #15's scan_events dedupe key, docstring touch caveat and the
polar-houses value pin — shipped in the TASK-10 PR; PR #20 round 2's eclipses-CLI wraps —
shipped in PR #21, all four CLIs parse arguments before the ephemeris gate; PR #21 round
3's fmt aliases and the `_sid` 360.0 fix — shipped in PRs #25/#26 (TASK-14), the
natal.py:24 fmt dedupe declined there (roundings differ by design); PR #26 round 1's
norm360 consolidation (with the `% 12` note and fixture-comment reword) and PR #25
round 1's karakamsa explicit set — shipped in PR #27 (TASK-5); PR #27 round 1's seven
code findings (F1–F7) — shipped in PR #28 (TASK-5 follow-up), F4's allowlist decision
recorded in its PR body; the TASK-15 worker round 1 licence-label low and PR #29 round
1's noopener nit — shipped in the TASK-15 scrub PR.)
