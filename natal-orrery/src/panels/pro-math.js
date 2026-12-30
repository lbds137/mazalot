// ---------- Pro math (v4.18): midpoints, 90° dial and Uranian points, harmonics, lots, parans, returns, primary directions ----------
const PRO = Object.assign({ sub: 'mid', mod: 90, orb: 1.5, tnp: false, ptr: 0, focus: 'sun', harm: 5, horb: 6, pdKey: 'naibod', pdType: 'zod', pdWin: 'near', rSid: false, parOrb: 2.5, parStar: '' }, (() => { const v = store.get('pro', {}); return v && typeof v === 'object' ? v : {}; })());
// the saved numbers reach the page as markup and arithmetic, so a value outside its range goes back to the default
for (const [k, [d, lo, hi]] of Object.entries({ mod: [90, 45, 180], orb: [1.5, .5, 5], ptr: [0, 0, 90], harm: [5, 1, 180], horb: [6, 1, 15], parOrb: [2.5, .5, 10] })) { const v = PRO[k], n = typeof v === 'number' || (typeof v === 'string' && v.trim()) ? Number(v) : NaN; PRO[k] = n >= lo && n <= hi ? n : d; }
const proSave = () => store.set('pro', PRO);
const PRO_SUBS = [['mid', 'Midpoints'], ['dial', '90° dial'], ['harm', 'Harmonics'], ['lots', 'Lots'], ['parans', 'Parans'], ['returns', 'Returns'], ['primary', 'Primary directions'], ['ast', 'Chiron & asteroids'], ['acg', 'Astrocartography']];
// Witte / Sieggrün Hamburg-school points (Neely's refined elements, as in the Swiss Ephemeris seorbel.txt): epoch and equinox J1900.
// [mean anomaly, semi-axis AU, eccentricity, arg. of perihelion, ascending node, inclination]
const TNP = {
  cupido: ['Cupido', 'Cup', [163.7409, 40.99837, 0.00460, 171.4333, 129.8325, 1.0833]],
  hades: ['Hades', 'Had', [27.6496, 50.66744, 0.00245, 148.1796, 161.3339, 1.0500]],
  zeus: ['Zeus', 'Zeu', [165.1232, 59.21436, 0.00120, 299.0440, 0, 0]],
  kronos: ['Kronos', 'Kro', [169.0193, 64.81960, 0.00305, 208.8801, 0, 0]],
  apollon: ['Apollon', 'Apo', [138.0533, 70.29949, 0, 0, 0, 0]],
  admetos: ['Admetos', 'Adm', [351.3350, 73.62765, 0, 0, 0, 0]],
  vulkanus: ['Vulkanus', 'Vul', [55.8983, 77.25568, 0, 0, 0, 0]],
  poseidon: ['Poseidon', 'Pos', [165.5163, 83.66907, 0, 0, 0, 0]]
};
function tnpLon(key, date) {
  const [M0, a, e, w, Om, inc] = TNP[key][2], t = E.time(date), d2r = Math.PI / 180;
  const lag = a * 0.0057755; // days light needs from there: taking the point and the Earth both that far back gives the apparent place, as the planets have
  const days = t.tt - lag + 2451545.0 - 2415020.0, n = 0.9856076686 / Math.pow(a, 1.5);
  const M = E.norm(M0 + n * days) * d2r;
  let Ea = M; for (let i = 0; i < 20; i++) Ea = Ea - (Ea - e * Math.sin(Ea) - M) / (1 - e * Math.cos(Ea));
  const nu = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(Ea / 2), Math.sqrt(1 - e) * Math.cos(Ea / 2)), r = a * (1 - e * Math.cos(Ea));
  const u = w * d2r + nu, O = Om * d2r, I = inc * d2r;
  const T = t.tt / 36525, prec = (1.39666 + (5029.0966 * T + 1.11113 * T * T) / 3600 + E.nutLon(t)) * d2r; // J1900 equinox to the true equinox of date, where the Earth below is
  const lh = Math.atan2(Math.sin(O) * Math.cos(u) + Math.cos(O) * Math.sin(u) * Math.cos(I), Math.cos(O) * Math.cos(u) - Math.sin(O) * Math.sin(u) * Math.cos(I)) + prec;
  const bh = Math.asin(Math.sin(u) * Math.sin(I));
  const hx = r * Math.cos(bh) * Math.cos(lh), hy = r * Math.cos(bh) * Math.sin(lh);
  const A = E.A, ev = A.RotateVector(A.Rotation_EQJ_ECT(t), A.HelioVector(A.Body.Earth, t.AddDays(-lag)));
  return E.norm(Math.atan2(hy - ev.y, hx - ev.x) * 180 / Math.PI);
}
const PRO_BASE = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'node_true', 'asc', 'mc'];
const proName = id => id === 'ap' ? 'Aries point' : TNP[id] ? TNP[id][0] : nm(id);
const proGl = id => id === 'ap' ? 'AP' : TNP[id] ? TNP[id][1] : (GLYPH[id] || id);
function proPts() {
  const out = PRO_BASE.filter(id => NAT[id] && !moonOut(id) && !(tu() && ['asc', 'mc'].includes(id))).map(id => ({ id, lon: NAT[id].trop }));
  if (PRO.tnp) {
    out.push({ id: 'ap', lon: 0 });
    const tn = jyMemo('tnp', '', () => { const o = {}; for (const k in TNP) o[k] = tnpLon(k, BIRTH.date); return o; });
    for (const k in TNP) out.push({ id: k, lon: tn[k] });
  }
  return out;
}
const dm = x => { const t = Math.round(Math.abs(x) * 60); return `${Math.floor(t / 60)}°${String(t % 60).padStart(2, '0')}′`; };
const modDist = (a, b, m) => { const d = (((a - b) % m) + m) % m; return Math.min(d, m - d); };
const mod = (x, m) => ((x % m) + m) % m;
// spread labels around a circle: start after the widest empty gap, then push each label at least `gap` past the one before
function spreadCirc(items, period, gap) {
  const a = items.slice().sort((p, q) => p.k - q.k); if (!a.length) return a;
  let best = 0, bi = 0; a.forEach((it, i) => { const nx = i + 1 < a.length ? a[i + 1].k : a[0].k + period, g = nx - it.k; if (g > best) { best = g; bi = (i + 1) % a.length; } });
  const r = a.slice(bi).concat(a.slice(0, bi)); let base = r[0].k;
  r.forEach((it, i) => { let k = it.k; while (k < base) k += period; it.d = i && k - r[i - 1].d < gap ? r[i - 1].d + gap : k; });
  return r;
}
const proChips = (key, opts, cur, label) => `<div class="subnav" role="group" aria-label="${esc(label)}"><span class="tiny muted" style="align-self:center">${esc(label)}</span>${opts.map(([v, l]) => `<button type="button" class="chip ${String(cur) === String(v) ? 'on' : ''}" data-pro="${key}:${v}" aria-pressed="${String(cur) === String(v)}">${esc(l)}</button>`).join('')}</div>`;
const tnpChip = () => `<div class="subnav" role="group" aria-label="Uranian points"><button type="button" style="white-space:normal;text-align:left" class="chip ${PRO.tnp ? 'on' : ''}" data-pro="tnp:${PRO.tnp ? 0 : 1}" aria-pressed="${!!PRO.tnp}">Include Uranian points (Aries point and the eight Hamburg points)</button></div>`;
function proNeedTime(what) { return box(what, '<p class="note" role="note">This needs the birth time (it is built on the angles). Press Edit and add it to see it.</p>'); }

