# Carried lows

Lows from PR review that didn't fit their PR are bundled in backlog TASK-18 (which holds
every open line); new lows land here as they arise and get bundled there. Fold each into
the next same-area PR and tick it in TASK-18 citing that PR. (This file's pre-TASK-18
history is in git.)

## Open

- PR #101 review (natal-orrery layout and browser tests), lows not folded: (a) `browser/behaviour.spec.mjs`, the
  decline-delete test throws inside a `dialog` listener, which may hang to the timeout; count dialogs, dismiss, assert 0;
  (b) nothing tests confirming a delete (picker count, "Chart removed.", focus on `#menubtn`); (c) nothing tests a stored
  `advanced: false` or the mode switch surviving a reload; (d) `astrocartography.js` `lab()` steps a colliding label with
  no limit, so labels near the bottom edge can leave the viewBox: clamp or flip direction; (e) spacing slips:
  `REFOCUS ='` in `04-tabs-render-events.js`, `min-width:0;background` in `app.css`; (f) the `natal-orrery-browser` CI job
  uses the runner's default Node: pin it; (g) two charts with the same first 17 characters and date look alike in the
  phone picker (rare).

- PR #96 review (natal-orrery/README.md, build-cities.py), three lows: (a) the Chart file format section says the
  export is named `<chart name>.orrery.json`; the code lowercases and slugifies the name (`my-chart.orrery.json`, `chart`
  if empty) and a public export is always `chart-public.orrery.json` (`01-state-and-chart.js:293`); (b) the same section
  omits the lat/lng ranges (±90, ±180), the `devmap` limits (50 keys, 40/60 characters), the `chakramap` limits (80 keys,
  values 0 to 6 or null) and that a `"redact": true` file drops both maps on import; (c) `build-cities.py` reads the
  target before the download and writes it after, so an edit to `cities.js` made meanwhile is overwritten: re-read it just
  before `pat.sub`. The public-export bug the review also found is TASK-29, and until it is fixed the README sentence
  "the birth moment converted to UTC" is true only when the time is known.

- PR #92 review low: `pages.yml`'s freshness step runs `git diff --exit-code` on the one dist file, while
  `natal-orrery-fresh` in `ci.yml` also checks `git status --porcelain -- natal-orrery/dist`. Harmless today (CI runs
  on the same commit); align them the next time `pages.yml` is touched.
