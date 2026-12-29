// ---------- v5 item 6: Kalachakra chart and (optional) Kalachakra dasha, Parashara method ----------
const KC_GROUPS = [[0, 2, 6, 8, 12, 14, 18, 20, 24, 26], [1, 7, 13, 19, 25], [3, 9, 15, 21], [4, 5, 10, 11, 16, 17, 22, 23]];
const KC_ROWS = [
  [[0, 1, 2, 3, 4, 5, 6, 7, 8], [9, 10, 11, 7, 6, 5, 3, 4, 2], [1, 0, 11, 10, 9, 8, 0, 1, 2], [3, 4, 5, 6, 7, 8, 9, 10, 11]],
  [[7, 6, 5, 3, 4, 2, 1, 0, 11], [10, 9, 8, 0, 1, 2, 3, 4, 5], [6, 7, 8, 9, 10, 11, 7, 6, 5], [3, 4, 2, 1, 0, 11, 10, 9, 8]],
  [[8, 9, 10, 11, 0, 1, 2, 4, 3], [5, 6, 7, 11, 10, 9, 8, 7, 6], [5, 4, 3, 2, 1, 0, 8, 9, 10], [11, 0, 1, 2, 4, 3, 5, 6, 7]],
  [[11, 10, 9, 8, 7, 6, 5, 4, 3], [2, 1, 0, 8, 9, 10, 11, 0, 1], [2, 4, 3, 5, 6, 7, 11, 10, 9], [8, 7, 6, 5, 4, 3, 2, 1, 0]]];