const proUntimed = () => tu() ? '<p role="note"><strong>Without a birth time</strong> the Moon and the angles are left out.</p>' : '';

// ----- midpoints -----
function midPairs(P) { const o = []; for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) o.push({ a: P[i], b: P[j], mp: E.midpoint(P[i].lon, P[j].lon) }); return o; }
function midTrees(P, m, orb) {
  const pairs = midPairs(P);
  return P.map(x => ({ x, hits: pairs.filter(p => p.a.id !== x.id && p.b.id !== x.id).map(p => ({ p, o: modDist(x.lon, p.mp, m) })).filter(h => h.o <= orb).sort((a, b) => a.o - b.o) }));
}
function midPane() {
  const P = proPts(), m = PRO.mod, orb = PRO.orb, trees = midTrees(P, m, orb);
  let h = `<p class="lead">A midpoint is the halfway degree between two points. A third point standing on it, or in hard aspect to it, ties the three together. Each line reads "point = pair/pair", closest first.</p>` + proUntimed();
  h += proChips('mod', [[180, 'Axis (0° and 180°)'], [90, '90° (hard aspects)'], [45, '45° (with the semisquares)']], m, 'Aspects to the midpoint');
  h += proChips('orb', [[1, '1°'], [1.5, '1½°'], [2, '2°']], orb, 'Orb');
  h += tnpChip();
  const rows = trees.filter(t => t.hits.length).map(t => tr([`<b>${esc(proGl(t.x.id))}</b> ${esc(proName(t.x.id))}`, t.hits.map(hh => `<span title="${esc(proName(hh.p.a.id))} / ${esc(proName(hh.p.b.id))}, ${dm(hh.o)}">${esc(proGl(hh.p.a.id))}/${esc(proGl(hh.p.b.id))} <span class="muted tiny">${dm(hh.o)}</span></span>`).join(', ')]));
  h += `<h4>Midpoint trees</h4>` + (rows.length ? table(['Point', '= midpoints (orb)'], rows) : '<p class="muted small">No point sits on a midpoint within this orb.</p>');
  const pairs = midPairs(P).sort((a, b) => mod(a.mp, 90) - mod(b.mp, 90));
  const sorted = P.map(p => ({ k: mod(p.lon, 90), t: `<b>${esc(proGl(p.id))}</b>` })).concat(pairs.map(p => ({ k: mod(p.mp, 90), t: `${esc(proGl(p.a.id))}/${esc(proGl(p.b.id))}` }))).sort((a, b) => a.k - b.k);
  h += `<details><summary>Sorted 90° list (${sorted.length} entries)</summary><ul class="mono small dial90">${sorted.map(s => `<li>${dm(s.k)} ${s.t}</li>`).join('')}</ul></details>`;
  h += `<p class="tiny">Positions are tropical. On the 90° list, 0° to 30° holds the cardinal signs, 30° to 60° the fixed and 60° to 90° the mutable.</p>`;
  h += GUESS_S('mid', `Short-arc midpoints (the halfway point on the nearer side); the far midpoint is its opposite and counts on the axis and 90° settings. ¶The node¶The node is the ${nodeWord()} node, as chosen under Positions (Hamburg-school practice often uses the mean node). ${tu() ? '¶Without birth time¶Without the birth time the angles and the Moon are left out.' : ''}`);
  return box('Midpoints', h);
}

