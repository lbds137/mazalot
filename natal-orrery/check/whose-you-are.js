// Reproduces the Whose-you-are rate counts (HOLD_RATE, HOLD_SOUL_ALONE in src/jyotish/whose-you-are.js) on 20,000
// made-up births from 1950 to 2010 using the page's own holdRead() and its real Jyotish helpers.
// Plain node (~10-22 s); exits nonzero on any failure.
// Usage: node natal-orrery/check/whose-you-are.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const E = require('./engine.js');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');

// Minimal vm context stubs satisfying the ten page source files loaded below (no browser DOM).
const ctx = {
  E, console, Math, Date, Array, Object, Set, String, Number, Boolean, RegExp, Error,
  document: { addEventListener() {} },
  store: { get: (_, d) => d, set() {} },
  SIGNS: E.SIGNS,
  nm: id => id, esc: s => String(s), box: () => '', table: () => '', tr: () => '', tag: () => '',
  lensOf: () => '', frameText: s => s, METHOD_SRC: {}, tu: () => false, vargaOpen: () => false,
  sunIsUp: (sr, date, lat, lng) => sr.rise && sr.set ? date >= sr.rise && date < sr.set : E.eclToHor(E.bodyEcl('Sun', date).lon, 0, date, lat, lng).alt > 0,
  computeThreads() {}, render() {},
  S: { date: new Date('2026-12-25T12:00:00Z'), yLilith: true, coLords: 'jaimini' },
  NAT: {}, BIRTH: null, CUR: null, PLACES: {}, DASHA: [],
};
vm.createContext(ctx);
for (const f of [
  'panels/reading.js',
  'panels/time-lords.js',
  'jyotish/jyotish-tab.js',
  'jyotish/v5-common.js',
  'jyotish/points-more.js',
  'jyotish/shadbala.js',
  'jyotish/strength-more.js',
  'jyotish/your-layer.js',
  'panels/inspector-positions-threads-timing.js',
  'jyotish/whose-you-are.js',
]) vm.runInContext(src(f), ctx);

const { SB_G, SB_ML, SB_EXDEG, sbFold, HOLD_RATE, HOLD_SOUL_ALONE } = vm.runInContext(
  '({ SB_G, SB_ML, SB_EXDEG, sbFold, HOLD_RATE, HOLD_SOUL_ALONE })', ctx
);

// Mirrors the uchcha and cheshta formulas in src/jyotish/shadbala.js shadbala(): phalaOf() reads only those two
// fields from shadbala().out, so we skip the other strength terms in the 20,000-birth sweep after checking bit-level parity below.
function fastShadbala() {
  const days = E.time(ctx.BIRTH.date).ut, out = {};
  const ml = k => E.norm(SB_ML[k][0] + SB_ML[k][1] * days);
  for (const g of SB_G) {
    const uchcha = sbFold(ctx.NAT[g].sid - (SB_EXDEG[g] + 180)) / 3;
    let cheshta = 0;
    if (g !== 'sun' && g !== 'moon') {
      const inner = g === 'mercury' || g === 'venus', mean = inner ? ml('sun') : ml(g), sigh = inner ? ml(g) : ml('sun');
      cheshta = sbFold(sigh - (ctx.NAT[g].trop + mean) / 2) / 3;
    }
    out[g] = { uchcha, cheshta };
  }
  return { out };
}

// Mirrors the natal sky fields built by v5Chart() / E.chart() for the bodies holdRead() reads, skipping houses and outer points.
const BODIES = [['Sun', 'sun'], ['Moon', 'moon'], ['Mars', 'mars'], ['Mercury', 'mercury'], ['Jupiter', 'jupiter'], ['Venus', 'venus'], ['Saturn', 'saturn']];
function buildFastSky(d, lat, lng) {
  const t = E.time(d), ay = E.lahiri(t), N = {};
  for (const [b, id] of BODIES) { const lon = E.bodyEcl(b, d).lon; N[id] = { trop: lon, sid: E.norm(lon - ay) }; }
  const nn = E.nodeLon(t);
  N.node_true = { trop: nn, sid: E.norm(nn - ay) };
  N.snode_true = { trop: E.norm(nn + 180), sid: E.norm(nn + 180 - ay) };
  const lm = E.meanLilith(t);
  N.lilith_mean = { trop: lm, sid: E.norm(lm - ay) };
  const asc = E.houseCusps(t, lat, lng, 'equal')[0];
  N.asc = { trop: asc, sid: E.norm(asc - ay) };
  return N;
}

let failed = 0;
const check = (name, ok, detail) => {
  console.log((ok ? 'ok  ' : 'FAIL') + ' ' + name + (ok || detail === undefined ? '' : ' — ' + detail));
  if (!ok) failed++;
};

