// The ten house systems of src/chart/chart.js. Inside the polar circles a system can give no cusp, or cusps that do not follow
// one another round the zodiac; the chart must then use whole signs and say so. Plain node; exits nonzero on any failure.
const E = require('./engine.js');
let failed = 0;
const check = (name, ok, detail) => { console.log((ok ? 'ok  ' : 'FAIL') + ' ' + name + (detail ? ' — ' + detail : '')); if (!ok) failed++; };
const inOrder = c => c.every(isFinite) && Math.abs(c.reduce((s, x, i) => s + E.norm(c[(i + 1) % 12] - x), 0) - 360) < 1e-6;
const SYSTEMS = ['placidus', 'whole', 'equal', 'porphyry', 'koch', 'regiomontanus', 'campanus', 'alcabitius', 'topocentric', 'morinus'];
const at = (y, h) => new Date(Date.UTC(y, 4, 15, h, 30));
for (const sys of SYSTEMS) {
  E.setHouses(sys);
  let bad = 0, wrong = 0, fell = 0;
  for (const lat of [-75, -70, -40, 0, 40, 60, 70, 75]) for (let h = 0; h < 24; h++) {
    const d = at(1990, h), c = E.chart(d, lat, 25, { fast: true }), raw = inOrder(E.houseCusps(E.time(d), lat, 25)), polar = Math.abs(lat) > 67;
    if (!inOrder(c.cusps)) bad++;
    if (!raw && !c.houseFallback || c.houseFallback && !polar) wrong++;
    if (c.houseFallback) fell++;
  }
  check(`${sys}: the cusps go once round the zodiac in every chart`, bad === 0, `${bad} do not`);
  check(`${sys}: whole signs stand in wherever the cusps fail, and only beyond the polar circle`, wrong === 0, `${fell} of 192 charts`);
  if (['whole', 'equal', 'morinus', 'porphyry', 'alcabitius'].includes(sys)) check(`${sys}: never needs a stand-in`, fell === 0);
  else check(`${sys}: the grid reaches charts where it fails`, fell > 0, String(fell));
}
// against Swiss Ephemeris (check/swe_cusps.py makes the file)
for (const sys of SYSTEMS) {
  E.setHouses(sys); let worst = 0;
  for (const r of require('./cusps.json')) { const [y, m, day, h] = r.t, c = E.chart(new Date(Date.UTC(y, m - 1, day) + h * 3600e3), r.lat, r.lng, { fast: true }).cusps; r.c[sys].forEach((x, i) => { worst = Math.max(worst, E.sep(c[i], x)); }); }
  check(`${sys}: nine charts agree with Swiss Ephemeris`, worst < 0.01, `worst ${(worst * 3600).toFixed(1)}"`);
}
E.setHouses('placidus');
// inside the polar circles, against Swiss Ephemeris (check/swe_polar.py makes the file)
{
  const rows = require('./polar.json').map(r => ({ ...r, d: new Date(Date.UTC(r.t[0], r.t[1] - 1, r.t[2]) + r.t[3] * 3600e3) }));
  const near = (a, b) => E.sep(a, b) < 0.02, charts = rows.map(r => E.chart(r.d, r.lat, r.lng, { fast: true }));
  const wrong = f => rows.filter((r, i) => !f(r, charts[i])).map(r => `${r.lat}° ${r.d.toISOString()}`), say = (name, list) => check(`beyond the polar circle: ${name}`, !list.length, list.join('; '));
  say('the Ascendant is the degree that rises', wrong((r, c) => near(c.pts.Ascendant.lon, r.asc)));
  say('the Midheaven stays on the meridian', wrong((r, c) => near(c.pts.Midheaven.lon, r.mc)));
  // The Sun is up in some of the charts whose Midheaven is down, and down in others, so a test by the Ascendant alone fails here
  const down = charts.filter(c => c.mcBelow), up = down.filter(c => E.risen(c.pts.Sun.lon, c.pts.Ascendant.lon, true)).length;
  check('beyond the polar circle: the rows reach both sides of the rule', down.length > 4 && down.length < rows.length - 4 && up > 0 && up < down.length, `${down.length} of ${rows.length} with the Midheaven below the horizon, the Sun up in ${up}`);
  check('beyond the polar circle: a composite chart has whole signs from its own rising degree', charts.every((c, i) => { const p = c.pts, k = E.compositePlacidus(p.Midheaven.lon, p.Ascendant.lon, rows[i].lat, rows[i].d); return k.wholeSign && k.cusps[0] === Math.floor(p.Ascendant.lon / 30) * 30; }));
  say('day and night follow the Sun\'s altitude', wrong((r, c) => E.risen(c.pts.Sun.lon, c.pts.Ascendant.lon, c.mcBelow) === r.sun > 0 || Math.abs(r.sun) < 0.1)); // a Sun on the horizon itself is left out
  say('the Lot of Fortune follows day and night', wrong((r, c) => { const p = c.pts, d = p.Moon.lon - p.Sun.lon; return near(p['Lot of Fortune'].lon, p.Ascendant.lon + (r.sun > 0 ? d : -d)); }));
  say('the firdaria open with the Sun by day, the Moon by night', wrong((r, c) => E.firdaria(r.d, c.pts.Ascendant.lon, c.pts.Sun.lon, c.mcBelow)[0].lord === (r.sun > 0 ? 'Sun' : 'Moon')));
  say('a chart progressed to its own birth is the birth chart', wrong((r, c) => { const p = E.progressed(r.d, r.lat, r.lng, r.d, c).pts; return near(p.Ascendant.lon, r.asc) && near(p['Lot of Fortune'].lon, c.pts['Lot of Fortune'].lon); }));
  for (const sys of SYSTEMS) {
    E.setHouses(sys);
    if (rows[0].c[sys]) say(`${sys} agrees with Swiss Ephemeris`, wrong((r, c, k = E.chart(r.d, r.lat, r.lng, { fast: true })) => !k.houseFallback && r.c[sys].every((x, i) => near(k.cusps[i], x))));
    else say(`${sys} gives way to whole signs ${['placidus', 'koch'].includes(sys) ? 'always' : 'when the Midheaven is below the horizon'}`, wrong((r, c, k = E.chart(r.d, r.lat, r.lng, { fast: true })) => !(['placidus', 'koch'].includes(sys) || k.mcBelow) || k.houseFallback));
  }
}
E.setHouses('placidus');
console.log(failed ? failed + ' FAILED' : 'all house checks passed'); process.exit(failed ? 1 : 0);
