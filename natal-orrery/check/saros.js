// Saros numbers of src/panels/saros.js against NASA's Saros catalogues (saros-nasa.json: the number of eclipses and the first and
// last eclipse of each series), three published eclipses, and the next eclipse of a series. Plain node; exits nonzero on any failure.
const fs = require('fs'), path = require('path');
const E = require('./engine.js'), A = E.A, NASA = require('./saros-nasa.json');
const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'panels', 'saros.js'), 'utf8');
// The panel's file, loaded on its own. Of the page globals it reads, E (the chart engine), PRENATAL (the chart's prenatal eclipses,
// null here), fdate and EC_KIND are passed in.
const load = () => new Function('E', 'PRENATAL', 'fdate', 'EC_KIND', src + '; return { sarosOf, sarosNext, sarosCell, SAROS_START };')(E, null, d => d.toISOString().slice(0, 10), {});
const { sarosOf, sarosNext, sarosCell, SAROS_START } = load();
let failed = 0;
const check = (name, ok, detail) => { console.log((ok ? 'ok  ' : 'FAIL') + ' ' + name + (detail ? ' — ' + detail : '')); if (!ok) failed++; };

// Noon of a NASA date such as "0463 Aug 30", which is in the Julian calendar before 1582-10-15
const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
function nasaDate(text) {
  const [y, mon, d] = text.split(' '), date = new Date(0); date.setUTCFullYear(+y, MONTHS.indexOf(mon), +d); date.setUTCHours(12);
  if (date >= Date.UTC(1582, 9, 15)) return date;
  const c = MONTHS.indexOf(mon) < 2 ? +y - 1 : +y; // January and February belong to the year before in the count of leap days
  return new Date(date.getTime() + (Math.floor(c / 100) - Math.floor(c / 400) - 2) * 864e5);
}
check('a Julian date is read as such', nasaDate('1582 Oct 04').getTime() === Date.UTC(1582, 9, 14, 12) && nasaDate('0325 Mar 21').toISOString().startsWith('0325-03-22'), nasaDate('1582 Oct 04').toISOString());

// Espenak & Meeus, Five Millennium Canon (NASA): series and member
for (const [sol, d, series, member] of [[true, '2024-04-08T18:17Z', 139, 30], [true, '2017-08-21T18:25Z', 145, 22], [false, '2022-11-08T10:59Z', 136, 20]]) {
  const s = sarosOf({ sol, date: new Date(d) });
  check(`${d.slice(0, 10)} is Saros ${series}, member ${member}`, s.series === series && s.member === member, `${s.series}, ${s.member}`);
}

for (const sol of [true, false]) {
  const kind = sol ? 'sol' : 'lun', wrong = [], { from, q } = SAROS_START[kind], rows = Object.entries(NASA[kind]);
  for (const [series, [count, first, last]] of rows) {
    const a = sarosOf({ sol, date: nasaDate(first) }), b = sarosOf({ sol, date: nasaDate(last) });
    if (a.series !== +series || a.member !== 1 || b.series !== +series || b.member !== count) wrong.push(`${series}: ${a.series}/${a.member} to ${b.series}/${b.member}, NASA 1 to ${count}`);
  }
  check(`${kind}: the first and last eclipse of every series have NASA's numbers`, rows.length === q.length && +rows[0][0] === from && !wrong.length, `${rows.length} series${wrong.length ? '; ' + wrong.join('; ') : ''}`);

  const list = [], end = Date.UTC(2101, 0, 1);
  let e = (sol ? A.SearchGlobalSolarEclipse : A.SearchLunarEclipse)(A.MakeTime(new Date(Date.UTC(1800, 0, 1))));
  for (; e.peak.date.getTime() < end; e = (sol ? A.NextGlobalSolarEclipse : A.NextLunarEclipse)(e.peak)) list.push({ sol, kind: e.kind, date: e.peak.date });
  const outside = list.filter(x => sarosOf(x).member === undefined);
  check(`${kind}: every eclipse of 1800 to 2100 has a member number`, list.length > 600 && !outside.length, `${list.length} eclipses`);
  // the next eclipse of a series is one member on, whether it comes from a list or from a search
  const x = list[0], fromList = sarosNext(x, list), n = sarosOf({ sol, date: fromList.date }), s = sarosOf(x);
  check(`${kind}: the next eclipse of a series is one member on`, n.series === s.series && n.member === s.member + 1, `${s.series}: ${s.member} then ${n.member}`);
  // a fresh copy has an empty cache, so without a list it has to search
  const fresh = load(), searched = fresh.sarosNext(x);
  check(`${kind}: a search finds the same next eclipse as the list`, searched && Math.abs(searched.date - fromList.date) < 6e4 && searched.kind === fromList.kind, searched ? searched.date.toISOString() : 'none');
  // a series whose last eclipse in the list is over a saros before the list's end has ended
  const latest = {}; for (const y of list) latest[sarosOf(y).series] = y;
  const ended = Object.values(latest).filter(y => y.date.getTime() + 19 * 365.25 * 864e5 < end), alive = ended.filter(y => fresh.sarosNext(y) !== null);
  check(`${kind}: a series that has ended has no next eclipse`, ended.length > 0 && !alive.length, `${ended.length} ended`);
}

// the page's library has a solar eclipse on 1787-07-14, one saros before the first that NASA lists in series 152 (1805 Jul 26)
const early = A.SearchGlobalSolarEclipse(A.MakeTime(new Date('1787-07-01T00:00Z'))), text = sarosCell({ sol: true, kind: early.kind, date: early.peak.date });
check('an eclipse before the first in NASA\'s list gets no member number', text.startsWith('Saros 152, too faint') && !/member/.test(text), text.replace(/<[^>]*>/g, ' '));
check('the one after it is member 1', sarosCell({ sol: true, kind: 'partial', date: nasaDate('1805 Jul 26') }).startsWith('Saros 152, member 1<'));

if (failed) { console.log(failed + ' check(s) failed'); process.exit(1); }
console.log('all Saros checks passed');
