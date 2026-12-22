// Compare natal-orrery's Lilith points and interpolated perigee with Swiss Ephemeris references (ref.json, neutral dates only).
// Usage: node check/cmp.js [ref.json]   (default: ref.json beside this file; engine from ./engine.js)
const E = require('./engine.js'), ref = require(process.argv[2] ? require('path').resolve(process.argv[2]) : './ref.json');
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
  add('perigee (engine)', E.interpPerigee(t), r.perg);
  add('mean (engine)', mean, r.mean);
  add('true (engine)', tr, r.true);
  if (first) { console.log(t.date.toISOString().slice(0, 16).replace('T', ' ') + ' UT: swiss mean', E.fmt(r.mean, 1), '| engine', E.fmt(mean, 1), '| swiss true', E.fmt(r.true, 1), '| engine true', E.fmt(tr, 1)); first = false; }
}
for (const [k, s] of Object.entries(stats)) console.log(k.padEnd(17), 'max', s.max.toFixed(2) + "'", 'mean', (s.sum / s.n).toFixed(2) + "'", 'n', s.n, s.bad ? 'BAD ' + s.bad : '');
// Limits, in arcminutes of maximum error over the reference set, set a little above what the engine measures today
// (mean 0.32', true 11.34', interpolated 1.86', perigee 4.96'), so a regression fails and the known gap does not. The true
// limit is tight: if the vendored Astronomy Engine is updated, re-measure before loosening it. The last two reach 2.33' and
// 6.31' on a denser set (12,000 dates over 1800 to 2100), hence their margins.
const LIMITS = { 'mean (engine)': 0.5, 'true (engine)': 12, 'interp (engine)': 2.5, 'perigee (engine)': 6.5 };
let fail = 0;
for (const [k, lim] of Object.entries(LIMITS)) {
  const s = stats[k];
  if (!s) { console.log('FAIL', k, 'has no values in the reference set'); fail++; continue; }
  if (s.bad || !(s.max <= lim)) { console.log('FAIL', k, 'max', s.max.toFixed(2) + "' over", lim + "'", 'or', s.bad, 'unusable values'); fail++; }
}
// Far dates have no Swiss reference here. Over 28,000 dates from 2000 BC to AD 5000 the interpolated points stay within 5.8 (Lilith)
// and 25.3 (perigee) degrees of the mean ones, and within 0.1 of that in 1800 to 2100 alone. A search that ran off would not.
let far = [0, 0], unusable = 0;
for (let i = 0; i < 2000; i++) {
  const t = A.MakeTime((-4000 + 3.5 * i) * 365.2425), mean = E.meanLilith(t);   // days from 2000
  [diff(E.interpLilith(t), mean), diff(E.interpPerigee(t), mean + 180)].forEach((v, k) => { if (Number.isFinite(v)) far[k] = Math.max(far[k], Math.abs(v)); else unusable++; });
}
console.log('years -2000 to 4996: interpolated Lilith within', far[0].toFixed(2), 'and perigee within', far[1].toFixed(2), 'degrees of the mean');
if (unusable || far[0] > 6.5 || far[1] > 26.5) { console.log('FAIL far dates,', unusable, 'unusable values'); fail++; }
if (fail) process.exit(1);
console.log('accuracy within limits');
