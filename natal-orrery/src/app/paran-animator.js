// ---------- v5 item 13: diurnal paran animator for the Zenith dome ----------
// Over the 24 hours around birth, every planet and bright star crossing the horizon or the meridian is found;
// as the dome is scrubbed or played, bodies at a crossing flash and the event log follows along.
const PA_KIND = { rise: 'rises', cul: 'culminates', set: 'sets', anti: 'anti-culminates' };
function paranEvents() {
  return jyMemo('paranEv', CUR.lat + '|' + CUR.lng, () => {
    const lat = CUR.lat, lng = CUR.lng, t0 = BIRTH.date.getTime(), out = [], STEP = 4;
    const bodies = [['Sun', 'sun'], ['Moon', 'moon'], ['Mercury', 'mercury'], ['Venus', 'venus'], ['Mars', 'mars'], ['Jupiter', 'jupiter'], ['Saturn', 'saturn'], ['Uranus', 'uranus'], ['Neptune', 'neptune'], ['Pluto', 'pluto']].map(([e, id]) => ({ name: nm(id), id, star: false, pos: d => { const ec = E.bodyEcl(e, d); return [ec.lon, ec.lat]; } }));
    ALF_NOW.filter(st => st.bh || st.m <= 1.5).forEach(st => bodies.push({ name: st.n, id: 'alf' + st.idx, star: true, pos: () => [st.lon, st.b] }));
    bodies.forEach(b => {
      let prev = null;
      for (let m = -720; m <= 720; m += STEP) {
        const d = new Date(t0 + m * 60000), [lo, la] = b.pos(d), h = E.eclToHor(lo, la, d, lat, lng), ha = ((h.haDeg + 540) % 360) - 180, cur = { m, alt: h.alt, ha };
        if (prev) {
          const f = (a, b2) => prev.m + STEP * a / (a - b2);
          if (prev.alt < 0 && cur.alt >= 0) out.push({ m: f(prev.alt, cur.alt), kind: 'rise', b });
          if (prev.alt >= 0 && cur.alt < 0) out.push({ m: f(prev.alt, cur.alt), kind: 'set', b });
          if (prev.ha < 0 && cur.ha >= 0 && cur.ha - prev.ha < 90) out.push({ m: f(prev.ha, cur.ha), kind: 'cul', b });
          if (prev.ha > 90 && cur.ha < -90) out.push({ m: f(prev.ha - 180, cur.ha + 180), kind: 'anti', b });
        }
        prev = cur;
      }
    });
    out.sort((a, b) => a.m - b.m);
    // parans: a planet event and a star event within 4 minutes of each other
    out.forEach(e => { if (e.b.star) return; e.parans = out.filter(o => o.b.star && Math.abs(o.m - e.m) <= 4).map(o => `${o.b.name} ${PA_KIND[o.kind]}`); });
    return out;
  });
}
const paFmt = m => { const s = m < 0 ? '−' : '+', a = Math.round(Math.abs(m)); return `${s}${Math.floor(a / 60)}h ${String(a % 60).padStart(2, '0')}m`; };
let PA_TOP = null; // the log's scroll position to keep over the render a jump causes
let PA_ROWS = { log: null, rows: [] }; // the log's rows and their minutes, read once per render instead of on every frame
function paranLogHTML() {
  if (!CUR || tu()) return '';
  if (S.redact) return '<p class="tiny muted">The crossings on the birth day are hidden in public mode, because their times tell the birthplace.</p>';
  const ev = paranEvents().filter(e => !e.b.star || S.paStars);
  const next = ev.findIndex(e => e.m >= (S.paranMin || 0) - 6), at = next < 0 ? ev.length - 1 : next; // the row Tab lands on: the crossing at, or next after, the time shown, or else the last one
  return `<div class="c3dlog"><div class="subnav" role="group" aria-label="Paran animator"><span class="mono tiny gold">CROSSINGS ON THE BIRTH DAY</span><button type="button" class="chip ${S.paStars ? 'on' : ''}" data-act="pa-stars" aria-pressed="${!!S.paStars}">Stars too</button><span class="tiny muted">Play with "Rotate sky", or pick a row (click, or Enter) to jump to it.</span></div><div class="tw palog" id="palog" style="max-height:220px;overflow:auto"><table><tbody>${ev.map((e, i) => `<tr class="click" tabindex="${i === at ? 0 : -1}" aria-describedby="kb-hint" data-pam="${e.m.toFixed(2)}" data-paranjump="${e.m.toFixed(2)}"><td class="mono tiny">${paFmt(e.m)}</td><td>${e.b.star ? '✶ ' : ''}${esc(e.b.name)}</td><td>${PA_KIND[e.kind]}</td><td class="tiny">${e.parans && e.parans.length ? 'paran: ' + esc(e.parans.join(', ')) : ''}</td></tr>`).join('')}</tbody></table></div></div>`;
}
function paranOverlay(ctx, sph, dt) { // called at the end of each Zenith draw
  if (!CUR || tu() || S.redact) return;
  const now = S.paranMin || 0, ev = paranEvents(), live = ev.filter(e => Math.abs(e.m - now) <= 6 && (!e.b.star || S.paStars || (e.parans && e.parans.length)));
  live.forEach(e => {
    const [lo, la] = e.b.pos(dt), h = E.eclToHor(lo, la, dt, CUR.lat, CUR.lng), p = sph(h.alt, h.az), k = 1 - Math.abs(e.m - now) / 6;
    ctx.save(); ctx.strokeStyle = e.kind === 'cul' || e.kind === 'anti' ? '#6fa8ff' : '#e6c35c'; ctx.globalAlpha = 0.35 + 0.65 * k; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(p.sx, p.sy, 14 + 10 * (1 - k), 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = ctx.strokeStyle; ctx.font = '700 10px "JetBrains Mono", monospace'; ctx.textAlign = 'left'; ctx.fillText(`${e.b.name} ${PA_KIND[e.kind]}`, p.sx + 16, p.sy - 14);
    ctx.restore();
  });
  const log = document.getElementById('palog');
  if (!log) return;
  if (PA_ROWS.log !== log) PA_ROWS = { log, rows: [...log.querySelectorAll('tr')].map(r => ({ r, m: +r.dataset.pam, on: false })) };
  let best = null;
  PA_ROWS.rows.forEach(w => {
    const { r, m } = w, on = Math.abs(m - now) <= 6;
    if (w.on !== on) { w.on = on; r.classList.toggle('cur', on); if (on) r.setAttribute('aria-current', 'time'); else r.removeAttribute('aria-current'); }
    if (best === null && m >= now - 6) best = r;
  });
  // Every render builds the log anew, scrolled to its top: a jump puts it back where it was, anything else brings the time shown into view.
  const fresh = !log.dataset.at; log.dataset.at = '1';
  if (fresh && PA_TOP !== null) log.scrollTop = PA_TOP;
  else if (best && (fresh || S.play3d)) { const top = best.offsetTop - 60; if (Math.abs(log.scrollTop - top) > 40) log.scrollTop = top; }
  if (fresh) PA_TOP = null;
}
document.addEventListener('click', ev => { const t = ev.target.closest && ev.target.closest('[data-act="pa-stars"]'); if (!t) return; ev.stopPropagation(); S.paStars = !S.paStars; store.set('paStars', S.paStars); render(); }, true);
