// ---------- v5.14 annual profection ring on the wheel ----------
// Whole-sign annual profection from the Ascendant: one sign per year of life, the ruler of that sign is the year's time lord.
const PROF_FRAME = { tropical: 'trop', transits: 'trop', progressed: 'trop', solararc: 'trop', sidereal: 'sid' };
function profInfo(L) {
  if (!S.profRing || tu() || !BIRTH || !NAT.asc || !L || !PROF_FRAME[L.name]) return null;
  const when = S.date || new Date(), pf = E.profection(BIRTH.date, when, NAT.asc.trop, SID_ASC);
  const sid = PROF_FRAME[L.name] === 'sid', sign = sid ? pf.sidSign : pf.tropSign, lord = sid ? pf.sidLord : pf.lord;
  return { pf, sid, sign, lord, id: lord.toLowerCase(), month: sid ? pf.monthSidSign : pf.monthSign, when };
}
function profRingSVG(X, Y, r0, r1, P) {
  let s = '<g>';
  const on = S.sel && S.sel.kind === 'prof';
  for (let k = 0; k < 12; k++) {
    const sg = (P.sign + k) % 12, a0 = sg * 30, cur = k === 0;
    if (cur) s += `<path data-ring="prof:${sg}" role="button" tabindex="0" style="cursor:pointer" d="${sector(X, Y, a0, a0 + 30, r0, r1)}" fill="color-mix(in srgb, var(--gold) ${on ? 26 : 15}%, transparent)" stroke="var(--gold)" stroke-width="2.2"><title>${esc(`Profected year: age ${P.pf.age}, ${ORD(P.pf.house)} house, ${SIGNS[sg]}; time lord ${P.lord}`)}</title></path>`;
    s += `<text x="${f1(X(a0 + 4, r0 + 10))}" y="${f1(Y(a0 + 4, r0 + 10))}" fill="${cur ? 'var(--gold)' : 'var(--muted)'}" font-size="${cur ? 9 : 7.5}" font-weight="${cur ? 700 : 400}" font-family="var(--mono)" text-anchor="middle" dominant-baseline="central" pointer-events="none">${P.pf.age + k}</text>`;
  }
  const m0 = P.month * 30;
  s += `<path d="${sector(X, Y, m0, m0 + 30, r1 - 4, r1)}" fill="var(--violet)" opacity=".75" pointer-events="none"><title>Monthly profection: ${esc(SIGNS[P.month])}</title></path>`;
  return s + '</g>';
}
function profLordHalo(q, X, Y, r) { return `<circle cx="${f1(X(q.a, r))}" cy="${f1(Y(q.a, r))}" r="18" fill="none" stroke="var(--gold)" stroke-width="2.4" stroke-dasharray="4 3" pointer-events="none"/>`; }
const PROF_METHOD = () => GUESS_S('profring', 'Annual profection by whole sign: the Ascendant\'s sign is age 0, and each birthday moves one sign forward, so the 12 signs repeat every 12 years. ¶Time lord and years¶The ruler of the profected sign (traditional rulers, Saturn for Aquarius, Mars for Scorpio, Jupiter for Pisces) is the time lord of the year. Years are counted from the birth moment in tropical years of 365.2422 days. ¶Which Ascendant¶Tropical layers profect from the tropical Ascendant; the sidereal layer profects from the sidereal rising sign, which can give a different sign and lord. ¶The ring¶The violet strip marks the monthly profection (one sign per twelfth of the year). The numbers in the ring are the ages that fall in each sign over the next twelve years.');
function profCard(L) {
  if (L && isComposite(L)) return box('<span class="g gold">◎</span> Annual profection', `<p class="note" role="note">Annual profection counts years from a birth moment, so it does not apply to a ${jointNoun(L)}. Open either person’s own chart for their profected year.</p>`);
  const P = profInfo(L) || (() => { const pf = E.profection(BIRTH.date, S.date || new Date(), NAT.asc.trop, SID_ASC); return { pf, sid: false, sign: pf.tropSign, lord: pf.lord, id: pf.lord.toLowerCase(), month: pf.monthSign, when: S.date || new Date() }; })();
  const kv = rows => `<div class="tw"><table><tbody>${rows.map(r => `<tr><td class="muted">${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</tbody></table></div>`;
  const np = NAT[P.id], house = np && NAT_CUSPS.length ? E.houseOf(np.trop, NAT_CUSPS) : null;
  const lordPos = np ? (P.sid ? `${sidLabel(np.sid)} (sidereal)` : posShort(np.trop)) : '';
  const other = P.sid ? `${SIGNS[P.pf.tropSign]} (${P.pf.lord})` : `${SIGNS[P.pf.sidSign]} (${P.pf.sidLord})`;
  return box(`<span class="g gold">◎</span> Profected year: ${SIGNS[P.sign]}, ${P.lord}`, kv([
    ['For the date', esc(fdate(P.when))],
    ['Age', `${P.pf.age} (${ORD(P.pf.house)} house year)`],
    ['Year runs', `${esc(fdate(P.pf.start))} to ${esc(fdate(P.pf.end))}`],
    ['Profected sign', `${SIGNS[P.sign]} (${P.sid ? 'sidereal' : 'tropical'})`],
    ['Time lord', `<strong>${P.lord}</strong>${lordPos ? `, natal ${esc(lordPos)}` : ''}${house && !P.sid ? `, ${ORD(house)} house` : ''}`],
    ['Monthly profection', `${SIGNS[P.month]}`],
    [P.sid ? 'Tropical count' : 'Sidereal count', other]
  ]) + PROF_METHOD());
}
