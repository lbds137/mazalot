# Changelog

All versions are single offline HTML pages. Charts used in testing are made up.

## Unreleased

- Added an experimental **counting-direction option for D32** (available directly above the chart whenever the D32 layer is selected): **Standard** (default: fire and air count forward, earth and water backward), **Inverted** (fire and air backward, earth and water forward), **Full Widdershins** (all signs backward), and **Custom** (four per-element Forward/Backward switches for Fire, Earth, Air and Water). The order of the eight Matrikas always follows the counting direction, and degree positions inside backward-counted signs run smoothly across part boundaries. The choice is saved per chart (and kept on edit, Full/Public export and re-import when non-Standard), the active version is shown in the D32 bar, Layer button, wheel caption, caution notes, Inspector overview and SVG/PNG exports, and every setting except Standard is marked experimental.

## 1.34.0

- Added **Selena (White Moon)** and the **Waldemath Dark Moon** under Advanced → Display → Overlays (separate from Black Moon Lilith), computed from the Swiss Ephemeris `seorbel.txt` orbital elements (bodies 56 and 58) and pinned against Swiss Ephemeris for 1900, 2000 and 2050. Both draw on the wheel, appear in Positions with their own hypothetical-moons table, and open Inspector cards.
- Rebuilt `optional/Natal_Orrery-asteroids.js` to include **Ceres (1)**, **Pallas (2)**, **Juno (3)**, **Vesta (4)** and **Pholus (5145)** alongside Chiron, 1181 Lilith, 4227 Kaali, 100 Hekate and the six dwarf planets/TNOs (15 bodies total, all from `seas_18.se1` with no extra ephemeris downloads). Added individual toggle chips under Display → Overlays → Asteroids so any loaded asteroid or dwarf planet can be switched on or off on the wheel independently (persisted under `natal-orrery.astPick`, Orcus and Quaoar still starting off on the wheel; when the file is loaded, Orcus and Quaoar are now listed in the Asteroids table and available to Your layer's devata map and readings even while off on the wheel).
- Fixed Positions table house column for asteroids drawn on the wheel (previously blank), added houses to asteroid Inspector cards, and showed a "Fetching…" status and in-memory "Not now" fallback (PR #283 carried lows) plus an update offer when a stored asteroid file is missing newer bodies.

## 1.33.0

- Added **Pillars together** (`world:bazitogether`, World · Advanced, under Together → Chinese pillars): compares BaZi four pillars for two to eight charts beside the running BaZi solar year and solar month — sharing the page's partner/group picker, showing each person's Ten Gods, Tai Sui warnings and empty-branch contacts, Day Master mutual Ten Gods and stem/branch links between every pair, and joint three-branch alliances and three-punishments that form across the charts with `Show on wheel` buttons — plus a live Lichun vs lunar New Year callout.

## 1.32.0

- Added **The year and your pillars** (`world:baziyear`, World · Advanced, under Timing → Years and returns): compares the natal four pillars with the running BaZi solar year and solar month — showing Ten Gods, hidden stems, empty branches (Kong Wang / Xun Kong), Tai Sui warnings (Zhi, Chong, Xing, Hai, Po), stem combinations/clashes, branch harmonies/alliances/clashes/harms/punishments/destructions, and completion dates for three-branch alliances and three-branch punishments with `Show on wheel` buttons — plus a live note comparing Lichun (the BaZi year turn, e.g. 4 Feb 2027 Beijing time) with the lunar New Year festival (e.g. 6 Feb 2027).

## 1.31.0

- Added **Star stories**, a new Vedic panel (and closed disclosure inside each nakshatra card on the wheel) with one short story for each of the 27 stars (nakshatras) told through the Devi in our own words. Each card labels its provenance clearly with text and border style: **Traditional story** (11 stars, retelling a classical source cited on the card) or **Our own telling** (16 stars, original tellings grounded in the star's Vedic deity, symbol, and Devi name). Supports filtering (`In this chart`, `All 27 stars`, `Traditional`, `Our own telling`), works in both dark and light themes at phone and desktop widths, renders cleanly in Public mode and under the Classical Vedic lens, and samples the Moon across the birth day when the birth time is unknown.

## 1.30.0

- In Past-life chapter (Karma Vipaka), all 108 nakshatra-pada chapters (chapters 2 to 6 and 8 to 111, with Ashwini's first quarter combining its story in chapter 2 and atonement in chapter 3; chapter 7 is about women) are now retold in plain English directly from the Sanskrit text at `transliteral.org`, with nothing harsh cut. Each chapter covers who the book says they were, what they did, where they went, what follows here, and the price it names, always framed as what the book says, beneath a short warning and kept closed until opened.
- Folded small What's new follow-ups: added the 1.13.0 entry (first-screen intro and example-chart button), documented in `README.md` that release dates are set to the day a release lands (US Eastern time), reused `ord()` in `wnDayLabel`, and added a pytest case for a malformed version string in `quiet`.

## 1.29.0

- Added a curated "What's new" view for visitors: the version number in the header is now a keyboard-accessible button (and reachable on the start screen too), and a "What's new" button sits beside "About and credits" in the Library (and inside the Library under Old tabs). It lists only big visitor-visible additions in plain words as a timeline grouped by year, month and day (US Eastern time) newest first — layout adapted from `lbds137/blog` (MIT) using Mazalot's own fonts and theme variables — with `Advanced` tags where appropriate, leaving out small fixes and behind-the-scenes work.
- Curated entries live in `src/data/whats-new.js` (packed into the single offline file), while `CHANGELOG.md` remains the detailed developer record. `check/static.js` now requires the current release version to appear either in `WHATS_NEW.entries` or in `WHATS_NEW.quiet` (not both), and checks version format, calendar dates, newest-first order, and item shapes.

## 1.28.0

- In Horary, switching between Regiomontanus, Placidus and Whole sign now shows right beside the buttons what changed for the question — which planets moved house (and whether Saturn enters or leaves the 1st or 7th house cautions) and whether the house of the matter changed sign or ruler — or says plainly that nothing changed for this question. A short list right beneath the buttons explains what each house system does.

## 1.27.0

- "What holds without a birth time" is now its own Simple-first panel: it opens with three short plain-language boxes — what you can trust all day, what depends on the hour, and what needs a birth time — respecting which systems are switched on, with a collapsible Full list (closed in Simple, open in Advanced) covering all twelve bodies, specialist tools, and all ten areas of the page. It sits under Chart → Basics in the four-places layout, in the Library and Find, and is linked directly from the unknown-birth-time banner (which suppresses the duplicate birth-time note while this panel is open).
- The link preview description and card picture now say "astrology" and mention Chinese, Hebrew, Maya and other traditions alongside Western and Vedic.

## 1.26.0

- "Your chart, in plain words" is now its own panel under Reading: a whole-chart reading in plain language — a short summary of the whole person, the Sun, Moon and rising sign, the other planets, the strongest links between them, and what pulls against what (squares and oppositions not already named above) — each part with a "Why does it say this?" note naming the method and the texts behind it. It leads Chart → Basics in the four-places layout, leads the Library's Basics list, and leads the Reading picker beside "This chart" (and, in Advanced, "Across all charts"); in Simple mode it opens first.

## 1.25.0

- A "Get the asteroids" button brings Chiron, the named asteroids and the dwarf planets onto the wheel and into the panels without a manual download: pressing it fetches the asteroid file from the project site once and keeps it in this browser. Nothing is fetched until it is pressed, and the Load-from-disk button still reads the same file offline. The button is offered in the asteroids panel, in the Start here guide, and on the Overview of the four-places layout; there a "Not now" button parks the offer for good (the file can still be loaded later from the asteroids panel).

## 1.24.1

- In Gana counts, a bar slice that holds only one or two of the counted points keeps its label readable: where the slice is too narrow for the host’s name it shows the count alone, the name and count stay on the slice’s own label, and the text keeps its contrast in both colour themes.

## 1.24.0

- On a wide screen, folding and unfolding the Tools in Chart list now slides instead of snapping: the column moves, the list fades out of the way, and what you are looking at stays where it is. With reduced motion set, it changes at once, as before.
- The folded list leaves a narrow strip whose button is just its arrow; its name is still read out to screen readers. On a wide screen the two toolbars above the wheel keep, while the list folds, the row layout they have with the list open, so nothing below them — wheel included — hops a row part way through the slide.
- The descriptions of Moola and of the other kinds of dasha that make two points now read as two paragraphs.

## 1.23.1

- On Composite and Davison, the Synastry panel now says that its tables compare two birth charts, and leads to the joint chart’s own aspects. The Aspects heading names the joint chart.
- Zi Wei: with no choice of woman or man, one line says how to get the ten-year periods.

## 1.23.0

- The calendar file now says when a tithi ends. The Overview names the zone beside “mean time of the birthplace”. “True or mean node” and “Zodiac and houses” are in the Chart list.
- Mercury in Virgo is called both exalted and in its own sign, everywhere.
- Without a birth time, Bhrigu Bindu dates for Uranus, Neptune and Pluto give the year only.
- Two charts with the same name and date are numbered in the partner lists. A saved picture names the bodies it leaves off, and a left-off body’s card says why.
- Fixes: “Show on wheel” in Transit flags keeps its place; printing leaves no Method note open; “Try saving again” still says which chart was put back; a portrait no longer lists a point against itself.
- Clearer wording in Local space, Degree by degree, Zi Wei, the decan panels, Transit dates and Choosing a moment, and several long notes split into shorter paragraphs.

## 1.22.4

- Public mode now hides the whole rising-sign row of Born on a junction, including which sign change it is near.

## 1.22.3

- The ghati count in States of the planets no longer passes 60, and past a full day since sunrise it names no minutes left.

## 1.22.2

- A chart file whose time zone is another place’s, as a public file’s UTC is, now takes the calendar day and hour from the birthplace in the Hebrew, Persian, Maya, Mandaean, BaZi and Zi Wei panels, as Mahabote already did.
- Born on a junction picks the knot nearest in time. Near the poles it could say “far from any” for a birth a few minutes from one.
- Near the poles, States of the planets no longer counts from a sunrise that is days old.

## 1.22.1

- In public mode, Born on a junction no longer says whether the rising sign is on its knot, or gives the rite that follows from it: both hinted at the birthplace.

## 1.22.0

- New in Chart, under Vedic: States of the planets (their ages, waking, moods and doings), Curses of a past birth, Born on a junction, and Past-life chapter, which finds the chapter of the Karma Vipaka Samhita for the Moon's quarter and does not retell it.
- New in Chart, under World: Mahabote, the Burmese weekday chart, and Nine Star Ki.
- New in Timing, under Moon and hours: The five birds (Pancha Pakshi), with the hours in which the birth bird rules, eats, walks, sleeps and dies.
- Each of them starts in Advanced, and says at its foot what its method rests on and what is this page's own reading.
- Opening a dasha from Find or the Library now brings the dasha chooser into view, on small screens too.

## 1.21.11

- The divisional charts outside Parashara's sixteen, and D32, are now marked as such in the places that left it out: the Layer button, pinned and recent tools, Aspects, Threads, the birth-time rectify bar, the across-all-charts table, the Mandocca count and the varga co-occupancy counts.
- D32, made for this page, no longer earns a vargottama star in the across-all-charts table.
- Without a birth time, Pitru now also names a graha that joins the Sun for only part of the birth day when another is with him all day.

## 1.21.10

- Without a birth time, the Returns panel now says that its return and life-cycle dates can be a few days out, and that a planet turning near the birth degree may cross more or fewer times.

## 1.21.9

- Without a birth time, Pitru and Shrapit now say "not determined" when the answer changes during the birth day.
- Without a birth time, an asteroid's card no longer gives a pada when its navamsha is unknown.

## 1.21.8

- Without a birth time, Portrait of a point no longer prints the place of the sky Moon, which could be most of a sign out.
- Without a birth time, the notes of Tertiary & minor and the Black Moon clock now also say that no contact is read from the moving Moon in their charts.

## 1.21.7

- Without a birth time, Midpoints, the 90° dial and Harmonics leave out the natal Moon, as they already did the angles, and each says so.
- Without a birth time, Portrait of a point no longer casts the Moon's portrait, which could be a week out: it asks for the time, and the panel opens on Mercury.

## 1.21.6

- Without a birth time, no within-1° cell is read from a moving Moon (the converse Moon, the Moon of the Lunar arc, the progressed Moon, and the sky Moon in the Black Moon and portrait charts): it may be about 6° out. Its place is still shown.

## 1.21.5

- Without a birth time, the almanac, Lunar arc, Converse progressions, the Black Moon clock, Portrait of a point and the eclipse table no longer mark a contact with the natal Moon, and each says so. Tertiary & minor progressions, which already left it out, now says so too.
- Without a birth time, a Kuja exception that holds all day names what lifts it at every hour, and says when which one applies depends on the birth time.

## 1.21.4

- Without a birth time, Transit dates leaves out contacts with the natal Moon, and the Moon by solar arc: the Moon may be about 6° from its noon place, which by solar arc or progression is years.
- Without a birth time, a Kuja exception that holds for only part of the day no longer counts.
- The Transit dates heading has its space again.

## 1.21.3

- Without a birth time, the Kuja row counted from the Moon and the Kala Sarpa row in Doshas now say not determined when the answer changes during the day, and give no verdict taken from noon. The Kuja comparison of two charts does the same.
- Without a birth time, solar arc contacts in Transit dates are given by month, as progressed ones are, and the Show on wheel buttons beside a date given by month name it by month too.

## 1.21.2

- Without a birth time, the Ganda Mula row in Doshas now says not determined when the Moon may or may not stand in one of the six stars that day, names the stars it may be in, and counts Jupiter’s aspect as an exception only when it holds all day.
- Without a birth time, the mahadasha line in What stands out no longer links to a box that asks for the birth time.
- The gold rows of the Returns tables, Primary directions, the Age point and the Black Moon clock now say current or next in words, so a screen reader hears it too.

## 1.21.1

- Without a birth time, the divisional chart layers leave off the Moon and every other body whose sign there changed during the day, and name them beside the wheel. Positions still lists them as unknown, and True or mean node says in which divisional charts it cannot say.

## 1.21.0

- Without a birth time, the chara karakas (atmakaraka and darakaraka with them) name every planet that could hold a place during the day, and no ishta seat, lock or line is read from an unsettled one. A divisional sign of any body that changed during the day is now shown as unknown, not the Moon’s alone; a cancelled fall that rests on such a sign says not determined, and Sudarsana drops a ring it cannot place. Synastry and composite Moon cards name both stars.
- Without a birth time the Moon is also left out of divisional signs in Varga co-occupancy, Two vargas together, Sudarsana, the ishta seat, Across systems, yogas and the synastry D9 and D20 comparison. Positions names both stars for an untimed partner’s Moon, and says how far out a composite or Davison Moon may be.
- Without a birth time the Moon is given no pada or divisional sign in the Inspector, Positions, the ring cards, Panchanga and the Ayanamsa comparator, and the Returns panel in Pro lists no lunar return times. Composite and Davison charts follow suit when anyone in them has no birth time, a saved picture says so, and a two-person Davison chart now says when the birthplaces are on nearly opposite sides of the globe.
- Without a birth time, progressed dates and the Da Yun luck pillar dates are given by month (about Mar 2031), and The Moon meets herself asks for the birth time.
- A group Davison chart now says when the birthplaces are too far apart round the globe for their average longitude, which sets its rising sign and houses, to mean much. A group composite’s Closest aspect skips the points it lists as too spread out to average.
- Composite and Davison charts can hold up to eight people. With one of these layers open, Add a person sits beside the partner picker, and each name can be taken out again. A group composite gives every point the mean direction of all the places and says how closely they agree, because places spread round the wheel have no useful average. The Davison chart uses the average moment and place. Two-person charts come out as before, and synastry stays between two.
- Without a birth time every panel now opens with what the guessed noon may have wrong on that day: the Moon's sign, star and tithi, and any planet that changed sign. The Inspector, Positions and Kuta matching name both, a saved picture says that it was drawn for noon, and no Chakras syllable or Kota pala is read from a noon pada.
- Yogas: without a birth time a cancelled fall is now said to be counted from the Moon, not from the lagna.
- Keyboard and screen reader: table rows for the period that holds the date on show are said as current, the wheel is a group so the controls inside it can be reached, a wheel ring with one mark no longer offers the arrow keys, and a card opened from a list or a button moves its ring's Tab stop to it.
- Without a birth time there are no dasha dates: the Vimshottari, Yogini, Time lords and Kalachakra boxes say they need the time, since a guessed hour can put a period end years out. The Inspector gives no house for a point, the wheel’s cards no longer list the Ascendant and Midheaven, and What stands out names a closest aspect only if it holds all day.
- Clearer wording when a save is refused: public mode names the chart by its number, and several waiting settings are counted by chart.
- Time lords, Next changes: the last column reads "3 days before", "the same day" or "5 days after" the date in the controls.
- The Tree of Life notes on a chart without a birth time name the neighbouring sign the Moon may be in.
- An asteroid file that cannot be saved over an older one now says that the older one comes back on reload.
- New at the top of Summary, in Simple too: What stands out, a place to start. It names up to five things about a chart by five fixed rules, which the box prints: a planet within 1° of an angle, the closest major aspect, planets in their own sign, exalted, in detriment or in fall, three or more planets in one sign, and the long period running now. Each line says what the tradition makes of it and opens its panel. A rule that finds nothing adds no line, a system that is off takes its line with it, and without a birth time whatever would change with the hour is left out. The rest of Summary is as it was.
- New divisional chart, D32, the left-hand worship chart: hidden, tantric and left-hand practice, beside the orthodox worship of D20. It was made for this page and has no classical text behind it, and the page says so wherever the chart is described. The varga co-occupancy counts leave it out.
- D5, D6, D8, D11, D81, D108, D144 and D150 now carry a caution: they are not among the sixteen charts of Brihat Parashara Hora Shastra. The Divisional list is in three parts, Parashara's own, the charts from other sources, and the one made for this page.

## 1.20.0

- The wheel and the diamond charts take far fewer Tab presses: each ring is one stop, and the arrow keys, Home and End move around it.
- The bright stars on the wheel are also a list under it, with full-size rows that open the same card.
- Easier to read without colour or a mouse: the current row of a table has a gold bar at its left edge, the headings inside a Method note, the months of Transit dates and the groups of Yogas are real headings, and on a computer a flag line that is cut shows all its words on hover.
- Fixed: an asteroid file the browser cannot save now says so when it is loaded.
- The partner is picked in one place, at the top of the panels in Together. Elsewhere the wheel names the partner and Change partner leads there; Composite and Davison stay on the wheel when Together is opened.
- Show on wheel on the rows of the dasha and time lord tables, the sade sati and other Saturn periods, the flag entries and the progressed Moon: it puts that date into the date control. A period already running at birth has no button, and a page in Public mode has none in these tables.
- Fixed: the menu offers no Settings while the birth form is open, and only the flag line under the wheel is cut to one line.
- New in Timing, for transits and progressions: Lunar arc, Converse progressions, The turning angles (the daily angles of the progressed chart) and Kakshya, the weeks in which Saturn or Jupiter gives.
- New in Timing, for periods and returns: Balbillus, the Age point of the Hubers, The Moon meets herself (kinetic lunar returns), Rounds of Venus and the Black Moon clock.
- New in Chart, under Western: Degree by degree (twelfth-parts, lords of the degrees, Sabian numbers), Portrait of a point, From the Sun, Lords of the light, After death: the Greek places, and Local space.
- New in Chart, under Vedic: Bhrigu Bindu, Badhaka, Pushkara, Joined planets, and Where the soul goes, which gives what two old textbooks say and where they disagree.
- New in Chart, under World: Zi Wei Dou Shu, the Mandaean birth sign, Stars overhead (ziqpu), the Dead Sea Scrolls, the Testament of Solomon and the Goetia by decan.
- Each of them starts in Advanced, and says at its foot what its method rests on and what is this page's own reading.
- Fixed: "Show on wheel" in a table stays on one line. On a phone it was squeezed into two or three.
- The menu has a Settings section that opens the house system and ayanamsa, the node choice and the orbs, and the transit flag is one line with a count under the wheel (See transit flags, or See all on a phone, gives it in full). On a phone, Save and open stays at the foot of the birth form.
- Public mode now hides only what names or places a person. It hides chart names as well, and a chart reads "Chart 1", "Chart 2" and so on; Ayurdaya, the Ayu dasha, Hyleg and Where the soul goes show in it, and Hyleg leaves out the figures made from rising times, which give the latitude of the birthplace.
- Fixed: on a sharp screen (scaled to 150% or more) the mansion rings keep their names down to a wheel 540 pixels wide. A 4K screen at 225% showed the numbers meant for a phone.

## 1.19.0

- Ayanamsa comparator, fixed: True Chitra takes Spica where its light appears to come from (with aberration), as Swiss Ephemeris does and as the planets on the page already were. The value moves by up to about 21″.
- Saving, fixed: a chart with a very long note, or very many notes, exports to a file that imports again. A chart file may now be up to 20 MB.
- Saved charts: the question about a name already in use has a Cancel button, and Escape now cancels instead of keeping both. Removing a chart removes its settings too. Editing a chart from a public file keeps it marked as one. "Try saving again" writes a chart file's devata and chakra settings that were refused, and finishes removing those of a removed chart; a setting changed by hand and refused is said to be lost. A first chart being typed is no longer replaced by one another tab saves, and one emptied again gives way. A chart put back after another tab removed it is named, whichever save wrote it. A full export of a chart from a public file brings its devata and chakra settings back. An import says it succeeded while another chart's settings still wait.
- Fixed: in a narrow table column, a button whose label takes two lines is a rounded box, not an oval.
- On a panel that has a drawing on the wheel, "On the wheel" buttons put it there (Now: transits, progressions, solar arc; returns; synastry, composite, Davison), and transit dates, eclipses, muhurta nights and electional moments have "Show on wheel".
- Privacy: the AI reading asks a provider for its model list only when you press "Load model list", never just because the Reading panel is open. The browser now runs only the scripts built into the page. So a `Natal_Orrery-asteroids.js` lying beside a downloaded copy is no longer picked up by itself: load it once with "Load asteroid file" in Chiron & asteroids.
- Almanac, fixed: "Sun, Moon and eclipses" holds the equinoxes, solstices and the Sun's other sign changes, which leave "Planets". Changing between a month and a year keeps the period. Saving a month and then a year no longer gives a calendar the same event twice (events imported from an earlier file may show twice once). Sign changes and the halfway points are marked on your chart, a marked aspect says which planet is on the point, and a tithi already running as the month begins is listed. The note says how far off the slowest planets' times can be.
- On a computer the list of tools stands at the left of the wheel, no longer between the wheel and the panel, and a button folds it to a narrow strip marked Tools. The page remembers which you chose. A tool chosen with the keyboard takes the focus to its panel.
- Each panel has a button, Hide the wheel, that gives it the whole width. One line with the layer and the date stays in the wheel's place and brings it back. So do Find, a pinned layer and every button of a panel that draws on the wheel. Beside no wheel, running text keeps a readable width.
- Under Showing, the switches no longer cover the names next to them.
- In a list too long for the screen, opening a heading closes the others, except where that would move the one you pressed. A list that fits has every heading open, and a single tool has no heading over it. The closed heading that holds the open tool says so.
- The line about a transit flag has a button, Got it. It then leaves a mark on Timing and on its row there, and the line comes back when a flag changes.
- Pressing a tool, in the list or among the recent ones, lights it where it stands, and a scrolled list no longer jumps back to its top. In the four places the recent tools stand at the foot of the list: a newly used one joins at the end, and the others keep their order.
- Fixed: in a window about 1000 pixels wide the last chart styles were cut off at the edge of the wheel and could not be pressed, and so were two long buttons in the panels. Labels at the sides of the tridents and of the Tripataki diagram are no longer cut when several planets share a place, and a planet's name too long for its stretch of the period bar is shortened.
- Fixed: a long name among the pins and recent tools at the head of a list was cut off at the edge and made the list scroll sideways. It now goes on to a second line.
- Fixed: turning a tablet or a phone, or resizing the window, no longer wipes what is being typed, in the paste box, the notes, the birth form, Find or any other field, and the focus stays where it was.
- Fixed: in a window 1000 to 1300 pixels wide the name and birth line were squeezed into a column a few letters wide, and pushed the wheel down.
- In the four places, each tool of Moon & hours and of Synastry, and each of the Vedic and Western period systems, has its own row and opens alone, and Muhurta, Kuja and the rest say so when Vedic astrology is off.
- All dashas is the side-by-side table: filter it by name, jump to a kind, press a name to open that dasha, and go back.
- The Alfonsine stars and constellations and the manazil tables open on the rows of your chart, with a filter and a way to see all.
- Tree of Life: paths can be lit by signs as well as by aspects (a planet of the tree in the sign of the path's letter), and the letters can stand in the Golden Dawn layout, the Lurianic one or the Vilna Gaon's, which also moves some spheres. A new part says in words which spheres the lit paths join and how far they lead up from Malkuth, and a table lists the 22 paths with their letters. The tree starts as before, lit by aspects.
- Tree of Life: a path lit by sign is drawn as a double line, so it can be told without its colour. The page says when nothing could light a path out of Malkuth or into Kether as things are set, and when the Moon's sign is not certain for want of a birth time. The letters of the two Jewish layouts are checked against the diagrams in Aryeh Kaplan's book. The table of paths stays open while you change choices, and no letter covers a Hebrew name.

- Each Method note is now one line, "Method and sources", that opens with a tap and names the kinds of source it rests on. Long notes are split into short paragraphs under small headings, and a few other long blocks into shorter paragraphs or lists. The wording is unchanged.

- Four places, Chart, Timing, Together and Library, take the place of the row of tabs. Each has a list of its tools beside the panel (on a narrow screen it folds into a button), with the choice of systems and your pins at its head. On a phone the places are a bar at the foot, and outside Chart the wheel folds to one line. The old tabs can still be chosen under Layout in the ⋯ menu, for one release. New, Edit, Import and Export are in that menu too.
- Going to Together shows both charts on the wheel, and leaving it puts your layer back.
- The Library has two new buttons, Start here and About and credits.
- New in Timing, under Moon and hours: Almanac. It lists what the sky does in a month or a year: phases, eclipses, solstices and equinoxes, sign changes, planets that turn, and the angles between planets, with the tithis of the usual observances when the Vedic system is on. A gold line marks what falls on the open chart. The list can be saved for a calendar app; the file holds nothing about the chart.

- Three buttons over the wheel, Layer, Date and Display, take the place of the rows of controls above it. Each says what it is set to and opens its panel, one at a time, on every screen size. Nothing was removed.
- The wheel starts higher and, on a computer or a tablet, all of it is on the first screen (with no birth time, the note above it can push the last few lines off). While a panel is open, the wheel scrolls with the page instead of staying in view. On a low screen the wheel is smaller than before, so the mansion rings can show numbers until you zoom in.
- A trial birth time shows on the Layer button, so it cannot be forgotten behind a closed panel. The Date button says "time slider" while the slider is inside it.
- New tab, Library: every tool in one list, each with a line on what it does, sorted by tradition or by purpose. Type to narrow it, and press a name to open the tool.
- Find knows each of the 49 dashas under More dashas by name, and each tool inside a longer panel, such as Muhurta or Kuta matching. Opening one takes you to that part of the panel.
- Pins: the row with your pinned panels is now on every tab. You can also pin a single dasha, any tab that holds one tool, such as Aspects, and a layer (the star is in the Layer panel). Pins you already have stay.
- The last few tools you opened are listed beside your pins.
- Fixed: opening Tripataki after Varshaphal, or Varshaphal after Tripataki, could fail with "Something went wrong". Tripataki also kept the old year when the date moved past the birthday within one calendar year.
- Birth times before 1970 use the clock history of their own country in 95 time zones that had been given the history of another, Sweden, Norway, Denmark, Iceland, the Netherlands, Luxembourg and Monaco among them, and much of Africa and the Caribbean. They could be an hour or more off, and an hour is about 15° of Ascendant. A saved chart from one of these places can change when you open it: its birth time stays as you typed it, and the page now reads it on its own country's clock. A file that holds the moment in universal time does not change: make a public export from one of these places again, and a chart file for the command-line tools too if you worked out its time with this page.
- A birth before standard time is read in the mean time of the birthplace itself, 4 minutes for each degree of longitude. Until now it had the mean time of the city its time zone is named after, which could be over half an hour off: a noon birth of 1870 at 96° west was read 33 minutes too early. Where a country already had one legal time, as France did from 1891, that time is used. A file that holds the moment in universal time does not change, so make a public export of such a birth again, and a chart file for the command-line tools too if you worked out its time with this page.
- When a saved chart has moved because of these old clocks, the page says so once and gives the size of the change. Your birth time stays as you typed it.
- A public export of a birth before standard time gives the moment to the minute, because the seconds would tell the longitude of the birthplace. In public mode the 3D views no longer show the universal or sidereal time of the birth, and the table of paran latitudes no longer shows how far each one is from the birth latitude.
- Fixed: the member number of an eclipse in its Saros series was one off in 16 of the 139 series with an eclipse between 1600 and 2400. The solar eclipse of 2 October 2024 is member 17 of Saros 144, not 18. The numbers now come from the first eclipse of each series in NASA's catalogues.
- Fixed: the types of 40 eclipses between 1800 and 2100 did not match NASA's catalogues. 28 hybrid solar eclipses were called total, such as the one of 20 April 2023, eight total or annular ones were called partial, and four lunar ones were a type too high. A lunar eclipse listed for 22 April 1864 did not take place and is gone; a birth in the month after it had it as the prenatal eclipse.
- Public mode also hides sunrise and sunset, and the times that follow from them, because they tell where a place is: in Panchanga, in Timing (The sky, Planetary hours and the night hours of Muhurta), in the note on the Bhava lagna, and in the list of crossings under the Zenith dome. The rulers of the hours stay. Points counted from sunrise, such as the hora lagna and Gulika, show only their sign, because their degrees would give the time back.
- In public mode the Sudarsana chart shows the upagrahas and the special lagnas in D1 only, because a finer chart narrows down the time of sunrise. The note about points counted from sunrise appears only where there is such a point.
- Fixed: beyond the polar circles the Ascendant could be the degree that sets, not the one that rises: at 7% of moments at 67° of latitude, 19% at 70° and 37% at 80°. The houses, the lagna and everything counted from them were turned by half a circle in those charts. The page now agrees with Swiss Ephemeris. The Midheaven is below the horizon in the same charts, and the Inspector says so.
- Beyond the polar circles, Placidus and Koch houses always give way to whole signs, because they are undefined there; before, some charts kept them. Porphyry and Alcabitius houses no longer need to give way.
- Fixed: planetary hours could name the ruler of the wrong day when the time zone was not that of the birthplace, as in a public file.
- Positions are cut to the minute, not rounded, as in the command-line tools. A point at 29°59.7′ of Taurus used to show as 00°00′ Gemini; it now shows as 29°59′ Taurus, the sign it is in. Any position can read one minute less than before.
- The birth form has a note for places that kept the Old Style (Julian) calendar into the 19th and 20th centuries, such as Russia until 1918 and Greece until 1923. It gives the date to enter if yours comes from such a record.
- Fixed: for a birth around 1 January, the solar return and the Vedic year chart could be those of the year next to the one named. Each now belongs to its birthday.
- Chara dasha: of the two lords of Scorpio and of Aquarius, one that stands in the sign itself now gives way to the other, as Parashara has it. One of these two signs can have another length than before, and the periods after it then move, by several years in some charts.
- Fixed: Shadbala counted the lords of the year and of the month from the start of the Kali age, not from the creation as the Surya Siddhanta has it. The 15 and 30 virupas now go to other planets, so every Shadbala total can change a little.
- Shadbala says why the Moon's paksha strength jumps at the full Moon, and that ayana strength leaves out a planet's latitude. Shashtihayani says that Parashara counts 28 stars where the page counts 27.
- Fixed: near the poles in summer, a birth past midnight but before a late sunset was given the next Hebrew day.
- Kuta matching: Vashya gives the same points from either seat, as the commentary on Muhurta Chintamani says. A human sign in the first seat with Scorpio in the second now has 1 point, not 0; Leo in the first seat with a four-footed sign in the second has 0, not half a point.
- Star risings: the dates no longer lean to one side. First sights were about half a day late and last sights about as much early, against Swiss Ephemeris.
- New page for contributors: where a new tool goes (`WHERE-THINGS-GO.md`).

- Fixed: with the page open in two tabs, a save in one could undo what the other had saved: a new chart, a note or a removal. Each save now reads the saved list again and makes only its own change to it, and picking a chart no longer writes the list at all. The notes editor saves only the boxes you typed in.
- A tab shows at once what another tab saves, unless you are typing in it: then a form or a note being typed is left alone, and the list catches up afterwards. If the chart open in one tab is removed in another, the tab says so and opens the next chart; if you were typing a note on it, saving the note puts the chart back and says so.
- Fixed: when the browser refused a save (its storage full or blocked), the page still said "Saved" or "Imported" and the work was gone at the next reload. Now a message says what was NOT saved in this browser and stays until a save works, with "Export Full" and "Try saving again" beside it. What could not be saved stays on screen to be exported.
- Pasted JSON has the same size limit as an imported file.
- Changed: a new or imported chart with the name of a saved one no longer replaces it without asking. The page asks, and keeps both unless you choose "Replace the old chart". A replacement takes nothing over: the old chart's notes and settings go, and the ask says so.
- Fixed: a saved record the page could not read as a chart, or a saved list it could not read at all, vanished without a word and was erased by the next save. Such records are now kept apart in this browser. A message says how many there are and offers them as a file ("Download them"); "Remove them…" asks first.

## 1.18.0

- Sidereal places are free of nutation, the small nodding of the Earth's axis. They were up to 33″ off, so the Vedic year chart started 5 minutes off in the middle case and up to 14, and about one year chart in twenty had the wrong rising sign; the example chart's 2026 year now has Aries rising, not Pisces. Vimshottari dates can move by up to a few days. The mean node, mean Lilith and the fixed stars now include nutation in the tropical zodiac, as the planets already did.
- Varshaphal: a planet in a neutral's place no longer scores below one in an enemy's. Friend, neutral and enemy now count three quarters, half and a quarter of the full part throughout, after M. S. Mehta, so the lord of the year can change.
- Zodiacal Releasing: when the Lots of Fortune and Spirit fall in one sign (about 1 birth in 12), the periods from Spirit now start from the next sign, as Valens says, and the panel tells you so. The credit to a modern book nobody here had opened is gone.
- Kalachakra: a Moon in Revati now runs with Ashwini's group of stars, as Parashara has it. All its dates change; other birth stars keep theirs.
- Karaka dasha: a karaka in the lagna has twelve years. It used to be left out.
- More dashas: each dasha that departs from the text it is named after, or whose rule was found in no text, says so on its own entry. Chara, Varshaphal, Shadbala, Ashtakavarga and the lots of siblings and marriage say where authors differ, and Chara no longer credits K. N. Rao with a year that K. N. Rao's own form leaves out.
- Shashtihayani dasha: the time passed at birth now counts the stars of the lord's group already behind the Moon, as Ashtottari does, so the first period can end up to 7.5 years earlier than before.
- Hamburg points: Kronos had two digits of his orbit swapped and had drifted by up to 23″; all eight now show apparent places, as the planets do, within 5″ of Swiss Ephemeris.
- Synastry: the table of cross-aspects shows all of them, the 45 closest at once and the rest behind a fold. The natal aspect table says what it leaves out.
- Period dates (Vimshottari, Firdaria, the time-lord line, Sade Sati) are all given in the place's own day, in one style. Some used the UTC day and could be a day off from the table beside them.
- Star risings: the note says how close the dates really are. Decennials name the book that holds the rule (Mathesis II), and Kalachakra the translation it was compared with.
- Whose you are: question 2's made-up-chart rate updated from about 40 to about 38 in 100 to match Jaimini co-lords (pinned by a new 20,000-birth check script).
- Synastry (and partnerless Composite and Davison views) with sidereal display now draw the nakshatra, karma knot, lunar mansion, fixed-star, galactic-plane and cultural rings in the sidereal frame instead of offset by the ayanamsa; sidereal lunar mansions and outer Egyptian decans in Composite and Davison layers now use the joint ayanamsa too, and timing layers (transits, progressions, solar arc, returns) no longer mix natal and transit ayanamsas in their outer rings.
- Link preview: the picture's address now changes with the picture, so chat apps stop showing a saved copy with the page's old name.
- Tree of Life: the Hebrew names are larger, and the edge that keeps a name readable over a line no longer shows as a darker patch.
- Gandanta knots: the names of points that stand close together are set side by side instead of on top of each other.
- Screen readers no longer come across the keyboard hint for tables as a stray line at the end of the page; the table rows still have it as their description.

## 1.17.0

The first six changes below are Nevae's (Lambdadeltawitch).

- Systems: Western, Vedic, World and Your layer can each be Off, Simple or Advanced, in the line above the tabs and in the first step of Start here. A system that is not set follows the Simple or Advanced switch, so a browser in Advanced sees what it saw before.
- Simple mode has a Jyotish tab with four panels: Panchanga, Yogas, Doshas and Saturn timeline.
- Timing: the list of periods is two, Vedic periods (Vimshottari, Yogini, Chara) and Western periods (Zodiacal Releasing, Firdaria, Profections, hyleg). The boxes are numbered in the order they stand.
- Find says which system it will turn on, and turns on that one alone. Before, it switched the whole page to Advanced.
- The page is 1.95 MB, down from 2.76 MB, with every feature and all 25,566 towns: the town list is packed, the fonts carry only the letters in use, and the built page leaves out whole-line code comments.
- On a phone the date, place, threads, overlays and legend above the wheel fold into one line that says what they are set to, and the time slider shows five steps with the other five behind More steps. A year or a partner that a layer needs is never folded, and Find opens the fold when it leads there. Wider screens are unchanged.
- Ring cards in the Composite and Davison layers (nakshatra, karma knot, lunar mansion, stars, constellations, decans, outer cultural rings, and profection) now read the joint chart's points instead of the active birth chart's, and the nakshatra and karma knot rings are drawn at the joint ayanamsa (in the sidereal zodiac too) and the outer ring for the joint date.

## 1.16.0

- Kuta matching opens with a note that it is not an appropriate tool for queer people or queer relationships, and why: the system pairs one man with one woman for marriage and children.
- Kuta matching has a third view, Two Moons only. It shows Gana, Graha Maitri, Tara and Yoni without a total, and lists the marriage rules it leaves out.

## 1.15.0

- New tab, Western, with eleven panels. Simple mode shows the first four; Advanced shows them all.
  - Transit dates: the exact dates of transits, secondary progressions and solar arcs to the birth chart for one month to ten years ahead, in one list, with retrograde passes counted, sign changes and stations, in the tropical or the sidereal zodiac.
  - Dignities: the five hosts of every planet, of the angles and of Fortune, Lilly's points, and mutual and one-way reception, with a choice of bounds and triplicity lords.
  - Condition: sect, hayz, the Sun's light, pace, help and harm by degree or from the tenth sign, and enclosure.
  - Progressed Moon: the dates of her phases, signs and houses through life, and the sign changes and stations of the progressed Sun, Mercury, Venus and Mars.
  - Tertiary & minor progressions, Through the bounds (distributions of the Ascendant or Midheaven), Decennials to three levels, Vertex & East Point, and Star risings (heliacal risings and settings around the birth, with the Behenian stars marked).
  - Horary: the chart of a question with the old cautions, significators, perfection, prohibition, translation and collection of light. Choosing a moment: the best half hours of the next two weeks, with the reasons.
- New Jyotish panel, Prashna: the chart of a question by the moment, by a number from 1 to 108, or by Krishnamurti's 1 to 249.
- Synastry has a new section, Kuta matching: the eight kutas with their 36 points, or the ten southern poruthams, counted with each person in either seat, with the exceptions that lift the Bhakuta and Nadi faults, Kuja (Manglik) in both charts, and the range of points where a birth time is unknown. `check/kuta.js` holds the rules to worked pairs. The cells of the Vashya and Gana tables follow Panditsuman01/kundli (AGPL-3.0).
- New layer, Davison: the chart for the moment and place midway between two births.
- The Inspector reads the Davison chart itself: as in the Composite layer since 1.14.0, it no longer shows the active chart's birth data for a joint chart.
- Two more house systems: Topocentric and Morinus.
- The written reading of the Composite layer calls both ends of an aspect composite. It called the second one natal.
- Whose you are follows the Include Lilith switch, and has the switch in the panel. With it off, question 4 asks only about the claiming planet, and its rate in made-up charts is the one counted that way: about 12 in 100, against 26 with the Black Moon counted.
- `check/western.js` holds the new rules to reference values from Swiss Ephemeris and to small worked cases.

## 1.14.0

- The Inspector shows the composite's own signs, rising sign, Moon's star and closest aspect in the Composite layer. It was showing the active chart's birth date, signs, atmakaraka, dasha and apsides under the title "Composite".
- A point pressed in the Composite layer shows its midpoint, its composite house, where it stands in each person's chart and its composite aspects, in place of the active chart's own cards, and says so when the two places are so nearly opposite that the midpoint could turn over.
- In a layer with Placidus houses a house card no longer calls the sign on the cusp "whole sign". A composite without a rising sign says it has no houses.
- New Jyotish panel, More dashas: 49 further period systems, with a table of what every one of them is running on the chosen date, and each in full with its sub-periods.
  - The nine conditional star dashas of Parashara (Ashtottari, Shodashottari, Dwadashottari, Panchottari, Shatabdika, Chaturashiti-sama, Dwisaptati-sama, Shashtihayani, Shat-trimsha-sama). Each condition is tested and says why the chart meets it or does not.
  - Fifteen sign dashas: Narayana, Drig, Sudasa, Shoola, Niryana Shoola, Sthira, Brahma, Trikona, Navamsha, Lagna Kendradi, Karaka Kendradi, Mandooka, Paryaya, Varnada and Yogardha.
  - Twelve planet dashas: Moola, Tara, Naisargika, Karaka, Atmakaraka Kendradi, Kaala, Buddhi Gati, Ashtakavarga, Tithi Ashtottari, Tithi Yogini, Yoga Vimshottari and Karana Chaturashiti-sama.
  - Eleven rare ones: Lagnamsaka, Padanadhamsa, Sandhya, Tara Lagna, Chakra, Rashiyanka (or Rashyamshaka), Chaturvidha Uttara with its four beginnings, Panchasvara, Rashmi, Saptarishi and Ayu. Ayu orders the Ayurdaya panel's years, leaves its last period open and is hidden in public mode.
  - Two for one year at a time, beside the Mudda dasha: Patyayini and Varsha Narayana.
  - `check/dashas.js` holds the rules to sequences from PyJHora 5 for 80 random skies, 40 for each rule file.

## 1.13.0

- The first screen says what the page is: "This page draws a birth chart — the sky of one moment: put in the details, or see a made-up example first." — with a button that loads the made-up example chart the page ships for trying things.
- The year tables under the hyleg put Lilly's numbers in the right columns: his own order is greatest, greater, mean, least, and the row was being laid out un-reversed, which read Venus's 151 greatest years as a least span. The panel's note now says plainly that the year spans are the texts' arithmetic, not a prediction.
- The Dorothean walk says "not in one of his places" where it checks the ascendent, mid-heaven, eleventh sign and the night Moon's west cardine — it passed to the other light from angular places too, so "cadent" was the wrong word.
- The Start here guide's layer step names the Lunar return beside the Solar return.
- A composite with an untimed partner no longer draws Aries as the lagna with houses 1 to 12: the layer now says it has no lagna, in the caption, and the diamond view explains itself instead of drawing one.
- The hyleg panel's rising-time arithmetic uses the chart's own true obliquity and a closed form for the degree that rises at a given oblique ascension, instead of the mean obliquity and a scan; and a missing prenatal syzygy no longer risks a thrown error in the candidate walk.

## 1.12.0

- New Jyotish panel, Whose you are: six questions about the deity who claims a chart, asked in the Shakta way. It is this page's own test and says so, gives no total, and shows how often each answer comes up in random charts.

## 1.11.0

- Timing → Periods has a Hyleg & kadkhuda box: the length-of-life candidates of Ptolemy (Tetrabiblos III.10) and Dorotheus (Carmen Astrologicum III.1–2), tested in order with what passed or failed; the hyleg named with its place; the kadkhuda named with the reason it was chosen; and Valens's years arithmetic (the vital sector by rising times, the houseruler's span, the minimum scheme) shown line by line, beside the year tables of Valens and Lilly. A switch offers the two authors side by side. Hidden in public mode; needs the birth time. Shown as the texts' arithmetic only — no date of death is computed.
- The Persia panel no longer says the hyleg and the kadkhuda are not included; they are under Timing.

## 1.10.0

- Positions has a Zodiac and houses box: one choice of ayanamsa (Lahiri, True Chitra, Raman, Krishnamurti or Surya Siddhanta) and one of eight house systems, for the whole page.
- Aspects has an Orbs box: each natal aspect can be hidden, narrowed or widened, and six minor aspects can be shown. The usual orbs have not changed.
- New Jyotish panels: Argala, Release markers, Natures & ages, and Doshas with their exceptions.
- Yogas also tests the yogas of the Sun and the Moon, the Nabhasa patterns, Parijata, Pushkala and Matru Sneha.
- Shadbala also shows Ishta and Kashta phala, Vimshopaka bala and Vaisheshikamsha, ranks the houses, has a card for each planet, and lets you choose when the Moon counts as benefic.
- A divisional chart has "What if the birth time is off?": each rising sign up to ten minutes either way, with the houses it gives.
- New Jyotish panels: Upagrahas & karakas (with Varnada and Pranapada lagna, and seven against eight karakas, with one choice for the whole page), Sahams & sphutas (with the Yogi points), the Kalachakra wheel of directions, and Two vargas together.
- Sarvatobhadra fills its inner cells with letters, signs, tithi groups and weekdays, and shows which of the chart's own cells a vedha passes over. The special stars can be counted from the rising star, or with 28 stars.
- Sudarsana can use any divisional chart, show upagrahas or special lagnas, and lists its twelve years and the twelve parts of the running one.
- Varshaphal adds Harsha bala and Dwadasha-vargiya bala.
- Timing opens with every period system on one line (Vimshottari, Yogini, Chara, Firdaria, profections and Zodiacal Releasing), the next changes in order, and a switch that rings the current lords on the wheel.
- The Vimshottari box says what ends next and when, with progress bars, all periods as a tree, and how the ruling planets stand in this chart.
- Timing has a month of the Moon: phase, sign, star, tithi, void of course and day ruler for each day. Press a day to go there.
- Lunar return is a chart of its own in the Timing layers.
- The trees can stand beside the partner's tree.
- The new Jyotish and Timing panels name each graha and star through the lens in use, Shakta or classical.
- The Jyotish panels are in five groups, so the menu stays short. Timing is in four parts (Now, Periods, Moon & hours, Slow sky), and draws only the open one.
- Any panel can be pinned. The pinned ones stay in a row at the top of the tab, in this browser only.
- Every tab and panel starts with a line in plain words.
- World has three new panels. Hebrew: the birth date, its molad and mazal, the letters of Sefer Yetzirah, and the weekday and hour of Shabbat 156a. Babylonian: a birth note in the manner of the horoscope tablets, with the star-fixed zodiac, the micro-zodiac and the secret places. Persian: the Zoroastrian birth day in three calendars, the almuten figuris, and the Jupiter and Saturn conjunctions.
- In a return chart, Threads gives Lilith her house. It said "undefined".
- Both trees have a key to their lines.
- Near the poles, a house system whose cusps do not follow one another round the zodiac now gives way to whole signs, and the page says so. Before, only a system that gave no cusp at all did.
- A lunar return shows its own notes and sealed commentary, not those of the solar return.
- Minor aspects are described in full sentences.
- The ayanamsa and the house system you choose are named wherever the page states them, and asteroid places follow the ayanamsa.
- Each time-lord ring on the wheel has its own line pattern, with a key under the button. In Zodiacal Releasing, a small triangle marks a peak.
- Each day in the month of the Moon says waxing or waning, and how much of the Moon is lit.
- Find leads from Simple to the period systems in Advanced.
- The victor of the chart uses the Egyptian terms, also at the end of Sagittarius. Where the Sun does not set, a birth counts as day, there and in the Sahams, Shadbala and the year chart.
- Yogas also tests Vajra and Yava. Without a birth time, the yoga named for the count of signs is marked partial.
- Buttons in Timing and on the trees keep the keyboard focus when pressed, and "Beside the partner's tree" tells screen readers when it is on.

## 1.9.0

- The Tree of Life can show the names in Hebrew: press Hebrew beside Names. Each sphere gets its Hebrew spelling with a romanized form under it, and the table gives the common name too. The qelipot are the ones Moses of Burgos lists. The common names stay the default, and the page remembers your choice.
- On both trees, a line that runs behind a name no longer strikes it through.

## 1.8.2

- On the Tree of Life and the Qliphothic tree, trines are teal and sextiles blue, as on the wheel and in its legend. They were the other way round.

## 1.8.1

- The South, East and diamond charts no longer say "whole sign from" twice.
- A crowded house or sign in the East chart or the diamond keeps its points inside its outline, off the labels and apart from each other, smaller if need be.
- On a zoomed or saved wheel, the Phalguni, Ashadha and Bhadrapada pairs are stacked on more lines, so their names are nearly as large as their neighbours'.

## 1.8.0

- The page is now called Mazalot Orrery (it was Natal Orrery): in the header, the browser tab and the link preview, whose picture is redrawn. Saved charts and settings are kept, and the file is still `Natal_Orrery.html`.

## 1.7.1

- All text now meets WCAG AA contrast (4.5:1, or 3:1 for large text) in both themes, in every section, chart style and layer. In the light theme teal, gold, the four element colours and the faint grey are darker; teal was as low as 2.9:1. In the dark theme the two greys are slightly lighter. The strongest cells of the varga pairs table are less yellow, and the names of the gana bar, the signs on the diamond and the constellation names are easier to read. The one exception is a wheel point that a thread filter dims on purpose.
- A browser test now measures the text of every section in both themes.

## 1.7.0

- Star names round the 2D wheel no longer overlap, and their leader lines no longer cross each other or run over other stars' dots.
- The birth-point ticks stop at the edges of the two rings of mansions, and aspect lines no longer run through the letters AC, MC, DC and IC.
- World → Manazil has a new section on the stars the 28 stations are named after, checked against the loaded chart in both zodiacs, and on how the page keeps the sidereal sky.
- The Shoola and Kalanala trident is Adi Devi's under the Shakta lens and Shiva's under the classical one.
- The notes on the 28 mansions no longer say that Agrippa counts from the tropical zodiac. His words are "the head of Aries of the eighth sphere", the sphere of the fixed stars; the tropical count is how modern handbooks often read him. The count itself is unchanged, and both zodiacs can still be chosen.
- In a browser without a Devanagari or Arabic font, the labels on the rings of mansions stay inside their slices.
- The link from a mansion's card to its row in the mansions table works in the Simple view too: it opens the Advanced view, where that table is.
- Orrery 3D: on a very narrow screen the line that explains the gana letters, and the one about asteroids, wrap. Where a letter is left out for lack of room, hovering there finds the planet first.

## 1.6.0

- Orrery 3D: each nakshatra on the outer sphere carries the letter of its gana too (D, M or R), on its arc or, where a planet covers that, just outside it, and a line at the top of the view explains the letters. The short names stand just outside the letters, and the grey ones are lighter, so easier to read. Letters and names keep clear of the planets, the text and each other. When the sphere is turned nearly edge-on or zoomed far out there is no room for all of them: the names go first, then some letters where the arcs crowd together. The lines of text in the view have a dark outline, so they stay readable over the drawing.

## 1.5.0

- Each slice of the ring of 27 nakshatras carries a letter for its gana: D for Deva, M for Manushya, R for Rakshasa. Until now only the colour of the slice showed it, and two of the three colours look nearly the same in the light theme. The note above the wheel and the Legend explain the letters.
- On a small wheel the numbers of both rings of mansions are in the monospaced font, and those on the ring of 27 are smaller, to make room for the letter.

## 1.4.0

Two ideas for the Jyotish tab (Nevae):

- Arudhas & lagnas names the sign 12th from the arudha lagna and what stands in it, with a mark when Ketu is there. It says whether the exception for the lagna and the 7th was used, and what changes with the other version of the nodes.
- New panel, Conception (estimate): the conception chart by the Trutine of Hermes. The Moon alone sets the date. The panel shows how far off each of the rule's two conditions is, and which planets keep their sign for two weeks either side. It needs a birth time.

Also: a zoom saved on a larger screen now goes on in whole steps on a phone.

## 1.3.0

Names on both rings of lunar mansions (Nevae):

- The Stars & mansions thread now draws its two rings with names. The 27 nakshatras carry the Devanagari and Sanskrit names, the 28 mansions the Arabic name and the number with Agrippa's Latin form, and both a short English meaning. On a small wheel a slice shows its number, or its name alone; zoom in for all three lines. Pictures saved with SVG or PNG always carry the full names.
- The separate Arabic manazil ring is gone from "Outer ring", since its names now stand on the ring of the 28. If you had it on, the page turns on the Stars & mansions thread instead and keeps the zodiac you had chosen for it.
- New control above the wheel, in Simple too: the 28 mansions are counted in the tropical zodiac (as before) or in the sidereal one, which is what the manazil ring could show. The ring, the cards, the Moon's mansion and the table under World, Manazil follow it. The table's choice is now separate from the one for the Egyptian decans, so it starts at tropical.
- Hovering or focusing a slice still links it to its counterpart on the other ring.
- Birth points are marked by short ticks at the edges of the two rings, so no line runs through a name.

Also:

- The wheel zooms to 400% (it stopped at 300%), and a phone zooms in whole steps. A zoomed wheel keeps the part you were looking at, also when you tap something.

## 1.2.0

- A link to the page shows a preview in Discord and other chat apps: the name, a line about it and a picture of the wheel (the made-up example chart).

## 1.1.1

- The chart list never gives an unnamed chart a number that another chart already has as its name.

## 1.1.0

True or mean node (Nevae):

- Positions has a choice between the true and the mean lunar node, for the whole page: every layer, transits, the timing panels and a partner chart. The true node stays the default. The choice is saved in the browser and is not written to chart files.
- The same box says what the two are, shows both for the chart with the distance between them, and lists the divisional charts in which Rahu or Ketu takes another sign. They can be up to about 2° apart, which is wider than a part of the higher divisional charts (a D108 part is 0°17′). On a divisional layer it also names the sign and house each version gives.
- "All points" adds the version that is not chosen.
- Fixed: the progressed layer drew the mean node and called it "North Node (True)". It now follows the choice.

Also:

- The chart list at the top tells apart charts with alike names and the same date. A shortened name keeps its end as well as its start ("Made-up P…morning"), and charts that still read the same, such as two public files without a name, are numbered.
- The 3D views fit narrow phones exactly. They were drawn a little too wide there and squeezed, so a tap could land beside the planet it was meant for.

## 1.0.2

- Your layer, Eclipse hits: for a chart far in the past or future, an eclipse series outside the built-in table is searched for once, not once per eclipse. 1.0.1 had lost that. Nothing changes for charts between 1600 and 2399.
- More of the page is checked automatically: the galactic points and planet nodes against Swiss Ephemeris, the aspect figures, and the yoni table.

## 1.0.1

- Your layer, Eclipse hits opens faster, most of all with "List every eclipse". An eclipse's place in its Saros series now comes from a table instead of about seven eclipse searches per series, and the next eclipse of a series is taken from the list when it is there. The numbers and dates are the same.
- The spoken name of a nakshatra slice says "gana" before the gana, as it already did for the yoni.

## 1.0.0

The first release under one version number (see "Versions" in the README). It follows `v6.27+mazalot.13` and is newer than every page with a higher number: 6.27 was Nevae's own numbering, from before there was one shared source, and N in `+mazalot.N` counted the changes made here. This section holds everything since 4.43+mazalot.1; the notes below name the old numbers.

New since v6.27+mazalot.13: the spoken name of a nakshatra slice says its gana and yoni, and that of an Agrippa mansion its Vedic star and the points it holds. Before, only the tooltip did.

Vedic nakshatras linked to the lunar mansions (Nevae):

- With the Stars thread on, each of the 27 nakshatras is linked to the mansion on the same index of the 28-star list (Abhijit counted 22nd): hover or focus a nakshatra, an Agrippa mansion or (with the manazil ring on) an Arabic station, and its counterparts light up with a connector between each ring. Agrippa and the nakshatras now link even without the manazil ring.
- The nakshatra card names its mansion with links to the Agrippa and manazil cards; the mansion and manazil cards name the Vedic star (Abhijit for mansion 22, which has no slice on the 27-star ring) with a link to the nakshatra card.
- Method note `nakmans`: the list of 28 (Atharvaveda 19.7, Taittiriya Brahmana), Lahiri 13°20′ sections, and the list-position pairing tagged as this tool's interpretation. Pairings by shared stars differ for some mansions; the note says so.

The 3D views (v6.27+mazalot.12 and .13):

- A Speed list beside the motion button in the 3D Orrery and the Zenith dome; the choice is saved. Motion goes by real time. Before, it moved 2 days per drawn frame, so its speed depended on the computer and the screen.
- Geocentric view: every planet and asteroid stays over its own ring. The height above or below the plane is still exaggerated, but tapers off towards 20°. Before, Pluto could be drawn well inside Neptune's ring.
- The date under the chart keeps up while the motion runs, and the caption inside the picture wraps on narrow screens.
- The sealed commentary heading says that it is not in the AI reading.

More fixes from review notes (v6.27+mazalot.10):

- Graphical ephemeris: the marks are one Tab stop instead of up to a few hundred. The arrow keys, Home and End move between them in date order.
- Points merged into one glyph on the wheel: the button's spoken name lists every point in it.
- Planet nodes: a birth after 2050 gets a note that the nodes are less exact there.
- Across systems: the method note says that techniques count whether or not their layer is switched on.
- Saved Pro numbers outside their range, and a saved ring or Alfonsine tab this version does not know, go back to the default.
- "Export Full" writes chakra placements only for points the page knows.
- Eclipse lists are kept for the last six windows, so moving between the ephemeris and the eclipse list no longer computes them again.

Small fixes from review notes (v6.27+mazalot.9):

- Public mode on a wide screen showed "Export Public" twice; now it is in the header only.
- "Export Full" says it holds everything saved with the chart. It used to promise a name and birthplace even when the chart had none. The export entries in the menu and the notes panel carry the same description as the header button.
- Opening a public file with no birth time and a UTC zone now says that it may need exporting again. Files from before v6.27+mazalot.4 look like that.
- A saved layer or Pro-tab number this version does not know goes back to its default. An unknown layer used to stop the chart from drawing.
- A chart file's chakra placements are kept only for points the page knows.
- Points merged into one glyph on the wheel are one Tab stop, not two.
- Playing "Rotate sky" no longer searches the whole crossings list on every frame.

The two exports have names that say which is which (v6.27+mazalot.8, TASK-31): "Export Full" holds the name, birthplace and every note, and "Export Public" leaves them out. The button's tooltip and the message after saving say so too. What each file holds has not changed.

The list of crossings under the Zenith dome works from the keyboard (v6.27+mazalot.7, TASK-32): Tab reaches it at the time shown, the arrow keys walk it, and Enter jumps the dome. It opens at the time shown and keeps its place after a jump; before, it went back to the top.

The custom AI address must be a plain https address, or one on this computer. One with a space, a "?" or "#" part, or a name before an "@" is refused; before, it was accepted and the request failed or went somewhere unexpected.

The optional asteroid file is rebuilt from the Swiss Ephemeris by a script in this repo, `build-asteroids.py`, and CI checks that the committed file matches (TASK-24). Some longitudes of Chiron, 1181 Lilith, 4227 Kaali and 100 Hekate moved by 1″, and one Kaali orbit position by 0.0001 AU.

What the AI reading and an untimed chart show (v6.27+mazalot.6, TASK-22):

- Without a birth time, the divisional charts D2 to D9 no longer show an Ascendant or a Midheaven, or list aspects to them. They were computed from noon, so they meant nothing.
- The text sent for an AI reading now has clock times replaced with [time withheld], the rectified birth time included. No layer was found sending one; this closes the gap before one does.
- A short name no longer blanks part of a longer word ("Ann" in "Annual").
- The message after a public export says what the file leaves out.

The interpolated Black Moon and the interpolated lunar perigee now match Swiss Ephemeris (v6.27+mazalot.5, TASK-26). Before, the page drew a straight line between the Moon's far (or near) points a month apart, which put the Black Moon up to 48′ off and the perigee up to about 8.5°. Now they are within about 2′ and 6′. The mean and true Black Moons are unchanged. A chart whose interpolated Black Moon sat near a sign or nakshatra edge may show it on the other side.

A public export of a chart with no birth time keeps its time zone (v6.27+mazalot.4, TASK-29). Before, it was written as UTC, so opening the file moved the Moon by up to several degrees. Files exported before this need exporting again. Births from before standard time also keep the seconds of their old offset.

A readable footer (v6.27+mazalot.3): larger, brighter text in short lines, with the calculation notes in a "How this chart is calculated" fold, one labelled entry each.

A calmer layout, phone fixes and an icon (TASK-34; v6.27+mazalot.2):
- The chart starts higher. The on/off extras for the wheel sit in one "Overlays: N on" panel, the divisional charts are one list, and Notes, Export Public, Paste JSON, Public mode, Delete and the theme are in the "⋯" menu.
- A first visit starts in Simple. A browser that has used the page before stays in Advanced, and the choice is remembered.
- Pick-one buttons are pills, on/off switches carry a tick box, and actions are squared off. The Threads row lines up with the layers above it, and every tab shows without scrolling sideways.
- Delete asks inside the page. The chart picker always shows the date. Import messages scroll into view.
- Phones: text is at least 12 px, controls at least 24 px, and wide diagrams scroll inside their own box. The Sudarsana, map and South Indian labels no longer cover each other, and zodiac signs no longer turn into emoji.
- The page has an icon, held inside the file.
- The Summary tab follows an edited birth date, time or place (before, it kept the old lines until something else changed).
- `browser/` tests the page in Chromium at four screen sizes, and CI runs them.

Nevae's v5 and v6 lines, up to v6.27, merged into this package (v6.27+mazalot.1):
- v5.1 to v5.16: yogas, panchanga, shadbala, varshaphal, tithi pravesha, Kalachakra, ayurdaya (hidden in Public mode), Vimshottari to five levels, South and East Indian charts, variant switches, body chakras (Your layer; renamed `body-chakras.js` here so it sits beside the Shakta chakras panel), ayanamsa comparator, paran log, profection ring, the Simple-mode "Start here" guide.
- v6.1 to v6.27: the World tab and outer-ring switcher (BaZi and Nayin, Da Yun, Tibetan elements, Maya Tzolk'in, manazil with Picatrix, Dendera decans, MUL.APIN, star-based Xiu, the seven gates), varga co-occupancy, the legend, the Shakta and classical Vedic lens (`lensDeity()`), the phone pass of v6.23, and the "this tool's interpretation" tag on cross-rule tallies (v6.24), the search box (v6.25), the Summary tab (v6.26), and thread descriptions moved from under the wheel into the Legend (v6.27).
- Kept from this repository: the `natal-orrery.` storage prefix everywhere (the v6 line still uses `orrery.`; the one-time copy from the old `orrery.astdata` key is left out, so this page never moves another page's data), the source link, the review fixes, the deep-sky points, the chakras, Yogini, Saros, ephemeris, yoni and tally work and the AI provider presets above. The Yogini table's deity column now follows the lens.
- The v6 SVG targets that lacked them (manazil and Agrippa mansion slices, profection ring, South and East chart houses and points) are now keyboard buttons, as `check/static.js` requires. `check/lens.mjs` comes from the v6 line.
Deep-sky and orbital points (Nevae). Each has a switch in Advanced mode, off by default, and a Method note with its sources.
- Galactic: the Galactic Center (Sgr A*) and anticenter, precessed to the chart date, with tropical and sidereal longitude and ecliptic latitude. The two galactic-plane crossings of the ecliptic are violet ticks on the rim. Natal points within 1° of a galactic point are listed in the inspector, the Positions tab and the reading. The Super-Galactic Center (M87, the Virgo cluster) has its own switch.
- Planet nodes: heliocentric ascending and descending nodes of Mercury to Pluto, from JPL's approximate Keplerian elements (Standish) and their century rates, carried to the ecliptic of date. They appear on the wheel and in Positions. They are within about 0.1° of the Swiss Ephemeris mean nodes.
- Perigee: the mean and interpolated lunar perigee (Priapus), found the same way as the mean and interpolated Black Moon. When the two fall within 3° they are drawn as one glyph with a dot for each.
- Dwarf planets and TNOs: Eris, Sedna, Haumea and Makemake, plus Orcus and Quaoar behind their own switch, added to the optional Swiss Ephemeris asteroid file (within about 1″). They are hidden when the file is absent or older.
- Positions lists the syzygy before birth (the last new or full moon, with degree and date) and the last solar and lunar eclipse before birth. The Syzygy switch draws the syzygy degree on the wheel.

Wheel additions ported from Nevae's v6 line (v6.11 to v6.16):
- Aspect figures: grand trine, kite, T-square, grand cross, yod, mystic rectangle and stellium are found on the tropical, sidereal and composite wheels. Each shows as a pill above the wheel; a pill spotlights its figure's chords, and the tropical and sidereal readings name each figure.
- Convergence halo: the three Black Moons, the true and mean nodes, and the two lunar perigees, when within 3°, are drawn as one glyph with a dot per estimate and a list on hover or focus. This replaces the perigee-only rule above.
- Angle locks: on bi-wheels, an outer-chart angle within 3° of an inner angle or planet gets a lock badge, and the synastry reading lists them. Planetary nodes are left out as targets, as apsides and lots are.
- Hover or focus on an aspect in the reading lights its two glyphs and its chord on the wheel (not on touch).
- Antiscia (Advanced switch): antiscia and contra-antiscia ticks on the tropical wheel, and a Positions table with mirrors, parallels and contra-parallels within 1°, and out-of-bounds planets.
- METHOD_SRC keys patterns, antiscia, decl and anglelock.


Chakras, Yogini dasha, Saros, graphical ephemeris, yoni and a cross-system tally (Nevae). Each has a Method note with its sources.
- Chakras (Jyotish tab, Shakta reading): the seven centres of the Ṣaṭ-cakra-nirūpaṇa drawn as a column, with petals and their letters, bija, element, presiding deity and Shakti (Dakini to Hakini; Yakini for Sahasrara). A planet layer (modern convention, switchable) places each planet at its centre with sign, dignity and nakshatra; the map is editable per chart, starts the mean Black Moon at Muladhara, is saved in this browser and goes into the private export only. A letter layer matches the avakahada syllable of the Moon's and the Lagna's pada to the petal carrying that letter and lights it.
- Yogini dasha (Timing, Advanced): every mahadasha from birth with dates, the antardashas of the current one, the current period marked, and the yogini, planet and Mahavidya of each. The starting yogini and balance are worked out on the page.
- Saros series: the prenatal solar and lunar eclipses and every eclipse in the eclipse search show their Saros number, member number and the next eclipse of the same series. A hit from the prenatal eclipses' series is marked as returning.
- Graphical ephemeris (Timing, Advanced): transiting Sun to Pluto and Rahu as lines over 3 months to 5 years (12 by default), against bands at the natal points, with crossings and eclipses marked. Selecting a mark opens that date in the transit layer. Tropical or sidereal, following the active layer.
- Yoni: the yoni animal of the Moon's and Lagna's nakshatras in the inspector overview, and a yoni koota score (0 to 4, with friend and enemy animals) on the Synastry tab.
- Across systems (Jyotish tab): for each planet and point, which techniques name it (atmakaraka, ishta seat and its aspects, 5th house, chart ruler, period lords now, Kalanala points, gandanta, chakra, angles, aspect figures, galactic conjunctions), with a count. Labelled this tool's interpretation.

AI reading providers (Nevae):
- New providers beside Anthropic and OpenRouter: Groq, Google Gemini (AI Studio key, OpenAI-compatible endpoint), OVHcloud AI Endpoints (works without a key on its anonymous tier), Cloudflare Workers AI, and Custom (any OpenAI-compatible base URL, model and key).
- For Groq, Gemini, OVHcloud and Custom the model is picked from a list loaded from the provider's /models endpoint; if that call fails, a model name can be typed. Custom loads its list only when "Load model list" is pressed, so a typed address never gets the key before the reader asks for it.
- Each provider has one line on its free limits and on whether it may keep prompts or train on them, as its own pages state them (December 2026).
- Cloudflare's API refuses requests from web pages (CORS), so its line says so and it cannot be used from the page; a Worker or AI Gateway that allows browser requests can be entered under Custom.
- "Remember the key" stays unticked until a key is remembered. The scrub and the note on what is sent are unchanged.

Selection bar, ported from the plain orrery:
- A selected card (a point, house, aspect or ring entry) carries a "Back to <tab>" button when it was opened from another tab, and a Close button that returns to the chart overview. Back restores the tab and the scroll position. With the keyboard, Enter or Space on a row lands on the card's Back button, else its Close button.

Fix:
- A birth time that happens twice on the clock night of a DST fall-back (Berlin 02:30 on 2024-10-27, Sydney 02:30 on 2024-04-07) now resolves to the first occurrence, as the form says; east of UTC it used to pick the second. New York was already right. The plain orrery page has the same fix.

## 4.43+mazalot.1
Mazalot's build of Nevae's 4.43. The `+mazalot.N` suffix marks changes made in this repository, so her own numbering stays hers.
- Browser storage moved from the `orrery.` prefix to `natal-orrery.` (theme bootstrap included), so this page and Mazalot's older `orrery/` page no longer read each other's saved data on the same origin. Charts saved under the old prefix are not copied across. (Nevae, #51)
- Both footers link the page's source (AGPL-3.0-only). (Nevae, #51)
- AI reading: the scrubber also withholds the synastry or composite partner's name, place, date, time and zone, and every written-out date (a solar return or progression date gives away the birthday). The note says planet positions are sent, and a remembered key carries a warning that it is stored unencrypted.
- Alfonsine parans: Behenian stars get their ✶ glyph again. The check read `pr.st`, a field parans do not have, so every star showed ✦.
- Unknown birth time: houses that came from the 12:00 chart are hidden everywhere the page still showed them. That covers a transit, progressed or solar-arc point's natal house, the inspector's "In this chart" card, the progressed Moon's natal house, and the rising sign named in the sidereal and divisional captions. Composite with no partner loaded no longer draws the 12:00 cusps on the wheel. Moving the age slider no longer draws a diamond in place of its note.
- Keyboard: every click target can be reached without a mouse. Table rows share one Tab stop per table, and the arrow keys, Home and End move between rows. Wheel points, houses and ring sectors take focus, and Enter or Space opens them as a click does. A focused target is ringed in gold.
- The AI note says the partner's data is withheld in composite as well as synastry, and that written-out dates show as [date withheld]. The scrub no longer changes the chosen partner or computes the partner's chart, and it withholds the partner's record even when that chart cannot be computed; it reads the partner through the same pick the relationship layers show (review of #53 and #61).
- The lunar mansion card names its source, as the decan card does: Agrippa's Three Books II.33 and II.46 (credit suggested by Nevae, #48).
- Contrast: the 3D view keeps its dark sky in the light theme, where its labels had fallen to about 1.2:1. Astrocartography lines and labels are mixed toward black in the light theme and toward white in the dark one, so every line meets 3:1 on sea and land, and labels carry a halo in the panel colour.
- Public chart export carries no name and no notes, matching public mode, which hides every note on screen; its file is named `chart-public.orrery.json`, the same for every chart, so nothing in a public file names its chart. Before, it kept the name and every note not marked sealed or private. Export Full Backup JSON still keeps everything.

## 4.43
- Phone layout: tabs in a three-column grid, full-width view switch, wrapping chips, text at least 12 px, dense chakra drawings scroll sideways.

## 4.42
- AI reading: provider switch between Anthropic and OpenRouter, each with its own key and model setting.

## 4.41
- Simple / Advanced switch now hides every advanced panel in Simple mode. Public mode hides chart notes, the devata map and its extended reading.
- Data tables moved to `src/data/`; the page is built from `src/` by `build.mjs`.

## 4.39 – 4.40
- Every Method note ends with a tagged source (classical text, modern author, software convention, this tool's interpretation).
- Orrery 3D caption names the moment shown.
- Tree of Life: optional Black Moon beside Yesod (default) or Malkuth.

## 4.32 – 4.38
- Timing: Zodiacal Releasing, Chara dasha, muhurta (Tara bala, Chandrabala, night planetary hours).
- Your layer: eclipse hit scanner, Tree of Life (Sefirot and Qliphothic views from standard correspondences).
- Decans with upright tarot meanings; SVG / PNG export of the wheel and diamond.

## 4.24 – 4.31
- Bundled fonts; Simple / Advanced switch.
- Optional asteroid file (Chiron, 1181 Lilith, 4227 Kaali, 100 Hekate), kept separate under `optional/`; asteroids on the wheels and in Orrery 3D, hidden with a note outside 1800–2099.
- BYOK AI reading that never sends birth data.
- Astrocartography (MC/IC/AS/DS lines).

## 4.18 – 4.23
- Pro math tab: midpoints, 90° dial, harmonics, lots, parans, returns, primary directions.
- Ishta-devata panel rules, Kota chakra (Jagannatha Hora layout), Vainasika as the 23rd star.

## 4.3 – 4.17
- Jyotish tab: Sudarsana chakra with agreement highlight, Ashtakavarga, Sarvatobhadra, Kota chakra, arudhas and special lagnas, Saturn timeline, Shoola / Kalanala as Kali's trident, Tripataki year chart.
- Your layer: gana counts, gandanta knots, ishta-devata seat, transit flags for Saturn and the nodes.

## 4.2
- Layer summaries and serpent-band labels use Shakta glosses.

## 4.1
- Synastry and composite labels, glyph spreading, full Shakta layer with the 16 Nityas, per-chart threads, dual rings.
