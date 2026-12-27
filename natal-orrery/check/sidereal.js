// Sidereal places against Swiss Ephemeris (check/swe_sidereal.py makes sidereal.json), at moments when nutation is large.
// The planets and angles include nutation, so the ayanamsa taken from them has to include it too, once; a mean one leaves up to
// 19 arcseconds in every sidereal place, which moves a sidereal return by minutes. Plain node; exits nonzero on any failure.
const fs = require('fs'), path = require('path'), E = require('./engine.js'), R = require('./sidereal.json');
// the part of a source file from one marker up to another; a marker that is gone stops the check by name
const part = (file, from, to) => { const s = fs.readFileSync(path.join(__dirname, '../src', file), 'utf8'), a = from ? s.indexOf(from) : 0, b = s.indexOf(to); if (a < 0 || b < 0) throw new Error(`${file}: no "${a < 0 ? from : to}" to cut the source at`); return s.slice(a, b); };
const tnpLon = new Function('E', part('panels/pro-math.js', 'const TNP = ', 'const PRO_BASE') + ';return tnpLon')(E);
const AY = Object.fromEntries(new Function('E', part('jyotish/ayanamsa.js', '', 'const AY_VARGAS') + ';return AYANAMSAS')(E).map(a => [a[0], a[2]]));
const off = (a, b) => Math.abs(((a - b + 540) % 360) - 180) * 3600, worst = {}, add = (k, v) => { worst[k] = Math.max(worst[k] || 0, Number.isFinite(v) ? v : Infinity); };
for (const r of R.rows) {
  const d = new Date((r.jd - 2440587.5) * 864e5), t = E.time(d), P = E.chart(d, R.lat, R.lng, { fast: true }).pts, ay = E.lahiri(t);
  add('Moon', off(P.Moon.sid, r.moon)); add('Ascendant', off(P.Ascendant.sid, r.asc));
  add('mean node', off(E.meanNode(t) - ay, r.node)); add('mean node, tropical', off(E.meanNode(t), r.nodeTrop));
  add('mean Lilith', off(E.meanLilith(t) - ay, r.lilith)); add('mean Lilith, tropical', off(E.meanLilith(t), r.lilithTrop));
  for (const k in r.sun) add('Sun, ' + k, off(E.bodyEcl('Sun', d).lon - AY[k](d), r.sun[k]));
  for (const k in r.tnp) add('Hamburg points', off(tnpLon(k, d), r.tnp[k]));
  // Not a comparison with Swiss but a guard: Spica, precessed and nutated here once more, has to stand at 180°, so nutation added twice shows
  add('Spica under True Chitra', off(E.norm(spica(t) - AY.chitra(d)), 180));
}
function spica(t) { // its J2000 place with proper motion, carried by precession and nutation to the date
  const A = E.A, r = Math.PI / 180, y = t.ut / 365.25, de = (-11.1613194 - y * 30.67e-3 / 3600) * r, ra = (201.2982475 - y * 42.35e-3 / 3600 / Math.cos(11.1613194 * r)) * r;
  const e = A.RotateVector(A.Rotation_EQJ_ECT(t), new A.Vector(Math.cos(de) * Math.cos(ra), Math.cos(de) * Math.sin(ra), Math.sin(de), t)); return E.norm(Math.atan2(e.y, e.x) / r);
}
const nuts = R.rows.map(r => r.nut); let failed = 0;
if (R.rows.length < 40 || Math.max(...nuts) < 15 || Math.min(...nuts) > -15) { console.log('FAIL the reference set has too few moments of large nutation'); failed++; }
// Arcseconds, a little above what the engine measures today
const LIMIT = k => k === 'Moon' ? 10 : k === 'Spica under True Chitra' ? 0.1 : 5;
for (const k in worst) { const ok = worst[k] <= LIMIT(k); if (!ok) failed++; console.log((ok ? 'ok  ' : 'FAIL') + ` ${k}: worst ${worst[k].toFixed(2)}″ of ${LIMIT(k)}″`); }
if (failed) process.exit(1);
console.log(`${R.rows.length} moments, nutation ${Math.min(...nuts)}″ to ${Math.max(...nuts)}″`);