// ----- 90° dial -----
function pictures(P, D, orb) {
  const out = [], others = P.filter(p => p.id !== D.id);
  for (let i = 0; i < others.length; i++) for (let j = i + 1; j < others.length; j++) for (let k = 0; k < others.length; k++) {
    if (k === i || k === j) continue;
    const A = others[i], B = others[j], C = others[k], s = A.lon + B.lon - C.lon, o = modDist(s, D.lon, 90);
    if (o <= orb) out.push({ A, B, C, o });
  }
  return out.sort((a, b) => a.o - b.o);
}
function dialSVG(P) {
  const W = 520, c = W / 2, R = 190, d2r = Math.PI / 180;
  const XY = (deg, r) => { const a = (deg * 4 - 90) * d2r; return [c + r * Math.cos(a), c + r * Math.sin(a)]; };
  let s = `<svg viewBox="0 0 ${W} ${W}" text-anchor="middle" class="jysvg prodial" role="img" aria-label="90 degree dial">`;
  s += `<circle cx="${c}" cy="${c}" r="${R}" fill="none" stroke="var(--line2)"/><circle cx="${c}" cy="${c}" r="${R - 26}" fill="none" stroke="var(--line)"/>`;
  for (let d = 0; d < 90; d++) { const L = d % 5 === 0 ? 12 : 5, [x0, y0] = XY(d, R), [x1, y1] = XY(d, R - L); s += `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="var(--${d % 5 === 0 ? 'ctl' : 'line2'})"/>`; }
  [[0, '0°'], [22.5, '22°30′'], [45, '45°'], [67.5, '67°30′']].forEach(([d, l]) => { const [x, y] = XY(d, R - 38); s += `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" class="jyh">${l}</text>`; });
  [[15, 'cardinal'], [45 + 0.01, 'fixed'], [75, 'mutable']].forEach(([d, l]) => { const [x, y] = XY(d, R - 92); s += `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" class="jyring">${l}</text>`; });
  for (const dd of [0, 30, 60]) { const [x0, y0] = XY(dd, R - 26), [x1, y1] = XY(dd, R - 70); s += `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="var(--line2)" stroke-dasharray="2 3"/>`; }
  // glyphs outside the ring, spread so they do not overlap
  const items = spreadCirc(P.map(p => ({ p, k: mod(p.lon, 90) })), 90, 2.6);
  items.forEach(it => {
    const [x0, y0] = XY(it.k, R), [x1, y1] = XY(it.d, R + 14), [tx, ty] = XY(it.d, R + 27);
    s += `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="var(--faint)"/><text x="${tx.toFixed(1)}" y="${(ty + 4).toFixed(1)}" class="${TNP[it.p.id] || it.p.id === 'ap' ? 'jyh' : 'jypl'}" style="font-family:var(--glyph)"><title>${esc(proName(it.p.id))} ${dm(it.k)}</title>${esc(proGl(it.p.id))}</text>`;
  });
  const [ax, ay] = XY(PRO.ptr, R - 2), [bx, by] = XY(PRO.ptr + 45, R - 2);
  s += `<g id="proptrg"><line x1="${bx.toFixed(1)}" y1="${by.toFixed(1)}" x2="${ax.toFixed(1)}" y2="${ay.toFixed(1)}" stroke="var(--gold)" stroke-width="1.6"/><circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="4" fill="var(--gold)"/><circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="3" fill="none" stroke="var(--gold)"/></g>`;
  return s + `<circle cx="${c}" cy="${c}" r="3" fill="var(--gold)"/></svg>`;
}
function ptrReadout(P) {
  const orb = PRO.orb, x = PRO.ptr;
  const on = P.filter(p => modDist(p.lon, x, 90) <= orb).map(p => `<span class="gold">${esc(proName(p.id))}</span> ${dm(modDist(p.lon, x, 90))}`);
  const on45 = P.filter(p => modDist(p.lon, x + 45, 90) <= orb).map(p => `${esc(proName(p.id))} ${dm(modDist(p.lon, x + 45, 90))}`);
  const mids = midPairs(P).filter(q => modDist(q.mp, x, 90) <= orb).sort((a, b) => modDist(a.mp, x, 90) - modDist(b.mp, x, 90)).map(q => `${esc(proGl(q.a.id))}/${esc(proGl(q.b.id))} <span class="muted tiny">${dm(modDist(q.mp, x, 90))}</span>`);
  return `<div class="kv"><div><b>Pointer</b><span>${dm(x)} on the dial (${['cardinal', 'fixed', 'mutable'][Math.min(2, Math.floor(x / 30))]} ${dm(x % 30)})</span></div><div><b>Points on the pointer</b><span>${on.join(', ') || '—'}</span></div><div><b>At the 45° end</b><span>${on45.join(', ') || '—'}</span></div></div><p class="small"><b>Midpoints on the pointer:</b> ${mids.join(', ') || '—'}</p>`;
}
function dialPane() {
  const P = proPts(), D = P.find(p => p.id === PRO.focus) || P[0];
  let h = `<p class="lead">The 90° dial folds the zodiac four times, so conjunctions, squares and oppositions all fall together and the 45° end of the pointer catches the semisquares and sesquisquares. Move the pointer, or jump it to a point.</p>` + proUntimed();
  h += tnpChip() + proChips('orb', [[1, '1°'], [1.5, '1½°'], [2, '2°']], PRO.orb, 'Orb');
  h += `<div class="subnav" role="group" aria-label="Jump the pointer">${P.map(p => `<button type="button" class="chip" data-pro="ptr:${mod(p.lon, 90).toFixed(2)}" title="${esc(proName(p.id))}">${esc(proGl(p.id))}</button>`).join('')}</div>`;
  h += dialSVG(P);
  h += `<label class="small" style="display:flex;gap:8px;align-items:center">Pointer <input type="range" id="proptr" min="0" max="89.75" step="0.25" value="${PRO.ptr}" style="flex:1" aria-label="Dial pointer, degrees"></label>`;
  h += `<div id="proread">${ptrReadout(P)}</div>`;
  const pics = pictures(P, D, Math.min(PRO.orb, 1));
  h += `<h4>Planetary pictures on <label><select id="profocus">${P.map(p => `<option value="${p.id}" ${p.id === D.id ? 'selected' : ''}>${esc(proName(p.id))}</option>`).join('')}</select></label></h4>`;
  h += pics.length ? table(['Picture', 'Same as', 'Orb'], pics.slice(0, 40).map(q => tr([`${esc(proGl(q.A.id))} + ${esc(proGl(q.B.id))} − ${esc(proGl(q.C.id))} = ${esc(proGl(D.id))}`, `${esc(proGl(q.A.id))}/${esc(proGl(q.B.id))} = ${esc(proGl(q.C.id))}/${esc(proGl(D.id))}`, dm(q.o)]))) + (pics.length > 40 ? `<p class="tiny muted">${pics.length - 40} more not shown.</p>` : '') : '<p class="muted small">No picture closes on this point within 1°.</p>';
  h += GUESS_S('dial', `Pictures are A + B − C on the 90° dial, orb capped at 1° (or the chosen orb if smaller). ¶Hamburg points¶The eight Hamburg points use Neely's refined Witte/Sieggrün elements (as in the Swiss Ephemeris file of fictitious bodies), Kepler orbits precessed from the 1900 equinox and seen from the Earth: they are hypothetical points, not bodies. The Aries point is 0° Aries.`);
  return box('90° dial', h);
}

