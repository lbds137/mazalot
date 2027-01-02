// The rules of src/world/more-core.js and src/jyotish/states-core.js: Zi Wei Dou Shu against 46 made-up births worked out with the open library iztro 2.7 (check/ziwei.json, made by check/iztro_ziwei.js),
// the Chinese calendar against known New Year days, and the rest against small worked cases. Plain node; exits nonzero on any failure.
const fs = require('fs'), path = require('path'), E = require('./engine.js'), R = require('./ziwei.json');
const XC = new Function(fs.readFileSync(path.join(__dirname, '../src/world/more-core.js'), 'utf8') + ';return XC')();
const SX = new Function(fs.readFileSync(path.join(__dirname, '../src/jyotish/states-core.js'), 'utf8') + ';return SX')();
let failed = 0; const check = (name, ok, detail) => { console.log((ok ? 'ok  ' : 'FAIL') + ' ' + name + (detail !== undefined ? ' — ' + detail : '')); if (!ok) failed++; };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b), near = (a, b, e = 1e-6) => Math.abs(a - b) < e, jdn = (y, m, d) => Date.UTC(y, m - 1, d) / 864e5 + 2440588;

{ let el = 0, st = 0, dec = 0, n = 0, mk = 0, marks = 0;
  for (const r of R) {
    const Z = XC.ziwei({ ys: r.ys, yb: r.yb, month: r.month, day: r.day, hour: r.h, fwd: r.f ? r.ys % 2 === 1 : r.ys % 2 === 0 }); if (Z.el[0] !== r.el) el++;
    for (const k in r.s) { n++; if (Z.stars[k] !== r.s[k]) st++; } for (const [b, from] of r.dec) if (Z.pal.find(p => p.b === b).from !== from) dec++;
    for (const k in r.mk) { marks++; if (XC.ZWH_T[Z.four[k]]?.[0] !== r.mk[k]) mk++; }
  }
  check('Zi Wei: elements, stars and ten-year periods agree with iztro', !el && !st && !dec && n === 46 * 28, `${R.length} births, ${n} stars; off: ${el}, ${st}, ${dec}`);
  check('Zi Wei: the four marks agree with iztro, births in the Zi hour included', !mk && marks === 46 * 4 && R.filter(r => r.h === 0).length === 6, `${marks} marks; off: ${mk}`);
  const L = R.map(r => { const j = jdn(r.y, r.m, r.d), q = XC.lunarDate(E.A, j); return q.day === r.day && q.month + (q.leap && q.day > 15 ? 1 : 0) === r.month && ((q.year - 4) % 10 + 10) % 10 === r.ys; });
  check('the Chinese date of each of those births agrees too', L.every(Boolean), `${L.filter(x => !x).length} off`);
  const NY = [[1950, 2, 17], [1985, 2, 20], [2000, 2, 5], [2020, 1, 25], [2023, 1, 22], [2033, 1, 31], [2034, 2, 19]];
  check('Chinese New Year falls on its day', NY.every(([y, m, d]) => { const a = XC.lunarDate(E.A, jdn(y, m, d)), b = XC.lunarDate(E.A, jdn(y, m, d) - 1); return a.year === y && a.month === 1 && a.day === 1 && !a.leap && b.year === y - 1 && b.month === 12; }));
  check('leap months: the 4th of 2020, the 2nd of 2023, the 11th of 2033', [[2020, 6, 1, 4], [2023, 4, 1, 2], [2033, 12, 25, 11]].every(([y, m, d, n]) => { const q = XC.lunarDate(E.A, jdn(y, m, d)); return q.leap && q.month === n; })); }

check('twelfth-parts begin at the sign itself and end with the sign before', near(XC.twelfth(30), 30) && near(XC.twelfth(32.5), 60) && near(XC.twelfth(59.999), 30 - 0.012, 1e-6));
check('the first degree of a sign belongs to its lord, and the eighth again', XC.monoLord(0.5) === 'mars' && XC.monoLord(1.5) === 'sun' && XC.monoLord(7.5) === 'mars' && XC.monoLord(300.5) === 'saturn');
{ const P = { sun: 19, moon: 50, mercury: 80, venus: 110, mars: 118, jupiter: 200, saturn: 21 }, Y = 365.2422, F = XC.balbillus(P, 'sun', true, Y), C = XC.balbillus(P, 'sun', false, Y), by = g => C.find(x => x.g === g);
  check('Balbillus: 129 full years, in zodiacal order from the light', near(F[6].to, 129) && eq(F.map(x => x.g), ['sun', 'saturn', 'moon', 'mercury', 'venus', 'mars', 'jupiter']));
  check('a planet on its exaltation loses nothing, and one opposite loses 180/365 of its years', near(by('sun').to - by('sun').from, 19) && near(by('mars').to - by('mars').from, 15 * (1 - 180 / Y)) && near(by('saturn').to - by('saturn').from, 30 * (1 - 180 / Y)));
  const at = d => XC.balbillus({ ...P, saturn: (201 + d) % 360 }, 'sun', false, Y).find(x => x.g === 'saturn'), len = d => (at(d).to - at(d).from) * Y;
  check('as Delphic Oracle has it: Saturn loses 30 days for each degree from 21° Libra, and in his fall keeps about half', near(len(0) - len(1), 30, 1e-6) && near(len(0) - len(100), 3000, 1e-6) && Math.abs(len(180) / len(0) - 0.5) < 0.01);
  check('sub-periods fill their period and begin with its own lord', C.every(x => x.sub[0].g === x.g && near(x.sub[6].to, x.to))); }
{ const WC = new Function(fs.readFileSync(path.join(__dirname, '../src/western/west-core.js'), 'utf8') + ';return WC')(), o = { tri: 'dorothean', bounds: Object.keys(WC.BOUNDS)[0] };
  check('the triplicity lords and the lords of the signs are those of the Western tab', [...Array(12).keys()].every(s => [true, false].every(day => { const w = WC.lordsAt(s * 30 + 1, day, o); return XC.tripLords(s, day)[0] === w.triplicity && XC.tripLords(s, day)[2] === w.partner && XC.monoLord(s * 30) === w.domicile; }))); }
