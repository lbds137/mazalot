# Carried lows

Lows from PR review that didn't fit their PR land here as they arise. Fold each into the
next same-area PR, noting what shipped inline under its line until the whole line is done,
then move the line down to the folded list citing that PR. (The older eras bundled their
lines into backlog TASK-18 instead, now Done; PR #45's overflow lows ride TASK-19; this
file's pre-TASK-18 history is in git.)

## Open

- PR #148 review round 1: the seat arithmetic (soul planet → karakamsha → the 12th from it) is copied in four places (your-layer.js ishtaPane, tally.js tallyTechniques, release-markers.js, whose-you-are.js); a small shared `ishtaSeat()` returning `{ ak, kk, seat, occ }` would remove the copies — a follow-up refactor, not this PR's files to restructure.
- PR #75 round 1 (natal-orrery, review of Lammy's #70–#73), one low left ((e) and (f) shipped with 1.0.2 and 1.0.1):
  (a) `chart()` always runs `galactic`, `planetNodes` and `interpPerigee`, and `deepSkyNatal` runs two eclipse walks per
  `buildChartStateFromDate`, even with the switches off. Minor when measured: reopening a saved chart ran about 0.3 s of
  script on the Deck, of which `chart()` 0.12 s and `deepSkyNatal` 0.08 s.
- Eclipse hits (natal-orrery): finding the eclipses themselves (`ecList`) is now nearly all of the wait, about 1 s for 50
  years on the Deck. A list kept per span, or filled in after the first paint, would hide it.
- PR #115 review low 2 (natal-orrery): `headOf` in natal-orrery/src/app/04-tabs-render-events.js walks every heading for every
  match, fine at today's pane sizes. Do one pass over the pane instead if a key press ever feels slow.
- PR #117 review, one low left (the asteroid ring test shipped with 1.1.0): the 3D speed test waits a fixed 1.5 s, so a runner
  under about 10 frames a second could fail it (bounds are loose; loosen or poll if it ever flakes).
- PR #119 review, one low left: a single caption part wider than the 3D canvas would still run off the edge (none does at the
  four tested sizes).
- Cross-family review of 91283f5..8c9c79b (GLM 5.4, read-only): tree text sizes — `.jysvg text{font-size:11px}` (app.css:237)
  beats the `font-size="13"`/`"9"` attributes at tree-of-life.js:66-67, and the halo there uses `--panel` where the box
  behind it is `--panel2`; look at it rendered before changing. And star-name click targets get smaller where names stack
  (03-wheel-diamond-3d.js, vertical padding 2) — an estimate, not measured; measure in the browser first, drop it if
  they're big enough.
- PR #112 review low 7, ruled out: the years the node elements cover end at a moment, not at a local midnight, so
  `pnodeOut` reading the UTC year is right to within the elements' own error.
- PR #59 round 3, gone-target focus, obsolete: the fallback now focuses the opened card's Back or Close button before
  it tries the selected tab, so the details follow at once (`keyActivate` in natal-orrery/src/app/04-tabs-render-events.js).
- PR #44 round 1 (mcp), ruled out: a scan running past year 9999 was said to answer as an internal error. The pinned
  ephemeris files end near 2400, so the scan is refused with a ChartError long before (probed for transits,
  eclipses and year). It would need far-future files installed.
- PR #111 review low 2, ruled out: nothing calls `importText` with `asPartner`, so its partner branch cannot run and
  needs no import hint. If a partner import is ever wired up, add the hint there.

