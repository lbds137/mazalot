// ---------- Saros series: number, member index and the next eclipse of the same series ----------
// Two eclipses N lunations apart with N = 358·a + 223·b lie a series apart (one inex of 358 lunations moves the series
// number by one; one saros of 223 lunations keeps it). Reference eclipses fix the numbering (Espenak & Meeus):
// solar 2024-04-08 = Saros 139, lunar 2022-11-08 = Saros 136.
const SAROS_REF = { sol: { date: Date.UTC(2024, 3, 8, 18, 17), n: 139 }, lun: { date: Date.UTC(2022, 10, 8, 10, 59), n: 136 } };
const SYNODIC = 29.530588853 * 864e5, SAROS_MS = 223 * SYNODIC;
const SAROS_INV = (() => { for (let k = 1; k < 223; k++) if ((358 * k) % 223 === 1) return k; return 0; })();
// Where each series starts, so that a member number needs no eclipse search: with dn lunations since the reference eclipse,
// member = floor(dn / 223) - start. One number per series, from series `from` on. It holds every series with an eclipse in
// 1600 to 2399, found by searching back through the series; check/saros.js repeats that search in CI, but only for 1800 to 2100.
const SAROS_START = {
  sol: { from: 102, q: [-93, -92, -88, -86, -88, -84, -83, -91, -89, -83, -84, -81, -78, -76, -73, -70, -69, -67, -62, -61, -59, -54, -56, -55, -48, -59, -59, -53, -53, -51, -47, -46, -45, -40, -38, -37, -32, -30, -30, -24, -24, -25, -18, -23, -28, -24, -22, -21, -18, -15, -15, -10, -7, -7, -2, 0, 1, 5, 7, 7, 11, 13, 3, 5, 10, 8, 11, 16, 16, 19] },
  lun: { from: 95, q: [-95, -90, -90, -89, -83, -90, -94, -88, -87, -88, -82, -81, -80, -75, -73, -72, -68, -66, -64, -60, -58, -59, -53, -52, -62, -59, -56, -57, -53, -50, -49, -46, -43, -41, -39, -35, -35, -31, -27, -28, -24, -20, -27, -30, -23, -26, -24, -19, -18, -17, -12, -11, -9, -4, -4, -2, 3, 3, 5, 10, 9, 1, 14, 6, 5, 11, 12, 13, 18] }
};
const SAROS_FOUND = {};
let SAROS_NEXT = {};
// the eclipse of the given kind (solar or lunar) whose peak is within 3 days of t, or null
function sarosNear(sol, t) {
  const A = E.A, from = A.MakeTime(new Date(t - 20 * 864e5));
  const e = sol ? A.SearchGlobalSolarEclipse(from) : A.SearchLunarEclipse(from);
  return e && Math.abs(e.peak.date.getTime() - t) < 3 * 864e5 ? { kind: e.kind, date: e.peak.date } : null;
}
// The member number by search, for a series outside the table: 1 + the number of earlier eclipses of the series. A series is
// unbroken, so "an eclipse k saros back" holds for k = 0..n and fails beyond, and bisection finds n in about 7 searches.
function sarosMemberBySearch(sol, t) {
  let lo = 0, hi = 90;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (sarosNear(sol, t - mid * SAROS_MS)) lo = mid; else hi = mid - 1; }
  return 1 + lo;
}
// The series an eclipse belongs to: { kind, dn, series }, dn being the lunations since the reference eclipse
function sarosSeries(x) {
  const kind = x.sol ? 'sol' : 'lun', ref = SAROS_REF[kind], dn = Math.round((x.date.getTime() - ref.date) / SYNODIC);
  let a = (((dn % 223) * SAROS_INV) % 223 + 223) % 223; if (a > 111) a -= 223;
  return { kind, dn, series: ref.n + a };
}
// series number and member number; a series outside the table is searched for once, then its start is kept in SAROS_FOUND
function sarosOf(x) {
  const { kind, dn, series } = sarosSeries(x), turn = Math.floor(dn / 223), k = kind + series;
  let start = SAROS_START[kind].q[series - SAROS_START[kind].from];
  if (start === undefined) start = k in SAROS_FOUND ? SAROS_FOUND[k] : (SAROS_FOUND[k] = turn - sarosMemberBySearch(x.sol, x.date.getTime()));
  return { series, member: turn - start };
}
// the next eclipse of the series, or null: taken from `list` (eclipses already found) when it is there, else searched for
function sarosNext(x, list) {
  const t = x.date.getTime() + SAROS_MS, k = (x.sol ? 's' : 'l') + Math.round(t / 864e5);
  if (k in SAROS_NEXT) return SAROS_NEXT[k];
  if (Object.keys(SAROS_NEXT).length > 400) SAROS_NEXT = {};
  return (SAROS_NEXT[k] = (list || []).find(e => e.sol === x.sol && Math.abs(e.date.getTime() - t) < 3 * 864e5) || sarosNear(x.sol, t));
}
// the prenatal series, for flagging a returning series in later eclipses
function prenatalSeries() {
  if (!PRENATAL || !PRENATAL.ecl) return {};
  const e = PRENATAL.ecl, out = {};
  if (e.solar) out.sol = sarosSeries({ sol: true, date: e.solar.date }).series;
  if (e.lunar) out.lun = sarosSeries({ sol: false, date: e.lunar.date }).series;
  return out;
}
function sarosCell(x, tz, self, list) {
  const s = sarosOf(x), next = sarosNext(x, list), ps = prenatalSeries(), ret = !self && ps[x.sol ? 'sol' : 'lun'] === s.series;
  return `Saros ${s.series}, member ${s.member}${ret ? ` <span class="pill s">prenatal series</span>` : ''}<br><span class="tiny muted">next: ${next ? fdate(next.date, tz) + ' (' + (EC_KIND[next.kind] || next.kind).toLowerCase() + ')' : 'series has ended'}</span>`;
}
function sarosReturns(x) { const ps = prenatalSeries(); return ps[x.sol ? 'sol' : 'lun'] === sarosSeries(x).series; }
