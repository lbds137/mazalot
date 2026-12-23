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
// Near the pole some degrees never rise: then there is no rising time within 12 hours of the date (the panel says so), and the date stands all the same
{
  const c = E.conception(new Date('2001-01-01T12:00:00Z'), 70, 20);
  if (c.rise !== null) fail('70° N: a rising time where the degree does not rise', c.rise);
  if (!(c.moonOff < 0.001) || !(Math.abs(c.days - 273) < 16)) fail('70° N: the date', c.moonOff, c.days);
}
if (Object.keys(seen).length !== 4) fail('not every order was tried', JSON.stringify(seen));
console.log(bad ? bad + ' failed' : 'conception: 240 made-up births agree with the rule', JSON.stringify(seen)); process.exit(bad ? 1 : 0);
