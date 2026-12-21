// zonedToUtc, run from the plain page's source: a repeated clock time (DST fall-back) resolves to its FIRST
// occurrence east and west of UTC, a skipped time (spring-forward) still resolves to something sane, and
// an ordinary time is untouched. Plain node, no deps; exits nonzero on any failure.
// Usage: node orrery/check/tz.js   (from the repo root)
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..');
// natal-orrery has its own check (natal-orrery/check/tz.js) on its time.js
const srcs = { orrery: 'orrery/build/src/ui.js' };
let failed = 0;
const check = (name, ok, detail) => { console.log((ok ? 'ok  ' : 'FAIL') + ' ' + name + (detail ? ' — ' + detail : '')); if (!ok) failed++; };
// the two helpers, cut from the source text: a one-line function ends at its line, a longer one at its closing brace in column 0
const grab = (text, head) => { const i = text.indexOf(head); if (i < 0) return null; const j = text.indexOf('\n', i); return text.slice(i, j).trimEnd().endsWith('}') ? text.slice(i, j) : text.slice(i, text.indexOf('\n}\n', i) + 2); };
// [label, y, mo, d, h, mi, tz, expected UTC ISO] — the expected value is the FIRST occurrence
const cases = [
  ['Berlin fall-back 02:30 → CEST (+02:00)', 2024, 10, 27, 2, 30, 'Europe/Berlin', '2024-10-27T00:30:00.000Z'],
  ['Sydney fall-back 02:30 → AEDT (+11:00)', 2024, 4, 7, 2, 30, 'Australia/Sydney', '2024-04-06T15:30:00.000Z'],
  ['New York fall-back 01:30 → EDT (−04:00)', 2024, 11, 3, 1, 30, 'America/New_York', '2024-11-03T05:30:00.000Z'],
  ['Berlin ordinary noon (CET, +01:00)', 2024, 12, 21, 12, 0, 'Europe/Berlin', '2024-12-21T11:00:00.000Z'],
  ['New York ordinary summer noon (EDT)', 2024, 7, 4, 12, 0, 'America/New_York', '2024-07-04T16:00:00.000Z'],
  ['UTC is the identity', 2024, 3, 9, 6, 15, 'UTC', '2024-03-09T06:15:00.000Z'],
];
for (const [name, rel] of Object.entries(srcs)) {
  const text = fs.readFileSync(path.join(root, rel), 'utf8');
  const parts = grab(text, 'function parts('), zfn = grab(text, 'function zonedToUtc(');
  if (!parts || !zfn) { check(name + ': helpers found in ' + rel, false); continue; }
  const zonedToUtc = new Function(parts + '\n' + zfn + '\nreturn zonedToUtc;')();
  for (const [label, y, mo, d, h, mi, tz, want] of cases) {
    const got = zonedToUtc(y, mo, d, h, mi, tz).toISOString();
    check(name + ': ' + label, got === want, got === want ? '' : 'got ' + got + ', want ' + want);
  }
  // spring-forward: the wall time 02:30 does not exist in New York that night; the answer must land within an hour of the gap
  const gap = zonedToUtc(2024, 3, 10, 2, 30, 'America/New_York').getTime();
  check(name + ': New York spring-forward gap resolves near the gap', Math.abs(gap - Date.parse('2024-03-10T07:00:00Z')) <= 3600e3, new Date(gap).toISOString());
}
if (failed) { console.log(failed + ' check(s) failed'); process.exit(1); }
console.log('all checks passed');
