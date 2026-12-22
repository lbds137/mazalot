// ---------- convergence halo (ported from v6.12): Black Moons, nodes and lunar perigees within 3° drawn as one glyph ----------
const CONV_GROUPS = [['lilith_mean', 'lilith_interp', 'lilith_true'], ['node_true', 'node_mean'], ['snode_true', 'snode_mean'], ['peri_mean', 'peri_interp']];
const CONV_SHORT = { lilith_mean: 'mean', lilith_interp: 'interpolated', lilith_true: 'true', node_true: 'true', node_mean: 'mean', snode_true: 'true', snode_mean: 'mean', peri_mean: 'mean', peri_interp: 'interpolated' };
const convSep = (a, b) => Math.abs(E.norm(a - b + 180) - 180);
function convMerge(list) {
  if (!list) return list;
  let out = list.slice();
  for (const g of CONV_GROUPS) {
    const mem = out.filter(p => g.includes(p.id)); if (mem.length < 2) continue;
    let best = null;
    const subsets = mem.length === 3 ? [mem, [mem[0], mem[1]], [mem[0], mem[2]], [mem[1], mem[2]]] : [mem];
    for (const sub of subsets) { const ok = sub.every(a => sub.every(b => convSep(a.lon, b.lon) <= 3)); if (ok && (!best || sub.length > best.length)) best = sub; }
    if (!best) continue;
    const rep = best.slice().sort((a, b) => g.indexOf(a.id) - g.indexOf(b.id))[0];
    const merged = Object.assign({}, rep, { conv: best.map(p => ({ id: p.id, key: p.key, lon: p.lon })) });
    out = out.filter(p => !best.includes(p)).concat([merged]);
  }
  return out;
}
function convDecor(q, X, Y, r) {
  const p = q.p; if (!p.conv) return '';
  const x = X(q.a, r), y = Y(q.a, r), n = p.conv.length;
  let s = p.conv.map((m, i) => { const a = (-90 + (i - (n - 1) / 2) * 34) * Math.PI / 180; return `<circle cx="${f1(x + 17 * Math.cos(a))}" cy="${f1(y + 17 * Math.sin(a))}" r="2.6" fill="${ptColor(m, {}, false)}" stroke="var(--bg)" stroke-width=".8" pointer-events="none"/>`; }).join('');
  const w = 168, h = 18 * n + 22, bx = x > 470 ? x - w - 20 : x + 20, by = Math.max(4, Math.min(716 - h, y - h / 2));
  const title = p.id.startsWith('lilith') ? 'Black Moon' : p.id.startsWith('peri_') ? 'Lunar Perigee' : p.id.startsWith('snode') ? 'South Node' : 'North Node';
  s += `<g class="convx" pointer-events="none"><rect x="${f1(bx)}" y="${f1(by)}" width="${w}" height="${h}" rx="8" fill="var(--panel)" stroke="var(--line2)"/><text x="${f1(bx + 10)}" y="${f1(by + 15)}" font-size="10" font-family="var(--sans)" fill="var(--muted)">${title}: ${n} within 3°</text>`;
  p.conv.forEach((m, i) => { s += `<text x="${f1(bx + 10)}" y="${f1(by + 33 + i * 18)}" font-size="12" font-family="var(--mono)" fill="${ptColor(m, {}, false)}">${GLYPH[m.id] || ''}&#xFE0E; ${CONV_SHORT[m.id]} ${esc(posShort(m.lon))}</text>`; });
  return s + '</g>';
}
// a merged glyph's aria-label: its own position, every point in it, and the deity lines its hover text has
const convAria = p => p.conv ? ` aria-label="${esc(`${p.name || nm(p.id)} ${posShort(p.lon)}. ${p.conv.length} points within 3 degrees: ${p.conv.map(m => `${nm(m.id)} ${posShort(m.lon)}`).join('; ')}${ptLensTip(p).replace(/\n/g, '. ')}`)}"` : '';
