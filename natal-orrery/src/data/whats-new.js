// Curated list of visitor-visible changes for the "What's new" view.
// Months are newest first, dated from git tags (natal-orrery-v*). Small fixes and behind-the-scenes work are left out.
// No living or private people's names or chart data; public historical authors of traditional systems (e.g. Ptolemy, Dorotheus, Vilna Gaon) are fine.
// Every new release version goes either in `months` (under its month) or in `quiet` (when nothing is visitor-visible); check/static.js enforces this.
const WHATS_NEW = {
  quiet: [],
  months: [
    {
      month: 'January 2027',
      entries: [
        { v: '1.29.0', items: [['What\'s new', 'Press the version number at the top of the page, or the What\'s new button in the Library, to read a plain-language list of recent additions.']] },
        { v: '1.28.0', items: [['Horary', 'Switching house systems now tells you right beside the buttons what moved for your question, and explains what each house system does.', 'adv']] },
        { v: '1.27.0', items: [['Without a birth time', 'A new panel under Basics spells out what holds all day without a birth time, what depends on the hour, and what needs a time.']] },
        { v: '1.26.0', items: [['Your chart, in plain words', 'Reading now opens with a short, plain-language reading of the whole chart, with notes on why it says each thing.']] },
        { v: '1.25.0', items: [['Get the asteroids', 'A one-press button loads Chiron, named asteroids and dwarf planets onto the wheel and into the panels without downloading a file by hand.']] },
        { v: '1.24.0', items: [['Folding tool list', 'On wider screens, folding the tool list beside the chart now slides smoothly without shifting the wheel.']] }
      ]
    },
    {
      month: 'December 2026',
      entries: [
        { v: '1.22.0', items: [['More Vedic and World panels', 'Added States of the planets, Curses of a past birth, Born on a junction, Past-life chapter, Mahabote, Nine Star Ki and The five birds.', 'adv']] },
        { v: '1.21.0', items: [
          ['What stands out', 'Overview now starts with up to five highlights of your chart, each linking straight to its panel.'],
          ['Group charts', 'Composite and Davison charts can now combine up to eight people at once.'],
          ['D32 divisional chart', 'Added a left-hand worship divisional chart alongside D20, marked as this page\'s own addition.', 'adv']
        ] },
        { v: '1.20.0', items: [['More timing and traditional tools', 'Added dozens of Western, Vedic and World panels — including lunar arc, converse progressions, local space, Zi Wei Dou Shu and Dead Sea Scrolls — plus Show on wheel buttons on period tables.', 'adv']] },
        { v: '1.19.0', items: [
          ['Four places layout', 'Tools are now grouped into Chart, Timing, Together and Library, with a searchable Library, pinned tools, three compact buttons above the wheel, and a monthly or yearly Sky Almanac.'],
          ['Tree of Life paths by sign', 'Paths on the Tree of Life can now be lit by signs as well as aspects, with Golden Dawn, Lurianic and Vilna Gaon layouts.', 'adv'],
          ['Older birth times', 'Births before 1970 and before standard time now use their own country\'s clock history and local solar time.']
        ] },
        { v: '1.18.0', items: [['Corrected Vedic results', 'Tightened Vedic positions so the annual chart\'s rising sign changed in about one chart in twenty, Vimshottari dasha dates moved by up to a few days, and Kalachakra dates all changed for a Moon in Revati.']] },
        { v: '1.17.0', items: [['Per-system switches', 'Western, Vedic, World and Your layer can each be set to Off, Simple or Advanced on their own.']] },
        { v: '1.16.0', items: [['Two Moons matching', 'Kuta matching adds a Two Moons only view without traditional marriage scoring, and an opening note on who the old system was built for.']] },
        { v: '1.15.0', items: [['Western section, Prashna and Davison', 'Added Western panels (Transit dates, Dignities, Condition and Progressed Moon, plus Horary and more in Advanced), Vedic Prashna, Kuta matching and the Davison midpoint chart.']] },
        { v: '1.14.0', items: [['49 more Vedic dashas', 'Added a side-by-side table of 49 conditional, sign, planet and rare Vedic period systems.', 'adv']] },
        { v: '1.12.0', items: [['Whose you are', 'A new Vedic panel asks six Shakta-lens questions about which deity claims a chart.', 'adv']] },
        { v: '1.11.0', items: [['Hyleg & kadkhuda', 'Added the classical length-of-life arithmetic of Ptolemy and Dorotheus under Timing, shown as historical arithmetic and not a forecast.', 'adv']] },
        { v: '1.10.0', items: [['House systems, ayanamsas and world calendars', 'Added page-wide choices of house system, ayanamsa and orbs, a Month of the Moon, Lunar returns, and Hebrew, Babylonian and Persian panels.']] },
        { v: '1.9.0', items: [['Hebrew names on the Tree of Life', 'The Tree of Life can now show sphere names in Hebrew with romanized readings.', 'adv']] },
        { v: '1.8.0', items: [['Mazalot Orrery', 'Renamed the page to Mazalot Orrery while keeping all saved charts and settings.']] },
        { v: '1.3.0', items: [['Named lunar mansion rings', 'The Stars & mansions thread now shows full names on both the 27 nakshatras and the 28 lunar mansions, with a choice of tropical or sidereal mansions.']] },
        { v: '1.1.0', items: [['True or mean lunar node', 'Switch the whole page between the true and mean lunar node under Positions.']] },
        { v: '1.0.0', items: [['First unified release', 'Combined the chart wheel, 3D sky views, Western, Vedic and World traditions, offline town search and private local storage into one self-contained page.']] }
      ]
    }
  ]
};