- TASK-25 cutover (PR #92): `.github/workflows/claude-code-review.yml` (around line 148) still has a comment about
  `orrery/orrery.html`, which no longer exists. A PR that touches this file gets no review (the action skips itself, the
  verify job fails by design), so it needs Lila's manual merge: ride it on the next PR that has to touch this workflow,
  or ask her for a one-comment PR. Drop from "NOT left out" to the sentence ending "stays in." and keep the fail-closed line.

- PR #90 (natal-orrery browser pass), two lows: (a) `check/tz.js` pins only the first occurrence of the repeated hour
  through `localInput`; add `localInput(new Date('2024-10-27T01:30:00Z'), 'Europe/Berlin')` = `2024-10-27T02:30`
  (the second occurrence); (b) the Back guard is pinned by a source regex only, nothing runs the click path — TASK-22
  (natal DOM-less check tier) is where a behavioural pin belongs.

- PR #87 round 2 (natal-orrery/check harness), six lows not folded: (a) `cmp.js` and `true.js` hand the optional
  `ref.json` argument to `require`, so it resolves against `check/`, not the cwd (use `path.resolve`); (b) `cmp.js`
  throws a TypeError when a gated row has no stats (empty or renamed `ref.json`), guard with a clear FAIL;
  (c) `swe_ref.py` writes a partial set and exits 0 after a swallowed error, and `swe_moon_osc.py` never checks the
  Moshier-fallback flag; (d) `true.js` has no non-finite guard; (e) `cmp.js` hardcodes the first-row date label;
  (f) the gate's exit-1 on a null and a shifted value was checked by hand (12-21), no self-test in the repo.

- PR #75 round 4 (natal-orrery), two lows not folded: (l) the https check in `aiBase` (`ai-reading.js`) is
  `/^https:\/\/[^\s/]+/i` with no end anchor, so `https://host/v1 extra` or `https://host/v1?x=` passes and reaches the
  fetch URL — parse with `new URL()` and require protocol `https:`, no search or hash; (m) the Saros check comment in
  `saros.js` dates itself "12-21" — write 2026-12-21.
- PR #75 round 3 (natal-orrery), three lows not folded: (i) `parseChartFile` accepts any `chakramap` key up to 40
  characters (only `__proto__` skipped) and `tallyTechniques` reads `Object.keys(map)`, so unknown or inherited names
  reach the tally — check keys against the known point ids on import; (j) every graphical-ephemeris mark is its own Tab
  stop (`<g role="button" tabindex="0">`, a few hundred over 5 years) — group them or rove the tabindex; (k)
  `yoginiBox(now, yg)` never reads `now` — drop the parameter.
- PR #75 round 2 (natal-orrery), three lows not folded: (f) the Saros column still costs about 800 global eclipse
  searches on first paint with "List every eclipse" over 50 years (80 series × 7 bisection searches, plus one "next"
  search per row) — a per-series table of first-eclipse dates would make the member free, and "next" could wait until
  after the first paint; (g) `tallyTechniques` ignores `S.chLetters`/`S.chPlanets` and always counts `chakraLetterHits()`
  and `chakraMap()` (same class as (b)); (h) `ephPane` (1–6 years) and `eclipsePane` (10–50 years) share one-entry
  `EC_CACHE`, so moving between them rebuilds the list each time — key it like `AST_CACHE`.
- PR #75 round 1 (natal-orrery, review of Lammy's #70–#73), five lows not folded into #75:
  (a) `chart()` always runs `galactic`, `planetNodes` and `interpPerigee` (a second 53-sample GeoMoon sweep), and
  `deepSkyNatal` runs two eclipse walks per `buildChartStateFromDate`, even with the switches off — compute lazily or
  behind the switch; (b) `tallyTechniques` counts `galContactsAll()` with `S.galactic` off, against the CHANGELOG's
  "off by default" — gate it or say so in the tally's method note; (c) `convMerge`'s `<g class="convg" tabindex="0">`
  wraps an already focusable `pointDisc`, so one glyph has two Tab stops; (d) `STANDISH_NODES` is valid 1800–2050 but
  the page takes any date — flag dates outside it, as `astOut` does for the asteroid range; (e) no Node pins for the
  new math (`galactic` GC longitude ≈ 266.8° at J2000, a planet node against the Swiss Ephemeris mean node, Saros
  numbers of two known eclipses incl. the bisection's member numbers against a step-back walk, `findFigures`, yoni
  koota) and none that `chakramap` is written only under `!pub` and survives an import/export round trip.
- PR #42 round 1 (eclipses printer): `round(loc.alt_max)` is computed twice per branch and
  the result is formatted through `:.0f` — `round()` already returns an int, so binding
  `alt = round(loc.alt_max)` once per branch and printing `{alt}°` prints the same digits
  with one value to reason about (eclipses.py:69,71,91,93).
- PR #42 round 1 (eclipses tests): the differing boundary is [−0.5, 0), not the (−0.5, 0)
  the test comment (tests/test_eclipses_printer.py:105) and PR #42's premise P1 claim —
  probed: `round(-0.5)` is `0` while `f"{-0.5:.0f}"` is `"-0"`, so −0.5 itself also
  flipped wording (was "-0° below", now "0° up"). Correct the comment and pin −0.5
  exactly — the banker's-rounding sentinel a `floor(x+0.5)` rewrite would break.
- PR #42 round 1 (natal printer, pre-existing): a whitespace-only `hora_note` passes the
  truthy check but collapses to `""`, printing "…: . The calendar says…"; guard on the
  collapsed note (`if sd.hora_note and sd.hora_note.strip():`) (natal.py:203-206).
- PR #42 round 1 (eclipses tests): the empty-ltype fallback test pins only the both-spans
  branch (eclipses.py:47); the `from` and `until` sites (eclipses.py:49, eclipses.py:51)
  are unpinned — parametrize with `tot_end=0.0` / `tot_begin=0.0`.
- PR #43 round 1 (year): the --fast help's "(the Transits section only — the Moon stays out of
  Ingresses)" reads as excluding all four bodies from Ingresses, but Sun, Mercury and Venus do
  appear there; reword to "include Sun, Moon, Mercury, Venus (the Moon only in Transits, not
  Ingresses)" (year.py:85-89).
