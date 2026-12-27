// ---------- v5 item 4: Varshaphal (Tajika annual chart) ----------
const TJ_DAY = ['sun', 'venus', 'saturn', 'venus', 'jupiter', 'moon', 'mercury', 'mars', 'saturn', 'mars', 'jupiter', 'moon'];
const TJ_NIGHT = ['jupiter', 'moon', 'mercury', 'mars', 'sun', 'venus', 'saturn', 'venus', 'saturn', 'mars', 'jupiter', 'moon'];
const TJ_DEEPT = { sun: 15, moon: 12, mars: 8, mercury: 7, jupiter: 9, venus: 7, saturn: 9 };
const TJ_SPEED = ['moon', 'mercury', 'venus', 'sun', 'mars', 'jupiter', 'saturn']; // fastest first
const TJ_HADDA = [[['jupiter', 6], ['venus', 12], ['mercury', 20], ['mars', 25], ['saturn', 30]], [['venus', 8], ['mercury', 14], ['jupiter', 22], ['saturn', 27], ['mars', 30]], [['mercury', 6], ['jupiter', 12], ['venus', 17], ['mars', 24], ['saturn', 30]], [['mars', 7], ['venus', 13], ['mercury', 19], ['jupiter', 26], ['saturn', 30]], [['jupiter', 6], ['venus', 11], ['saturn', 18], ['mercury', 24], ['mars', 30]], [['mercury', 7], ['venus', 17], ['jupiter', 21], ['mars', 28], ['saturn', 30]], [['saturn', 6], ['mercury', 14], ['jupiter', 21], ['venus', 28], ['mars', 30]], [['mars', 7], ['venus', 11], ['mercury', 19], ['jupiter', 24], ['saturn', 30]], [['jupiter', 12], ['venus', 17], ['mercury', 21], ['mars', 26], ['saturn', 30]], [['mercury', 7], ['jupiter', 14], ['venus', 22], ['saturn', 26], ['mars', 30]], [['mercury', 7], ['venus', 13], ['jupiter', 20], ['mars', 25], ['saturn', 30]], [['venus', 12], ['jupiter', 16], ['mercury', 19], ['mars', 28], ['saturn', 30]]];
const VIM_ORDER = ['snode_true', 'venus', 'sun', 'moon', 'mars', 'node_true', 'jupiter', 'saturn', 'mercury'], VIM_YRS = { snode_true: 7, venus: 20, sun: 6, moon: 10, mars: 7, node_true: 18, jupiter: 16, saturn: 19, mercury: 17 };
const TJ_ASP = { 1: ['conjunction', 'n'], 3: ['sextile, friendly (hidden)', 'f'], 11: ['sextile, friendly (hidden)', 'f'], 5: ['trine, friendly (open)', 'f'], 9: ['trine, friendly (open)', 'f'], 4: ['square, hostile (hidden)', 'h'], 10: ['square, hostile (hidden)', 'h'], 7: ['opposition, hostile (open)', 'h'] };
const TJ_ANG = { 1: 0, 3: 60, 11: 60, 5: 120, 9: 120, 4: 90, 10: 90, 7: 180 };
function tjRel(a, b) { return a === b ? 1 : (SB_NAT[a] && SB_NAT[a][b]) || 0; }
function pvBala(C) { // Pancha-vargiya bala, the Tajika strength (out of 20)
  // the full part in its own place, three quarters in a friend's, half in a neutral's, a quarter in an enemy's (M. S. Mehta, Annual Horoscope)
  const o = {}, step = (own, r, full) => full * (own ? 1 : r > 0 ? 0.75 : r === 0 ? 0.5 : 0.25);
  SB_G.forEach(g => {
    const sid = C[g].sid, s = signOfSid(sid), deg = sid % 30, rel = x => tjRel(g, RULER[x]);
    const ksh = step(RULER[s] === g || EXALT[g] === s, rel(s), 30);
    const uch = (180 - sbFold(sid - SB_EXDEG[g])) / 9;
    const hl = TJ_HADDA[s].find(x => deg < x[1])[0], had = step(hl === g, tjRel(g, hl), 15);
    const d3 = E.varga(sid, 3).sign, d9 = E.varga(sid, 9).sign;
    const dre = step(RULER[d3] === g, rel(d3), 10), nav = step(RULER[d9] === g, rel(d9), 5);
    o[g] = { ksh, uch, had, dre, nav, total: (ksh + uch + had + dre + nav) / 4, hadda: hl };
  });
  return o;
}
function tjSaham(a, b, c) { let v = a - b + c; if (E.norm(c - b) > E.norm(a - b)) v += 30; return E.norm(v); }
function varshaData() {
  const p = place(), by = BIRTH.date.getUTCFullYear();
  let Y = S.date.getUTCFullYear();
  // Only the return moment is memoised (it depends on the year and place); which year is running depends on S.date, so it is decided outside the memo.
  const retOf = yr => jyMemo('sret', yr + '|' + p.lat + '|' + p.lng, () => siderealReturn(yr, p.lat, p.lng).getTime());
  const base = { y: Y, d: retOf(Y) };
  if (base.d > S.date.getTime()) { base.y = Y - 1; base.d = retOf(Y - 1); }
  Y = base.y + V5.vyOff;
  return jyMemo('varsha', Y + '|' + p.lat + '|' + p.lng, () => {
    const rd = siderealReturn(Y, p.lat, p.lng), C = v5Chart(rd, p.lat, p.lng), sr = v5Sunrises(rd, p.lat, p.lng);
    const day = sunIsUp(sr, rd, p.lat, p.lng), completed = Y - by;
    const vl = signOfSid(C.asc.sid), nl = signOfSid(NAT.asc.sid), mun = (nl + completed) % 12;
    const sg = id => signOfSid(C[id].sid);
    const PV = pvBala(C);
    const offices = [[day ? 'Lord of the Sun\'s sign (day year)' : 'Lord of the Moon\'s sign (night year)', RULER[sg(day ? 'sun' : 'moon')]], ['Lord of the birth lagna', RULER[nl]], ['Lord of the Muntha', RULER[mun]], ['Lord of the year\'s lagna', RULER[vl]], [`Tri-rashi lord (${day ? 'day' : 'night'})`, (day ? TJ_DAY : TJ_NIGHT)[vl]]];
    const aspL = g => { const k = (vl - sg(g) + 12) % 12 + 1; return TJ_ASP[k] ? k : 0; };
    const cand = [...new Set(offices.map(o => o[1]))], asp = cand.filter(g => aspL(g));
    const pool = asp.length ? asp : cand, lord = pool.slice().sort((a, b) => PV[b].total - PV[a].total)[0];
    // Tajika aspects and yogas between the seven
    const pairs = [];
    SB_G.forEach((a, i) => SB_G.slice(i + 1).forEach(b => {
      const k = (sg(b) - sg(a) + 12) % 12 + 1; if (!TJ_ASP[k]) return;
      const fast = TJ_SPEED.indexOf(a) < TJ_SPEED.indexOf(b) ? a : b, slow = fast === a ? b : a;
      const orb = (TJ_DEEPT[a] + TJ_DEEPT[b]) / 2, gap = (C[slow].sid % 30) - (C[fast].sid % 30), off = Math.abs(gap);
      const retro = C[fast].retro || C[slow].retro;
      const yoga = off > orb ? '' : gap > 0 ? 'Ithasala (applying)' : 'Ishrafa (separating)';
      pairs.push({ a, b, k, type: TJ_ASP[k], fast, slow, off, orb, yoga, retro });
    }));
    const ith = pairs.filter(x => x.yoga.startsWith('Ithasala') && x.a !== 'moon' && x.b !== 'moon');
    const kamb = ith.filter(x => pairs.some(y => y.yoga.startsWith('Ithasala') && (y.a === 'moon' || y.b === 'moon') && [x.a, x.b].includes(y.a === 'moon' ? y.b : y.a)));
    // Sahams on the annual chart
    const L = C.asc.sid, Su = C.sun.sid, Mo = C.moon.sid, Ju = C.jupiter.sid, Ve = C.venus.sid, Ma = C.mars.sid, Sa = C.saturn.sid, Me = C.mercury.sid;
    const dn = (a, b, c) => day ? tjSaham(a, b, c) : tjSaham(b, a, c);
    const punya = dn(Mo, Su, L), lagL = RULER[vl] === 'mars' ? 'jupiter' : RULER[vl];
    const SAH = [['Punya (fortune, merit)', punya, 'Moon − Sun + lagna'], ['Vidya (learning)', dn(Su, Mo, L), 'Sun − Moon + lagna'], ['Yasas (fame)', dn(Ju, punya, L), 'Jupiter − Punya + lagna'], ['Mitra (friends)', dn(Ju, punya, Ve), 'Jupiter − Punya + Venus'], ['Mahatmya (greatness)', dn(punya, Ma, L), 'Punya − Mars + lagna'], ['Asha (desires)', dn(Sa, Ma, L), 'Saturn − Mars + lagna'], ['Samartha (ability)', RULER[vl] === 'mars' ? (day ? tjSaham(Ju, Ma, L) : tjSaham(Ma, Ju, L)) : dn(Ma, C[lagL].sid, L), RULER[vl] === 'mars' ? 'Jupiter − Mars + lagna (Mars rules the lagna)' : 'Mars − lagna lord + lagna'], ['Putra (children)', dn(Ju, Mo, L), 'Jupiter − Moon + lagna'], ['Jeeva (life)', dn(Sa, Ju, L), 'Saturn − Jupiter + lagna'], ['Karma (work)', dn(Ma, Me, L), 'Mars − Mercury + lagna'], ['Vivaha (marriage)', dn(Ve, Sa, L), 'Venus − Saturn + lagna'], ['Roga (illness)', E.norm(2 * L - Mo), 'lagna − Moon + lagna, day and night'], ['Mrityu (danger to life)', tjSaham(L + 210, Mo, L), '8th house − Moon + lagna, day and night']];
    // Mudda dasha: Vimshottari in one year
    const yr = 365.25636, nk = E.nak(NAT.moon.sid), frac = (E.norm(NAT.moon.sid) % (40 / 3)) / (40 / 3);
    const seed = (nk.i % 9 + completed) % 9;
    let t0 = rd.getTime() - frac * VIM_YRS[VIM_ORDER[seed]] / 120 * yr * 864e5;
    const y0 = rd.getTime(), y1 = y0 + yr * 864e5;
    const mudda = [...Array(10)].map((_, j) => { const l = VIM_ORDER[(seed + j) % 9], len = VIM_YRS[l] / 120 * yr * 864e5, a = Math.max(t0, y0), b = Math.min(t0 + len, y1), o = { lord: l, start: new Date(a), end: new Date(b), days: (b - a) / 864e5 }; t0 += len; return o; }).filter(m => m.days > 0.01);
    return { Y, rd, C, day, completed, vl, nl, mun, offices, cand, asp, lord, PV, pairs, kamb, SAH, mudda, p };
  });
}
function varshaPane() {
  if (tu()) return jyNeedTime('Varshaphal');
  const V = varshaData(), C = V.C, sg = id => signOfSid(C[id].sid), house = s => (s - V.vl + 12) % 12 + 1, f = x => x.toFixed(1);
  const now = S.date;
  let h = `<p class="lead">The Tajika year chart is cast for the moment the Sun returns to its birth position in the sidereal zodiac. Its lagna, the Muntha (the birth lagna moved one sign a year) and the lord of the year colour the twelve months that follow.</p>`;
  h += v5Chips('vyOff', [[-1, 'Previous year'], [0, 'Year running at the date'], [1, 'Next year']], 'Year');
  h += `<div class="kv"><div><b>Year</b><span>${V.Y} to ${V.Y + 1}: year ${V.completed + 1} of life (age ${V.completed})</span></div><div><b>Varsha pravesha</b><span>${fdt(V.rd)} (${V.day ? 'day' : 'night'})</span></div><div><b>Year lagna</b><span>${sidLabel(C.asc.sid)}</span></div><div><b>Muntha</b><span>${SIGNS[V.mun]}, house ${house(V.mun)}; lord ${esc(nm(RULER[V.mun]))}</span></div><div><b>Lord of the year</b><span><strong>${esc(nm(V.lord))}</strong></span></div></div>`;
  const cells = Array(12).fill(''); JY_PL.forEach(id => { cells[sg(id)] += (cells[sg(id)] ? ' ' : '') + JY_SHORT[id]; });
  h += southGrid(cells, { label: 'Year chart', center: 'Varsha chart ' + V.Y, center2: 'sidereal, whole sign', house: i => 'H' + house(i), cls: (v, i) => i === V.vl ? 'hi' : '', sub: i => i === V.mun ? 'Muntha' : '' }).replace(/class="jybig">/g, 'class="jybig jymid">');
  h += `<h4>The five office-bearers (Pancha-adhikari)</h4>` + table(['Office', 'Graha', 'Aspects the year lagna', 'Pancha-vargiya bala'], V.offices.map(([o, g]) => { const k = (V.vl - sg(g) + 12) % 12 + 1; return tr([o, `<strong>${esc(nm(g))}</strong>${g === V.lord ? ' ' + tag('year lord', 'm') : ''}`, TJ_ASP[k] ? TJ_ASP[k][0] : 'no (2nd, 6th, 8th or 12th)', `${f(V.PV[g].total)} / 20`]); }));
  h += `<p class="tiny">${V.asp.length ? 'Of the office-bearers that aspect the year lagna, the one with the highest Pancha-vargiya bala is lord of the year.' : 'No office-bearer aspects the year lagna, so the strongest of them is taken.'}</p>`;
  h += tajikaStrengthHTML(V);
  h += `<h4>Tajika aspects and yogas</h4>` + table(['Pair', 'Aspect', 'Faster / slower', 'Degrees apart in sign', 'Orb', 'Yoga'], V.pairs.map(x => tr([`${esc(nm(x.a))} – ${esc(nm(x.b))}`, x.type[0], `${esc(nm(x.fast))} / ${esc(nm(x.slow))}`, f(x.off), f(x.orb), x.yoga ? `<strong>${x.yoga}</strong>${x.retro ? ' <span class="tiny">(a retrograde graha: read with care)</span>' : ''}` : '—'])));
  if (V.kamb.length) h += `<p class="tiny"><strong>Kamboola:</strong> the Moon applies to ${andList(V.kamb.map(x => `${nm(x.a)}–${nm(x.b)}`))}, strengthening that Ithasala.</p>`;
  h += `<h4>Sahams</h4>` + table(['Saham', 'Position', 'House', 'Formula'], V.SAH.map(([n, l, fm]) => tr([n, sidLabel(l), house(signOfSid(l)), `<span class="tiny">${fm}${/day and night/.test(fm) ? '' : V.day ? '' : ' (reversed by night)'}</span>`])));
  h += `<h4>Mudda dasha</h4>` + table(['Lord', 'From', 'To', 'Days'], V.mudda.map(m => tr([esc(nm(m.lord)), fdate(m.start), fdate(m.end), m.days.toFixed(1)], now >= m.start && now < m.end ? 'class="cur"' : '')));
  h += GUESS_S('varsha', 'The year starts at the sidereal (Lahiri) solar return, cast at the place in the Timing controls (the birthplace unless changed). Day or night is set by the Sun at that moment. The Muntha moves one sign a year from the birth lagna. Office-bearers: the lord of the Sun\'s sign by day or the Moon\'s by night, the birth-lagna lord, the Muntha lord, the year-lagna lord and the tri-rashi lord (table as in Tajika Neelakanthi, via Jagannatha Hora). The lord of the year is the strongest by Pancha-vargiya bala (kshetra, uchcha, hadda, drekkana and navamsha, ÷ 4) among those that aspect the year lagna; friendships are the natural ones, and in every part but uchcha a friend\'s place counts three quarters of one\'s own, a neutral\'s half and an enemy\'s a quarter (M. S. Mehta). The drekkana is the Parashari one, where Mehta gives a Tajika table. Tajika aspects count signs; deeptamsha orbs Sun 15, Moon 12, Mars 8, Mercury 7, Jupiter 9, Venus 7, Saturn 9, averaged per pair. Ithasala when the faster graha is behind the slower in degrees within orb; Ishrafa when past it. Nakta, Yamaya and the other Tajika yogas are not shown. Sahams use A − B + C with 30° added when C is not between B and A, and swap A and B by night where the texts say so. Mudda dasha: the Vimshottari order in one sidereal year, starting from the birth-star lord moved on one lord per completed year.');
  return box('Varshaphal: the year chart', h);
}
JY_SUBS.push(['varsha', 'Varshaphal']); JY_EXTRA.varsha = varshaPane;
