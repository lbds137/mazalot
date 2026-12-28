// ---------- the other dasha systems, part 2: the panel. Every system running at the chosen date, and any one of them in full ----------
const DX_YS = E.YEAR * 864e5, DX_YR = 365.256364 * 864e5; // star dashas use the page's Vimshottari year, sign dashas the sidereal year, as Chara dasha does
const dxHora = () => E.varga(NAT.asc.sid, 2).sign === 4 ? 'the Sun\'s' : 'the Moon\'s', dxDay = () => dayBirth(), dxWax = () => E.norm(NAT.moon.trop - NAT.sun.trop) < 180;
const dxIn = (g, s) => `${nm(g)} is in ${SIGNS[s]}`, dxP = () => jyMemo('dxP', '', () => Object.fromEntries(DX.G9.concat('asc').map(g => [g, E.norm(NAT[g].sid)])));
// the nine conditional star dashas: name, the rule, and how this chart meets it
const DX_STAR = {
  chaturashiti: ['Chaturashiti-sama', 'The lord of the 10th stands in the 10th.', () => { const P = dxP(), { t, l, ok } = DX.COND.chaturashiti(P); return [ok, `${nm(l)}, lord of the 10th (${SIGNS[t]}), is in ${SIGNS[DX.at(P, l)]}.`]; }],
  shattrimsha: ['Shat-trimsha-sama', 'A day birth with the lagna in the Sun\'s hora, or a night birth with it in the Moon\'s.', () => [dxDay() === (dxHora() === 'the Sun\'s'), `A ${dxDay() ? 'day' : 'night'} birth, the lagna in ${dxHora()} hora.`]],
  ashtottari: ['Ashtottari', 'Rahu in a kendra or trikona from the lagna lord, and not in the lagna.', () => { const { l, h, inLagna, ok } = DX.COND.ashtottari(dxP()); return [ok, `Rahu is ${h === 1 ? 'with' : `in the ${ord(h)} from`} ${nm(l)}, lord of the lagna${inLagna ? ', but in the lagna' : ''}.`]; }],
  shodashottari: ['Shodashottari', 'The lagna in the Sun\'s hora under a waxing Moon, or in the Moon\'s hora under a waning one.', () => [dxWax() === (dxHora() === 'the Sun\'s'), `A ${dxWax() ? 'waxing' : 'waning'} Moon, the lagna in ${dxHora()} hora.`]],
  dwadashottari: ['Dwadashottari', 'The lagna in a navamsha of Venus.', () => { const s = E.varga(NAT.asc.sid, 9).sign; return [RULER[s] === 'venus', `The lagna\'s navamsha is ${SIGNS[s]}, of ${nm(RULER[s])}.`]; }],
  panchottari: ['Panchottari', 'The lagna in the Cancer dwadashamsha.', () => { const s = E.varga(NAT.asc.sid, 12).sign; return [s === 3, `The lagna\'s dwadashamsha is ${SIGNS[s]}.`]; }],
  shatabdika: ['Shatabdika', 'The lagna in the same sign in the rashi and the navamsha (vargottama).', () => { const s = E.varga(NAT.asc.sid, 9).sign; return [s === v5Lag(), `The lagna is ${SIGNS[v5Lag()]}, its navamsha ${SIGNS[s]}.`]; }],
  dwisaptati: ['Dwisaptati-sama', 'The lagna lord in the 7th, or the lord of the 7th in the lagna.', () => { const P = dxP(), { a, b, ok } = DX.COND.dwisaptati(P); return [ok, `${dxIn(a, DX.at(P, a))} (lagna lord); ${dxIn(b, DX.at(P, b))} (7th lord).`]; }],
  shashtihayani: ['Shashtihayani', 'The Sun in the lagna.', () => [v5Sgn('sun') === v5Lag(), `The Sun is in the ${ord(v5H('sun'))}.`]]
};
// the sign dashas: name, what it is read for, how it begins
const DX_SIGN = {
  narayana: ['Narayana', 'the circumstances of life, sign by sign', 'It begins from the stronger of the lagna and the 7th. Each sign lasts as long as the count to its lord; a second round gives each what is left of twelve.'],
  drig: ['Drig', 'the spiritual life: teachers, practice, places of pilgrimage', 'It begins from the 9th house, then the 10th and the 11th, each followed by the three signs it sees. Movable signs last 7 years, fixed 8, dual 9.'],
  get sudasa() { return ['Sudasa', 'fortune, by way of the Shri lagna', `It begins among the kendras of the Shri lagna, the seat of ${S.shakta ? 'Kamala' : 'Lakshmi'}, with the part already spent at birth taken off.`]; },
  shoola: ['Shoola', 'suffering, and the ends of things', 'It begins from the stronger of the lagna and the 7th, and gives every sign nine years.'],
  niryana: ['Niryana Shoola', 'the last crossing', 'It begins from the stronger of the 2nd and the 8th.'],
  sthira: ['Sthira', 'the fixed periods, read from Brahma', 'It begins from the sign that holds Brahma, the strongest of the lords of the 6th, 8th and 12th.'],
  brahma: ['Brahma', 'the span between Brahma and Maheshvara', 'It begins from the sign of Brahma, or the 7th from it when that sign is even. A sign lasts by the count to the lord of its 6th.'],
  trikona: ['Trikona', 'dharma, from the trines', 'It begins from the strongest of the 1st, 5th and 9th.'],
  navamsha: ['Navamsha', 'the path of the lagna, nine years to a sign', 'It begins from the lagna if that sign is odd, and from its mirror sign if it is even: Taurus and Libra, Cancer and Aquarius, Virgo and Gemini, Scorpio and Aries, Pisces and Sagittarius; Capricorn goes to Aquarius.'],
  lagnakendradi: ['Lagna Kendradi', 'the self and what it rests on', 'Also called the sign form of Moola. From the stronger of the lagna and the 7th: first the kendras, then the houses that follow them, then the last four.'],
  karakakendradi: ['Karaka Kendradi', 'the soul planet\'s own course', 'From the soul planet: its kendras first, the strongest sign leading in each group.'],
  mandooka: ['Mandooka', 'the leaps of a life, as a frog goes', 'It leaps from kendra to kendra, from the lagna if it is odd and from the 7th if it is even.'],
  paryaya: ['Paryaya', 'conflict and burdens, cast in the D6', 'It is cast in the shashthamsha and seeded from its 6th house.'],
  varnada: ['Varnada', 'standing in the world', 'It begins from the stronger of the lagna and the hora lagna, and counts each sign from the Varnada lagna.'],
  yogardha: ['Yogardha', 'the mean of two clocks', 'Each sign lasts the average of its Chara and its Sthira years.']
};
// the planet dashas, the rare ones and the yearly ones: name, what sets the pace, how it begins
const DX_PLANET = {
  moola: ['Moola', 'the root: what was carried into this birth', 'It begins from the strongest graha in a kendra from the lagna, the Moon or the Sun, then runs through the kendras, the houses after them, and the last four. Years come from the Vimshottari years, less the count to each graha\'s moolatrikona; a second round gives the rest.'],
  tara: ['Tara', 'the Vimshottari years, begun from a kendra', 'It begins from the strongest graha in the kendras of the lagna, and runs in the order Venus, Sun, Moon, Mars, Rahu, Jupiter, Saturn, Mercury, Ketu.'],
  naisargika: ['Naisargika', 'the ages of life, the same for everyone', 'The Moon has the first year, Mars two, Mercury nine, Venus twenty, Jupiter eighteen, the Sun twenty, Saturn fifty, and the lagna what follows. Only the sub-periods differ from chart to chart.'],
  karaka: ['Karaka', 'the chara karakas in turn, the soul planet first', 'Each karaka lasts as many years as there are signs from the lagna to it. One in the lagna itself has twelve.'],
  atmakendradi: ['Atmakaraka Kendradi', 'the soul planet\'s course, told by grahas', 'It begins from the stronger of the soul planet\'s sign and the 7th from it: the grahas in its kendras, then those in the houses after them, then the last four. Ketu takes no part.'],
  kaala: ['Kaala', 'Kala, time itself: how far the Sun stood from the lagna', 'The part of the day at birth splits 120 years into two rounds. In each, the nine grahas take shares of one to nine, the Sun least and Ketu most.'],
  buddhigati: ['Buddhi Gati', 'the course of the understanding', 'It begins from the 4th house and takes the grahas as they stand from there, the most advanced in each sign first. A second round gives each what is left of twelve.'],
  ashtakavarga: ['Ashtakavarga', 'the signs by their bindus', 'It begins from the sign with the most sarvashtakavarga bindus and goes down to the least. The 120 years are shared in proportion to the bindus.'],
  tithiashtottari: ['Tithi Ashtottari', 'the lunar day of birth, in the 108-year round', 'The lord of the birth tithi opens it, with the part of the tithi already gone taken off. Sub-periods begin from the next lord.'],
  tithiyogini: ['Tithi Yogini', 'the lunar day of birth, in the Yoginis\' 36-year round', 'The lord of the birth tithi opens it, with the part of the tithi already gone taken off.'],
  yogavimshottari: ['Yoga Vimshottari', 'the yoga of the Sun and the Moon, in the 120-year round', 'The lord of the birth yoga opens it, with the part of the yoga already gone taken off.'],
  karanachaturashiti: ['Karana Chaturashiti-sama', 'the half tithi of birth, twelve years to a graha', 'The lord of the birth karana opens it, with the part of the karana already gone taken off.']
};
const DX_RARE = {
  lagnamsaka: ['Lagnamsaka', 'the Narayana dasha of the navamsha lagna', 'It begins from the stronger of the navamsha lagna\'s sign and the 7th from it, and is counted in the rashi chart.'],
  padanadhamsa: ['Padanadhamsa', 'the Narayana dasha of the arudha lagna\'s lord', 'It begins from the navamsha sign of the lord of the arudha lagna, or the 7th from it when that is stronger, and is counted in the navamsha.'],
  sandhya: ['Sandhya', 'the twelve tenths of the full span', 'It begins from the lagna and gives every sign ten years.'],
  taralagna: ['Tara Lagna', 'the Moon\'s place inside her star', 'Her star is cut into twelve parts; as many signs from the lagna as the parts she has passed give the Tara lagna. Nine years to a sign.'],
  chakra: ['Chakra', 'the hour of birth', 'A day birth begins from the sign of the lagna lord, a night birth from the lagna, a birth at dawn or dusk from the 2nd. Ten years to a sign.'],
  rashiyanka: ['Rashiyanka', 'the navamsha of the lagna lord', 'Also called Rashyamshaka. It begins from the navamsha sign of the lagna lord. The texts use it when he is strong.'],
  chaturvidha: ['Chaturvidha Uttara', 'four dashas with one pace and four beginnings', 'The first sign lasts one year, the second two, and so on to twelve.'],
  panchasvara: ['Panchasvara', 'the five vowels and their elements', 'The Moon\'s star gives the first vowel. Twelve years to each, sixty to a round.'],
  rashmi: ['Rashmi', 'the rays of the seven grahas', 'It begins from the graha with the most rays; each lasts as many years as it has rays, and the round repeats.'],
  saptarishi: ['Saptarishi', 'ten stars counted back from the lagna\'s own', 'It begins from the nakshatra of the lagna and goes backward, ten years to a star.'],
  ayu: ['Ayu', 'the graha years of Ayurdaya, set in order', 'It begins from the strongest of the lagna, the Sun and the Moon, and gives each graha the years the Ayurdaya panel works out for it.']
};
const DX_YEAR = {
  patyayini: ['Patyayini', 'the Tajika periods of the year', 'The seven grahas and the lagna of the year\'s chart, by degree in sign; each takes the gap between itself and the one before.'],
  varshanarayana: ['Varsha Narayana', 'the Narayana dasha of one year', 'It begins from the stronger of the Muntha\'s sign and the 7th from it, in the chart of the year. Three days stand for each year of the count.']
};
// where a dasha departs from the text it is named after, or rests on no text that was found; shown under its own heading
const DX_NODES = 'Rahu counts as exalted in both Taurus and Gemini, and the two nodes are left out as lords when the sight and parity of two signs are weighed. Rao\'s book does otherwise.', DX_PORT = 'Rule known only from the program it was ported from, PyJHora. No text that gives it was found, which does not prove there is none.';
const DX_NOTE = {
  narayana: DX_NODES, lagnakendradi: DX_NODES, yogardha: DX_NODES, padanadhamsa: DX_NODES,
  shashtihayani: 'Parashara counts 28 stars here, with Abhijit under Saturn, so Uttara Ashadha belongs to Venus. The page counts 27, as PyJHora does, and gives Uttara Ashadha to Saturn.',
  sudasa: 'Each group of four starts from its strongest sign, as in PyJHora. Rao\'s book starts from the sign of the Shri lagna itself, so its dates differ.',
  shoola: 'This is the nine-year form, as in Rao\'s book. The Shula dasha of Parashara, with 7, 8 and 9 years, is called Niryana Shoola here.',
  niryana: 'The second round, after the first 96 years, is the program\'s addition. Neither Parashara nor Rao gives it.',
  sthira: 'The signs always run forward here. Parashara runs them backward from an even sign.',
  navamsha: 'It rests on one school\'s rule, and only summaries of the texts were seen.',
  karakakendradi: 'The order of the signs is PyJHora\'s. The translation of Parashara that was compared gives another.',
  mandooka: 'The years here are counted to the lord of the sign. Parashara gives 7, 8 and 9 years.',
  varnada: 'All years are counted from one Varnada lagna, so the sign it stands in gets no period.',
  karaka: 'A karaka in the lagna has twelve years, as in the worked example of the translation. PyJHora leaves it out.',
  atmakendradi: 'Ketu is left out, as in PyJHora. The example in the translation of Parashara counts both nodes.',
  lagnamsaka: 'Where it begins and how long the signs last are PyJHora\'s choices. Sanjay Rath begins from the navamsha lagna itself.',
  panchasvara: 'Parashara takes the first vowel from the first letter of the person\'s name, not from the Moon\'s star.',
  ashtakavarga: 'Parashara uses this name for dashas that measure the length of life. ' + DX_PORT,
  ...Object.fromEntries(['brahma', 'paryaya', 'buddhigati', 'tithiyogini', 'yogavimshottari', 'karanachaturashiti', 'rashiyanka', 'chaturvidha', 'rashmi', 'saptarishi'].map(k => [k, DX_PORT]))
};
const DX_UTTARA = [['lagna', 'Lagna'], ['kendra', 'Strongest kendra'], ['trikona', 'Strongest trine'], ['dasha', 'Strongest sign']], DX_SVARA = [['A', 'Akasha, space'], ['I', 'Agni, fire'], ['U', 'Prithvi, earth'], ['E', 'Vayu, air'], ['O', 'Jala, water']];
const dxInfo = k => DX_STAR[k] || DX_SIGN[k] || DX_PLANET[k] || DX_RARE[k] || DX_YEAR[k];
// dawn, day, dusk or night at birth: the twilights reach a sixth of the night's length to either side of sunrise and sunset
function dxPart() {
  const sr = v5Sunrises(BIRTH.date, BIRTH.lat, BIRTH.lng), t = BIRTH.date.getTime(); if (!sr.rise || !sr.set || !sr.next) return null;
  // the next sunrise is looked for from after this one, so a birth in the last minute of the night still finds it; on a short winter day noon parts dawn from dusk
  const nx = E.A.SearchRiseSet(E.A.Body.Sun, new E.A.Observer(BIRTH.lat, BIRTH.lng, 0), +1, E.A.MakeTime(new Date(sr.set.getTime() + 6e4)), 2); if (!nx) return null;
  const r = sr.rise.getTime(), s = sr.set.getTime(), n = nx.date.getTime(), tw = (n - s) / 6;
  return t < (r + s) / 2 ? (t < r + tw ? 'dawn' : 'day') : t < s - tw ? 'day' : t < s + tw ? 'dusk' : t > n - tw ? 'dawn' : 'night';
}
function dxRareX() {
  const x = { ak: atmaOf(), kar: karakaRank(+V5.karakas), d9: Object.fromEntries(DX.G9.concat('asc').map(g => [g, E.varga(NAT[g].sid, 9).sign * 30])), sav: ashtakavarga().sav, retro: SB_G.filter(g => NAT[g].retro), part: dxPart(), uttara: V5.dxUttara, mcBelow: natalChart.mcBelow };
  // padanadhamsa compares degrees inside the navamsha
  DX.G9.concat('asc').forEach(g => { x.d9[g] += (E.norm(NAT[g].sid) * 9) % 30; });
  return x;
}
// the planet, rare and yearly dashas, in the shape dxRun gives
function dxRunRare(k) {
  if (k === 'ayu' && S.redact) return { why: 'The Ayu dasha is hidden in public mode, as Ayurdaya is.' };
  const yearly = !!DX_YEAR[k], V = yearly ? varshaData() : null;
  return jyMemo('dx-' + k, [V5.karakas, V5.dxUttara, V ? [V.Y, place().lat, place().lng].join() : ''].join(), () => {
    const x = yearly ? { muntha: V.mun } : dxRareX(), P = yearly ? Object.fromEntries(DX.G9.concat('asc').map(g => [g, E.norm(V.C[g].sid)])) : dxP();
    if (k === 'chakra' && !x.part) return { why: 'The Sun did not rise or set on the birth day at this latitude, so the hour of birth has no part of the day to begin from.' };
    if (k === 'ayu') { const A = ayurdaya(), m = (A.pick || ['amsa'])[0]; x.ayu = { by: { amsa: 'asc', pinda: 'sun', nis: 'moon' }[m], y: Object.fromEntries(A.rows.map(r => [r.g, r[m]]).concat([['asc', m === 'amsa' ? A.lagAmsa : A.lagYrs]])) }; }
    const R = DR.RUN[k](P, x); if (R.why || !R.md.length) return { why: R.why || 'No period of this dasha has any years in this chart.' };
    const YR = R.repeat ? DX_YS : DX_YR, t0 = (yearly ? V.rd : BIRTH.date).getTime(), stop = yearly ? t0 + DX_YR - 6e4 : R.repeat ? t0 + 120 * DX_YS : Infinity, out = []; let t = t0 - (R.gone || 0) * R.md[0].y * YR;
    const tag1 = q => ({ id: q.g, sign: q.s, star: q.n, svara: q.v });
    for (let j = 0; j < (R.repeat ? 400 : R.md.length) && t < stop; j++) {
      const q = R.md[j % R.md.length], len = q.y * YR, L = R.sub(q), T = L.reduce((a, z) => a + z.w, 0), cyc = R.repeat ? Math.floor(j / R.md.length) : q.cyc || 0; let c = t;
      const cap = v => new Date(yearly ? Math.min(v, t0 + DX_YR) : v); // the year ends its last period and that period's parts
      const m = { ...tag1(q), y: q.y, cyc, start: new Date(t), end: cap(t + len), sub: L.map(z => { const l = len * z.w / T, o = { ...tag1(z), start: new Date(c), end: cap(c + l) }; c += l; return o; }).filter(o => o.end > o.start) };
      if (k === 'ayu' && j === R.md.length - 1) { m.open = true; m.end = new Date(t0 + 300 * DX_YS); m.sub = []; } // the arithmetic's last date is not shown as a date
      out.push(m); t += len;
    }
    return { md: out, seed: R.seed, by: R.by, kind: k === 'chaturvidha' ? null : R.kind, year: V && V.Y };
  });
}
function dxExtra() {
  const hl = specialLagnas(), get = n => { const x = hl.find(q => q.n === n); return x || {}; };
  // a place inside the D6, for the rules that compare degrees
  const d6 = Object.fromEntries(DX.G9.concat('asc').map(g => [g, E.varga(NAT[g].sid, 6).sign * 30 + (E.norm(NAT[g].sid) * 6) % 30]));
  return { shri: get('Shri lagna').lon, hora: get('Hora lagna').sign, varnada: varnadaSign(), ak: atmaOf(), d6 };
}
// one system as a list of { id or sign, years, start, end, sub }
function dxRun(k) {
  if (DR.RUN[k]) return dxRunRare(k);
  return jyMemo('dx-' + k, V5.karakas, () => {
    const t0 = BIRTH.date.getTime(), out = [];
    if (DX_STAR[k]) {
      const T = DX.STAR[k], { i, gone } = DX.starStart(k, NAT.moon.sid), n = T.L.length; let t = t0 - gone * T.L[i][1] * DX_YS;
      for (let j = 0; t < t0 + 120 * DX_YS; j++) {
        const [id, y] = T.L[(i + j) % n], len = y * DX_YS, start = t, m = { id, y, start: new Date(t), end: new Date(t + len), cyc: Math.floor(j / n) };
        let c = start; m.sub = [...Array(n)].map((_, q) => { const [g, yy] = T.L[(i + j + q) % n], l = len * yy / T.n, o = { id: g, start: new Date(c), end: new Date(c + l) }; c += l; return o; });
        out.push(m); t += len;
      }
      return { md: out };
    }
    const x = dxExtra(); if (k === 'varnada' && (x.hora == null || x.varnada == null)) return { why: 'The Sun did not rise on the birth day at this latitude, so there is no hora lagna to begin from.' };
    const R = DX.SIGN[k](dxP(), x); if (!R) return { why: 'No planet qualifies as Brahma in this chart, so this dasha has nowhere to begin.' };
    let t = t0 - (R.gone ? R.gone * R.md[0].y * DX_YR : 0);
    R.md.forEach(q => { const len = q.y * DX_YR, st = t; out.push({ sign: q.s, y: q.y, cyc: q.cyc || 0, start: new Date(t), end: new Date(t + len), sub: R.sub(q.s).map((s, j) => ({ sign: s, start: new Date(st + j * len / 12), end: new Date(st + (j + 1) * len / 12) })) }); t += len; });
    return { md: out, seed: R.seed, by: R.by, kind: R.kind };
  });
}
const dxNow = L => L.find(p => S.date >= p.start && S.date < p.end), dxPlain = p => p.id ? nm(p.id) : p.star != null ? E.nak(p.star * 40 / 3 + 1).name : p.svara != null ? DX_SVARA[p.svara][0] : SIGNS[p.sign], dxName = p => p.id ? `<strong>${esc(nm(p.id))}</strong>${lensTag(p.id)}` : p.star != null ? `<strong>${esc(dxPlain(p))}</strong>` : p.svara != null ? `<strong>${DX_SVARA[p.svara][0]}</strong> <span class="tiny">${DX_SVARA[p.svara][1]}</span>` : `<strong>${SIGNS[p.sign]}</strong> <span class="tiny">${esc(nm(RULER[p.sign]))}</span>`;
const dxTo = p => p.open ? '—' : fdate(p.end);
const dxLink = (k, lab) => `<button type="button" class="linkbtn" style="padding-left:0;text-align:left" data-v5="dxSel:${k}" data-focus="${inPlaces() ? '#dxhead' : '#dxsel'}">${esc(lab)}</button>`;
const dxGroups = () => [['Conditional star dashas', DX_STAR], ['Sign dashas', DX_SIGN], ['Planet dashas', DX_PLANET], ['Rare dashas', DX_RARE], ['One year at a time', DX_YEAR]];
// In the four places the table itself is the way to choose a dasha: a filter by name, a jump to each section, and a way back
let DXQ = '';
const dxHit = name => name.toLowerCase().includes(DXQ.trim().toLowerCase());
const dxRow = (cells, name) => tr(cells, inPlaces() ? `data-dxn="${esc(name)}"${dxHit(name) ? '' : ' hidden'}` : '');
function dxFilter() {
  document.querySelectorAll('[data-dxn]').forEach(e => { e.hidden = !dxHit(e.dataset.dxn); });
  const sections = [...document.querySelectorAll('[data-dxsec]')]; sections.forEach(s => { s.hidden = !s.querySelector('[data-dxn]:not([hidden])'); });
  const none = document.getElementById('dxnone'); if (none) none.hidden = sections.some(s => !s.hidden);
}
document.addEventListener('input', ev => { if (ev.target.id === 'dxq') { DXQ = ev.target.value; dxFilter(); } });
const dxSection = (i, html, O) => inPlaces() ? `<section data-dxsec id="dxs${i}" tabindex="-1"${Object.values(O).some(d => dxHit(d[0])) ? '' : ' hidden'}>${html}</section>` : html;
const dxTools = () => `<div class="controls"><label class="small" for="dxq">Show only the dashas named</label><input type="search" id="dxq" value="${esc(DXQ)}" autocomplete="off"></div><nav class="jumpbar" aria-label="Jump to a kind of dasha">${dxGroups().map(([g], i) => `<button type="button" class="chip" data-tjump="dxs${i}">${g}</button>`).join('')}</nav><p class="muted" id="dxnone" role="status"${Object.values(dxGroups()).some(([, O]) => Object.values(O).some(d => dxHit(d[0]))) ? ' hidden' : ''}>No dasha has that in its name.</p>`;
function dashasPane() {
  if (tu()) return jyNeedTime('More dashas');
  const sel = dxInfo(V5.dxSel) ? V5.dxSel : 'now';
  // the running period and its sub-period, each with its last date under it, so three columns fit a phone
  const cell = p => dxName(p) + (p.open ? '' : `<br><span class="tiny">to ${fdate(p.end)}</span>`);
  const line = k => { const R = dxRun(k); if (!R.md) return ['—', '—']; const m = dxNow(R.md), a = m && dxNow(m.sub); return m ? [cell(m), a ? cell(a) : '—'] : ['<span class="muted">its rounds are over, or not begun</span>', '—']; };
  let h = inPlaces() ? sel === 'now' ? '' : `<div class="subnav"><button type="button" class="chip" data-v5="dxSel:now" data-focus='${dxHit(dxInfo(sel)[0]) ? `[data-v5="dxSel:${sel}"]` : '#dxq'}'><span aria-hidden="true">←</span> All dashas</button></div>` : `<div class="subnav"><label class="small">Dasha <select id="dxsel"><option value="now" ${sel === 'now' ? 'selected' : ''}>All, side by side</option>${dxGroups().map(([g, O]) => `<optgroup label="${g}">${Object.keys(O).map(k => `<option value="${k}" ${k === sel ? 'selected' : ''}>${esc(O[k][0])}</option>`).join('')}</optgroup>`).join('')}</select></label></div>`;
  if (sel === 'now') {
    const ok = Object.keys(DX_STAR).filter(k => DX_STAR[k][2]()[0]);
    h += `<p class="lead">Parashara gives nine star dashas that open only when a chart meets their condition. ${ok.length ? `This chart opens <strong>${andList(ok.map(k => DX_STAR[k][0]))}</strong>.` : 'This chart opens none of them.'} The sign dashas below them run for every chart, each for its own matter, and so do the planet dashas and the rare ones after them. Press a name to see it in full.</p>`;
    if (inPlaces()) h += dxTools();
    h += dxSection(0, `<h4>The nine conditional dashas</h4>` + table(['Dasha', 'Now', 'Within it'], Object.entries(DX_STAR).map(([k, d]) => { const [y, why] = d[2](); const what = `${dxLink(k, d[0])} ${y ? tag('open', 'm') : tag('closed', '')}<br><span class="tiny">${DX.STAR[k].n} years. ${esc(d[1])} <span class="muted">${esc(why)}</span></span>`; return y ? dxRow([what].concat(line(k)), d[0]) : `<tr${inPlaces() ? ` data-dxn="${esc(d[0])}"${dxHit(d[0]) ? '' : ' hidden'}` : ''}><td colspan="3">${what}</td></tr>`; })), DX_STAR);
    const list = (i, title, O) => dxSection(i, `<h4>${title}</h4>` + table(['Dasha', 'Now', 'Within it'], Object.entries(O).map(([k, d]) => dxRow([`${dxLink(k, d[0])}<br><span class="tiny">${esc(d[1])}</span>`].concat(line(k)), d[0]))), O);
    h += list(1, 'The sign dashas', DX_SIGN) + list(2, 'The planet dashas', DX_PLANET) + list(3, 'The rare dashas', DX_RARE) + list(4, `One year at a time: ${varshaData().Y}`, DX_YEAR);
  } else {
    const star = DX_STAR[sel], R = dxRun(sel), m = R.md && dxNow(R.md), a = m && dxNow(m.sub);
    h += `<h4 id="dxhead" tabindex="-1">${esc(dxInfo(sel)[0])}</h4>`;
    if (star) { const [y, why] = star[2](); h += `<p class="lead">${esc(star[1])} ${y ? tag('open', 'm') : tag('closed', '')} ${esc(why)}</p>` + (y ? '' : v5Need('This chart does not meet the condition, so the periods below are shown for study only.')); }
    else h += `<p class="lead">${DX_SIGN[sel] ? 'Read for' : 'It follows'} ${esc(dxInfo(sel)[1])}. ${esc(dxInfo(sel)[2])}</p>`;
    if (DX_NOTE[sel]) h += `<p class="small"><b>About the source.</b> ${esc(DX_NOTE[sel])}</p>`;
    if (sel === 'chaturvidha') h += v5Chips('dxUttara', DX_UTTARA, 'Begin from');
    if (sel === 'rashiyanka') { const l = RULER[v5Lag()], ok = DX.DIG[l][v5Sgn(l)] >= 3; h += `<p>${esc(nm(l))}, lord of the lagna, is in ${SIGNS[v5Sgn(l)]}: ${ok ? tag('strong', 'm') + ' the condition is met.' : tag('not strong', '') + ' the condition is not met, so read it for study only.'}</p>`; }
    if (sel === 'ayu') h += `<p class="note" role="note"><b>A traditional calculation, not a prediction.</b> The years are Ayurdaya\'s arithmetic. They say nothing about any real lifespan, so the last period is left open.</p>`;
    if (!R.md) return box('More dashas', h + v5Need(R.why));
    if (R.year) h += `<p>For the year that began ${fdate(R.md[0].start)}. The Varshaphal panel chooses the year.</p>`;
    if (R.seed == null && R.by && !star) h += `<p>Here it begins from <strong>${esc(nm(R.by))}</strong>${lensTag(R.by)}.</p>`;
    if (R.kind && R.seed == null) h += `<p>By the arc from the Sun to the lagna, this birth belongs to the ${R.kind}.</p>`;
    if (R.seed != null) h += `<p>Here it begins from <strong>${SIGNS[R.seed]}</strong>${R.by ? ` by way of <strong>${esc(nm(R.by))}</strong>${lensTag(R.by)}` : ''}${R.kind ? (sel === 'chakra' ? `, for a birth at ${R.kind}`.replace('at day', 'by day').replace('at night', 'by night') : `, in its ${R.kind} form`) : ''}.</p>`;
    h += m ? `<p>Now: ${dxName(m)}${m.open ? ', the last of the list' : ` until ${fdate(m.end)}`}${a ? `, with ${dxName(a)} as the sub-period until ${fdate(a.end)}` : ''}.</p>` : '<p class="muted">The chosen date is outside its rounds.</p>';
    h += table([R.md[0].id ? 'Lord' : R.md[0].sign != null ? 'Sign' : R.md[0].star != null ? 'Star' : 'Vowel', R.year ? 'Days' : 'Years', 'From', 'To'], R.md.map(p => tr([dxName(p) + (p.cyc ? ` <span class="tiny muted">round ${p.cyc + 1}</span>` : ''), R.year ? ((p.end - p.start) / 864e5).toFixed(1) : +p.y.toFixed(1), fdate(p.start), dxTo(p)], p === m ? 'class="cur"' : '')));
    if (m && m.sub.length) h += `<h4>Sub-periods of ${esc(dxPlain(m))}</h4>` + table(['Sub-period', 'From', 'To'], m.sub.map(p => tr([dxName(p), fdate(p.start), fdate(p.end)], p === a ? 'class="cur"' : '')));
  }
  h += GUESS_S('dashas', 'Sidereal positions and whole signs; the ayanamsa and the node follow the choices under Positions. ¶Star dashas¶The star dashas count from the Moon\'s nakshatra and take off the part already passed at birth; each lord\'s sub-periods start from himself, in proportion to the lords\' years, and the round repeats. Ashtottari and Shashtihayani give each lord three or four stars in a row, and the stars of the group already passed count too. ¶Conditions¶Conditions follow Brihat Parashara Hora Shastra, and the lords they name are the seven grahas, so Scorpio is ruled by Mars and Aquarius by Saturn; for Ashtottari some authors add day and night rules, not used here. ¶Stronger sign¶For the sign dashas, the stronger of two signs is the one with more grahas; then the one Jupiter, Mercury or its lord occupies or sees; then the one with an exalted graha; then the one whose lord is in a sign of the other parity; then dual over fixed over movable; then the more advanced lord. ¶Two lords¶Scorpio and Aquarius take the stronger of their two lords by the same steps, except that a lord standing in the sign yields to one standing outside it; this can differ from the simpler co-lord setting the page uses for Chara dasha. ¶No death dates¶No dasha here gives a date of death: Shoola, Niryana Shoola and Ayu show their periods and nothing more. ¶Comparing and dignity¶The planet and rare dashas compare two grahas by the same steps as two lords. Each place has one dignity, so Mercury in Virgo counts as in his own sign and not as exalted, except in Rashmi, which goes by exaltation alone. ¶Sub-periods¶Where the sources give no rule for sub-periods, Sandhya and Chaturvidha Uttara use the main rule again inside each period, and Rashiyanka divides it into twelve equal parts. Naisargika, Karaka and the other planet dashas that do not repeat are shown to their end. ¶Particular dashas¶Karaka follows the choice of seven or eight karakas under Upagrahas & karakas. Panchasvara uses twelve years to a vowel; another school gives 15, 20, 25, 30 and 10. Kaala is measured by the arc from the Sun to the lagna, not by the clock. Ayu takes its years from the Ayurdaya panel. Varsha Narayana begins from the Muntha, as Rao teaches. ¶Disagreements¶Authors disagree on several of these systems (Sthira, Brahma, Trikona, Mandooka, Navamsha, Kaala, Moola and Tara most of all); this panel follows the versions Jagannatha Hora uses by default, as PyJHora documents them.');
  return box('More dashas', h);
}
document.addEventListener('change', ev => { if (ev.target.id !== 'dxsel') return; V5.dxSel = ev.target.value; v5Save(); REFOCUS = KEEP = '#dxsel'; render(); });
JY_SUBS.push(['dashas', 'More dashas']); JY_EXTRA.dashas = dashasPane;