check('triplicity lords change places by night', eq(XC.tripLords(0, true), ['sun', 'jupiter', 'saturn']) && eq(XC.tripLords(0, false), ['jupiter', 'sun', 'saturn']) && eq(XC.tripLords(3, false), ['mars', 'venus', 'moon']));
check('Bhrigu Bindu: forward from Rahu to the Moon, over the start of the zodiac too', near(XC.bhrigu(10, 50), 30) && near(XC.bhrigu(350, 30), 10) && near(XC.bhrigu(50, 10), 210));
check('badhaka: Aries the 11th, Taurus the 9th, Gemini the 7th', eq([0, 1, 2].map(l => XC.badhaka(l)), [{ house: 11, sign: 10 }, { house: 9, sign: 9 }, { house: 7, sign: 8 }]));
{ const n = s => [...Array(9)].map((_, i) => XC.pushkara(s * 30 + (i + .5) * 10 / 3).ninth ? i + 1 : 0).filter(Boolean); check('pushkara ninths by element', eq([0, 1, 2, 3, 4].map(n), [[7, 9], [3, 5], [6, 8], [1, 3], [7, 9]])); check('pushkara degrees by element', [20.5, 43.5, 83.5, 96.5].every(l => XC.pushkara(l).degree) && !XC.pushkara(21.5).degree); }
check('36 decans and 72 spirits, with ranks', XC.TEST.length === 36 && XC.TEST.filter(x => !x).length === 2 && XC.GOE.length === 72 && XC.GOE.every(g => g.name && g.office && !/undefined/.test(XC.rankOf(g.rank))));
check('Marax, spirit 21, is an earl and president', XC.GOE[20].name === 'Marax' && XC.rankOf(XC.GOE[20].rank) === 'earl and president', XC.rankOf(XC.GOE[20].rank));
check('the spirits run from Bael by day at 0° Aries to Andromalius by night at 30° Pisces', XC.goetic(0, true).name === 'Bael' && XC.goetic(359, true).name === 'Stolas' && XC.goetic(0, false).name === 'Phenex' && XC.goetic(359, false).name === 'Andromalius');
check('4Q186: light, dark and the part on the horizon make nine', [0, 5, 15, 29.9].every(d => { const p = XC.lightParts(d); return p.light + p.dark + 1 === 9; }) && XC.lightParts(15).light === 4);
check('4Q318: Adar opens and closes in Aries, two or three days to a sign', eq([1, 2, 3, 4, 5, 7, 8, 13, 14, 29, 30].map(d => XC.scrollMoon(12, d)), [0, 0, 1, 1, 2, 2, 3, 5, 5, 0, 0]) && XC.scrollMoon(1, 1) === 1);
check('Mandaean calendar: 1 Daula on 8 August 1934, the five days after Shumbulta, and 365 days round', eq(XC.mandaean(jdn(1934, 8, 8)), { month: 10, day: 1 }) && eq(XC.mandaean(jdn(1935, 4, 5)), { month: 5, extra: 1 }) && eq(XC.mandaean(jdn(1935, 4, 10)), { month: 6, day: 1 }) && eq(XC.mandaean(jdn(1935, 8, 8)), { month: 10, day: 1 }) && eq(XC.mandaean(jdn(1935, 2, 4)), { month: 4, day: 1 }));
// ----- Mahabote and Nine Star Ki -----
check('Mahabote: Tuesday 1 January 1991 is of 1352, in Thike; Thursday 3 March 1988 of 1349, in Binga', eq([[1991, 1, 1], [1988, 3, 3]].map(d => { const m = XC.mahabote(jdn(...d)); return [m.year, XC.MB_DAY[m.day][0], XC.MB_HOUSE[m.house][0]]; }), [[1352, 'Tuesday', 'Thike'], [1349, 'Thursday', 'Binga']]));
check('Mahabote: the board holds each day once, and the birth day in its own house', [0, 1, 2, 3, 4, 5, 6].every(i => { const m = XC.mahabote(jdn(2024, 6, 1) + i); return new Set(m.board).size === 7 && m.board[m.house] === m.day; }));
check('Mahabote: the year turns once, in the middle of April', eq([...Array(366)].map((_, i) => jdn(2024, 1, 1) + i).filter(j => XC.mahabote(j).year !== XC.mahabote(j - 1).year).map(j => j - jdn(2024, 4, 1)).map(n => n > 13 && n < 18), [true]));
check('Nine Star Ki: 1.7.8, 3.5.3, and before 4 February the year before', eq([[1991, 1, 280.5], [1988, 3, 342.8], [2026, 2, 314.9], [2026, 2, 315.1]].map(a => { const n = XC.nineStar(...a); return [n.y, n.year, n.month, n.third]; }), [[1990, 1, 7, 8], [1988, 3, 5, 3], [2025, 2, 9, 7], [2026, 1, 8, 7]]));
check('Nine Star Ki: the centre star sits in the centre, and each year moves one place on', XC.kiPal(1, 1) === 5 && XC.kiPal(1, 9) === 6 && XC.kiPal(3, 1) === 7);
// ----- the states, the curses, the junctions, the birds and the past-life chapter -----
{ const base = { sun: 105, moon: 45, mars: 285, mercury: 170, jupiter: 98, venus: 350, saturn: 200, node_true: 75, snode_true: 255 }, C = (L, lag = 0, more = {}) => ({ L: { ...base, ...L }, lag, elong: 90, ghati: 1, good: g => ['jupiter', 'venus', 'moon'].includes(g), ...more }), of = (c, g) => SX.states(c).find(x => x.g === g);
  check('ages: infant to dead in odd signs, dead to infant in even ones', eq([1, 7, 13, 19, 25].map(d => of(C({ sun: d }), 'sun').age), [0, 1, 2, 3, 4]) && eq([31, 37, 43, 49, 55].map(d => of(C({ sun: d }), 'sun').age), [4, 3, 2, 1, 0]));
  check('waking: exalted and own sign awake, fallen asleep, and the nodes have neither waking nor a mood by sign', of(C({ sun: 5 }), 'sun').wake === 'awake' && of(C({ sun: 125 }), 'sun').wake === 'awake' && of(C({ sun: 185 }), 'sun').wake === 'asleep' && of(C({}), 'node_true').wake === '' && !of(C({}), 'node_true').mood.length);
  check('moods: beside the Sun angry, beside Saturn maimed and hungry', /angry/.test(of(C({ mercury: 106 }), 'mercury').mood.join()) && /maimed/.test(of(C({ venus: 201 }), 'venus').mood.join()) && of(C({ venus: 201 }), 'venus').six.includes('hungry'));
  check('doings: every planet moves on by one with the next ghati, and twelve bring it round', SX.states(C({}, 0, { ghati: 2 })).every((x, i) => x.doing === SX.states(C({}))[i].doing % 12 + 1) && eq(SX.states(C({}, 0, { ghati: 13 })).map(x => x.doing), SX.states(C({})).map(x => x.doing)));
  check('doings: twelve words for each of the nine, four of them missing in the copy read', [...Array(9)].every((_, i) => { const g = SX.states(C({}))[i].g; return SX.doText(g, 12) && SX.doText(g, 13) === undefined; }) && SX.states(C({})).flatMap(x => [...Array(12)].map((_, i) => SX.doText(x.g, i + 1))).filter(x => x === '').length === 4);
  const whole = c => SX.curses(c).filter(x => x.met === x.q.length).map(x => x.who + ' ' + x.v);
  check('curses: 64 rules, each with a name and a way it is undone', SX.curses(C({})).length === 64 && SX.curses(C({})).every(x => SX.CURSE[x.who].length === 2 && x.q.length));
  // Aries rising: Rahu in the 5th, Leo, with Mars looking at him from Aquarius (his 7th)
  check('curses: 83.9 is whole with Rahu in the 5th under the eye of Mars, and one short without it', whole(C({ node_true: 130, snode_true: 310, mars: 315 })).includes('serpent 9') && !whole(C({ node_true: 130, snode_true: 310, mars: 345 })).includes('serpent 9'));
  check('curses: the last clause of 83.16 needs only Jupiter with Rahu', whole(C({ jupiter: 80 })).includes('serpent 16, its last clause') && !whole(C({})).includes('serpent 16, its last clause')); }
