---
id: TASK-55
title: 'natal-orrery: carried review lows'
status: Done
assignee: []
created_date: '2026-12-26T21:04:45Z'
updated_date: '2026-12-31T02:16:55Z'
labels:
  - review-lows
  - natal-orrery
dependencies: []
priority: low
ordinal: 55000
field_updated_at:
  content: '2026-12-28T16:11:30.336Z'
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Open review-lows card for natal-orrery. New review lows for this area land here and fold into the next PR touching their files.

From PR #178, for the next PR that touches these files:
- `spreadLine` in `natal-orrery/src/jyotish/your-layer.js`: say in its comment that it assumes the names fit between `lo` and `hi` (true up to 22 names; the Gandanta lines have about 15 points at most).

The wheel tab stops and the star-name click targets are on TASK-107.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-26 EST (PR #172): consolidated open natal-orrery review lows from TASK-19, docs/local/next-pr-lows.md, PR #170 round 1 and PR #171 round 1 into Description.

2026-12-26 EST (PR #173): shipped the first code-only review-lows batch and removed them from Description — PR #148 `ishtaSeat()` shared helper in `src/jyotish/points-more.js` (used by `your-layer.js`, `tally.js`, `release-markers.js`, `whose-you-are.js`); TASK-19 keyboard-bridge runtime gap tests (`Enter` on focused `g.pt` and single-row table arrow no-op in `browser/behaviour.spec.mjs`); PR #170 lows in `check/whose-you-are.js` (`Math.round(got) === exp`, parity/stub/runtime comments); PR #171 lows (`\(c\)\s*\d{4}` in `build.mjs`, `natalAy` field in `browser/inside.spec.mjs`, `cutOneLine` line anchor, `{ cause: e }` and edge-case self-checks in `check/cells.js`). Also cleaned up PR #172 round-2 findings #1 (deduped these notes) and #5 (`docs/local/next-pr-lows.md` headings).

2026-12-26 EST (PR #174): shipped the second code-only review-lows batch and removed them from Description — PR #173 round-1 lows (two-row positive control in single-row arrow test, `wholeSid`/`natalAy` exclusive-mode guard in `inside.spec.mjs`, regex-escaped `name` + `$f` self-check in `check/cells.js`, seven-or-eight note restored in `tally.js`); PR #119 single-part word-wrap fallback in 3D canvas captions (`src/app/03-wheel-diamond-3d.js`) with narrow-canvas browser test; PR #117 polling + rate measurement replacing the fixed 1.5 s sleep in the 3D speed test (`browser/behaviour.spec.mjs`); PR #115 low 2 single-pass `underHead()` in `src/app/04-tabs-render-events.js`. Also closed the `ecList` caching item as already shipped (`EC_CACHE` 6-entry LRU in `src/panels/eclipses.js:2-11`).

2026-12-26 EST (PR #175): shipped the third code-only review-lows batch and closed PR #75 round 1(a) — PR #174 round-1 lows (3D speed test synced on `#dt` update edges before pausing with lower bound tightened to `> 0.3`, narrow-canvas `120px` caption test asserting a split-only date fragment and absence of the unsplit date in `browser/behaviour.spec.mjs`; single-word overflow comment on `wrap()` in `src/app/03-wheel-diamond-3d.js`; parenthesised `('wholeSid' in g) !== ('natalAy' in g)` in `browser/inside.spec.mjs`); PR #75 round 1(a) lazy cached `PRENATAL.ecl` getter in `deepSkyNatal()` (`src/app/deep-sky.js`) with Playwright coverage in `browser/inside.spec.mjs` plus `{ fast: true }` on the Timing "The sky" `E.chart()` call (`src/panels/inspector-positions-threads-timing.js`). Measured the other three `E.chart()` items on the Deck (`galactic` 0.009 ms warm / 1.4 ms cold and also used by `tally.js` with `S.galactic` off; `planetNodes` 0.013 ms warm / 0.5 ms cold; `interpPerigee` 0.174 ms warm / 2.5 ms cold, already skipped in `opts.fast` — vs `prenatalEclipses` 17.7 ms warm / 66.8 ms cold) and kept them eager.

2026-12-27 EST: measured the three design items in the browser and shipped what did not depend on the layout: `tree-of-life.js` halo now uses the box colour (`--panel2`), Hebrew names are 13px (the old `font-size` attributes were overridden by `.jysvg text`), `kb-hint` is `hidden` (Chromium still gives the rows its text as their description; Firefox and Safari not run), PR #175 round-1 lows (poll intervals, getter comment), and PR #177 lows (`make-card.mjs` prints the new address ending, README wording).

Low notes from the review of PR #184 (1.18.0): (1) check/dashas.js: work one Karaka sub-period sequence by hand for a karaka in the lagna, e.g. { asc: 5, saturn: 5, mars: 7 }. (2) Same file: say where the 40 in 'Karaka rows tried' comes from. (3) browser/inside.spec.mjs, the dasha label test: read the 'About the source' paragraph from the page instead of by a list of words. (4) Optional: a Kalachakra check for a Moon in Revati at the level of the first period.

2026-12-27 EST, low notes from the second review of PR #185. Still open: an optional `syncDateUi()` helper for the tick of the 3D view. Decided by the owner on 2026-12-27: the Date button stays visible on every layer and tab, and says "time slider" while the slider is inside (shipped); "Display: 0 on" became "Display: no extras" and "3 extras on" (shipped); the wheel of a chart without a birth time keeps its size, so the mansion rings keep their names and its last 34 px stay below the first screen at 1440x900 (ruled out). The notes on the contrast of the Date panel and on the wheel staying in view shipped as tests with TASK-66.

2026-12-27 EST, low notes from the second review of PR #186, still open, for TASK-67 (same files): (1) `libRow` in src/app/tools.js works out `findTurnsOn(e)` twice; (2) browser/library.spec.mjs pins the count of Alfonsine, Reading and Timing parts at 11, at least 11 would do; (3) a group name in the saved Library folds that no longer exists is never dropped (harmless).

2026-12-27 EST: the four low notes from the review of PR #190 shipped with TASK-74: a FAIL line for damaged tables and the table names read from the page in `check/static.js`, tests of the packing in `check/build.js`, and the tables put in before the includes in `build.mjs`.

2026-12-27 EST, low notes from the review of PR #192. Shipped with TASK-75: zone names in any case, copying and summer time of OldZone, the checksum of the tz download, the wider zone check and its README wording, the note on old-zones.json in docs/command-line.md. Still open: (1) a cache of Intl.DateTimeFormat per zone in `parts()` of src/app/time.js, for the next PR there (TASK-76); (2) a one-time note in the page when a saved chart reads differently because of the old zone history: a product decision, waiting for the owner.

2026-12-27 EST: both open notes from PR #192 shipped with TASK-76: the formatter cache in time.js, and the one-time note for a saved chart that the old clocks moved (the owner said yes on 2026-12-27; it also covers births before standard time). The four low notes from the review of PR #193 shipped there too.

2026-12-27 EST, low notes from the review of PR #194, all open: (1) clockNoteHTML works out the shift on every render for a saved chart that never moved: keep the result per chart; (2) planetaryHours in src/chart/chart.js makes a new Intl.DateTimeFormat per call, a cache per zone as in time.js would do; (3) comments that point meanOffset, the fallback in planetaryHours and wsLMT at each other; (4) README: old link names such as CET and EST also get the mean time of the birthplace before their end date; (5) Overview: show the zone name beside 'mean time of the birthplace'; (6) tests for the clock note on a chart of 1943 in Europe/Stockholm, for its threshold of one second, and for tzOf() at 'My location'; (7) the paran test names the same cells twice in its selector; (8) _weekday_at in engine.py: fold 'ahead' into 'gap'.

2026-12-27 EST: note (8) of PR #194 (_weekday_at in engine.py) shipped with TASK-77.

2026-12-27 EST: with TASK-67. From PR #186: (1) and (2) shipped; (3), a fold name in the saved Library folds that no longer exists, is ruled out: it does nothing, and the code to drop it would do more than the name does. From PR #205, all four shipped: settings.node of the MCP server is "mean" again, with its meaning in docs/mcp-server.md; the Vashya note says that Leo's 0 does not follow from the verse; check/western.js holds the depth of the Sun to a middle lean under 0.4 days (the old curve gave 0.8, and dates alone are too coarse to show it); the fit is in check/ (swe_star_depth.py, star-depth.js). The fit had 21 stars, not 22: one name was not found and had been passed over.

2026-12-27 EST, low notes from the review of PR #206, open, for TASK-68 (same files):
(1) `pinRow` in src/panels/plain-words.js saves the recent list from inside a render: say so where `render` calls it.
(2) `findIndex()` runs at every render now: measure it while the time slider is dragged, and keep the index if it shows.
(3) An error in `pinRow` takes every pane down: give the row its own try.
(4) The fallback for tabs in `findIndex` (src/app/find.js) adds entries with no id, so a new tab with no Library row would have a star whose pin never shows: pass the tab as the id.
(5) `chip()` joins two class names into "onoff": add a space.
(6) `timing:` ids are in the index twice, from `toolList()` and from `TIMING_GROUPS`: check whether the second is needed.
(7) check/western.js, the lean check: skip a star that never rises or sets, as check/star-depth.js does.
(8) check/star-depth.js takes the upper of two middle values, check/western.js their mean: use the mean in both.
(9) check/swe_star_depth.py: print how many cases it skipped.
(10) Tests that are missing: unpinning, the limit of four recent tools shown and twelve kept, a layer pin scrolling to the wheel on a phone.

2026-12-27 EST, the PR #206 lows, taken with TASK-68: 1, 3, 4, 5, 7, 8, 9, 10 done. 2: findIndex() 0.56 ms of a 7.8 ms render (220 entries, desktop, not measured during a slider drag), no kept index needed. 6: no duplicate ids in the index; the bare timing: entries are the only ones that open a whole group, so both sources stay.

2026-12-27, low notes from the second review of PR #208, open: (1) PLACE_LISTS (src/app/places.js) has no row for synastry#Soul, Karaka, synastry#Exact Cross-Aspects, positions#True or mean node, positions#Zodiac and houses, and no test compares the # part; (2) jyotish:sbc and jyotish:kota are listed in both Chart and Timing: a comment that this is on purpose; (3) keyOr uses Object.hasOwn, the rest of the page Object.prototype.hasOwnProperty.call.
In PR #211: (1) the two synastry rows are added (the two positions rows are still open), (2) and (3) done. From its review, open: the filter-and-Show-all code of the manazil tables, All dashas and the Alfonsine lists could be one helper, before a fourth long table gets it.

From PR #209's review, all in src/jyotish/jyotish-tab.js unless named:
- METHOD_OPEN is keyed by the source key, so a note shown twice (mans) opens in both places after a redraw.
- A redraw between beforeprint and afterprint leaves notes open: PRINT_OPENED holds elements, not keys.
- methodParas prints "undefined" on an odd number of the paragraph mark.
- The 450 limit is written twice: methodSources and BLOCK_LIMIT in browser/notes.spec.mjs.
- The document toggle listener has no environment guard; the two window listeners do.
- Many Method note headings repeat the paragraph's first words.
- Printing was checked in Chromium only; Firefox and Safari need a manual print check before release.

Walls of text left after TASK-93 (measured at 412 px over the 130 Library tools; 7 to 9 lines each; cut into two paragraphs or a short list, cut no content; no PR of their own): manazil (4 paragraphs), positions (2, the nodes), and one each in threads, jyotish:trident, jyotish:varsha (the Harsha points), dasha:moola, world:babylon, yours:chakras, yours:gates. The gates and chakra introductions are stories: leave them if they read well.

From TASK-69: positions#True or mean node and positions#Zodiac and houses are '#' ids with no row in the four places.

2026-12-27, low notes from the second review of PR #211, open: (1) world/sky-panels.js: the cut filter still reads HTML strings (&#xFE0E; not decoded, cutTools regex on tr() output); (2) jyotish/dashas.js: closed conditional rows bypass dxRow; (3) western/more-timing.js: E.progressed is not memoised; (4) styles/app.css: .vimall sits among list rules; (5) withPlainTab rebuilds toolList() each render; (6) the Kuja note lost 'under Jyotish' for the old tabs; (7) no test for a mansion jump into a hidden row or a query with ' or &.

From the #210 review, open: (a) almanac and Transit dates: with no birth time the Moon's noon place can still be marked 'on the birth Moon' to the arcminute; (b) the almanac's calendar file gives a tithi's beginning and not its end; (c) western/transit-dates.js: the group headings are plain cells, the almanac now uses th with scope=rowgroup. Ruled out: a month starting late where the clock skips midnight on the 1st (no event lost or doubled); moving the date keeps the almanac's offset, as the month of the Moon does.

From the review of PR #213, all low: an almOff saved in years under #210 is now read as months; a calendar UID can still differ between a month and a year for an event near 00:00 UT; two same-day events with the same text could share a UID; the 6.5-hour worst case in the note was measured with Swiss Ephemeris 2.10.03 over 2020 to 2029 by a comparison script that is not in the repo; missing spaces in v5Chips, put and the almanac's tr call.

PR #217 review lows (Tree of Life): treeShut's 'it' would name Malkuth if a layout had several unlit Malkuth paths (none does now); the noon-Moon sentence should name the neighbouring sign and not promise another path lights; the more/shut list comment no longer describes the Moon sentence; TREE_PATHS_OPEN is a third copy of the keep-details-open listener (app/footer.js, jyotish/jyotish-tab.js); missing space after 'mb < 3,' in check/static.js, and a soft note above 2 MB would keep the aim visible.

2026-12-27, low notes from the review of PR #218, open: (1) check/static.js: fail on any script tag with attributes, anywhere in the page, since build.mjs hashes bare tags only; (2) astLoadText (panels/asteroids.js): a failed localStorage save is silent and AST_SRC still says stored; report it (user-visible); AST_SRC could then go for !!AST_DATA; (3) behaviour.spec.mjs: say why the 300 ms wait before 'nothing was asked' is enough.

2026-12-28, low notes from the second review of PR #219, open: (1) ephOpen (panels/graphical-ephemeris.js) does the job of showOnWheel without opening the folded wheel: share it; (2) Transit dates and Choosing a moment: say the list keeps its start after a press on a row, as their lead lines still say it starts at the date in the controls; (3) comment that LIST_HOLD is not kept across a reload, on purpose; (4) no test for the Synastry, Returns, Eclipses and electional buttons, focus after a press, or no birth time.

PR #220 review lows (comment on the PR), added 2026-12-28, all in engine.py, mcp_server.py and their tests: (1) EPHE_PUBLIC also covers house, rise and altitude failures: make it neutral or let _swe callers pass their own; (2) the _matched_local docstring and the mcp_server.py local_view comment still say the local search raises past the files, but it falls back to Moshier silently; (3) say that the _NASA_SOLAR_TYPES keys are Swiss Ephemeris UT dates of maximum; (4) the NASA test should also fail on a catalogue eclipse Swiss misses; (5) assert_refused_without_path should check the message text, not the whole envelope; (6) say in eclipses() that the end checks assume no gap in the files. All six shipped 2026-12-28, (1) as a neutral text, with the setup.sh comment from PR #178.

From TASK-101: importText and chartIn still take asPartner, but nothing in the app passes it, so the partner branch is unreachable: remove it or wire it up. The partner list in the header shows names only, so two same-named partners read the same (the chart picker numbers them); leave it to TASK-70's partner picker.

2026-12-28, low notes from the review of PR #221, open (its note 1, the broken notes marker here, is fixed): (2) render: once the first form has had focus, S.form stays set, so clearing it and leaving still hides a chart another tab saves, until submit or reload; (3) savedMsg: a put-back of a chart other than the one being saved is written but never said; (4) a removal whose settings write is refused says a setting of 'this chart' was not saved, and a later put-back text is then untrue; (5) 'Try saving again' cannot write the refused value itself, yet says everything shown is kept: keep the value or say it is lost; (6) IMPORT_MAX comment: a control character takes 6 bytes in JSON, and pasted text is counted in characters, not MB; (7) saving.spec: use a retrying toHaveText for the put-back message and set the 20 MB paste without fill.

2026-12-28, the lows that needed no rebuild of the page, shipped in one PR: #184 (1)-(3); #218 (1) and (3); #221 (7), with a polled textContent because toHaveText would fold a doubled space; #194 (6) and (7); the direct test of spreadLine (check/spread.js). Still open: #184 (4); the other #194 and #218 notes; the spreadLine comment in your-layer.js, which waits for PR #216 (same file).

2026-12-28, a second batch with no page rebuild: #194 (4) README old link names; #217 static.js spacing and a note above 2 MB; the lows from PR #224 and PR #225 (their optional shared source-cutting helper in check/ is not done); PR #214's card lows ruled obsolete.

2026-12-28: the saving lows (2)-(6) from PR #221's review shipped in one PR. (2) an emptied first form gives way to another tab's chart; (3) every save says what it put back, by name for another chart; (4) refused settings removals are named for their chart, and a put-back no longer says settings were lost when they are still there; (5) a file's refused settings are kept and written by Try saving again, a change made by hand is said to be lost; (6) comment only, the limit unchanged.

Low notes from the review of PR #233, open: (1) a truncated flag line on a computer has no title with the full words; (2) .formcard .row{display:contents} is broad; (3) the newer phone rules could join the existing 640px block in app.css. The other two shipped with TASK-70.

From the #235 reviews (six Western panels), all low or nice to have. Portrait of a point without a birth time still gives aspects to the birth Moon to the minute. No test for the horizon wording, the missing wheel button on From the Sun, or the portrait's not-found message. reading.js RULER is not compared with the core tables. Local space: the quarter-degree sentence is loose near the equator, and '10° below it' can have nothing to refer to. After death: show 'None of this says when anyone dies' in the lead, not only in the fold. Without a birth time, show the caveats of Degree by degree and Portrait above the table. From the Sun: 'Angles within 3°' means aspects; rename heading and column. Degree by degree: say what 'on Mercury' means; a Sabian number is no use without the symbol. Portrait: the Sun-Moon conjunction row is true by construction. Lords of the light: say which houses are strong. Panel titles differ from the menu names (From the Sun, Lords of the light). Phone: shorten wrapping cells.

Done in #236: After death's line in the lead, the 'Aspects within 3°' heading, and the warnings without a birth time above Degree by degree and Portrait. From #236's review, both low: no test presses Show on wheel in Kalachakra, More dashas, Mudda, Sudarsana, Saturn, flags, progressed Moon, bounds or decennials; one shared predicate for 'picker over the wheel' between relWho() and synastryPane.

PR #238 (Lammy, six World panels) review leftovers, not fixed there: F11 (Zi Wei check has no Zi-hour births or four marks, and no script makes ziwei.json); Zi Wei with 'Nonbinary or other' and no direction offers only the two other answers (BaZi shares the setting); Wood, 3 is unexplained; Goetia and Solomon repeat rows for points in one ten degrees; three names for decan; Chinese names split on a phone and 'choose above' twelve times; the tr.cur tint is colour alone outside .palog; .subnav wraps unevenly on a phone; tools.js and places.js list the World six in different orders.

LEDGER 2026-12-29 (checked against 443859c). Every open line has one of these fates.

FIX NEXT (one page rebuild, user-visible first):
- #218 (2) astLoadText: a failed save is silent and reads as stored (panels/asteroids.js:40)
- #229 'The settings of N charts' counts waiting entries (05-chrome-form-boot.js)
- #236 'Days away' column can show 'N ago' (panels/time-lords.js:32)
- #240 saveFailHTML says '(name hidden)' where the rest say Chart n; no-sunrise sentences should keep 'at this latitude' outside public mode; nameAskHTML should find the twin by a.old; the clash test should pin 'Chart n already has this name'
- #241 comment at styles/app.css:419 still calls 620px the least width for ring names
- #209 (3) methodParas prints 'undefined' on an odd number of marks; (5) toggle listener has no environment guard
- #217 treeShut's 'it', and the noon-Moon and more/shut wording (panels/tree-of-life.js)
- #213 calendar UIDs can collide or differ (panels/almanac.js:56); missing space in v5Chips (jyotish/v5-common.js:12)
- #178 spreadLine comment (jyotish/your-layer.js:23)

MOVED to the new accessibility card: wheel tab stops, star-name targets, tr.cur tint, .jyh headings, #210 (c) group headings, #233 (1) flag line.

WAITS for the next PR that edits the file (trigger):
- #184 (4) Kalachakra Revati check; #238 F11 Zi Wei check; #236 untested Show on wheel buttons; #219 (4), #211 (7), #208 '#' part tests; #209 (4) limit written twice
- #194 (1) (2) caches, (3) cross-reference comments, (5) zone name on Overview
- #209 (1) (2) method notes on redraw and print; (7) Firefox and Safari print check: trigger is the next release
- #210 (b) tithi end in the calendar file; #213 a saved year value read as months
- #211 (1) (2) (3) (5); (4) .vimall placement; filter-and-Show-all helper: trigger is a fourth long table
- #217 third copy of the keep-open listener; #219 (1) (3); #225 shared check/ helper; #228 decimals comment and rewrap
- #236 REL_LAYERS, the shared picker predicate, the third set of time-lord rows
- TASK-93 walls of text (not re-measured); TASK-101 asPartner: no caller, remove it in the next import change
- positions#True or mean node and positions#Zodiac and houses have no row in PLACE_LISTS

NOT CHECKED against the code (verify when the file is next touched): the #235 panel wording list, the other #238 World items (Zi Wei direction, Wood 3, repeats, decan names, Chinese names on a phone, subnav wrap, list order), the #237 test and month-precision lines, the other #229 sub-items, #233 (3), #210 (a), #211 (6), #213 script note and spacing, #219 (2).

RULED OUT: #185 optional syncDateUi() helper (optional, no defect).

WAITS: #235 the RULER table in panels/reading.js is not compared with the core tables (next change to either); #233 (2) the .formcard .row rule is broad; TASK-101 same-named partners read the same in the header list.

SHIPPED after the ledger: #218 (2), the #240 latitude sentences, the #241 comment and the #178 comment. The rest of FIX NEXT is still open.

2026-12-29: PR #243 shipped the first FIX NEXT batch. Lows from its second review, open: a failed asteroid save with an older file stored leaves the older one to come back on reload, which the message does not say (panels/asteroids.js astLoadText); the JY_CACHE emptying line is written twice (node-choice.js, 05-chrome-form-boot.js): a jyForget() beside jyMemo.

2026-12-29: shipped with TASK-107 part 1: #209 (3) and (5).

2026-12-29, second FIX NEXT PR (worktree-lows55). The rest of FIX NEXT shipped: #229 (waiting settings counted by chart), #236 (the last column of Next changes), #240 (chart number in saveFailHTML, nameAskHTML twin, clash line pinned), #217 wording, the v5Chips space, both #243 lows, and TASK-101 asPartner (removed). #178 spreadLine comment had shipped before.
RULED OUT: #213 calendar UIDs (measured 2020 to 2029, 5,269 events: no UID repeated within a file, no month and year files disagreeing on a date, no unmatched event, largest time gap 7 ms); #209 (4) (the 450 in notes.spec is an independent pin: read from the page, the test could not fail when the limit moves); #217 third listener and #236 third set of time-lord rows (one-line listeners; the reuse was optional and would add a window branch).
#229, checked item by item. First review: 1 to 5 done; of 6 the clock-ok and unreadable-record tests are there, a refused settings removal during Replace has none. Second review: 1 done, 2 (comment), 5 (FORM_FIELDS) and 6 (assertion) done here; open, for the next saving change with a test each: 3 (say the put-back in save-again while something is still refused), 4 (the alert key leaves `then` out).
#213 spacing done (v5Chips, put, the almanac tr call); the script note stays NOT CHECKED, as do the #237 test and month-precision lines (the review text is not among the PR comments, which hold only the merge note), #233 (3), #210 (a), #211 (6), #219 (2), and the #235 and #238 lists.
Still waiting although this PR edits their files, because each needs its own design or measurement: #194 (1) cache (measure first), (3), (5); #209 (1) (2) (notes on redraw and print).

From the review of #246, all low, open: (1) saveFailHTML repeats chartNo (01-state-and-chart.js): reuse it with a fallback or say why not; (2) daysFrom (time-lords.js) and together.spec parse fdate text with Date.parse, which each browser may read its own way; (3) the 1.20.x changelog lines leave out the Malkuth wording fix; (4) no test for the public-mode refused removal ("The removal of a chart was").

From the reviews of #248 (What stands out), all low, open: (1) Mercury in Virgo is "own" in the box and "exalted" in dignity() (panels/reading.js), seen side by side with only Vedic on; (2) with Western and Vedic both off the box still reads signs as tropical (gathered line, footer); (3) the click handler runs all five rules, and outDay() and the orb list are rebuilt on each pass; (4) no test for the firdaria line and its link, a detriment line, the IC line, or which pair the slow case shows; (5) V5 twice in window.T (browser/helpers.mjs); (6) ci.yml: no comment on the 25-minute browser limit (the reason is in the commit message of ccfedd5).

From the review of #251, all low, open, to ride the TASK-109 PR: (1) narrow `.wheelwrap svg[role]` (hover-illuminate.js, rings.js); (2) wheel-keys RING_SEL updates with no wheel drawn; (3) several aria-current=time rows in the pro-math returns and life cycles tables; (4) Rounds of Venus (more-clocks.js) still `cur`; (5) no spec pins aria-current=time; (6) places.spec leftover block and `chips =()`; (7) the lone angle lock hint is untested; (8) TASK-110 ordinal, TASK-109/110 labels, the TASK-104 acceptance box. Shipped with TASK-109: (1) to (6) and (8); (7) is still open.

From the review of #252, low, open (the two that a reader can see are TASK-112): no test pins the tally note on an untimed chart, the Lilith cycle table without its Dasha column, or wheel-keys waiting while the wheel is put away; the 336-day loop in stands-out.spec is worth watching against the browser time limit.

2026-12-29 EST, PR #255 review lows, to ride the TASK-113 PR: (1) Davison spec: a pair shows no note, and the sidereal frame does; (2) move AGREE_LOW beside circleMean in src/app/02-layers.js; (3) a pair Davison with birthplaces near 180 degrees of longitude apart says nothing (noted on TASK-113; fix it there or give it its own task); (4) restore the space in noonNote('', in src/app/stands-out.js.

2026-12-29: the #255 lows shipped with the TASK-113 PR (1, 2, 3, 4).

2026-12-30, review of #260, all low: export-image.js reads LAYERS[S.layer].n unguarded and its saved-picture line does not name the left-off bodies (build it from layer().leftOff); a Positions row left off a divisional chart still opens its card, with no word on why the in-this-chart part is missing; missing spaces at inspector-positions-threads-timing.js mandoccaCard (,sharedV) and reading.js chartReading (?noteHTML); behaviour.spec.mjs Kota pala check depends on two spans joining, and the '0 of 22' count needs a comment saying why 22. From #259: moonHalf measures from the middle of the local day, not the noon chart (comment or change); dayvarga entries press on jyMemo's 60 keys, so daysky can be evicted.

2026-12-30, the 1.21.2 PR: the #251 lows (3) and (4) are partly met: the returns, life-cycle, Primary directions, Age point and Black Moon clock rows now say current or next in words.

2026-12-30, review of #261, all low: (1) more-clocks.js: The Moon meets herself table calls curRow with no condition (a stray edit; go back to tr); (2) stands-out.js: the 'same lord holds all day' sentence sits in the generic renderer, move it onto the period line; (3) and it repeats the box's own note, shorten it; (4) curRow lives in pro-math.js but more-clocks.js uses it: move it beside NOW_ROW, and the many other bare class=cur rows are not audited for a word; (5) no Ganda Mula assertion for one star all day with Jupiter's aspect for part of it; (6) the gold-rows test skips rows that carry aria-current, say why there if more panes gain it.

2026-12-30 (1.21.3): #261 lows 1 to 4 and 6 shipped. 5 ruled out: a day with the Moon in one of the six stars from midnight to midnight AND Jupiter changing sign so that the aspect differs was not found on any UTC day from 1930 to 2039 (script search).

2026-12-30: from the #235 line, the untimed portrait's aspects to the birth Moon (1.21.5) and the untimed caveats of Degree by degree and Portrait above their tables are done; the rest of that line stays open.

2026-12-30, review of #267, all low: (1) western/transit-dates.js wxNowOrb keeps an inline untimed filter with 'moon' in it: use moonOut; (2) app/stands-out.js starsNow's shift parameter is unused and its comment names the draconic Moon: remove both; (3) browser/behaviour.spec.mjs defines under() twice, once inside the year loop: define it once.

1.21.9: the three #267 lows are done (wxNowOrb and the Gandanta tally use moonOut; starsNow lost its shift; under() is defined once). From #259: moonHalf now has its comment; the dayvarga pressure on jyMemo is ruled out (a recompute of daysky costs 53 ms).

2026-12-30: the carried lows of #275 (a Node check of the ghati clamp, check/more.js) and #276 (public mode for a rising sign far from any knot, and the footnote text, browser/more.spec.mjs) shipped. Tests only, no rebuild.

2026-12-30, closed (1.23.0). Every open line was checked against the code, then shipped, found already fixed, or ruled out. The owner approved the reader-visible changes (wording, Mercury in Virgo says both, year-only slow dates, zone name, two Chart-list rows, split paragraphs). New natal-orrery review lows go to docs/local/next-pr-lows.md under Open.
SHIPPED: see the 1.23.0 changelog; also the missing checks and browser tests the notes named, the comment and spacing lines, a formatter cache in planetaryHours, a Zi Hour and four-marks Zi Wei check with its generator, and a Transit flags focus bug found on the way.
ALREADY FIXED: #235 untimed Portrait aspects, After death line, caveats above the tables, Aspects within 3°; #210 (a); #229 chart count, waiting-removal comment, refused removal during Replace; #252 tally note; #259 moonHalf comment; TASK-93 manazil (TASK-69).
NOT TRUE OR UNREACHABLE: #252 Lilith cycle table without a Dasha column (the pane returns early without a birth time); #270 the dangling 'and' (D32 is always 'own').
RULED OUT, with why: speed lines with no measured problem (#194 (1), #211 (3) (5), #248 (3)); cosmetic with no effect on reading (.vimall, the second 640px block, .formcard .row, .subnav wrap, unnamed wrapping cells, repeated heading words, shared cut helper, World list order); no defect (#209 (1) twin notes sharing open state, #209 (4), #211 (2), Goetia and Solomon one row per point, the Sabian number with its note, #248 (2) both systems off is labelled tropical, export-image LAYERS guard, Portrait not-found branch, #246 (2) Date.parse, #246 (3) changelog); third filter helper (no fourth long table); #213 saved year value (a 76-minute window, one press resets it) and script note (the spec pins the values); the 336-day test loop; #209 (7) and #219 (1) remainder (manual Firefox and Safari print check never set up, not reproducible here; a wheel scrolled off screen is not scrolled to from the ephemeris).
MERGED into TASK-94: #211 (6) the Kuja note's 'under Doshas' and the #236 shared picker predicate, both old-tabs only.
<!-- SECTION:NOTES:END -->
