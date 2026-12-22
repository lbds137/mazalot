// Saros numbers of src/panels/saros.js: three published eclipses, and the page's table of series starts against a search back
// through the series, for one eclipse of every series that has one in 1800 to 2100. Plain node; exits nonzero on any failure.
const fs = require('fs'), path = require('path');
const E = require('./engine.js'), A = E.A;
const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'panels', 'saros.js'), 'utf8');
const { sarosOf, sarosNext, sarosMemberBySearch, SAROS_START } = new Function('E', 'PRENATAL', src + '; return { sarosOf, sarosNext, sarosMemberBySearch, SAROS_START };')(E, null);
let failed = 0;
const check = (name, ok, detail) => { console.log((ok ? 'ok  ' : 'FAIL') + ' ' + name + (detail ? ' — ' + detail : '')); if (!ok) failed++; };

// Espenak & Meeus, Five Millennium Canon (NASA): series and member
for (const [sol, d, series, member] of [[true, '2024-04-08T18:17Z', 139, 30], [true, '2017-08-21T18:25Z', 145, 22], [false, '2022-11-08T10:59Z', 136, 20]]) {
  const s = sarosOf({ sol, date: new Date(d) });
  check(`${d.slice(0, 10)} is Saros ${series}, member ${member}`, s.series === series && s.member === member, `${s.series}, ${s.member}`);
}

for (const sol of [true, false]) {
  const kind = sol ? 'sol' : 'lun', list = [], end = Date.UTC(2101, 0, 1);
  let e = (sol ? A.SearchGlobalSolarEclipse : A.SearchLunarEclipse)(A.MakeTime(new Date(Date.UTC(1800, 0, 1))));
  for (; e.peak.date.getTime() < end; e = (sol ? A.NextGlobalSolarEclipse : A.NextLunarEclipse)(e.peak)) list.push({ sol, kind: e.kind, date: e.peak.date });
  const seen = new Set(), wrong = [], outside = [];
  for (const x of list) {
    const s = sarosOf(x); if (seen.has(s.series)) continue; seen.add(s.series);
    if (SAROS_START[kind].q[s.series - SAROS_START[kind].from] === undefined) outside.push(s.series);
    const m = sarosMemberBySearch(sol, x.date.getTime()); if (m !== s.member) wrong.push(`${s.series}: table ${s.member}, search ${m}`);
  }
  check(`${kind}: every series in 1800 to 2100 is in the table`, seen.size > 50 && !outside.length, `${seen.size} series${outside.length ? ', missing ' + outside.join() : ''}`);
  check(`${kind}: the table gives the member number that a search gives`, !wrong.length, wrong.join('; '));
  // the next eclipse of a series is one member on, whether it comes from a list or from a search
  const x = list[0], fromList = sarosNext(x, list), n = sarosOf({ sol, date: fromList.date }), s = sarosOf(x);
  check(`${kind}: the next eclipse of a series is one member on`, n.series === s.series && n.member === s.member + 1, `${s.series}: ${s.member} then ${n.member}`);
}

if (failed) { console.log(failed + ' check(s) failed'); process.exit(1); }
console.log('all Saros checks passed');
