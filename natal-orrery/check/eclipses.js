// The eclipses of the chart engine (src/chart/chart.js) against NASA's catalogues (eclipse-types.json): the same eclipses, of the same
// types, for every year the page can show. Plain node; exits nonzero on any failure.
const E = require('./engine.js'), NASA = require('./eclipse-types.json');
let failed = 0;
const check = (name, ok, detail) => { console.log((ok ? 'ok  ' : 'FAIL') + ' ' + name + (detail ? ' — ' + detail : '')); if (!ok) failed++; };
const TYPE = { partial: 'P', annular: 'A', total: 'T', hybrid: 'H', penumbral: 'N' }, DAY = 864e5, iso = t => new Date(t).toISOString().slice(0, 10);

for (const sol of [true, false]) {
  const want = Object.entries(NASA[sol ? 'sol' : 'lun']).flatMap(([y, l]) => l.split(' ').map(x => ({ t: Date.UTC(+y, +x.slice(0, 2) - 1, +x.slice(2, 4), 12), type: x[4] })));
  const got = E.eclipses(sol, new Date(Date.UTC(1701, 0, 1)), new Date(Date.UTC(2201, 0, 1))), wrong = [];
  // both lists are in order, so they are walked side by side; NASA's day and the page's can differ by one near midnight
  let i = 0, j = 0;
  while (i < want.length || j < got.length) {
    const w = want[i], g = got[j], gap = !w ? -Infinity : !g ? Infinity : g.date - w.t;
    if (Math.abs(gap) < 1.6 * DAY) { if (TYPE[g.kind] !== w.type) wrong.push(`${iso(w.t)}: ${TYPE[g.kind]}, NASA ${w.type}`); i++; j++; }
    else if (gap > 0) { wrong.push(`${iso(w.t)}: missing, NASA ${w.type}`); i++; }
    else { wrong.push(`${iso(g.date)}: ${TYPE[g.kind]}, not in NASA's list`); j++; }
  }
  check(`${sol ? 'solar' : 'lunar'}: the eclipses of 1701 to 2200 and their types are NASA's`, want.length > 1100 && !wrong.length, `${got.length} of ${want.length}${wrong.length ? '; ' + wrong.join('; ') : ''}`);
}

// The library reports a penumbral eclipse on 1864-04-22 that NASA does not have: for a birth in early May 1864 the last one is of 1863-11-25
const { lunar, solar } = E.prenatalEclipses(new Date('1864-05-10T12:00Z'));
check('the prenatal lunar eclipse is one that took place', iso(lunar.date) === '1863-11-25' && lunar.kind === 'partial', `${iso(lunar.date)} ${lunar.kind}`);
check('the prenatal solar eclipse has NASA\'s type', iso(solar.date) === '1864-05-06' && solar.kind === 'hybrid', `${iso(solar.date)} ${solar.kind}`);

if (failed) { console.log(failed + ' check(s) failed'); process.exit(1); }
console.log('all eclipse checks passed');
