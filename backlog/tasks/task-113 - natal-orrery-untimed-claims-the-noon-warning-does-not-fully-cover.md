---
id: TASK-113
title: 'natal-orrery: untimed claims the noon warning does not fully cover'
status: Done
assignee: []
created_date: '2026-12-29T23:59:02Z'
updated_date: '2026-12-30T15:18:13Z'
labels:
  - natal-orrery
dependencies: []
priority: medium
ordinal: 113000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Left from TASK-111, which put a warning on every panel, named both values in the Inspector, Positions and Kuta, and dropped the Chakras syllable and Kota pala. Still printed from the guessed noon under that warning: lunar return times, the Da Yun start age and progressed Moon dates (exact dates from a guessed hour, the class TASK-109 refused); a pada for points other than the natal Moon star card (ayanamsa comparison, Panchanga, other wheel tooltips), not checked one by one; davison or composite with an untimed partner.
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Review lows of #254 (all from reading the diff): (1) user-visible: the Inspector's all-systems card still prints the untimed Moon's D9 and other vargas, and D9 is the pada the card calls unknown; (2) user-visible: ring cards say 'at noon' on a composite Moon even when the active chart is what is untimed only in part, and still give a pada when only the partner is untimed; (3) other natal layers (draconic, divisional) name one star in Positions; (4) saved pictures carry no noon caption for an untimed partner or group member; (5) 'the other one' reads wrongly on a three-value day; (6) Kuta samples noon +-12h, the warning samples the civil day, so they can disagree at midnight: share noonVals (also outSignSure); (7) noonNotes() sits inside the panel's main try and is recomputed every render: own try, cache by date, tz, ayanamsa; (8) no text assertion for Kuta, Chakras, Kota pala, Neecha Bhanga, Ganda Mula, ring label.

From TASK-114: a PAIR Davison with birthplaces near 180 degrees of longitude apart picks an arbitrary longitude for its houses and says nothing (the pair composite warns above 175 degrees; the pair Davison does not). Read from the code, not run.

2026-12-29: shipped from this card: Moon pada/vargas, lunar return table, untimed partner in composite/Davison, #254 lows 1 to 7, #255 lows. OPEN: progressed Moon dates and the Da Yun start age (up to about 6 and 2 months out; Lila's call); #254 low 8 covered only for the ring card (Kuta, Chakras, Kota pala, Neecha Bhanga, Ganda Mula still have no text assertion).

