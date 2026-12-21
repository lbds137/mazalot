// ---------- Saros series: number, member index and the next eclipse of the same series ----------
// Two eclipses N lunations apart with N = 358·a + 223·b lie a series apart (one inex of 358 lunations moves the series
// number by one; one saros of 223 lunations keeps it). Reference eclipses fix the numbering (Espenak & Meeus):
// solar 2024-04-08 = Saros 139, lunar 2022-11-08 = Saros 136.
const SAROS_REF = { sol: { date: Date.UTC(2024, 3, 8, 18, 17), n: 139 }, lun: { date: Date.UTC(2022, 10, 8, 10, 59), n: 136 } };
const SYNODIC = 29.530588853 * 864e5, SAROS_MS = 223 * SYNODIC;
const SAROS_INV = (() => { for (let k = 1; k < 223; k++) if ((358 * k) % 223 === 1) return k; return 0; })();
let SAROS_CACHE = {}; const SAROS_SERIES = {};
// the eclipse of the given kind (solar or lunar) whose peak is within 3 days of t, or null
function sarosNear(sol, t) {
  const A = E.A, from = A.MakeTime(new Date(t - 20 * 864e5));
  const e = sol ? A.SearchGlobalSolarEclipse(from) : A.SearchLunarEclipse(from);
  return e && Math.abs(e.peak.date.getTime() - t) < 3 * 864e5 ? { kind: e.kind, date: e.peak.date } : null;
}
function sarosOf(x) {
  const t = x.date.getTime(), k = (x.sol ? 's' : 'l') + Math.round(t / 864e5);
  if (SAROS_CACHE[k]) return SAROS_CACHE[k];
  const ref = SAROS_REF[x.sol ? 'sol' : 'lun'], dn = Math.round((t - ref.date) / SYNODIC);
  let a = (((dn % 223) * SAROS_INV) % 223 + 223) % 223; if (a > 111) a -= 223;
  const series = ref.n + a;
  // member index: the number of earlier eclipses of this series (a series is unbroken, so "an eclipse k saros back" holds for
  // k = 0..n and fails beyond), found by bisection over k in 0..90 — about 7 eclipse searches, where stepping back one saros at
  // a time took up to 90 per series. Unlike that walk, the bisection does not re-anchor on each eclipse it finds; the 3-day match
  // window of sarosNear is relied on to absorb the drift. Checked 12-21 against the old walk on 32 eclipses (16 solar, 16 lunar, 1900–2066, 27 distinct series): same member number every time; not a full sweep.
  const sk = (x.sol ? 'S' : 'L') + series, known = SAROS_SERIES[sk];
  let member = 1;
  if (known) member = known.member + Math.round((t - known.t) / SAROS_MS);
  else {
    let lo = 0, hi = 90;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (sarosNear(x.sol, t - mid * SAROS_MS)) lo = mid; else hi = mid - 1; }
    member = 1 + lo;
    SAROS_SERIES[sk] = { t, member };
  }
  const next = sarosNear(x.sol, t + SAROS_MS);
  if (Object.keys(SAROS_CACHE).length > 400) SAROS_CACHE = {};
  return (SAROS_CACHE[k] = { series, member, next });
}
// the prenatal series, for flagging a returning series in later eclipses
function prenatalSeries() {
  if (!PRENATAL || !PRENATAL.ecl) return {};
  const e = PRENATAL.ecl, out = {};
  if (e.solar) out.sol = sarosOf({ sol: true, date: e.solar.date }).series;
  if (e.lunar) out.lun = sarosOf({ sol: false, date: e.lunar.date }).series;
  return out;
}
function sarosCell(x, tz, self) {
  const s = sarosOf(x), ps = prenatalSeries(), ret = !self && ps[x.sol ? 'sol' : 'lun'] === s.series;
  return `Saros ${s.series}, member ${s.member}${ret ? ` <span class="pill s">prenatal series</span>` : ''}<br><span class="tiny muted">next: ${s.next ? fdate(s.next.date, tz) + ' (' + (EC_KIND[s.next.kind] || s.next.kind).toLowerCase() + ')' : 'series has ended'}</span>`;
}
function sarosReturns(x) { const ps = prenatalSeries(); return ps[x.sol ? 'sol' : 'lun'] === sarosOf(x).series; }
