// ---------- Saros series: number, member index and the next eclipse of the same series ----------
// Two eclipses N lunations apart with N = 358·a + 223·b lie a series apart (one inex of 358 lunations moves the series
// number by one; one saros of 223 lunations keeps it). Reference eclipses fix the numbering (Espenak & Meeus):
// solar 2024-04-08 = Saros 139, lunar 2022-11-08 = Saros 136.
const SAROS_REF = { sol: { date: Date.UTC(2024, 3, 8, 18, 17), n: 139 }, lun: { date: Date.UTC(2022, 10, 8, 10, 59), n: 136 } };
const SYNODIC = 29.530588853 * 864e5, SAROS_MS = 223 * SYNODIC;
const SAROS_INV = (() => { for (let k = 1; k < 223; k++) if ((358 * k) % 223 === 1) return k; return 0; })();
// Where each series starts: with dn lunations since the reference eclipse, member = floor(dn / 223) - start. One number per
// series, from series `from` on, worked out from the first-eclipse dates in NASA's Saros catalogues (check/saros-nasa.json), not
// from an eclipse search: the page's library takes some near misses at the ends of a series for eclipses, and misses a real one.
const SAROS_START = {
  sol: { from: 28, q: [-220, -218, -227, -214, -222, -224, -220, -217, -217, -213, -210, -209, -205, -202, -201, -198, -194, -193, -190, -186, -188, -183, -180, -192, -190, -185, -185, -183, -179, -178, -176, -171, -170, -168, -163, -163, -160, -155, -156, -153, -148, -154, -159, -152, -154, -152, -148, -147, -146, -140, -139, -138, -132, -132, -130, -125, -124, -123, -118, -118, -127, -113, -121, -123, -118, -115, -115, -111, -109, -107, -103, -101, -99, -96, -93, -92, -88, -86, -88, -83, -83, -91, -88, -84, -84, -81, -78, -77, -73, -70, -69, -67, -62, -61, -59, -54, -56, -55, -48, -59, -59, -53, -53, -51, -47, -46, -45, -40, -38, -37, -32, -30, -30, -24, -24, -24, -17, -23, -28, -24, -22, -21, -18, -15, -14, -10, -7, -7, -2, 0, 1, 5, 7, 7, 11, 13, 3, 5, 10, 8, 11, 16, 16, 19, 23, 24, 27, 30, 31, 34, 38, 38, 39] },
  lun: { from: 25, q: [-227, -220, -220, -219, -214, -214, -212, -206, -206, -203, -199, -198, -196, -191, -190, -190, -184, -184, -195, -180, -189, -189, -184, -182, -181, -177, -175, -173, -169, -166, -166, -161, -159, -159, -153, -153, -157, -148, -154, -157, -154, -151, -150, -147, -143, -142, -140, -135, -135, -132, -128, -128, -124, -121, -121, -119, -115, -125, -125, -119, -119, -118, -112, -112, -110, -105, -104, -102, -98, -96, -94, -90, -89, -90, -83, -89, -94, -88, -87, -87, -82, -81, -80, -75, -73, -72, -68, -66, -64, -60, -58, -59, -53, -52, -62, -58, -56, -57, -53, -50, -49, -46, -43, -41, -39, -35, -35, -31, -27, -28, -24, -20, -27, -29, -22, -25, -24, -19, -18, -17, -12, -11, -9, -4, -4, -2, 3, 3, 5, 10, 9, 1, 14, 6, 5, 11, 12, 13, 18, 19, 20, 25, 27, 28, 32, 34, 35, 39, 41, 33, 41, 39, 36, 40, 43, 43] }
};
let SAROS_NEXT = {};
// the eclipse of the given kind (solar or lunar) whose peak is within 3 days of t, or null
function sarosNear(sol, t) {
  const A = E.A, from = A.MakeTime(new Date(t - 20 * 864e5));
  const e = sol ? A.SearchGlobalSolarEclipse(from) : A.SearchLunarEclipse(from);
  return e && Math.abs(e.peak.date.getTime() - t) < 3 * 864e5 ? { kind: e.kind, date: e.peak.date } : null;
}
// The series an eclipse belongs to: { kind, dn, series }, dn being the lunations since the reference eclipse
function sarosSeries(x) {
  const kind = x.sol ? 'sol' : 'lun', ref = SAROS_REF[kind], dn = Math.round((x.date.getTime() - ref.date) / SYNODIC);
  let a = (((dn % 223) * SAROS_INV) % 223 + 223) % 223; if (a > 111) a -= 223;
  return { kind, dn, series: ref.n + a };
}
// series number and member number. The member is undefined for a series outside the table (none with an eclipse from the year 1 to
// 3000), and below 1 for an eclipse that the page's library reports before the first one NASA lists.
function sarosOf(x) {
  const { kind, dn, series } = sarosSeries(x), start = SAROS_START[kind].q[series - SAROS_START[kind].from];
  return { series, member: start === undefined ? undefined : Math.floor(dn / 223) - start };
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
  return `Saros ${s.series}${s.member === undefined ? '' : s.member < 1 ? ', too faint for NASA\'s list, which starts one eclipse later' : `, member ${s.member}`}${ret ? ` <span class="pill s">prenatal series</span>` : ''}<br><span class="tiny muted">next: ${next ? fdate(next.date, tz) + ' (' + (EC_KIND[next.kind] || next.kind).toLowerCase() + ')' : 'series has ended'}</span>`;
}
function sarosReturns(x) { const ps = prenatalSeries(); return ps[x.sol ? 'sol' : 'lun'] === sarosSeries(x).series; }