2026-12-29, second half, same PR: Lila chose 'about Mon YYYY' for untimed progressed and Da Yun dates (done: Progressed Moon box, Lunar arc, progressed rows of Transit dates, Timing summary, Da Yun); The Moon meets herself now asks for the birth time. STILL OPEN, ride the next change to the panel named: text assertions for Chakras, Kota pala, Neecha Bhanga and Ganda Mula (#254 low 8); Transit dates solar-arc rows and the Show on wheel button labels still give exact dates on an untimed chart.

2026-12-29, PR #256 review round 1: finding 1 dismissed (TU_OFF keeps both return layers shut on an untimed chart; now pinned in behaviour.spec). Lows left, ride the next change here: no test of the noonNotes fallback line (04-tabs-render-events.js), none of which stars the untimed draconic row names (starsNow shift).

2026-12-30, the 1.21.0 PR: now asserted: the Neecha-bhanga 'not determined' row and the Yogas lead. Still open: text assertions for Chakras, Kota pala and Ganda Mula; Transit dates solar-arc rows and the Show on wheel button labels (Transit dates was not touched); the noonNotes fallback test and the stars on the untimed draconic row name.

2026-12-30, the 1.21.1 PR: Chakras, Kota pala and Ganda Mula now have text assertions. Still open: Transit dates solar-arc rows and Show on wheel button labels (exact dates on an untimed chart); astOpen has no assertion (needs the asteroid file, natal-orrery/optional); the draconic Moon row's starsNow shift is dead code, since natalRing('drac') carries the natal sid, so remove the ternary; dashaLordCard's unknown branch is unreachable. Ganda Mula still gives its verdict from the noon Moon, as signs elsewhere do under the noon warning.

2026-12-30, OPEN DEFECT, correcting the note above that likened it to the noon-sign convention: Ganda Mula (doshaList in jyotish/yogas-more.js) says present or not present from the noon Moon on an untimed chart, even when the day's possible stars differ on it. Fix: a not-determined status when starsNow() disagrees on membership in stars 0, 8, 9, 17, 18, 26; doshaPane's W map needs the new key; check every doshaList consumer.

2026-12-30, the 1.21.2 PR: the Ganda Mula defect above is fixed.

2026-12-30, the 1.21.2 PR, open (not ruled out): Kuja from the Moon and the other doshas, like the D1 yogas, read signs from the noon Moon, while Ganda Mula now says not determined.

2026-12-30 (1.21.3): Kuja from the Moon, Kala Sarpa and the two-chart Kuja list ask every hour of the day; untimed solar arc rows and the buttons beside month-only dates are by month. STILL OPEN: every Transit dates contact with the natal Moon on an untimed chart (solar arc and progressed are years out, not months: the Moon is about 6 degrees either way and both move about a degree a year; transits to it print a time), waiting on Lila; text assertions for Chakras, Kota pala and Neecha Bhanga.

1.21.4: natal-Moon contacts and the arc Moon are left out of Transit dates on untimed charts (Lila's pick, 2026-12-30); Kuja exceptions ask every hour; heading space from #262 restored. Carried lows of #262: move KUJA_HOUSES/kujaHouses (and daySky/starsNow) to a shared Jyotish helper; the partner daySky in kujaLists adds to the jyMemo 60-key pressure noted from #259; fromCell carries only softDate to the button, the only coarser formatter today; no test for the Kala Sarpa 'At no hour' wording or the timed 'stands on the other side' line.

Review lows of #263: (1) more-timing.js filters the Moon inline; have it use wxdTargets (rename to a general name); (2) almanac almTouch and more-clocks mcPts (Lunar arc and the other clocks) still date or flag natal-Moon contacts on untimed charts - apply Lila's Transit dates rule there; (3) when a Kuja exception holds all day through different reasons at different hours, the listed reasons do not say so; (4) no test for the untimed all-day 'cancelled' row or the Moon missing from Within one degree; (5) name the per-hour Kuja exception helper beside kujaHouses.

1.21.5: #263 lows 1 to 5 done (natal Moon left out of the almanac, Lunar arc, converse, Black Moon clock, point portrait and eclipse table, with a note on each; wxContactIds is the shared helper; kujaExceptions sits beside kujaHouses). Lunar arc keeps the arc (progressed) Moon as the mover, by month. NOT covered by the 2026-12-30 ruling and still open: within-1° rows where an untimed Moon is the mover (the converse Moon, the sky Moon in the Black Moon return chart and the portrait chart, the progressed Moon in Transit dates Within one degree and in Lunar arc).

1.21.5 shipped (#264, tagged, live checked 2026-12-30). Carried lows: eclipses.js ecTargets and app/deep-sky.js:62 keep inline copies of the untimed Moon filter; the pane-by-pane natal-Moon browser test is heavy (split it if CI nears its limit). Lila ruled 12-30: within-1° cells where an untimed Moon is the mover are left out (1.21.6); dated progressed-Moon rows stay by month. To check, not examined: proPts (panels/pro-math.js) keeps the natal Moon in the midpoint, harmonic and dial tools, including any contact read against a date; Portrait of a point still offers the Moon and gives its day under an up-to-eight-days note. Older open items in these notes are unaffected by the question.

1.21.6 shipped (#265, tagged, live checked 2026-12-30). Carried lows from #265: the untimed notes of Tertiary & minor, the Black Moon clock and Portrait of a point do not mention the left-out moving-Moon cell; the new browser test finds its Black Moon table and Transit dates heading by position.

1.21.7: proPts leaves the untimed natal Moon out of Midpoints, the 90° dial and Harmonics, with a note on each. Lila ruled 12-30: the Moon portrait of an untimed chart asks for the birth time and the panel opens on Mercury (on a made-up date its date spanned two weeks across the birth day, and its Sun row is the noon natal Moon). The portrait part of the #265 low is done; the Tertiary & minor and Black Moon clock notes remain. Not examined: other portraits of an untimed chart still print the sky Moon place from a guessed day.

1.21.7 shipped (#266, tagged, live equals main 2026-12-30). Review lows of #266, ride the next change here: proPts has its own inline untimed filter (share it with wxContactIds, wxtTargets, eclipses.js, deep-sky.js); wxport runs mpSun before the untimed Moon early return; no test loads a stored wxPort of moon; the new portrait() step leaves V5.wxPort changed.

Measured 2026-12-30 on a made-up untimed date, birth hour 00:00 against 23:59: the Mercury portrait is dated Jul 4 to Jul 6; its sky Moon runs 13°59′ Aqu to 9°58′ Pis (about 26°, far past the 6° the 1.21.6 note assumes), its sky Mercury moves 2°39′ and its sky Venus changes sign. The Mars portrait sky Moon moves about 10°. An untimed chart now opens on the Mercury portrait. Remaining Pro subs not all rendered untimed (Chiron and asteroids, for one).

1.21.8: done: #266 lows (moonOut shared, wxport searches only when it casts, saved-moon-portrait test; its last step no longer matters to later asserts since the page reloads); #265 lows (Tertiary & minor and Black Moon clock notes name the moving Moon, tables found by heading, inline filters replaced); #265 heavy test split in two (it timed out at 60s on tablet); the dead draconic starsNow shift removed. Lila ruled 2026-12-30: Portrait of a point leaves out the sky Moon's place on an untimed chart; other derived charts (about 7 degrees either way) keep it. Obsolete: the pair-Davison far-longitude note (davisonNote already says it). Ruled out: a test of the noonNotes fallback line (would need a test-only seam); removing dashaLordCard's unreachable unknown branch (it shares the row code, harmless). STILL OPEN: astOpen assertion (needs the asteroid file); the carried lows of #262 (kujaHouses to a shared helper, jyMemo pressure, Kala Sarpa wording tests).

Correction to the 1.21.8 note: the noonNotes fallback test is NOT ruled out, it stays open. Also STILL OPEN: an untimed Mercury portrait's sky Mercury (2°39′ spread) and Venus (changed sign) still fill within-1° cells, user-visible; the other Pro subs not rendered untimed; the #262 fromCell low. Obsolete: the untimed draconic row star test (the dead shift is gone).

1.21.8 shipped (#267, tagged, live equals main 2026-12-30). Its review lows are on TASK-55.

Lila ruled 2026-12-30: the untimed portrait keeps its sky Mercury and Venus within-1° cells. No change.

1.21.9: astOpen and the noonNotes fallback are asserted (the fallback needs no src seam: the test hook reassigns noonNotes). Kala Sarpa wording is asserted both ways. Pitru and Shrapit now ask every hour, the same class as Ganda Mula. The asteroid card says pada unknown beside an unknown navamsha. The Pro subs were rendered for a made-up date at 00:00, 23:59 and untimed: the angle-built ones ask for the time, Midpoints, Dial and Harmonics leave the Moon out, planet places stand under the noon warning, return dates are within about a day. Ruled out: moving kujaHouses and daySky (one concatenated scope, each already sits with its callers); the jyMemo eviction of daysky (25 charts take 53 ms in the browser, and eviction only recomputes); fromCell passing only softDate (no defect). D1 yogas read noon signs under the noon warning and the Yogas lead, by design.

Correction to the 1.21.9 note above: 'return dates are within about a day' was not measured and is wrong. The split-off card on planetary return dates has the figures.
<!-- SECTION:NOTES:END -->