// the ghati counted from sunrise, taken from the panel's own file with stubs for what it calls
{ const stubs = { mjSet: () => {}, JY_GROUPS: [0, 1, 2, 3, 4].map(() => [0, []]), jyMemo: (k, a, f) => f(), natElong: () => 90, JY_PL: [], NAT: {}, v5Sgn: () => 0, jyIsBenefic: () => false };
  const sx = new Function(...Object.keys(stubs), 'lastSunrise', 'BIRTH', fs.readFileSync(path.join(__dirname, '../src/jyotish/states.js'), 'utf8') + ';return sxChart().ghati'), at = (since, rise = 1e12) => sx(...Object.values(stubs), () => rise, { date: 1e12 + since });
  const got = [0, 144e4, 144e4 + 1, 60 * 144e4, 26 * 36e5, 108e6 - 1, 108e6].map(x => at(x));
  check('the ghati from sunrise runs from 1 to 60, stays 60 near the poles, and is left out after 30 hours or with no sunrise', eq(got, [1, 1, 2, 60, 60, 60, null]) && at(36e5, null) === null, JSON.stringify(got)); }
{ const f = t => (118 + t / 6e4 / 10) % 360, at = m => SX.junction(f, m * 6e4, 120, 48); // a tenth of a degree a minute: 120° at minute 20
  check('junctions: minutes before and after, over 0° too, and none far away', near(at(8).min, -12, 1e-3) && near(at(30).min, 10, 1e-3) && at(20).at === 120 && at(200) === null && near(SX.junction(t => (359 + t / 6e5) % 360, 15 * 6e4, 120, 48).min, 5, 1e-3)); }
{ const f = t => { const m = t / 6e4; return 50 + (m < 0 ? m * 0.5 : m < 5 ? m * 14 : 70 + m - 5); }, x = SX.junction(f, 0, 120, 48); // the rising sign races past 120° five minutes on, though 0° is nearer in degrees
  check('junctions: the knot nearest in time, not the one nearest in degrees', !!x && x.at === 120 && near(x.min, -5, 1e-3), JSON.stringify(x)); }
