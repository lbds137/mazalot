// ---------- muhurta: Tara bala, Chandrabala and the hours of the night ----------
const TARA = [['Janma', 'birth star', 'mixed'], ['Sampat', 'wealth', 'good'], ['Vipat', 'danger', 'bad'], ['Kshema', 'well-being', 'good'], ['Pratyak', 'obstacle', 'bad'], ['Sadhana', 'achievement', 'good'], ['Naidhana', 'death', 'bad'], ['Mitra', 'friend', 'good'], ['Parama Mitra', 'great friend', 'good']];
const CHANDRA_GOOD = [1, 3, 6, 7, 10, 11], CHANDRA_SHUKLA = [2, 5, 9];
function muMoon(d) { const lon = E.bodyEcl('Moon', d).lon, sid = E.norm(lon - E.lahiri(E.time(d))); return { sid, nak: E.nak(sid), sign: Math.floor(sid / 30) }; }
function muAt(d) {
  const m = muMoon(d), ph = E.moonPhase(d), cnt = ((m.nak.i - E.nak(NAT.moon.sid).i + 27) % 27) + 1, t = TARA[(cnt - 1) % 9];
  const ch = ((m.sign - Math.floor(NAT.moon.sid / 30) + 12) % 12) + 1, shukla = ph.tithi <= 15;
  const chQ = CHANDRA_GOOD.includes(ch) ? 'good' : CHANDRA_SHUKLA.includes(ch) && shukla ? 'good (bright half)' : 'weak';
  return { m, ph, cnt, tara: t, ch, chQ, shukla };
}
const muTithi = ph => `${ph.tithi <= 15 ? 'Shukla' : 'Krishna'} ${((ph.tithi - 1) % 15) + 1}${ph.tithi === 15 ? ' (Purnima)' : ph.tithi === 30 ? ' (Amavasya)' : ''}`;
const muTag = q => `<span class="${q === 'good' || q.startsWith('good') ? 'teal' : q === 'bad' || q === 'weak' ? 'rose' : 'gold'}">${q}</span>`;
function muhurtaPane() {
  const p = place(), tz = tzOf(), base = E.planetaryHours(listDate(), p.lat, p.lng, tz);
  if (!base) return box('7 · Muhurta: choosing a night', '<p class="muted">The Sun does not rise or set at this place on this date, so the night cannot be divided into hours.</p>');
  const n = TM.muNights === 30 ? 30 : 14, nights = [];
  for (let k = 0; k < n; k++) { const ph = k === 0 ? base : E.planetaryHours(new Date(base.sunrise.getTime() + k * 864e5 + 3600e3), p.lat, p.lng, tz); if (ph) nights.push(ph); }
  const sel = nights[Math.min(TM.muSel || 0, nights.length - 1)];
  let h = `<p class="lead">For rites after dark at ${esc(p.name)}: each night runs from sunset to the next sunrise. Tara bala counts the Moon's star from the birth star (${E.nak(NAT.moon.sid).name}); Chandrabala counts the Moon's sign from the birth Moon's sign (${SIGNS[Math.floor(NAT.moon.sid / 30)]}), both sidereal.${tu() ? ' The birth time is unknown, so the birth Moon is taken at noon and may be off by a star.' : ''}</p>`;
  h += `<div class="subnav" role="group" aria-label="Nights shown">${tmChips('muNights', [[14, 'Next 14 nights'], [30, 'Next 30 nights']])}</div>`;
  const rows = nights.map((ph, i) => {
    const mid = new Date((ph.sunset.getTime() + ph.nextSunrise.getTime()) / 2), a = muAt(mid), s0 = muMoon(ph.sunset), s1 = muMoon(ph.nextSunrise);
    const star = s0.nak.i === s1.nak.i ? a.m.nak.name : `${s0.nak.name} → ${s1.nak.name}`;
    const both = a.tara[2] === 'good' && a.chQ.startsWith('good');
    return tr([`<button type="button" class="chip ${sel === ph ? 'on' : ''}" data-tmset="muSel:${i}">${fdate(ph.sunset, tz)}</button>${S.redact ? "" : `<br>${dayBtn(ph.sunset, tz)}`}`, `${ph.ruler}'s day; first night hour ${ph.hours[12].ruler}`, `${star}`, `${a.cnt} · ${a.tara[0]} (${a.tara[1]}) ${muTag(a.tara[2])}`, `${ORD(a.ch)} from the birth Moon ${muTag(a.chQ)}`, muTithi(a.ph), both ? '<span class="teal">both strengths good</span>' : ''], sel === ph ? 'class="cur"' : '');
  });
  h += table(['Night of', 'Weekday', 'Moon\'s star (sunset → sunrise)', 'Tara bala (midnight)', 'Chandrabala (midnight)', 'Tithi (midnight)', ''], rows);
  if (sel) {
    h += `<h4>Hours of the night of ${fdate(sel.sunset, tz)}${S.redact ? '' : ` (sunset ${ftime(sel.sunset, tz)}, sunrise ${ftime(sel.nextSunrise, tz)})`}</h4>${S.redact ? `<p class="tiny">${SUN_HIDDEN}</p>` : ''}`;
    h += table(['Hour', 'Ruler', ...(S.redact ? [] : ['From', 'To']), 'Moon\'s star at the start', 'Tara bala', 'Chandrabala'], sel.hours.slice(12).map(x => { const a = muAt(x.start); return tr([x.n, x.ruler, ...(S.redact ? [] : [ftime(x.start, tz), ftime(x.end, tz)]), `${a.m.nak.name} ${a.m.nak.pada}`, `${a.tara[0]} ${muTag(a.tara[2])}`, `${ORD(a.ch)} ${muTag(a.chQ)}`]); }));
  }
  h += GUESS_S('muhurta', `Tara bala: the count from the birth star to the Moon's star, in cycles of nine: Janma (1st, mixed), Sampat, Kshema, Sadhana, Mitra and Parama Mitra (2nd, 4th, 6th, 8th, 9th, good), Vipat, Pratyak and Naidhana (3rd, 5th, 7th, avoided). ¶Chandrabala¶Chandrabala: the Moon in the 1st, 3rd, 6th, 7th, 10th or 11th sign from the birth Moon is good; the 2nd, 5th and 9th count as good in the bright half only. ¶Tables and hours¶The table judges each night at its midpoint; the hour table judges each hour at its start, since the Moon can change star during the night. Night hours are twelfths of sunset to sunrise in Chaldean order, continuing from the day's hours; the night belongs to the weekday of the sunrise before it. Lahiri ayanamsa.`);
  return box('7 · Muhurta: choosing a night', h);
}

