// The eight house systems of src/chart/chart.js. Inside the polar circles a system can give no cusp, or cusps that do not follow
// one another round the zodiac; the chart must then use whole signs and say so. Plain node; exits nonzero on any failure.
const E = require('./engine.js');
let failed = 0;
const check = (name, ok, detail) => { console.log((ok ? 'ok  ' : 'FAIL') + ' ' + name + (detail ? ' — ' + detail : '')); if (!ok) failed++; };
const inOrder = c => c.every(isFinite) && Math.abs(c.reduce((s, x, i) => s + E.norm(c[(i + 1) % 12] - x), 0) - 360) < 1e-6;
const SYSTEMS = ['placidus', 'whole', 'equal', 'porphyry', 'koch', 'regiomontanus', 'campanus', 'alcabitius'];
const at = (y, h) => new Date(Date.UTC(y, 4, 15, h, 30));
for (const sys of SYSTEMS) {
  E.setHouses(sys);
  let bad = 0, wrong = 0, fell = 0, low = 0;
  for (const lat of [-75, -70, -40, 0, 40, 60, 70, 75]) for (let h = 0; h < 24; h++) {
    const d = at(1990, h), c = E.chart(d, lat, 25, { fast: true }), raw = inOrder(E.houseCusps(E.time(d), lat, 25));
    if (!inOrder(c.cusps)) bad++;
    if (c.houseFallback === raw) wrong++;
    if (c.houseFallback) { fell++; if (Math.abs(lat) <= 60) low++; }
  }
  check(`${sys}: the cusps go once round the zodiac in every chart`, bad === 0, `${bad} do not`);
  check(`${sys}: whole signs stand in exactly where the system fails, never at 60° or below`, wrong === 0 && low === 0, `${fell} of 192 charts`);
  if (['whole', 'equal'].includes(sys)) check(`${sys}: never needs a stand-in`, fell === 0);
  else check(`${sys}: the grid reaches charts where it fails`, fell > 0, String(fell));
}
// against Swiss Ephemeris (check/swe_cusps.py makes the file)
for (const sys of SYSTEMS) {
  E.setHouses(sys); let worst = 0;
  for (const r of require('./cusps.json')) { const [y, m, day, h] = r.t, c = E.chart(new Date(Date.UTC(y, m - 1, day) + h * 3600e3), r.lat, r.lng, { fast: true }).cusps; r.c[sys].forEach((x, i) => { worst = Math.max(worst, E.sep(c[i], x)); }); }
  check(`${sys}: nine charts agree with Swiss Ephemeris`, worst < 0.01, `worst ${(worst * 3600).toFixed(1)}"`);
}
E.setHouses('placidus');
console.log(failed ? failed + ' FAILED' : 'all house checks passed'); process.exit(failed ? 1 : 0);