check('birds: five bright and five dark groups of stars', eq([0, 4, 5, 10, 11, 15, 16, 20, 21, 26].map(s => SX.birdOf(s, false)), [0, 0, 1, 1, 2, 2, 3, 3, 4, 4]) && eq([0, 26].map(s => SX.birdOf(s, true)), [4, 0]));
check('birds: each does all five things in every day and night, and no two the same at once', [0, 1, 2, 3, 4, 5, 6].every(wd => [false, true].every(w => [false, true].every(n => { const D = [0, 1, 2, 3, 4].map(b => SX.birdDay(b, wd, w, n)); return D.every(d => new Set(d).size === 5) && [0, 1, 2, 3, 4].every(i => new Set(D.map(d => d[i])).size === 5); }))));
check('the past-life chapters run from 3 to 111 without the 7th, and Punarvasu 3 is the 30th', SX.karmaChapter(0, 1) === 3 && SX.karmaChapter(0, 4) === 6 && SX.karmaChapter(1, 1) === 8 && SX.karmaChapter(26, 4) === 111 && SX.karmaChapter(6, 3) === 30);
{ const KV = new Function(fs.readFileSync(path.join(__dirname, '../src/data/karma-vipaka.js'), 'utf8') + ';return KARMA_VIPAKA')();
  const want = []; for (let s = 0; s < 27; s++) for (let p = 1; p <= 4; p++) want.push(SX.karmaChapter(s, p));
  const got = Object.keys(KV).map(Number).sort((a, b) => a - b);
  check('Karma Vipaka data covers all 108 star-quarter chapters (3..6, 8..111, no 7)', eq(got, [...want].sort((a, b) => a - b)) && got.length === 108 && !KV[7]);
  const asideCh = new Set([3, 6, 13, 28]);
  const bad = got.filter(n => !Array.isArray(KV[n]) || KV[n].length !== (asideCh.has(n) ? 6 : 5) || KV[n].some(x => typeof x !== 'string' || x.trim().length < 20 || /\b(TODO|TBD|FIXME|placeholder|lorem)\b/i.test(x)));
  check('every Karma Vipaka chapter has 5 non-empty plain-English parts (plus a 6th general-chapter aside on ch 3, 6, 13, 28)', !bad.length, bad.slice(0, 5).join(', ') || undefined);
  const second = got.filter(n => KV[n].some(x => /\byou(r|s|rs|rself|rselves)?\b/i.test(x)));
  check('Karma Vipaka retellings avoid second-person phrasing', !second.length, second.slice(0, 5).join(', ') || undefined);
  const slashed = got.filter(n => KV[n].some(x => /\//.test(x)));
  check('Karma Vipaka retellings contain no slash alternatives', !slashed.length, slashed.slice(0, 5).join(', ') || undefined);
  check('all 108 Karma Vipaka chapters are distinct', new Set(got.map(n => JSON.stringify(KV[n]))).size === 108);
  check('Karma Vipaka spot-checks match chapters 3, 6, 52 and 111',
    /Narahari/.test(KV[3][0]) && /Lagnasharma/.test(KV[3][0]) &&
    /Lakshmana/.test(KV[6][0]) && /Kalyani/.test(KV[6][0]) &&
    /Bhojakata/.test(KV[52][0]) && /goldsmith/.test(KV[52][0]) &&
    /Chandrasharma/.test(KV[111][0]) && /Krishnadasa/.test(KV[111][0])); }
// The bird table cell by cell, and how often each rule is met over made-up charts from a fixed generator. states.json is a pin of what the code
// gives, not a second source: `node natal-orrery/check/more.js --pin` rewrites it after a change that is meant.
{ const birds = []; for (let b = 0; b < 5; b++) for (const w of [false, true]) for (const n of [false, true]) birds.push([0, 1, 2, 3, 4, 5, 6].map(wd => SX.birdDay(b, wd, w, n).join('')).join(' '));
  let seed = 1; const rnd = x => (seed = (seed * 48271) % 2147483647) % x, G = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'node_true'], rules = {}, states = {}, add = (o, k) => o[k] = (o[k] || 0) + 1; let any = 0, clause = 0;
  for (let i = 0; i < 4000; i++) {
    const L = Object.fromEntries(G.map(g => [g, rnd(36000) / 100])); L.snode_true = (L.node_true + 180) % 360;
    const c = { L, lag: rnd(12), elong: rnd(360), ghati: 1 + rnd(60), good: g => ['jupiter', 'venus', 'moon'].includes(g) }, whole = SX.curses(c).filter(x => x.met === x.q.length);
    if (whole.length) any++; for (const x of whole) { add(rules, `${x.who} ${x.v}`); if (x.v === '16, its last clause') clause++; }
    for (const x of SX.states(c)) for (const k of [x.wake, ...x.mood, ...x.six, 'doing ' + x.doing].filter(Boolean)) add(states, `${x.g} ${k}`);
  }
  const sorted = o => Object.fromEntries(Object.entries(o).sort()), got = { birds, carriers: any, rules: sorted(rules), states: sorted(states) }, file = path.join(__dirname, 'states.json');
  if (process.argv.includes('--pin')) fs.writeFileSync(file, JSON.stringify(got, null, 1) + '\n');
  const want = JSON.parse(fs.readFileSync(file, 'utf8')), off = k => Object.keys({ ...got[k], ...want[k] }).filter(x => got[k][x] !== want[k][x]);
  for (const [k, name] of [['birds', 'the bird table, cell by cell'], ['rules', 'how often each curse is whole'], ['states', 'how often each state of each planet comes up']]) check(`pinned: ${name}`, !off(k).length, off(k).slice(0, 5).join(', ') || undefined);
  check('pinned: charts with a curse whole, about one in four, and the last clause of 83.16 in about one in thirteen', got.carriers === want.carriers && Math.abs(any / 4000 - 0.25) < 0.05 && Math.abs(4000 / clause - 13) < 2, `${any}, ${clause}`); }
// the 27 Devi star stories table: order, Devi names, honest labels, lengths, uniqueness, and no "tab" wording inside .pane
{ const ssSrc = fs.readFileSync(path.join(__dirname, '../src/data/star-stories.js'), 'utf8');
  const stories = new Function(`${ssSrc};return STAR_STORIES;`)();
  const stateSrc = fs.readFileSync(path.join(__dirname, '../src/app/01-state-and-chart.js'), 'utf8');
  const m = stateSrc.match(/const SHAKTA_NAK_DEITY = (\{[^\n]+\});/);
  const deviMap = m ? new Function(`return ${m[1]};`)() : {};
  const tradN = stories.filter(s => s && s.kind === 'trad').length, ownN = stories.filter(s => s && s.kind === 'own').length;
  check('star stories: 27 entries matching E.NAK and SHAKTA_NAK_DEITY in order',
    Array.isArray(stories) && stories.length === 27 && stories.every((s, i) => s && s.name === E.NAK[i] && s.devi === deviMap[E.NAK[i]]),
    `count=${Array.isArray(stories) ? stories.length : -1}`);
  check('star stories: 11 traditional and 16 our own telling, valid text, no duplicates, no "tab" word',
    tradN === 11 && ownN === 16 &&
    stories.every(s => (s.kind === 'trad' || s.kind === 'own') && typeof s.story === 'string' && s.story.length >= 140 && typeof s.src === 'string' && s.src.length >= 25 && !/\btabs?\b/i.test(s.story + ' ' + s.src)) &&
    new Set(stories.map(s => s.story)).size === 27,
    `trad=${tradN}, own=${ownN}`);
  const msSrc = fs.readFileSync(path.join(__dirname, '../src/data/method-sources-v6.js'), 'utf8');
  const smLine = (msSrc.match(/starmyths:\s*[^\n]+/) || [''])[0];
  check('star stories: METHOD_SRC starmyths matches trad/own counts',
    smLine.includes(`${tradN} traditional star stories`) && smLine.includes(`${ownN} original tellings`),
    smLine ? `found` : 'missing');
  const panelSrc = fs.readFileSync(path.join(__dirname, '../src/jyotish/star-stories.js'), 'utf8');
  const fnMatch = panelSrc.match(/const ssBody = [\s\S]*?\n\};/);
  const ssBodyFn = fnMatch ? new Function('esc', `${fnMatch[0]};return ssBody;`)(s => s) : null;
  const maxPara = ssBodyFn ? Math.max(...stories.flatMap(s => [...ssBodyFn(s.story).matchAll(/<p class="ssbody">([\s\S]*?)<\/p>/g)].map(x => x[1].length))) : Infinity;
  const exactJoin = ssBodyFn && stories.every(s => [...ssBodyFn(s.story).matchAll(/<p class="ssbody">([\s\S]*?)<\/p>/g)].map(x => x[1]).join(' ') === s.story);
  check('star stories: ssBody keeps all wording exact and every paragraph <= 450 chars',
    !!ssBodyFn && exactJoin && maxPara <= 450 && ssBodyFn('Unpunctuated tail. Second! Third') === '<p class="ssbody">Unpunctuated tail. Second! Third</p>',
    `maxPara=${maxPara}, exactJoin=${exactJoin}`); }
