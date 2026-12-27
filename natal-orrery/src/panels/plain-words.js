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
  bazi: 'The birth hour, day, month and year as four pairs of Chinese signs.', tibet: 'The birth year by the Tibetan elements, compared with the present year.', maya: 'The birth day in the Maya calendars.',
  manazil: 'Shows which of the 28 Arabic stations of the Moon each planet stands in.', egdecans: 'Shows which ten-day star of ancient Egypt each planet falls under.', mulapin: 'Sorts the planets into the three sky paths of Babylonia, by how far north or south they stand.', xiu: 'Shows which of the 28 Chinese lodges each planet stands in.',
  wxdates: 'Gives the dates on which the planets touch the places in this chart.', wxdign: 'Shows how much at home each planet is where it stands, and who hosts it.', wxcond: 'Shows what helps or holds back each planet beside its sign.', wxmoon: 'Follows the inner Moon through her phases, one round in about thirty years.', wxprog: 'Reads the days and months after birth as a picture of the years of life.', wxbound: 'Names the planet in charge of each stretch of years, as the rising degree moves on.', wxdec: 'Divides life into parts of ten years and nine months, one planet to each.', wxpoint: 'Finds two more sensitive points made by the horizon.', wxstar: 'Shows which stars came back into the night sky, or left it, around the birth.', wxhor: 'Reads the sky at the moment a question is asked.', wxelect: 'Looks through the next two weeks for good moments to begin something.', prashna: 'Reads the sky at the moment a question is asked, in the Indian way.',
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
  library: 'Every tool in one list, with a line on what it does. Press a name to open it.'
};
const PLAIN_TIMING = { now: () => sysOn('vedic', 'adv') || sysOn('west', 'adv') ? 'Shows what is running now and what changes next.' : 'Shows what is running now.', periods: () => sysOn('vedic', 'adv') ? 'Lists the chapters of life by three Vedic ways of dividing it, with dates.' : 'Lists the chapters of life, with dates.', wperiods: 'Lists the chapters of life by the Western and Persian time lords, with dates.', moon: 'Shows who rules each hour of the day, and what the Moon does through the month.', slow: 'Draws the slow planets across the months ahead, and the inner Moon that takes about 27 years to go round.' };
const withPlainTab = (html, k) => { const p = k === 'timing' ? PLAIN_TIMING[timingGroup()] : PLAIN_TAB[k], t = typeof p === 'function' ? p() : p; return t ? html.replace('</h3>', `</h3><p class="plainline"><b>In plain words:</b> ${esc(t)}</p>`) : html; };
// ---------- pins: a star on each panel, and a row of the starred ones above the tabs that have panels ----------
const PIN_TABS = { jyotish: [() => subsShown('jyotish', JY_SUBS), 'jsub'], yours: [() => subsShown('yours', YL_SUBS), 'ysub'], pro: [() => PRO_SUBS, null], world: [() => subsShown('world', WS_SUBS), null], western: [() => wxSubs(), null], timing: [() => timingGroups(), null] };
let PINS = store.get('pins', []); if (!Array.isArray(PINS)) PINS = [];
const pinSub = tab => tab === 'jyotish' ? subPick('jyotish', JY_SUBS, S.jsub) : tab === 'yours' ? subPick('yours', YL_SUBS, S.ysub) : tab === 'pro' ? (PRO_SUBS.some(x => x[0] === PRO.sub) ? PRO.sub : 'mid') : tab === 'world' ? subPick('world', WS_SUBS, WSUB) : tab === 'western' ? wxSub() : tab === 'timing' ? timingGroup() : null;
const pinName = p => { const [t, k] = p.split(':'), T = PIN_TABS[t], x = T && T[0]().find(q => q[0] === k); return x ? (t === 'timing' ? 'Timing: ' + x[1] : x[1]) : null; };
function pinRow() { // the starred panels this mode can open, then a star for the panel on show
  const here = PIN_TABS[S.tab] ? `${S.tab}:${pinSub(S.tab)}` : null, vis = visibleTabs().map(t => t[0]), L = PINS.filter(p => pinName(p) && vis.includes(p.split(':')[0]));
  if (!here && !L.length) return '';
  const on = here && PINS.includes(here);
  return `<div class="pinrow" role="group" aria-label="Pinned panels">${here ? `<button type="button" class="chip pinstar ${on ? 'on' : ''}" data-pinset="${here}" aria-pressed="${!!on}" title="${on ? 'Take this panel off the row' : 'Keep this panel in the row here'}">${on ? '★ Pinned' : '☆ Pin this panel'}</button>` : ''}${L.map(p => `<button type="button" class="chip ${p === here ? 'on' : ''}" data-pin="${p}" ${p === here ? 'aria-current="true"' : ''}>${esc(pinName(p))}</button>`).join('')}</div>`;
}
document.addEventListener('click', ev => {
  const a = ev.target.closest && ev.target.closest('[data-pinset]'), b = ev.target.closest && ev.target.closest('[data-pin]');
  if (a) { const p = a.dataset.pinset; PINS = PINS.includes(p) ? PINS.filter(x => x !== p) : PINS.concat(p); store.set('pins', PINS); REFOCUS = KEEP = '[data-pinset]'; render(); }
  else if (b) { const [t, k] = b.dataset.pin.split(':'); S.tab = t; S.back = null; if (t === 'jyotish') S.jsub = k; else if (t === 'yours') S.ysub = k; else if (t === 'pro') { PRO.sub = k; proSave(); } else if (t === 'world') WSUB = k; else if (t === 'western') { V5.wxSub = k; v5Save(); } else { V5.tgroup = k; v5Save(); } REFOCUS = KEEP = `[data-pin="${b.dataset.pin}"]`; render(); }
});
