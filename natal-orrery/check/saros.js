// Saros numbers of src/panels/saros.js: three published eclipses, and the page's table of series starts against a search back
// through the series, for one eclipse of every series that has one in 1800 to 2100. Plain node; exits nonzero on any failure.
const fs = require('fs'), path = require('path');
const E = require('./engine.js'), A = E.A;
const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'panels', 'saros.js'), 'utf8');
// The panel's file, loaded on its own. Of the page globals it reads, E (the chart engine) and PRENATAL (the chart's prenatal
// eclipses, null here) are passed in; fdate and EC_KIND are used only by sarosCell, which this check does not call.
const load = engine => new Function('E', 'PRENATAL', src + '; return { sarosSeries, sarosOf, sarosNext, sarosMemberBySearch, SAROS_START, SAROS_MS };')(engine, null);
const { sarosSeries, sarosOf, sarosNext, sarosMemberBySearch, SAROS_START, SAROS_MS } = load(E);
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
  // a fresh copy has an empty cache, so without a list it has to search
  const fresh = load(E), searched = fresh.sarosNext(x);
  check(`${kind}: a search finds the same next eclipse as the list`, searched && Math.abs(searched.date - fromList.date) < 6e4 && searched.kind === fromList.kind, searched ? searched.date.toISOString() : 'none');
  // a series whose last eclipse in the list is over a saros before the list's end has ended
  const last = {}; for (const y of list) last[sarosOf(y).series] = y;
  const ended = Object.values(last).filter(y => y.date.getTime() + 19 * 365.25 * 864e5 < end), alive = ended.filter(y => fresh.sarosNext(y) !== null);
  check(`${kind}: a series that has ended has no next eclipse`, ended.length > 0 && !alive.length, `${ended.length} ended`);
  // outside the table: the member number comes from a search, made once per series
  let searches = 0;
  const count = f => (...a) => { searches++; return f(...a); };
  const counted = { A: Object.assign(Object.create(A), { SearchGlobalSolarEclipse: count(A.SearchGlobalSolarEclipse), SearchLunarEclipse: count(A.SearchLunarEclipse) }) };
  const inTable = date => SAROS_START[kind].q[sarosSeries({ sol, date }).series - SAROS_START[kind].from] !== undefined;
  let f = (sol ? A.SearchGlobalSolarEclipse : A.SearchLunarEclipse)(A.MakeTime(new Date(Date.UTC(3000, 0, 1))));
  while (inTable(f.peak.date)) f = (sol ? A.NextGlobalSolarEclipse : A.NextLunarEclipse)(f.peak);
  const far = load(counted), e1 = f.peak.date;
  const one = far.sarosOf({ sol, date: e1 }), first = searches, two = far.sarosOf({ sol, date: new Date(e1.getTime() + SAROS_MS) });
  check(`${kind}: outside the table a series is searched for once`, first > 0 && searches === first && two.series === one.series && two.member === one.member + 1, `${one.series}: ${one.member} then ${two.member}, ${first} searches`);
}

if (failed) { console.log(failed + ' check(s) failed'); process.exit(1); }
console.log('all Saros checks passed');
