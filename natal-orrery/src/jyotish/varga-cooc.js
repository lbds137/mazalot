// ---------- v6.7 varga co-occupancy: in which vargas two points share a sign ----------
const CO_MAIN = ['asc', 'sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'node_true', 'snode_true'], CO_EXTRA = ['lilith_mean', 'uranus', 'neptune', 'pluto'];
const coIds = () => CO_MAIN.concat(CO_EXTRA).filter(id => NAT[id] && !(tu() && id === 'asc'));
const coVargas = () => [1].concat(Object.values(LAYERS).filter(v => v.n && v.from !== 'own').map(v => v.n)).filter(n => !(tu() && n >= 10));
const coName = n => n === 1 ? 'Rasi' : ((Object.values(LAYERS).find(v => v.n === n) || {}).desc || '').split(':')[0];
const coSign = (id, n) => E.varga(NAT[id].sid, n).sign;
// the divisions in which both signs are known: without a birth time, a point that changed sign there during the day is left out
const coKnown = (a, b) => coVargas().filter(n => !vargaOpen(a, n) && !vargaOpen(b, n));
const coShared = (a, b) => coKnown(a, b).filter(n => coSign(a, n) === coSign(b, n));
document.addEventListener('change', ev => { const t = ev.target; if (t && t.dataset && t.dataset.cosel) { V5[t.dataset.cosel] = t.value; v5Save(); REFOCUS = KEEP = `[data-cosel="${t.dataset.cosel}"]`; render(); } });
document.addEventListener('click', ev => { const t = ev.target.closest && ev.target.closest('[data-copair]'); if (!t) return; const [a, b] = t.dataset.copair.split(','); V5.coA = a; V5.coB = b; v5Save(); render(); });
function coocPane() {
  const ids = coIds(), a = ids.includes(V5.coA) ? V5.coA : ids[0], b = ids.includes(V5.coB) && V5.coB !== a ? V5.coB : ids.find(x => x !== a);
  const sel = (k, v) => `<select data-cosel="${k}" aria-label="${k === 'coA' ? 'First point' : 'Second point'}">${ids.map(id => `<option value="${id}" ${id === v ? 'selected' : ''}>${esc(nm(id))}</option>`).join('')}</select>`;
  const vs = coVargas(), sh = new Set(coShared(a, b));
  let h = `<div class="controls" style="gap:8px">${sel('coA', a)} <span class="muted">and</span> ${sel('coB', b)}</div>`;
  const known = coKnown(a, b).length, sign = (id, n) => vargaOpen(id, n) ? 'unknown' : SIGNS[coSign(id, n)];
  h += `<p class="lead"><b>${esc(nm(a))}</b> and <b>${esc(nm(b))}</b> share a sign in <b>${sh.size} of ${known}</b> vargas${known < vs.length ? ' where both signs are known' : ''}${sh.size ? `: ${[...sh].map(n => 'D' + n).join(', ')}` : ''}.</p>`;
  if (tu()) h += '<p class="note" role="note">Without a birth time, a divisional sign that changed during the day is unknown, and the Moon\'s always is. A pair is counted only in the divisions where both signs are known.</p>';
  h += table(['Varga', '', esc(nm(a)), esc(nm(b)), 'Shared'], vs.map(n => tr([`D${n}`, esc(coName(n)), sign(a, n), sign(b, n), sh.has(n) ? '<b>✓ same sign</b>' : ''], sh.has(n) ? 'class="cur"' : '')));
  const gi = ids.filter(id => CO_MAIN.includes(id)), mx = vs.length;
  h += `<h4 style="margin-top:16px">All pairs</h4><p class="tiny muted">Number of vargas in which each pair shares a sign. Click a cell to compare that pair.</p><div class="tw"><table class="cogrid"><thead><tr><th></th>${gi.map(id => `<th title="${esc(nm(id))}">${glyphHTML(id)}</th>`).join('')}</tr></thead><tbody>${gi.map(r => `<tr><th title="${esc(nm(r))}">${glyphHTML(r)}</th>${gi.map(c => { if (r === c) return '<td></td>'; const n = coShared(r, c).length, on = (r === a && c === b) || (r === b && c === a); return `<td><button type="button" class="cocell${on ? ' on' : ''}" data-copair="${r},${c}" style="background:color-mix(in srgb, var(--gold) ${Math.round(n / mx * 60)}%, transparent)" aria-label="${esc(nm(r))} and ${esc(nm(c))}: ${n}">${n}</button></td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
  return box('Varga co-occupancy', h + outsideNote(vs) + GUESS_S('cooc', `Each point's sidereal (Lahiri) longitude is put through the same divisional schemes as the divisional layers of this page: the rasi chart and ${vs.length - 1} vargas${tu() ? ' (D10 and finer are left out without a birth time)' : ''}. ¶Co-occupancy¶Two points co-occupy a varga when they fall in the same sign there. Rahu and Ketu are always opposite in the rasi chart but can meet in vargas. D32 is left out of the count, because it was made for this page. Vargas follow the same conventions as the layers (for example D11 counted cyclically from Aries).`));
}
JY_SUBS.push(['cooc', 'Varga co-occupancy']); JY_EXTRA.cooc = coocPane;