- PR #43 round 1 (engine tests): test_sky_data_raises_on_moshier_fallback reaches only the trop
  site (the comprehension raises first) — venus_sun and superior are covered by the class-level
  canary only; per-site pins: a counting fake keeps SWIEPH for the first 10 calls (trop) and
  strips it from call 11 (venus_sun's Venus) and 13 (superior) — deterministic with the flat
  fake, whose zero speed makes the while loop exit immediately (tests/test_engine_errors.py:292).
- PR #43 round 1 (engine tests): test_ingresses_ignores_speed_flips_of_node_and_mean_lilith's
  docstring says the mean node and mean Lilith "have speed-sign flips that are not stations" —
  their mean motions never flip sign (the node is always retrograde, mean Lilith always
  direct); the exclusion is defensive and the test's flip is manufactured. Say that, so it is
  not read as an astronomical claim (tests/test_transits_units.py:310).
- PR #43 round 1 (engine, optional): the station split's bisect locates the station on tropical
  speed while the boundary test runs sidereal — the ayanamsa rate (~1.4e-4 °/day) nudges the
  turnaround by an amount bisect's precision already swallows (the "known only to bisect's
  precision" limit, engine.py:735); naming it there is optional, no output change.
- PR #44 round 1 (mcp): the tool read hour is defined twice — `_validate`'s
  `12 if tool == "mazalot_transits" else 0` (mcp_server.py:283) and the `hour=12`/`hour=0`
  literals at the `_when`/year call sites (mcp_server.py:382, :399, :409) — a later change to
  one tool's hour that misses the validator silently re-opens the −32603 bug; put the hour in
  one table both read.
- PR #44 round 1 (mcp, pre-existing): scan windows that run past the calendar's end still fail
  as internal errors — the guard checks the start moment only; `start=9999-12-31 tz=UTC
  days=60` scans past 9999-12-31 and any event found there raises through `dt_of`/`_iso`
  (engine.py:363) as −32603 instead of a bad-argument refusal. (The reviewer asked for a
  backlog task; it rides here as a same-area low.)
- PR #44 round 1 (mcp, nit): the divergence comment at mcp_server.py:414 is 154 characters —
  the file's longest line by far; wrap it onto two lines above the "ingresses" entry.
- PR #44 round 1 (mcp tests, optional): no eclipses far-edge test (start=9999-12-31 at
  midnight in Etc/GMT+12 should be ACCEPTED) — a cheap pin that eclipses kept hour 0.
- PR #46 round 1 (conftest tests): test_conftest_gates.py pins three of the four gate states
  but not strict + missing (HAS_EPHE=False, MAZALOT_EPHE_REQUIRED=1 → pytest.fail) — the
  branch CI and the cloud suite depend on that one, and PR #46 rearranged it by adding the
  early return; add the fourth test asserting pytest.fail.Exception with the reason and the
  "forbids skipping" text.
- PR #46 round 1 (smoke tests): test_smoke_reason_composes_shared_gate_text_and_ast1_extra is
  circular — it compares EPHE_REASON with the same literal that builds SMOKE_EPHE_EXTRA — and
  sits under the module's pytestmark skip, so it cannot run on exactly the machines the skip
  reason matters for (no ephemeris files); assert EPHE_REASON.startswith(conftest.EPHE_REASON)
  and that it contains ast1/se01181s.se1, and move it to a gate-free module or drop it.
