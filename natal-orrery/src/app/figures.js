// ---------- aspect figures (ported from v6.11): detection, wheel pills, spotlight ----------
const FIG_LAYERS = ['tropical', 'sidereal', 'composite', 'davison'];
const FIG_IDS = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'lilith_mean', 'node_true', 'chiron'];
const FIG_ORB = { 0: 8, 60: 5, 90: 7, 120: 7, 150: 3, 180: 8 };
const FIG_EL = ['Fire', 'Earth', 'Air', 'Water'], FIG_MOD = ['Cardinal', 'Fixed', 'Mutable'];
const figAsp = (a, b, ang) => { const s = Math.abs(E.norm(a - b + 180) - 180), o = Math.abs(s - ang); return o <= FIG_ORB[ang] ? o : null; };
const figMajor = (vals, list) => { const c = {}; vals.forEach(v => { c[v] = (c[v] || 0) + 1; }); const top = Object.entries(c).sort((x, y) => y[1] - x[1])[0]; return top && top[1] > vals.length / 2 ? list[+top[0]] : ''; };
function findFigures(L) {
  if (!L || !FIG_LAYERS.includes(L.name) || !L.inner) return [];
  const P = L.inner.filter(p => FIG_IDS.includes(p.id)), n = P.length, lon = P.map(p => p.lon), out = [], R = (i, j, ang) => figAsp(lon[i], lon[j], ang);
  const fig = (type, idx, orbs, extra) => { const ids = idx.map(i => P[i].id), signs = idx.map(i => Math.floor(E.norm(lon[i]) / 30)); return Object.assign({ type, ids, keys: idx.map(i => P[i].key), orb: Math.min(...orbs), edges: [], el: figMajor(signs.map(s => s % 4), FIG_EL), mod: figMajor(signs.map(s => s % 3), FIG_MOD) }, extra || {}); };
  const tri = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) { const a = R(i, j, 120), b = R(j, k, 120), c = R(i, k, 120); if (a != null && b != null && c != null) tri.push([i, j, k, [a, b, c]]); }
  tri.forEach(([i, j, k, o]) => out.push(fig('Grand Trine', [i, j, k], o, { edges: [[i, j, 120], [j, k, 120], [i, k, 120]] })));
  tri.forEach(([i, j, k, o]) => { for (let t = 0; t < n; t++) { if ([i, j, k].includes(t)) continue; for (const [x, y, z] of [[i, j, k], [j, i, k], [k, i, j]]) { const op = R(t, x, 180), s1 = R(t, y, 60), s2 = R(t, z, 60); if (op != null && s1 != null && s2 != null) out.push(fig('Kite', [x, y, z, t], o.concat([op, s1, s2]), { apex: P[x].id, tail: P[t].id, edges: [[i, j, 120], [j, k, 120], [i, k, 120], [t, x, 180], [t, y, 60], [t, z, 60]] })); } } });
  const opp = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const o = R(i, j, 180); if (o != null) opp.push([i, j, o]); }
  const crosses = [];
  for (let a = 0; a < opp.length; a++) for (let b = a + 1; b < opp.length; b++) {
    const [i, j, o1] = opp[a], [k, l, o2] = opp[b]; if (new Set([i, j, k, l]).size < 4) continue;
    const sq = [R(i, k, 90), R(k, j, 90), R(j, l, 90), R(l, i, 90)];
    if (sq.every(x => x != null)) { crosses.push([i, j, k, l]); out.push(fig('Grand Cross', [i, k, j, l], [o1, o2].concat(sq), { edges: [[i, j, 180], [k, l, 180], [i, k, 90], [k, j, 90], [j, l, 90], [l, i, 90]] })); continue; }
    for (const [p, q] of [[k, l], [l, k]]) { const t1 = R(i, p, 120), s1 = R(i, q, 60), t2 = R(j, q, 120), s2 = R(j, p, 60); if (t1 != null && s1 != null && t2 != null && s2 != null) out.push(fig('Mystic Rectangle', [i, p, j, q], [o1, o2, t1, s1, t2, s2], { edges: [[i, j, 180], [p, q, 180], [i, p, 120], [i, q, 60], [j, q, 120], [j, p, 60]] })); }
  }
  opp.forEach(([i, j, o]) => { for (let k = 0; k < n; k++) { if (k === i || k === j) continue; const a = R(k, i, 90), b = R(k, j, 90); if (a != null && b != null && !crosses.some(c => [i, j, k].every(x => c.includes(x)))) out.push(fig('T-square', [i, j, k], [o, a, b], { apex: P[k].id, edges: [[i, j, 180], [k, i, 90], [k, j, 90]] })); } });
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const s = R(i, j, 60); if (s == null) continue; for (let k = 0; k < n; k++) { if (k === i || k === j) continue; const a = R(k, i, 150), b = R(k, j, 150); if (a != null && b != null) out.push(fig('Yod', [i, j, k], [s, a, b], { apex: P[k].id, edges: [[i, j, 60], [k, i, 150], [k, j, 150]] })); } }
  const bySign = {}; L.inner.filter(p => FIG_IDS.slice(0, 10).includes(p.id)).forEach(p => { const s = Math.floor(E.norm(p.lon) / 30); (bySign[s] = bySign[s] || []).push(p); });
  Object.entries(bySign).forEach(([s, ps]) => { if (ps.length >= 3) { const ls = ps.map(p => E.norm(p.lon - s * 30)); out.push({ type: 'Stellium', ids: ps.map(p => p.id), keys: ps.map(p => p.key), orb: Math.max(...ls) - Math.min(...ls), span: true, sign: +s, edges: [], el: '', mod: '' }); } });
  out.forEach(f => { f.edges = f.edges.map(([x, y, ang]) => [P[x].id, P[y].id, ang]); f.key = f.type + ':' + f.ids.slice().sort().join(','); f.name = f.type === 'Stellium' ? `Stellium in ${SIGNS[f.sign]}` : f.type === 'Grand Cross' || f.type === 'T-square' ? `${f.mod ? f.mod + ' ' : ''}${f.type}` : ['Grand Trine', 'Kite'].includes(f.type) ? `${f.el ? f.el + ' ' : ''}${f.type}` : f.type; });
  const seen = new Set(); return out.filter(f => !seen.has(f.key) && seen.add(f.key)).sort((a, b) => ['Grand Cross', 'Kite', 'Mystic Rectangle', 'Grand Trine', 'T-square', 'Yod', 'Stellium'].indexOf(a.type) - ['Grand Cross', 'Kite', 'Mystic Rectangle', 'Grand Trine', 'T-square', 'Yod', 'Stellium'].indexOf(b.type) || a.orb - b.orb);
}
const figList = L => { const k = (CUR ? CUR.id : '') + '|' + L.name + '|' + (L.inner || []).map(p => p.key + p.lon.toFixed(3)).join(); if (figList.k !== k) { figList.k = k; figList.v = findFigures(L); } return figList.v; };
const figActive = L => S.fig ? figList(L).find(f => f.key === S.fig) || null : null;
function figPillsHTML(L) {
  const fs = figList(L); if (!fs.length) return '';
  return `<div class="figpills" role="group" aria-label="Aspect figures">${fs.map(f => { const on = S.fig === f.key; return `<button type="button" class="chip fig ${on ? 'on' : ''}" data-fig="${esc(f.key)}" aria-pressed="${on}" title="${esc(f.ids.map(nm).join(', '))}">${esc(f.name)} · ${f.ids.length} pts · ${f.span ? 'span ' : ''}${orbFmt(f.orb)}</button>`; }).join('')}</div>`;
}
document.addEventListener('click', ev => { const t = ev.target.closest && ev.target.closest('[data-fig]'); if (!t) return; ev.preventDefault(); S.fig = S.fig === t.dataset.fig ? null : t.dataset.fig; REFOCUS = KEEP = `[data-fig="${t.dataset.fig}"]`; render(); });
// chords of the spotlit figure, drawn over the dimmed wheel
function figChordsSVG(F, posOf, X, Y, r) {
  const col = { 60: 'var(--blue)', 90: 'var(--rose)', 120: 'var(--teal)', 150: 'var(--muted)', 180: 'var(--rose)' };
  return '<g pointer-events="none">' + F.edges.map(([a, b, ang]) => { const A = posOf[F.keys[F.ids.indexOf(a)]], B = posOf[F.keys[F.ids.indexOf(b)]]; return A == null || B == null ? '' : `<line x1="${f1(X(A, r))}" y1="${f1(Y(A, r))}" x2="${f1(X(B, r))}" y2="${f1(Y(B, r))}" stroke="${col[ang]}" stroke-width="3" stroke-linecap="round" ${ang === 150 ? 'stroke-dasharray="6 4"' : ''}/>`; }).join('') + '</g>';
}
// the reading names each figure as a whole
function figuresReadingHTML(L) {
  const fs = figList(L); if (!fs.length) return '';
  const nmL = ids => andList(ids.map(id => esc(nm(id))));
  const say = f => {
    const o = `${f.span ? 'within ' : 'tightest orb '}${orbFmt(f.orb)}`;
    if (f.type === 'Kite') return `<strong>${esc(f.name)}</strong>: ${nmL(f.ids.slice(0, 3))} form a grand trine; ${esc(nm(f.tail))} opposes ${esc(nm(f.apex))} and sextiles the other two, giving the triangle a spine that points through ${esc(nm(f.apex))} (${o}).`;
    if (f.type === 'Grand Trine') return `<strong>${esc(f.name)}</strong>: ${nmL(f.ids)} stand in a closed triangle of trines (${o}).`;
    if (f.type === 'T-square') return `<strong>${esc(f.name)}</strong>: ${esc(nm(f.ids[0]))} opposes ${esc(nm(f.ids[1]))}, and ${esc(nm(f.apex))} squares both, taking the tension of the opposition at the apex (${o}).`;
    if (f.type === 'Grand Cross') return `<strong>${esc(f.name)}</strong>: ${nmL(f.ids)} form two oppositions locked by four squares (${o}).`;
    if (f.type === 'Yod') return `<strong>Yod</strong>: ${nmL(f.ids.slice(0, 2))} are sextile, and both are quincunx ${esc(nm(f.apex))} at the apex (${o}).`;
    if (f.type === 'Mystic Rectangle') return `<strong>Mystic Rectangle</strong>: ${nmL(f.ids)} form two oppositions joined by trines and sextiles (${o}).`;
    return `<strong>${esc(f.name)}</strong>: ${nmL(f.ids)} gather in one sign (${o}).`;
  };
  return `<h4>Figures</h4><ul>${fs.map(f => `<li><a href="#" data-fig="${esc(f.key)}">${say(f)}</a></li>`).join('')}</ul>` + GUESS_S('patterns', 'Figures are found among the planets, Chiron, the mean Black Moon and the ' + nodeWord() + ' node, with orbs of 8° for conjunctions and oppositions, 7° for trines and squares, 5° for sextiles and 3° for quincunxes; a stellium is three or more of the ten planets in one sign. ¶Naming and overlap¶Element or modality is named when most members share it. A T-square that is part of a grand cross is not listed separately.');
}
