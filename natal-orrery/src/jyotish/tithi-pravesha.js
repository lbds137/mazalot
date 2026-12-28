// ---------- v5 item 5: Tithi Pravesha, the year chart at the return of the birth tithi ----------
function tithiPravesha(Y, lat, lng) {
  const el0 = natElong(), sun0 = v5Sgn('sun'), sr = siderealReturn(Y, lat, lng), hits = [];
  let d = new Date(sr.getTime() - 35 * 864e5);
  for (let i = 0; i < 3; i++) {
    const x = v5Cross(v5Elong, d, el0, 1, 32); if (!x) break;
    const ss = signOfSid(E.bodyEcl('Sun', x).lon - jyAy(x));
    if (ss === sun0) hits.push(x);
    d = new Date(x.getTime() + 864e5);
  }
  return hits[0] || null;
}
function tpPane() {
  if (tu()) return jyNeedTime('Tithi Pravesha');
  const p = place(), by = BIRTH.date.getUTCFullYear();
  const base = jyMemo('tpbase', S.date.getTime() + '|' + p.lat + '|' + p.lng, () => { let y = S.date.getUTCFullYear(); let t = tithiPravesha(y, p.lat, p.lng); if (!t || t > S.date) { y--; t = tithiPravesha(y, p.lat, p.lng); } return y; });
  const Y = base + V5.tpOff;
  const T = jyMemo('tp', Y + '|' + p.lat + '|' + p.lng, () => {
    const t = tithiPravesha(Y, p.lat, p.lng); if (!t) return null;
    const C = v5Chart(t, p.lat, p.lng), P = panchangaAt(t, p.lat, p.lng), sr = v5Sunrises(t, p.lat, p.lng);
    const vara = VARA[P.vara][1], hrs = sr.rise ? Math.floor((t - sr.rise) / 3600e3) : 0, hora = SB_HORA[(SB_HORA.indexOf(vara) + hrs) % 7];
    return { t: t.getTime(), C, P, vara, hora };
  });
  let h = `<p class="lead">The Tithi Pravesha chart is cast each year for the moment the Moon stands at the same distance from the Sun as at birth (the birth tithi, to the degree), in the solar month of birth. It reads the year through the lunar calendar, beside the solar Varshaphal.</p>`;
  h += v5Chips('tpOff', [[-1, 'Previous year'], [0, 'Year running at the date'], [1, 'Next year']], 'Year');
  if (!T) return box('Tithi Pravesha', h + v5Need('No return of the birth tithi was found with the Sun in its birth sign in this year.'));
  const C = T.C, t = new Date(T.t), lag = signOfSid(C.asc.sid), house = s => (s - lag + 12) % 12 + 1, bt = E.moonPhase(BIRTH.date).tithi;
  h += `<div class="kv"><div><b>Year</b><span>${Y} to ${Y + 1} (age ${Y - by})</span></div><div><b>Tithi Pravesha</b><span>${fdt(t)}</span></div><div><b>Birth tithi</b><span>${tithiName(bt)} (${bt <= 15 ? 'Shukla' : 'Krishna'})${S.shakta ? `, Nitya ${esc(lensDeity('tithi', bt))}` : ''}</span></div><div><b>Chart lagna</b><span>${sidLabel(C.asc.sid)}</span></div><div><b>Year lord (weekday)</b><span><strong>${esc(nm(T.vara))}</strong> (${VARA[T.P.vara][0]})</span></div><div><b>Hora lord</b><span>${esc(nm(T.hora))}</span></div></div>`;
  const cells = Array(12).fill(''); JY_PL.forEach(id => { const s = signOfSid(C[id].sid); cells[s] += (cells[s] ? ' ' : '') + JY_SHORT[id]; });
  h += southGrid(cells, { label: 'Tithi Pravesha chart', center: 'Tithi Pravesha ' + Y, center2: 'sidereal, whole sign', house: i => 'H' + house(i), cls: (v, i) => i === lag ? 'hi' : '' }).replace(/class="jybig">/g, 'class="jybig jymid">');
  h += table(['Graha', 'Position', 'House', 'Birth house'], JY_PL.map(id => tr([esc(nm(id)) + (C[id].retro && !id.includes('node') ? ' ℞' : ''), sidLabel(C[id].sid), house(signOfSid(C[id].sid)), NAT[id].vedicH])));
  h += `<p class="tiny">Panchanga at that moment: ${tithiName(T.P.t)}, ${VARA[T.P.vara][0]}, ${E.NAK[T.P.n]}, ${NITYA_YOGAS[T.P.y]} yoga, ${karanaName(T.P.k)} karana. Cast at ${p.name === 'Birthplace' || !p.name ? 'the birthplace' : esc(p.name)} (change it in the Timing controls).</p>`;
  h += GUESS_S('tithipravesha', 'The moment is when the Moon\'s elongation from the Sun equals its value at birth, searched in the weeks around the sidereal solar return and kept only when the Sun is in its birth sign (sidereal, Lahiri). If the birth tithi falls twice in that sign, the first is used. ¶Lords and chart¶The lord of the year is the lord of the weekday, counted from sunrise; the hora lord uses equal hours from sunrise. The chart is cast at the place in the Timing controls.');
  return box('Tithi Pravesha', h);
}
JY_SUBS.push(['tithipravesha', 'Tithi Pravesha']); JY_EXTRA.tithipravesha = tpPane;
