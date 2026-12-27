// src/app/time.js: a repeated clock time (DST fall-back) resolves to its FIRST occurrence east and west of
// UTC, a skipped time (spring-forward) still resolves to something sane, an ordinary time is untouched, and
// seconds and the localInput round trip hold. Plain node, no deps; exits nonzero on any failure.
// Usage: node natal-orrery/check/tz.js   (from the repo root)
const fs = require('fs'), path = require('path');
const text = fs.readFileSync(path.join(__dirname, '..', 'src', 'app', 'time.js'), 'utf8');
// the table the page ships, as build.mjs packs it
const OLD_ZONES = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'old-zones.json'), 'utf8'));
const { zonedToUtc, localInput, offsetText, inZone } = new Function('OLD_ZONES', text + '\nreturn { zonedToUtc, localInput, offsetText, inZone };')(OLD_ZONES);
let failed = 0;
const check = (name, ok, detail) => { console.log((ok ? 'ok  ' : 'FAIL') + ' ' + name + (detail ? ' — ' + detail : '')); if (!ok) failed++; };
// [label, y, mo, d, h, mi, tz, expected UTC ISO] — the expected value is the FIRST occurrence
const cases = [
  ['Berlin fall-back 02:30 → CEST (+02:00)', 2024, 10, 27, 2, 30, 'Europe/Berlin', '2024-10-27T00:30:00.000Z'],
  ['Sydney fall-back 02:30 → AEDT (+11:00)', 2024, 4, 7, 2, 30, 'Australia/Sydney', '2024-04-06T15:30:00.000Z'],
  ['New York fall-back 01:30 → EDT (−04:00)', 2024, 11, 3, 1, 30, 'America/New_York', '2024-11-03T05:30:00.000Z'],
  ['Berlin ordinary noon (CET, +01:00)', 2024, 12, 21, 12, 0, 'Europe/Berlin', '2024-12-21T11:00:00.000Z'],
  ['New York ordinary summer noon (EDT)', 2024, 7, 4, 12, 0, 'America/New_York', '2024-07-04T16:00:00.000Z'],
  ['UTC is the identity', 2024, 3, 9, 6, 15, 'UTC', '2024-03-09T06:15:00.000Z'],
];
for (const [label, y, mo, d, h, mi, tz, want] of cases) {
  const got = zonedToUtc(y, mo, d, h, mi, tz).toISOString();
  check(label, got === want, got === want ? '' : 'got ' + got + ', want ' + want);
}
// Births before 1970 in zones that the tz database merged with another country's. The expected values are the UTC moments that zdump
// gives for the zone compiled from the file backzone of tz 2026f, not from old-zones.json. A second name, such as Iceland, goes by the zone in backzone's own Link line.
const lost = [
  ['Stockholm, July 1943', 1943, 7, 1, 12, 0, 'Europe/Stockholm', '1943-07-01T11:00:00.000Z', 'UTC+1'], // no summer time; Berlin had it
  ['Oslo, July 1962', 1962, 7, 1, 12, 0, 'Europe/Oslo', '1962-07-01T10:00:00.000Z', 'UTC+2'], // summer time; Berlin had none
  ['Reykjavik, January 1950', 1950, 1, 15, 12, 0, 'Atlantic/Reykjavik', '1950-01-15T13:00:00.000Z', 'UTC-1'],
  ['Amsterdam, June 1930', 1930, 6, 1, 12, 0, 'Europe/Amsterdam', '1930-06-01T10:40:28.000Z', 'UTC+1:19:32'], // Amsterdam time, 0:19:32, and an hour of summer time
  ['Longyearbyen follows Oslo', 1962, 7, 1, 12, 0, 'Arctic/Longyearbyen', '1962-07-01T10:00:00.000Z', 'UTC+2'],
  ['Iceland follows Reykjavik', 1950, 1, 15, 12, 0, 'Iceland', '1950-01-15T13:00:00.000Z', 'UTC-1'],
  ['a zone name in lower case', 1943, 7, 1, 12, 0, 'europe/stockholm', '1943-07-01T11:00:00.000Z', 'UTC+1'],
  ['Oslo, a repeated clock time, 16 September 1962', 1962, 9, 16, 2, 30, 'Europe/Oslo', '1962-09-16T00:30:00.000Z', 'UTC+2'],
  ['Stockholm in summer now', 2024, 7, 1, 12, 0, 'Europe/Stockholm', '2024-07-01T10:00:00.000Z', 'UTC+2'],
  ['Berlin keeps its summer of 1943', 1943, 7, 1, 12, 0, 'Europe/Berlin', '1943-07-01T10:00:00.000Z', 'UTC+2'],
];
for (const [label, y, mo, d, h, mi, tz, want, offset] of lost) {
  const u = zonedToUtc(y, mo, d, h, mi, tz), got = u.toISOString(), two = n => String(n).padStart(2, '0'), clock = localInput(u, tz), asked = `${y}-${two(mo)}-${two(d)}T${two(h)}:${two(mi)}`;
  check(label, got === want && offsetText(u, tz) === offset && clock === asked, `${got}, ${offsetText(u, tz)}, reads back ${clock}`);
}
check('an offset with half an hour, and none', offsetText(new Date('2024-01-01T00:00:00Z'), 'America/St_Johns') === 'UTC-3:30' && offsetText(new Date('2024-01-01T00:00:00Z'), 'UTC') === 'UTC');
// the chart engine reads its clock through the page's inZone, for the day and hour rulers of an old birth
{
  const E = require('./engine.js'), zones = [];
  E.inZone = (d, z) => { zones.push(z); return inZone(d, z); };
  const h = E.planetaryHours(zonedToUtc(1943, 7, 1, 12, 0, 'Europe/Stockholm'), 59.3, 18.1, 'Europe/Stockholm'); // a Thursday
  check('the planetary hours ask inZone for the clock', zones.length > 0 && zones.every(z => z === 'Europe/Stockholm') && h.ruler === 'Jupiter', h.ruler);
}
// spring-forward: the wall time 02:30 does not exist in New York that night; the answer must land within an hour of the gap
const gap = zonedToUtc(2024, 3, 10, 2, 30, 'America/New_York').getTime();
check('New York spring-forward gap resolves near the gap', Math.abs(gap - Date.parse('2024-03-10T07:00:00Z')) <= 3600e3, new Date(gap).toISOString());
const withSec = zonedToUtc(2024, 7, 4, 12, 0, 'America/New_York', 45).toISOString();
check('seconds are honoured', withSec === '2024-07-04T16:00:45.000Z', 'got ' + withSec);
const back = localInput(zonedToUtc(2024, 7, 4, 12, 0, 'America/New_York', 45), 'America/New_York', true);
check('localInput round-trips with seconds', back === '2024-07-04T12:00:45', back);
const noSec = localInput(new Date('2024-07-04T16:00:45Z'), 'America/New_York');
check('localInput omits seconds by default', noSec === '2024-07-04T12:00', 'got ' + noSec);
// the first occurrence of a repeated time reads back as the same wall clock
const fb = localInput(new Date('2024-10-27T00:30:00Z'), 'Europe/Berlin');
check('localInput formats a fall-back instant', fb === '2024-10-27T02:30', 'got ' + fb);
const fb2 = localInput(new Date('2024-10-27T01:30:00Z'), 'Europe/Berlin');
check('localInput formats the second pass of a repeated hour', fb2 === '2024-10-27T02:30', 'got ' + fb2);
if (failed) { console.log(failed + ' check(s) failed'); process.exit(1); }
console.log('all checks passed');