- PR #46 round 1 (ephe tests, optional nit): the curl stub depends on `base64 -d` (GNU
  coreutils; macOS 13+, older BSD userlands use -D); writing the payload to a fixture file
  the stub `cp`s to the -o target removes the dependency — matters only off Linux/distrobox.
- PR #59 round 2 (natal bridge): the refocus finds its target by `nth` among matches counted
  before the click, so a render that adds or removes an earlier table holding the same star
  (the `ringCard` star list, the point card's Alfonsine table) can land focus on an
  equivalent row in another table; scope the second lookup to the original row's table
  (natal-orrery/src/app/04-tabs-render-events.js:137).
- PR #59 round 3 (natal bridge): the gone-target fallback focuses the Inspect tab, so the
  inspector pane is still up to 10 Tab stops on; focusing the pane's first heading
  (`tabindex="-1"`) would put the details one Tab away (natal-orrery/src/app/04-tabs-render-events.js:142).
- PR #59 round 3 (natal bridge): Space activates on keydown, where a native button fires on
  keyup (letting the user cancel by moving focus first); the orrery/ bridge does the same
  (natal-orrery/src/app/04-tabs-render-events.js:129).
- PR #60 (natal astrocartography): at 65% black the warm planets' light-theme lines lose
  most of their hue (Sun dark olive, Mars maroon, Jupiter brown), so a busy map is read by
  tracing lines to their labels; a per-planet mix would keep more chroma at AA
  (natal-orrery/src/styles/app.css:7).
- PR #60 (natal astrocartography): label halos use `--panel`, but the sea is 10% blue over
  the panel, so a faint rim shows around labels over sea; halo in the sea colour instead
  (natal-orrery/src/styles/app.css:246).
- PR #60 (natal 3D view): `.c3dwrap` keeps the themed `--line` border around its fixed
  night-sky box, a light beige rim in the light theme; a fixed dark border (e.g. `#23263b`)
  would match the box.
- PR #63 escaping read (natal pro-math panel): `PRO.ptr` and `PRO.horb` come back from
  localStorage and reach innerHTML unescaped (the sinks: natal-orrery/src/panels/pro-math.js:122,154);
  coerce the numeric `PRO` fields with `Number()` at the restore, `Object.assign` at pro-math.js:2,
  which also covers the other numeric uses (:105, :110, :156-158). Only the page's own storage
  feeds them (PR #66 review corrected the site).
- PR #63 escaping read (natal state restore): the keys `S` restores are named one by one, but
  their values are not checked (a `layer` that is not in `LAYERS`, a `tab` that no longer
  exists, extra keys merged into `threads`), so a stale or hand-edited value can break a render
  (not an injection path); fall back to the default on an unknown value
  (natal-orrery/src/app/01-state-and-chart.js:4-11).
- PR #64 round 1 (natal licence): PR_NOTES' Licences section and the natal README name the
  AGPL only for the optional asteroid file (natal-orrery/PR_NOTES.md:53, natal-orrery/README.md:29),
  not for the page itself, which falls under the repo's root AGPL-3.0 LICENSE; one line in each
  saying so would close it (no separate LICENSE file needed in natal-orrery/).
- PR #67 round 1 (natal UI text): no static check pins the corrected export wording, so a later
  edit could bring back "sealed notes hidden" or "Overview note (public)" silently; a negative
  check for the old strings in check/static.js would pin it. Per PR #68's review, that check
  should also list "local-only" and "local sealed" among the old strings.
- PR #68 round 1 (natal UI text, taste): the "Sealed commentary" heading
  (natal-orrery/src/app/01-state-and-chart.js:78) could say what sets the section apart: it is
  left out of the AI reading (`.sealedbox` stripped at natal-orrery/src/panels/ai-reading.js:40).
  This is optional wording, and it's Lila's call.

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
shipped in the TASK-21 natal keyboard PR.)
- PR #99 round 1 low 7 (src/app/paran-animator.js paranOverlay): with Rotate sky playing, every frame runs querySelectorAll('tr') and toggles classes on every log row; cache the row list and index, or update only when the highlighted event changes. Grows with Stars too.