// ----- harmonics -----
function harmPairs(P, n, orb) {
  const o = [];
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const d = E.sep(mod(P[i].lon * n, 360), mod(P[j].lon * n, 360)); if (d <= orb) o.push({ a: P[i], b: P[j], d }); }
  return o.sort((a, b) => a.d - b.d);
}
function harmSVG(P, n) {
  const W = 360, c = W / 2, R = 130, d2r = Math.PI / 180, XY = (deg, r) => { const a = (180 - deg) * d2r; return [c + r * Math.cos(a), c - r * Math.sin(a)]; };
  let s = `<svg viewBox="0 0 ${W} ${W}" text-anchor="middle" class="jysvg" style="max-width:380px" role="img" aria-label="Harmonic ${n} chart">`;
  s += `<circle cx="${c}" cy="${c}" r="${R}" fill="none" stroke="var(--line2)"/><circle cx="${c}" cy="${c}" r="${R - 18}" fill="none" stroke="var(--line)"/>`;
  for (let k = 0; k < 12; k++) { const [x0, y0] = XY(k * 30, R), [x1, y1] = XY(k * 30, R - 18), [sx, sy] = XY(k * 30 + 15, R - 9); s += `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="var(--line2)"/><text x="${sx.toFixed(1)}" y="${(sy + 4).toFixed(1)}" class="jysg">${['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'][k]}\uFE0E</text>`; }
  const items = spreadCirc(P.map(p => ({ p, k: mod(p.lon * n, 360) })), 360, 9);
  items.forEach(it => { const [x0, y0] = XY(it.k, R - 18), [x1, y1] = XY(it.d, R - 30), [tx, ty] = XY(it.d, R - 40); s += `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="var(--faint)"/><text x="${tx.toFixed(1)}" y="${(ty + 4).toFixed(1)}" class="jypl" style="font-family:var(--glyph)"><title>${esc(proName(it.p.id))} ${dm(it.k % 30)} ${SIGNS[Math.floor(it.k / 30)]}</title>${esc(proGl(it.p.id))}</text>`; });
  return s + `<text x="${c}" y="${c + 5}" class="jyc">H${n}</text></svg>`;
}
const HARM_NOTE = { 1: 'the natal chart itself', 2: 'oppositions: polarity and tension', 3: 'trines: ease and flow', 4: 'squares and oppositions: effort and building', 5: 'quintiles: style, skill and making', 7: 'septiles: inspiration and the uncanny', 8: 'semisquares: pressure and drive', 9: 'noviles: completion; the navamsha rests on this harmonic', 12: 'semisextiles', 16: 'the finer hard aspects' };
function harmPane() {
  const P = proPts().filter(p => p.id !== 'ap'), n = Math.max(1, Math.min(180, Math.round(+PRO.harm || 1)));
  let h = `<p class="lead">The n-th harmonic chart multiplies every longitude by n. Points that were 360°/n apart (or a multiple of it) fall together, so each harmonic shows one family of aspects as plain conjunctions.</p>` + proUntimed();
  h += proChips('harm', [1, 2, 3, 4, 5, 7, 8, 9, 11, 12, 16].map(k => [k, 'H' + k]), n, 'Harmonic');
  h += `<div class="subnav"><label class="small">Any harmonic <input type="number" id="proharm" min="1" max="180" value="${n}" style="width:72px"></label></div>`;
  h += proChips('horb', [[4, '4°'], [6, '6°'], [8, '8°']], PRO.horb, 'Orb in the harmonic chart');
  h += tnpChip();
  h += `<p class="small"><b>H${n}</b>${HARM_NOTE[n] ? ': ' + esc(HARM_NOTE[n]) : ''}. A ${PRO.horb}° conjunction here is a natal arc of ${dm(360 / n)} (or a multiple) within ${dm(PRO.horb / n)}.</p>`;
  h += harmSVG(P, n);
  const pr = harmPairs(P, n, PRO.horb);
  h += `<h4>Conjunctions in H${n}</h4>` + (pr.length ? table(['Pair', 'Natal arc', 'Orb in H' + n], pr.map(q => { const arc = E.sep(q.a.lon, q.b.lon), k = Math.round(arc * n / 360); return tr([`${esc(proName(q.a.id))} – ${esc(proName(q.b.id))}`, `${dm(arc)} (${k}×${dm(360 / n)})`, dm(q.d)]); })) : '<p class="muted small">None within this orb.</p>');
  const spec = jyMemo('hspec', PRO.horb + '|' + PRO.tnp + '|' + P.length, () => [...Array(32)].map((_, i) => { const ps = harmPairs(P, i + 1, PRO.horb); return { n: i + 1, c: ps.length, s: ps.reduce((a, q) => a + 1 - q.d / PRO.horb, 0) }; }));
  const mx = Math.max(...spec.map(x => x.s)) || 1;
  h += `<h4>Harmonic spectrum, H1 to H32</h4><p class="tiny muted">Bar length: the sum over all pairs of (1 − orb ÷ ${PRO.horb}°), so tight conjunctions weigh more. The small number is the count of pairs. Tap one to open that harmonic.</p>` + `<div class="harmspec">${spec.map(x => `<button type="button" class="chip ${x.n === n ? 'on' : ''}" data-pro="harm:${x.n}" title="H${x.n}: ${x.c} pair${x.c === 1 ? '' : 's'}, strength ${x.s.toFixed(1)}"><span>H${x.n}</span><span class="hbar" style="width:${(46 * x.s / mx).toFixed(0)}px"></span><span class="tiny muted">${x.c}</span></button>`).join('')}</div>`;
  h += GUESS_S('harm', 'Harmonic charts in the Addey style: longitude × n, tropical, conjunctions only, with a fixed orb in the harmonic chart. The spectrum is a simple weighted count, not Addey\'s vector (amplitude and phase) analysis.');
  return box('Harmonics', h);
}

// ----- lots -----
const LOT_DEF = [
  ['Fortune', 'sun', 'moon', true, 'Hermetic (Paulus)'], ['Spirit', 'moon', 'sun', true, 'Hermetic (Paulus)'], ['Eros', 'Spirit', 'venus', true, 'Hermetic (Paulus)'], ['Necessity', 'mercury', 'Fortune', true, 'Hermetic (Paulus)'],
  ['Courage', 'mars', 'Fortune', true, 'Hermetic (Paulus)'], ['Victory', 'Spirit', 'jupiter', true, 'Hermetic (Paulus)'], ['Nemesis', 'saturn', 'Fortune', true, 'Hermetic (Paulus)'],
  ['Father', 'sun', 'saturn', true, 'Dorotheus'], ['Mother', 'venus', 'moon', true, 'Dorotheus'], ['Siblings', 'saturn', 'jupiter', false, 'Dorotheus'], ['Children', 'jupiter', 'saturn', true, 'Dorotheus'],
  ['Marriage (for men)', 'saturn', 'venus', false, 'Dorotheus'], ['Marriage (for women)', 'venus', 'saturn', false, 'Dorotheus'], ['Illness', 'saturn', 'mars', true, 'al-Biruni'],
  ['Friends', 'moon', 'mercury', false, 'al-Biruni'], ['Exaltation', 'sun', '@19', 'moon@33', 'Dorotheus'], ['Death', 'moon', 'C8', false, 'al-Biruni (cast from Saturn)']
];
function lotsCompute() {
  const asc = NAT.asc.trop, day = dayBirth(), v = {}, cusps = natalChart.cusps;
  const val = k => k === 'Fortune' || k === 'Spirit' ? v[k] : k === 'C8' ? cusps[7] : k.startsWith('@') ? +k.slice(1) : NAT[k].trop;
  const out = [];
  for (const [name, A, B, rev, src] of LOT_DEF) {
    let from = A, to = B, base = asc;
    if (typeof rev === 'string') { if (!day) { from = rev.split('@')[0]; to = '@' + rev.split('@')[1]; } }
    else if (rev && !day) { from = B; to = A; }
    if (name === 'Death') base = NAT.saturn.trop;
    const lon = E.norm(base + val(to) - val(from));
    v[name] = lon;
    out.push({ name, from, to, base: name === 'Death' ? 'Saturn' : 'the Ascendant', rev, src, lon });
  }
  return { day, out };
}
const lotTerm = k => k === 'C8' ? 'the 8th cusp' : k.startsWith('@') ? (k === '@19' ? '19° Aries' : '3° Taurus') : ['Fortune', 'Spirit'].includes(k) ? 'the Lot of ' + k : nm(k);
function lotsPane() {
  if (tu()) return proNeedTime('Lots');
  const { day, out } = lotsCompute(), ay = natalChart.ayanamsa;
  let h = `<p class="lead">A lot takes the arc from one point to another and lays it off from the Ascendant. This is a ${day ? 'day' : 'night'} chart (the Sun is ${day ? 'above' : 'below'} the horizon), so lots marked "reversed by night" ${day ? 'run as written' : 'swap their two points'}.</p>`;
  h += table(['Lot', 'Arc (as used here)', 'Tropical', 'Sidereal', 'House', 'Lord', 'Source'], out.map(l => { const s = Math.floor(l.lon / 30); return tr([`<b>${esc(l.name)}</b>`, `from ${esc(lotTerm(l.from))} to ${esc(lotTerm(l.to))}, from ${esc(l.base)}${l.rev === true ? '<br><span class="tiny muted">reversed by night</span>' : typeof l.rev === 'string' ? '<br><span class="tiny muted">by night: Moon to 3° Taurus</span>' : '<br><span class="tiny muted">same by day and night</span>'}`, posShort(l.lon), posShort(E.norm(l.lon - ay)), `${E.houseOf(l.lon, natalChart.cusps)} <span class="tiny muted">(whole sign ${(s - Math.floor(NAT.asc.trop / 30) + 12) % 12 + 1})</span>`, esc(nm(RULER[s])), `<span class="tiny">${esc(l.src)}</span>`]); }));
  h += `<p class="tiny">Fortune, Spirit, Eros and Necessity match the four lots the wheel can show (the ⊗ button).</p>`;
  h += GUESS_S('lots', 'Lots of Eros and Necessity follow Paulus (Valens gives other formulas). Siblings and both Marriage lots are taken the same by day and night. ¶Night reversals¶In Pingree\'s edition of Dorotheus the lots of siblings and of marriage for men are reversed by night, in brackets; al-Biruni does not reverse them. Illness is reversed by night. ¶Death and exaltation¶The Lot of Death is cast from Saturn: from the Moon to the 8th cusp of the page\'s house system, after al-Biruni. Exaltation: by day from the Sun to 19° Aries, by night from the Moon to 3° Taurus. No lot here is cast from another house cusp or adjusted when a point is under the Sun\'s beams.');
  return box('Lots', h);
}

