// How the depth of the Sun in starPhases (src/western/west-core.js) was fitted: a straight line in the star's magnitude through
// the dates of check/swe_star_depth.py. Not a check: it prints the fitted line, and how far the page's own line is off, in days.
// Usage: node check/star-depth.js DATES.json
const fs = require('fs'), path = require('path'), E = require('./engine.js'), rows = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const WC = new Function(fs.readFileSync(path.join(__dirname, '../src/western/west-core.js'), 'utf8') + ';return WC')();
const d2r = Math.PI / 180, DAY = 864e5, SID = 0.99726957 * DAY, D = [];
for (const r of rows) {
  const x = -Math.tan(r.lat * d2r) * Math.tan(r.dec * d2r); if (Math.abs(x) >= 1) continue;
  const H = Math.acos(x) / d2r, t0 = (r.jd - 2440587.5) * DAY, lst = E.norm(E.A.SiderealTime(E.time(new Date(t0))) * 15 + r.lng);
  const sun = t => { const d = new Date(t); return E.eclToHor(E.bodyEcl('Sun', d).lon, 0, d, r.lat, r.lng).alt; };
  const t = t0 + (E.norm(r.ra + (r.k === 'rise' ? -H : H) - lst + 180) - 180) / 360 * SID; // the star on the horizon, that day
  D.push({ k: r.k, mag: r.mag, depth: -sun(t), perDay: Math.abs(sun(t + SID) - sun(t)) });
}
const mean = f => D.reduce((s, d) => s + f(d), 0) / D.length, m = mean(d => d.mag), y = mean(d => d.depth), b = mean(d => (d.mag - m) * (d.depth - y)) / mean(d => (d.mag - m) ** 2);
console.log(`${D.length} dates. Least squares: ${(y - b * m).toFixed(2)} + ${b.toFixed(2)} x magnitude`);
const depth = mag => WC.starPhases(() => 0, 0, 0, 0, 0, 0, mag, 0).av;
const mid = a => { const h = a.length >> 1; return a.length % 2 ? a[h] : (a[h - 1] + a[h]) / 2; }; // of a sorted list
for (const k of ['rise', 'set']) {
  const off = D.filter(d => d.k === k).map(d => (depth(d.mag) - d.depth) / d.perDay).sort((p, q) => p - q), size = off.map(Math.abs).sort((p, q) => p - q);
  console.log(`${k}: the page's line is ${mid(off).toFixed(2)} days too deep in the middle case; half within ${mid(size).toFixed(1)} days, the worst ${size[size.length - 1].toFixed(1)}`);
}
