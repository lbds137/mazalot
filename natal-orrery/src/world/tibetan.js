// ---------- v6.3 Tibetan elements from the birth year: la, sok, lu, wang (and lungta) ----------
const TB_EL = { Wood: 'Wood', Fire: 'Fire', Earth: 'Earth', Metal: 'Iron', Water: 'Water' };
const TB_ANIMAL = ['Mouse', 'Ox', 'Tiger', 'Hare', 'Dragon', 'Snake', 'Horse', 'Sheep', 'Monkey', 'Bird', 'Dog', 'Pig'];
const TB_SOK = ['Water', 'Earth', 'Wood', 'Wood', 'Earth', 'Fire', 'Fire', 'Earth', 'Iron', 'Iron', 'Earth', 'Water'];
const TB_LUNGTA = ['Wood', 'Water', 'Iron', 'Fire', 'Wood', 'Water', 'Iron', 'Fire', 'Wood', 'Water', 'Iron', 'Fire'];
const TB_CYCLE = ['Wood', 'Fire', 'Earth', 'Iron', 'Water'];
const tbMother = e => TB_CYCLE[(TB_CYCLE.indexOf(e) + 4) % 5];
const tbRel = (natal, yr) => { const a = TB_CYCLE.indexOf(natal), b = TB_CYCLE.indexOf(yr), d = (b - a + 5) % 5; return ['same element', 'the year\'s element is its child (it feeds the year)', 'it overcomes the year\'s element', 'the year\'s element overcomes it', 'the year\'s element is its mother (the year feeds it)'][d]; };
const TB_COL = { Wood: 'var(--teal)', Fire: 'var(--rose)', Earth: 'var(--gold)', Iron: 'var(--muted)', Water: 'var(--blue)' };
function tbYear(d) {
  const gy = d.getUTCFullYear(), Y = d < lichun(gy) ? gy - 1 : gy, idx = ((Y - 4) % 60 + 60) % 60, b = idx % 12;
  const sok = TB_SOK[b];
  return { Y, idx, animal: TB_ANIMAL[b], yearEl: TB_EL[BZ_STEM[idx % 10][2]], gender: idx % 2 ? 'female' : 'male', la: tbMother(sok), sok, lu: TB_EL[NAYIN_EL(Math.floor(idx / 2))], wang: TB_EL[BZ_STEM[idx % 10][2]], lungta: TB_LUNGTA[b] };
}
function tibetPane() {
  const n = tbYear(BIRTH.date), now = tbYear(S.date || new Date());
  const lp = BIRTH.date.getUTCMonth() < 3; // January to March: Losar may fall on either side
  const c = e => `<span style="color:${TB_COL[e]}"><b>${e}</b></span>`;
  const rows = [['la', 'bla', 'soul, the vital spirit', n.la], ['sok', 'srog', 'life force', n.sok], ['lu', 'lus', 'body, health', n.lu], ['wang', 'dbang thang', 'power, capacity', n.wang], ['lungta', 'rlung rta', 'wind horse, fortune', n.lungta]];
  let h = `<p class="lead">Birth year: <b>${n.yearEl} ${n.animal}</b> (${n.gender}), Tibetan year ${n.Y}–${n.Y + 1}.</p>`;
  h += table(['Property', 'Tibetan', 'Meaning', 'Element', `In ${now.yearEl} ${now.animal} year (${now.Y})`], rows.map((r, i) => { const k = ['la', 'sok', 'lu', 'wang', 'lungta'][i]; return tr([`<b>${r[0]}</b>`, `<i>${r[1]}</i>`, r[2], c(r[3]), `${c(now[k])}: ${esc(tbRel(r[3], now[k]))}`]); }));
  if (lp) h += `<p class="tiny">This birth falls between January and March. The year here changes at Lichun (about 4 February); the Tibetan new year (Losar) follows its own lunar calendar and usually falls some weeks after Lichun, occasionally before it. A birth between the two belongs to the neighbouring Tibetan year; a Tibetan almanac settles it.</p>`;
  h += `<p class="tiny muted">Comparison year: the year of the date set in the controls.</p>`;
  return box('Tibetan elements of the birth year', h + GUESS_S('tibetan', 'Year animal and element from the sixty-year cycle shared with the Chinese calendar, with Iron for Metal. ¶Sok and La¶Sok (life force) is the element of the animal: Mouse and Pig Water, Tiger and Hare Wood, Snake and Horse Fire, Monkey and Bird Iron, Ox, Dragon, Sheep and Dog Earth. La is the mother of the sok element. ¶Lu, Wang, Lungta¶Lu (body) is the element of the year pair in the sixty-year cycle (the same as the Chinese Nayin). Wang (power) is the element of the year. Lungta: Tiger, Horse, Dog Iron; Snake, Bird, Ox Water; Monkey, Mouse, Dragon Wood; Pig, Hare, Sheep Fire. ¶Year and cycle¶The year turns at Lichun as an approximation of Losar. Relations follow the feeding cycle Wood, Fire, Earth, Iron, Water.'));
}
WS_SUBS.push(['tibet', 'Tibetan elements']); WS_PANE.tibet = tibetPane;
