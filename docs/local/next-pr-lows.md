# Carried lows

Review lows for every area of this repo land under `## Open` below as they arise.
(Until 2026-12-30 the `natal-orrery` ones were kept on backlog TASK-55, now Done.) Fold each into the next same-area PR, noting what shipped
inline under its line until the whole line is done, then move the line down to the folded
list citing that PR. (The older eras bundled their lines into backlog TASK-18 instead,
now Done; PR #45's overflow lows rode TASK-19, now Done with its remaining items moved to
TASK-55; this file's pre-TASK-18 history is in git.)

## Open

- PR #282 (gana bar labels): the bar has no minimum-width floor for a very thin slice, unlike the lord bar, which hides
  its abbreviation entirely at ≤14px (app.css:81) — the gana count always shows. At current counts (~11) a one-point
  slice is ~25px on a 320px phone and "1" fits; it would clip if the counted set grows or a two-digit count lands in a
  thin slice. The spec's clip check catches it on the charts it tests.
- PR #282 (gana labels): the light-theme case in `gana-labels.spec.mjs` still sets no viewport, so the narrow path's light-theme
  contrast is checked only on the phone projects; give it the dark case's `page.setViewportSize({ width: 360, height: 800 })`
  in the next gana-area PR. (Related, outside this file: TASK-123's ticked AC #1/#2 still say "full name and count" where narrow
  slices ship the count alone — reworded to match what shipped in the TASK-127 PR, which touched the store.)
- PR #283 (asteroids Get-button): a stored copy of the asteroid file never updates — once fetched it stays in this
  browser with no comparison against the published file, so an earlier visitor keeps an older file until they press
  Forget. The disk loader behaves the same way, so this is not new; a later task could compare the file's `version` or
  `tEnd` and offer the fetch when the site's copy is newer.
  - _Partial (PR #293, TASK-131):_ when a stored file misses any body the page now expects (`astMissing()`), the Asteroids
    panel prompts to fetch the updated file; comparing `version` or `tEnd` for newer builds of the same body set remains open.
- PR #258 (cloud suite, check/all.sh): step0.md writes no suite-orrery.rc on setup failure; test_orrery_checks compares
  node commands only and slices ci.yml by job order; README row and CONTRIBUTING say every page check CI runs, but the
  asteroids job is outside all.sh.
- PR #284 (plain-reading): PW_IDS repeats OUT_TEN (stands-out.js:4) — reuse OUT_TEN.
- PR #284 (plain-reading): saved rsub: 'chart' overrides "opens first in Simple" (01-state-and-chart.js:28, reading.js:185) — decide whether to map or soften CHANGELOG wording.
- PR #284 (plain-reading): headings in plain-reading.js skip from <h3> straight to <h5> — consider styled <h4>.
- PR #284 (plain-reading): Simple now shows the "Every layer above has its own reading..." hint under "This chart" (reading.js:192) — check Simple's layer row or gate on S.advanced.
- PR #284 (plain-reading): three-way element tie joins with '; and ' everywhere (plain-reading.js:137) — join with '; ' and 'and' before the last clause.
- PR #284 (plain-reading): rename browser/plain-words.spec.mjs to plain-reading.spec.mjs to avoid confusion with src/panels/plain-words.js.
- PR #284 (plain-reading, Pixelbook note): some opposition link sentences repeat "they take turns winning".
- PR #285 (notime/edit wording): remaining "Press Edit" messages (04-tabs-render-events.js:110, plain-words.js:146, jyotish-tab.js:59, pro-math.js:59, reading.js:189, astrocartography.js:46, inspector-positions-threads-timing.js:272, more-points.js:37, more-world.js:40,58) still point phone and four-places users at a button that isn't there — consider a shared editHowText() helper.
- PR #285 (notime): Box 3 says "open the ⋯ menu at the top right", while the banner says "Open the ⋯ menu" — verify or drop "at the top right" so both match.
- PR #285 (notime): the 1.27.0 CHANGELOG entry did not mention the banner's new "Open the ⋯ menu and choose Edit birth data" wording.
- PR #285 (notime): GUESS_S('notime', …) and METHOD_SRC.notime say "25 evenly spaced hourly samples" on 23-/25-hour DST days — reword to "25 evenly spaced samples (about an hour apart)".
- PR #285 (notime): World, Vedic and Together area pills read "Mixed"/"Mixed"/"Partial" regardless of chart or off-system state — consider a neutral pill such as "Depends on tool".
- PR #287 (horary): `wxHorSw` key `(t, lat, lng, h0)` can persist across leaving Horary or loading another chart with the same moment/place — clear on leaving Horary or include chart id in key.
- PR #287 (horary): `<p role="status" aria-live="polite">` is inserted fresh on render; some screen readers only announce updates to an already-mounted live-region container.
- PR #287 (horary): `horary.spec.mjs` does not yet test Saturn `removes a caution` / `changes the Saturn caution`, `both systems fall back`, or `${toLabel} falls back`.
- PR #287 (horary): fallback nothing-changed text repeats the `v5Need` polar fallback note right below it — optional wording tidy.
- PR #287 (horary): add a short comment in `horary.spec.mjs` noting that pinned house outcomes come from ephemeris output for the made-up charts.

## Ruled out / obsolete

Historical ruled-out / obsolete records kept here for reference:
- PR #222 and PR #223 lows, shipped or closed in PR #222: the 2″ Sun,chitra limit, the card sentence, a missing space in `places.spec.mjs` and (in PR #223) the Firdaria test. Not doing: a BaryState cache, a CI check of the ayanamsa-only figure, and three cosmetic points of PR #223 that match neighbouring code.
- PR #214, backlog cards, obsolete: TASK-98 is done, and `browser/behaviour.spec.mjs` already opens the page from `file://`
  under the fixture that fails on a policy refusal. The terse TASK-55 notes name their symbols, which is enough.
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
rode backlog TASK-19 (now Done: 4 shipped in natal-orrery, remaining open items moved
to TASK-55). PR #49 round 1's two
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
sentence, the round-4 bullet's split) — fixed in PR #147; PR #168 round 2 (attribution
comment pin, `KEEP_COMMENT`) and PR #169 round 2 (timing-layer natal `ay` comment/pin,
`T.CHARTS.splice(1)` comment) — shipped in PR #171 (TASK-47); the seven remaining open
natal-orrery lines (PR #148 `ishtaSeat`, PR #75(a) lazy `galactic`/`planetNodes`/
`interpPerigee`/`deepSkyNatal`, eclipse `ecList`, PR #115 `headOf`, PR #117 3D speed wait,
PR #119 3D caption width, cross-family review `91283f5..8c9c79b`) — moved to backlog
TASK-55 so natal-orrery lows live in one place.)