// 1. Verify fast sky + fast phala match full E.chart() and full shadbala() on 30 made-up births
const T0 = Date.UTC(1950, 0, 1), SPAN = Date.UTC(2010, 0, 1) - T0;
let seed = 42;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
let maxLonDiff = 0, maxPhalaDiff = 0;
for (let i = 0; i < 30; i++) {
  const d = new Date(T0 + rnd() * SPAN), lat = rnd() * 120 - 60, lng = rnd() * 360 - 180;
  const ch = E.chart(d, lat, lng, { fast: true }), N = buildFastSky(d, lat, lng);
  N.mc = { trop: ch.pts.Midheaven.lon, sid: ch.pts.Midheaven.sid };
  for (const [b, id] of BODIES) maxLonDiff = Math.max(maxLonDiff, E.sep(N[id].sid, ch.pts[b].sid));
  maxLonDiff = Math.max(
    maxLonDiff,
    E.sep(N.node_true.sid, ch.pts['North Node'].sid),
    E.sep(N.snode_true.sid, ch.pts['South Node'].sid),
    E.sep(N.asc.sid, ch.pts.Ascendant.sid),
    E.sep(N.lilith_mean.sid, ch.pts.Lilith.sid),
  );
  ctx.BIRTH = { date: d, lat, lng }; ctx.NAT = N;
  const realOut = ctx.shadbala().out, fastOut = fastShadbala().out;
  for (const g of SB_G) {
    const a = ctx.phalaOf(realOut, g), b = ctx.phalaOf(fastOut, g);
    maxPhalaDiff = Math.max(maxPhalaDiff, Math.abs(a.i - b.i), Math.abs(a.x - b.x));
  }
}
check('fast sky matches E.chart() across 30 made-up births', maxLonDiff < 1e-9, `maxLonDiff=${maxLonDiff}`);
check('fast shadbala shim matches full shadbala() phalaOf() across 30 births', maxPhalaDiff < 1e-9, `maxPhalaDiff=${maxPhalaDiff}`);

// 2. Count yes-rates across 20,000 made-up births (1950-2010), 7 karakas, one date, Jaimini and classical co-lords.
// Each chart contributes the mean across its claimants (1 for empty or single-occupant seats, yes/k when k occupy the seat).
ctx.shadbala = fastShadbala;
const N_TRIALS = 20000, KEYS = ['touch', 'road', 'soul', 'gives', 'now'];
const tally = () => Object.fromEntries([...KEYS, 'soulAlone'].map(k => [k, 0]));
const jai = tally(), cls = tally();
seed = 12345;
for (let i = 0; i < N_TRIALS; i++) {
  const d = new Date(T0 + rnd() * SPAN), lat = rnd() * 120 - 60, lng = rnd() * 360 - 180;
  ctx.BIRTH = { date: d, lat, lng };
  ctx.NAT = buildFastSky(d, lat, lng);
  ctx.DASHA = E.vimshottari(d, ctx.NAT.moon.sid);
  for (const [co, acc] of [['jaimini', jai], ['classical', cls]]) {
    ctx.S.coLords = co;
    ctx.S.yLilith = true;
    const R = ctx.holdRead(), n = R.list.length;
    for (const k of KEYS) { let c = 0; for (const x of R.list) if (x[k][0]) c++; acc[k] += c / n; }
    ctx.S.yLilith = false;
    const Roff = ctx.holdRead();
    let ca = 0; for (const x of Roff.list) if (x.soul[0]) ca++; acc.soulAlone += ca / Roff.list.length;
  }
}

const pct = v => 100 * v / N_TRIALS;
const want = { ...HOLD_RATE, soulAlone: HOLD_SOUL_ALONE };
for (const k of [...KEYS, 'soulAlone']) {
  const got = pct(jai[k]), exp = want[k], rounded = Math.round(got);
  check(`Jaimini ${k}: ${got.toFixed(2)}% rounds to published ${exp}%`, rounded === exp, `rounded=${rounded}%, diff=${(got - exp).toFixed(2)} pp`);
}
for (const k of [...KEYS, 'soulAlone']) {
  const j = pct(jai[k]), c = pct(cls[k]), rDiff = Math.abs(Math.round(c) - Math.round(j));
  check(`older lords ${k}: ${c.toFixed(2)}% vs Jaimini ${j.toFixed(2)}% (rounded shift <= 1 pt)`, rDiff <= 1, `rounded ${Math.round(j)} -> ${Math.round(c)}`);
}

console.log(failed ? failed + ' FAILED' : `all whose-you-are rate checks passed (${N_TRIALS} made-up births)`);
process.exit(failed ? 1 : 0);