// ----- parans -----
const MIN_PER_DEG = 1436.06817 / 360;
const wrap180 = x => ((x % 360) + 540) % 360 - 180;
function bodyEvents(name, birth, lat, lng) {
  const lst0 = E.eclToHor(0, 0, birth, lat, lng).lst, out = [];
  const evs = (ra, dec) => { const o = [['Culminates', ra], ['Anti-culminates', ra + 180]], x = -Math.tan(lat * Math.PI / 180) * Math.tan(dec * Math.PI / 180); if (Math.abs(x) <= 1) { const h0 = Math.acos(x) * 180 / Math.PI; o.push(['Rises', ra - h0], ['Sets', ra + h0]); } return o; };
  const at = d => { const b = E.bodyEcl(name, d), q = E.eclToHor(b.lon, b.lat, d, lat, lng); return q; };
  const q0 = at(birth);
  for (const [ev, l] of evs(q0.ra, q0.dec)) {
    let off = wrap180(l - lst0) * MIN_PER_DEG;
    for (let i = 0; i < 2; i++) { const q = at(new Date(birth.getTime() + off * 60000)), f = evs(q.ra, q.dec).find(x => x[0] === ev); if (!f) { off = null; break; } off = wrap180(f[1] - lst0) * MIN_PER_DEG; }
    if (off != null) out.push({ body: name, ev, off });
  }
  return out;
}
function planetParans(orbMin) {
  return jyMemo('pparan', orbMin, () => {
    const ev = E.PLANETS.flatMap(p => bodyEvents(p, BIRTH.date, CUR.lat, CUR.lng)), out = [];
    for (let i = 0; i < ev.length; i++) for (let j = i + 1; j < ev.length; j++) {
      if (ev[i].body === ev[j].body) continue;
      let d = Math.abs(ev[i].off - ev[j].off); d = Math.min(d, 1436.06817 - d);
      if (d <= orbMin) out.push({ a: ev[i], b: ev[j], d });
    }
    return out.sort((x, y) => x.d - y.d);
  });
}
// latitudes where a star event and a planet event share one local sidereal time (positions held at the birth moment)
function paranLatitudes(star, planet) {
  const d2r = Math.PI / 180, eps = 23.4392911 - 0.0130042 * (E.time(BIRTH.date).tt / 36525);
  const eq = (l, b) => { const L = l * d2r, B = b * d2r, e = eps * d2r; return { ra: E.norm(Math.atan2(Math.sin(L) * Math.cos(e) - Math.tan(B) * Math.sin(e), Math.cos(L)) / d2r), dec: Math.asin(Math.sin(B) * Math.cos(e) + Math.cos(B) * Math.sin(e) * Math.sin(L)) / d2r }; };
  const s = eq(star.lon, star.b), pb = E.bodyEcl(planet, BIRTH.date), p = eq(pb.lon, pb.lat);
  const evAt = (o, ev, phi) => { if (ev === 'Culminates') return o.ra; if (ev === 'Anti-culminates') return o.ra + 180; const x = -Math.tan(phi * d2r) * Math.tan(o.dec * d2r); if (Math.abs(x) > 1) return null; const h0 = Math.acos(x) / d2r; return ev === 'Rises' ? o.ra - h0 : o.ra + h0; };
  const EV = ['Rises', 'Sets', 'Culminates', 'Anti-culminates'], out = [];
  for (const se of EV) for (const pe of EV) {
    if (['Culminates', 'Anti-culminates'].includes(se) && ['Culminates', 'Anti-culminates'].includes(pe)) continue; // these do not depend on latitude
    const f = phi => { const a = evAt(s, se, phi), b = evAt(p, pe, phi); return a == null || b == null ? null : wrap180(a - b); };
    let prev = null, pphi = null;
    for (let phi = -66; phi <= 66.001; phi += 0.5) {
      const v = f(phi);
      if (v != null && prev != null && Math.sign(v) !== Math.sign(prev) && Math.abs(v - prev) < 90) {
        let lo = pphi, hi = phi, flo = prev;
        for (let k = 0; k < 30; k++) { const mid = (lo + hi) / 2, fm = f(mid); if (fm == null) break; if (Math.sign(fm) === Math.sign(flo)) { lo = mid; flo = fm; } else hi = mid; }
        out.push({ se, pe, lat: (lo + hi) / 2 });
      }
      prev = v; pphi = phi;
    }
  }
  return out;
}
const latTxt = l => `${dm(l)} ${l >= 0 ? 'N' : 'S'}`;
function paransPane() {
  if (tu()) return proNeedTime('Parans');
  const orb = +PRO.parOrb || 2.5, pp = planetParans(orb);
  let h = `<p class="lead">A paran pairs two bodies that reach the horizon or the meridian at the same moment of the birth day, seen from the birthplace. Birth-day star parans lists star–planet parans; here are the planet–planet parans and, for any star, the latitudes where each of its parans with a planet is exact.</p>`;
  h += proChips('parOrb', [[1, '1 min'], [2.5, '2.5 min'], [4, '4 min']], orb, 'Orb (minutes of time)');
  h += `<h4>Planet with planet, birth day</h4>` + (pp.length ? table(['Paran', 'Time from birth', 'Orb'], pp.map(q => tr([`${esc(q.a.body)} ${q.a.ev.toLowerCase()} as ${esc(q.b.body)} ${q.b.ev.toLowerCase()}`, `${q.a.off < 0 ? '−' : '+'}${Math.floor(Math.abs(q.a.off) / 60)}h ${String(Math.round(Math.abs(q.a.off) % 60)).padStart(2, '0')}m`, `${q.d.toFixed(1)} min`]))) : '<p class="muted small">No planet–planet paran within this orb.</p>');
  const stars = (ALF_NOW || []).slice().sort((a, b) => (a.m || 9) - (b.m || 9));
  const st = stars.find(x => x.n === PRO.parStar) || stars.find(x => PARANS[0] && x.n === PARANS[0].star.n) || stars.find(x => x.n === 'Regulus') || stars[0];
  if (st) {
    // Public mode: no order, highlight or distance from the birth latitude, because each of them tells it. North to south instead.
    const near = x => Math.abs(x.lat - CUR.lat), pub = S.redact;
    const rows = jyMemo('plat', st.n, () => E.PLANETS.flatMap(p => paranLatitudes(st, p).map(x => Object.assign({ p }, x)))).slice().sort((a, b) => (pub ? b.lat - a.lat : near(a) - near(b)));
    h += `<h4>Paran latitudes for <label><select id="proparstar">${stars.map(x => `<option value="${esc(x.n)}" ${x === st ? 'selected' : ''}>${esc(x.n)}</option>`).join('')}</select></label></h4>`;
    h += `<p class="tiny muted">${pub ? 'From north to south; the distance from the birth latitude is hidden in public mode.' : 'Nearest to the birth latitude first. Rows within 1° of it are highlighted.'} Star culminating with planet culminating (and the anti-culminations) holds at every latitude or none, so those pairs are left out.</p>`;
    h += rows.length ? table(['Star', 'Planet', 'Latitude'].concat(pub ? [] : 'From the birth latitude'), rows.map(x => tr([`${esc(st.n)} ${x.se.toLowerCase()}`, `${esc(x.p)} ${x.pe.toLowerCase()}`, latTxt(x.lat)].concat(pub ? [] : `${dm(x.lat - CUR.lat)} ${x.lat >= CUR.lat ? 'north' : 'south'}`), !pub && near(x) <= 1 ? 'class="cur"' : ''))) : '<p class="muted small">This star makes no latitude-dependent paran between 66° S and 66° N.</p>';
  }
  h += GUESS_S('parans', 'Planet–planet parans: rising, setting, upper and lower culmination times on the birth day (birth ± 12 hours), each refined for the planet\'s motion; refraction and the Sun\'s and Moon\'s disc are ignored. ¶Paran latitudes¶Paran latitudes hold both positions fixed at the birth moment, so a Moon paran latitude can be off by a degree or two (Brady\'s method uses the whole day). Latitudes are searched from 66° S to 66° N.');
  return box('Parans', h);
}