- PR #283 (asteroids Get-button, first two lows): "Fetching…" button label with `role="status"` progress text during fetch,
  and in-memory parked flag (`AST_OFFER_OFF`) when storage refuses "Not now" — folded into PR #293 (TASK-131).
- PR #281 (smooth list fold): `groupPress` now checks `sc.closest('.qside')` instead of `!sc.classList.contains('card')`
  (places.js:148) — folded into PR #284 (1.26.0).
- PR #288 (What's new): all four review lows folded into the TASK-129 (1.30.0) PR — added the `1.13.0` (`2026-12-24`)
  entry, clarified in `README.md` that `date` is set to the day the release lands in US Eastern time, reused `ord(d)`
  in `wnDayLabel`, and added a `tests/test_orrery_checks.py` case for a malformed version in `quiet`.
- PR #278 (all five, with the Zi Wei prompt line): folded into 1.23.1 with the #279 fix.
- PR #280 (the other five): `jointNoun(L)`/`jointCap(L)` in the pairNote, the missing-table message in
  `check/western.js`, the `¶` split in every dasha description and the three specs (the Zi Wei "other" prompt, the
  "do not change with the layer" sentence, the Moola two-paragraph lead) — folded into 1.24.0 with the smooth fold.
- PR #280 (natal-orrery 1.23.1): the pairNote's "own angles" → "own aspects" — Lila picked it 2027-01-01, shipped in
  88850c0 with 1.24.0.

The review lows of PR #236, #237, #240 and #241 moved to the TASK-55 ledger of 2026-12-29, which gives every open line
there a fate.
From #259: the `mandoccaCard` `apo_sun` check shipped in #260; `moonHalf` and the `dayvarga` eviction moved to TASK-55.
From #268 and #269, folded into the TASK-110 PR: the `from()` helper in Ganda Mula, the part-day joiner in the untimed
Pitru line, the `jSun[0]` comment, the space before `+` in `panels/pro-math.js` and the Mars note in
`browser/more.spec.mjs`. Not doing #269's "about a week": "a few days" is Lila's ruled wording.
- #270 (natal-orrery): the `VARGA_FROM.later` space and the `andList` comment shipped in 1.23.0; the dangling " and …"
  is not reachable (D32 is always `own`).
- [PR #272] review lows: done in 1.22.2, except JY_GROUPS by index, ruled out (the list is one literal and more-jyotish.js uses the same idiom).
- [PR #275], [PR #276] review lows: folded into PR #277. The one leftover is ruled out: a new free name in states.js
  would abort check/more.js instead of printing FAIL, but CI still goes red, and check/cells.js does the same.
- #225, #228, #229 (the lines that were still under Open): closed with TASK-55 in 1.23.0, which records each.
