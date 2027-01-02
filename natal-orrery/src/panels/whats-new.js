// ---------- "What's new": curated visitor-visible changes, opened from the header version button or the Library ----------
let WN_FROM = null;
function whatsNewHTML() {
  const months = WHATS_NEW.months.map(m => {
    const items = m.entries.flatMap(e => e.items.map(([lead, text, adv]) => `<li><b>${esc(lead)}:</b> ${esc(text)}${adv === 'adv' ? ' <span class="libtag">Advanced</span>' : ''}</li>`)).join('');
    return `<section class="wnmonth"><h3>${esc(m.month)}</h3><ul class="wnlist">${items}</ul></section>`;
  }).join('');
  return `<section id="whatsnew" class="card whatsnew" aria-labelledby="whatsnew-h"><div class="wnhead"><div><h2 id="whatsnew-h" tabindex="-1">What's new</h2><p class="small muted">Changes you will notice in Mazalot Orrery, newest first. Smaller fixes and behind-the-scenes work are left out.</p></div><button type="button" class="chip" data-wnclose>Close</button></div>${months}</section>`;
}
function wnRedraw(focusSel) {
  const form = document.getElementById('chartform'), tz = form && !document.getElementById('tzedit').hidden;
  if (form && (S.form || typing())) S.form = Object.assign(S.form || {}, formValues(form));
  const kept = [...document.querySelectorAll('#app textarea,#app input')].filter(e => !e.closest('#chartform') && (e.matches('textarea') || (!/^(checkbox|radio|range|file)$/.test(e.type) && e.value !== e.defaultValue))).map(e => [sameAgain(e), e.value, e.scrollTop]).filter(x => x[0]);
  REFOCUS = focusSel;
  render();
  for (const [q, v, y] of kept) { const e = document.querySelector(q); if (e) { e.value = v; e.scrollTop = y; if (e.matches('input')) saveOnLeave(e); if (e.id === 'findq') findShow(v); } }
  if (tz) { const b = document.getElementById('tzchange'); if (b && document.getElementById('tzedit').hidden) b.click(); }
}
document.addEventListener('click', ev => {
  const t = ev.target.closest && ev.target.closest('[data-whatsnew],[data-wnclose]'); if (!t) return;
  if ('wnclose' in t.dataset) { S.whatsNew = false; wnRedraw(WN_FROM || '.vtag'); return; }
  if (t.classList.contains('vtag') && S.whatsNew) { S.whatsNew = false; wnRedraw('.vtag'); return; }
  WN_FROM = t.classList.contains('vtag') ? '.vtag' : t.closest('#qlist') ? '#qlist [data-whatsnew]' : '.pane [data-whatsnew]';
  S.whatsNew = true; wnRedraw('#whatsnew-h');
  const box = document.getElementById('whatsnew'); if (box) box.scrollIntoView({ block: 'start' });
});