// ----- returns -----
function lonAt(name, d, sid) { const l = E.bodyEcl(name, d).lon; return sid ? E.norm(l - E.lahiri(E.time(d))) : l; }
function findCrossings(name, target, from, to, step, sid) {
  const out = [], f = d => wrap180(lonAt(name, d, sid) - target);
  let t0 = from.getTime(), f0 = f(from);
  for (let t = t0 + step * 864e5; t <= to.getTime() + step * 864e5; t += step * 864e5) {
    const f1 = f(new Date(t));
    if (Math.sign(f1) !== Math.sign(f0) && Math.abs(f1 - f0) < 90) {
      let lo = t0, hi = t, flo = f0;
      for (let k = 0; k < 40 && hi - lo > 30000; k++) { const m = (lo + hi) / 2, fm = f(new Date(m)); if (Math.sign(fm) === Math.sign(flo)) { lo = m; flo = fm; } else hi = m; }
      const d = new Date((lo + hi) / 2); if (d >= from && d <= to) out.push({ date: d, retro: f1 < f0 });
    }
    t0 = t; f0 = f1;
  }
  return out;
}
const STEP = { Moon: 0.5, Mercury: 1, Venus: 1, Mars: 2, Jupiter: 5, Saturn: 8, Uranus: 15, Neptune: 15, Pluto: 15 };
// passes within a few months of each other (a retrograde loop) count as one return
function groupPasses(xs, gapDays) { const g = []; xs.forEach(x => { const last = g[g.length - 1]; if (last && x.date - last[last.length - 1].date < gapDays * 864e5) last.push(x); else g.push([x]); }); return g; }
function returnsPane() {
  const sid = !!PRO.rSid, p = place(), now = S.date, Y = 365.2422 * 864e5, tz = tzOf();
  const nat = k => sid ? NAT[k].sid : NAT[k].trop;
  let h = `<p class="lead">A return is the moment a planet comes back to its birth degree. Each return opens that planet's cycle again; the chart of the moment, cast for where you are, colours the cycle.</p>`;
  h += proChips('rSid', [[0, 'Tropical'], [1, frameText('Sidereal (Lahiri)')]], sid ? 1 : 0, 'Zodiac');
  h += '<h4>Lunar returns</h4>';
  if (tu()) h += v5Need('Not shown without a birth time: the Moon\'s birth degree is then a noon guess, and a return could be half a day out.');
  else {
    const moon = jyMemo('lret', sid + '|' + Math.floor(now / 864e5), () => findCrossings('Moon', nat('moon'), new Date(now - 30 * 864e5), new Date(now.getTime() + 90 * 864e5), STEP.Moon, sid).map(x => x.date.getTime()));
    const ang = d => jyMemo('rang', d + '|' + p.lat + '|' + p.lng, () => { const c = E.chart(new Date(d), p.lat, p.lng, { fast: true }); return { asc: c.pts.Ascendant.lon, mc: c.pts.Midheaven.lon, cusps: c.cusps, moon: c.pts.Moon.lon }; });
    const ap = d => { const a = ang(d); return [posShort(a.asc), posShort(a.mc), String(E.houseOf(a.moon, a.cusps))]; };
    const prevIdx = moon.filter(d => d <= now.getTime()).length - 1;
    h += table(['Date', 'Ascendant', 'Midheaven', 'Moon in house'], moon.slice(Math.max(0, prevIdx), prevIdx + 4).map((d, i) => tr([fdt(new Date(d), tz), ...ap(d)], i === 0 && prevIdx >= 0 ? NOW_ROW : '')));
    h += `<p class="tiny">Angles and houses (${houseWord()}) for ${esc(p.name)} at the moment of return. The highlighted row is the lunar month running on ${fdate(now, tz)}.</p>`;
  }
  const birth = BIRTH.date, rows = [];
  for (const [name, back, fwd, gap] of [['Mercury', 1.2, 2, 60], ['Venus', 1.2, 2, 80], ['Mars', 2.5, 3, 120], ['Jupiter', 13, 13, 250], ['Saturn', 31, 31, 300]]) {
    const from = new Date(Math.max(birth.getTime() + 20 * 864e5, now - back * Y)), to = new Date(now.getTime() + fwd * Y);
    const xs = jyMemo('pret', name + '|' + sid + '|' + Math.floor(now / (30 * 864e5)), () => findCrossings(name, nat(name.toLowerCase()), from, to, STEP[name], sid).map(x => ({ date: x.date.getTime(), retro: x.retro })));
    groupPasses(xs.map(x => ({ date: new Date(x.date), retro: x.retro })), gap).forEach(g => rows.push({ name, g }));
  }
  const cycles = [['Uranus', 'uranus', 180, 'Uranus opposite its birth place'], ['Neptune', 'neptune', 90, 'Neptune square its birth place'], ['Pluto', 'pluto', 90, 'Pluto square its birth place'], ['Uranus', 'uranus', 0, 'Uranus return'], ['Saturn', 'saturn', 180, 'Saturn opposite its birth place']];
  const cyc = [];
  for (const [name, id, a, label] of cycles) {
    const xs = jyMemo('cret', name + a + '|' + sid, () => findCrossings(name, E.norm(nat(id) + a), new Date(birth.getTime() + Y), new Date(birth.getTime() + 95 * Y), STEP[name], sid).map(x => ({ date: x.date.getTime(), retro: x.retro })));
    groupPasses(xs.map(x => ({ date: new Date(x.date), retro: x.retro })), 400).forEach(g => cyc.push({ name, label, g }));
  }
  const pass = g => g.map(x => `${fdate(x.date, tz)}${x.retro ? ' ℞' : ''}`).join(', ');
  const ageAt = d => ((d - birth) / Y).toFixed(1);
  // outside the closed note: a planet that turns near its birth degree can cross once at one birth hour and three times at another
  if (tu()) h += v5Need('Without a birth time, the dates below can be a few days out. Where a planet turns close to the degree it is returning to, it may also cross more or fewer times than shown.');
  h += `<h4>Planetary returns near ${fdate(now, tz)}</h4>` + table(['Planet', 'Passes over the birth degree', 'Age'], rows.sort((a, b) => a.g[0].date - b.g[0].date).map(r => curRow(esc(r.name), [pass(r.g), ageAt(r.g[0].date)], r.g[0].date <= now && r.g[r.g.length - 1].date.getTime() >= now - 30 * 864e5)));
  h += `<p class="tiny">Mercury, Venus and Mars: about a year back to two or three years ahead. Jupiter and Saturn: every return in about a 13- and 31-year window. ℞: the planet crosses backwards.</p>`;
  h += `<h4>Life cycles</h4>` + table(['Cycle', 'Passes', 'Age'], cyc.sort((a, b) => a.g[0].date - b.g[0].date).map(r => curRow(esc(r.label), [pass(r.g), ageAt(r.g[0].date)], r.g[0].date <= now && now - r.g[r.g.length - 1].date < 200 * 864e5)));
  h += `<p class="tiny">Both returns have a chart of their own${tu() ? ", which needs the birth time. " : ", from the buttons at the top. "}The lunar one follows the date in the controls.</p>`;
  h += GUESS_S('returns', `Returns are found to the minute on the apparent geocentric longitude${sid ? ' minus the Lahiri ayanamsa of the moment (sidereal returns drift about 20 minutes later per year against tropical ones)' : ''}. ¶Passes and charts¶Passes within a few months of each other count as one return. The return chart's angles are cast for the place in the controls.`);
  return box('Returns', wheelBtns('return', 'lunar') + h);
}

