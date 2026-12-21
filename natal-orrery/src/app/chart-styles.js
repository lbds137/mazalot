// ---------- v5 item 9: South Indian and East Indian charts beside the North Indian diamond ----------
function flatChartSVG(L) { return S.view === 'diamond' ? diamondSVG(L) : S.view === 'south' ? signGridSVG(L, 'south') : S.view === 'east' ? signGridSVG(L, 'east') : wheelSVG(L); }
function signGridCells(style, Sz) {
  const q = Sz / 4, t = Sz / 3, cells = {};
  if (style === 'south') { // fixed signs, Pisces at the top left, running clockwise
    const POS = [[0, 1], [0, 2], [0, 3], [1, 3], [2, 3], [3, 3], [3, 2], [3, 1], [3, 0], [2, 0], [1, 0], [0, 0]];
    POS.forEach(([r, c], i) => { const x = c * q, y = r * q; cells[i] = { poly: [[x, y], [x + q, y], [x + q, y + q], [x, y + q]], box: [x, y, q, q], lab: [x + 6, y + 14, 'start'] }; });
  } else { // East Indian: Aries at the top middle, running counter-clockwise; corners split on the diagonal
    const sq = (c, r) => [c * t, r * t];
    cells[0] = { poly: [sq(1, 0), sq(2, 0), sq(2, 1), sq(1, 1)], box: [t, 0, t, t] };
    cells[3] = { poly: [sq(0, 1), sq(1, 1), sq(1, 2), sq(0, 2)], box: [0, t, t, t] };
    cells[6] = { poly: [sq(1, 2), sq(2, 2), sq(2, 3), sq(1, 3)], box: [t, 2 * t, t, t] };
    cells[9] = { poly: [sq(2, 1), sq(3, 1), sq(3, 2), sq(2, 2)], box: [2 * t, t, t, t] };
    const tri = (pts) => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), cx = xs.reduce((a, b) => a + b) / 3, cy = ys.reduce((a, b) => a + b) / 3; return { poly: pts, box: [cx - t * 0.32, cy - t * 0.22, t * 0.64, t * 0.44] }; };
    cells[1] = tri([sq(0, 0), sq(1, 0), sq(1, 1)]); cells[2] = tri([sq(0, 0), sq(1, 1), sq(0, 1)]);
    cells[4] = tri([sq(0, 2), sq(1, 2), sq(0, 3)]); cells[5] = tri([sq(1, 2), sq(1, 3), sq(0, 3)]);
    cells[7] = tri([sq(2, 3), sq(3, 3), sq(2, 2)]); cells[8] = tri([sq(2, 2), sq(3, 2), sq(3, 3)]);
    cells[10] = tri([sq(2, 1), sq(3, 1), sq(3, 0)]); cells[11] = tri([sq(2, 0), sq(3, 0), sq(2, 1)]);
    for (const i in cells) { const b = cells[i].box; cells[i].lab = [b[0] + b[2] / 2, b[1] + 11, 'middle']; }
  }
  return cells;
}
function signGridSVG(L, style) {
  const Sz = 700, o = 10, W = 720, cells = signGridCells(style, Sz);
  const ring = ['transits', 'progressed', 'solararc'].includes(L.name) ? L.outer : L.inner, T = threadIds();
  const lagSign = tu() ? null : Math.floor(E.norm(L.asc) / 30);
  let s = `<svg viewBox="0 0 ${W} ${W}" role="img" aria-label="${style === 'south' ? 'South' : 'East'} Indian chart" xmlns="http://www.w3.org/2000/svg" style="font-family:var(--glyph)"><g transform="translate(${o} ${o})">`;
  s += `<rect x="0" y="0" width="${Sz}" height="${Sz}" fill="var(--panel)" stroke="var(--gold2)" stroke-width="1.5"/>`;
  for (let i = 0; i < 12; i++) {
    const c = cells[i], el = ELEM[i % 4], house = lagSign == null ? null : (i - lagSign + 12) % 12 + 1, selH = house && S.sel && S.sel.kind === 'house' && S.sel.n === house;
    s += `<polygon ${house && L.whole ? `class="hn" data-house="${house}" role="button" tabindex="0" aria-label="House ${house}"` : ''} points="${c.poly.map(v => v.join(',')).join(' ')}" fill="${selH ? 'color-mix(in srgb, var(--gold) 12%, var(--panel))' : i === lagSign ? 'color-mix(in srgb, var(--gold) 6%, var(--panel))' : 'var(--panel)'}" stroke="var(--gold2)" stroke-width="1" style="${house && L.whole ? 'cursor:pointer' : ''}"/>`;
    s += `<text x="${f1(c.lab[0])}" y="${f1(c.lab[1])}" fill="var(--${el})" font-size="11" font-family="var(--mono)" font-weight="700" text-anchor="${c.lab[2]}" dominant-baseline="central" pointer-events="none">${SG[i]}︎ ${SIGNS[i].slice(0, 3)}${house ? ' · ' + house : ''}</text>`;
    if (i === lagSign) { const b = c.box; s += style === 'south' ? `<line x1="${f1(b[0])}" y1="${f1(b[1] + b[3] * .38)}" x2="${f1(b[0] + b[2] * .38)}" y2="${f1(b[1])}" stroke="var(--gold)" stroke-width="1.5" pointer-events="none"/>` : ''; s += `<text x="${f1(b[0] + b[2] / 2)}" y="${f1(b[1] + b[3] - 9)}" fill="var(--gold)" font-size="9.5" font-family="var(--mono)" font-weight="700" text-anchor="middle" pointer-events="none">LAGNA ${LAYERS[L.name].n ? '' : posShort(L.asc)}</text>`; }
    const inS = ring.filter(p => p.id !== 'asc' && Math.floor(E.norm(p.lon) / 30) === i), b = c.box;
    const per = Math.max(1, Math.floor((b[2] - 8) / 32)), rows = Math.ceil(inS.length / per), y0 = b[1] + b[3] / 2 + 4 - (rows - 1) * 15;
    inS.forEach((p, k) => {
      const row = Math.floor(k / per), inRow = Math.min(per, inS.length - row * per), col = k % per;
      const x = b[0] + b[2] / 2 + (col - (inRow - 1) / 2) * 32, y = y0 + row * 30;
      const dim = T.any && !T.set.has(p.id), selected = S.sel && S.sel.kind === 'point' && S.sel.key === p.key, colr = ptColor(p, L, false), g = GLYPH[p.id] || '•', isTxt = g.length > 1;
      s += `<g class="pt" role="button" tabindex="0" data-key="${p.key}" data-id="${p.id}" style="cursor:pointer" opacity="${dim ? .3 : 1}"><title>${esc(p.name || nm(p.id))} ${posShort(p.lon)}${esc(ptLensTip(p))}</title>`;
      if (T.any && T.set.has(p.id)) T.on.filter(t => THREADS[t].ids.includes(p.id)).forEach(tc => { s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="14.5" fill="none" stroke="var(--${tc === 'lilith' ? 'rose' : tc === 'serpent' ? 'teal' : 'violet'})" stroke-width="1.8"/>`; });
      s += `<circle class="hit" cx="${f1(x)}" cy="${f1(y)}" r="12" fill="${selected ? 'color-mix(in srgb, var(--gold) 28%, var(--panel))' : 'var(--panel)'}" stroke="${selected ? 'var(--gold)' : colr}" stroke-width="${selected ? 2 : 1.1}"/>`;
      s += `<text x="${f1(x)}" y="${f1(y + .5)}" fill="${colr}" font-size="${isTxt ? 9 : 14}" ${isTxt ? 'font-family="var(--mono)" font-weight="700"' : ''} text-anchor="middle" dominant-baseline="central" pointer-events="none">${g}${isTxt ? '' : '︎'}</text>`;
      if (SUB[p.id]) s += `<text x="${f1(x + 9)}" y="${f1(y + 10)}" fill="${colr}" font-size="7.5" font-family="var(--mono)" font-weight="700" pointer-events="none">${SUB[p.id]}</text>`;
      if (p.retro) s += `<text x="${f1(x + 9)}" y="${f1(y - 7)}" fill="var(--muted)" font-size="7" font-family="var(--mono)" pointer-events="none">R</text>`;
      s += `</g>`;
    });
  }
  if (style === 'south') s += `<text x="${Sz / 2}" y="${Sz / 2 - 6}" fill="var(--gold)" font-size="16" font-family="var(--serif)" text-anchor="middle">${esc(LAYERS[L.name].label)}</text><text x="${Sz / 2}" y="${Sz / 2 + 16}" fill="var(--muted)" font-size="11" font-family="var(--mono)" text-anchor="middle">South Indian · fixed signs</text>`;
  return s + `</g></svg>`;
}