(Folded from this list: PR #15's scan_events dedupe key, docstring touch caveat and the
polar-houses value pin — shipped in the TASK-10 PR; PR #20 round 2's eclipses-CLI wraps —
shipped in PR #21, all four CLIs parse arguments before the ephemeris gate; PR #21 round
3's fmt aliases and the `_sid` 360.0 fix — shipped in PRs #25/#26 (TASK-14), the
natal.py:24 fmt dedupe declined there (roundings differ by design); PR #26 round 1's
norm360 consolidation (with the `% 12` note and fixture-comment reword) and PR #25
round 1's karakamsa explicit set — shipped in PR #27 (TASK-5); PR #27 round 1's seven
code findings (F1–F7) — shipped in PR #28 (TASK-5 follow-up), F4's allowlist decision
recorded in its PR body; the TASK-15 worker round 1 licence-label low and PR #29 round
1's noopener nit — shipped in the TASK-15 scrub PR; PR #35 review's three doc lows (the
ui.js `:804` ref in TASK-18 and here, the ragged wrap, the task-9:29 backlog voice) —
shipped in PR #36; the scrub PR's backlog-voice low — task-6/7 in PR #34, the
cloud-run-label class in task-5/9/10/14 in PR #35 — closed: the 2026-12-18 sweep across
backlog/tasks for the mechanics phrases (structured ask, owner picked, batched, green
stamp, worker dispatch, "the worker also") found no remaining instances; PR #33
round 1's five pages-workflow lows (the deployed-staleness freshness check — the
pages job's own check at base and ci.yml's rebuild-freshness step in the round-1
commit; the push paths scoping — shipped at base, widened to `orrery/**` in round
1; the permissions split; `persist-credentials: false`; the full v4 pin comments)
— shipped in PR #38; PR #38 round 2's five ephe lows (the pin-parity test, the setup.sh
fetch tests with the ast1 verify-before-move contract fix, the README reword, the
orrery-fresh job, the old-uv fall-through) — shipped in PR #39; PR #40 round 1's
findings (the report-wide transits wrap, natal's with_tz/sky_data/birth_sensitivity
wraps, the EPHE_REASON wording, the decorator-pair drops, the import-mode note, the
~-expansion docs, the shared chart fixture — plus two same-class natal sites the
driver's sweep added) — shipped in PR #40; its round-2 body-staleness low was fixed by
refreshing the merged body; PR #41 round 1's five lows (the `ltype or ev.type` fallback,
the rounded-altitude branch + all four degree formats, the note collapse + punctuation-aware
period, the lunar-ltype keep-decision docstring, the `\btotal \d{2}:\d{2}` asserts + the
self-sourced tolerance comment) — shipped in PR #42; PR #15's two natal-printer lows
(the hora_note day/hour test, the table-cell shape), PR #20 round 2's three eclipses
lows (the below-horizon reword, the local-type carry-through, the hybrid and
printer-case pins), PR #21 round 3's ChartError-path tests, PR #22 round 1's three
shipped engine/tests lows (the partial-file-set ephe_ready widening, the ~-expansion,
the _env helper) and PR #24's shared-conftest low — shipped in PRs #40/#41; PR #21
round 3's Lilith(true) yo-yo wording — not confirmed: Lilith(true) has been in
UNTRACKED since the first shared-engine commit (75b752c), so no surface ever printed
its ingresses (movers() filters it); PR #43's three carried lows (the ingresses
station split, the year --fast Moon flood, the sky_data Moshier routing) — shipped
in PR #43, whose round-1 review's four remaining lows are the new Open lines above,
and whose stale Open bullet for the PR #21 round-3 ChartError-path tests (already
cited above as shipped in PRs #40/#41) is dropped here; PR #39 round 1's five
ephe-test/setup lows and PR #40 round 2's five conftest/engine/tests lows (the
scryr-arm verify coverage, the git-fixture shielding, the URL parity, the uv-chain
comment, the stub args; requires_ephe deleted, require_ephe self-checking with bare
callers, the sefstars gate with the smoke-gate fold, the fakes' named-field
construction) — shipped in PR #46, whose round-1 review's three lows are the new
Open lines above, and whose process low (tick the shipped TASK-18 rows) is resolved
by the bookkeeping commit landing with this fold; TASK-15 worker round 1's non-row
keyboard-target low and PR #29 round 1's four orrery lows (the row semantics hint,
the ev.repeat guard with its sweep, the roving tabindex, the static check script)
— shipped in PR #45, whose round-2 review's four new lows (the SVG focus ring,
the hint's missing Space, the kb-hint browse-mode reading, Home/End) plus its two
re-raised round-1 items (runtime bridge test coverage, wheel tab-stop grouping)
ride backlog TASK-19, deferred there with its promotion trigger. PR #49 round 1's two
CI lows (the freshness jobs' `git status --porcelain` check, natal's static check) —
shipped in the TASK-21 natal keyboard PR; PR #144 review round 1's two reuse lows
(risingPoint hoisted out of houseCusps and exposed, the panel's hyAtOA scan now the
closed form; the true obliquity exposed as E.obliq, hyRA/hyDec off the mean) and its
round 4's three kinds (the wording now "not in one of his places" in the three rule
strings and the method-sources cell; the forced-walk test made ascS-relative with a
day/night pin, and a coverage test for the Dorothean lum2, Fortune and syzygy paths
and Ptolemy's night Fortune fallback; the prenatal-syzygy empty result guarded at
every use, with the TASK-43 persia guard (PR #151)) — shipped in PR #149; PR #146 round
1's three markdown lows (the AC session-voice wording, the header's TASK-18
sentence, the round-4 bullet's split) — fixed in PR #147.)