// ----- primary directions (Placidus semi-arc) -----
function mundane(ha, dec, phi) {
  const x = Math.tan(phi * Math.PI / 180) * Math.tan(dec * Math.PI / 180);
  if (Math.abs(x) >= 1) return null;
  const DSA = 90 + Math.asin(x) * 180 / Math.PI, NSA = 180 - DSA, H = wrap180(ha);
  const M = Math.abs(H) <= DSA ? 90 + 90 * H / DSA : 270 + 90 * (H > 0 ? H - 180 : H + 180) / NSA;
  return { DSA, NSA, M: E.norm(M), ha: H };
}
function haAt(M, o) { M = E.norm(M); return M <= 180 ? (M - 90) / 90 * o.DSA : 180 + (M - 270) / 90 * o.NSA; }
const PD_ASP = [[0, 'conjunction', '☌'], [60, 'sextile', '⚹'], [-60, 'sextile', '⚹'], [90, 'square', '□'], [-90, 'square', '□'], [120, 'trine', '△'], [-120, 'trine', '△'], [180, 'opposition', '☍']];
const PD_PROM = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'node_true'];
const PD_SIG = ['asc', 'mc', 'sun', 'moon'];
function primaryDirections() {
  return jyMemo('pd', PRO.pdType, () => {
    const lat = CUR.lat, lng = CUR.lng, bd = BIRTH.date, zod = PRO.pdType === 'zod', out = [], MAX = 100;
    const eq = (lon, b) => { const q = E.eclToHor(lon, b, bd, lat, lng); return { ha: q.haDeg, dec: q.dec }; };
    const bl = id => { const k = ID_NAME[id]; return E.PLANETS.includes(k) ? E.bodyEcl(k, bd).lat : 0; };
    const sig = {};
    for (const id of PD_SIG) {
      if (id === 'asc') sig[id] = { M: 0, angle: true }; else if (id === 'mc') sig[id] = { M: 90, angle: true };
      else { const q = eq(NAT[id].trop, bl(id)), m = mundane(q.ha, q.dec, lat); if (m) sig[id] = Object.assign(m, { angle: false }); }
    }
    for (const pid of PD_PROM) {
      for (const [k, an, g] of PD_ASP) {
        let P;
        if (zod) { const q = eq(E.norm(NAT[pid].trop + k), k === 0 ? bl(pid) : 0); P = mundane(q.ha, q.dec, lat); }
        else { const q = eq(NAT[pid].trop, bl(pid)); P = mundane(q.ha, q.dec, lat); }
        if (!P) continue;
        for (const sid of PD_SIG) {
          const S0 = sig[sid]; if (!S0 || sid === pid) continue;
          const tgt = zod ? S0.M : S0.M + k; // zodiacal: the aspect point goes to the significator; mundane: the body goes to the aspect place in mundo
          const direct = E.norm(haAt(tgt, P) - P.ha);
          if (direct > 0 && direct <= MAX) out.push({ pid, sid, k, an, g, arc: direct, conv: false });
          let conv;
          if (S0.angle) conv = E.norm(P.ha - haAt(tgt, P));
          else { const back = zod ? P.M : P.M - k; conv = E.norm(haAt(back, S0) - S0.ha); }
          if (conv > 0 && conv <= MAX) out.push({ pid, sid, k, an, g, arc: conv, conv: true });
        }
      }
    }
    return out.sort((a, b) => a.arc - b.arc);
  });
}
function primaryPane() {
  if (tu()) return proNeedTime('Primary directions');
  const key = PRO.pdKey === 'ptolemy' ? 1 : 0.98564733, Y = 365.2422 * 864e5, birth = BIRTH.date, now = S.date, tz = tzOf();
  const all = primaryDirections().map(d => Object.assign({}, d, { years: d.arc / key, date: new Date(birth.getTime() + d.arc / key * Y) }));
  const ageNow = (now - birth) / Y, list = PRO.pdWin === 'all' ? all : all.filter(d => Math.abs(d.years - ageNow) <= 5);
  let h = `<p class="lead">A primary direction turns the sky forward by the Earth's daily rotation after birth: each degree of turning stands for about one year of life. A direction perfects when a planet (or one of its aspects) is carried to the Ascendant, the Midheaven, the Sun or the Moon.</p>`;
  h += proChips('pdType', [['zod', 'Zodiacal'], ['mun', 'Mundane']], PRO.pdType, 'Type');
  h += proChips('pdKey', [['naibod', 'Naibod key'], ['ptolemy', 'Ptolemy key (1° = 1 year)']], PRO.pdKey, 'Time key');
  h += proChips('pdWin', [['near', '5 years either side of the date'], ['all', 'Whole life (arcs to 100°)']], PRO.pdWin, 'Show');
  const nxt = all.find(d => d.date > now);
  h += `<div class="youhere">You are here: age ${ageNow.toFixed(1)} on ${fdate(now, tz)}.${nxt ? ` Next: ${esc(proName(nxt.pid))} ${nxt.g} ${nxt.k ? (nxt.k > 0 ? 'sinister ' : 'dexter ') : ''}to ${esc(proName(nxt.sid))}${nxt.conv ? ' (converse)' : ''}, ${fdate(nxt.date, tz)}.` : ''}</div>`;
  let marked = false;
  const rows = list.map(d => { const next = !marked && d.date > now; if (next) marked = true; return curRow(fdate(d.date, tz), [d.years.toFixed(2), dm(d.arc), `${esc(proGl(d.pid))} ${esc(proName(d.pid))} ${d.k === 0 ? '☌' : d.g + ' ' + (PRO.pdType === 'zod' ? (d.k > 0 ? 'sin.' : 'dex.') : (d.k > 0 ? 'sin.' : 'dex.'))}`, esc(proName(d.sid)), d.conv ? 'converse' : 'direct'], next, 'next'); });
  h += rows.length ? table(['Date', 'Age', 'Arc', 'Promissor', 'Significator', 'Motion'], rows) : '<p class="muted small">No direction perfects in this window.</p>';
  h += `<p class="tiny">sin.: sinister aspect (cast forward in the zodiac); dex.: dexter (cast backward). Direct: the promissor is carried to the significator by the daily turning; converse: the significator is carried to the promissor. The gold row is the next direction after the date.</p>`;
  h += GUESS_S('primary', `Placidus semi-arc directions. Zodiacal: the promissor's aspect point is taken on the ecliptic without latitude (the conjunction keeps the planet's own latitude) and carried to the significator's place in mundo; the Sun and Moon as significators keep their latitude. ¶Mundane and key¶Mundane: the planet itself, with latitude, goes to the same proportional semi-arc place as the significator, aspects counted in thirds of the quadrants. Naibod key: 0°59′08″ of arc per year. ¶Left out¶Points that never rise or set at the birth latitude are skipped. No parallels, antiscia or rapt parallels.`);
  return box('Primary directions', h);
}

