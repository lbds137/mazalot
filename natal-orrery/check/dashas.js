// Holds the dasha rules (src/jyotish/dasha-core.js and dasha-rare.js) to sequences computed by PyJHora 5 (AGPL-3.0) for 80 random skies of no one's birth, 40 for each file.
// A row gives the main periods, then the sub-periods of the first, then (where part of it had passed at birth) how many of its years were gone.
// Left out of dashas.json: rows where PyJHora departs from its own stated rule for the stronger of two lords, and one where it measures combustion across 0 Aries the long way round.
// Ayu and Varsha Narayana have no reference rows (PyJHora marks its Ayu unfinished, and seeds the other from the wrong lagna), so only their shape is checked. The three conditions that ask where a lord stands are checked on skies made for the purpose.
// Shashtihayani is held to PyJHora for its lord only: PyJHora leaves the stars of the group already passed out of the balance, which the note to Parashara's rule (46.40-41, worked as Ashtottari) counts. Cases worked by hand stand below.
// Karaka: PyJHora drops a karaka that stands in the lagna, and the example under Parashara 46.178 gives it twelve years. In those skies the others' years are held to PyJHora, and the sub-periods are not.
// Usage: node check/dashas.js
const fs = require('fs'), path = require('path');
const src = f => fs.readFileSync(path.join(__dirname, '../src/jyotish/' + f), 'utf8'), { DX, DR } = new Function(src('dasha-core.js') + src('dasha-rare.js') + '; return { DX, DR };')();
const word = q => (q.g || (q.s != null ? q.s : q.n != null ? 'n' + q.n : 'v' + q.v));
let bad = 0, n = 0, skipped = 0; const seen = {};
for (const [i, c] of JSON.parse(fs.readFileSync(path.join(__dirname, 'dashas.json'), 'utf8')).entries()) for (const k in c.want) {
  if (k === 'karaka' && c.kar.some(g => DX.at(c.P, g) === DX.at(c.P, 'asc'))) { // the years alone, without those in the lagna
    const L = DX.at(c.P, 'asc'), mine = DR.RUN.karaka(c.P, c).md, rest = mine.filter(q => DX.at(c.P, q.g) !== L).map(q => q.g + ':' + q.y.toFixed(2)).join(' '), ref = c.want[k].split(' | ')[0].split(' ').map(z => z.split(':')).map(([g, y]) => g + ':' + (+y).toFixed(2)).join(' '); n++; skipped++;
    if (rest !== ref || mine.some(q => DX.at(c.P, q.g) === L && q.y !== 12)) { bad++; console.error('FAIL', i, k, rest, 'expected', ref); }
    continue;
  }
  let ok, got; n++; seen[k] = (seen[k] || 0) + 1;
  if (DX.STAR[k]) { const s = DX.starStart(k, c.P.moon), [g, y] = DX.STAR[k].L[s.i], [wg, wy] = c.want[k].split(' '); got = `${g} ${(s.gone * y).toFixed(2)}`; ok = g === wg && (k === 'shashtihayani' || Math.abs(s.gone * y - wy) < 0.03); }
  else if (DR.RUN[k]) {
    const R = DR.RUN[k](c.P, c), [md, sb, gone] = c.want[k].split(' | '), tol = k === 'patyayini' ? 5e-5 : 0.02, same = (L, w, f) => { const W = w.split(' ').map(z => z.split(':')); return L.length >= W.length && W.every(([a, y], j) => String(word(L[j])) === a && Math.abs(f(L[j]) - y) < tol); };
    const S1 = R.sub(R.md[0]), T = S1.reduce((a, q) => a + q.w, 0); ok = same(R.md, md, q => q.y) && same(S1, sb, q => q.w / T * R.md[0].y) && (gone == null) === (R.gone == null) && (gone == null || Math.abs(R.gone * R.md[0].y - gone) < 0.03); got = R.md.map(q => word(q) + ':' + q.y.toFixed(2)).join(' ') + ' | ' + S1.map(word).join(' ') + ' | ' + R.gone;
  }
  else {
    const R = DX.SIGN[k](c.P, c), [md, sb, gone] = c.want[k].split(' | '); got = R ? R.md.slice(0, 12).map(q => q.s + ':' + q.y).join(' ') + ' | ' + R.sub(R.md[0].s).join(' ') : 'none';
    ok = got === md + ' | ' + sb && R.md.every(q => new Set(R.sub(q.s)).size === 12) && (gone == null) === (R.gone == null) && (gone == null || Math.abs(R.gone * R.md[0].y - gone) < 0.03);
  }
  if (!ok) { bad++; console.error('FAIL', i, k, got, 'expected', c.want[k]); }
}
for (const k in DX.STAR) { const T = DX.STAR[k], sum = T.L.reduce((a, x) => a + x[1], 0); if (sum !== T.n) { bad++; console.error('FAIL', k, 'years add to', sum); } }
for (const c of JSON.parse(fs.readFileSync(path.join(__dirname, 'dashas.json'), 'utf8'))) {
  const a = DR.RUN.ayu(c.P, { ayu: { by: 'sun', y: Object.fromEntries(Object.keys(c.P).map(g => [g, 5])) } }), v = DR.RUN.varshanarayana(c.P, { muntha: 3 }); n += 2;
  if (a.md.length !== 8 || a.md[0].g !== 'sun') { bad++; console.error('FAIL ayu', a.md.map(word).join(' ')); }
  if (v.md.reduce((t, q) => t + q.y, 0) < 1.19 || ![3, 9].includes(v.seed)) { bad++; console.error('FAIL varshanarayana', v.seed); }
}
// Chaturvidha Uttara from its other three beginnings
let ut = 0; for (const [i, c] of JSON.parse(fs.readFileSync(path.join(__dirname, 'dashas.json'), 'utf8')).entries()) for (const u in c.uttara || {}) { n++; ut++; const g = DR.RUN.chaturvidha(c.P, { uttara: u }).seed; if (g !== c.uttara[u]) { bad++; console.error('FAIL', i, 'chaturvidha from', u, g, 'expected', c.uttara[u]); } }
if (ut < 100) { bad++; console.error('FAIL', 'only', ut, 'other beginnings tried'); }
// the conditions: grahas given by sign, 15 degrees in; the rest in Aries
const sky = o => Object.fromEntries(DX.G9.concat('asc').map(g => [g, (o[g] || 0) * 30 + 15])), say = (name, got, want) => { n++; if (got !== want) { bad++; console.error('FAIL', name, got, 'expected', want); } };
// a star is 13°20′. 45° is 3/8 through Rohini, the Sun's 1st of 4; 60° half through Mrigashira, his 2nd; 260° half through Purva Ashadha, the 3rd of Venus's 3
const passed = moon => { const s = DX.starStart('shashtihayani', moon), [g, y] = DX.STAR.shashtihayani.L[s.i]; return `${g} ${(s.gone * y).toFixed(4)}`; };
say('Shashtihayani, Moon at 45', passed(45), 'sun 0.9375'); say('Shashtihayani, Moon at 60', passed(60), 'sun 3.7500'); say('Shashtihayani, Moon at 260', passed(260), 'venus 5.0000');
say('Ashtottari, Scorpio rising: Mars rules, not Ketu', DX.COND.ashtottari(sky({ asc: 7, mars: 2, snode_true: 9, node_true: 3 })).l, 'mars');
say('Ashtottari, Scorpio rising, Rahu 2nd from Mars', DX.COND.ashtottari(sky({ asc: 7, mars: 2, snode_true: 9, node_true: 3 })).ok, false);
say('Ashtottari, Cancer rising, Rahu 5th from the Moon', DX.COND.ashtottari(sky({ asc: 3, moon: 6, node_true: 10 })).ok, true);
say('Ashtottari, Rahu in the lagna', DX.COND.ashtottari(sky({ asc: 3, moon: 3, node_true: 3 })).ok, false);
say('Chaturashiti, Taurus rising, Saturn in the 10th, Rahu elsewhere', DX.COND.chaturashiti(sky({ asc: 1, saturn: 10, node_true: 9 })).ok, true);
say('Chaturashiti, Taurus rising, Rahu in the 10th, Saturn elsewhere', DX.COND.chaturashiti(sky({ asc: 1, saturn: 9, node_true: 10 })).ok, false);
say('Dwisaptati, Leo rising, Saturn in the lagna', DX.COND.dwisaptati(sky({ asc: 4, sun: 0, saturn: 4, node_true: 1 })).ok, true);
say('Dwisaptati, Leo rising, Rahu in the lagna', DX.COND.dwisaptati(sky({ asc: 4, sun: 0, saturn: 1, node_true: 4 })).ok, false);
// Karaka: one in the lagna has twelve years, as the others have the signs counted to them
const kar = ['saturn', 'mars', 'venus', 'jupiter', 'mercury', 'sun', 'moon'];
const ky = o => DR.RUN.karaka(sky(o), { kar }).md.map(q => q.g + ':' + q.y).join(' ');
say('Karaka, the soul planet in the lagna', ky({ asc: 5, saturn: 5, mars: 7 }), 'saturn:12 mars:2 venus:7 jupiter:7 mercury:7 sun:7 moon:7');
say('Karaka, every one in the lagna', ky({}), kar.map(g => g + ':12').join(' '));
// The sub-periods of the first, Saturn's 12 years: they begin with the next karaka and share the 12 by each one's own years, of 49
// in all (12 + 2 + five of 7). So Mars has 12 × 2/49, each of the five 12 × 7/49 and Saturn, last, 12 × 12/49. PyJHora holds that
// order and sharing in the skies with no karaka in the lagna; with one there it leaves that karaka out of the sequence, so the
// karaka's share by twelve is this page's reading.
const kr = DR.RUN.karaka(sky({ asc: 5, saturn: 5, mars: 7 }), { kar }), ks = kr.sub(kr.md[0]), kw = ks.reduce((a, q) => a + q.w, 0);
say('Karaka, sub-periods of the planet in the lagna', ks.map(q => q.g + ':' + (q.w / kw * kr.md[0].y).toFixed(3)).join(' '), 'mars:0.490 venus:1.714 jupiter:1.714 mercury:1.714 sun:1.714 moon:1.714 saturn:2.939');
// 40 of the 80 skies of dashas.json have a Karaka row: those compared whole, and those compared by their years alone
say('Karaka rows tried', seen.karaka + skipped, 40);
// Kalachakra (Parashara 46.56-65): the star groups repeat every six stars, so Revati, the 27th, goes with Ashwini
const kc = src('kalachakra.js'), at = kc.indexOf('const kcNext'); if (at < 0) throw new Error('kalachakra.js: no "const kcNext" to cut the source at');
const kcGroup = new Function(kc.slice(0, at) + '; return kcGroup;')();
say('Kalachakra star groups', [...Array(27).keys()].map(kcGroup).join(''), '010233'.repeat(4) + '010');
// The first period for a Moon halfway through Revati's first pada, worked by hand. Ashwini 1's row runs from Aries: 50 of its 100
// years are gone at birth, 7 + 16 + 9 of them in the three signs before Cancer, so Cancer's 21 are running, 18 of them gone
{ const E = { norm: x => ((x % 360) + 360) % 360, YEAR: 365.2422 }, born = new Date(Date.UTC(2000, 0, 1)), moon = 26 * 40 / 3 + 10 / 6;
  const kcEnd = kc.indexOf('function kalachakraPane'); if (!(kcEnd > 0)) { console.log('FAIL function kalachakraPane not found, so the Kalachakra data cannot be cut out'); process.exit(1); }
  const data = new Function('E', 'NAT', 'BIRTH', 'JY_PL', 'tu', 'jyMemo', kc.slice(0, kcEnd) + '; return kalachakraData;')(E, { moon: { sid: moon } }, { date: born }, ['moon'], () => true, (k, x, f) => f())();
  say('Kalachakra first period, Moon in Revati', [data.n, data.pada, data.md[0].s, data.md[0].years, ((born - data.md[0].start) / (E.YEAR * 864e5)).toFixed(3)].join(' '), '26 0 3 21 18.000'); }
// Kaala: a Sun 90° past the Ascendant is under the earth, unless the Midheaven is below the horizon, when that half of the zodiac is up
say('Kaala by day and by night', [false, true].map(mcBelow => DR.RUN.kaala({ asc: 0, sun: 90 }, { mcBelow }).kind).join(' '), 'night day');
if (Object.keys(seen).length !== 47) { bad++; console.error('FAIL', 'only', Object.keys(seen).length, 'systems tried'); }
console.log(bad ? bad + ' failed' : `dashas: ${n} sequences in 49 systems agree`); process.exit(bad ? 1 : 0);
