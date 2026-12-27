# Where does a new thing go?

*The page is moving, one step at a time, to four places: Chart, Timing, Together and Library. The Layer, Date and Display buttons over the wheel are in, and so is the Library: a tab that lists every tool. One row of pins and recent tools is on every tab, and it takes its names from the same rows. Until the places themselves arrive, a new tool goes in the tab that fits it now, and its Library row says where it will live.*

The app now holds about a hundred tools, and it works because each has one plain line and one home. These notes are a shared way to keep that true as it grows. Most of this is already how the app is built: the plain lines, the method notes, the labels and Find all exist.

**The one test: write its Library row first.** Before building, write the row a reader would see:

> name · one plain line · tradition · the question it answers (this chart, when, or these people) · Simple or Advanced

If the row can be written, it has answered everything:
- The question is the place: Chart, Timing or Together.
- The tradition is the heading it sits under, and the switch that hides it.
- It displaces nothing. It takes one row in a list.
- It starts in Advanced. If it belongs in Simple, name the Simple row it swaps with, so the Simple lists stay short.
- If it draws on the wheel, the drawing is a switch inside Layer or Display, and the tool carries an "On the wheel" button.

If the row is hard to write, the feature is probably two things. Write two rows.

**Two examples from what exists.**
- *Muhurta.* "Muhurta: choosing a night · compares the coming nights with this chart's birth star and Moon sign · Vedic · when · Simple." So it lives in Timing under Choose or ask, next to the Western way of choosing a moment. Today it is the fourth part of Moon & hours, where few will find it.
- *Lots.* Two rows. The table: "Lots · turns three places in the chart into one point for a matter such as fortune or love · Western · this chart · Advanced", in Chart under Western. The marks on the wheel: a switch in Display under Points. The table has an "On the wheel" button, so nobody needs to know these are two things.

**What every new panel carries.**
- One plain line at the top, in everyday words.
- Its source at the foot: which text or author the method follows.
- A label when it could not be checked against a second source, or when it is this tool's own reading, in words, as the panels do now.
- A row in `src/app/tools.js`, under its place and heading: its name, its plain line and the words a person would type for it. Find and the Library both read that row, and a test fails if a panel has none.
- Its tradition and its level, so the switches and the lists handle it without extra work.

**Things we agree not to add.** A new button in the top bar. A new control above the wheel. A second way to pick the same thing (one partner picker, one date). A tool that can only be reached by scrolling past another tool.

**When something does not fit.** If a feature answers none of the three questions, that is worth a conversation before building, because it may mean a fifth place. That should be rare and decided together.

