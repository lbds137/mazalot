// ---------- a month of the Moon: phase, tithi, nakshatra, void of course and the ruler of each day ----------
const MC_ASP = [0, 60, 90, 120, 180, 240, 270, 300], MC_BODY = ['Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];
// void of course: from the Moon's last exact major aspect to the Sun and the five planets until she leaves the sign
function moonVoids(a, b) {
  return jyMemo('mvoid', a + '|' + b, () => {
    const st = 3 * 3600e3, W = [], n = Math.ceil((b - a + 8 * 864e5) / st), t0 = a - 4 * 864e5; let last = null; const out = [];
    for (let i = 0; i <= n; i++) { const t = t0 + i * st, d = new Date(t), m = E.bodyEcl('Moon', d).lon; W.push({ t, m, b: MC_BODY.map(x => E.norm(m - E.bodyEcl(x, d).lon)) }); }
    const hits = [];
    for (let i = 1; i < W.length; i++) { const p = W[i - 1], q = W[i];
      if (Math.floor(p.m / 30) !== Math.floor(q.m / 30)) { const k = Math.floor(q.m / 30) * 30, f = E.norm(k - p.m) / E.norm(q.m - p.m); hits.push({ t: p.t + f * st, sign: Math.floor(q.m / 30) }); }
      p.b.forEach((v, j) => { const w = q.b[j], dv = E.norm(w - v); MC_ASP.forEach(g => { const f = E.norm(g - v); if (f > 0 && f <= dv) hits.push({ t: p.t + f / dv * st }); }); }); }
    hits.sort((x, y) => x.t - y.t).forEach(x => { if (x.sign == null) last = x.t; else { if (last != null && out.length + 1) out.push({ a: out.lastIn && out.lastIn > last ? out.lastIn : last, b: x.t, sign: x.sign }); out.lastIn = x.t; } });
    return out.map(x => ({ ...x }));
  });
}
// how much of the Moon is lit, and which way she is going; the day's ruler by name
const phaseTxt = ph => `${ph.waxing ? 'waxing' : 'waning'}, ${Math.round((1 - Math.cos(ph.elong * Math.PI / 180)) * 50)}%`, dayLord = wd => esc(`${nm(lordId(SB_DAYN[wd]))} rules this day`);
function moonCalendarBox() {
  const tz = tzOf(), loc = localInput(S.date, tz).slice(0, 10).split('-').map(Number), base = new Date(Date.UTC(loc[0], loc[1] - 1 + V5.mcOff, 1)), Y = base.getUTCFullYear(), M = base.getUTCMonth(), nd = new Date(Date.UTC(Y, M + 1, 0)).getUTCDate(), at = (d, h) => zonedToUtc(Y, M + 1, d, h, 0, tz), now = `${loc[0]}-${loc[1]}-${loc[2]}`;
  const grid = jyMemo('mgrid', [Y, M, now, tz, MOB(), S.ay, S.shakta].join('|'), () => {
  const V = moonVoids(+at(1, 0), +at(nd, 23) + 3600e3), ev = []; for (let d = 1; d <= nd; d++) { const a = +at(d, 0), b = d < nd ? +at(d + 1, 0) : +at(nd, 23) + 3600e3, e0 = E.moonPhase(new Date(a)).elong, e1 = E.moonPhase(new Date(b)).elong; [[0, 'New Moon'], [90, 'First quarter'], [180, 'Full Moon'], [270, 'Last quarter']].forEach(([g, n]) => { if (E.norm(g - e0) < E.norm(e1 - e0)) ev[d] = n; }); }
  const phone = MOB(), lead = (base.getUTCDay() + 7) % 7, cells = phone ? [] : Array(lead).fill('<td></td>');
  for (let d = 1; d <= nd; d++) { const noon = at(d, 12), ph = E.moonPhase(noon), sid = muMoon(noon), lon = E.bodyEcl('Moon', noon).lon, a = +at(d, 0), b = a + 864e5, vo = V.filter(v => v.b > a && v.a < b && v.b - v.a > 60e3), wd = (base.getUTCDay() + d - 1) % 7, on = `${Y}-${M + 1}-${d}` === now;
    if (phone) { cells.push(`<div class="mcday${on ? ' cur' : ''}"><div><button type="button" class="linkbtn" data-mcday="${Y}-${M + 1}-${d}" aria-label="${esc(`${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][wd]} ${d}, ${nm(lordId(SB_DAYN[wd]))} rules: go to this day`)}"><strong>${d}</strong></button> <span class="g" title="${dayLord(wd)}">${GLYPH[lordId(SB_DAYN[wd])]}&#xFE0E;</span><span class="tiny">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][wd]}</span></div><div class="small">${ev[d] ? `<strong class="gold">${ev[d]}</strong> · ` : ''}Moon in ${SIGNS[Math.floor(lon / 30)]}, ${esc(sid.nak.name)}${nakTag(sid.nak.name)}<br><span class="tiny">${phaseTxt(ph)} · tithi ${ph.tithi}${vo.length ? ` · <span class="rose">${vo.some(v => v.a <= a && v.b >= b) ? 'void all day' : 'void ' + vo.map(v => `${v.a <= a ? '' : ftime(new Date(v.a))}–${v.b >= b ? '' : ftime(new Date(v.b))}`).join(', ')}</span>` : ''}</span></div></div>`); continue; }
    cells.push(`<td style="vertical-align:top;padding:4px;${on ? 'outline:2px solid var(--gold);outline-offset:-2px;' : ''}"><button type="button" class="linkbtn" data-mcday="${Y}-${M + 1}-${d}" aria-label="${esc(`${d} ${iso(noon).slice(0, 7)}, ${nm(lordId(SB_DAYN[wd]))} rules: go to this day`)}"><strong>${d}</strong></button> <span class="g" title="${dayLord(wd)}">${GLYPH[lordId(SB_DAYN[wd])]}&#xFE0E;</span><div class="tiny">${ev[d] ? `<strong class="gold">${ev[d]}</strong><br>` : ''}${SIGNS[Math.floor(lon / 30)].slice(0, 3)} · ${esc(sid.nak.name)}${nakTag(sid.nak.name)}<br>${phaseTxt(ph)}<br>tithi ${ph.tithi}${vo.length ? `<br><span class="rose">${vo.some(v => v.a <= a && v.b >= b) ? 'void all day' : 'void ' + vo.map(v => `${v.a <= a ? '' : ftime(new Date(v.a))}–${v.b >= b ? '' : ftime(new Date(v.b))}`).join(', ')}</span>` : ''}</div></td>`); }
  if (phone) return cells.join('');
  while (cells.length % 7) cells.push('<td></td>');
  const rows = []; for (let i = 0; i < cells.length; i += 7) rows.push(`<tr>${cells.slice(i, i + 7).join('')}</tr>`);
    return `<div class="tw"><table style="table-layout:fixed;min-width:540px;overflow-wrap:anywhere"><thead><tr>${SB_DAYN.map((g, i) => `<th>${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][i]}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
  });
  const mon = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][M];
  let h = `<div class="subnav" role="group" aria-label="Month"><button type="button" class="chip" id="mcprev" data-v5="mcOff:${V5.mcOff - 1}">Earlier month</button><button type="button" class="chip" id="mcnow" data-v5="mcOff:0">This month</button><button type="button" class="chip" id="mcnext" data-v5="mcOff:${V5.mcOff + 1}">Later month</button></div><h4>${mon} ${Y}</h4>`;
  h += grid;
  h += '<p class="tiny">Press a day to move the date there; the planetary hours, the muhurta table and everything else that follows the date go with it. The glyph beside each number is the day\'s ruler. The percentage is how much of the Moon is lit at noon.</p>';
  h += GUESS_S('mooncal', 'Sign (tropical), nakshatra (sidereal) and tithi are those of local noon. Void of course runs from the Moon\'s last exact conjunction, sextile, square, trine or opposition to the Sun, Mercury, Venus, Mars, Jupiter or Saturn until she enters the next sign; modern lists that add Uranus, Neptune and Pluto give shorter times. Times are found to about a minute or two.');
  return box('A month of the Moon', h);
}
const SB_DAYN = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
document.addEventListener('click', ev => { const t = ev.target.closest && ev.target.closest('[data-mcday]'); if (!t) return; const [y, m, d] = t.dataset.mcday.split('-').map(Number); S.date = zonedToUtc(y, m, d, 12, 0, tzOf()); V5.mcOff = 0; v5Save(); CACHE = {}; REFOCUS = KEEP = `[data-mcday="${t.dataset.mcday}"]`; render(); });
