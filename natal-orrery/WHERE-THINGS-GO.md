# Where does a new thing go?

*The page has four places: Chart, Timing, Together and Library, each with its list of tools. A new tool gets its Library row in `src/app/tools.js` and its place in the list of one place in `src/app/places.js`; `browser/places.spec.mjs` fails if a panel has none. The old row of tabs can still be chosen in the ⋯ menu for one release, so for now a new tool also needs a tab that fits it.*

The app now holds about a hundred tools, and it works because each has one plain line and one home. These notes are a shared way to keep that true as it grows. Most of this is already how the app is built: the plain lines, the method notes, the labels and Find all exist.

**The one test: write its Library row first.** Before building, write the row a reader would see:

> name · one plain line · tradition · the question it answers (this chart, when, or these people) · Simple or Advanced

The Library is the searchable list of every tool; "its Library row" is its line there. In the code, a row of `src/app/tools.js` is `[where, name, plain line, search words, needs]`, where `where` is `tab:panel`, under its place and heading.

If the row can be written, it has answered everything:
- The question is the place: Chart, Timing or Together.
- The tradition is the switch that hides it. In Chart it is also the heading it sits under; in Timing and Together the headings are topics.
- It displaces nothing. It takes one row in a list.
- It starts in Advanced. If it belongs in Simple, name the Simple row it swaps with, so the Simple lists stay short. (The Simple lists are `SYS_SIMPLE` in `src/app/systems.js`, `WX_SIMPLE` in `src/western/western-tab.js` and, for Timing, the `needs` of its row or `TIMING_NEED`.)
- If it draws on the wheel, the drawing is a switch inside Layer or Display (two of the buttons over the wheel), and the tool carries buttons after the words "On the wheel" (`wheelBtns` in `src/app/show-wheel.js`); a dated row carries "Show on wheel" (`dayBtn`, or `fromCell` for the start of a period).

If the row is hard to write, the feature is probably two things. Write two rows.

**Two examples from what exists.**
- *Muhurta.* "Muhurta: choosing a night · compares the coming nights with this chart's birth star and Moon sign · Vedic · when · Simple." So it lives in Timing under Choose or ask, next to the Western way of choosing a moment. (In the old tabs it is still inside Moon & hours.)
- *Lots.* Two rows. The table: "Lots · turns three places in the chart into one point for a matter such as fortune or love · Western · this chart · Advanced", in Chart under Western. The marks on the wheel: a switch in Display under Points. The table should offer a "Show on the wheel" button, so nobody needs to know these are two things; it has none yet.

**What every new panel carries.**
- One plain line at the top, in everyday words.
- Its source at the foot: which text or author the method follows.
- A label when it could not be checked against a second source, or when it is this tool's own reading, in words, as the panels do now.
- A row in `src/app/tools.js`, under its place and heading: its name, its plain line and the words a person would type for it. Find and the Library both read that row, and a test fails if a panel has none.
- Its tradition and its level, so the switches and the lists handle it without extra work.
- What it does in Public mode. Public mode hides only what names or places a person: the chart's name (a chart reads "Chart n", through `chartName`), the birthplace, home, coordinates, time zone, private notes, and any value that gives the latitude or the zone back (sunrise and sunset times, rising times, distance from the birth latitude). Nothing is hidden for its subject.

**Things we agree not to add.** A new button in the top bar. A new control above the wheel. A second way to pick the same thing (one control for the second person, one for the date). A tool that can only be reached by scrolling past another tool. A list that gives the marks on the wheel full-size rows, as under the wheel for the bright stars, is a way in for people who cannot hit the marks, not a second way to pick.

**When something does not fit.** If a feature answers none of the three questions, that is worth a conversation before building, because it may mean a fifth place. That should be rare and decided together.