function proPane() {
  const sub = PRO_SUBS.some(x => x[0] === PRO.sub) ? PRO.sub : 'mid';
  const nav = `<div class="subnav picker" role="group" aria-label="Pro math">${PRO_SUBS.map(([k, v]) => `<button class="chip ${sub === k ? 'on' : ''}" data-pro="sub:${k}" aria-pressed="${sub === k}">${esc(v)}</button>`).join('')}</div>`;
  let body;
  try { body = sub === 'mid' ? midPane() : sub === 'dial' ? dialPane() : sub === 'harm' ? harmPane() : sub === 'lots' ? lotsPane() : sub === 'parans' ? paransPane() : sub === 'returns' ? returnsPane() : sub === 'ast' ? astPane() : sub === 'acg' ? acgPane() : primaryPane(); }
  catch (e) { console.error(e); body = box('Something went wrong', `<p class="mono small">${esc(e.message)}</p>`); }
  const note = ['returns', 'primary'].includes(sub) ? `<p class="tiny muted">"You are here" follows the date in the controls (${fdt(S.date)}).</p>` : '';
  return nav + note + withPlain(body, sub);
}
document.addEventListener('click', ev => {
  const t = ev.target.closest('[data-pro]'); if (!t) return;
  const [k, v] = t.dataset.pro.split(':');
  if (k === 'sub') PRO.sub = v;
  else if (k === 'tnp' || k === 'rSid') PRO[k] = v === '1';
  else if (['mod', 'orb', 'harm', 'horb', 'parOrb', 'ptr'].includes(k)) PRO[k] = parseFloat(v);
  else if (['pdKey', 'pdType', 'pdWin', 'acgSet'].includes(k)) PRO[k] = v;
  else return;
  proSave(); REFOCUS = `[data-pro="${t.dataset.pro}"]`; KEEP = `[data-pro="${t.dataset.pro}"]`;
  if (k === 'ptr') { REFOCUS = '#proptr'; KEEP = '#proptr'; }
  render();
});
document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.id === 'profocus') { PRO.focus = t.value; REFOCUS = KEEP = '#profocus'; }
  else if (t.id === 'proparstar') { PRO.parStar = t.value; REFOCUS = KEEP = '#proparstar'; }
  else if (t.id === 'proharm') { const n = Math.round(+t.value); if (!(n >= 1 && n <= 180)) return; PRO.harm = n; REFOCUS = KEEP = '#proharm'; }
  else if (t.id === 'proptr') { PRO.ptr = +t.value; proSave(); return; }
  else return;
  proSave(); render();
});
document.addEventListener('input', ev => {
  const t = ev.target; if (t.id !== 'proptr' || !CUR) return;
  PRO.ptr = +t.value;
  const P = proPts(), svg = document.querySelector('.prodial'), rd = document.getElementById('proread');
  if (svg) { const g = document.getElementById('proptrg'), tmp = document.createElement('div'); tmp.innerHTML = dialSVG(P); const ng = tmp.querySelector('#proptrg'); if (g && ng) g.replaceWith(ng); }
  if (rd) rd.innerHTML = ptrReadout(P);
});

