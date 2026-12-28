// ---------- Zodiacal Releasing and Jaimini Chara dasha ----------
const TM = Object.assign({ zrLot: 'spirit', zrYear: 360, zrOpen: '', muNights: 14, muSel: 0, ecFrom: new Date().getUTCFullYear(), ecYears: 10, ecOrb: 3, ecPlanets: 0, ecAll: 0, treePair: 0, tree: 'seph', treeNames: 'common', treeLight: 'aspect', treeLayout: 'golden', treeLetters: 0, bmSphere: 'yesod' }, (() => { const v = store.get('tm', {}); return v && typeof v === 'object' ? v : {}; })());
const tmSave = () => store.set('tm', TM);
document.addEventListener('click', ev => {
  const t = ev.target.closest && ev.target.closest('[data-tmset]'); if (!t) return;
  const [k, v] = t.dataset.tmset.split(':'); if (!(k in TM)) return;
  TM[k] = typeof TM[k] === 'number' ? +v : (TM[k] === v && k === 'zrOpen' ? '' : v); tmSave(); REFOCUS = KEEP = `${t.closest('.pane') ? '.pane ' : ''}${t.id ? '#' + t.id : `[data-tmset="${t.dataset.tmset}"]`}`; render();
});
const tmChips = (k, opts) => opts.map(([v, lab]) => `<button type="button" class="chip ${String(TM[k]) === String(v) ? 'on' : ''}" data-tmset="${k}:${v}" aria-pressed="${String(TM[k]) === String(v)}">${lab}</button>`).join('');
const ZR_YEARS = [15, 8, 20, 25, 19, 20, 8, 15, 12, 27, 30, 12];
const SIGN_LORD_NAME = s => cap(RULER[s]);
// one level of periods: from sign s0, within [t0, t1), unit = days per "year" of this level; the loosing of the bond applies below level 1
function zrLevel(s0, t0, t1, unit, lb) {
  const out = []; let t = t0, s = s0, n = 0, loosed = false, from = s0;
  while (t < t1 && out.length < 400) {
    const len = ZR_YEARS[s] * unit * 864e5, end = Math.min(t + len, t1);
    out.push({ sign: s, start: new Date(t), end: new Date(end), lb: loosed }); loosed = false;
    t += len; n++; s = (s + 1) % 12;
    if (lb && n % 12 === 0) { from = (from + 6) % 12; s = from; loosed = true; }
  }
  return out;
}
function zrPeriods(start, birth) {
  const Y = TM.zrYear === 365 ? 365.2425 : 360, t0 = birth.getTime(), t1 = t0 + 110 * 365.2425 * 864e5;
  const L1 = zrLevel(start, t0, t1, Y, false);
  // level-1 periods carry their full length even past the 110-year window
  return { L1, Y };
}
function zrSub(p, Y, level) { return zrLevel(p.sign, p.start.getTime(), p.end.getTime(), Y / Math.pow(12, level - 1), true); }
// Valens (IV.4): with both lots in one sign, Spirit's periods start from the next sign. The panel and the time-lord rows both start here.
function zrStart() {
  const sign = id => Math.floor(E.norm(NAT[id].trop) / 30), fort = sign('lot_fortune'), fromFortune = TM.zrLot === 'fortune', lot = fromFortune ? fort : sign('lot_spirit'), shared = !fromFortune && lot === fort;
  return { lot, fort, shared, start: shared ? (lot + 1) % 12 : lot };
}
function zrPane() {
  if (tu() || !NAT.lot_spirit || !NAT.lot_fortune) return box('3 · Zodiacal Releasing', '<p class="muted">Zodiacal Releasing starts from the Lot of Spirit or Fortune, which needs the birth time.</p>');
  const { lot: lotSign, fort: fortSign, shared, start } = zrStart();
  const { L1, Y } = zrPeriods(start, BIRTH.date), now = S.date;
  const angle = s => { const k = (s - fortSign + 12) % 12; return k === 0 ? 'peak (Fortune\'s sign)' : k === 9 ? 'peak (10th from Fortune)' : k === 6 ? 'peak (7th from Fortune)' : k === 3 ? 'peak (4th from Fortune)' : ''; };
  const curOf = list => list.find(p => now >= p.start && now < p.end);
  const c1 = curOf(L1), L2 = c1 ? zrSub(c1, Y, 2) : [], c2 = curOf(L2), L3 = c2 ? zrSub(c2, Y, 3) : [], c3 = curOf(L3);
  const lab = p => `${SIGNS[p.sign]} (${SIGN_LORD_NAME(p.sign)})`;
  const row = (p, cur, k) => tr([lab(p) + (p.lb ? ' <span class="tiny rose">loosing of the bond</span>' : ''), fromCell(p.start, k), fdate(p.end), angle(p.sign)], p === cur ? 'class="cur"' : '');
  let h = `<div class="subnav" role="group" aria-label="Releasing from">${tmChips('zrLot', [['spirit', 'From Spirit (career, action)'], ['fortune', 'From Fortune (body, circumstance)']])}<span class="tiny" style="align-self:center;margin-left:8px">Year:</span>${tmChips('zrYear', [[360, '360 days'], [365, '365¼ days']])}</div>`;
  h += `<p class="lead">From the Lot of ${TM.zrLot === 'fortune' ? 'Fortune' : 'Spirit'} in ${SIGNS[lotSign]}. ${shared ? `The Lot of Fortune is in ${SIGNS[lotSign]} too, so the periods start from the next sign, ${SIGNS[start]}. ` : ''}${c1 ? `Now: <strong>${lab(c1)}</strong> general period until ${fdate(c1.end)}${c2 ? `, <strong>${lab(c2)}</strong> sub-period until ${fdate(c2.end)}` : ''}${c3 ? `, <strong>${lab(c3)}</strong> third level until ${fdate(c3.end)}` : ''}.` : 'The selected date precedes birth.'}</p>`;
  h += `<h4>Level 1: general periods (years)</h4>` + table(['Sign', 'From', 'To', 'Angular to Fortune'], L1.filter(p => p.start.getTime() < BIRTH.date.getTime() + 100 * 365.2425 * 864e5).map(p => row(p, c1, 'zr1')));
  if (c1) h += `<h4>Level 2 inside ${SIGNS[c1.sign]} (months)</h4>` + table(['Sign', 'From', 'To', 'Angular to Fortune'], L2.map(p => row(p, c2, 'zr2')));
  if (c2) h += `<h4>Level 3 inside ${SIGNS[c2.sign]} (days)</h4>` + table(['Sign', 'From', 'To', 'Angular to Fortune'], L3.map(p => row(p, c3, 'zr3')));
  h += GUESS_S('zr', `Vettius Valens' method. Period lengths are the signs' minor years (Aries 15, Taurus 8, Gemini 20, Cancer 25, Leo 19, Virgo 20, Libra 8, Scorpio 15, Sagittarius 12, Capricorn 27, Aquarius 30, Pisces 12). Each lower level is a twelfth of the one above: years, then months, then periods of a few days. ¶Year length and order¶${Y === 360 ? 'Years are 360 days, as in Valens; the 365¼-day year is the other common choice.' : 'Years are 365¼ days; Valens used 360-day years.'} When a level runs through all twelve signs inside one period above it, the next sub-period jumps to the sign opposite the first one (the loosing of the bond), then continues in order. ¶Peaks and lots¶Peaks are signs angular to the Lot of Fortune, the 10th from Fortune the strongest. Tropical signs, from the lot by whole sign. When both lots fall in one sign, the periods from Spirit start from the next sign, as in Valens; the peaks still count from Fortune's own sign.`);
  return box('3 · Zodiacal Releasing', h);
}
// Jaimini Chara dasha, the form Jagannatha Hora gives as Parashara's (checked against PyJHora's reconstruction)
const CHARA_EVEN_FOOTED = [3, 4, 5, 9, 10, 11]; // Cancer, Leo, Virgo, Capricorn, Aquarius, Pisces
const CHARA_AD_FWD = [0, 4, 5, 6, 10, 11];
// 4 = exalted, 0 = debilitated (Rahu exalted in Taurus and Gemini, Ketu in Scorpio and Sagittarius)
const CHARA_DIG = { sun: [4, 1, 2, 2, 5, 2, 0, 3, 3, 1, 1, 3], moon: [2, 4, 3, 5, 3, 3, 2, 0, 2, 2, 2, 2], mars: [5, 2, 1, 0, 3, 1, 2, 5, 3, 4, 2, 3], mercury: [2, 3, 5, 1, 3, 5, 3, 2, 2, 2, 2, 0], jupiter: [3, 1, 1, 4, 3, 1, 1, 3, 5, 0, 2, 5], venus: [2, 5, 3, 1, 1, 0, 5, 2, 3, 3, 3, 4], saturn: [0, 3, 3, 1, 1, 3, 4, 1, 2, 5, 5, 2], node_true: [1, 4, 4, 1, 1, 3, 3, 0, 0, 3, 1, 3], snode_true: [1, 0, 0, 1, 1, 3, 3, 4, 4, 3, 1, 3] };
// Scorpio and Aquarius, as Parashara counts them (ch. 46, 158-166 in Santhanam's numbering): with both lords in the sign it has 12 years, and with
// one there the years are counted to the other. Only with both elsewhere does the stronger one decide. Your layer keeps the plain coLordPick.
function charaLord(s) {
  const p = coLordPick(s); if (!p.other) return p;
  const here = id => signOfSid(NAT[id].sid) === s, a = here(p.lord), b = here(p.other);
  return a && b ? { ...p, both: true } : a ? { lord: p.other, other: p.lord, gave: true } : { ...p, gave: b };
}
function charaYears(s) {
  const pick = charaLord(s), lord = pick.lord, ls = signOfSid(NAT[lord].sid), back = CHARA_EVEN_FOOTED.includes(s);
  const n = back ? (s - ls + 12) % 12 : (ls - s + 12) % 12;
  let y = n === 0 ? 12 : n, adj = '';
  const dg = (CHARA_DIG[lord] || [])[ls];
  if (pick.both) adj = 'both lords here'; else if (dg === 4) { y += 1; adj = 'lord exalted, +1'; } else if (dg === 0) { y -= 1; adj = 'lord debilitated, −1'; }
  return { y, lord, ls, adj, other: pick.both ? null : pick.other, gave: pick.gave, back };
}
function charaDasha() {
  const lag = signOfSid(NAT.asc.sid), fwd = !CHARA_EVEN_FOOTED.includes((lag + 8) % 12), Y = 365.256364 * 864e5, out = [];
  let t = BIRTH.date.getTime();
  for (let cyc = 0; cyc < 2; cyc++) for (let i = 0; i < 12; i++) {
    const s = (lag + (fwd ? i : -i) + 24) % 12, c = charaYears(s), y = cyc === 0 ? c.y : 12 - c.y;
    if (y <= 0) continue;
    const md = { sign: s, years: y, cyc, start: new Date(t), end: new Date(t + y * Y), info: c };
    const adFwd = CHARA_AD_FWD.includes(s), step = y * Y / 12;
    md.antar = Array.from({ length: 12 }, (_, j) => ({ sign: (s + (adFwd ? j + 1 : -(j + 1)) + 24) % 12, start: new Date(t + j * step), end: new Date(t + (j + 1) * step) }));
    out.push(md); t += y * Y;
  }
  return { lag, fwd, mds: out };
}
function charaPane() {
  if (tu()) return box('4 · Jaimini Chara dasha', '<p class="muted">Chara dasha starts from the rising sign, which needs the birth time.</p>');
  const { lag, fwd, mds } = charaDasha(), now = S.date, md = mds.find(m => now >= m.start && now < m.end), ad = md && md.antar.find(a => now >= a.start && now < a.end);
  let h = `<p class="lead">Rising sign ${SIGNS[lag]} (sidereal), and the 9th from it is ${SIGNS[(lag + 8) % 12]}, so the dashas run ${fwd ? 'forward through the zodiac' : 'backward through the zodiac'}. ${md ? `Now: <strong>${SIGNS[md.sign]}</strong> dasha (${md.years} years, until ${fdate(md.end)})${ad ? `, <strong>${SIGNS[ad.sign]}</strong> sub-period until ${fdate(ad.end)}` : ''}.` : 'The selected date is outside the two cycles.'}</p>`;
  h += table(['Dasha', 'Years', 'How counted', 'From', 'To'], mds.map(m => tr([SIGNS[m.sign] + (m.cyc ? ' <span class="tiny muted">2nd cycle</span>' : ''), m.years, m.cyc ? `12 − ${m.info.y}` : `lord ${esc(nm(m.info.lord))} in ${SIGNS[m.info.ls]}, counted ${m.info.back ? 'backward' : 'forward'}${m.info.adj ? '; ' + m.info.adj : ''}${m.info.other ? (m.info.gave ? `; the other lord, ${esc(nm(m.info.other))}, is in ${SIGNS[m.sign]} itself` : `; co-lord ${esc(nm(m.info.lord))} chosen over ${esc(nm(m.info.other))}`) : ''}`, fromCell(m.start, 'chm'), fdate(m.end)], m === md ? 'class="cur"' : '')));
  if (md) h += `<h4>Sub-periods of ${SIGNS[md.sign]}</h4>` + table(['Sub-period', 'From', 'To'], md.antar.map(a => tr([SIGNS[a.sign], fromCell(a.start, 'cha'), fdate(a.end)], a === ad ? 'class="cur"' : '')));
  h += GUESS_S('chara', `Chara dasha as Jagannatha Hora computes it. Its author calls the form with the added and removed year Parashara's; K. N. Rao's form leaves that year out. ¶Sequence¶The sequence starts at the sidereal rising sign and runs forward unless the 9th sign from it is even-footed (Cancer, Leo, Virgo, Capricorn, Aquarius, Pisces), then backward. ¶Years per sign¶A sign's years are the count from the sign to its lord, less one: counted backward for those six signs, forward for the rest. A lord in its own sign gives 12 (for the two signs with two lords, see below); an exalted lord adds a year and a debilitated lord takes one away. ¶Two lords¶Scorpio and Aquarius follow the co-lord setting in Your layer (now ${S.coLords === 'classical' ? 'classical lords only' : 'Jaimini, Ketu and Rahu included'}). With two lords, both in the sign give 12 years, and a lord standing in the sign itself gives way to the other one, as in Brihat Parashara Hora Shastra (chapter 46). ¶Stronger lord¶With both elsewhere the stronger one counts, judged by company and then by degree; Parashara goes on by the kind of sign instead, and More dashas weighs them by more steps, so the same sign can have another length there. ¶Second cycle¶The second cycle gives each sign 12 less its first-cycle years. ¶Sub-periods and year¶Sub-periods are twelve equal parts that end with the dasha sign: forward from the next sign for Aries, Leo, Virgo, Libra, Aquarius and Pisces, backward otherwise. Years are sidereal years (365.2564 days).`);
  return box('4 · Jaimini Chara dasha', h);
}