// ----- TASK-124: BaZi year & pillar interactions (src/world/bazi-core.js) -----
{ const BZ = new Function(fs.readFileSync(path.join(__dirname, '../src/world/bazi-core.js'), 'utf8') + ';return BZ')();
  // Ten Gods for Yang Wood (Jia=0) and Yin Fire (Ding=3)
  check('BaZi Ten Gods: all ten for Yang Wood (Jia)',
    eq([...Array(10)].map((_, i) => BZ.tenGod(0, i).name), ['Friend', 'Rob Wealth', 'Eating God', 'Hurting Officer', 'Indirect Wealth', 'Direct Wealth', 'Seven Killings', 'Direct Officer', 'Indirect Resource', 'Direct Resource']));
  check('BaZi Ten Gods: Yin Fire (Ding) day master spot checks',
    BZ.tenGod(3, 3).name === 'Friend' && BZ.tenGod(3, 2).name === 'Rob Wealth' && BZ.tenGod(3, 5).name === 'Eating God' && BZ.tenGod(3, 4).name === 'Hurting Officer' &&
    BZ.tenGod(3, 7).name === 'Indirect Wealth' && BZ.tenGod(3, 6).name === 'Direct Wealth' && BZ.tenGod(3, 9).name === 'Seven Killings' && BZ.tenGod(3, 8).name === 'Direct Officer' &&
    BZ.tenGod(3, 1).name === 'Indirect Resource' && BZ.tenGod(3, 0).name === 'Direct Resource');
  // Hidden stems with Ten Gods: Yin (Tiger=2) holds Jia (main), Bing, Wu
  check('BaZi hidden stems: Yin holds Jia/Bing/Wu with main qi flagged',
    eq(BZ.hiddenWithGods(0, 2).map(h => [h.stem, h.main, h.tg.name]), [[0, true, 'Friend'], [2, false, 'Eating God'], [4, false, 'Indirect Wealth']]));
  // Kong Wang (empty branches) for all six Xun heads plus Wu-Wu (idx 54, Jia-Yin Xun -> Zi, Chou)
  check('BaZi Kong Wang: all six Xun groups and Wu-Wu',
    eq([[0, 0], [0, 10], [0, 8], [0, 6], [0, 4], [0, 2]].map(([s, b]) => BZ.emptyBranches(BZ.pillar(BZ.cycOf(s, b)))), [[10, 11], [8, 9], [6, 7], [4, 5], [2, 3], [0, 1]]) &&
    eq(BZ.emptyBranches(BZ.pillar(BZ.cycOf(4, 6))), [0, 1]));
  // Heavenly Stem combinations (Five Combinations) and clashes (Four Clashes)
  check('BaZi stem relations: five combos and four clashes',
    [[0, 5, 'Earth'], [1, 6, 'Metal'], [2, 7, 'Water'], [3, 8, 'Wood'], [4, 9, 'Fire']].every(([a, b, el]) => BZ.stemRelation(a, b)?.kind === 'combo' && BZ.stemRelation(a, b)?.element === el) &&
    [[0, 6], [1, 7], [2, 8], [3, 9]].every(([a, b]) => BZ.stemRelation(a, b)?.kind === 'clash') &&
    BZ.stemRelation(0, 1) === null);
  // Branch pair interactions
  const kinds = (a, b) => BZ.branchPairRelations(a, b).map(r => r.kind);
  check('BaZi six harmonies (elements included)',
    [[0, 1, 'Earth'], [2, 11, 'Wood'], [3, 10, 'Fire'], [4, 9, 'Metal'], [5, 8, 'Water'], [6, 7, 'Fire']].every(([a, b, el]) => BZ.branchPairRelations(a, b).some(r => r.kind === 'harmony6' && r.element === el)));
  check('BaZi six clashes, six harms, and six destructions',
    [[0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11]].every(([a, b]) => kinds(a, b).includes('clash')) &&
    [[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]].every(([a, b]) => kinds(a, b).includes('harm')) &&
    [[0, 9], [6, 3], [4, 1], [10, 7], [2, 11], [5, 8]].every(([a, b]) => kinds(a, b).includes('destruction')));
  check('BaZi punishments (San Ming Tong Hui names) and self-punishments',
    BZ.branchPairRelations(0, 3).some(r => r.kind === 'punishment' && r.hanzi === '无礼之刑' && r.full) &&
    BZ.branchPairRelations(2, 5).some(r => r.kind === 'punishment' && r.hanzi === '无恩之刑' && !r.full) &&
    BZ.branchPairRelations(1, 7).some(r => r.kind === 'punishment' && r.hanzi === '恃势之刑' && !r.full) &&
    [4, 6, 9, 11].every(b => BZ.branchPairRelations(b, b).some(r => r.kind === 'punishment' && r.hanzi === '自刑' && r.full)) &&
    ![0, 1, 2, 3, 5, 7, 8, 10].some(b => kinds(b, b).includes('punishment')));
  check('BaZi multi-relation pairs never drop simultaneous hits',
    eq(kinds(5, 8).sort(), ['destruction', 'harmony6', 'punishment']) &&
    eq(kinds(1, 7).sort(), ['clash', 'punishment']) &&
    eq(kinds(2, 5).sort(), ['harm', 'punishment']));
  // Tai Sui checks for 2027 Goat (Wei=7) and 2026 Horse (Wu=6)
  check('BaZi Tai Sui: Ox in 2027 (Chong + Xing), Rat (Hai), Dog (Xing + Po), Goat (Zhi), Horse (Harmony)',
    eq(BZ.taiSuiForBranch(1, 7).offenses.map(o => o.kind).sort(), ['chong', 'xing']) &&
    eq(BZ.taiSuiForBranch(0, 7).offenses.map(o => o.kind), ['hai']) &&
    eq(BZ.taiSuiForBranch(10, 7).offenses.map(o => o.kind).sort(), ['po', 'xing']) &&
    eq(BZ.taiSuiForBranch(7, 7).offenses.map(o => o.kind), ['zhi']) &&
    !BZ.taiSuiForBranch(6, 7).offended && BZ.taiSuiForBranch(6, 7).harmonies.some(r => r.kind === 'harmony6') &&
    BZ.taiSuiForBranch(6, 6).offenses.map(o => o.kind).sort().join() === 'xing,zhi');
  // Strict pillar index validation (L2) and Five Tigers monthPillar helper (L3)
  const throwsRange = fn => { try { fn(); return false; } catch (e) { return e instanceof RangeError; } };
  check('BaZi pillar rejects invalid indices and monthPillar follows Five Tigers',
    throwsRange(() => BZ.pillar(BZ.cycOf(0, 1))) && throwsRange(() => BZ.pillar(-1)) && throwsRange(() => BZ.pillar(60)) &&
    (() => { const p = BZ.monthPillar(0, 0); return p.s === 2 && p.b === 2; })() &&
    (() => { const p = BZ.monthPillar(3, 0); return p.s === 8 && p.b === 2; })() &&
    (() => { const p = BZ.monthPillar(3, 11); return p.s === 9 && p.b === 1; })());
  // Exact 2027 Lichun (Feb 4, 2027 09:46 Beijing) vs lunar New Year (Feb 6, 2027) and rollover
  const yPre = BZ.yearInfo(E.A, XC.lunarDate, new Date('2027-02-04T01:00:00Z'));
  const yGap = BZ.yearInfo(E.A, XC.lunarDate, new Date('2027-02-05T04:00:00Z'));
  const yMid = BZ.yearInfo(E.A, XC.lunarDate, new Date('2027-06-15T04:00:00Z'));
  const bjDay = d => new Date(d.getTime() + 8 * 36e5).toISOString().slice(0, 10);
  check('BaZi 2027 Lichun (Feb 4 Beijing) vs lunar New Year (Feb 6) and pillar rollover',
    bjDay(yPre.calLichun) === '2027-02-04' && `${yPre.calCny.y}-${String(yPre.calCny.m).padStart(2, '0')}-${String(yPre.calCny.d).padStart(2, '0')}` === '2027-02-06' &&
    yPre.Y === 2026 && BZ.STEMS[yPre.yr.s][0] + BZ.BRANCHES[yPre.yr.b][0] === '丙午' &&
    yGap.Y === 2027 && BZ.STEMS[yGap.yr.s][0] + BZ.BRANCHES[yGap.yr.b][0] === '丁未' &&
    yMid.months.length === 12 && yMid.months[0].p.b === 2 && yMid.months[11].p.b === 1);
  // Fast cnyOf across known years, bjStart midnight UTC+8, caching, and 2028 festival-before-Lichun (M1, L1, L8)
  const CNY_CASES = [[1950, 2, 17], [1985, 2, 20], [2000, 2, 5], [2020, 1, 25], [2023, 1, 22], [2027, 2, 6], [2028, 1, 26], [2033, 1, 31], [2034, 2, 19]];
  check('BaZi cnyOf matches known years and sets Beijing midnight bjStart',
    CNY_CASES.every(([y, m, d]) => {
      const c = BZ.cnyOf(E.A, XC.lunarDate, y);
      return !!c && c.y === y && c.m === m && c.d === d && c.bjStart.getTime() === Date.UTC(y, m - 1, d) - 8 * 36e5;
    }));
  const y28Gap = BZ.yearInfo(E.A, XC.lunarDate, new Date('2028-01-28T04:00:00Z'));
  const y28Post = BZ.yearInfo(E.A, XC.lunarDate, new Date('2028-02-05T04:00:00Z'));
  check('BaZi 2028 festival-before-Lichun rollover, caching, and no yrCny',
    `${y28Gap.calCny.y}-${String(y28Gap.calCny.m).padStart(2, '0')}-${String(y28Gap.calCny.d).padStart(2, '0')}` === '2028-01-26' &&
    bjDay(y28Gap.calLichun) === '2028-02-04' &&
    y28Gap.Y === 2027 && BZ.STEMS[y28Gap.yr.s][0] + BZ.BRANCHES[y28Gap.yr.b][0] === '丁未' &&
    y28Post.Y === 2028 && BZ.STEMS[y28Post.yr.s][0] + BZ.BRANCHES[y28Post.yr.b][0] === '戊申' &&
    yGap.months === yMid.months && !('yrCny' in yMid));
  // Beijing-time calendar year near Jan 1 and no unused xunHead export (PR #291 round-2 lows)
  const yJan1Bj = BZ.yearInfo(E.A, XC.lunarDate, new Date('2026-12-31T18:00:00Z'));
  check('BaZi yearInfo uses Beijing-time gy around Jan 1 and drops unused xunHead',
    yJan1Bj.gy === 2027 && yJan1Bj.Y === 2026 && BZ.STEMS[yJan1Bj.yr.s][0] + BZ.BRANCHES[yJan1Bj.yr.b][0] === '丙午' &&
    !('xunHead' in BZ));
  // Alliance completions: natal Yin(2)+Xu(10) completes Fire Three Harmony in Wu month (m=4, June);
  // natal Mao(3) + 2027 year Wei(7) completes Wood Three Harmony in Hai month (m=9, November)
  const natalA = [{ label: 'Year', p: BZ.pillar(BZ.cycOf(0, 2)) }, { label: 'Month', p: BZ.pillar(BZ.cycOf(2, 10)) }, { label: 'Day', p: BZ.pillar(BZ.cycOf(1, 3)) }];
  const al = BZ.allianceCompletions(natalA, yMid);
  const fire3 = al.find(x => x.name === 'Fire Three Harmony');
  const wood3 = al.find(x => x.name === 'Wood Three Harmony');
  check('BaZi alliance completion dates: Fire Three Harmony (June Wu) and Wood Three Harmony (Nov Hai)',
    !!fire3 && fire3.status === 'month-natal' && fire3.month.p.b === 6 && fire3.month.m === 4 &&
    !!wood3 && wood3.status === 'month-year' && wood3.month.p.b === 11 && wood3.month.m === 9);
  // No "tab" wording and method paragraphs under BLOCK_LIMIT
  const bySrc = fs.readFileSync(path.join(__dirname, '../src/world/bazi-year.js'), 'utf8');
  const gm = bySrc.match(/GUESS_S\('baziyear',\s*([\s\S]*?)\);/);
  const guessText = gm ? new Function(`return ${gm[1]};`)() : '';
  const paras = guessText.split('¶').map(s => s.trim());
  check('BaZi year panel: no "tab" word in prose and method paragraphs <= 450 chars',
    !!guessText && !/\btabs?\b/i.test(guessText) && paras.every(p => p.length <= 450),
    `maxPara=${Math.max(...paras.map(p => p.length))}`); }
    `maxPara=${Math.max(...paras.map(p => p.length))}`);
  // ----- TASK-130: Pillars together (compareCharts & jointAlliances) -----
  const cA = { name: 'A', dy: BZ.pillar(BZ.cycOf(0, 0)), yr: BZ.pillar(BZ.cycOf(3, 1)), pillars: [{ label: 'Year', p: BZ.pillar(BZ.cycOf(3, 1)) }, { label: 'Day', p: BZ.pillar(BZ.cycOf(0, 0)) }] }; // Jia-Zi day (empty Xu=10, Hai=11), Ding-Chou year
  const cB = { name: 'B', dy: BZ.pillar(BZ.cycOf(5, 1)), yr: BZ.pillar(BZ.cycOf(9, 7)), pillars: [{ label: 'Year', p: BZ.pillar(BZ.cycOf(9, 7)) }, { label: 'Day', p: BZ.pillar(BZ.cycOf(5, 1)) }] }; // Ji-Chou day (empty Wu=6, Wei=7), Gui-Wei year
  const cmpAB = BZ.compareCharts(cA, cB);
  const cmpCross = BZ.compareCharts(
    { ...cA, pillars: [...cA.pillars, { label: 'Month', p: BZ.pillar(BZ.cycOf(0, 6)) }] }, // Wu(6) fills B's empty
    { ...cB, pillars: [...cB.pillars, { label: 'Month', p: BZ.pillar(BZ.cycOf(0, 10)) }] } // Xu(10) fills A's empty
  );
  check('BaZi compareCharts: mutual Ten Gods, stem combo, Day harmony, Year clash+punish, Kong Wang cross-hit',
    cmpAB.dm.aSeesB.name === 'Direct Wealth' && cmpAB.dm.bSeesA.name === 'Direct Officer' &&
    cmpAB.dm.stemRel?.kind === 'combo' && cmpAB.dm.stemRel?.element === 'Earth' &&
    cmpAB.dayBranchRels.some(r => r.kind === 'harmony6') &&
    cmpAB.yearBranchRels.some(r => r.kind === 'clash') && cmpAB.yearBranchRels.some(r => r.kind === 'punishment') &&
    cmpAB.pairs.length >= 2 &&
    cmpCross.emptyCross.aEmptyHitByB.some(h => h.kind === 'fill' && h.branch === 10) &&
    cmpCross.emptyCross.bEmptyHitByA.some(h => h.kind === 'fill' && h.branch === 6));
  // Joint triad: A has Yin(2)+Wu(6), B has Xu(10) -> Fire Three Harmony formed across A & B (joint-natal)
  const jSolo = { name: 'Solo', pillars: [{ label: 'Year', p: BZ.pillar(BZ.cycOf(0, 2)) }, { label: 'Month', p: BZ.pillar(BZ.cycOf(2, 6)) }, { label: 'Day', p: BZ.pillar(BZ.cycOf(4, 10)) }] };
  const jA = { name: 'A', pillars: [{ label: 'Year', p: BZ.pillar(BZ.cycOf(0, 2)) }, { label: 'Day', p: BZ.pillar(BZ.cycOf(2, 6)) }] };
  const jB = { name: 'B', pillars: [{ label: 'Year', p: BZ.pillar(BZ.cycOf(4, 10)) }] };
  const jC = { name: 'C', pillars: [{ label: 'Day', p: BZ.pillar(BZ.cycOf(6, 0)) }] };
  const jD = { name: 'D', pillars: [{ label: 'Day', p: BZ.pillar(BZ.cycOf(8, 8)) }] };
  const jE = { name: 'E', pillars: [{ label: 'Day', p: BZ.pillar(BZ.cycOf(0, 4)) }] };
  const jF = { name: 'F', pillars: [{ label: 'Day', p: BZ.pillar(BZ.cycOf(1, 3)) }] };
  const jG = { name: 'G', pillars: [{ label: 'Day', p: BZ.pillar(BZ.cycOf(3, 3)) }] };
  // Joint-natal included, solo-complete excluded
  const ja1 = BZ.jointAlliances([jA, jB], yMid);
  const jaSolo = BZ.jointAlliances([jSolo, { name: 'Other', pillars: [{ label: 'Day', p: BZ.pillar(BZ.cycOf(1, 3)) }] }], yMid);
  // 2-person + year (2027 Wei=7): F has Mao(3), H has Hai(11) -> Wood Three Harmony completed by year
  const jH = { name: 'H', pillars: [{ label: 'Day', p: BZ.pillar(BZ.cycOf(1, 11)) }] };
  const jaYear = BZ.jointAlliances([jF, jH], yMid);
  // 2-person + month: A(Shen=8) + B(Zi=0) -> Water Three Harmony in Chen month (m=2, April)
  const jaMonth = BZ.jointAlliances([jD, jC], yMid);
  // 3-person triad: C(Zi=0) + D(Shen=8) + E(Chen=4) -> Water Three Harmony joint-natal
  const ja3 = BZ.jointAlliances([jC, jD, jE], yMid);
  // Single chart covering all present branches must be excluded for year, month-natal, and month-year
  const jFH = { name: 'FH', pillars: [{ label: 'Day', p: BZ.pillar(BZ.cycOf(1, 3)) }, { label: 'Month', p: BZ.pillar(BZ.cycOf(1, 11)) }] }; // Mao+Hai
  const jDC = { name: 'DC', pillars: [{ label: 'Day', p: BZ.pillar(BZ.cycOf(8, 8)) }, { label: 'Month', p: BZ.pillar(BZ.cycOf(0, 0)) }] }; // Shen+Zi
  const jaSoloYear = BZ.jointAlliances([jFH, jG], yMid); // FH already makes Mao+Hai + year Wei alone
  const jaSoloMonth = BZ.jointAlliances([jDC, jD], yMid); // DC already makes Shen+Zi + month Chen alone
  const jaShared = BZ.jointAlliances([jF, jG], yMid); // Both only have Mao: neither contributes a distinct branch
  const jaSingle = BZ.jointAlliances([jF, { name: 'Z', pillars: [{ label: 'Day', p: BZ.pillar(BZ.cycOf(0, 0)) }] }], yMid);
  check('BaZi jointAlliances: joint-natal, solo-excluded (natal/year/month), year, month, and 3-person rules',
    ja1.some(x => x.name === 'Fire Three Harmony' && x.status === 'joint-natal') &&
    !jaSolo.some(x => x.name === 'Fire Three Harmony') &&
    jaYear.some(x => x.name === 'Wood Three Harmony' && x.status === 'year') &&
    !jaSoloYear.some(x => x.name === 'Wood Three Harmony') &&
    jaMonth.some(x => x.name === 'Water Three Harmony' && x.status === 'month-natal' && x.month.p.b === 4) &&
    !jaSoloMonth.some(x => x.name === 'Water Three Harmony') &&
    ja3.some(x => x.name === 'Water Three Harmony' && x.status === 'joint-natal' && x.holders.length === 3) &&
    !jaShared.some(x => x.name === 'Wood Three Harmony') &&
    !jaSingle.some(x => x.name === 'Wood Three Harmony'));
  // No "tab" wording and method paragraphs <= 450 chars in bazi-together.js
  const btSrc = fs.readFileSync(path.join(__dirname, '../src/world/bazi-together.js'), 'utf8');
  const btm = btSrc.match(/GUESS_S\('bazitogether',\s*([\s\S]*?)\);/);
  const btGuess = btm ? new Function(`return ${btm[1]};`)() : '';
  const btParas = btGuess.split('¶').map(s => s.trim());
  check('BaZi together panel: no "tab" word in prose and method paragraphs <= 450 chars',
    !!btGuess && !/\btabs?\b/i.test(btGuess) && btParas.every(p => p.length <= 450),
    `maxPara=${Math.max(...btParas.map(p => p.length))}`); }
process.exit(failed ? 1 : 0);
