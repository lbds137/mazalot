// src/app/time.js: a repeated clock time (DST fall-back) resolves to its FIRST occurrence east and west of
// UTC, a skipped time (spring-forward) still resolves to something sane, an ordinary time is untouched, and
// seconds and the localInput round trip hold. Plain node, no deps; exits nonzero on any failure.
// Usage: node natal-orrery/check/tz.js   (from the repo root)
const fs = require('fs'), path = require('path');
const text = fs.readFileSync(path.join(__dirname, '..', 'src', 'app', 'time.js'), 'utf8');
const { zonedToUtc, localInput } = new Function(text + '\nreturn { zonedToUtc, localInput };')();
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
