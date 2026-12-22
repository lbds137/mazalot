// Which Moon-state formula reproduces Swiss Ephemeris's osculating apogee best? Tries the eccentricity-vector
// formula with GM(Earth)+GM(Moon) or GM(Earth) alone, on Astronomy Engine's Moon state or a finite difference of its position.
// Usage: node check/true.js [ref.json]   (default: ref.json beside this file)
const E = require('./engine.js'), ref = require(process.argv[2] ? require('path').resolve(process.argv[2]) : './ref.json'), A = E.A, r2d = 180 / Math.PI;
const diff = (a, b) => ((a - b + 540) % 360) - 180, norm = x => ((x % 360) + 360) % 360;
const GM_E = 398600.4418, GM_M = 4902.800066, AU = 149597870.7, D = 86400;
function osc(t, mu, mode) {
  let p, v;
  if (mode === 'fd') { const h = 1 / 1440; const f = d => A.GeoMoon(t.AddDays(d)); const a = f(-h), b = f(h), c = f(0); p = c; v = { x: (b.x - a.x) / (2 * h), y: (b.y - a.y) / (2 * h), z: (b.z - a.z) / (2 * h) }; }
  else { const s = A.GeoMoonState(t); p = { x: s.x, y: s.y, z: s.z }; v = { x: s.vx, y: s.vy, z: s.vz }; }
  const rot = A.Rotation_EQJ_ECT(t); p = A.RotateVector(rot, new A.Vector(p.x, p.y, p.z, t)); v = A.RotateVector(rot, new A.Vector(v.x, v.y, v.z, t));
  const r = Math.hypot(p.x, p.y, p.z), v2 = v.x * v.x + v.y * v.y + v.z * v.z, rv = p.x * v.x + p.y * v.y + p.z * v.z, k = (v2 - mu / r) / mu;
  return norm(Math.atan2(k * p.y - rv * v.y / mu, k * p.x - rv * v.x / mu) * r2d + 180);
}
const muEM = (GM_E + GM_M) * D * D / AU ** 3, muE = GM_E * D * D / AU ** 3;
for (const [lab, mu, mode] of [['EM state', muEM, 's'], ['E state', muE, 's'], ['EM fd', muEM, 'fd']]) {
  let mx = 0, s = 0, n = 0;
  for (const [jd, r] of Object.entries(ref)) { const t = A.MakeTime(new Date((parseFloat(jd) - 2440587.5) * 864e5)); const d = Math.abs(diff(osc(t, mu, mode), r.true)) * 60; if (!Number.isFinite(d)) { console.error('FAIL', lab, 'unusable value at', jd); process.exit(1); } mx = Math.max(mx, d); s += d; n++; }
  if (!n) { console.error('FAIL no reference values'); process.exit(1); }
  console.log(lab, 'max', mx.toFixed(2), 'mean', (s / n).toFixed(2));
}
