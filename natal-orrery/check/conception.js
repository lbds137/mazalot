// Holds the conception estimate (chart.js, conception) to its rule on 240 made-up moments: the Moon on the right angle, the length
// longer or shorter than 273 days by the four orders of Sepharial and Bailey, and the rising-degree search never moving the date.
// Usage: node check/conception.js
const E = require('./engine.js'), DAY = 864e5;
let bad = 0, seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, seen = {}, fail = (...m) => { bad++; console.error('FAIL', ...m); };
for (let i = 0; i < 240; i++) {
  const birth = new Date(Date.UTC(1920, 0, 1) + rnd() * 110 * 365.25 * DAY), lat = rnd() * 120 - 60, lng = rnd() * 360 - 180, c = E.conception(birth, lat, lng), who = `${birth.toISOString()} ${lat.toFixed(1)} ${lng.toFixed(1)}`;
  const pt = d => E.chart(d, lat, lng, { fast: true }).pts, N = pt(birth), moon = N.Moon.lon, asc = N.Ascendant.lon;
  const waxing = E.norm(moon - N.Sun.lon) < 180, above = E.norm(moon - asc) >= 180, side = p => E.norm(p.Ascendant.lon + (waxing ? 0 : 180)), M = pt(c.date);
  if (c.waxing !== waxing || c.above !== above) fail(who, 'light or horizon');
  if (E.sep(M.Moon.lon, side(N)) > 0.001 || c.moonOff > 0.001) fail(who, 'the Moon is not on the angle', E.sep(M.Moon.lon, side(N)));
  // Bailey's count, written out at thirteen degrees a day; the real Moon runs faster or slower than its mean, hence the margin
  const x = E.sep(side(N), moon) / 13, days = waxing === above ? 273 - x : 273 + x;
  if (Math.abs(c.days - days) > 2.5) fail(who, 'length', c.days, 'expected about', days);
  if (Math.abs(c.degOff - E.sep(side(M), moon)) > 1e-6) fail(who, 'the second condition is misreported');
  if (!c.rise) { fail(who, 'no rising time'); continue; }
  const R = pt(c.rise.date);
  if (E.sep(side(R), moon) > 0.01) fail(who, 'the rising degree', E.sep(side(R), moon));
  if (Math.abs(c.rise.date - c.date) > DAY / 2) fail(who, 'the rising time is not the nearest one');
  if (Math.abs(c.rise.moonOff - E.sep(R.Moon.lon, side(N))) > 1e-6) fail(who, 'the Moon at the rising time is misreported');
  const k = `${above ? 'above' : 'below'} ${waxing ? 'waxing' : 'waning'}`; seen[k] = (seen[k] || 0) + 1;
}
// Beyond the polar circle a degree whose declination is over 90° less the latitude never rises: then there is no rising time (the panel says so),
// and the date stands all the same. Any other degree has one, and it must be on the eastern horizon (waxing) or the western (waning).
{
  let found = 0, none = 0;
  for (let i = 0; i < 40; i++) {
    const birth = new Date(Date.UTC(1950, 0, 1) + i * 613.7 * DAY), lat = [68, 72, 78, -71][i % 4], c = E.conception(birth, lat, 20), who = `${birth.toISOString()} ${lat}`;
    const moon = E.bodyEcl('Moon', birth).lon, spare = 90 - Math.abs(lat) - Math.abs(Math.asin(Math.sin(moon * Math.PI / 180) * Math.sin(0.40909)) * 180 / Math.PI);
    if (!(c.moonOff < 0.001) || !(Math.abs(c.days - 273) < 16)) fail(who, 'the date', c.moonOff, c.days);
    if (Math.abs(spare) < 0.1) continue; // it grazes the horizon
    if (!c.rise) { none++; if (spare > 0) fail(who, 'no rising time for a degree that rises'); continue; }
    found++; const h = E.eclToHor(moon, 0, c.rise.date, lat, 20);
    if (spare < 0) fail(who, 'a rising time for a degree that never rises'); if (Math.abs(h.alt) > 0.05 || (h.az < 180) !== c.waxing) fail(who, 'the degree is not on the right horizon', h.alt, h.az);
  }
  if (found < 10 || none < 10) fail('polar births: both cases must be tried', found, none);
}
if (Object.keys(seen).length !== 4) fail('not every order was tried', JSON.stringify(seen));
console.log(bad ? bad + ' failed' : 'conception: 240 made-up births agree with the rule', JSON.stringify(seen)); process.exit(bad ? 1 : 0);
