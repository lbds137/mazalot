// ---------- Your chart, in plain words (TASK-127) ----------
// A whole-chart reading in plain language: a short summary of the whole person, then the Sun, Moon and
// rising sign, the other planets, the strongest links, and what pulls against what — every part with a
// "Why does it say this?" note naming what stands behind it (METHOD_SRC.plainwords). Shown at the top of
// the Reading tab in Simple mode; advanced readers pick it with the "In plain words" chip. The prose is
// new writing for this page, said to "you", with no jargon. It reads the tropical birth chart with
// Placidus houses — the wheel's own reckoning — whatever layer is open, and needs the birth time, as the
// rest of the Reading tab does.
const PW_IDS = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
// one short word for each sign, then the prose said to you (the shape is the made-up example the task gives)
const PW_SIGNS = [
  ['direct', 'You go at things head first. Starting is the easy part; the slow middle and the tidy ending take more out of you.'],
  ['steady', 'You settle when life is steady. Good food, your own things and money put by calm you more than talking does.'],
  ['curious', 'Your mind wants everything twice, once to take apart and once to tell someone about. Quiet days wear on you.'],
  ['caring', 'You keep close to what you love, and you remember everything, the kind things and the cuts. Home is where you refill.'],
  ['warm', 'You like to be seen doing what you do well, and you are generous with the people you take as yours. Being overlooked stings.'],
  ['careful', 'You notice what others miss, and you fix it. That is a real gift and a real burden: the list of flaws never closes.'],
  ['fair', 'You weigh both sides before you move, and you would rather smooth a hard moment than win it. Decisions made alone are your slowest ones.'],
  ['deep', 'You take in a person or a place slowly and completely, and you do not forget. Small talk leaves you hungry.'],
  ['roaming', 'You want room: to travel, to argue, to believe something big. Fenced-in plans lose you.'],
  ['patient', 'You build things that last, and you will take your pay in years instead of applause. You keep your promises, even the ones to yourself.'],
  ['uncommon', 'You can see the system everyone else stands inside of, and you side with the odd one out. The old reason why does not move you.'],
  ['porous', 'You soak up the room you are in: moods, music, other people\u2019s troubles. Your own edges need tending.']
];
// where a placement shows up, one line for each house
const PW_HOUSES = [
  'how you walk into a room, and the first impression you make without trying',
  'money, what you own, and what makes you feel safe rather than rich',
  'how you talk, write, learn and find your way around your own neighbourhood',
  'your home, your family story, and what you need your private place to be',
  'what you make for the pleasure of it, love affairs, and children',
  'the daily round: work, health, habits, and the small upkeep of a life',
  'marriage and partnerships, and the people who meet you as equals',
  'what you share with others \u2014 money, bodies, trust \u2014 and what you must let end to grow',
  'travel, study, faith, and the far things you take on trust',
  'your work in the world, your reputation, and what you are becoming known for',
  'friends, the groups you join, and the hopes you hold for years',
  'solitude, what you keep even from yourself, and how you rest and recover'
];
// what each planet stands for, as the start of a sentence
const PW_FRAME = {
  sun: 'Your sense of self runs through',
  moon: 'Your inner life runs through',
  mercury: 'Your mind works through',
  venus: 'Your loving and your taste run through',
  mars: 'Your get-up-and-go runs through',
  jupiter: 'Your growth and your good luck run through',
  saturn: 'Your duties and your doubts run through',
  uranus: 'The sudden and unconventional in you runs through',
  neptune: 'The part of you that dreams and drifts runs through',
  pluto: 'Your deepest currents run through'
};
// each planet as one half of a link, said plainly
const PW_NOUN = {
  sun: 'what you want',
  moon: 'your moods and habits',
  mercury: 'your words and curiosity',
  venus: 'what you love and value',
  mars: 'your drive and your temper',
  jupiter: 'your appetite for more',
  saturn: 'your duties and your doubts',
  uranus: 'your urge to break the mould',
  neptune: 'your dreaming side',
  pluto: 'your deepest currents'
};
// the four elements, when one holds the most planets
const PW_ELEM = {
  Fire: 'you start, then explain later; the impulse itself is the truth',
  Earth: 'you trust what you can hold, use and finish',
  Air: 'you think it through, and talk in order to think',
  Water: 'you feel the truth before you can say it'
};
// the five classical angles, and what each does said plainly
const PW_KIND = { Conjunction: 'together', Trine: 'in flow', Sextile: 'a nudge', Square: 'tension', Opposition: 'a pull' };
const PW_LINK = {
  Conjunction: (a, b) => `${a} rides with ${b}: the two act as one, and each colours the other.`,
  Trine: (a, b) => `${a} and ${b} are on the same side: what one wants, the other helps along.`,
  Sextile: (a, b) => `${a} and ${b} get along, but you have to make the introduction: an opening appears when you act on it.`,
  Square: (a, b) => `${a} and ${b} grind against each other. The friction is uncomfortable, and it is where you build strength.`,
  Opposition: (a, b) => `${a} and ${b} stand across from each other, and they take turns winning. Your work is to hold both ends at once.`
};
// a dignity, said without a verdict about the person
const PW_DIGNITY = d => d === 'exalted, and its own sign' ? ' Here it is at its strongest, on home ground.' : d === 'exalted' ? ' It is at its strongest here.' : d === 'in its own sign' ? ' It is at home here.' : d === 'debilitated' ? ' Here it runs quieter than usual, and shows in gentler ways.' : '';
// the "Why does it say this?" note under each part: the same method-and-sources affordance the Jyotish
// panels use, with its own summary line and sources. It keeps the jyguess class, so the AI reading
// leaves it out of the text it sends.
const pwWhy = t => `<details class="note jyguess" data-method="plainwords"><summary><b>Why does it say this?</b> <span class="tiny">${[...new Set(METHOD_SRC.plainwords.map(s => s[0]))].join(', ')}</span></summary><div role="note">${methodParas(t)}${methodSources(METHOD_SRC.plainwords)}</div></details>`;
// one placement: heading with the placement, then the frame, the sign, the dignity and the house
const pwPart = (id, h) => { const s = Math.floor(E.norm(NAT[id].trop) / 30); return `<h5>${glyphHTML(id)} ${esc(nm(id))} in ${SIGNS[s]}, ${ORD(h)} house</h5><p>${PW_FRAME[id]} ${SIGNS[s]}. ${PW_SIGNS[s][1]}${PW_DIGNITY(dignity(id, s))} It shows in ${PW_HOUSES[h - 1]}.</p>`; };
function plainReading() {
  const ids = PW_IDS.filter(id => NAT[id]);
  const sg = id => Math.floor(E.norm(NAT[id].trop) / 30);
  const lag = Math.floor(E.norm(NAT.asc.trop) / 30);
  // the element holding the most planets, ties named together
  const tally = {}; ids.forEach(id => { const e = C.ZODIAC[sg(id)].elem; tally[e] = (tally[e] || 0) + 1; });
  const max = Math.max(...Object.values(tally)), top = Object.keys(tally).filter(e => tally[e] === max);
  const an = w => /^[aeiou]/.test(w) ? 'an' : 'a';
  const ruler = RULER[lag], rS = ruler && NAT[ruler] ? sg(ruler) : null, rH = ruler && NAT[ruler] ? NAT[ruler].placH : null;
  // the five classical angles between the planets, closest first: the strongest few are the links,
  // the hard ones it leaves out are the pulls
  const asp = NATAL_ASPECTS.filter(a => PW_IDS.includes(a.p1) && PW_IDS.includes(a.p2) && PW_KIND[a.type]).sort((x, y) => x.orb - y.orb);
  const links = asp.slice(0, 5), pulls = asp.filter(a => !links.includes(a));
  const linkH = list => list.map(a => `<h5>${glyphHTML(a.p1)} ${esc(nm(a.p1))} ${a.type === 'Square' || a.type === 'Opposition' ? 'pulls against' : 'linked to'} ${esc(nm(a.p2))} (${PW_KIND[a.type]})</h5><p>${cap(PW_LINK[a.type](esc(PW_NOUN[a.p1]), esc(PW_NOUN[a.p2])))}</p>`).join('');
  let h = box('Your chart, in plain words', `<p class="lead">A reading of the whole chart, said the way a person would say it. It reads the tropical birth chart, the one the wheel draws by default.</p><h5>You, in a few words</h5><p>You meet the world as ${an(PW_SIGNS[lag][0])} ${PW_SIGNS[lag][0]} one. ${cap(andList(top))} ${top.length > 1 ? 'are' : 'is'} the loudest strand${top.length > 1 ? 's' : ''} in your chart: ${top.map(e => PW_ELEM[e]).join('; and ')}. Underneath, your sense of self is ${an(PW_SIGNS[sg('sun')][0])} ${PW_SIGNS[sg('sun')][0]} one, and your inner life ${an(PW_SIGNS[sg('moon')][0])} ${PW_SIGNS[sg('moon')][0]} one.</p>${pwWhy('Reads the rising sign, the Sun and Moon signs, and which of the four elements holds the most planets, counted in the tropical birth chart. \u00B6The counting\u00B6The seven old planets and the three far ones count one point each, and a tie is named together.')}`);
  h += box('Sun, Moon and rising', pwPart('sun', NAT.sun.placH) + pwPart('moon', NAT.moon.placH) + `<h5>${glyphHTML('asc')} Rising sign: ${SIGNS[lag]}</h5><p>You meet the world as ${an(PW_SIGNS[lag][0])} ${PW_SIGNS[lag][0]} one. ${PW_SIGNS[lag][1]} ${rS === null ? '' : `${cap(SIGNS[lag])}\u2019s ruler, ${esc(nm(ruler))}, stands in ${SIGNS[rS]}, ${ORD(rH)} house: it shows in ${PW_HOUSES[rH - 1]}, and gives the first impression its own colour.`}</p>${pwWhy('Writes each placement from three parts: what the planet stands for, what its sign gives (the page\u2019s own sign lines, said to you), and the house it falls in, counted with Placidus houses, the wheel\u2019s own reckoning. \u00B6Strength\u00B6Where a planet is in its own sign, exalted or at its weakest, a line says so, by the traditional dignities.')}`);
  h += box('The other planets', ids.filter(id => !['sun', 'moon'].includes(id)).map(id => pwPart(id, NAT[id].placH)).join('') + pwWhy('The same three parts as above, for every planet from Mercury out to Pluto that the chart holds. Asteroids and other small bodies are left to their own panel.'));
  h += box('Your strongest links', (asp.length ? `<p class="small muted">The closest few angles between your planets, nearest first.</p>` + linkH(links) : `<p>No two of your planets stand within orb of one of the five classical angles, so each speaks in its own voice.</p>`) + pwWhy('Takes the five classical angles between planets, keeps those within the page\u2019s own orb table (the Aspects tab\u2019s Orbs control), and lists the closest few first. The one-line nature of each angle follows the classical reading of it.'));
  if (asp.length) h += box('What pulls against what', pulls.length ? linkH(pulls) + pwWhy('Lists the squares and oppositions that the strongest-links part did not already name, by the same rules and the same orb table.') : `<p>The hard angles are all named above: nothing further pulls.</p>` + pwWhy('The squares and oppositions of this chart all sit close enough to stand among the strongest links, so this part has nothing left to name.'));
  return h;
}
