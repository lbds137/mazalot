// ---------- What changes if the birth time is off: each rising sign of the chosen varga, up to ten minutes either way ----------
const VT_MAX = 600, VT_ROWS = 8;
function vargaTimes(n) {
  return jyMemo('vtimes', n === 32 ? '32|' + d32Dir() : n, () => {
    const at = s => new Date(BIRTH.date.getTime() + s * 1000), win = s => E.vargaLagnaWindow(at(s), BIRTH.lat, BIRTH.lng, n), w0 = win(0);
    const rows = [{ a: -w0.back.sec, b: w0.fwd.sec, sign: w0.sign, now: true }];
    for (let i = 0; i < VT_ROWS && rows[rows.length - 1].b < VT_MAX; i++) { const a = rows[rows.length - 1].b, w = win(a + .5); rows.push({ a, b: a + .5 + w.fwd.sec, sign: w.sign }); }
    for (let i = 0; i < VT_ROWS && rows[0].a > -VT_MAX; i++) { const b = rows[0].a, w = win(b - .5); rows.unshift({ a: b - .5 - w.back.sec, b, sign: w.sign }); }
    const key = Object.fromEntries(Object.entries(ENGINE_ID).map(([k, id]) => [id, k])), ids = JY_PL.concat('lilith_mean').filter(id => key[id]);
    rows.forEach(r => { const mid = r.now ? 0 : (Math.max(r.a, -VT_MAX) + Math.min(r.b, VT_MAX)) / 2, ch = E.chart(at(mid), BIRTH.lat, BIRTH.lng, { fast: true }), H = [...Array(12)].map(() => []); ids.forEach(id => { const p = ch.pts[key[id]]; if (p) H[(E.varga(p.sid, n).sign - r.sign + 12) % 12].push(id); }); r.H = H; });
    return rows;
  });
}
function vargaTimesHTML(n) {
  const btn = `<div class="subnav" role="group" aria-label="Birth time check"><button type="button" class="chip ${V5.vtOpen ? 'on' : ''}" id="vtopen" data-v5="vtOpen:${V5.vtOpen ? 0 : 1}" aria-pressed="${!!V5.vtOpen}">What if the birth time is off?</button></div>`;
  if (!V5.vtOpen) return btn;
  const f = s => { const a = Math.round(Math.abs(s)); return (s < 0 ? '−' : '+') + (a >= 60 ? `${Math.floor(a / 60)}m ${String(a % 60).padStart(2, '0')}s` : `${a}s`); }, R = vargaTimes(n);
  return btn + `<p class="small">Each row is one rising sign of D${n}, with how far the birth time would have to move to reach it and the house every point then falls in. The highlighted row is the chart as entered.</p>` + table(['Rising', 'From', 'To', 'Houses'], R.map(r => tr([`<strong>${SIGNS[r.sign]}</strong>`, f(r.a), f(r.b), `<span class="small">${r.H.map((l, i) => l.length ? `<b>${i + 1}</b> ${l.map(id => esc(nm(id).replace(/ \(.*\)/, ''))).join(', ')}` : '').filter(Boolean).join(' · ')}</span>`], r.now ? 'class="cur"' : ''))) + `<p class="tiny">Goes to ten minutes or ${VT_ROWS} signs either way, whichever comes first. Each row is worked out for the middle of its window, so the Moon's own movement is included.</p>`;
}
