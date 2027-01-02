// ---------- one everyday line at the top of each panel, before the technical text ----------
const PLAIN = {
  trident: 'Counts the stars out from a planet along the prongs of a trident, to show which ones cut and which protect.',
  ayurdaya: 'The old ways of reckoning a span of life. They disagree with one another, and none of them is a forecast.',
  sudarsana: 'Looks at the chart from three starting points at once, and shows which planets do well or badly from all three.',
  ashtaka: 'Counts how much support each sign gets. A sign with many points carries its planets easily.',
  sbc: 'Shows which of today\'s planets are touching the sensitive stars of this chart.',
  kota: 'Draws the birth star as a fort, and shows which planets are inside, outside or at the walls today.',
  arudha: 'Shows how each part of life looks from the outside, which can differ from how it is.',
  saturn: 'Marks when Saturn passes the places in this chart where he is felt most.',
  tripataki: 'Reads one year of life from which planets strike the Moon and the rising sign.',
  yogas: 'Lists the named planet patterns in this chart, and says why each one counts or does not.',
  argala: 'Shows who has a hand in each part of life, and who holds them back.',
  release: 'Lists the old signs of release from rebirth, one at a time, without adding them into a verdict.',
  hold: 'Asks which deity claims this chart, and how close the two stand.',
  natures: 'Says which planets help and which trouble this rising sign, and at what age each one ripens.',
  panchanga: 'The five parts of the birth day in the Indian calendar.',
  shadbala: 'Measures how strong each planet is, by six tests.',
  varsha: 'A chart for one year of life, from the moment the Sun comes back to its birth place.',
  tithipravesha: 'A birthday chart by the Moon, from the day she stands as far from the Sun as she did at birth.',
  adhana: 'Works back from birth to an estimated moment of conception.',
  kalachakra: 'A way of dividing life into periods ruled by signs, from the birth star.',
  dashas: 'The other ways of dividing a life into chapters, some of which open only for certain charts.',
  ayanamsa: 'Compares where different schools start the zodiac, and what would change in this chart.',
  cooc: 'Shows how often two planets meet in the same sign across the divisional charts.',
  points: 'Finds the shadow points of the day of birth, and ranks the planets by how far along their signs they are.',
  sahams: 'Turns three places in the chart into one sensitive spot for each matter of life.',
  directions: 'Lays the stars out on the eight directions around the birth Sun, with the guardian of each.',
  vpair: 'Puts two divisional charts in one square, so you can see what stays and what moves.',
  chakra: 'Places the birth letters and planets on the lotuses of the body.',
  tally: 'Counts how many separate methods point the same way.',
  doshas: 'Lists the strains the tradition watches for, with what lifts them.',
  gana: 'Counts how many of the chart\'s stars belong to the gods, to people and to the rakshasas.',
  knots: 'Finds planets near the three joints where a water sign meets a fire sign.',
  ishta: 'Finds the deity the chart leans toward, from the soul planet.',
  flags: 'Lists the coming days when slow planets touch the sensitive stars.',
  eclipses: 'Shows which eclipses fall on places in this chart.',
  qliph: 'Puts each planet in its sphere on the Tree and draws the aspects as lines between them.',
  gates: 'Follows Inanna through seven gates, with one planet at each.',
  chakras: 'Places the planets on the chakras of the body.',
  mid: 'Finds the halfway point between each pair of planets, and what stands on it.',
  dial: 'Folds the circle into quarters so that hard aspects line up as one point.',
  harm: 'Multiplies the chart to bring out one kind of aspect at a time.',
  lots: 'Turns three places in the chart into one point for a matter such as fortune or love.',
  parans: 'Shows which stars and planets cross the horizon or the meridian together.',
  returns: 'Lists when each planet comes back to its birth place.',
  primary: 'Turns the sky after birth to time events, about one degree for each year.',
  ast: 'Places Chiron and some asteroids in the chart.',
  acg: 'Shows where on Earth each planet was rising, setting or overhead at birth.',
  bazi: 'The birth hour, day, month and year as four pairs of Chinese signs.', baziyear: 'Compares your four pillars with the running BaZi year and solar month: harmonies, clashes, harms, punishments, Ten Gods, empty branches, Tai Sui and completion dates.', bazitogether: 'Sets two or more people\'s BaZi four pillars beside the running year and solar month, with Day Master links, Tai Sui checks, pairwise contacts and joint triad completions.', tibet: 'The birth year by the Tibetan elements, compared with the present year.', maya: 'The birth day in the Maya calendars.',
  manazil: 'Shows which of the 28 Arabic stations of the Moon each planet stands in.', egdecans: 'Shows which ten-day star of ancient Egypt each planet falls under.', mulapin: 'Sorts the planets into the three sky paths of Babylonia, by how far north or south they stand.', xiu: 'Shows which of the 28 Chinese lodges each planet stands in.',
  wxdates: 'Gives the dates on which the planets touch the places in this chart.', wxdign: 'Shows how much at home each planet is where it stands, and who hosts it.', wxcond: 'Shows what helps or holds back each planet beside its sign.', wxmoon: 'Follows the inner Moon through her phases, one round in about thirty years.', wxprog: 'Reads the days and months after birth as a picture of the years of life.', wxbound: 'Names the planet in charge of each stretch of years, as the rising degree moves on.', wxdec: 'Divides life into parts of ten years and nine months, one planet to each.', wxpoint: 'Finds two more sensitive points made by the horizon.', wxstar: 'Shows which stars came back into the night sky, or left it, around the birth.', wxhor: 'Reads the sky at the moment a question is asked.', wxelect: 'Looks through the next two weeks for good moments to begin something.', prashna: 'Reads the sky at the moment a question is asked, in the Indian way.',
  wxarc: 'Moves the whole chart by as far as the inner Moon has gone since birth, and gives the dates that follow.',
  wxconv: 'Reads the days before birth, backward, for the years after it.',
  wxquot: 'Shows which planet the rising degree and the Midheaven are passing, on a wheel that turns once a year.',
  wxkin: 'Casts a chart for each month\'s meeting of the Moon in the sky with the progressed Moon.',
  wxbalb: 'Divides life among the seven planets, and shortens the share of those far from where they are strongest.',
  wxhuber: 'Follows one point round the houses, six years to each, and says what it touches.',
  wxvenus: 'Lists the eight-year rounds in which Venus comes back to her birth place.',
  wxdeg: 'Reads the exact degree of each planet in three ways.',
  wxhelio: 'Shows the planets as they stood round the Sun at birth.',
  wxlocal: 'Tells which way to face to find each planet from the birthplace.',
  wxport: 'Casts a chart for one planet or point, from the first time the Sun reached its place.',
  wxtrip: 'Names the planets that rule the earlier and the later part of life, and the one that helps in both.',
  wxdoors: 'Shows what stands in the places the Greeks gave to death and what follows it.',
  bmclock: 'Gives the dates on which the Black Moon returns to her birth place or stands across from it.',
  bhrigu: 'Finds the halfway point of Rahu and the Moon, and what will pass over it.',
  kakshya: 'Shows in which weeks Saturn or Jupiter gives what the chart promises.',
  badhaka: 'Names the house the tradition says stands in the way of this rising sign, and its lord.',
  pushkara: 'Finds the planets that stand in a nourishing part of their sign.',
  joined: 'Lists who joins Jupiter, Venus and Saturn, with no houses.',
  loka: 'Gives what two old textbooks say of where a soul goes next, and one of them of where it came from.',
  avastha: 'Tells how old each planet is, whether it is awake, what mood it is in and what it is doing.',
  curses: 'Looks for the marks of a curse carried over from a past birth, by a chapter of Parashara.',
  junction: 'Tells whether the birth fell in the minutes where one cycle ends and the next begins.',
  karma: 'Finds which chapter of an old book on past lives belongs to the quarter of the Moon\'s star, and retells what the book says behind a warning.',
  starmyths: 'Tells one short story for each of the 27 birth stars through the Devi, marking which come from traditional sources and which are our own tellings.',
  pakshi: 'Finds the birth bird, and the hours of the day in which it is strong.',
  mahabote: 'Reads the weekday and year of birth the Burmese way.',
  ninestar: 'Gives the three stars of a birth in the Japanese count, and where the first one sits this year.',
  scrolls: 'Reads two texts from the Dead Sea caves: the parts of light, and the Moon\'s sign by the day.',
  solomon: 'Names the demon of the decan in which each planet stands, from the Testament of Solomon.',
  goetia: 'Names the spirits of the Goetia that hold the decan in which each planet stands.',
  ziqpu: 'Shows which star of the Babylonian list was nearest its highest point at birth.',
  mandaean: 'Finds the birth sign as the Mandaeans count it, by month and hour.',
  ziwei: 'Places the Purple Star and its court in twelve palaces of life, by the lunar birthday.',
  hebrew: 'The birth date in the Hebrew calendar, with the letters and readings tied to it.', babylon: 'The chart as a scribe of Babylon might have written it.', persia: 'The birth day in the Zoroastrian calendar, and the planets the Persian astrologers would have watched.'
};
// goes under the title of the panel's first box
const withPlain = (html, k) => PLAIN[k] ? html.replace('</h3>', `</h3><p class="plainline"><b>In plain words:</b> ${esc(PLAIN[k])}</p>`) : html;
// the main tabs that have no panels of their own to choose from
const PLAIN_TAB = {
  summary: 'The whole chart on one page, with links to the parts that go deeper.',
  inspect: 'Tells you about whatever you press on the wheel. With nothing pressed, it gives the chart in short.',
  positions: 'Lists where everything stands, by sign, house and star.',
  aspects: 'Lists which planets are at a telling angle to each other, closest first.',
  synastry: 'Sets this chart beside another, and shows where the two touch.',
  threads: 'Follows one theme at a time through the whole chart.',
  alfonsine: 'Shows which fixed stars stand beside the planets, from the star list of King Alfonso.',
  reading: 'Puts the chart into sentences.',
  notime: 'Shows what stays true all day without a birth time, what changes during the day, and what needs a time.',
  library: 'Every tool in one list, with a line on what it does. Press a name to open it.'
};
const PLAIN_TIMING = { now: () => sysOn('vedic', 'adv') || sysOn('west', 'adv') ? 'Shows what is running now and what changes next.' : 'Shows what is running now.', periods: () => sysOn('vedic', 'adv') ? 'Lists the chapters of life by three Vedic ways of dividing it, with dates.' : 'Lists the chapters of life, with dates.', wperiods: 'Lists the chapters of life by the Western and Persian time lords, with dates.', moon: 'Shows who rules each hour of the day, and what the Moon does through the month.', slow: 'Draws the slow planets across the months ahead, and the inner Moon that takes about 27 years to go round.' };
const withPlainTab = (html, k) => { const here = pinHere() || '', tool = here.includes('#') && toolList().find(e => e.id === here), p = tool ? tool.line : k === 'timing' ? PLAIN_TIMING[timingGroup()] : PLAIN_TAB[k], t = typeof p === 'function' ? p() : p; return t ? html.replace('</h3>', `</h3><p class="plainline"><b>In plain words:</b> ${esc(t)}</p>`) : html; };
// ---------- pins: a star on each panel, and one row on every tab with the starred ones and the last few opened ----------
// A pin is the id of an entry of findIndex(): 'tab', 'tab:panel', 'dasha:key' or 'layer:key'.
const pinIds = k => { const L = store.get(k, []); return Array.isArray(L) ? L.filter(x => typeof x === 'string') : []; };
let PINS = pinIds('pins'), RECENT = pinIds('recent');
// the panel open inside a tab, null for a tab that has none
const pinSub = tab => tab === 'jyotish' ? subPick('jyotish', JY_SUBS, S.jsub) : tab === 'yours' ? subPick('yours', YL_SUBS, S.ysub) : tab === 'pro' ? (PRO_SUBS.some(x => x[0] === PRO.sub) ? PRO.sub : 'mid') : tab === 'world' ? subPick('world', WS_SUBS, WSUB) : tab === 'western' ? wxSub() : tab === 'timing' ? timingGroup() : tab === 'alfonsine' ? alfSub() : tab === 'reading' ? readingSub() : null;
// what is open now; Start here and the Library lead to the tools and are none themselves
function pinHere() {
  if (['guide', 'library'].includes(S.tab)) return null;
  const k = pinSub(S.tab); if (k === 'dashas' && dxInfo(V5.dxSel)) return 'dasha:' + V5.dxSel;
  const id = k ? `${S.tab}:${k}` : S.tab, part = partOf(id);
  return part ? `${id}#${part}` : id;
}
// the Inspector opens at every press on the wheel, so it would always be among the last ones
const recentWith = here => !here || here === 'inspect' ? RECENT : [here].concat(RECENT.filter(x => x !== here)).slice(0, 12);
const pinStar = (id, what) => { const on = PINS.includes(id); return `<button type="button" class="chip pinstar ${on ? 'on' : ''}" data-pinset="${esc(id)}" aria-pressed="${on}" title="${on ? `Take this ${what} off the row of pins` : `Keep this ${what} in the row of pins`}">${on ? '★ Pinned' : `☆ Pin this ${what}`}</button>`; };
// The recent tools on show keep their order while they are pressed: the open one is only lit. In the four places a tool that is not among
// them joins at the end, and the one unused for longest leaves; over the old tabs it comes in at the front.
let SHOWN = null, SHOWN_IN = '';
function recentShown(here, known) {
  const at = inPlaces() ? 'places' : 'tabs', own = SHOWN && SHOWN_IN === at ? SHOWN : null, open = here && here !== 'inspect' && !PINS.includes(here) ? here : null;
  const newest = L => known(L.filter(x => !PINS.includes(x))).slice(0, 4).map(e => e.id);
  if (at === 'tabs') return [at, own && (!open || own.includes(open)) ? own : newest(recentWith(here))];
  const ids = own ? own.slice() : newest(RECENT).reverse(), age = x => (RECENT.indexOf(x) + 1 || 99);
  if (open && !ids.includes(open) && known([open]).length) { ids.push(open); if (ids.length > 4) { const old = ids.slice(0, -1).sort((a, b) => age(b) - age(a))[0]; ids.splice(ids.indexOf(old), 1); } }
  return [at, ids];
}
// part: 'pins' or 'recent' for one of the two alone, as the lists of the four places have them; else both in one row
function pinRow(index = findIndex(), star = true, part = '') {
  const here = pinHere(), all = index;
  // left out: what this chart or version does not have, and what would have to turn a system on first
  const known = ids => ids.map(id => all.find(e => e.id === id)).filter(e => e && !findTurnsOn(e));
  const chip = (e, mark) => { const l = e.id.startsWith('layer:') && e.id.slice(6), off = l && TU_OFF(l), on = l ? l === S.layer : e.id === here, from = l && LAYERS[l] && VARGA_FROM[LAYERS[l].from]; return `<button type="button" class="chip ${on ? 'on' : ''}${off ? ' off' : ''}" data-pin="${esc(e.id)}" ${on ? 'aria-current="true"' : ''}${off ? 'aria-disabled="true" title="Needs the birth time"' : ''}>${mark}${e.where === 'Timing' ? 'Timing: ' : ''}${esc(e.label)}${from ? ` (${from[3]})` : ''}${off ? ' (needs time)' : ''}</button>`; };
  const P = part === 'recent' ? [] : known(PINS), [at, ids] = recentShown(here, known), L = part === 'pins' ? [] : known(ids.filter(x => !PINS.includes(x)));
  // noted once the press is over, so the panels that Find passes on its way are not counted
  if (part !== 'pins') queueMicrotask(() => { SHOWN = ids; SHOWN_IN = at; const r = recentWith(CUR && !S.form ? pinHere() : null); if (r.join() !== RECENT.join()) store.set('recent', RECENT = r); });
  const recent = L.some(e => e.id !== here) ? `<span class="lab">Recent</span>${L.map(e => chip(e, '')).join('')}` : '';
  return (star && here) || P.length || recent ? `<div class="pinrow${part === 'recent' ? ' recent' : ''}" role="group" aria-label="${{ pins: 'Pinned tools', recent: 'Recent tools' }[part] || 'Pinned and recent tools'}">${star && here ? pinStar(here, here.startsWith('dasha:') ? 'dasha' : 'panel') : ''}${P.map(e => chip(e, '<span aria-hidden="true">★ </span>')).join('')}${recent}</div>` : '';
}
function pinOpen(id) {
  const [main, part] = id.split('#'), [t, k] = main.split(':'); S.msg = '';
  if (t === 'layer') { if (TU_OFF(k)) S.msg = 'That chart needs the birth time. Press Edit to add it.'; else { S.layer = k; S.sel = null; } return; }
  setPart(main, part);
  S.back = null; S.tab = t === 'dasha' ? 'jyotish' : t;
  if (!k) return; // a tab by itself keeps the panel it had open
  if (t === 'dasha') { S.jsub = 'dashas'; V5.dxSel = k; v5Save(); }
  else if (t === 'jyotish') { S.jsub = k; if (k === 'dashas') { V5.dxSel = 'now'; v5Save(); } }
  else if (t === 'yours') S.ysub = k;
  else if (t === 'pro') { PRO.sub = k; proSave(); }
  else if (t === 'world') { WSUB = k; store.set('wsub', k); }
  else if (t === 'western') { V5.wxSub = k; v5Save(); }
  else if (t === 'timing') { V5.tgroup = k; v5Save(); }
  else if (t === 'alfonsine') { S.alfSub = k; S.alfZone = ''; S.alfQ = ''; }
  else if (t === 'reading') S.rsub = k;
}
document.addEventListener('click', ev => {
  const t = ev.target.closest && ev.target.closest('[data-pinset],[data-pin]'); if (!t) return;
  const set = t.dataset.pinset, id = set || t.dataset.pin;
  if (set) { PINS = PINS.includes(id) ? PINS.filter(x => x !== id) : PINS.concat(id); store.set('pins', PINS); } else { if (id.startsWith('layer:')) wheelShow(); pinOpen(id); persist(); }
  REFOCUS = KEEP = `[data-${set ? 'pinset' : 'pin'}="${CSS.escape(id)}"]`; render();
  const a = document.activeElement; if (a && a.closest('.pinrow')) a.scrollIntoView({ block: 'nearest', inline: 'nearest' }); // the row scrolls sideways, and a render starts it at its left end
  if (!set && inPlaces() && !ev.detail && !id.startsWith('layer:')) headFocus();
  if (!set && id.startsWith('layer:') && MOB()) document.querySelector('.wheelwrap').scrollIntoView({ block: 'start' }); // on a phone the wheel is above the row
});
