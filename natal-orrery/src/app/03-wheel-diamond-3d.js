// ---------- wheel ----------
const ASP_COLOR = { Conjunction: 'var(--gold)', Opposition: 'var(--rose)', Square: 'var(--rose)', Trine: 'var(--teal)', Sextile: 'var(--blue)', Quincunx: 'var(--muted)', Semisextile: 'var(--muted)', Semisquare: 'var(--muted)', Quintile: 'var(--violet)', Sesquiquadrate: 'var(--muted)', Biquintile: 'var(--violet)' };
function threadIds() { const on = Object.keys(THREADS).filter(t => S.threads[t]); const s = new Set(); on.forEach(t => THREADS[t].ids.forEach(i => s.add(i))); return { any: on.length > 0, set: s, on }; }
const f1 = x => x.toFixed(1);
function ptColor(p, L, outer) {
  if (outer && L.name === 'synastry') return p.id.startsWith('lilith') ? 'var(--rose)' : p.id.includes('node') ? 'var(--teal)' : 'var(--violet)';
  return p.id.startsWith('lilith') ? 'var(--rose)' : p.id.includes('node') ? 'var(--teal)' : p.id.startsWith('lot_') ? 'var(--violet)' : p.id.startsWith('apo_') ? 'var(--gold)' : p.id.startsWith('peri_') ? 'var(--rose)' : p.id === 'selena' ? 'var(--blue)' : p.id === 'waldemath' ? 'var(--violet)' : p.id.startsWith('gal_') ? 'var(--violet)' : p.id.startsWith('pan_') || p.id.startsWith('pdn_') ? 'var(--teal)' : p.id === 'syzygy' ? 'var(--blue)' : ['asc', 'mc'].includes(p.id) ? 'var(--gold)' : outer && L.name !== 'draconic' && L.name !== 'return' ? 'var(--blue)' : 'var(--text)';
}
function apsidalSkeletonSVG(L, X, Y, rAsp) {
  if (!S.apsides || (LAYERS[L.name] && LAYERS[L.name].n)) return '';
  const ring = L.inner || [];
  const byId = {}; ring.forEach(p => { byId[p.id] = p; });
  let s = '<g class="apsidal-skeleton" pointer-events="none">';
  for (const apoId of APO_IDS) {
    const ap = byId[apoId]; if (!ap) continue;
    const apoLon = ap.lon, periLon = E.norm(apoLon + 180), bodyId = apoId.slice(4), bp = byId[bodyId];
    s += `<line x1="${f1(X(apoLon, rAsp - 2))}" y1="${f1(Y(apoLon, rAsp - 2))}" x2="${f1(X(periLon, rAsp - 2))}" y2="${f1(Y(periLon, rAsp - 2))}" stroke="var(--gold2)" stroke-width="0.95" stroke-dasharray="4 4" opacity="0.45"/>`;
    s += `<circle cx="${f1(X(periLon, rAsp - 5))}" cy="${f1(Y(periLon, rAsp - 5))}" r="2.8" fill="none" stroke="var(--gold2)" stroke-width="1.1" opacity="0.72"/>`;
    if (bp) {
      const d = E.sep(bp.lon, apoLon);
      if (d <= 12 || d >= 168) {
        const targetLon = d <= 12 ? apoLon : periLon;
        s += `<line x1="${f1(X(bp.lon, rAsp - 2))}" y1="${f1(Y(bp.lon, rAsp - 2))}" x2="${f1(X(targetLon, rAsp - 2))}" y2="${f1(Y(targetLon, rAsp - 2))}" stroke="var(--gold)" stroke-width="1.9" opacity="0.88"/>`;
      }
    }
  }
  const lil = byId.lilith_mean, sunApo = byId.apo_sun;
  if (lil && sunApo) {
    const d = E.sep(lil.lon, sunApo.lon);
    const x1 = X(lil.lon, rAsp - 3), y1 = Y(lil.lon, rAsp - 3), x2 = X(sunApo.lon, rAsp - 3), y2 = Y(sunApo.lon, rAsp - 3);
    s += `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="var(--rose)" stroke-width="${d <= 2 ? 2.8 : 1.7}" stroke-dasharray="${d <= 2 ? '' : '3 3'}" opacity="0.92"/>`;
    if (d <= 15) {
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      s += `<circle cx="${f1(mx)}" cy="${f1(my)}" r="4.2" fill="var(--rose)" opacity="0.9"/>`;
    }
  }
  return s + '</g>';
}
// Place points on radial tracks so no two discs overlap.
function layoutTracks(points, tracks, gapPx) {
  const sorted = points.slice().sort((a, b) => a.lon - b.lon), placed = tracks.map(() => []);
  const dpx = (a, b, r) => { const d = Math.abs(E.norm(a - b + 180) - 180); return d * Math.PI / 180 * r; };
  for (const p of sorted) {
    let best = -1, bestD = -1;
    for (let t = 0; t < tracks.length; t++) {
      const md = placed[t].reduce((m, q) => Math.min(m, dpx(q.a, p.lon, tracks[t])), Infinity);
      if (md >= gapPx) { best = t; break; }
      if (md > bestD) { bestD = md; best = t; }
    }
    placed[best].push({ p, a: p.lon, t: best });
  }
  placed.forEach((arr, t) => { // spread clusters evenly so no glyphs stack
    if (arr.length < 2) return;
    const minDeg = gapPx / tracks[t] * 180 / Math.PI; arr.sort((x, y) => x.a - y.a);
    if (arr.length * minDeg >= 360) { const a0 = arr[0].a; arr.forEach((q, i) => { q.a = E.norm(a0 + i * 360 / arr.length); }); return; }
    let gi = 0, gmax = -1; for (let i = 0; i < arr.length; i++) { const d = E.norm(arr[(i + 1) % arr.length].a - arr[i].a); if (d > gmax) { gmax = d; gi = i; } }
    const seq = [...arr.slice(gi + 1), ...arr.slice(0, gi + 1)], base = seq[0].a;
    let cl = seq.map(q => ({ items: [q], c: E.norm(q.a - base) }));
    const lo = c => c.c - (c.items.length - 1) * minDeg / 2, hi = c => c.c + (c.items.length - 1) * minDeg / 2;
    for (let merged = true; merged;) { merged = false; for (let i = 0; i < cl.length - 1; i++) { if (lo(cl[i + 1]) - hi(cl[i]) < minDeg) { const A_ = cl[i], B = cl[i + 1], items = [...A_.items, ...B.items]; cl.splice(i, 2, { items, c: (A_.c * A_.items.length + B.c * B.items.length) / items.length }); merged = true; break; } } }
    cl.forEach(c => c.items.forEach((q, i) => { q.a = E.norm(base + lo(c) + i * minDeg); }));
  });
  return placed.flat();
}
function pointDisc(q, L, outer, X, Y, r, T, tickR, tickDir) {
  const p = q.p, dim = T.any && !T.set.has(p.id), selected = S.sel && S.sel.kind === 'point' && S.sel.key === p.key;
  const col = ptColor(p, L, outer), x = X(q.a, r), y = Y(q.a, r);
  const st = S.threads.serpent && S.station ? (C.SERPENT_STATIONS || []).find(s => s.num === S.station) : null;
  let s = `<line x1="${f1(X(p.lon, tickR))}" y1="${f1(Y(p.lon, tickR))}" x2="${f1(X(p.lon, tickR + tickDir * 7))}" y2="${f1(Y(p.lon, tickR + tickDir * 7))}" stroke="${col}" stroke-width="1.4" pointer-events="none" opacity="${dim ? .3 : 1}"/>`;
  s += `<line x1="${f1(X(p.lon, tickR + tickDir * 7))}" y1="${f1(Y(p.lon, tickR + tickDir * 7))}" x2="${f1(x)}" y2="${f1(y)}" stroke="${col}" stroke-width=".6" opacity="${dim ? .15 : .45}" pointer-events="none"/>`;
  s += `<g class="pt" role="button" tabindex="0"${convAria(p)} data-key="${p.key}" data-id="${p.id}" style="cursor:pointer" opacity="${dim ? .3 : 1}"><title>${esc(p.name || nm(p.id))} ${posShort(p.lon)}${esc(ptLensTip(p))}</title>`;
  if (st && st.bodyIds.includes(p.id)) s += `<circle class="pulse" cx="${f1(x)}" cy="${f1(y)}" r="16.5" fill="none" stroke="var(--teal)" stroke-width="2.2"/>`;
  if (T.any && T.set.has(p.id)) { T.on.filter(t => THREADS[t].ids.includes(p.id)).forEach((tc, i) => { s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${14.5 + i * 3.2}" fill="none" stroke="var(--${tc === 'lilith' ? 'rose' : tc === 'serpent' ? 'teal' : 'violet'})" stroke-width="1.8"/>`; }); }
  s += `<circle class="hit" cx="${f1(x)}" cy="${f1(y)}" r="11.5" fill="${selected ? 'color-mix(in srgb, var(--gold) 28%, var(--panel))' : 'var(--panel)'}" stroke="${selected ? 'var(--gold)' : col}" stroke-width="${selected ? 2 : 1.1}"/>`;
  const g = GLYPH[p.id] || '•', isTxt = g.length > 1;
  s += `<text x="${f1(x)}" y="${f1(y + (isTxt ? 0 : .5))}" fill="${col}" font-size="${isTxt ? 8.5 : 13.5}" ${isTxt ? 'font-family="var(--mono)" font-weight="700"' : ''} text-anchor="middle" dominant-baseline="central" pointer-events="none">${g}${isTxt ? '' : '︎'}</text>`;
  if (SUB[p.id]) s += `<text x="${f1(x + 8.5)}" y="${f1(y + 9)}" fill="${col}" font-size="7.5" font-family="var(--mono)" font-weight="700" pointer-events="none">${SUB[p.id]}</text>`;
  if (p.retro) s += `<text x="${f1(x + 8.5)}" y="${f1(y - 7)}" fill="var(--muted)" font-size="7" font-family="var(--mono)" pointer-events="none">R</text>`;
  return s + `</g>`;
}
// sidereal longitude -> this layer's frame (null where the layer has no continuous zodiac)
function sidFrame(sid, L) {
  const ay = ringAy(L);
  if (L.sid || L.name === 'sidereal') return E.norm(sid);
  if (L.name === 'draconic') return E.norm(sid + ay - NAT.node_true.trop);
  if (LAYERS[L.name].n) return null;
  return E.norm(sid + ay);
}
function serpentRing(L, X, Y, rA, rB) { // snake stars and knots on the zodiac band
  let s = ''; const rr = rB - 5.5;
  if (sidFrame(0, L) == null) return s;
  (C.SERPENT_NAKSHATRAS || []).forEach((n, i) => {
    const a0 = sidFrame(n.sidStart, L), a1 = sidFrame(n.sidEnd, L), col = { deity: 'var(--teal)', rahu: 'var(--violet)', ketu: 'var(--gold)', gand: 'var(--gold)' }[n.cat] || 'var(--teal)';
    const p0x = X(a0, rr), p0y = Y(a0, rr), p1x = X(a1, rr), p1y = Y(a1, rr), id = 'sn' + i;
    const up = Y(E.norm(a0 + E.norm(a1 - a0) / 2), rr) < 360;
    s += `<path id="${id}" d="${up ? `M${f1(p1x)} ${f1(p1y)} A${rr} ${rr} 0 0 1 ${f1(p0x)} ${f1(p0y)}` : `M${f1(p0x)} ${f1(p0y)} A${rr} ${rr} 0 0 0 ${f1(p1x)} ${f1(p1y)}`}" fill="none" stroke="${col}" stroke-width="9.5" opacity=".55" pointer-events="none"><title>${esc(n.name)} · ${esc(fmtNakDeity(n.name, R(n.deity)))} · ${esc(R(n.holds) || '')}</title></path>`;
    s += `<text font-size="7" font-family="var(--mono)" font-weight="700" fill="var(--bg)" pointer-events="none" dy="2.4"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${esc(n.name.toUpperCase())}</textPath></text>`;
  });
  [0, 120, 240].forEach(k => { const a = sidFrame(k, L); s += `<line x1="${f1(X(a, rA))}" y1="${f1(Y(a, rA))}" x2="${f1(X(a, rB))}" y2="${f1(Y(a, rB))}" stroke="var(--gold)" stroke-width="1.4" stroke-dasharray="3 2" pointer-events="none"/><circle cx="${f1(X(a, rr))}" cy="${f1(Y(a, rr))}" r="8" fill="var(--panel)" stroke="var(--gold)" stroke-width="1.2" pointer-events="none"/><text x="${f1(X(a, rr))}" y="${f1(Y(a, rr))}" font-size="11" fill="var(--gold)" text-anchor="middle" dominant-baseline="central" pointer-events="none">∞<title>Gandanta: the knot between water and fire</title></text>`; });
  return s;
}
// ---------- night-kin, karma knots, lunar mansions and Behenian stars (outer rings) ----------
const BEHEN = [['Algol', 56.1667], ['Pleiades', 59.9833], ['Aldebaran', 69.7833], ['Capella', 81.85], ['Sirius', 104.0833], ['Procyon', 115.7833], ['Regulus', 149.8333], ['Alkaid', 176.9333], ['Gienah', 190.7333], ['Spica', 203.8333], ['Arcturus', 204.2333], ['Alphecca', 222.3], ['Antares', 249.7667], ['Vega', 285.3167], ['Deneb Algedi', 323.55]];
const MANSIONS = ['Alnath', 'Allothaim', 'Achaomazon', 'Aldebaran', 'Alchataya', 'Alhanna', 'Aldimiach', 'Alnaza', 'Archaam', 'Algelioche', 'Azobra', 'Alzarpha', 'Alhaire', 'Achureth', 'Agrapha', 'Azubene', 'Alchil', 'Alchas', 'Allatha', 'Abnahaya', 'Abeda', 'Sadahacha', 'Zabadola', 'Sadabath', 'Sadalabra', 'Alpharg', 'Alcharya', 'Albotham'];
const GANA_RAK = [2, 8, 9, 13, 15, 17, 18, 22, 23], GANA_DEVA = [0, 4, 6, 7, 12, 14, 16, 21, 26];
const ganaOf = i => GANA_RAK.includes(i) ? 'Rakshasa' : GANA_DEVA.includes(i) ? 'Deva' : 'Manushya';
const YONI = ['horse', 'elephant', 'sheep', 'serpent', 'serpent', 'dog', 'cat', 'sheep', 'cat', 'rat', 'rat', 'cow', 'buffalo', 'tiger', 'buffalo', 'tiger', 'deer', 'deer', 'dog', 'monkey', 'mongoose', 'monkey', 'lion', 'horse', 'lion', 'cow', 'elephant'];
const STAR_IDS = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'asc', 'mc', 'lilith_mean', 'node_true', 'snode_true'];


const ALF_ZONE = { N: 'Northern', Z: 'Zodiacal', S: 'Southern' };
function inSpan(lon, a0, a1) { return E.norm(lon - a0) < E.norm(a1 - a0); }
function alfZodiacConst(tropLon) { return ALF_CONST_NOW.find(c => c.z === 'Z' && inSpan(tropLon, c.s0, c.s1)) || null; }
function alfLayerHits(L) {
  if (!L || !L.chart || !ALF_NOW.length) return [];
  const ring = L.name === 'return' ? L.inner : L.outer;
  if (!ring || !ring.length) return [];
  const out = [];
  for (const st of ALF_NOW) {
    const hits = [];
    for (const p of ring) {
      if (p.id === 'snode_true' || p.id === 'snode_mean') continue;
      const d = E.sep(st.lon, p.lon);
      if (d <= 1.0) hits.push([p, d]);
    }
    if (hits.length) { hits.sort((a, b) => a[1] - b[1]); out.push({ st, hits }); }
  }
  return out.sort((a, b) => a.hits[0][1] - b.hits[0][1]);
}
function sector(X, Y, a0, a1, rIn, rOut) {
  return `M${f1(X(a0, rOut))} ${f1(Y(a0, rOut))} A${rOut} ${rOut} 0 0 0 ${f1(X(a1, rOut))} ${f1(Y(a1, rOut))} L${f1(X(a1, rIn))} ${f1(Y(a1, rIn))} A${rIn} ${rIn} 0 0 1 ${f1(X(a0, rIn))} ${f1(Y(a0, rIn))} Z`;
}
function starsFrame(L) { const ay = ringAy(L); return sidFrame(0, L) == null ? null : (trop => sidFrame(E.norm(trop - ay), L)); }
// Star names round the dots. Each name stands as near its own star as the names beside it allow, always in the order of the stars, so no two
// names overlap and no two leaders cross. items: { a (longitude), t (text), fs (font size) }, sorted by a. Gives per item the middle of its
// text (x, y) and its leader: straight out from the dot, past the other dots, then across to the name. The names stay outside the circle rLab and the leaders inside it.
function starLabels(items, X, Y, rDot, rLab) {
  const n = items.length, PADX = 5, PADY = 2, rOut = rDot + 7; if (!n) return [];
  const size = items.map(p => [labelEm(p.t, .5) * p.fs * 1.05 / 2, p.fs * .6]); // half width, half height
  const cl = v => Math.max(-1, Math.min(1, v * 3)); // which side of the ray's end the name lies on: outward at the sides, centred over it at the top and bottom
  const at = (i, a) => { const ux = (X(a, 100) - 360) / 100, uy = (Y(a, 100) - 360) / 100; return { x: 360 + ux * rLab + size[i][0] * cl(ux), y: 360 + uy * rLab + size[i][1] * cl(uy) }; };
  const pos = items.map(p => p.a), box = pos.map((a, i) => at(i, a)); // pos keeps rising and may pass 360, so the order cannot turn over
  const near = (i, j) => { const b = box[i], c = box[j]; return Math.abs(b.x - c.x) < size[i][0] + size[j][0] + PADX && Math.abs(b.y - c.y) < size[i][1] + size[j][1] + PADY; };
  for (let it = 0, mv = n > 1; mv && it < 1500; it++) {
    mv = false;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, gap = pos[j] + (j ? 0 : 360) - pos[i];
      if (gap >= .8 && !near(i, j)) continue;
      pos[i] -= .12; pos[j] += .12; box[i] = at(i, pos[i]); box[j] = at(j, pos[j]); mv = true;
    }
  }
  return items.map((p, i) => {
    const turn = pos[i] - p.a, k = Math.max(1, Math.ceil(Math.abs(turn) / 3)); let d = `M${f1(X(p.a, rDot))} ${f1(Y(p.a, rDot))}`;
    for (let q = 0; q <= k; q++) { const a = p.a + turn * q / k, r = rOut + (rLab - 4 - rOut) * q / k; d += ` L${f1(X(a, r))} ${f1(Y(a, r))}`; } // a long way round follows the ring, so it cannot cut back through the dots
    // free: how far a round target on the name may reach before it touches another name
    const free = Math.min(...box.map((b, j) => j === i ? Infinity : Math.hypot(Math.max(0, Math.abs(b.x - box[i].x) - size[j][0]), Math.max(0, Math.abs(b.y - box[i].y) - size[j][1]))));
    return { x: box[i].x, y: box[i].y, d, free };
  });
}
function starsRing(L, X, Y) {
  const fromTrop = starsFrame(L); if (!fromTrop) return '';
  let s = '<g>'; const SL = (k, i) => S.sel && S.sel.kind === k && S.sel.i === i ? ' stroke="var(--text)" stroke-width="2.2"' : '';
  const alfOn = !!S.alfonsine, { nk0, nk1, kn0, kn1, m0, m1, c0, c1, rDot, rLab } = starRadii(alfOn);
  for (let i = 0; i < 27; i++) {
    const a0 = sidFrame(i * 40 / 3, L), a1 = a0 + 40 / 3, g = ganaOf(i), gn = g === 'Manushya' ? 'Manushya, human' : g;
    const fill = g === 'Rakshasa' ? 'var(--violet)' : g === 'Deva' ? 'var(--gold)' : 'var(--faint)', op = g === 'Rakshasa' ? 1 : .45;
    const nmid = a0 + 20 / 3, nlk = ` data-mansidx="${mansOfNak(i)}" data-mx="${f1(X(nmid, (nk0 + nk1) / 2))}" data-my="${f1(Y(nmid, (nk0 + nk1) / 2))}" aria-label="Nakshatra ${i + 1}, ${esc(E.NAK[i])}, ${esc(NAK_GLOSS[i])}, gana ${gn}, yoni ${YONI[i]}"`;
    s += `<path data-ring="nak:${i}" role="button" tabindex="0"${nlk} style="cursor:pointer" d="${sector(X, Y, a0, a1, nk0, nk1)}" fill="${fill}" opacity="${op}" stroke="var(--bg)" stroke-width=".8"${SL('nak', i)}><title>${esc(E.NAK[i])} · ${esc(NAK_GLOSS[i])} · ${gn} · yoni: ${YONI[i]}</title></path>`;
    s += nakLabel(X, Y, i, nmid, nk0, nk1, g === 'Rakshasa' ? 'var(--bg)' : 'var(--text)');
  }
  [0, 120, 240].forEach((k, j) => { const a = sidFrame(k, L); s += `<path data-ring="knot:${j}" role="button" tabindex="0" style="cursor:pointer" d="${sector(X, Y, a - 10 / 3, a + 10 / 3, kn0 - 1, kn1 + 1)}" fill="var(--rose)" opacity=".9"${SL('knot', j)}><title>Karma knot (gandanta): where a water sign gives way to a fire sign</title></path>`; });
  const own = isComposite(L) ? L.inner.filter(p => STAR_IDS.includes(p.id)) : STAR_IDS.filter(id => NAT[id] && !(tu() && ['asc', 'mc'].includes(id))).map(id => ({ id, trop: NAT[id].trop, sid: NAT[id].sid }));
  const moon = own.find(p => p.id === 'moon'), moonM = moon ? mansionOf(moon.trop, L) : -1;
  for (let i = 0; i < 28; i++) {
    const a0 = fromTrop(mansToTrop(i * 360 / 28, L)), a1 = a0 + 360 / 28, mid = a0 + 180 / 28, on = i === moonM;
    const held = own.filter(p => mansionOf(p.trop, L) === i).map(p => nm(p.id)), star = nakOfMans(i) < 0 ? 'Abhijit' : esc(E.NAK[nakOfMans(i)]);
    const lk = ` data-mansidx="${i}" data-mx="${f1(X(mid, (m0 + m1) / 2))}" data-my="${f1(Y(mid, (m0 + m1) / 2))}" aria-label="Lunar mansion ${i + 1}, ${esc(MANSIONS[i])}, Arabic ${esc(MANAZIL[i][0])}, ${esc(MANS_GLOSS[i])}, Vedic star ${star}${held.length ? ', holds ' + esc(held.join(', ')) : ''}"`;
    s += `<path data-ring="mans:${i}" role="button" tabindex="0"${lk} style="cursor:pointer" d="${sector(X, Y, a0, a1, m0, m1)}" fill="${on ? 'var(--blue)' : i % 2 ? 'var(--line2)' : 'var(--panel2)'}" stroke="var(--line)" stroke-width=".6"${SL('mans', i)}><title>Mansion ${i + 1}, ${MANSIONS[i]} · ${esc(MANAZIL[i][0])} · ${esc(MANS_GLOSS[i])} · Vedic star: ${star}${held.length ? ' · ' + esc(held.join(', ')) : ''}</title></path>`;
    s += mansLabel(X, Y, i, mid, m0, m1, on ? 'var(--bg)' : 'var(--text)');
  }
  if (alfOn) {
    const rMid = (c0 + c1) / 2;
    ALF_CONST_NOW.filter(c => c.z === 'Z').forEach((c, zi) => {
      const a0 = fromTrop(c.s0), span = E.norm(c.s1 - c.s0), a1 = a0 + span, mid = a0 + span / 2;
      const pid = 'acarc' + zi;
      const up = Y(mid, rMid) < 360;
      const p0x = X(a0, rMid), p0y = Y(a0, rMid), p1x = X(a1, rMid), p1y = Y(a1, rMid);
      s += `<path data-ring="const:${c.idx}" role="button" tabindex="0" style="cursor:pointer" d="${sector(X, Y, a0, a1, c0, c1)}" fill="${zi % 2 ? 'color-mix(in srgb, var(--gold) 11%, var(--panel2))' : 'color-mix(in srgb, var(--blue) 9%, var(--panel))'}" stroke="var(--line2)" stroke-width=".7"${SL('const', c.idx)}><title>${esc(c.n)} (${esc(c.a)}) · ${esc(c.nt)} · ${posShort(c.s0)} to ${posShort(c.s1)}</title></path>`;
      s += `<path id="${pid}" d="${up ? `M${f1(p1x)} ${f1(p1y)} A${rMid} ${rMid} 0 0 1 ${f1(p0x)} ${f1(p0y)}` : `M${f1(p0x)} ${f1(p0y)} A${rMid} ${rMid} 0 0 0 ${f1(p1x)} ${f1(p1y)}`}" fill="none" pointer-events="none"/>`;
      s += `<text font-size="7.6" font-family="var(--mono)" font-weight="600" fill="var(--gold)" pointer-events="none" dy="2.5"><textPath href="#${pid}" startOffset="50%" text-anchor="middle">${esc(c.n.toUpperCase())}</textPath></text>`;
    });
  }
  // the chart's points: short ticks just outside the edges of both rings, so that no line runs through a name
  own.forEach(pt => { const a = fromTrop(pt.trop), rak = ganaOf(E.nak(pt.sid).i) === 'Rakshasa'; [[nk0 - 4, nk0], [nk1, m0], [m1, alfOn ? c0 : m1 + 4]].forEach(([p, q]) => { s += `<line x1="${f1(X(a, p))}" y1="${f1(Y(a, p))}" x2="${f1(X(a, q))}" y2="${f1(Y(a, q))}" stroke="${rak ? 'var(--gold)' : 'var(--text)'}" stroke-width="2" pointer-events="none"/>`; }); });
  s += `<circle cx="360" cy="360" r="${rDot}" fill="none" stroke="var(--line)" stroke-dasharray="2 4" pointer-events="none"/>`;
  if (!alfOn) {
    // Original 15 Behenian stars
    const items = BEHEN_NOW.map(([n, l], idx) => ({ n, l, idx, a: fromTrop(l), hit: STAR_HITS.find(h => h[0] === n) })).sort((p, q) => p.a - q.a);
    const labs = starLabels(items.map(p => ({ a: p.a, t: `✶ ${p.n}`, fs: 11 })), X, Y, rDot, rLab);
    items.forEach((p, i) => {
      const col = p.hit ? 'var(--rose)' : 'var(--blue)', lab = labs[i];
      const tip = p.hit ? `${p.n} · within 1.5° of ${p.hit[2].map(h => nm(h[0]) + ' (' + orbFmt(h[1]) + ')').join(', ')}` : p.n;
      const sel_ = S.sel && S.sel.kind === 'star' && S.sel.i === p.idx;
      s += `<g data-ring="star:${p.idx}" role="button" tabindex="0" style="cursor:pointer"><title>${esc(tip)}</title>${sel_ ? `<circle cx="${f1(X(p.a, rDot))}" cy="${f1(Y(p.a, rDot))}" r="8" fill="none" stroke="var(--text)" stroke-width="1.6"/>` : ''}<circle cx="${f1(lab.x)}" cy="${f1(lab.y)}" r="${f1(Math.min(14, lab.free))}" fill="transparent"/><path d="${lab.d}" fill="none" stroke="${col}" stroke-width=".7" stroke-linejoin="round"/><circle cx="${f1(X(p.a, rDot))}" cy="${f1(Y(p.a, rDot))}" r="3.6" fill="${col}"/><text text-rendering="geometricPrecision" x="${f1(lab.x)}" y="${f1(lab.y)}" font-size="11" font-family="var(--sans)" font-weight="${p.hit ? 700 : 400}" fill="${col}" text-anchor="middle" dominant-baseline="central">✶ ${esc(p.n)}</text></g>`;
    });
  } else {
    // Alfonsine Tables star ring: all 127 stars plotted as clickable dots; hits + major classical stars labeled
    const hitMap = new Map(ALF_HITS.map(h => [h.st.idx, h.hits]));
    const timMap = new Map(alfLayerHits(L).map(h => [h.st.idx, h.hits]));
    const labeled = [], dotsOnly = [];
    ALF_NOW.forEach(st => {
      const a = fromTrop(st.lon), nh = hitMap.get(st.idx), th = timMap.get(st.idx);
      const item = { st, a, nh, th };
      if (nh || th || st.w) labeled.push(item); else dotsOnly.push(item);
    });
    // Subtle clickable dots for secondary catalog stars
    dotsOnly.forEach(p => {
      const cn = ALF_CONST[p.st.c][0], sel_ = S.sel && S.sel.kind === 'alf' && S.sel.i === p.st.idx;
      const tip = `${p.st.n} (${p.st.a}) · ${cn} · ${p.st.p} · ${p.st.nt} · ${posShort(p.st.lon)}`;
      s += `<g data-ring="alf:${p.st.idx}" data-at="${f1(p.a)}" role="button" tabindex="0" style="cursor:pointer"><title>${esc(tip)}</title><circle cx="${f1(X(p.a, rDot))}" cy="${f1(Y(p.a, rDot))}" r="6.5" fill="transparent"/>${sel_ ? `<circle cx="${f1(X(p.a, rDot))}" cy="${f1(Y(p.a, rDot))}" r="7.5" fill="none" stroke="var(--text)" stroke-width="1.6"/>` : ''}<circle cx="${f1(X(p.a, rDot))}" cy="${f1(Y(p.a, rDot))}" r="${sel_ ? 3.8 : 2.3}" fill="var(--muted)" opacity="${sel_ ? 1 : .6}"/></g>`;
    });
    // Labeled major & chart-hit Alfonsine stars
    labeled.sort((p, q) => p.a - q.a);
    const labs = starLabels(labeled.map(p => ({ a: p.a, t: `${p.st.bh ? '✶' : '✦'} ${p.st.n}`, fs: p.nh || p.th ? 10.5 : 9.5 })), X, Y, rDot, rLab);
    labeled.forEach((p, i) => {
      const col = p.nh ? 'var(--rose)' : p.th ? 'var(--gold)' : 'var(--blue)';
      const lab = labs[i];
      const cn = ALF_CONST[p.st.c][0];
      let tip = `${p.st.n} (${p.st.a}) · ${cn} · ${p.st.p} · ${p.st.nt}`;
      if (p.nh) tip += ` · natal: ${p.nh.map(h => nm(h[0]) + ' (' + orbFmt(h[1]) + ')').join(', ')}`;
      if (p.th) tip += ` · active: ${p.th.map(h => (h[0].name || nm(h[0].id)) + ' (' + orbFmt(h[1]) + ')').join(', ')}`;
      const sel_ = S.sel && S.sel.kind === 'alf' && S.sel.i === p.st.idx;
      s += `<g data-ring="alf:${p.st.idx}" data-at="${f1(p.a)}" role="button" tabindex="0" style="cursor:pointer"><title>${esc(tip)}</title>${sel_ ? `<circle cx="${f1(X(p.a, rDot))}" cy="${f1(Y(p.a, rDot))}" r="8" fill="none" stroke="var(--text)" stroke-width="1.6"/>` : ''}<circle cx="${f1(lab.x)}" cy="${f1(lab.y)}" r="${f1(Math.min(11, lab.free))}" fill="transparent"/><path d="${lab.d}" fill="none" stroke-linejoin="round" stroke="${col}" stroke-width="${p.nh || p.th ? .95 : .65}" opacity="${p.nh || p.th ? .95 : .7}"/><circle cx="${f1(X(p.a, rDot))}" cy="${f1(Y(p.a, rDot))}" r="${p.nh || p.th ? 3.8 : 3.0}" fill="${col}"/><text text-rendering="geometricPrecision" x="${f1(lab.x)}" y="${f1(lab.y)}" font-size="${p.nh || p.th ? 10.5 : 9.5}" font-family="var(--sans)" font-weight="${p.nh || p.th ? 700 : 400}" fill="${col}" text-anchor="middle" dominant-baseline="central">${p.st.bh ? '✶' : '✦'} ${esc(p.st.n)}</text></g>`;
    });
  }
  return s + '</g>';
}
// ---------- ring data: nakshatras, knots, mansions, Behenian stars, and their readings ----------
const NAK_INFO = [['the Ashvins, the divine horsemen and healers', 'a horse\'s head'], ['Yama, lord of death', 'the yoni, the womb'], ['Agni, fire', 'a razor or flame'], ['Brahma (Prajapati), the creator', 'an ox-cart'], ['Soma, the Moon', 'a deer\'s head'], ['Rudra, the storm', 'a teardrop'], ['Aditi, mother of the gods', 'a quiver of arrows'], ['Brihaspati, the gods\' teacher', 'a cow\'s udder'], ['the Nagas, the serpent people', 'a coiled serpent'], ['the Pitris, the ancestors', 'a throne'], ['Bhaga, delight and fortune', 'the front legs of a bed'], ['Aryaman, the patron of bonds', 'the back legs of a bed'], ['Savitr, the sun at rising', 'a hand'], ['Tvashtar (Vishvakarma), the divine smith', 'a bright jewel'], ['Vayu, the wind', 'a young shoot in the wind'], ['Indra and Agni', 'a triumphal arch'], ['Mitra, friendship', 'a lotus'], ['Indra, chief of the gods', 'an earring or talisman'], ['Nirriti, dissolution', 'a bundle of roots'], ['Apas, the waters', 'a fan'], ['the Vishvedevas, all the gods', 'an elephant\'s tusk'], ['Vishnu, the preserver', 'an ear'], ['the eight Vasus', 'a drum'], ['Varuna, lord of the waters', 'an empty circle, the hundred healers'], ['Aja Ekapada, the one-footed unborn', 'the front of a funeral bed'], ['Ahirbudhnya, the serpent of the depths', 'the back of a funeral bed'], ['Pushan, who brings souls home', 'a fish, or a drum']];
const NAK_READ = {};
const KNOT_INFO = [['Pisces into Aries', 'Revati into Ashvini'], ['Cancer into Leo', 'Ashlesha into Magha'], ['Scorpio into Sagittarius', 'Jyeshtha into Mula']];
const MANS_READ = {};
const STAR_INFO = { Algol: ['the head of Medusa, the demon star', 'Saturn and Jupiter', 'diamond', 'black hellebore'], Pleiades: ['the seven sisters (Alcyone)', 'the Moon and Mars', 'rock crystal', 'fennel'], Aldebaran: ['the eye of the Bull', 'Mars and Venus', 'ruby', 'milk thistle'], Capella: ['the She-Goat, who nursed Zeus', 'Jupiter and Saturn', 'sapphire', 'thyme'], Sirius: ['the Dog Star, the star of Isis', 'Venus', 'beryl', 'juniper'], Procyon: ['the Little Dog, rising before Sirius', 'Mercury and Mars', 'agate', 'water buttercup'], Regulus: ['the heart of the Lion, the royal star', 'Jupiter and Mars', 'garnet', 'mugwort'], Alkaid: ['the tail of the Great Bear', 'Venus and the Moon', 'lodestone', 'chicory'], Gienah: ['the wing of the Crow', 'Saturn and Mars', 'onyx', 'burdock'], Spica: ['the ear of wheat in the Virgin\'s hand', 'Venus and Mercury', 'emerald', 'sage'], Arcturus: ['the Bear-Guard', 'Mars and Jupiter', 'jasper', 'plantain'], Alphecca: ['the jewel of the Northern Crown', 'Venus and Mars', 'topaz', 'rosemary'], Antares: ['the heart of the Scorpion', 'Venus and Jupiter', 'sardonyx', 'birthwort'], Vega: ['the falling Vulture, the Lyre', 'Mercury and Venus', 'chrysolite', 'winter savory'], 'Deneb Algedi': ['the tail of the Goat', 'Saturn and Mercury', 'chalcedony', 'marjoram'] };
const STAR_READ = {};
const STAR_NOTE = { Gienah: 'Agrippa names this star the wing of the Crow; this page takes it as Gienah (γ Corvi). Some modern lists use Algorab (δ Corvi), 2°43′ further on.' };
function ringCard(sel, L) {
  const kv = rows => `<div class="tw"><table><tbody>${rows.map(r => `<tr><td class="muted">${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</tbody></table></div>`;
  if (sel.kind === 'decan') return decanCard(sel.i, L);
  if (sel.kind === 'prof') return profCard(L);
  if (sel.kind === 'cr') return cringCard(sel.i, L);
  const comp = L && isComposite(L), cap = comp ? jointCap(L) : '', who = comp ? jointNoun(L) : 'birth chart';
  const pts = comp ? L.inner.filter(p => STAR_IDS.includes(p.id)) : STAR_IDS.filter(id => NAT[id] && !(tu() && ['asc', 'mc'].includes(id))).map(id => Object.assign({ id }, NAT[id]));
  const inPts = test => pts.filter(test).map(p => `${esc(nm(p.id))} (${posShort(p.trop)})`);
  const ptsLab = comp ? `${cap} points here` : 'Points here';
  if (sel.kind === 'nak') {
    const i = sel.i, g = ganaOf(i), held = pts.filter(p => E.nak(p.sid).i === i).map(p => `${esc(nm(p.id))} (${p.id === 'moon' && (comp ? noonMoon(L) : tu()) ? 'pada unknown' : `pada ${E.nak(p.sid).pada}`})`);
    let h = kv([['Nakshatra', `${i + 1} of 27`], ['Span (sidereal)', nakSpanRange(i)], ['Deity', esc(fmtNakDeity(E.NAK[i], NAK_INFO[i][0]))], ['Symbol', esc(NAK_INFO[i][1])], ['Lord', esc(E.NAK_LORD[i % 9])], ['Gana', g === 'Manushya' ? 'Manushya, the human' : g === 'Rakshasa' ? 'Rakshasa, the night-walkers\'' : 'Deva, the gods\''], ['Yoni', esc(YONI[i])], [ptsLab, held.join(', ') || 'none']]);
    h += `<p>${esc(NAK_READ[i] || (held.length ? `${held.length > 1 ? 'These points stand' : 'This point stands'} in a ${g === 'Manushya' ? 'human' : g} star.` : `No main point of the ${who} stands in this star.`))}</p>`;
    h += starStoryCard(i, { compact: true });
    h += kv(nakMansRows(i, L)) + NAKMANS_METHOD();
    return box(`<span class="g blue">✶</span> ${esc(E.NAK[i])}`, h);
  }
  if (sel.kind === 'knot') {
    const k = KNOT_INFO[sel.i], held = inPts(p => E.gandanta(p.sid) && Math.floor(E.norm(p.sid + 10 / 3) / 120) % 3 === sel.i);
    return box(`<span class="g rose">∞</span> Karma knot: ${esc(k[0])}`, kv([['Where', `The last 3°20′ of the water sign and the first 3°20′ of the fire sign (sidereal), ${esc(k[1])}`], [ptsLab, held.join(', ') || 'none']]) + `<p>A gandanta, a knot between water and fire, is a threshold where prior-life lineage and raw spiritual pressure cut directly into the chart.</p>`);
  }
  if (sel.kind === 'mans') {
    const i = sel.i, held = inPts(p => mansionOf(p.trop, L) === i);
    const msg = MANS_READ[i] || (held.length ? `${held.length > 1 ? (comp ? `${cap} points stand` : 'Birth-chart points stand') : (comp ? `A ${who} point stands` : 'A birth-chart point stands')} in Mansion ${i + 1} (${MANSIONS[i]}).` : `No main point of the ${who} stands in this mansion.`);
    return box(`<span class="g blue">☾</span> Mansion ${i + 1}: ${esc(MANSIONS[i])}`, kv(mansLinkRows(i).concat([['Span', mansSpan(i, L)]], mansNakRows(i), [[ptsLab, held.join(', ') || 'none'], ['Links', `<button type="button" class="linkbtn" data-mansrow="${i}">Row ${i + 1} in the mansions table${inAdvanced()}</button>`]])) + `<p>${esc(msg)}</p>` + MANS_METHOD() + NAKMANS_METHOD());
  }
  if (sel.kind === 'star') {
    const [n, l] = BEHEN_NOW[sel.i], inf = STAR_INFO[n] || [], near = pts.filter(p => E.sep(l, p.trop) <= 5).map(p => [p.id, E.sep(l, p.trop)]).sort((a, b) => a[1] - b[1]);
    const tight = near.filter(x => x[1] <= 1.5);
    const msg = STAR_READ[n] || (tight.length ? `Conjunct within 1.5°: ${tight.map(x => `${nm(x[0])} (${orbFmt(x[1])})`).join(', ')}.` : `No main point of the ${who} stands within 1.5° of this star.`);
    const alfMatch = ALF_NOW.find(x => x.n === n);
    return box(`<span class="g ${tight.length ? 'rose' : 'blue'}">✶</span> ${esc(n)}`, kv([['Star', esc(inf[0] || '')], [comp ? 'Star position (at the active chart\'s birth)' : 'Position at birth', posShort(l)], ['Nature', esc(inf[1] || '')], ['Stone', esc(inf[2] || '')], ['Plant', esc(inf[3] || '')], alfMatch ? ['Constellation', `<a href="#" data-ring="const:${alfMatch.c}">${esc(ALF_CONST[alfMatch.c][0])}</a> (${esc(alfMatch.p)})`] : null, [comp ? `${cap} within 5°` : 'Within 5° of', near.map(x => `${esc(nm(x[0]))} (${orbFmt(x[1])})`).join(', ') || 'no main point']].filter(Boolean)) + `<p>${esc(msg)}</p>${STAR_NOTE[n] ? `<p class="tiny">${esc(STAR_NOTE[n])}</p>` : ''}<p class="tiny">The fifteen Behenian stars, their stones and plants follow Agrippa, Three Books of Occult Philosophy, I.32.</p>`);
  }
  if (sel.kind === 'alf') {
    const st = ALF_NOW[sel.i]; if (!st) return '';
    const con = ALF_CONST_NOW[st.c];
    const near = pts.filter(p => E.sep(st.lon, p.trop) <= 5).map(p => [p.id, E.sep(st.lon, p.trop)]).sort((a, b) => a[1] - b[1]);
    const tight = near.filter(x => x[1] <= 1.5);
    const active = alfLayerHits(L).find(h => h.st.idx === st.idx);
    const bInf = st.bh ? (STAR_INFO[st.n] || null) : null;
    const rows = [
      ['Alfonsine title', `${esc(st.a)} <span class="mono tiny muted">(${esc(st.by)})</span>`],
      ['Constellation', `<a href="#" data-ring="const:${con.idx}">${esc(con.n)}</a> <span class="tiny muted">· ${ALF_ZONE[con.z]} (${esc(con.a)})</span>`],
      ['Body part', esc(st.p)],
      [comp ? 'Star position (at the active chart\'s birth)' : 'Position at birth', `${pos(st.lon)} <span class="tiny muted">(sidereal ${posShort(st.sid)})</span>`],
      ['Latitude & mag', `${st.b >= 0 ? '+' : ''}${st.b.toFixed(2)}° · mag ${st.m.toFixed(1)}`],
      ['Ptolemaic nature', esc(st.nt)],
      bInf ? ['Behenian stone & plant', `${esc(bInf[2])} · ${esc(bInf[3])} <span class="pill s">Behenian</span>`] : null,
      [comp ? `${cap} within 5°` : 'Natal within 5°', near.map(x => `${x[1] <= 1.5 ? '<strong class="rose">' + esc(nm(x[0])) + '</strong>' : esc(nm(x[0]))} (${orbFmt(x[1])})`).join(', ') || 'no main point'],
      active ? ['Active layer (≤ 1°)', active.hits.map(x => `<strong class="gold">${esc(x[0].name || nm(x[0].id))}</strong> (${orbFmt(x[1])})`).join(', ')] : null
    ].filter(Boolean);
    const msg = tight.length ? `Conjunct within 1.5° of ${comp ? jointWord(L) : 'natal'} ${tight.map(x => `${nm(x[0])} (${orbFmt(x[1])})`).join(', ')}.` : `No main point of the ${who} stands within 1.5° of this star.`;
    return box(`<span class="g ${tight.length ? 'rose' : 'blue'}">${st.bh ? '✶' : '✦'}</span> ${esc(st.n)}`, kv(rows) + `<p>${esc(msg)}</p>${STAR_NOTE[st.n] ? `<p class="tiny">${esc(STAR_NOTE[st.n])}</p>` : ''}<p class="tiny">Alfonsine / Ptolemaic star taxonomy and temperaments mapped to accurate J2000 coordinates precessed to the ${comp ? 'active chart\'s ' : ''}birth epoch (50.29″/yr).</p>`);
  }
  if (sel.kind === 'const') {
    const con = ALF_CONST_NOW[sel.i]; if (!con) return '';
    const stars = ALF_NOW.filter(st => st.c === con.idx).sort((a, b) => a.lon - b.lon);
    const inLon = pts.filter(p => inSpan(p.trop, con.s0, con.s1)).map(p => `${esc(nm(p.id))} (${posShort(p.trop)})`);
    const hitMap = comp
      ? new Map(stars.map(st => [st.idx, pts.filter(p => E.sep(st.lon, p.trop) <= 1.5).map(p => [p.id, E.sep(st.lon, p.trop)]).sort((a, b) => a[1] - b[1])]).filter(([, h]) => h.length))
      : new Map(ALF_HITS.map(h => [h.st.idx, h.hits]));
    const rows = [
      ['Alfonsine title', esc(con.a)],
      ['Celestial zone', `${ALF_ZONE[con.z]} (48 classical constellations)`],
      [comp ? 'Ecliptic span (at the active chart\'s birth)' : 'Ecliptic span (birth)', `${posShort(con.s0)} to ${posShort(con.s1)}`],
      ['Ptolemaic nature', esc(con.nt)],
      [comp ? `${cap} points in span` : 'Natal points in span', inLon.join(', ') || 'none']
    ];
    const sRows = stars.map((st, i) => {
      const nh = hitMap.get(st.idx);
      return tr([
        `<span class="g ${nh ? 'rose' : 'blue'}">${st.bh ? '✶' : '✦'}</span> <strong>${esc(st.n)}</strong><br><span class="tiny muted">${esc(st.by)} · ${esc(st.a)}</span>`,
        esc(st.p),
        `${posShort(st.lon)}<br><span class="tiny muted">lat ${st.b >= 0 ? '+' : ''}${st.b.toFixed(1)}°</span>`,
        esc(st.nt) + (nh ? `<br><span class="pill vs">${esc(nh.map(h => nm(h[0]) + ' ' + orbFmt(h[1])).join(', '))}</span>` : '')
      ], `class="click" tabindex="${i === 0 ? '0' : '-1'}" aria-describedby="kb-hint" data-ring="alf:${st.idx}"`);
    });
    return box(`<span class="g gold">✦</span> ${esc(con.n)}`, `<p class="lead">${esc(con.d)}</p>` + kv(rows) + `<h4>Cataloged Alfonsine stars in ${esc(con.n)} (${stars.length})</h4>` + table(['Star', 'Body part', 'Position', 'Nature / hits'], sRows));
  }
  return '';
}
function MANSIONS_I(i) { return MANS_INFO[i][0]; }
function starsPaneBox(L) {
  const by = g => STAR_IDS.filter(id => NAT[id] && ganaOf(E.nak(NAT[id].sid).i) === g).map(nm);
  const knots = STAR_IDS.filter(id => NAT[id] && E.gandanta(NAT[id].sid)).map(nm);
  const yon = ['moon', 'asc', 'sun'].map(id => `${nm(id)}: ${E.nak(NAT[id].sid).name}, the ${YONI[E.nak(NAT[id].sid).i]}`);
  const mm = mansionOf(NAT.moon.trop);
  let h = `<p class="lead">The nakshatras by gana, the karma knots, the twenty-eight mansions of the Moon with their Arabic and Latin names, and the fifteen Behenian stars, drawn around the wheel when highlighted. Click any segment, mansion or star for its card in the Inspector.</p>`;
  h += `<div class="lg" style="margin:4px 0 8px"><span class="tiny"><span style="display:inline-block;width:10px;height:10px;background:var(--violet);vertical-align:middle"></span> Rakshasa &nbsp; <span style="display:inline-block;width:10px;height:10px;background:var(--gold);opacity:.45;vertical-align:middle"></span> Deva &nbsp; <span style="display:inline-block;width:10px;height:10px;background:var(--faint);opacity:.6;vertical-align:middle"></span> human &nbsp; <span style="display:inline-block;width:10px;height:10px;background:var(--rose);vertical-align:middle"></span> knot &nbsp; <span style="display:inline-block;width:10px;height:10px;background:var(--blue);vertical-align:middle"></span> the Moon's mansion</span></div>`;
  h += ul([
    `<strong>Rakshasa stars, the night-walkers':</strong> ${by('Rakshasa').join(', ')}.`,
    `<strong>Deva stars:</strong> ${by('Deva').join(', ')}. <strong>Human stars:</strong> ${by('Manushya').join(', ')}.`,
    `<strong>In the karma knots:</strong> ${knots.join(', ') || 'none'}.`,
    `<strong>The animals:</strong> ${yon.join('; ')}.`,
    `<strong>The Moon's mansion:</strong> ${mm + 1}, ${MANSIONS[mm]}, ${MANS_INFO[mm][0]}.`,
    `<strong>Behenian stars on the chart:</strong> ${STAR_HITS.map(h => `${h[0]} with ${h[2].map(x => nm(x[0]) + ' (' + orbFmt(x[1]) + ')').join(', ')}`).join('; ') || 'none'}.`,
    `<strong>Alfonsine catalog hits (≤ 1.5°):</strong> ${ALF_HITS.length ? `<ul>${ALF_HITS.map(h => `<li><a href="#" data-ring="alf:${h.st.idx}">${esc(h.st.n)}</a> (${esc(ALF_CONST[h.st.c][0])}) with ${h.hits.map(x => esc(nm(x[0])) + ' ' + orbFmt(x[1])).join(', ')}</li>`).join('')}</ul>` : 'none.'}`
  ]);
  h += `<p class="small"><button type="button" class="chip ${S.alfonsine ? 'on' : ''}" data-act="toggle-alf">${S.alfonsine ? 'Alfonsine ring on' : 'Show Alfonsine stars & constellations on wheel'}</button> <button type="button" class="chip" data-tab="alfonsine">Open Alfonsine catalog (${ALF_STARS.length} stars · 48 constellations)</button></p>`;
  return h;
}
function serpentBody(ax, ay, bx, by, cx, cy) { // head at a (Rahu), tail at b (Ketu)
  const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy);
  let pts = [];
  if (len < 70) { // coiled: the nodes share a sign
    const mx = (ax + bx) / 2, my = (ay + by) / 2, N = 90;
    for (let i = 0; i <= N; i++) { const t = i / N, th = t * Math.PI * 5, rad = 34 - 26 * t; pts.push([mx + rad * Math.cos(th), my + rad * Math.sin(th)]); }
    pts.reverse();
  } else {
    const ux = dx / len, uy = dy / len, nx = -uy, ny = ux, N = 80;
    for (let i = 0; i <= N; i++) { const t = i / N, amp = Math.min(30, len * .09) * Math.pow(Math.sin(Math.PI * t), .7), w = amp * Math.sin(2 * Math.PI * 1.75 * t); pts.push([ax + dx * t + nx * w, ay + dy * t + ny * w]); }
  }
  // outline polygon tapering from head to tail
  const L_ = [], Rr = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty) || 1, t = i / (pts.length - 1);
    const w = 1 + 5.5 * Math.pow(1 - t, .6) * Math.min(1, t * 12 + .4);
    L_.push([pts[i][0] - ty / tl * w, pts[i][1] + tx / tl * w]); Rr.push([pts[i][0] + ty / tl * w, pts[i][1] - tx / tl * w]);
  }
  const poly = L_.concat(Rr.reverse()).map(p => f1(p[0]) + ' ' + f1(p[1])).join(' L');
  const spine = pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join(' L');
  const h0 = pts[0], h1 = pts[3], hx = h0[0] - h1[0], hy = h0[1] - h1[1], hl = Math.hypot(hx, hy) || 1, ang = Math.atan2(hy, hx) * 180 / Math.PI;
  let s = `<g pointer-events="none">`;
  s += `<path d="M${spine}" fill="none" stroke="var(--teal)" stroke-width="16" opacity=".10" stroke-linecap="round"/>`;
  s += `<path d="M${poly} Z" fill="url(#serpGrad)" opacity=".92"/>`;
  s += `<path class="slither" d="M${spine}" fill="none" stroke="var(--bg)" stroke-width="1.6" stroke-dasharray="2 5" opacity=".75"/>`;
  s += `<g transform="translate(${f1(h0[0] + hx / hl * 4)} ${f1(h0[1] + hy / hl * 4)}) rotate(${ang.toFixed(1)})"><path d="M11 0 l6 -2.5 M11 0 l6 2.5" stroke="var(--rose)" stroke-width="1.1" fill="none"/><ellipse cx="0" cy="0" rx="10" ry="7" fill="var(--teal)"/><circle cx="3.5" cy="-3" r="1.6" fill="var(--bg)"/><circle cx="3.5" cy="3" r="1.6" fill="var(--bg)"/></g>`;
  return s + `</g>`;
}
const SERP_DEFS = `<defs><linearGradient id="serpGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--teal)"/><stop offset=".55" stop-color="var(--violet)"/><stop offset="1" stop-color="var(--gold)"/></linearGradient></defs>`;
function wheelSVG(L) {
  const W = 720, cx = 360, cy = 360, bi = !!L.outer;
  const rZo = 350, rZi = 308, rDiv = 252;
  const outerTracks = [288, 264], innerTracks = bi ? [230, 206, 182] : [284, 258, 232], rHn = bi ? 160 : 208, rAsp = bi ? 146 : 192;
  const asc = L.asc == null ? 0 : L.asc;
  const ang = lon => (180 + (lon - asc)) * Math.PI / 180;
  const X = (lon, r) => cx + r * Math.cos(ang(lon)), Y = (lon, r) => cy - r * Math.sin(ang(lon));
  const FA = figActive(L); let T = threadIds(); if (FA) T = { any: true, set: new Set(FA.ids), on: [] }; const STW = S.threads.stars && starsFrame(L); const CRG = cringGeom(L, STW); const vbH = Math.max(STW ? starRadii(S.alfonsine).H : 360, CRG ? CRG.H : 0); let s = `<svg viewBox="${f1(360 - vbH)} ${f1(360 - vbH)} ${f1(2 * vbH)} ${f1(2 * vbH)}" role="group" aria-label="${esc(L.caption)}" xmlns="http://www.w3.org/2000/svg" style="font-family:var(--glyph)">`;
  s += SERP_DEFS;
  s += `<g pointer-events="none"><circle cx="${cx}" cy="${cy}" r="${rZo}" fill="var(--panel2)" stroke="var(--line2)"/><circle cx="${cx}" cy="${cy}" r="${rZi}" fill="var(--panel)" stroke="var(--line2)"/>`;
  for (let i = 0; i < 12; i++) {
    const a0 = i * 30, el = ELEM[i % 4];
    s += `<line x1="${f1(X(a0, rZi))}" y1="${f1(Y(a0, rZi))}" x2="${f1(X(a0, rZo))}" y2="${f1(Y(a0, rZo))}" stroke="var(--line2)"/>`;
    s += `<text x="${f1(X(a0 + 15, 327))}" y="${f1(Y(a0 + 15, 327))}" fill="var(--${el})" font-size="20" text-anchor="middle" dominant-baseline="central">${SG[i]}︎</text>`;
    for (let d = 5; d < 30; d += 5) s += `<line x1="${f1(X(a0 + d, rZi))}" y1="${f1(Y(a0 + d, rZi))}" x2="${f1(X(a0 + d, rZi + (d % 10 ? 4 : 7)))}" y2="${f1(Y(a0 + d, rZi + (d % 10 ? 4 : 7)))}" stroke="var(--faint)" stroke-width=".6"/>`;
  }
  if (bi) s += `<circle cx="${cx}" cy="${cy}" r="${rDiv}" fill="none" stroke="var(--line2)" stroke-dasharray="2 4"/>`;
  s += `</g>`;
  if (S.threads.serpent) s += serpentRing(L, X, Y, rZi, rZo);
  if (S.decans) s += decanRing(X, Y, rZo - 12, rZo);
  s += galPlaneTicks(L, X, Y, rZi, rZo);
  const PRF = L.name ? profInfo(L) : null; if (PRF) s += profRingSVG(X, Y, rZi, rZo, PRF);
  if (STW) s += starsRing(L, X, Y);
  if (CRG) s += cringSVG(L, X, Y, CRG);
  s += antisciaTicks(L, X, Y, rZi);
  // houses
  if (L.cusps) {
    L.cusps.forEach((c, i) => {
      const angle = !L.whole && (i === 0 || i === 3 || i === 6 || i === 9);
      s += `<line x1="${f1(X(c, rAsp))}" y1="${f1(Y(c, rAsp))}" x2="${f1(X(c, bi ? rDiv : rZi))}" y2="${f1(Y(c, bi ? rDiv : rZi))}" stroke="${angle ? 'var(--gold2)' : 'var(--line2)'}" stroke-width="${angle ? 1.6 : .8}" ${L.whole ? 'stroke-dasharray="3 4"' : ''} pointer-events="none"/>`;
      const nx = L.cusps[(i + 1) % 12], mid = E.norm(c + E.norm(nx - c) / 2);
      s += `<g class="hn" data-house="${i + 1}" role="button" tabindex="0" aria-label="House ${i + 1}" style="cursor:pointer"><circle cx="${f1(X(mid, rHn))}" cy="${f1(Y(mid, rHn))}" r="10" fill="transparent"/><text x="${f1(X(mid, rHn))}" y="${f1(Y(mid, rHn))}" fill="var(--muted)" font-size="11" font-family="var(--mono)" text-anchor="middle" dominant-baseline="central">${i + 1}</text></g>`;
    });
  }
  s += `<circle cx="${cx}" cy="${cy}" r="${rAsp}" fill="none" stroke="var(--line)" pointer-events="none"/>`;
  s += apsidalSkeletonSVG(L, X, Y, rAsp);
  // aspect lines
  const posOf = {}; const all = (L.inner || []).concat(L.outer || []); all.forEach(p => posOf[p.key] = p.lon);
  const natKey = id => (L.name === 'return') ? 'o:' + id : 'n:' + id;
  const sw = (a1, b1, type, op, a) => { const sel = a && S.sel && S.sel.kind === 'aspect' && S.sel.a && S.sel.a[0] === a.a && S.sel.a[1] === a.b; return `<line ${a ? `class="asp" data-asp='${esc(JSON.stringify([a.a, a.b, a.type]))}'` : ''} x1="${f1(X(a1, rAsp))}" y1="${f1(Y(a1, rAsp))}" x2="${f1(X(b1, rAsp))}" y2="${f1(Y(b1, rAsp))}" stroke="${ASP_COLOR[type] || 'var(--muted)'}" stroke-width="${sel ? 3 : 1.2}" opacity="${op}" style="cursor:pointer"/>`; };
  (L.name === 'return' ? (L.internal || []).slice(0, 14) : []).forEach(a => { s += sw(posOf[a.a], posOf[a.b], a.type, .5); });
  (L.aspects || []).slice(0, L.outer ? 18 : (LAYERS[L.name].n ? 80 : 40)).forEach(a => {
    let A1 = a.cross ? (posOf[a.a] != null ? posOf[a.a] : posOf['n:' + a.a]) : posOf['n:' + a.a], B1 = a.cross ? posOf[natKey(a.b)] : posOf['n:' + a.b];
    if (L.name === 'draconic') { A1 = posOf['n:' + a.a]; B1 = posOf['o:' + a.b]; }
    if (A1 == null || B1 == null) return;
    const hl = T.any && (T.set.has(a.aid || a.a) || T.set.has(a.b));
    s += sw(A1, B1, a.type, FA ? .06 : T.any ? (hl ? .95 : .1) : .68, a);
  });
  if (FA) s += figChordsSVG(FA, posOf, X, Y, rAsp);
  // the angles' letters, over the aspect lines and with a clear edge, so that no line runs through them
  if (L.cusps && !L.whole) { const lab = (lon, t) => `<text x="${f1(X(lon, rAsp - 13))}" y="${f1(Y(lon, rAsp - 13))}" fill="var(--gold)" font-size="9" font-family="var(--mono)" font-weight="700" stroke="var(--panel)" stroke-width="3.5" stroke-linejoin="round" paint-order="stroke" text-anchor="middle" dominant-baseline="central" pointer-events="none">${t}</text>`; s += lab(L.cusps[0], 'AC') + lab(L.cusps[9], 'MC') + lab(L.cusps[6], 'DC') + lab(L.cusps[3], 'IC'); }
  if (L.outer) s += angleLockSVG(L, X, Y, rAsp, rZo);
  // the serpent's body, from Rahu to Ketu of the chart's own serpent
  if (S.threads.serpent) {
    const ring = L.name === 'return' ? L.outer : L.inner;
    const ra = ring.find(p => p.id === 'node_true'), ke = ring.find(p => p.id === 'snode_true');
    if (ra && ke) s += serpentBody(X(ra.lon, rAsp - 8), Y(ra.lon, rAsp - 8), X(ke.lon, rAsp - 8), Y(ke.lon, rAsp - 8), cx, cy);
  }
  // points
  const cw = (q, html, r) => q.p.conv ? `<g class="convg">${html}${convDecor(q, X, Y, r)}</g>` : html;
  if (L.outer) layoutTracks(convMerge(L.outer), outerTracks, 25).forEach(q => { s += cw(q, pointDisc(q, L, true, X, Y, outerTracks[q.t], T, rZi, -1), outerTracks[q.t]); });
  layoutTracks(convMerge(L.inner), innerTracks, 25).forEach(q => { if (PRF && q.p.id === PRF.id) s += profLordHalo(q, X, Y, innerTracks[q.t]); s += lordRings(L, q, X, Y, innerTracks[q.t]); s += cw(q, pointDisc(q, L, false, X, Y, innerTracks[q.t], T, bi ? rDiv : rZi, -1), innerTracks[q.t]); });
  return s + `</svg>`;
}
// ---------- North Indian diamond ----------
function diamondSVG(L) {
  const Sz = 700, o = 10, W = 720, h = Sz / 2, q = Sz / 4;
  const P = { TL: [0, 0], TM: [h, 0], TR: [Sz, 0], ML: [0, h], C: [h, h], MR: [Sz, h], BL: [0, Sz], BM: [h, Sz], BR: [Sz, Sz], a: [q, q], b: [3 * q, q], c: [q, 3 * q], d: [3 * q, 3 * q] };
  const H = [['TM', 'b', 'C', 'a', 'C'], ['TL', 'TM', 'a', 'a'], ['TL', 'a', 'ML', 'a'], ['ML', 'a', 'C', 'c', 'C'], ['ML', 'c', 'BL', 'c'], ['BL', 'c', 'BM', 'c'], ['BM', 'c', 'C', 'd', 'C'], ['BM', 'd', 'BR', 'd'], ['BR', 'd', 'MR', 'd'], ['MR', 'd', 'C', 'b', 'C'], ['MR', 'b', 'TR', 'b'], ['TR', 'b', 'TM', 'b']];
  const ring = ['transits', 'progressed', 'solararc'].includes(L.name) ? L.outer : L.inner;
  const vedicFrame = L.name === 'sidereal' || !!LAYERS[L.name].n;
  const lagSign = lagnaSign(L);
  // no live path reaches here: chartView and the scrub/rectrng zoom-pane redraws hold the diamond note with the same (tu() || L.asc == null) guard — this placeholder is a backstop, and it says so instead of drawing Aries as house 1
  if (lagSign == null) { const [l1, t] = noLagnaText(L); return `<svg viewBox="0 0 ${W} ${W}" role="img" aria-label="North Indian chart: ${t} Use the wheel." xmlns="http://www.w3.org/2000/svg" style="font-family:var(--glyph)"><text x="${W / 2}" y="${W / 2 - 10}" text-anchor="middle" font-size="16" fill="var(--text)">${l1}</text><text x="${W / 2}" y="${W / 2 + 14}" text-anchor="middle" font-size="16" fill="var(--text)">Use the wheel.</text></svg>`; }
  const T = threadIds();
  const st = S.threads.serpent && S.station ? (C.SERPENT_STATIONS || []).find(x => x.num === S.station) : null;
  let s = `<svg viewBox="0 0 ${W} ${W}" role="group" aria-label="North Indian chart" xmlns="http://www.w3.org/2000/svg" style="font-family:var(--glyph)">${SERP_DEFS}<g transform="translate(${o} ${o})">`;
  s += `<rect x="0" y="0" width="${Sz}" height="${Sz}" fill="var(--panel)" stroke="var(--gold2)" stroke-width="1.5"/>`;
  H.forEach((hh, i) => {
    const verts = hh.slice(0, hh.length === 5 ? 4 : 3).map(k => P[k]), inner = P[hh[hh.length - 1]];
    const cen = [verts.reduce((m, v) => m + v[0], 0) / verts.length, verts.reduce((m, v) => m + v[1], 0) / verts.length];
    const sign = (lagSign + i) % 12, el = ELEM[sign % 4], house = i + 1;
    const selH = S.sel && S.sel.kind === 'house' && S.sel.n === house;
    s += `<polygon ${L.whole ? `class="hn" data-house="${house}" role="button" tabindex="0" aria-label="House ${house}"` : ''} points="${verts.map(v => v.join(',')).join(' ')}" fill="${selH ? 'color-mix(in srgb, var(--gold) 12%, var(--panel))' : i % 3 === 0 ? 'var(--panel2)' : 'var(--panel)'}" stroke="var(--gold2)" stroke-width="1" style="${L.whole ? 'cursor:pointer' : ''}"/>`;
    const lx = inner[0] + (cen[0] - inner[0]) * (hh.length === 5 ? .2 : .32), ly = inner[1] + (cen[1] - inner[1]) * (hh.length === 5 ? .2 : .32);
    s += `<text x="${f1(lx)}" y="${f1(ly)}" fill="var(--${el})" font-size="13" font-family="var(--mono)" font-weight="700" text-anchor="middle" dominant-baseline="central" pointer-events="none">${sign + 1}</text>`;
    s += `<text x="${f1(lx)}" y="${f1(ly + 14)}" fill="var(--${el})" font-size="11" text-anchor="middle" dominant-baseline="central" pointer-events="none">${SG[sign]}︎</text>`;
    const inHouse = ring.filter(p => p.id !== 'asc' && Math.floor(E.norm(p.lon) / 30) === sign);
    const per = hh.length === 5 ? 4 : 3, gapX = 34, gapY = 34, rows = Math.ceil(inHouse.length / per);
    // triangles: shift points from the centroid toward the wide side
    let ccx = cen[0], ccy = cen[1];
    if (hh.length === 4) { ccx = cen[0] + (cen[0] - inner[0]) * .12; ccy = cen[1] + (cen[1] - inner[1]) * .12; }
    if (house === 1) { s += `<text x="${h}" y="${q - 52}" fill="var(--gold)" font-size="10" font-family="var(--mono)" font-weight="700" text-anchor="middle" pointer-events="none">LAGNA · ${LAYERS[L.name].n ? SIGNS[lagSign].toUpperCase() : posShort(L.asc)}</text>`; ccy += 10; }
    const side = hh.length === 4 && [3, 5, 9, 11].includes(house);
    const block = inHouse.map((_, k) => {
      const row = Math.floor(k / per), inRow = Math.min(per, inHouse.length - row * per), col = k % per;
      const x = side ? ccx + (row - (rows - 1) / 2) * gapX : ccx + (col - (inRow - 1) / 2) * gapX, y = side ? ccy + (col - (inRow - 1) / 2) * gapY : ccy + (row - (rows - 1) / 2) * gapY;
      return [Math.max(16, Math.min(Sz - 16, x)), Math.max(16, Math.min(Sz - 16, y))];
    });
    const keep = [[lx - 9, ly - 8, 18, 30]].concat(house === 1 ? [[h - (LAYERS[L.name].n ? 60 : 85), q - 61, LAYERS[L.name].n ? 120 : 170, 12]] : []);
    const spots = inHouse.length ? cellSpots(verts, block, keep) : null;
    inHouse.forEach((p, k) => {
      const [x, y] = spots.at[k], z = spots.k;
      const dim = T.any && !T.set.has(p.id), selected = S.sel && S.sel.kind === 'point' && S.sel.key === p.key, colr = ptColor(p, L, false);
      const g = GLYPH[p.id] || '•', isTxt = g.length > 1;
      s += `<g class="pt" role="button" tabindex="0"${convAria(p)} data-key="${p.key}" data-id="${p.id}" style="cursor:pointer" opacity="${dim ? .3 : 1}"${z < 1 ? ` transform="translate(${f1(x * (1 - z))} ${f1(y * (1 - z))}) scale(${z.toFixed(2)})"` : ''}><title>${esc(p.name || nm(p.id))} ${posShort(p.lon)}${esc(ptLensTip(p))}</title>`;
      if (st && st.bodyIds.includes(p.id)) s += `<circle class="pulse" cx="${f1(x)}" cy="${f1(y)}" r="17" fill="none" stroke="var(--teal)" stroke-width="2.2"/>`;
      if (T.any && T.set.has(p.id)) { T.on.filter(t => THREADS[t].ids.includes(p.id)).forEach((tc, i) => { s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="15" fill="none" stroke="var(--${tc === 'lilith' ? 'rose' : tc === 'serpent' ? 'teal' : 'violet'})" stroke-width="1.8"/>`; }); }
      s += `<circle class="hit" cx="${f1(x)}" cy="${f1(y)}" r="12.5" fill="${selected ? 'color-mix(in srgb, var(--gold) 28%, var(--panel))' : 'var(--panel)'}" stroke="${selected ? 'var(--gold)' : colr}" stroke-width="${selected ? 2 : 1.1}"/>`;
      s += `<text x="${f1(x)}" y="${f1(y + .5)}" fill="${colr}" font-size="${isTxt ? 9 : 14}" ${isTxt ? 'font-family="var(--mono)" font-weight="700"' : ''} text-anchor="middle" dominant-baseline="central" pointer-events="none">${g}${isTxt ? '' : '︎'}</text>`;
      if (SUB[p.id]) s += `<text x="${f1(x + 9)}" y="${f1(y + 10)}" fill="${colr}" font-size="7.5" font-family="var(--mono)" font-weight="700" pointer-events="none">${SUB[p.id]}</text>`;
      if (p.retro) s += `<text x="${f1(x + 9)}" y="${f1(y - 7)}" fill="var(--muted)" font-size="7" font-family="var(--mono)" pointer-events="none">R</text>`;
      s += `</g>`;
    });
  });
  if (S.threads.serpent) { // the serpent across the diamond: from Rahu's house to Ketu's
    const ra = (L.name === 'return' ? L.outer : ring).find(p => p.id === 'node_true'), ke = (L.name === 'return' ? L.outer : ring).find(p => p.id === 'snode_true');
    if (ra && ke) {
      const cenOf = lon => { const i = (Math.floor(E.norm(lon) / 30) - lagSign + 12) % 12, hh = H[i], verts = hh.slice(0, hh.length === 5 ? 4 : 3).map(k => P[k]); return [verts.reduce((m, v) => m + v[0], 0) / verts.length, verts.reduce((m, v) => m + v[1], 0) / verts.length]; };
      const A_ = cenOf(ra.lon), B = cenOf(ke.lon);
      s += serpentBody(A_[0], A_[1] - 30, B[0], B[1] - 30, h, h);
    }
  }
  return s + `</g></svg>`;
}
let HIT3D = [], ANIM3D = 0;
// How fast each kind of 3D motion runs, per second of real time whatever the screen's refresh rate: the timing layers
// step the date (days), the other layers turn the camera (degrees), and the Zenith dome turns the sky (minutes).
// The place in the list is what gets saved, so add new speeds at the end.
const SPEED3D = {
  date: { start: 1, list: [[1, '1 day/s'], [7, '1 week/s'], [30, '1 month/s'], [120, '4 months/s']] },
  turn: { start: 1, list: [[4, 'Slow'], [10, 'Medium'], [21, 'Fast']] },
  sky: { start: 2, list: [[10, '10 min/s'], [30, '30 min/s'], [90, '1.5 h/s'], [240, '4 h/s']] }
};
function motion3D() { return S.view === 'zenith3d' ? 'sky' : ['transits', 'progressed', 'solararc'].includes(S.layer) ? 'date' : 'turn'; }
function speedIdx(kind) { const i = (S.speed3d || {})[kind]; return Number.isInteger(i) && SPEED3D[kind].list[i] ? i : SPEED3D[kind].start; }
function speedHTML() {
  const kind = motion3D(), at = speedIdx(kind);
  return `<label class="mono tiny">Speed <select id="speed3d" data-kind="${kind}">${SPEED3D[kind].list.map(([, name], i) => `<option value="${i}"${i === at ? ' selected' : ''}>${name}</option>`).join('')}</select></label>`;
}
function canvas3DHTML(L) {
  const isZen = S.view === 'zenith3d';
  if (isZen && tu()) return '<div class="box"><p class="empty" role="note">The 3D local-horizon Zenith Dome requires the birth time to anchor the meridian and horizon. Add the birth time with Edit, or switch to Orrery 3D.</p></div>';
  const pOff = S.paranMin || 0;
  const pSign = pOff >= 0 ? '+' : '−', pAbs = Math.abs(pOff), pH = Math.floor(pAbs / 60), pM = Math.round(pAbs % 60);
  const pLbl = pOff === 0 ? 'Birth moment (0m)' : `${pSign}${pH}h ${String(pM).padStart(2, '0')}m`;
  const topParans = PARANS.slice(0, 4).map((pr, idx) => `<button type="button" class="chip" data-paranjump="${pr.offsetMin.toFixed(2)}" title="${esc(pr.star.n)} ${pr.starEvt} · ${pr.body} ${pr.bodyEvt} (${pr.orbMin.toFixed(1)}m)">${esc(pr.star.n)}/${pr.body.slice(0, 2)}</button>`).join('');
  const tools = isZen
    ? `<div class="c3dtools"><span class="mono tiny gold">ZENITH DOME</span><label class="mono tiny">Diurnal scrub <span id="paranlbl">${pLbl}</span></label><input type="range" id="paranrng" min="-720" max="720" step="0.5" value="${pOff}"><button type="button" class="chip" data-act="paran-zero">Birth</button><button type="button" class="chip ${S.play3d ? 'on' : ''}" data-act="play3d">${S.play3d ? 'Pause' : 'Rotate sky'}</button>${speedHTML()}<button type="button" class="chip" data-act="cam-reset">Reset view</button>${topParans ? `<span style="flex-basis:100%;display:flex;gap:4px;flex-wrap:wrap;align-items:center"><span class="tiny muted mono">Tight parans:</span>${topParans}</span>` : ''}</div>`
    : `<div class="c3dtools"><span class="mono tiny gold">3D ORRERY</span><button type="button" class="chip ${S.helio3d ? 'on' : ''}" data-act="helio3d">${S.helio3d ? 'Heliocentric' : 'Geocentric'}</button><button type="button" class="chip ${S.inner3d ? 'on' : ''}" data-act="inner3d">${S.inner3d ? 'Inner orbits' : 'Full + Nakshatra sphere'}</button><button type="button" class="chip ${S.apsides ? 'on' : ''}" id="apobtn3d" data-act="toggle-apo">Mandocca axes</button>${astHasHelio() ? `<button type="button" class="chip ${S.astWheel ? 'on' : ''}" data-act="ast3d" title="${S.inner3d ? 'Shown in the full view' : 'Chiron, Ceres, Pallas, Juno, Vesta, Pholus, 1181 Lilith, 4227 Kaali, 100 Hekate'}">Asteroids</button>` : ''}<button type="button" class="chip ${S.play3d ? 'on' : ''}" data-act="play3d">${S.play3d ? 'Pause motion' : 'Animate'}</button>${speedHTML()}<button type="button" class="chip" data-act="cam-reset">Reset view</button></div>`;
  return `<div class="c3dwrap">${tools}<canvas id="sky3d" class="c3dcanvas" width="720" height="634" role="img" aria-label="${isZen ? '3D Local-Horizon Zenith Dome' : '3D Orbital Orrery'}"></canvas><div id="c3dtip" class="c3dtip" hidden></div>${isZen ? paranLogHTML() : ''}</div>`;
}
function chartView(L) {
  const z = S.zoom || 1, v = S.view || 'wheel';
  const is3D = v === 'zenith3d' || v === 'orrery3d';
  const body = is3D ? canvas3DHTML(L) : (v === 'diamond' && (tu() || L.asc == null) ? `<p class="empty" role="note">${noLagnaText(L)[1]}${tu() ? ' Use the wheel, or add the time with Edit.' : ' Use the wheel.'}</p>` : flatChartSVG(L));
  return `${v === 'wheel' ? figPillsHTML(L) + mansNoteHTML(L) : ''}${leftOffNote(L)}<div class="wtools"><div class="seg sm" role="group" aria-label="Chart style">${VIEWS.filter(w => S.advanced || !w.adv).map(w => `<button type="button" data-view="${w.id}" class="${v === w.id ? 'on' : ''}"${w.title ? ` title="${w.title}"` : ''}>${w.label}</button>`).join('')}</div><span style="flex:1"></span>${is3D ? '<span class="tiny muted mono">Drag to orbit · scroll to zoom · click star/planet</span>' : `<button type="button" class="chip" data-export="svg" title="Download this chart as an SVG image">SVG</button><button type="button" class="chip" data-export="png" title="Download this chart as a PNG image">PNG</button><span class="zoomset"><button type="button" class="chip" data-zoom="-1" aria-label="Zoom out">−</button><span class="mono tiny">${Math.round(z * 100)}%</span><button type="button" class="chip" data-zoom="1" aria-label="Zoom in">+</button>${z !== 1 ? '<button type="button" class="chip" data-zoom="0">Fit</button>' : ''}</span>`}</div>${is3D ? body : `<div class="wscroll"><div class="wzoom" style="width:${z * 100}%">${body}</div></div><p class="tiny muted ringhint" aria-hidden="true">Arrow keys, Home and End move around this ring; Tab goes on.</p>${v === 'wheel' ? starListHTML(L) : ''}`}`;
}
function project3D(x, y, z, cx, cy, scale) {
  const az = (S.camAz || 0) * Math.PI / 180, el = (S.camEl || 0) * Math.PI / 180;
  const ca = Math.cos(az), sa = Math.sin(az), ce = Math.cos(el), se = Math.sin(el);
  const x1 = x * ca - y * sa, y1 = x * sa + y * ca;
  const z2 = y1 * ce + z * se, y2 = -y1 * se + z * ce;
  const fov = 4.2, persp = fov / Math.max(0.6, fov - z2 * 0.85);
  return { sx: cx + x1 * scale * persp, sy: cy - y2 * scale * persp, depth: z2, persp };
}
function drawZenith3D(ctx, W, H) {
  const cx = W / 2, cy = H * 0.53, R = Math.min(W, H) * 0.39 * (S.camZoom || 1);
  const dt = new Date(BIRTH.date.getTime() + (S.paranMin || 0) * 60000);
  const lat = CUR.lat, lng = CUR.lng;
  HIT3D = [];
  const sph = (altDeg, azDeg) => {
    const a = altDeg * Math.PI / 180, z = azDeg * Math.PI / 180;
    // x = East, y = North, z = Up (Zenith)
    return project3D(Math.cos(a) * Math.sin(z), Math.cos(a) * Math.cos(z), Math.sin(a), cx, cy, R);
  };
  const strokeGreatCircle = (fnPt, stroke, width, dash) => {
    ctx.save(); ctx.strokeStyle = stroke; ctx.lineWidth = width || 1;
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath();
    for (let i = 0; i <= 96; i++) {
      const p = fnPt(i / 96 * 2 * Math.PI);
      if (i === 0) ctx.moveTo(p.sx, p.sy); else ctx.lineTo(p.sx, p.sy);
    }
    ctx.stroke(); ctx.restore();
  };
  // Sub-horizon altitude rings (-30, -60) & Upper dome altitude rings (+30, +60)
  [-60, -30, 30, 60].forEach(alt => {
    strokeGreatCircle(th => sph(alt, th * 180 / Math.PI), alt < 0 ? 'rgba(120,130,175,0.14)' : 'rgba(180,190,230,0.2)', 0.8, alt < 0 ? [2, 4] : [3, 4]);
  });
  // Local Horizon circle (alt = 0)
  strokeGreatCircle(th => sph(0, th * 180 / Math.PI), '#e6c35c', 1.8);
  // Local Meridian (N -> Zenith -> S -> Nadir)
  strokeGreatCircle(th => {
    const x = 0, y = Math.cos(th), z = Math.sin(th);
    return project3D(x, y, z, cx, cy, R);
  }, 'rgba(230,195,92,0.5)', 1.2, [4, 4]);
  // Prime Vertical (E -> Zenith -> W -> Nadir)
  strokeGreatCircle(th => project3D(Math.cos(th), 0, Math.sin(th), cx, cy, R), 'rgba(111,168,255,0.32)', 1, [3, 4]);
  // Ecliptic band at moment dt
  strokeGreatCircle(th => {
    const h = E.eclToHor(th * 180 / Math.PI, 0, dt, lat, lng);
    return sph(h.alt, h.az);
  }, 'rgba(47,224,192,0.55)', 1.4);
  // Cardinal compass markers + Zenith / Nadir
  ctx.font = '600 12px "JetBrains Mono", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  [['N', 0, 0, '#6fa8ff'], ['E', 0, 90, '#e6c35c'], ['S', 0, 180, '#f0597a'], ['W', 0, 270, '#e6c35c']].forEach(([lbl, al, az, col]) => {
    const p = sph(al, az);
    ctx.fillStyle = col; ctx.fillText(lbl, p.sx, p.sy - 10);
    ctx.beginPath(); ctx.arc(p.sx, p.sy, 3, 0, Math.PI * 2); ctx.fill();
  });
  const pZen = project3D(0, 0, 1, cx, cy, R), pNad = project3D(0, 0, -1, cx, cy, R);
  ctx.strokeStyle = '#e6c35c'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(pZen.sx, pZen.sy, 6, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#e6c35c'; ctx.font = '500 10px "JetBrains Mono", monospace'; ctx.fillText('ZENITH', pZen.sx, pZen.sy - 12);
  ctx.fillStyle = 'rgba(154,156,180,0.65)'; ctx.fillText('NADIR', pNad.sx, pNad.sy + 12);

  // Plot all 127 Alfonsine fixed stars
  const hitSet = new Set(ALF_HITS.map(h => h.st.idx));
  ALF_NOW.forEach(st => {
    const h = E.eclToHor(st.lon, st.b, dt, lat, lng);
    const p = sph(h.alt, h.az);
    const above = h.alt >= 0;
    const nearZen = h.alt >= 80;
    const onMer = Math.abs(h.haDeg) <= 3 || Math.abs(Math.abs(h.haDeg) - 180) <= 3;
    const onHor = Math.abs(h.alt) <= 2.2;
    const isSel = S.sel && S.sel.kind === 'alf' && S.sel.i === st.idx;
    const r = isSel ? 5.2 : (st.m <= 1.5 ? 3.3 : st.bh ? 2.8 : 1.9);
    if (nearZen || (onMer && (st.bh || st.w)) || isSel) {
      ctx.save();
      ctx.strokeStyle = nearZen ? '#f0597a' : isSel ? '#ffffff' : '#e6c35c';
      ctx.lineWidth = isSel ? 1.8 : 1.2;
      ctx.beginPath(); ctx.arc(p.sx, p.sy, r + 4.5, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = hitSet.has(st.idx) ? '#f0597a' : st.bh ? '#e6c35c' : above ? '#9ec2ff' : 'rgba(130,138,175,0.38)';
    ctx.beginPath(); ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2); ctx.fill();
    if (nearZen || isSel || (above && (st.bh || st.m <= 1.35 || (onHor && st.w)))) {
      ctx.fillStyle = nearZen ? '#f0597a' : above ? 'rgba(230,228,239,0.9)' : 'rgba(154,156,180,0.55)';
      ctx.font = `${nearZen || isSel ? '700' : '400'} 10px "JetBrains Mono", monospace`;
      ctx.textAlign = 'left';
      ctx.fillText(`${st.n}${nearZen ? ' (' + h.alt.toFixed(0) + '°)' : ''}`, p.sx + r + 4, p.sy);
    }
    HIT3D.push({ sx: p.sx, sy: p.sy, r: Math.max(9, r + 4), sel: { kind: 'alf', i: st.idx }, tip: `${st.n} (${ALF_CONST[st.c][0]}) · alt ${h.alt >= 0 ? '+' : ''}${h.alt.toFixed(1)}° · az ${h.az.toFixed(1)}° · HA ${h.haDeg >= 0 ? '+' : ''}${h.haDeg.toFixed(1)}°` });
  });

  // Plot Natal Planets, Nodes, and Black Moon on the sky dome
  const pList = [
    ['Sun', 'sun'], ['Moon', 'moon'], ['Mercury', 'mercury'], ['Venus', 'venus'], ['Mars', 'mars'],
    ['Jupiter', 'jupiter'], ['Saturn', 'saturn'], ['Uranus', 'uranus'], ['Neptune', 'neptune'], ['Pluto', 'pluto']
  ];
  pList.forEach(([engName, id]) => {
    const ec = E.bodyEcl(engName, dt), h = E.eclToHor(ec.lon, ec.lat, dt, lat, lng), p = sph(h.alt, h.az);
    const col = (C.NAMES[id] && C.NAMES[id].color) || '#e6c35c', above = h.alt >= 0;
    const isSel = S.sel && S.sel.kind === 'point' && S.sel.id === id;
    ctx.save();
    ctx.globalAlpha = above ? 1 : 0.55;
    ctx.fillStyle = '#10111b'; ctx.strokeStyle = isSel ? '#ffffff' : col; ctx.lineWidth = isSel ? 2.4 : 1.7;
    ctx.beginPath(); ctx.arc(p.sx, p.sy, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = col; ctx.font = '13px "Segoe UI Symbol","Noto Sans Symbols 2",sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(GLYPH[id] || '•', p.sx, p.sy + 0.5);
    ctx.restore();
    HIT3D.push({ sx: p.sx, sy: p.sy, r: 13, sel: { kind: 'point', key: 'n:' + id, id }, tip: `${nm(id)} · alt ${h.alt >= 0 ? '+' : ''}${h.alt.toFixed(1)}° · az ${h.az.toFixed(1)}° · HA ${h.haDeg >= 0 ? '+' : ''}${h.haDeg.toFixed(1)}°` });
  });
  // Black Moon Lilith & True North Node on ecliptic
  ['lilith_mean', 'node_true'].forEach(id => {
    if (!NAT[id]) return;
    const h = E.eclToHor(NAT[id].trop, 0, dt, lat, lng), p = sph(h.alt, h.az), above = h.alt >= 0;
    const col = id === 'lilith_mean' ? '#f0597a' : '#2fe0c0';
    ctx.save(); ctx.globalAlpha = above ? 1 : 0.52;
    ctx.fillStyle = '#10111b'; ctx.strokeStyle = col; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(p.sx, p.sy, 9.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = col; ctx.font = '12px "Segoe UI Symbol","Noto Sans Symbols 2",sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(GLYPH[id], p.sx, p.sy + 0.5);
    ctx.restore();
    HIT3D.push({ sx: p.sx, sy: p.sy, r: 12, sel: { kind: 'point', key: 'n:' + id, id }, tip: `${nm(id)} · alt ${h.alt >= 0 ? '+' : ''}${h.alt.toFixed(1)}° · az ${h.az.toFixed(1)}°` });
  });
  // HUD stamp; not in public mode, where the sidereal time, or UT beside the local time, would tell the longitude
  ctx.fillStyle = 'rgba(230,228,239,0.78)'; ctx.font = '11px "JetBrains Mono", monospace'; ctx.textAlign = 'left';
  if (!S.redact) ctx.fillText(`LST ${(E.eclToHor(0, 0, dt, lat, lng).lst / 15).toFixed(2)}h · ${dt.toISOString().slice(0, 19).replace('T', ' ')} UT`, 12, H - 12);
  paranOverlay(ctx, sph, dt);
}
function scaleAU(r, innerOnly) {
  if (innerOnly) return Math.min(1.15, r / 1.75);
  return Math.log10(1 + r * 2.4) / Math.log10(1 + 42 * 2.4);
}
function vecScaled(v, innerOnly) {
  const r = Math.hypot(v.x, v.y, v.z) || 1e-9, s = scaleAU(r, innerOnly) / r;
  return { x: v.x * s, y: v.y * s, z: v.z * s };
}
// A body's place in the geocentric view: always over its own ring, lifted by its latitude. The lift starts at 3.5 times the
// latitude so the tilt shows, then tapers off towards 20 degrees, because Pluto reaches 17 and would swing by 60.
function geoPlace(rad, lon, lat) {
  const lam = lon * Math.PI / 180, lift = 20 * Math.tanh(lat * 3.5 / 20) * Math.PI / 180;
  return { x: rad * Math.cos(lam), y: rad * Math.sin(lam), z: rad * Math.sin(lift) };
}
// The gana letter on each nakshatra's arc, and beside it the short name of every other one and of all Rakshasas. Drawn last, and clear of the
// planets, knots and lines of text already there: a letter whose place is taken moves along its own arc, or just outside it. Nearly
// edge-on, or zoomed far out, there is no room for all: letters go before names, the nearer choose first, and one that finds no room is left out, a name with its letter.
const GANA_3D = { Deva: { ink: '#e6c35c', arc: 'rgba(230,195,92,0.5)', width: 2 }, Manushya: { ink: '#d6d5e2', arc: 'rgba(131,135,163,0.35)', width: 2 }, Rakshasa: { ink: '#c58cf5', arc: 'rgba(197,140,245,0.65)', width: 3.2 } };
function nakMarks3D(ctx, marks, cx, cy, W, H, put) {
  const discs = HIT3D.slice(), beside = (a, b, size) => Math.max(0, Math.abs(a - b) - size / 2);
  const isFree = (x, y, w, h) => Math.abs(x - W / 2) < (W - w) / 2 && Math.abs(y - H / 2) < (H - h) / 2 && !put.some(b => Math.abs(b.x - x) < (b.w + w) / 2 && Math.abs(b.y - y) < (b.h + h) / 2) && !discs.some(d => Math.hypot(beside(d.sx, x, w), beside(d.sy, y, h)) < d.r - 1.5);
  const claim = (x, y, w, h) => isFree(x, y, w, h) && !!put.push({ x, y, w, h }); // takes the place, if it is free
  marks.sort((a, b) => b.at(.5).depth - a.at(.5).depth);
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0d0e18'; ctx.lineWidth = 5;
  ctx.font = '700 11px "JetBrains Mono", monospace';
  const along = [.5, .4, .6, .3, .7, .2, .8, .1, .9], by = (p, q) => Math.hypot(p.sx - q.sx, p.sy - q.sy) < 22; // outside the arc, but still beside it
  for (const places of [[[.5]], along.map(k => [k]), [1.08, 1.16, 1.24].flatMap(out => along.map(k => [k, out]))]) for (const m of marks) {
    m.p = m.p || places.filter(([k, out]) => !out || by(m.at(k, out), m.at(k))).map(k => m.at(...k)).find(p => claim(p.sx, p.sy, 8, 10)); if (!m.p || m.drawn) continue;
    m.drawn = true; ctx.strokeText(m.g[0], m.p.sx, m.p.sy); ctx.fillStyle = GANA_3D[m.g].ink; ctx.fillText(m.g[0], m.p.sx, m.p.sy); // the dark edge leaves a gap in the arc
  }
  ctx.font = '9.5px "JetBrains Mono", monospace';
  marks.forEach(({ i, g, p, at }) => {
    const { sx, sy } = p || at(.5), sel = { kind: 'nak', i }, tip = `${E.NAK[i]} (${g} gana)`;
    HIT3D.push({ sx, sy, r: 9, sel, tip, last: !p }); // a letter left out keeps its hover text, but gives way to anything drawn there
    // outwards from the centre, just far enough to clear the letter
    const ux = sx - cx, uy = sy - cy, out = Math.min(17 / Math.abs(ux || .01), 11 / Math.abs(uy || .01)), x = sx + ux * out, y = sy + uy * out;
    if (!p || (i % 2 && g !== 'Rakshasa') || !claim(x, y, 23, 9)) return;
    ctx.fillStyle = g === 'Rakshasa' ? GANA_3D[g].ink : 'rgba(154,156,180,0.85)'; ctx.fillText(E.NAK[i].slice(0, 4), x, y);
    HIT3D.push({ sx: x, sy: y, r: 9, sel, tip });
  });
  ctx.restore();
}
function drawOrrery3D(ctx, W, H, L) {
  const cx = W / 2, cy = H * 0.51, R = Math.min(W, H) * 0.41 * (S.camZoom || 1);
  const useTiming = ['transits', 'progressed', 'solararc', 'return'].includes(L.name);
  const dt = L.name === 'return' && L.chart ? L.chart.date : useTiming ? S.date : BIRTH.date;
  const helio = !!S.helio3d, inner = !!S.inner3d, marks = [];
  const ay = E.lahiri(E.time(dt));
  HIT3D = [];

  // Outer 27-Nakshatra Celestial Sphere (in full view or geocentric)
  if (!inner || !helio) {
    const rSph = 1.04;
    for (let i = 0; i < 27; i++) {
      const a0 = E.norm(i * 40 / 3 + ay) * Math.PI / 180, a1 = E.norm((i + 1) * 40 / 3 + ay) * Math.PI / 180;
      const g = ganaOf(i);
      ctx.save(); ctx.strokeStyle = GANA_3D[g].arc; ctx.lineWidth = GANA_3D[g].width;
      ctx.beginPath();
      for (let k = 0; k <= 8; k++) {
        const th = a0 + (((a1 - a0 + Math.PI * 2) % (Math.PI * 2))) * (k / 8);
        const p = project3D(rSph * Math.cos(th), rSph * Math.sin(th), 0, cx, cy, R);
        if (k === 0) ctx.moveTo(p.sx, p.sy); else ctx.lineTo(p.sx, p.sy);
      }
      ctx.stroke(); ctx.restore();
      marks.push({ i, g, at: (part, out = 1) => { const th = a0 + part * 40 / 3 * Math.PI / 180, r = rSph * out; return project3D(r * Math.cos(th), r * Math.sin(th), 0, cx, cy, R); } });
    }
    // 3 Gandanta water-fire knots on the sphere
    [0, 120, 240].forEach((sidK, j) => {
      const th = E.norm(sidK + ay) * Math.PI / 180;
      const pk = project3D(rSph * Math.cos(th), rSph * Math.sin(th), 0, cx, cy, R);
      ctx.fillStyle = '#f0597a'; ctx.beginPath(); ctx.arc(pk.sx, pk.sy, 4.2, 0, Math.PI * 2); ctx.fill();
      HIT3D.push({ sx: pk.sx, sy: pk.sy, r: 8, sel: { kind: 'knot', i: j }, tip: `Gandanta water-fire knot: ${KNOT_INFO[j][1]}` });
    });
  }

  if (helio) {
    const bodies = inner ? ['Mercury', 'Venus', 'Earth', 'Mars'] : ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
    // Central Sun
    const pSun = project3D(0, 0, 0, cx, cy, R);
    ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(pSun.sx, pSun.sy, 7.5, 0, Math.PI * 2); ctx.fill();
    HIT3D.push({ sx: pSun.sx, sy: pSun.sy, r: 11, sel: { kind: 'point', key: 'n:sun', id: 'sun' }, tip: 'Sun (Heliocentric origin)' });

    bodies.forEach(bName => {
      const id = bName === 'Earth' ? 'asc' : ENGINE_ID[bName];
      const col = bName === 'Earth' ? '#58d1c9' : ((C.NAMES[id] && C.NAMES[id].color) || '#e6c35c');
      const ok = bName + '|' + BIRTH.date.getUTCFullYear();
      if (!ORBIT_CACHE[ok]) ORBIT_CACHE[ok] = E.orbitRingHelio(bName, BIRTH.date, 72);
      const orb = ORBIT_CACHE[ok];
      ctx.save(); ctx.strokeStyle = col; ctx.globalAlpha = 0.34; ctx.lineWidth = 1.15;
      ctx.beginPath();
      orb.pts.forEach((pt, idx) => {
        const sv = vecScaled(pt, inner), pr = project3D(sv.x, sv.y, sv.z, cx, cy, R);
        if (idx === 0) ctx.moveTo(pr.sx, pr.sy); else ctx.lineTo(pr.sx, pr.sy);
      });
      ctx.stroke(); ctx.restore();

      // 3D Mandocca Apsidal Axis (Perihelion <-> Aphelion)
      if (S.apsides && orb.peri && orb.apo) {
        const sp = vecScaled(orb.peri, inner), sa = vecScaled(orb.apo, inner);
        const pp = project3D(sp.x, sp.y, sp.z, cx, cy, R), pa = project3D(sa.x, sa.y, sa.z, cx, cy, R);
        ctx.save(); ctx.strokeStyle = '#e6c35c'; ctx.globalAlpha = 0.6; ctx.setLineDash([3, 3]); ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(pp.sx, pp.sy); ctx.lineTo(pa.sx, pa.sy); ctx.stroke();
        ctx.fillStyle = '#e6c35c'; ctx.beginPath(); ctx.arc(pa.sx, pa.sy, 3, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Live 3D body position
      const curV = E.helioEcl(bName, dt), sv = vecScaled(curV, inner), pb = project3D(sv.x, sv.y, sv.z, cx, cy, R);
      ctx.fillStyle = '#10111b'; ctx.strokeStyle = col; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(pb.sx, pb.sy, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = col; ctx.font = '11.5px "Segoe UI Symbol","Noto Sans Symbols 2",sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(bName === 'Earth' ? '⊕' : (GLYPH[id] || '•'), pb.sx, pb.sy + 0.5);
      HIT3D.push({ sx: pb.sx, sy: pb.sy, r: 11, sel: bName === 'Earth' ? null : { kind: 'point', key: 'n:' + id, id }, tip: `${bName} · helio ${posShort(curV.lon)} · lat ${curV.lat >= 0 ? '+' : ''}${curV.lat.toFixed(2)}° · ${curV.dist.toFixed(3)} AU` });
    });
  } else {
    // Geocentric 3D Sky Sphere + Lunar Nodal & Black Moon Apogee vectors
    const pEarth = project3D(0, 0, 0, cx, cy, R);
    ctx.fillStyle = '#58d1c9'; ctx.beginPath(); ctx.arc(pEarth.sx, pEarth.sy, 6.5, 0, Math.PI * 2); ctx.fill();
    const gList = ['Moon', 'Mercury', 'Venus', 'Sun', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
    gList.forEach((bName, idx) => {
      if (inner && idx > 4) return;
      const id = ENGINE_ID[bName], col = (C.NAMES[id] && C.NAMES[id].color) || '#e6c35c';
      const rad = inner ? (0.22 + idx * 0.17) : (0.16 + idx * 0.082);
      const ec = E.bodyEcl(bName, dt);
      // Geocentric track ring
      ctx.save(); ctx.strokeStyle = col; ctx.globalAlpha = 0.2; ctx.lineWidth = 1;
      ctx.beginPath();
      for (let k = 0; k <= 64; k++) {
        const th = k / 64 * Math.PI * 2, pr = project3D(rad * Math.cos(th), rad * Math.sin(th), 0, cx, cy, R);
        if (k === 0) ctx.moveTo(pr.sx, pr.sy); else ctx.lineTo(pr.sx, pr.sy);
      }
      ctx.stroke(); ctx.restore();
      const { x, y, z } = geoPlace(rad, ec.lon, ec.lat);
      const pb = project3D(x, y, z, cx, cy, R), pProj = project3D(x, y, 0, cx, cy, R);
      ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pProj.sx, pProj.sy); ctx.lineTo(pb.sx, pb.sy); ctx.stroke();
      ctx.fillStyle = '#10111b'; ctx.strokeStyle = col; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(pb.sx, pb.sy, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = col; ctx.font = '12px "Segoe UI Symbol","Noto Sans Symbols 2",sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(GLYPH[id], pb.sx, pb.sy + 0.5);
      HIT3D.push({ sx: pb.sx, sy: pb.sy, r: 12, sel: { kind: 'point', key: 'n:' + id, id }, tip: `${bName} · geo ${posShort(ec.lon)} · sid ${posShort(E.norm(ec.lon - ay))} · lat ${ec.lat >= 0 ? '+' : ''}${ec.lat.toFixed(2)}°` });
    });
    // Lunar Nodal Axis & Mean Black Moon Lilith Apogee Vector
    const chNow = E.chart(dt, CUR.lat, CUR.lng, { fast: true });
    const nLon = chNow.pts['North Node'].lon * Math.PI / 180, lLon = chNow.pts.Lilith.lon * Math.PI / 180;
    const pRahu = project3D(0.95 * Math.cos(nLon), 0.95 * Math.sin(nLon), 0, cx, cy, R);
    const pKetu = project3D(-0.95 * Math.cos(nLon), -0.95 * Math.sin(nLon), 0, cx, cy, R);
    ctx.save(); ctx.strokeStyle = '#2fe0c0'; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(pRahu.sx, pRahu.sy); ctx.lineTo(pKetu.sx, pKetu.sy); ctx.stroke(); ctx.restore();
    const pLil = project3D(0.92 * Math.cos(lLon), 0.92 * Math.sin(lLon), 0.08, cx, cy, R);
    ctx.save(); ctx.strokeStyle = '#f0597a'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(pEarth.sx, pEarth.sy); ctx.lineTo(pLil.sx, pLil.sy); ctx.stroke();
    ctx.fillStyle = '#10111b'; ctx.beginPath(); ctx.arc(pLil.sx, pLil.sy, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f0597a'; ctx.font = '12px "Segoe UI Symbol","Noto Sans Symbols 2",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('⚸', pLil.sx, pLil.sy + 0.5); ctx.restore();
    HIT3D.push({ sx: pLil.sx, sy: pLil.sy, r: 12, sel: { kind: 'point', key: 'n:lilith_mean', id: 'lilith_mean' }, tip: `Black Moon Lilith (Lunar Apogee) · ${posShort(chNow.pts.Lilith.lon)}` });
  }
  const note = drawAst3D(ctx, cx, cy, R, dt, helio, inner);
  ctx.fillStyle = 'rgba(230,228,239,0.78)'; ctx.font = '11px "JetBrains Mono", monospace'; ctx.textAlign = 'left';
  // splits overlong multi-word parts on spaces; a single unsplittable word wider than W - 24 still overflows
  const wrap = (parts, sep) => parts.reduce((rows, part) => {
    const wide = rows.length ? rows[rows.length - 1] + sep + part : part;
    if (rows.length && ctx.measureText(wide).width <= W - 24) rows[rows.length - 1] = wide;
    else if (sep !== ' ' && ctx.measureText(part).width > W - 24 && part.includes(' ')) rows.push(...wrap(part.split(' '), ' '));
    else rows.push(part);
    return rows;
  }, []);
  const capt = wrap([helio ? 'Heliocentric ecliptic 3D' : 'Geocentric ecliptic 3D', L.name === 'return' ? layerLabel(L).toLowerCase() : useTiming ? layerLabel(L).toLowerCase() + ', selected date' : 'birth moment', ...(S.redact ? [] : [dt.toISOString().slice(0, 19).replace('T', ' ') + ' UT'])], ' · ');
  const top = (marks.length ? wrap(['Gana: D Deva,', 'M Manushya,', 'R Rakshasa'], ' ') : []).concat(note ? wrap(note.split(' '), ' ') : []);
  const lines = capt.map((t, i) => ({ t, y: H - 12 - 15 * (capt.length - 1 - i) })).concat(top.map((t, i) => ({ t, y: 14 + 15 * i })));
  ctx.textBaseline = 'middle'; ctx.strokeStyle = '#0d0e18'; ctx.lineWidth = 5; ctx.lineJoin = 'round';
  const taken = lines.map(({ t, y }) => { const w = ctx.measureText(t).width; ctx.strokeText(t, 12, y); ctx.fillText(t, 12, y); return { x: 12 + w / 2, y, w: w + 4, h: 14 }; });
  taken.push({ x: cx, y: cy, w: 15, h: 15 }); // the Sun or Earth in the centre
  nakMarks3D(ctx, marks, cx, cy, W, H, taken);
}
function draw3DCanvas() {
  const cv = document.getElementById('sky3d'); if (!cv || !CUR || !BIRTH) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1), rect = cv.getBoundingClientRect();
  const w = Math.round(rect.width) || 720, h = Math.round(w * 0.88);
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  }
  const ctx = cv.getContext('2d');
  ctx.save(); ctx.scale(dpr, dpr); ctx.clearRect(0, 0, w, h);
  if (S.view === 'zenith3d') drawZenith3D(ctx, w, h);
  else if (S.view === 'orrery3d') drawOrrery3D(ctx, w, h, layer());
  ctx.restore();
}
function mount3DCanvas() {
  const cv = document.getElementById('sky3d');
  if (!cv) { if (ANIM3D) { cancelAnimationFrame(ANIM3D); ANIM3D = 0; } return; }
  draw3DCanvas();
  if (cv.dataset.bound) return;
  cv.dataset.bound = '1';
  let dragging = false, sx0 = 0, sy0 = 0, az0 = 0, el0 = 0, moved = 0;
  const tip = document.getElementById('c3dtip');
  const hitAt = ev => {
    const r = cv.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
    let best = null, bd = 1e9;
    for (const h of HIT3D) { const d = Math.hypot(h.sx - x, h.sy - y), rank = h.last ? d + 1000 : d; if (d <= h.r && rank < bd) { bd = rank; best = h; } }
    return { best, x, y, w: r.width };
  };
  cv.addEventListener('pointerdown', ev => {
    dragging = true; moved = 0; sx0 = ev.clientX; sy0 = ev.clientY; az0 = S.camAz; el0 = S.camEl;
    try { cv.setPointerCapture(ev.pointerId); } catch (e) { }
  });
  cv.addEventListener('pointermove', ev => {
    if (dragging) {
      const dx = ev.clientX - sx0, dy = ev.clientY - sy0;
      moved = Math.max(moved, Math.hypot(dx, dy));
      S.camAz = (az0 - dx * 0.45) % 360;
      S.camEl = Math.max(-75, Math.min(85, el0 + dy * 0.4));
      if (tip) tip.hidden = true;
      draw3DCanvas();
      return;
    }
    if (!tip) return;
    const { best, x, y, w } = hitAt(ev);
    if (best) {
      tip.textContent = best.tip; tip.hidden = false;
      tip.style.left = Math.min(w - 220, Math.max(8, x + 12)) + 'px';
      tip.style.top = Math.max(40, y - 10) + 'px';
    } else tip.hidden = true;
  });
  cv.addEventListener('pointerup', ev => {
    if (!dragging) return;
    dragging = false;
    if (moved < 5) {
      const { best } = hitAt(ev);
      if (best && best.sel) { const tab0 = S.tab, sel0 = S.sel; S.sel = best.sel; S.tab = 'inspect'; noteBack(sel0, tab0); persist(); render(); }
    }
  });
  cv.addEventListener('pointerleave', () => { if (tip) tip.hidden = true; });
  cv.addEventListener('wheel', ev => {
    ev.preventDefault();
    S.camZoom = Math.max(0.55, Math.min(2.8, (S.camZoom || 1) * (ev.deltaY < 0 ? 1.1 : 0.91)));
    draw3DCanvas();
  }, { passive: false });
}
function syncAnim3D() {
  if (ANIM3D) { cancelAnimationFrame(ANIM3D); ANIM3D = 0; }
  if (!S.play3d || !['zenith3d', 'orrery3d'].includes(S.view)) return;
  let last = 0, told = 0;
  const tick = now => {
    if (!S.play3d || !document.getElementById('sky3d')) { ANIM3D = 0; return; }
    const kind = motion3D(), dt = last ? Math.min(0.1, (now - last) / 1000) : 0, step = dt * SPEED3D[kind].list[speedIdx(kind)][0]; // a stalled page resumes with a small step, not a jump
    last = now;
    if (kind === 'sky') {
      S.paranMin = ((S.paranMin + step + 720) % 1440) - 720;
      const rng = document.getElementById('paranrng'), lbl = document.getElementById('paranlbl');
      if (rng) rng.value = S.paranMin;
      if (lbl) { const pSign = S.paranMin >= 0 ? '+' : '−', pAbs = Math.round(Math.abs(S.paranMin)); lbl.textContent = `${pSign}${Math.floor(pAbs / 60)}h ${String(pAbs % 60).padStart(2, '0')}m`; }
    } else if (kind === 'date') {
      S.date = new Date(S.date.getTime() + step * 864e5);
      if (now - told > 250) { // the date under the chart and in the controls keeps up; the panels follow when the motion is paused
        told = now; const cap = document.getElementById('layercap'), dtEl = document.getElementById('dt');
        if (cap) cap.textContent = layer().caption;
        if (dtEl && dtEl !== document.activeElement) dtEl.value = localInput(S.date, tzOf());
        const says = document.querySelector('[data-ctltoggle=date] b'); if (says) says.textContent = ctlSays('date');
      }
    } else S.camAz = (S.camAz + step) % 360;
    draw3DCanvas();
    ANIM3D = requestAnimationFrame(tick);
  };
  ANIM3D = requestAnimationFrame(tick);
}
