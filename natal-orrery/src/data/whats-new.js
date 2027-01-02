// Curated list of visitor-visible changes for the "What's new" view.
// Entries are newest first, with `date` (YYYY-MM-DD) taken from git tags (natal-orrery-v*) in US Eastern time (America/New_York).
// Small fixes and behind-the-scenes work are left out.
// No living or private people's names or chart data; public historical authors of traditional systems (e.g. Ptolemy, Dorotheus, Vilna Gaon) are fine.
// The current release version goes either in `entries` (with `{ v, date, items }`) or in `quiet` (when nothing is visitor-visible); check/static.js enforces format, order, and uniqueness.
const WHATS_NEW = {
  quiet: [],
  entries: [
    { v: '1.35.0', date: '2027-01-02', items: [['D32 counting direction', 'Adds Standard (default), Inverted, Full Widdershins, and Custom four-element direction switches for the D32 chart, aligning the eight Matrikas order and saving the choice with the chart.', 'adv']] },
    { v: '1.34.0', date: '2027-01-02', items: [['Selena, Waldemath Dark Moon, and 15 selectable asteroids', 'Adds Selena (White Moon) and the Waldemath Dark Moon under Advanced overlays, plus Ceres, Pallas, Juno, Vesta, and Pholus with individual wheel toggles for all 15 loaded asteroids and dwarf planets.', 'adv']] },
    { v: '1.33.0', date: '2027-01-02', items: [['Pillars together', 'Compares BaZi four pillars for two to eight people beside the current solar year and month, showing Day Master links, Tai Sui checks, pairwise contacts, and joint triad completions.', 'adv']] },
    { v: '1.32.0', date: '2027-01-02', items: [['The year and your pillars', 'Compares your BaZi four pillars with the current solar year and month, showing Ten Gods, hidden stems, empty branches, Tai Sui notes, harmonies, clashes, harms, punishments, and completion dates.', 'adv']] },
    { v: '1.31.0', date: '2027-01-02', items: [['Star stories', 'A new Vedic panel tells one short story for each of the 27 birth stars through the Devi, marking 11 traditional retellings and 16 of our own tellings.', 'adv']] },
    { v: '1.30.0', date: '2027-01-02', items: [['Past-life chapter stories', 'All 108 chapters of the Karma Vipaka Samhita are now retold in plain English with nothing cut, framed as what the book says behind a short warning and kept closed until opened.', 'adv']] },
    { v: '1.29.0', date: '2027-01-01', items: [['What\'s new', 'Press the version number at the top of the page, or the What\'s new button in the Library, to read a plain-language list of recent additions.']] },
    { v: '1.28.0', date: '2027-01-01', items: [['Horary', 'Switching house systems now tells you right beside the buttons what moved for your question, and explains what each house system does.', 'adv']] },
    { v: '1.27.0', date: '2027-01-01', items: [['Without a birth time', 'A new panel under Basics spells out what holds all day without a birth time, what depends on the hour, and what needs a time.']] },
    { v: '1.26.0', date: '2027-01-01', items: [['Your chart, in plain words', 'Reading now opens with a short, plain-language reading of the whole chart, with notes on why it says each thing.']] },
    { v: '1.25.0', date: '2027-01-01', items: [['Get the asteroids', 'A one-press button loads Chiron, named asteroids and dwarf planets onto the wheel and into the panels without downloading a file by hand.']] },
    { v: '1.24.0', date: '2027-01-01', items: [['Folding tool list', 'On wider screens, folding the tool list beside the chart now slides smoothly without shifting the wheel.']] },
    { v: '1.22.0', date: '2026-12-30', items: [['More Vedic and World panels', 'Added States of the planets, Curses of a past birth, Born on a junction, Past-life chapter, Mahabote, Nine Star Ki and The five birds.', 'adv']] },
    { v: '1.21.0', date: '2026-12-30', items: [
      ['What stands out', 'Overview now starts with up to five highlights of your chart, each linking straight to its panel.'],
      ['Group charts', 'Composite and Davison charts can now combine up to eight people at once.'],
      ['D32 divisional chart', 'Added a left-hand worship divisional chart alongside D20, marked as this page\'s own addition.', 'adv']
    ] },
    { v: '1.20.0', date: '2026-12-29', items: [['More timing and traditional tools', 'Added dozens of Western, Vedic and World panels — including lunar arc, converse progressions, local space, Zi Wei Dou Shu and Dead Sea Scrolls — plus Show on wheel buttons on period tables.', 'adv']] },
    { v: '1.19.0', date: '2026-12-28', items: [
      ['Four places layout', 'Tools are now grouped into Chart, Timing, Together and Library, with a searchable Library, pinned tools, three compact buttons above the wheel, and a monthly or yearly Sky Almanac.'],
      ['Tree of Life paths by sign', 'Paths on the Tree of Life can now be lit by signs as well as aspects, with Golden Dawn, Lurianic and Vilna Gaon layouts.', 'adv'],
      ['Older birth times', 'Births before 1970 and before standard time now use their own country\'s clock history and local solar time.']
    ] },
    { v: '1.18.0', date: '2026-12-27', items: [['Corrected Vedic results', 'Tightened Vedic positions so the annual chart\'s rising sign changed in about one chart in twenty, Vimshottari dasha dates moved by up to a few days, and Kalachakra dates all changed for a Moon in Revati.']] },
    { v: '1.17.0', date: '2026-12-26', items: [['Per-system switches', 'Western, Vedic, World and Your layer can each be set to Off, Simple or Advanced on their own.']] },
    { v: '1.16.0', date: '2026-12-25', items: [['Two Moons matching', 'Kuta matching adds a Two Moons only view without traditional marriage scoring, and an opening note on who the old system was built for.']] },
    { v: '1.15.0', date: '2026-12-25', items: [['Western section, Prashna and Davison', 'Added Western panels (Transit dates, Dignities, Condition and Progressed Moon, plus Horary and more in Advanced), Vedic Prashna, Kuta matching and the Davison midpoint chart.']] },
    { v: '1.14.0', date: '2026-12-25', items: [['49 more Vedic dashas', 'Added a side-by-side table of 49 conditional, sign, planet and rare Vedic period systems.', 'adv']] },
    { v: '1.13.0', date: '2026-12-24', items: [['Example chart on the first screen', 'Added a short opening line explaining what the page draws and a button to try a made-up example chart right away.']] },
    { v: '1.12.0', date: '2026-12-24', items: [['Whose you are', 'A new Vedic panel asks six Shakta-lens questions about which deity claims a chart.', 'adv']] },
    { v: '1.11.0', date: '2026-12-24', items: [['Hyleg & kadkhuda', 'Added the classical length-of-life arithmetic of Ptolemy and Dorotheus under Timing, shown as historical arithmetic and not a forecast.', 'adv']] },
    { v: '1.10.0', date: '2026-12-24', items: [['House systems, ayanamsas and world calendars', 'Added page-wide choices of house system, ayanamsa and orbs, a Month of the Moon, Lunar returns, and Hebrew, Babylonian and Persian panels.']] },
    { v: '1.9.0', date: '2026-12-24', items: [['Hebrew names on the Tree of Life', 'The Tree of Life can now show sphere names in Hebrew with romanized readings.', 'adv']] },
    { v: '1.8.0', date: '2026-12-23', items: [['Mazalot Orrery', 'Renamed the page to Mazalot Orrery while keeping all saved charts and settings.']] },
    { v: '1.3.0', date: '2026-12-22', items: [['Named lunar mansion rings', 'The Stars & mansions thread now shows full names on both the 27 nakshatras and the 28 lunar mansions, with a choice of tropical or sidereal mansions.']] },
    { v: '1.1.0', date: '2026-12-22', items: [['True or mean lunar node', 'Switch the whole page between the true and mean lunar node under Positions.']] },
    { v: '1.0.0', date: '2026-12-22', items: [['First unified release', 'Combined the chart wheel, 3D sky views, Western, Vedic and World traditions, offline town search and private local storage into one self-contained page.']] }
  ]
};