const KC_YRS = [7, 16, 9, 21, 5, 9, 16, 7, 10, 4, 4, 10];
const KC_NAV = [[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11], [7, 6, 5, 3], [4, 2, 1, 0], [11, 10, 9, 8]]; // by nakshatra index mod 6
const kcGroup = n => KC_GROUPS.findIndex(g => g.includes(n));
const kcNext = (g, p) => p < 3 ? [g, p + 1] : [g === 0 ? 1 : g === 1 ? 0 : g === 2 ? 3 : 2, 0];
function kalachakraData() {
  return jyMemo('kc', '', () => {
    const sid = E.norm(NAT.moon.sid), n = Math.floor(sid / (40 / 3)), pada = Math.floor((sid % (40 / 3)) / (10 / 3)), frac = ((sid % (10 / 3)) / (10 / 3));
    const g = kcGroup(n), row = KC_ROWS[g][pada], yrs = row.map(s => KC_YRS[s]), param = yrs.reduce((a, b) => a + b, 0), savya = g < 2;
    let el = frac * param, run = 0; while (run < 8 && el >= yrs[run]) { el -= yrs[run]; run++; }
    const Y = E.YEAR * 864e5, md = []; let gg = g, pp = pada, rr = row, i = run, t = BIRTH.date.getTime() - el * Y;
    while (md.length < 18) { if (i >= 9) { [gg, pp] = kcNext(gg, pp); rr = KC_ROWS[gg][pp]; i = 0; } const s = rr[i], len = KC_YRS[s] * Y; md.push({ s, start: new Date(t), end: new Date(t + len), row: rr, years: KC_YRS[s] }); t += len; i++; }
    md.forEach(m => { const k = m.row.indexOf(m.s), seq = m.row.slice(k).concat(m.row.slice(0, k)), tot = seq.reduce((a, s) => a + KC_YRS[s], 0); let c = m.start.getTime(); m.ad = seq.map(s => { const len = (m.end - m.start) * KC_YRS[s] / tot, o = { s, start: new Date(c), end: new Date(c + len) }; c += len; return o; }); });
    const chart = {}; JY_PL.concat(tu() ? [] : ['asc']).forEach(id => { const x = E.norm(NAT[id].sid), ni = Math.floor(x / (40 / 3)), pi = Math.floor((x % (40 / 3)) / (10 / 3)); chart[id] = KC_NAV[ni % 6][pi]; });
    return { n, pada, frac, g, row, yrs, param, savya, run, el, md, chart };
  });
}
function kalachakraPane() {
  if (tu()) return dashaNeedTime('Kalachakra');
  const K = kalachakraData(), now = S.date, ymd = d => fdate(d);
  const deha = K.savya ? K.row[0] : K.row[8], jeeva = K.savya ? K.row[8] : K.row[0];
  let h = `<p class="lead">The Kalachakra (wheel of time) maps every nakshatra pada onto a row of nine signs. Savya (clockwise) and apasavya (counter-clockwise) stars run the wheel in opposite directions; the Moon's pada at birth sets the row that life begins in, with a body sign (deha) and a life sign (jeeva) at its ends.</p>`;
  h += `<div class="kv"><div><b>Moon's star and pada</b><span>${esc(E.NAK[K.n])} pada ${K.pada + 1} (${(K.frac * 100).toFixed(1)}% through)</span></div><div><b>Direction</b><span>${K.savya ? 'Savya (clockwise)' : 'Apasavya (counter-clockwise)'}</span></div><div><b>Deha (body)</b><span>${SIGNS[deha]}</span></div><div><b>Jeeva (life)</b><span>${SIGNS[jeeva]}</span></div><div><b>Paramayus of the pada</b><span>${K.param} years</span></div></div>`;
  h += `<h4>The Moon's row</h4><p class="small">${K.row.map((s, i) => `<span class="${i === K.run ? 'gold' : ''}">${i === K.run ? '<strong>' : ''}${SIGNS[s]} ${K.yrs[i]}${i === K.run ? '</strong>' : ''}</span>`).join(' → ')}</p>`;
  const cells = Array(12).fill(''); Object.entries(K.chart).forEach(([id, s]) => { cells[s] += (cells[s] ? ' ' : '') + JY_SHORT[id]; });
  h += `<h4>Kalachakra chart</h4><p class="tiny">Each graha is placed in the sign its nakshatra pada takes on the wheel (the Kalachakra navamsha).</p>`;
  h += southGrid(cells, { label: 'Kalachakra chart', center: 'Kalachakra chart', center2: K.savya ? 'Moon in a savya star' : 'Moon in an apasavya star', cls: (v, i) => i === deha ? 'hi' : '', sub: i => i === deha ? 'deha' : i === jeeva ? 'jeeva' : '' }).replace(/class="jybig">/g, 'class="jybig jymid">');
  h += v5Chips('kcDasha', [[false, 'Chart only'], [true, 'With Kalachakra dasha']], 'Dasha');
  if (V5.kcDasha) {
    const cur = K.md.find(m => now >= m.start && now < m.end);
    h += `<h4>Kalachakra dasha (Parashara)</h4>` + table(['Sign', 'Years', 'From', 'To'], K.md.filter(m => m.start - BIRTH.date < 120 * E.YEAR * 864e5).map(m => tr([SIGNS[m.s], m.years, fromCell(m.start, 'kcm'), ymd(m.end)], m === cur ? NOW_ROW : '')));
    if (cur) h += `<h4>Sub-periods of ${SIGNS[cur.s]}</h4>` + table(['Sign', 'From', 'To'], cur.ad.map(a => tr([SIGNS[a.s], fromCell(a.start, 'kca'), ymd(a.end)], now >= a.start && now < a.end ? NOW_ROW : '')));
  }
  h += GUESS_S('kalachakra', 'Sidereal Moon (Lahiri). ¶Sign and star rows¶Sign rows as in Jagannatha Hora, star groups as in Parashara, who puts Revati with Ashwini where that program puts it with Bharani: savya Ashwini-type stars (Ashwini, Krittika, Punarvasu, Ashlesha, Hasta, Swati, Mula, Uttara Ashadha, Purva Bhadrapada, Revati), savya Bharani-type (Bharani, Pushya, Chitra, Purva Ashadha, Uttara Bhadrapada), and two apasavya groups; ¶Sign years¶sign years Aries 7, Taurus 16, Gemini 9, Cancer 21, Leo 5, Virgo 9, Libra 16, Scorpio 7, Sagittarius 10, Capricorn 4, Aquarius 4, Pisces 10. ¶Deha and jeeva¶Deha is the first sign of the row and jeeva the last for savya stars, the other way round for apasavya. ¶Running the dasha¶The dasha follows Parashara: the part of the pada already passed, times its paramayus, is the time already elapsed in the row; later periods continue into the next pada\'s row. ¶Sub-periods¶Sub-periods run through the same row from the period\'s own sign, in proportion to the sign years. ¶Year and other schools¶Years of 365.2422 days, as elsewhere in this page. Other schools (Raman, Rath, Raghavacharya) seed the dasha differently.');
  return box('Kalachakra', h);
}
JY_SUBS.push(['kalachakra', 'Kalachakra']); JY_EXTRA.kalachakra = kalachakraPane;
