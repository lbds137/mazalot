// ---------- hover-to-illuminate (ported from v6.14): an aspect named in the text lights its glyphs and chord on the wheel ----------
function hlPair(el) {
  if (el.dataset.natasp) { const a = NATAL_ASPECTS.find(x => x.id === el.dataset.natasp); return a ? [a.p1, a.p2, a.type] : null; }
  try { const v = JSON.parse(el.dataset.asp); return Array.isArray(v) ? v : null; } catch (e) { return null; }
}
function hlClear() { document.querySelectorAll('.hl-on').forEach(s => s.classList.remove('hl-on')); document.querySelectorAll('.wheelwrap .hl').forEach(e => e.classList.remove('hl')); }
function hlApply(el) {
  const svg = document.querySelector('.wheelwrap svg[role="img"]'), pr = hlPair(el); if (!svg || !pr) return;
  hlClear();
  const [a, b, type] = pr, keys = new Set();
  [a, b].forEach(x => { if (String(x).includes(':')) keys.add(x); else ['n:', 'o:'].forEach(p => keys.add(p + x)); });
  let hit = 0;
  svg.querySelectorAll('.pt[data-key]').forEach(g => { if (keys.has(g.dataset.key)) { g.classList.add('hl'); hit++; } });
  svg.querySelectorAll('line.asp[data-asp]').forEach(l => { try { const v = JSON.parse(l.dataset.asp); if (v[2] === type && ((v[0] === a && v[1] === b) || (v[0] === b && v[1] === a))) { l.classList.add('hl'); hit++; } } catch (e) { } });
  if (hit) svg.classList.add('hl-on');
}
const hlTarget = ev => { const t = ev.target.closest && ev.target.closest('[data-natasp],[data-asp]'); return t && !t.closest('svg') ? t : null; };
document.addEventListener('pointerover', ev => { if (ev.pointerType === 'touch') return; const t = hlTarget(ev); if (t) hlApply(t); });
document.addEventListener('pointerout', ev => { const t = hlTarget(ev); if (t && !(ev.relatedTarget && t.contains(ev.relatedTarget))) hlClear(); });
document.addEventListener('focusin', ev => { const t = hlTarget(ev); if (t) hlApply(t); });
document.addEventListener('focusout', ev => { if (hlTarget(ev)) hlClear(); });
