// Compare natal-orrery's Lilith points with Swiss Ephemeris references (ref.json, neutral dates only).
// Usage: node check/cmp.js [ref.json]   (default: ref.json beside this file; engine from ./engine.js)
const E = require('./engine.js'), ref = require(process.argv[2] || './ref.json');
const A = E.A;
const diff = (a, b) => ((a - b + 540) % 360) - 180;
const stats = {};
// A missing or non-finite value is counted, never folded into max (Math.max with NaN is NaN, and NaN > limit is false).
const add = (k, a, b) => {
  const s = stats[k] || (stats[k] = { max: 0, sum: 0, n: 0, bad: 0 }), v = Math.abs(diff(a, b)) * 60;
  if (typeof b !== 'number' || !Number.isFinite(v)) { s.bad++; return; }
  s.max = Math.max(s.max, v); s.sum += v; s.n++;
};
let first = true;
for (const [jd, r] of Object.entries(ref)) {
  const t = A.MakeTime(new Date((parseFloat(jd) - 2440587.5) * 864e5));
  const mean = E.meanLilith(t), tr = E.trueLilith(t);
  add('interp (engine)', E.interpLilith(t), r.intp);
  add('mean (engine)', mean, r.mean);
  add('true (engine)', tr, r.true);
  if (first) { console.log('2000-01-01 12:00 UT: swiss mean', E.fmt(r.mean, 1), '| engine', E.fmt(mean, 1), '| swiss true', E.fmt(r.true, 1), '| engine true', E.fmt(tr, 1)); first = false; }
}
for (const [k, s] of Object.entries(stats)) console.log(k.padEnd(16), 'max', s.max.toFixed(2) + "'", 'mean', (s.sum / s.n).toFixed(2) + "'", 'n', s.n, s.bad ? 'BAD ' + s.bad : '');
// Limits, in arcminutes of maximum error over the reference set, set a little above what the engine measures today
// (mean 0.32', true 11.34'), so a regression fails and the known gap does not. The true limit is tight: if the vendored
// Astronomy Engine is updated, re-measure before loosening it. The interpolated Lilith differs from Swiss's by up to
// about 48' (backlog TASK-26), so it is printed and not gated.
const LIMITS = { 'mean (engine)': 0.5, 'true (engine)': 12 };
let fail = 0;
for (const [k, lim] of Object.entries(LIMITS)) {
  const s = stats[k];
  if (s.bad || !(s.max <= lim)) { console.log('FAIL', k, 'max', s.max.toFixed(2) + "' over", lim + "'", 'or', s.bad, 'unusable values'); fail++; }
}
if (fail) process.exit(1);
console.log('accuracy within limits');
