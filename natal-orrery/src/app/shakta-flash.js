// ---------- v6.21 Shakta chip: defines the gloss and lights up what it changes ----------
const SHAKTA_DEF = 'Lens for deity names. Shakta lens (on, the default): each nakshatra has its goddess, the deities of the varga portions (D3, D10, D12, D16, D24, D30, D40, D45, D60) take their Devi forms, and each graha, node and the Lagna has its Mahavidya. Classical Vedic lens (off): the Vedic star deities, the varga deities as the texts give them, and the graha deities of Brihat Parashara Hora Shastra 3.18. Each press lights up every name it changed on the current view.';
let SHK_NOTE = '', SHK_T = 0;
function shaktaChip() {
  const note = SHK_NOTE && Date.now() - SHK_T < 15000 ? SHK_NOTE : '';
  return `<button type="button" class="chip ${S.shakta ? 'on' : ''}" id="shaktabtn" aria-pressed="${!!S.shakta}"${note ? ' aria-describedby="shaktanote"' : ''} title="${esc(SHAKTA_DEF)}">Shakta</button>${note ? `<span id="shaktanote" class="tiny shknote" role="status">${esc(note)}</span>` : ''}`;
}
// direct text of an element (its own text nodes only), so a changed name inside a larger cell is found
function shkOwnText(el) { let t = ''; for (const n of el.childNodes) if (n.nodeType === 3) t += n.nodeValue; return t.replace(/\s+/g, ' ').trim(); }
function shkCounts(root) {
  const m = new Map();
  root.querySelectorAll('*').forEach(el => { if (el.closest('.controls')) return; const t = shkOwnText(el); if (t) { const k = el.tagName + '|' + t; m.set(k, (m.get(k) || 0) + 1); } });
  return m;
}
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('#shaktabtn'); if (!b) return;
  const app = document.getElementById('app'), before = shkCounts(app);
  S.shakta = !S.shakta; lensSave();
  SHK_NOTE = ''; REFOCUS = '#shaktabtn'; KEEP = '#shaktabtn'; render();
  const seen = new Map(), lit = [];
  app.querySelectorAll('*').forEach(el => {
    if (el.closest('.controls')) return;
    const t = shkOwnText(el); if (!t) return;
    const k = el.tagName + '|' + t, n = (seen.get(k) || 0) + 1; seen.set(k, n);
    if (n > (before.get(k) || 0)) lit.push(el);
  });
  lit.forEach(el => el.classList.add('shklit'));
  SHK_NOTE = lit.length
    ? `${lensName()}: ${lit.length} ${lit.length === 1 ? 'entry' : 'entries'} changed, lit in gold.`
    : `${lensName()}. Nothing on this view carries a deity name; the names appear in Positions, point cards and the Inspector, the Jyotish special stars, Panchanga and Your layer, and in the hover text of each point on the chart.`;
  SHK_T = Date.now();
  const ctl = document.getElementById('shaktabtn');
  if (ctl) { const old = document.getElementById('shaktanote'); if (old) old.remove(); ctl.insertAdjacentHTML('afterend', `<span id="shaktanote" class="tiny shknote" role="status">${esc(SHK_NOTE)}</span>`); ctl.setAttribute('aria-describedby', 'shaktanote'); }
  const shown = lit.filter(el => el.getClientRects().length), inView = shown.some(el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; });
  if (shown.length && !inView) shown[0].scrollIntoView({ block: 'center', behavior: 'smooth' });
});

// deity lines for a point's hover text on the Wheel, Diamond, South and East charts
function ptLensTip(p) {
  const out = [];
  if (p.sid != null && isFinite(p.sid)) { const nk = E.nak(p.sid); out.push(`${nk.name}: ${lensDeity('nak', nk.name)}`); }
  const n = LAYERS[S.layer] && LAYERS[S.layer].n;
  if (n && p.varga && p.varga.deity) out.push(`D${n} portion${LAYERS[S.layer].from === 'own' ? ' (made for this page)' : ''}: ${lensDeity('varga', p.varga.deity, n)}`);
  const g = lensDeity('graha', p.id); if (g) out.push(`${lensHead('graha')}: ${g}`);
  return out.length ? '\n' + out.join('\n') + '\n(' + lensName() + ')' : '';
}
const layerDesc = k => {
  if (k === 'D32') {
    const dir = d32Dir(), p = d32Preset(dir);
    const rule = p ? `${p[1]} count${p[0] === 'standard' ? '' : ' (experimental)'}: ${p[3]}` : `Custom count (experimental): ${d32ElemText(dir)}`;
    return `The left-hand worship chart: hidden, tantric and left-hand practice, beside the orthodox worship of D20. Each 0°56′15″ has one of the eight Matrikas, following the counting direction. Movable signs start at Cancer, fixed at Pisces, dual at Scorpio; ${rule}. The rising sign changes every few minutes of birth time.`;
  }
  const l = LAYERS[k] || {}; return (!S.shakta && l.descClassical) || l.desc || '';
};
lensSave();
