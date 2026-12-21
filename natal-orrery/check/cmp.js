// Compare natal-orrery's Lilith points with Swiss Ephemeris references (ref.json, made-up dates only), and try a fix.
// Usage: node check/cmp.js [ref.json]   (default: ref.json beside this file; engine from ./engine.js)
const E = require('./engine.js'), ref = require(process.argv[2] || './ref.json');
const A = E.A, d2r = Math.PI / 180, r2d = 180 / Math.PI;
const norm = x => ((x % 360) + 360) % 360, diff = (a, b) => ((a - b + 540) % 360) - 180;
const Tc = t => t.tt / 36525;
// Fix 1: the mean apogee lies in the Moon's mean orbit plane; Swiss projects it onto the ecliptic.
function meanLilithProj(t) {
  const apo = E.meanLilith(t), node = E.meanNode(t), i = 5.145396 * d2r, u = (apo - node) * d2r;
  return norm(node + Math.atan2(Math.cos(i) * Math.sin(u), Math.cos(u)) * r2d);
}
const stats = {};
const add = (k, v) => { const s = stats[k] || (stats[k] = { max: 0, sum: 0, n: 0 }); v = Math.abs(v) * 60; s.max = Math.max(s.max, v); s.sum += v; s.n++; };
let first = true;
for (const [jd, r] of Object.entries(ref)) {
  const date = new Date((parseFloat(jd) - 2440587.5) * 864e5), t = A.MakeTime(date);
  const m0 = E.meanLilith(t), m1 = meanLilithProj(t), tr = E.trueLilith(t);
  add('interp (engine)', diff(E.interpLilith(t), r.intp));
  add('mean (engine)', diff(m0, r.mean)); add('mean (projected)', diff(m1, r.mean)); add('true (engine)', diff(tr, r.true));
  if (first) { console.log('2000-01-01 12:00 UT: swiss mean', E.fmt(r.mean, 1), '| engine', E.fmt(m0, 1), '| projected', E.fmt(m1, 1), '| swiss true', E.fmt(r.true, 1), '| engine true', E.fmt(tr, 1)); first = false; }
}
for (const [k, s] of Object.entries(stats)) console.log(k.padEnd(18), 'max', s.max.toFixed(2) + "'", 'mean', (s.sum / s.n).toFixed(2) + "'");
// Limits, in arcminutes of maximum error against Swiss Ephemeris over the reference set, set a little above what the
// engine measures today (mean 0.32', true 11.34'), so a regression fails and the known gap does not. The interpolated
// Lilith differs from Swiss's by up to about 48' (a method difference not yet understood: backlog TASK-26), so it is
// printed and not gated.
const LIMITS = { 'mean (engine)': 0.5, 'true (engine)': 12 };
let bad = 0;
for (const [k, lim] of Object.entries(LIMITS)) if (stats[k].max > lim) { console.log('FAIL', k, 'max', stats[k].max.toFixed(2) + "' is over the limit", lim + "'"); bad++; }
if (bad) process.exit(1);
console.log('accuracy within limits');
