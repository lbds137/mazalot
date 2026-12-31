// ---------- Jyotish tab (v4.3): Sudarsana, Ashtakavarga, Sarvatobhadra, Kota, Arudhas, Saturn, tridents, Tripataki ----------
const JY_SUBS = [['sudarsana', 'Sudarsana'], ['ashtaka', 'Ashtakavarga'], ['sbc', 'Sarvatobhadra'], ['kota', 'Kota'], ['arudha', 'Arudhas & lagnas'], ['saturn', 'Saturn timeline'], Object.defineProperty(['trident', ''], 1, { get: () => tridentName() }), ['tripataki', 'Tripataki year']];
const JY_EXTRA = {}; // panels added after v4.43 register here: JY_SUBS entry + JY_EXTRA[key] = pane function
const JY_PL = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'node_true', 'snode_true'];
const JY_SHORT = { uranus: 'Ur', neptune: 'Ne', pluto: 'Pl', lilith_mean: 'Li', sun: 'Su', moon: 'Mo', mars: 'Ma', mercury: 'Me', jupiter: 'Ju', venus: 'Ve', saturn: 'Sa', node_true: 'Ra', snode_true: 'Ke', asc: 'La' };
const JY_BENEFIC = { jupiter: 1, venus: 1, mercury: 1, moon: 1 };
const signOfSid = l => Math.floor(E.norm(l) / 30);
const jyAy = d => E.lahiri(E.time(d));
const jySid = (id, d) => {
  const t = E.time(d);
  if (id === 'node_true') return E.norm(E.nodeLon(t) - E.lahiri(t));
  if (id === 'snode_true') return E.norm(E.nodeLon(t) + 180 - E.lahiri(t));
  return E.norm(E.bodyEcl(ID_NAME[id], d).lon - E.lahiri(t));
};
const JY_CACHE = {}; // holds node places and sentences: setNode and the public-mode switch empty it
const jyForget = () => Object.keys(JY_CACHE).forEach(k => delete JY_CACHE[k]);
// The key holds the birth place and time-known state too: editing a chart can change them and keep its id and instant.
function jyMemo(name, keyParts, fn) { const k = name + '|' + (CUR ? CUR.id : '') + '|' + (BIRTH ? BIRTH.date.getTime() + '|' + BIRTH.lat + '|' + BIRTH.lng + '|' + (PLACES.birth ? PLACES.birth.tz : '') + '|' + tu() : '') + '|' + keyParts; if (!(k in JY_CACHE)) { const ks = Object.keys(JY_CACHE); if (ks.length > 60) ks.slice(0, 30).forEach(x => delete JY_CACHE[x]); JY_CACHE[k] = fn(); } return JY_CACHE[k]; }
// the sky at the scrubbed date, sidereal, with speeds
function jyTransit() {
  const p = place(), d = S.date;
  return jyMemo('tr', d.getTime() + '|' + p.lat + '|' + p.lng, () => {
    const ch = E.chart(d, p.lat, p.lng, { fast: true }), out = {};
    for (const k in ch.pts) { const id = ENGINE_ID[k]; if (JY_PL.includes(id)) out[id] = { sid: ch.pts[k].sid, speed: ch.pts[k].speed, retro: id.includes('node') || !!ch.pts[k].retro }; }
    if (JY_PL.some(id => out[id] && typeof out[id].speed !== 'number')) { const ch2 = E.chart(new Date(d.getTime() + 864e5), p.lat, p.lng, { fast: true }); for (const k in ch2.pts) { const id = ENGINE_ID[k]; if (out[id] && typeof out[id].speed !== 'number') out[id].speed = ((ch2.pts[k].sid - out[id].sid + 540) % 360) - 180; } }
    out.elong = E.norm(ch.pts.Moon.lon - ch.pts.Sun.lon);
    return out;
  });
}
const jyMoonBenefic = elong => V5.moonRule === 'ashtami' ? elong >= 84 && elong < 276 : elong < 180; // bright half, or the 8th of the bright half to the 8th of the dark
function jyIsBenefic(id, map, elong) {
  if (id === 'moon') return jyMoonBenefic(elong);
  if (id === 'mercury') { const s = signOfSid(map.mercury.sid); return !['sun', 'mars', 'saturn', 'node_true', 'snode_true'].some(m => map[m] && signOfSid(map[m].sid) === s); }
  return !!JY_BENEFIC[id];
}
const natElong = () => E.norm(NAT.moon.trop - NAT.sun.trop);
// 28-star scheme with Abhijit (last quarter of Uttara Ashadha plus the first fifteenth of Shravana)
const NAK28 = E.NAK.slice(0, 21).concat(['Abhijit'], E.NAK.slice(21));
function nak28(sid) { sid = E.norm(sid); const a0 = 276 + 2 / 3, a1 = 280 + 8 / 9; if (sid >= a0 && sid < a1) return 21; const i = Math.floor(sid / (40 / 3)); return i <= 20 ? i : i + 1; }
const NAK_SHORT = n => ({ 'Purva Phalguni': 'P.Phal', 'Uttara Phalguni': 'U.Phal', 'Purva Ashadha': 'P.Ash', 'Uttara Ashadha': 'U.Ash', 'Purva Bhadrapada': 'P.Bha', 'Uttara Bhadrapada': 'U.Bha', Mrigashira: 'Mriga', Punarvasu: 'Punar', Shatabhisha: 'Shata', Dhanishta: 'Dhani', Shravana: 'Shrav', Vishakha: 'Visha', Anuradha: 'Anur', Jyeshtha: 'Jyesh', Ashlesha: 'Ashle', Krittika: 'Kritt', Ashwini: 'Ashwi', Bharani: 'Bhara', Rohini: 'Rohi', Abhijit: 'Abhi' }[n] || n);
const jyGlyph = (id, cls) => `<tspan class="${cls || ''}">${JY_SHORT[id] || id}</tspan>`;
const tag = (txt, kind) => `<span class="pill ${kind || ''}">${txt}</span>`;
// A Method note is one closed line that opens on a tap, with the kinds of its sources in sight. Inside a note's text,
// ¶Heading¶ starts a new short paragraph under that heading.
const METHOD_OPEN = new Set(); // every redraw rebuilds the page, so opened notes are remembered here
const methodParas = t => { const p = t.split('¶'); let h = `<div><b>Method:</b> ${p[0]}</div>`; for (let i = 1; i < p.length; i += 2) h += `<div><h5 class="jyh">${p[i]}</h5>${p[i + 1] ?? ''}</div>`; return h; };
// one line per source; a very long entry also breaks after its semicolons
const methodSources = srcs => `<div class="tiny">${srcs.flatMap(([g, x], i) => (x.length > 450 ? x.split(/(?<=; )/) : [x]).map((s, j, all) => esc(s) + (j < all.length - 1 ? '' : ` <i class="muted">(${g})</i>${i < srcs.length - 1 ? '; ' : '.'}`))).map((s, i) => `<div>${i ? '' : '<b>Source:</b> '}${s}</div>`).join('')}</div>`;
const GUESS = (k, t, srcs) =>frameText(`<details class="note jyguess" data-method="${k}"${METHOD_OPEN.has(k) ? ' open' : ''}><summary><b>${srcs ? 'Method and sources' : 'Method'}</b>${srcs ? ` <span class="tiny">${[...new Set(srcs.map(s => s[0]))].join(', ')}</span>` : ''}</summary><div role="note">${methodParas(t)}${srcs ? methodSources(srcs) : ''}</div></details>`);
// provenance of each Method note: [tag, source]; tags are classical text, modern author, software convention, this tool's interpretation
const GUESS_S = (k, t) => GUESS(k, t, METHOD_SRC[k]);
if (typeof document !== 'undefined') document.addEventListener('toggle', ev => { const k = ev.target.dataset && ev.target.dataset.method; if (k) METHOD_OPEN[ev.target.open ? 'add' : 'delete'](k); }, true);
// closed notes do not print: open them for the printout, and close again the ones that were closed, by key, because
// a redraw in between builds new elements and remembers them as open
let PRINT_OPENED = [];
// a key some note already had open stays as it was: two notes can share one
if (typeof window !== 'undefined') window.addEventListener('beforeprint', () => { PRINT_OPENED = [...document.querySelectorAll('details.jyguess:not([open])')].map(d => { d.open = true; return d.dataset.method; }).filter(k => !METHOD_OPEN.has(k)); });
if (typeof window !== 'undefined') window.addEventListener('afterprint', () => { PRINT_OPENED.forEach(k => { METHOD_OPEN.delete(k); document.querySelectorAll(`details.jyguess[data-method="${k}"]`).forEach(d => { d.open = false; }); }); PRINT_OPENED = []; });
function needTimeBox(what, why) { return box(what, `<p class="note" role="note">This needs the birth time (${why}). Press Edit and add it to see it.</p>`); }
function jyNeedTime(what) { return needTimeBox(what, 'it is built on the rising sign'); }
function dashaNeedTime(what) { return needTimeBox(what, 'the periods are counted from the Moon’s exact place, and from a guessed time their dates can be years out'); }

// ----- 1. Sudarsana chakra -----
const HCLASS = h => [1, 4, 7, 10].includes(h) ? 'kendra' : [5, 9].includes(h) ? 'trikona' : [6, 8, 12].includes(h) ? 'dusthana' : [3, 11].includes(h) ? 'upachaya' : 'dhana';
const HCLASS_TXT = { kendra: 'angle (kendra)', trikona: 'trine (trikona)', dusthana: 'hard house (dusthana)', upachaya: 'growing house (upachaya)', dhana: 'house of holding (2nd)' };
function sudarsanaData(n = 1, pts = 'grahas') {
  const refs = [], vs = sid => E.varga(sid, n).sign;
  if (!tu()) refs.push(['lagna', 'Lagna', vs(NAT.asc.sid)]);
  if (!vargaOpen('moon', n)) refs.push(['moon', 'Moon', vs(NAT.moon.sid)]);
  if (!vargaOpen('sun', n)) refs.push(['sun', 'Sun', vs(NAT.sun.sid)]);
  const U = pts === 'upagrahas' ? upagrahas().o : null, LG = pts === 'lagnas' && !tu() ? specialLagnas().filter(x => x.lon != null).map(x => [x.n.replace(' lagna', '').slice(0, 2), x.n, x.lon]) : null;
  const src = U ? Object.keys(U).map(k => [UPA_SHORT[k], UPA_NAME[k], U[k], k]) : LG ? LG.map(x => [...x, x[1]]) : JY_PL.map(id => [JY_SHORT[id], nm(id), NAT[id].sid, id]);
  const rows = src.filter(x => !vargaOpen(x[3], n)).map(([sh, name, sid, id]) => {
    const s = vs(sid), hs = refs.map(r => (s - r[2] + 12) % 12 + 1), cls = hs.map(HCLASS);
    const good = hs.every(h => ['kendra', 'trikona'].includes(HCLASS(h))), hard = cls.every(c => c === 'dusthana'), same = cls.every(c => c === cls[0]);
    return { id, sh, name, s, hs, cls, agree: refs.length < 2 ? '' : good ? 'good' : hard ? 'hard' : same ? 'same' : '' }; // one ring has nothing to agree with
  });
  return { refs, rows, n };
}
const SUD_YEAR = 365.256364 * 864e5; // a sidereal solar year
function sudarsanaDasha(D, age) { // twelve years, one house each, and the twelve parts of the running year
  const Y = SUD_YEAR, at = k => new Date(BIRTH.date.getTime() + k * Y), y0 = age - age % 12, now = S.date, yh = age % 12, lord = V5.sudFrom === 'lord';
  const rows = [...Array(12)].map((_, i) => tr([`${y0 + i}`, fromCell(at(y0 + i), 'sud'), ORD(i + 1), ...D.refs.map(r => SIGNS[(r[2] + i) % 12])], i === yh ? NOW_ROW : ''));
  const t0 = at(age).getTime(), st = D.refs.map(r => { const s = (r[2] + yh) % 12; return !lord ? s : vargaOpen(RULER[s], D.n) ? null : E.varga(NAT[RULER[s]].sid, D.n).sign; });
  const sub = [...Array(12)].map((_, i) => { const a = t0 + i * Y / 12, b = a + Y / 12; return tr([fromCell(a, 'sudp'), fdate(new Date(b)), ...st.map(s => s == null ? 'unknown' : SIGNS[(s + i) % 12])], now >= a && now < b ? NOW_ROW : ''); });
  return `<h4>The twelve years around this one</h4>` + table(['Age', 'From', 'House', ...D.refs.map(r => 'From the ' + r[1])], rows) + `<h4>The twelve parts of this year</h4>` + v5Chips('sudFrom', [['sign', 'The year\'s sign'], ['lord', 'The sign its lord is in']], 'Start from') + table(['From', 'To', ...D.refs.map(r => r[1] + ' ring')], sub) + '<p class="tiny">Years are counted in sidereal solar years from birth; each part is a twelfth of one. Starting from the year\'s sign is the plainer count. Starting from its lord is offered because some software does so.</p>';
}
document.addEventListener('change', ev => { if (ev.target && ev.target.id === 'sudv') { V5.sudV = +ev.target.value; v5Save(); REFOCUS = KEEP = '#sudv'; render(); } });
function sudarsanaSVG(D, yrHouse) {
  const W = 520, c = W / 2, n = D.refs.length, r0 = 62, band = (c - 14 - r0) / n;
  const ang = h => Math.PI - (h - 1) * Math.PI / 6 - Math.PI / 12; // house 1 at the left, counter-clockwise, like the rising sign
  const XY = (a, r) => [c + r * Math.cos(a), c - r * Math.sin(a)];
  let s = `<svg viewBox="0 0 ${W} ${W}" text-anchor="middle" class="jysvg" role="img" aria-label="Sudarsana chakra: ${D.refs.map(r => r[1]).join(', ')} rings">`;
  if (yrHouse) { const a0 = ang(yrHouse) + Math.PI / 12, a1 = ang(yrHouse) - Math.PI / 12; const p = (a, r) => XY(a, r).map(v => v.toFixed(1)).join(','); s += `<path d="M${p(a0, r0)} L${p(a0, c - 14)} A${c - 14},${c - 14} 0 0 1 ${p(a1, c - 14)} L${p(a1, r0)} A${r0},${r0} 0 0 0 ${p(a0, r0)}Z" fill="color-mix(in srgb, var(--gold) 13%, transparent)" stroke="none"/>`; }
  for (let i = 0; i <= n; i++) s += `<circle cx="${c}" cy="${c}" r="${r0 + i * band}" fill="none" stroke="var(--line2)"/>`;
  for (let h = 1; h <= 12; h++) { const a = ang(h) + Math.PI / 12, [x0, y0] = XY(a, r0), [x1, y1] = XY(a, c - 14); s += `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="var(--line2)"/>`; const [hx, hy] = XY(ang(h), r0 - 14); s += `<text x="${hx}" y="${hy}" class="jyh">${h}</text>`; }
  s += `<text x="${c}" y="${c - 6}" class="jyc">Sudarsana</text><text x="${c}" y="${c + 10}" class="jyc tiny2">houses 1 to 12</text>`;
  D.refs.forEach((ref, ri) => {
    const rIn = r0 + ri * band, rMid = rIn + band / 2;
    for (let h = 1; h <= 12; h++) {
      const sg = (ref[2] + h - 1) % 12, a = ang(h), [sx, sy] = XY(a - Math.PI / 15, rIn + band * 0.78);
      s += `<text x="${sx}" y="${sy}" class="jysg">${SG[sg]}&#xFE0E;</text>`;
      const here = D.rows.filter(r => r.s === sg);
      const rowsN = Math.ceil(here.length / 2);
      for (let q = 0; q < rowsN; q++) { const grp = here.slice(q * 2, q * 2 + 2), [px, py] = XY(a + 0.05, rMid - 4); /* rows stack down the page, so they stay apart in the side houses too */ s += `<text x="${px}" y="${py + 4 + (q - (rowsN - 1) / 2) * 13}" class="jypl">${grp.map(r => `<tspan class="${r.agree ? 'ag-' + r.agree : ''}">${r.sh}</tspan>`).join(' ')}</text>`; }
    }
    const [lx, ly] = XY(Math.PI / 2 + 0.02, rIn + band * 0.5);
    s += `<text x="${lx}" y="${ly}" class="jyring">${ref[1]}</text>`;
  });
  return s + '</svg>';
}
function sudarsanaPane() {
  const pts = tu() ? 'grahas' : V5.sudPts, coarse = S.redact && pts !== 'grahas', vs = coarse ? [1] : coVargas(), vn = vs.includes(V5.sudV) ? V5.sudV : 1, D = sudarsanaData(vn, pts), age = Math.max(0, Math.floor((S.date - BIRTH.date) / SUD_YEAR)), yh = (age % 12) + 1;
  const agreeRows = D.rows.filter(r => r.agree);
  const line = r => `<strong>${esc(r.name)}</strong>: ${r.hs.map((h, i) => `${ORD(h)} from the ${D.refs[i][1]}`).join(', ')}`;
  const many = D.refs.length > 1, controls = `<div class="controls"><label class="small">Divisional chart <select id="sudv">${vs.map(n => `<option value="${n}" ${n === vn ? 'selected' : ''}>D${n}</option>`).join('')}</select></label></div>`;
  // an untimed chart on a day when the Sun changed sign in this division has no ring to draw
  if (!D.refs.length) return box('Sudarsana chakra', controls + `<p class="note" role="note">No ring can be drawn in D${vn}: without a birth time the rising sign is unknown, and so are the signs of the Moon and the Sun there.</p>`);
  let h = `<p class="lead">${['One chart', 'Two charts', 'Three charts'][D.refs.length - 1]} on one wheel: the houses counted from the ${D.refs.map(r => r[1]).join(', the ').replace(/, the ([^,]*)$/, ' and the $1')}.${many ? ' A planet that lands in the same kind of house in every ring speaks with one voice.' : ''}</p>`;
  h += controls + (tu() ? '' : v5Chips('sudPts', [['grahas', 'Grahas'], ['upagrahas', 'Upagrahas'], ['lagnas', 'Special lagnas']], 'Show'));
  if (coarse) h += '<p class="tiny">In public mode these points are shown in D1 only: a finer chart gives the degree of a point counted from sunrise, and so the time of sunrise.</p>';
  h += sudarsanaSVG(D, yh);
  h += `<p class="tiny">${D.refs.length < 2 ? `One ring: ${esc(D.refs[0][1])}` : `Inner ring: ${esc(D.refs[0][1])}; outer ring: ${esc(D.refs[D.refs.length - 1][1])}`}.${many ? ' <span class="ag-good-t">Gold</span>: angles and trines in every ring. <span class="ag-hard-t">Rose</span>: a hard house (6, 8, 12) in every ring. <span class="ag-same-t">Teal</span>: the same kind of house in every ring.' : ''} The shaded house is this year's Sudarsana year.</p>`;
  if (D.refs.length > 1) h += `<h4>Planets that agree across the rings</h4>` + (agreeRows.length ?ul(agreeRows.map(r => `${line(r)}: ${r.agree === 'good' ? 'strong in every ring' : r.agree === 'hard' ? 'pressed in every ring' : 'all ' + HCLASS_TXT[r.cls[0]] + 's'}.`)) : '<p class="muted small">No planet falls in the same kind of house in all the rings.</p>');
  h += `<h4>Every planet</h4>` + table(['Planet', ...D.refs.map(r => 'From ' + r[1])], D.rows.map(r => tr([`<span class="${r.agree ? 'ag-' + r.agree + '-t' : ''}">${esc(r.name)}</span>`, ...r.hs.map((x, i) => `${x} <span class="tiny">${r.cls[i]}</span>`)])));
  h += `<h4>Sudarsana year (one house a year)</h4><p>Age ${age} on ${fdate(S.date)}: the <strong>${ORD(yh)}</strong> house is lit${many ? ' in every ring' : ''}: ${D.refs.map(r => `${SIGNS[(r[2] + yh - 1) % 12]} from the ${r[1]}`).join(', ')}.</p>`;
  h += sudarsanaDasha(D, age);
  const gone = JY_PL.filter(id => vargaOpen(id, vn));
  if (tu()) h += `<p class="note" role="note">The lagna ring is hidden because the birth time is unknown.${gone.length ? ` Left out of this divisional chart for the same reason: ${andList(gone.map(id => esc(nm(id))))}.` : ''}${gone.some(id => id === 'moon' || id === 'sun') ? ` No ring is headed from ${andList(gone.filter(id => id === 'moon' || id === 'sun').map(id => esc(nm(id))))}.` : ''}</p>`;
  h += GUESS_S('sud', `${many ? '"Agree" means the planet sits in the same kind of house (angle, trine, hard house, growing house, the 2nd) counted from each ring. Gold is a stronger agreement: angles or trines in every ring, even if mixed. ' : ''}Signs are sidereal (Lahiri), whole sign.`);
  return box('Sudarsana chakra', h);
}

// ----- 2. Ashtakavarga (Parashara) -----
const AV_CONTRIB = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'lagna'];
const AV_TABLE = {
  sun: [[1, 2, 4, 7, 8, 9, 10, 11], [3, 6, 10, 11], [1, 2, 4, 7, 8, 9, 10, 11], [3, 5, 6, 9, 10, 11, 12], [5, 6, 9, 11], [6, 7, 12], [1, 2, 4, 7, 8, 9, 10, 11], [3, 4, 6, 10, 11, 12]],
  moon: [[3, 6, 7, 8, 10, 11], [1, 3, 6, 7, 10, 11], [2, 3, 5, 6, 9, 10, 11], [1, 3, 4, 5, 7, 8, 10, 11], [1, 4, 7, 8, 10, 11, 12], [3, 4, 5, 7, 9, 10, 11], [3, 5, 6, 11], [3, 6, 10, 11]],
  mars: [[3, 5, 6, 10, 11], [3, 6, 11], [1, 2, 4, 7, 8, 10, 11], [3, 5, 6, 11], [6, 10, 11, 12], [6, 8, 11, 12], [1, 4, 7, 8, 9, 10, 11], [1, 3, 6, 10, 11]],
  mercury: [[5, 6, 9, 11, 12], [2, 4, 6, 8, 10, 11], [1, 2, 4, 7, 8, 9, 10, 11], [1, 3, 5, 6, 9, 10, 11, 12], [6, 8, 11, 12], [1, 2, 3, 4, 5, 8, 9, 11], [1, 2, 4, 7, 8, 9, 10, 11], [1, 2, 4, 6, 8, 10, 11]],
  jupiter: [[1, 2, 3, 4, 7, 8, 9, 10, 11], [2, 5, 7, 9, 11], [1, 2, 4, 7, 8, 10, 11], [1, 2, 4, 5, 6, 9, 10, 11], [1, 2, 3, 4, 7, 8, 10, 11], [2, 5, 6, 9, 10, 11], [3, 5, 6, 12], [1, 2, 4, 5, 6, 7, 9, 10, 11]],
  venus: [[8, 11, 12], [1, 2, 3, 4, 5, 8, 9, 11, 12], [3, 5, 6, 9, 11, 12], [3, 5, 6, 9, 11], [5, 8, 9, 10, 11], [1, 2, 3, 4, 5, 8, 9, 10, 11], [3, 4, 5, 8, 9, 10, 11], [1, 2, 3, 4, 5, 8, 9, 11]],
  saturn: [[1, 2, 4, 7, 8, 10, 11], [3, 6, 11], [3, 5, 6, 10, 11, 12], [6, 8, 9, 10, 11, 12], [5, 6, 11, 12], [6, 11, 12], [3, 5, 6, 11], [1, 3, 4, 6, 10, 11]]
};
function ashtakavarga() {
  const sg = c => c === 'lagna' ? signOfSid(NAT.asc.sid) : signOfSid(NAT[c].sid);
  const bav = {}, sav = Array(12).fill(0);
  for (const p of GRAHA) {
    bav[p] = Array(12).fill(0);
    AV_CONTRIB.forEach((c, ci) => { if (c === 'lagna' && tu()) return; const s0 = sg(c); for (const h of AV_TABLE[p][ci]) bav[p][(s0 + h - 1) % 12]++; });
    bav[p].forEach((v, i) => { sav[i] += v; });
  }
  return { bav, sav };
}
function southGrid(vals, opts = {}) { // South Indian square, fixed signs
  const POS = [[0, 1], [0, 2], [0, 3], [1, 3], [2, 3], [3, 3], [3, 2], [3, 1], [3, 0], [2, 0], [1, 0], [0, 0]]; // Aries..Pisces as [row, col]
  const cs = 92, W = cs * 4;
  let s = `<svg viewBox="0 0 ${W} ${W}" text-anchor="middle" class="jysvg jysq" role="img" aria-label="${esc(opts.label || 'Sign grid')}">`;
  POS.forEach(([r, c], i) => {
    const x = c * cs, y = r * cs, v = vals[i], cls = opts.cls ? opts.cls(v, i) : '';
    s += `<rect x="${x}" y="${y}" width="${cs}" height="${cs}" class="jycell ${cls}"/>`;
    s += `<text x="${x + 6}" y="${y + 15}" class="jysmall" text-anchor="start">${SG[i]}&#xFE0E; ${SIGNS[i].slice(0, 3)}${opts.house ? ' · ' + opts.house(i) : ''}</text>`;
    s += `<text x="${x + cs / 2}" y="${y + cs / 2 + 12}" class="jybig">${v}</text>`;
    if (opts.sub) s += `<text x="${x + cs / 2}" y="${y + cs - 8}" class="jysmall">${opts.sub(i)}</text>`;
  });
  s += `<text x="${W / 2}" y="${W / 2 - 4}" class="jyc">${esc(opts.center || '')}</text><text x="${W / 2}" y="${W / 2 + 14}" class="jyc tiny2">${esc(opts.center2 || '')}</text>`;
  return s + '</svg>';
}
function ashtakaPane() {
  const { bav, sav } = ashtakavarga(), lag = tu() ? null : signOfSid(NAT.asc.sid), tot = sav.reduce((a, b) => a + b, 0);
  const occ = i => JY_PL.filter(id => signOfSid(NAT[id].sid) === i).map(id => JY_SHORT[id]).join(' ');
  let h = `<p class="lead">Each planet gives a point (bindu) to the signs it counts as good, measured from the seven planets and the rising sign. The combined grid adds them up: 28 is the average, above it the sign carries the weight easily, below it the sign strains.</p>`;
  h += southGrid(sav, { label: 'Sarvashtakavarga, combined points by sign', center: 'Sarvashtakavarga', center2: `total ${tot}`, house: lag == null ? null : i => 'H' + ((i - lag + 12) % 12 + 1), sub: occ, cls: v => v >= 30 ? 'hi' : v <= 24 ? 'lo' : '' });
  const tr_ = jyTransit();
  const rows = GRAHA.map(p => { const own = bav[p][signOfSid(NAT[p].sid)], ts = signOfSid(tr_[p].sid); return tr([`<strong>${esc(nm(p))}</strong>`, ...bav[p].map((v, i) => `<span class="${i === signOfSid(NAT[p].sid) ? 'avown' : ''}">${v}</span>`), `${bav[p].reduce((a, b) => a + b, 0)}`, `${own}${own >= 5 ? ' ' + tag('strong', 's') : own <= 2 ? ' ' + tag('weak', 'vs') : ''}`, `${SIGNS[ts].slice(0, 3)} ${bav[p][ts]}`]); });
  rows.push(tr(['<strong>All</strong>', ...sav.map(v => `<strong>${v}</strong>`), `<strong>${tot}</strong>`, '', '']));
  h += `<h4>Each planet's points (bhinnashtakavarga)</h4>` + table(['Planet', ...SIGNS.map(s => s.slice(0, 3)), 'Total', 'Where it sits', 'Transit now'], rows);
  h += `<p class="tiny">Underlined: the sign the planet sits in at birth. "Transit now" is the planet's own points in the sign it is passing through on ${fdate(S.date)}: 4 or more makes the transit easier, 3 or fewer harder.</p>`;
  if (tu()) h += '<p class="note">Birth time unknown: the rising sign\'s points are left out, so the totals are lower than the usual 337.</p>';
  h += GUESS_S('ashtaka', 'Parashara\'s tables (Brihat Parashara Hora Shastra), with no reductions (no trikona or ekadhipatya shodhana). They are the tables commonly taught; the text itself differs in a few cells. Signs are sidereal (Lahiri).');
  return box('Ashtakavarga', h);
}

// ----- 3. Sarvatobhadra special nakshatras -----
const SPECIAL_NAK = [[1, 'Janma', 'the birth star: body, health and the self'], [10, 'Karma', 'work, action and what you are known for'], [16, 'Sanghatika', 'alliances and the company you keep'], [18, 'Samudayika', 'the collective, welfare and gatherings'], [19, 'Aadhaana', 'conception and the ground you stand on'], [23, 'Vainasika (23rd star)', 'loss, ruin and endings'], [25, 'Manasa', 'the mind and its peace']];
function specialNaks(o = {}) {
  const base = o.base === 'asc' && !tu() ? 'asc' : 'moon';
  if (o.count === '28') { const j = nak28(NAT[base].sid); return SPECIAL_NAK.map(([k, n, d]) => { const nk = NAK28[(j + k - 1) % 28]; return { k, name: n, desc: d, i: E.NAK.indexOf(nk), nak: nk }; }); }
  if (base === 'asc') { const j = E.nak(NAT.asc.sid).i; return SPECIAL_NAK.map(([k, n, d]) => { const i = (j + k - 1) % 27; return { k, name: n, desc: d, i, nak: E.NAK[i] }; }); }
  const j = NAT.moon ? E.nak(NAT.moon.sid).i : 0, pada0 = NAT.moon ? Math.floor(E.norm(NAT.moon.sid) / (10 / 3)) : 0;
  return SPECIAL_NAK.map(([k, n, d]) => {
    let i = (j + k - 1) % 27, name = n;
    if (k === 23 && V5.vainasika === '22') { i = (j + 21) % 27; name = 'Vainasika (22nd star)'; }
    if (k === 23 && V5.vainasika === '88') { i = Math.floor(((pada0 + 87) % 108) / 4); name = 'Vainasika (88th pada)'; }
    return { k, name, desc: d, i, nak: E.NAK[i] };
  });
}
const vainasikaChips = () => v5Chips('vainasika', [['23', 'Vainasika: 23rd star'], ['22', '22nd star'], ['88', '88th pada']], 'Variant');
const SBC_CELL = (() => { // [row, col] of each of the 28 stars on the 9x9 Sarvatobhadra grid, East at the top
  const m = {};
  ['Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha'].forEach((n, k) => { m[n] = [0, k + 1]; });
  ['Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha'].forEach((n, k) => { m[n] = [k + 1, 8]; });
  ['Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Abhijit', 'Shravana'].forEach((n, k) => { m[n] = [8, 7 - k]; });
  ['Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati', 'Ashwini', 'Bharani'].forEach((n, k) => { m[n] = [7 - k, 0]; });
  return m;
})();
const SBC_AT = (() => { const m = {}; for (const n in SBC_CELL) m[SBC_CELL[n].join(',')] = n; return m; })();
function sbcVedhas(name) { // the stars a planet in this star strikes: straight across, and along both diagonals
  const [r, c] = SBC_CELL[name], out = [];
  const front = r === 0 ? [8, c] : r === 8 ? [0, c] : c === 0 ? [r, 8] : [r, 0];
  out.push(['front', SBC_AT[front.join(',')]]);
  const dirs = r === 0 ? [[1, -1], [1, 1]] : r === 8 ? [[-1, 1], [-1, -1]] : c === 0 ? [[-1, 1], [1, 1]] : [[1, -1], [-1, -1]];
  dirs.forEach((d, k) => { let rr = r + d[0], cc = c + d[1]; while (rr > 0 && rr < 8 && cc > 0 && cc < 8) { rr += d[0]; cc += d[1]; } out.push([k ? 'right' : 'left', SBC_AT[rr + ',' + cc] || null]); });
  return out;
}
const SBC_MEAN = { mars: 0.524, mercury: 0.9856, jupiter: 0.0831, venus: 0.9856, saturn: 0.0335 }; // mean daily motion, degrees
function sbcMotion(id, P) { // 'all' for the luminaries and nodes; otherwise retrograde, fast or mean
  if (!(id in SBC_MEAN)) return 'all';
  if (P.retro || P.speed < 0) return 'retro';
  return P.speed > SBC_MEAN[id] ? 'fast' : 'mean';
}
const SBC_MOTION_DIR = { retro: 'right', fast: 'left', mean: 'front' }, SBC_MOTION_TXT = { retro: 'retrograde', fast: 'fast', mean: 'at mean speed' };
function sbcPane() {
  const sp = specialNaks({ base: V5.sbBase, count: V5.sbCount }), spOf = {}; sp.forEach(x => { spOf[x.nak] = x; });
  const T = jyTransit(), cell = 50, W = cell * 9;
  const natIn = {}, trIn = {};
  JY_PL.concat(tu() ? [] : ['asc']).forEach(id => { const n = NAK28[nak28(NAT[id].sid)]; (natIn[n] = natIn[n] || []).push(id); });
  JY_PL.forEach(id => { const n = NAK28[nak28(T[id].sid)]; (trIn[n] = trIn[n] || []).push(id); });
  let s = `<svg viewBox="-2 -2 ${W + 4} ${W + 4}" text-anchor="middle" class="jysvg" role="img" aria-label="Sarvatobhadra grid, outer ring of 28 stars">`;
  // vedha lines from transiting malefics onto special stars
  const hits = [], mine = sbcPersonal(), inHits = [];
  JY_PL.forEach(id => {
    const from = NAK28[nak28(T[id].sid)], ben = jyIsBenefic(id, T, T.elong);
    if (spOf[from]) hits.push({ id, how: 'sits in', target: from, ben, kind: 'on' });
    const mo = sbcMotion(id, T[id]); sbcVedhas(from).filter(([k]) => !S.sbcMotion || mo === 'all' || SBC_MOTION_DIR[mo] === k).forEach(([k, to]) => { sbcPath(from, k).forEach(q => mine.filter(m => m.k === q).forEach(m => inHits.push({ id, ben, from, what: m.what }))); if (to && spOf[to]) hits.push({ id, mo, how: k === 'front' ? 'strikes straight across at' : `strikes along the ${k} diagonal at`, target: to, ben, kind: k, from }); });
  });
  const ctr = n => { const [r, c] = SBC_CELL[n]; return [c * cell + cell / 2, r * cell + cell / 2]; };
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
    const n = SBC_AT[r + ',' + c], x = c * cell, y = r * cell, border = r === 0 || r === 8 || c === 0 || c === 8;
    s += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" class="jycell ${n && spOf[n] ? (spOf[n].k === 1 ? 'janma' : 'special') : ''} ${border ? '' : 'inner'}"/>`;
    if (n) {
      s += `<text x="${x + cell / 2}" y="${y + 14}" class="jysmall">${esc(NAK_SHORT(n))}</text>`;
      if (spOf[n]) s += `<text x="${x + cell / 2}" y="${y + 24}" class="jytiny spn">${esc(spOf[n].name.length > 7 ? spOf[n].name.slice(0, 6) + '.' : spOf[n].name)}</text>`;
      const nat = (natIn[n] || []).map(i => JY_SHORT[i]).join(' '), trn = (trIn[n] || []).map(i => JY_SHORT[i]).join(' ');
      if (nat) s += `<text x="${x + cell / 2}" y="${y + 35}" class="jytiny natc">${nat}</text>`;
      if (trn) s += `<text x="${x + cell / 2}" y="${y + 44}" class="jytiny trc">${trn}</text>`;
    } else if (SBC_IN[r + ',' + c]) { const q = SBC_IN[r + ',' + c], me = mine.some(m => m.k === r + ',' + c); s += `<text x="${x + cell / 2}" y="${y + (q[0] === 'tithi' ? 24 : 30)}" class="${q[0] === 'letter' || q[0] === 'vowel' ? 'jypl' : 'jysmall'}" ${me ? 'style="fill:var(--gold);font-weight:700"' : ''}>${esc(sbcCellTxt(q))}</text>`; if (q[0] === 'tithi') s += `<text x="${x + cell / 2}" y="${y + 38}" class="jytiny">${q[1].d.map(i => ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'][i]).join(' ')}</text>`; }
  }
  hits.filter(x => x.from).forEach(x => { const [a, b] = ctr(x.from), [c2, d] = ctr(x.target); s += `<line x1="${a}" y1="${b}" x2="${c2}" y2="${d}" class="${x.ben ? 'vben' : 'vmal'}"/>`; });
  s += '</svg>';
  let h = `${tu() ? '' : v5Chips('sbBase', [['moon', 'The birth star'], ['asc', 'The rising star']], 'Count from')}${v5Chips('sbCount', [['27', '27 stars'], ['28', '28, with Abhijit']], 'Count')}${V5.sbBase === 'asc' || V5.sbCount === '28' ? '' : vainasikaChips()}` + `<p class="lead">Counted from ${V5.sbBase === 'asc' && !tu() ? 'the rising star' : "the birth star (the Moon's nakshatra)"}, ${esc(sp[0].nak)}, certain stars carry a fixed charge. A transiting planet that sits in one, or strikes it by vedha across the Sarvatobhadra grid, touches that part of life.</p><div class="subnav" role="group" aria-label="Vedha rule"><button type="button" class="chip ${S.sbcMotion ? 'on' : ''}" data-sbcmotion="1" aria-pressed="${S.sbcMotion ? 'true' : 'false'}">Vedha by motion</button></div>${s}`;
  h += `<p class="tiny">East is at the top. <span class="natc">Upper letters: birth positions.</span> <span class="trc">Lower letters: the sky on ${fdate(S.date)}.</span> Lines: a transiting planet striking a special star (<span class="rose">rose</span> malefic, <span class="teal">teal</span> benefic).</p>`;
  h += `<h4>The special stars</h4>` + table(['Count', 'Name', 'Star', lensHead('nak'), 'Carries', 'Birth planets', 'Sky now'], sp.map(x => tr([x.k, `<strong>${x.name}</strong>`, esc(x.nak), esc(lensDeity('nak', x.nak)), esc(x.desc), (natIn[x.nak] || []).map(i => esc(nm(i))).join(', ') || '—', (trIn[x.nak] || []).map(i => esc(nm(i))).join(', ') || '—'])));
  h += `<h4>Touched now</h4>` + (hits.length ? ul(hits.map(x => `${x.ben ? tag('benefic', 'm') : tag('malefic', 'vs')} transiting <strong>${esc(nm(x.id))}</strong>${T[x.id].retro && !x.id.includes('node') ? ' ℞' : ''} ${x.how} your <strong>${spOf[x.target].name}</strong> star (${esc(x.target)})${x.from && x.from !== x.target ? `, from ${esc(x.from)}${S.sbcMotion && x.mo !== 'all' ? `, ${SBC_MOTION_TXT[x.mo]}` : ''}` : ''}.`)) : '<p class="muted small">No transiting planet sits in or strikes a special star on this date.</p>');
  h += `<h4>Struck inside the grid</h4><p class="small">A vedha also reaches the signs, letters, tithi groups and weekdays it passes over. In gold: the cells of this chart. <label>First letter of a name <select id="sbletter"><option value="">none</option>${SBC_LETTERS.map(l => `<option ${l === V5.sbLetter ? 'selected' : ''}>${l}</option>`).join('')}</select></label></p>` + (inHits.length ? ul(inHits.map(x => `${x.ben ? tag('benefic', 'm') : tag('malefic', 'vs')} <strong>${esc(nm(x.id))}</strong>${lensTag(x.id)} in ${esc(x.from)} passes over ${esc(x.what)}.`)) : '<p class="muted small">No transiting planet passes over one of these cells on this date.</p>');
  h += GUESS_S('sbc', `Counts use ${V5.sbCount === '28' ? '28 stars, with Abhijit,' : '27 stars'} from the ${V5.sbBase === 'asc' && !tu() ? 'rising star' : 'birth star'}, that star counted as the 1st. ¶Vainasika¶Vainasika is the 23rd star, as in the Sarvatobhadra list; other teachings use the 22nd star from the Moon\'s star, or the star holding the 88th pada from the Moon\'s pada, and these can name a different star. ¶Left out¶Jati, Desha and Abhisheka need caste, country and coronation data, so they are left out. ¶The grid¶The grid uses 28 stars with Abhijit; counting the special stars with it too moves most of those from the 10th on. Each weekday shares a cell with one of the five tithi groups. ¶Vedha¶Both vedha rules are taught. By default every planet strikes in all three directions (front, left diagonal and right diagonal). ¶Vedha by motion¶With Vedha by motion on, a retrograde planet strikes only to the right, a fast one only to the left and one at mean speed only to the front; the Sun, the Moon, Rahu and Ketu keep all three. Fast means quicker than the planet\'s mean daily motion. ${S.sbcMotion ? 'Vedha by motion is on.' : 'All three directions are in use.'}`);
  return box('Sarvatobhadra: special nakshatras', h);
}

// ----- 4. Kota chakra -----
const KOTA_ZONE = k => V5.kotaPlan === 'narapati' // Narapati's plan: stones 5, 12, 19, 26 on the wall and 6, 13, 20, 27 outside
  ? ([4, 11, 18, 25].includes(k) ? 'Stambha' : [3, 10, 17, 24].includes(k) ? 'Durgantara' : [2, 5, 9, 12, 16, 19, 23, 26].includes(k) ? 'Praakaara' : 'Bahya')
  : ([4, 11, 18, 25].includes(k) ? 'Stambha' : [3, 5, 10, 12, 17, 19, 24, 26].includes(k) ? 'Durgantara' : [2, 6, 9, 13, 16, 20, 23, 27].includes(k) ? 'Praakaara' : 'Bahya');
const KOTA_ZONE_TXT = { Stambha: 'the pillar, the core', Durgantara: 'the interior, inside the walls', Praakaara: 'the wall', Bahya: 'outside the walls' };
const KOTA_DIR = ['East', 'South', 'West', 'North'], KOTA_GATE = ['north-east', 'south-east', 'south-west', 'north-west'];
// the guard by the birth star's pada (Jagannatha Hora's table, as in PyJHora): 0 Sun, 1 Moon, 2 Mars, 3 Mercury, 4 Jupiter, 5 Venus, 6 Saturn, 7 Rahu
const KOTA_PALA = [[5,5,5,1],[1,1,1,1],[0,0,0,0],[0,1,1,1],[1,1,2,2],[2,2,2,5],[2,2,7,7],[7,7,7,3],[3,3,3,3],[6,6,6,6],[6,3,3,3],[3,3,6,6],[6,7,3,3],[6,6,1,1],[1,1,1,4],[4,4,4,4],[4,4,4,4],[4,1,1,1],[1,1,6,6],[6,4,6,3],[6,6,5,5],[3,3,3,3],[3,3,3,3],[3,7,7,7],[7,7,4,4],[4,4,5,5],[4,4,5,5]];
const KOTA_PALA_ID = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu'];
function kotaPos(k) { const q = Math.floor((k - 1) / 7), w = (k - 1) % 7 + 1; return { q, w, zone: KOTA_ZONE(k), way: w < 4 ? 'entering' : w === 4 ? 'pillar' : 'leaving' }; }
function kotaPane() {
  const j28 = nak28(NAT.moon.sid), T = jyTransit();
  const countOf = sid => (nak28(sid) - j28 + 28) % 28 + 1;
  const swami = coLordPick(signOfSid(NAT.moon.sid)).lord, bn = E.nak(NAT.moon.sid), paala = KOTA_PALA_ID[KOTA_PALA[bn.i][bn.pada - 1]];
  const W = 400, c = W / 2, half = { Bahya: 190, Praakaara: 145, Durgantara: 100, Stambha: 55 }, mid = { Bahya: 167, Praakaara: 122, Durgantara: 78 };
  const CORNER = [[-1, -1], [1, -1], [1, 1], [-1, 1]], CARD = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // East at the top, South to the right
  const xy = k => { const p = kotaPos(k); if (p.w === 4) { const d = CARD[p.q]; return [c + d[0] * 34, c + d[1] * 34]; } if (p.w < 4) { const d = CORNER[p.q], m = mid[p.zone]; const cd = CARD[p.q]; return [c + d[0] * m * 0.86 + cd[0] * 14, c + d[1] * m * 0.86 + cd[1] * 14]; } const d = CARD[p.q], m = mid[p.zone], cd = CORNER[(p.q + 1) % 4], off = V5.kotaPlan === 'narapati' && p.w === 7 ? 70 : V5.kotaPlan === 'narapati' && p.w === 6 ? -18 : 22; return [c + d[0] * m + (d[0] ? 0 : cd[0] * off), c + d[1] * m + (d[1] ? 0 : cd[1] * off)]; };
  const natAt = {}, trAt = {};
  JY_PL.forEach(id => { const k = countOf(NAT[id].sid); (natAt[k] = natAt[k] || []).push(id); const k2 = countOf(T[id].sid); (trAt[k2] = trAt[k2] || []).push(id); });
  let s = `<svg viewBox="-34 0 ${W + 68} ${W}" text-anchor="middle" class="jysvg" role="img" aria-label="Kota chakra, the fortress">`;
  for (const z of ['Bahya', 'Praakaara', 'Durgantara', 'Stambha']) s += `<rect x="${c - half[z]}" y="${c - half[z]}" width="${2 * half[z]}" height="${2 * half[z]}" class="kz kz-${z}"/>`;
  CORNER.forEach(d => { s += `<line x1="${c + d[0] * 55}" y1="${c + d[1] * 55}" x2="${c + d[0] * 190}" y2="${c + d[1] * 190}" class="kroad"/>`; });
  CARD.forEach(d => { s += `<line x1="${c + d[0] * 55}" y1="${c + d[1] * 55}" x2="${c + d[0] * 190}" y2="${c + d[1] * 190}" class="kroad exit"/>`; });
  s += `<text x="${c}" y="10" class="jytiny">EAST</text><text x="${W - 4}" y="${c}" class="jytiny" text-anchor="end">SOUTH</text><text x="${c}" y="${W - 3}" class="jytiny">WEST</text><text x="5" y="${c}" class="jytiny" text-anchor="start">NORTH</text>`;
  for (let k = 1; k <= 28; k++) {
    const [x, y] = xy(k), nk = NAK28[(j28 + k - 1) % 28], nat = (natAt[k] || []).map(i => JY_SHORT[i]).join(' '), trn = (trAt[k] || []).map(i => JY_SHORT[i]).join(' ');
    s += `<g class="kstar ${k === 1 ? 'janma' : ''}"><circle cx="${x}" cy="${y}" r="3" class="kdot"/><text x="${x}" y="${y - 6}" class="jytiny">${k} ${esc(NAK_SHORT(nk))}</text>${nat ? `<text x="${x}" y="${y + 11}" class="jytiny natc">${nat}</text>` : ''}${trn ? `<text x="${x}" y="${y + (nat ? 19 : 11)}" class="jytiny trc">${trn}</text>` : ''}</g>`;
  }
  s += `</svg>`;
  const row = (id, sid, map, elong, isNow) => {
    const k = countOf(sid), p = kotaPos(k), ben = jyIsBenefic(id, map, elong), retro = isNow ? map[id].retro : (id.includes('node') || !!(natalChart.pts[ID_NAME[id]] || {}).retro);
    const way = p.way === 'pillar' ? 'in the pillar' : (p.way === 'entering') !== retro ? 'moving in' : 'moving out';
    const flag = !ben && (p.zone === 'Stambha' || way === 'moving in') ? tag('pressing in', 'vs') : ben && p.zone !== 'Bahya' ? tag('guarding', 'm') : ben && way === 'moving out' ? tag('withdrawing', '') : '';
    return tr([`${esc(nm(id))}${retro && !id.includes('node') ? ' ℞' : ''}`, ben ? 'benefic' : 'malefic', `${k} · ${esc(NAK28[nak28(sid)])}`, `${p.zone} (${KOTA_ZONE_TXT[p.zone]})`, `${KOTA_DIR[p.q]} side, ${way}`, flag]);
  };
  let h = v5Chips('kotaPlan', [['jhora', 'Rings: K. N. Rao / Jagannatha Hora'], ['narapati', 'Rings: Narapati\'s text']], 'Plan') + `<p class="lead">The birth star is the fortress. The 28 stars counted from it fall outside the walls (Bahya), on the wall (Praakaara), in the interior (Durgantara) or on the central pillar (Stambha). Malefics walking in press on the self; benefics inside defend it.</p>${s}`;
  h += `<div class="kv"><div><b>Birth star (the fort)</b><span>${esc(NAK28[j28])}</span></div><div><b>Kota svami, lord of the fort</b><span>${esc(nm(swami))}: ${KOTA_ZONE(countOf(NAT[swami].sid))} at birth, ${KOTA_ZONE(countOf(T[swami].sid))} now</span></div><div><b>Kota pala, the guard</b><span>${tu() ? "not known: it goes by the star's pada" : `${esc(NAK28[j28])} pada ${bn.pada}: ${esc(nm(paala === 'rahu' ? 'node_true' : paala === 'ketu' ? 'snode_true' : paala))}: ${KOTA_ZONE(countOf(NAT[paala === 'rahu' ? 'node_true' : paala === 'ketu' ? 'snode_true' : paala].sid))} at birth, ${KOTA_ZONE(countOf(T[paala === 'rahu' ? 'node_true' : paala === 'ketu' ? 'snode_true' : paala].sid))} now`}</span></div></div>`;
  h += `<p class="tiny">The lord of the fort is best inside the walls; the guard is best outside, watching the roads.</p>`;
  h += `<h4>Transit · ${fdate(S.date)}</h4>` + table(['Planet', 'Nature', 'Star', 'Ring', 'Road', ''], JY_PL.map(id => row(id, T[id].sid, T, T.elong, true)));
  h += `<h4>Birth</h4>` + table(['Planet', 'Nature', 'Star', 'Ring', 'Road', ''], JY_PL.map(id => row(id, NAT[id].sid, NAT, natElong(), false)));
  h += GUESS_S('kota', 'This chakra follows the Jagannatha Hora convention (as reconstructed in PyJHora), the same one the Kundli tool uses, so the two agree. ¶Counting stars¶The 28 stars, Abhijit included, are counted from the birth star, which sits at the outer top-left corner; the count runs clockwise, a quarter to each side. In each quarter the 1st and 7th stars are outside the walls, the 2nd and 6th on the wall, the 3rd and 5th in the interior and the 4th on the pillar (counts 4, 11, 18 and 25, as in K. N. Rao\'s plan). ¶Narapati rings¶With "Rings: Narapati\'s text" the interior holds only the 3rd of each quarter, the 5th joins the wall and the 6th stands outside (stones 5, 12, 19, 26 on the wall; 6, 13, 20, 27 outside), as the Narapatijayacharya gives it. ¶Entry and exit¶The first three stars are entered from the corner gate and the last three leave by the straight road; retrograde planets, Rahu and Ketu walk the other way. ¶Lord and guard¶The lord of the fort (kota svami) is the lord of the Moon\'s sign, with Scorpio and Aquarius following the Co-lords setting of the ishta panel. The guard (kota pala) is read from the Jagannatha Hora table by the birth star and its pada; another convention uses the Vimshottari lord of the birth star. ¶Benefics and variants¶The Moon is benefic when waxing; Mercury turns malefic beside a malefic. Narapati makes the Moon lord of the fort, and in his text stones 5, 6, 12, 13, 19, 20, 26 and 27 sit in different rings; a minority takes the nakshatra\'s Vimshottari lord as pala.');
  return box('Kota chakra: the fortress', h);
}

// ----- 5. Arudhas and special lagnas -----
const ARUDHA_NAME = ['Arudha lagna (AL)', 'Dhana pada (A2)', 'Vikrama pada (A3)', 'Sukha pada (A4)', 'Mantra pada (A5)', 'Roga pada (A6)', 'Dara pada (A7)', 'Mrityu pada (A8)', 'Bhagya pada (A9)', 'Rajya pada (A10)', 'Labha pada (A11)', 'Upapada (UL)'];
const ARUDHA_SENSE = ['the image the world holds of you', 'how wealth shows', 'courage and reach as seen', 'home and comforts as seen', 'mantra, children and learning as seen', 'enemies and illness as seen', 'the partner and trade as seen', 'crises and the hidden as seen', 'fortune and teachers as seen', 'the visible work', 'gains and circle as seen', 'the marriage and its vows'];
// N: the birth points to read, so the same count can be made with the other version of the nodes
function signLord(sg, N = NAT) {
  if (sg === 7 || sg === 10) { // Scorpio and Aquarius have two lords: take the stronger
    const a = sg === 7 ? 'mars' : 'saturn', b = sg === 7 ? 'snode_true' : 'node_true', inS = id => signOfSid(N[id].sid) === sg;
    if (inS(a) && !inS(b)) return b; if (inS(b) && !inS(a)) return a;
    const with_ = id => JY_PL.filter(o => o !== id && signOfSid(N[o].sid) === signOfSid(N[id].sid)).length;
    return with_(b) > with_(a) ? b : a;
  }
  return RULER[sg];
}
function arudhas(N = NAT) {
  const lag = signOfSid(N.asc.sid);
  return [...Array(12)].map((_, i) => {
    const hs = (lag + i) % 12, lord = signLord(hs, N), ls = signOfSid(N[lord].sid), n = (ls - hs + 12) % 12;
    let a = (ls + n) % 12, ex = false;
    if (a === hs || a === (hs + 6) % 12) { a = (a + 9) % 12; ex = true; }
    return { h: i + 1, hs, lord, ls, a, ex, house: (a - lag + 12) % 12 + 1 };
  });
}
function lastSunrise(date, lat, lng) {
  const A = E.A, obs = new A.Observer(lat, lng, 0);
  let t = A.MakeTime(new Date(date.getTime() - 1.5 * 864e5)), last = null;
  for (let i = 0; i < 4; i++) { const r = A.SearchRiseSet(A.Body.Sun, obs, +1, t, 2); if (!r || r.date > date) break; last = r; t = r.AddDays(0.01); }
  return last ? last.date : null;
}
function specialLagnas() {
  const out = [], lag = signOfSid(NAT.asc.sid), ms = signOfSid(NAT.moon.sid);
  const KALA = { sun: 30, moon: 16, mars: 6, mercury: 8, jupiter: 10, venus: 12, saturn: 1 };
  const r = (KALA[RULER[(lag + 8) % 12]] + KALA[RULER[(ms + 8) % 12]]) % 12 || 12, indu = (ms + r - 1) % 12;
  out.push({ n: 'Indu lagna', lon: null, sign: indu, why: `9th lords from the lagna (${nm(RULER[(lag + 8) % 12])}) and Moon (${nm(RULER[(ms + 8) % 12])}): ${KALA[RULER[(lag + 8) % 12]]} + ${KALA[RULER[(ms + 8) % 12]]} kalas, remainder ${r}, counted from the Moon`, sense: 'where wealth gathers' });
  const frac = (E.norm(NAT.moon.sid) % (40 / 3)) / (40 / 3);
  out.push({ n: 'Shri lagna', lon: E.norm(NAT.asc.sid + frac * 360), why: `the lagna advanced by the Moon's progress through its star (${(frac * 100).toFixed(1)}%)`, sense: 'prosperity and grace (Lakshmi\'s seat)' });
  const rise = lastSunrise(BIRTH.date, BIRTH.lat, BIRTH.lng);
  if (rise) {
    const m = (BIRTH.date - rise) / 60000, sun0 = E.norm(E.bodyEcl('Sun', rise).lon - jyAy(rise));
    out.push({ rise: true, n: 'Bhava lagna', lon: E.norm(sun0 + m * 0.25), why: `${S.redact ? '' : Math.round(m) + ' minutes after sunrise, '}one sign every 2 hours from the Sun at sunrise`, sense: 'the body and the self in time' });
    out.push({ rise: true, n: 'Hora lagna', lon: E.norm(sun0 + m * 0.5), why: 'one sign every hour from the Sun at sunrise', sense: 'wealth and sustenance' });
    out.push({ rise: true, n: 'Ghatika lagna', lon: E.norm(sun0 + m * 1.25), why: 'one sign every ghatika (24 minutes) from the Sun at sunrise', sense: 'power, rank and authority' });
  } else out.push({ n: 'Bhava, hora and ghatika lagnas', lon: null, sign: null, why: 'the Sun did not rise on the birth day' + atLat(), sense: '' });
  return out.map(x => Object.assign(x, { sign: x.lon != null ? signOfSid(x.lon) : x.sign }));
}
// the 12th sign from the arudha lagna: what stands there, and where the count without the exception would have put the AL
function arudha12(N = NAT) {
  const x = arudhas(N)[0], sg = (x.a + 11) % 12, plain = (2 * x.ls - x.hs + 12) % 12;
  return { al: x.a, ex: x.ex, onLagna: plain === x.hs, plain, sg, in: JY_PL.filter(id => signOfSid(N[id].sid) === sg) };
}
function arudha12Html() {
  const x = arudha12(), y = arudha12({ ...NAT, node_true: NAT.node_mean, snode_true: NAT.snode_mean }), ketu = v => v.in.includes('snode_true');
  const names = v => v.in.map(id => ({ node_true: 'Rahu', snode_true: 'Ketu' }[id] || esc(nm(id)))).join(', ') || 'no planet';
  let h = `<h4>12th from the arudha lagna</h4><p><strong>${SIGNS[x.sg]}</strong> is 12th from the AL in ${SIGNS[x.al]}. In it: <strong>${names(x)}</strong>.${ketu(x) ? ' ' + tag('Ketu is here', 's') : ''}</p>`;
  h += `<p class="small">Some Jaimini readers take this sign as what falls away from the public self.</p>`;
  h += `<p class="small"><b>Rule used:</b> ${x.ex ? `counted plainly, the AL falls in ${x.onLagna ? 'the lagna itself' : 'the 7th from the lagna'} (${SIGNS[x.plain]}), so the usual exception moves it to the 10th from there, ${SIGNS[x.al]}. Without the exception this sign would be ${SIGNS[(x.plain + 11) % 12]}.` : 'the plain count, from the lagna to its lord and the same distance again. The usual exception (an AL in the lagna or the 7th moves to the 10th from there) was not needed.'}</p>`;
  h += `<p class="small"><b>Nodes:</b> ${x.sg === y.sg && x.in.join() === y.in.join() ? 'the true and the mean node give the same answer.' : `this is with the ${nodeWord()} node. With the ${nodeOther()} node it would be ${SIGNS[y.sg]}, 12th from the AL in ${SIGNS[y.al]}, with ${names(y)} in it.${ketu(x) !== ketu(y) ? ` The two disagree about Ketu: only the ${ketu(x) ? nodeWord() : nodeOther()} node puts Ketu in the 12th from the AL.` : ''}`}</p>`;
  return h;
}
function arudhaPane() {
  if (tu()) return jyNeedTime('Arudhas and special lagnas');
  const AR = arudhas(), lag = signOfSid(NAT.asc.sid), occ = sg => JY_PL.filter(id => signOfSid(NAT[id].sid) === sg).map(id => esc(nm(id))).join(', ');
  const grid = Array(12).fill(''); AR.forEach(x => { grid[x.a] += (grid[x.a] ? ' ' : '') + (x.h === 1 ? 'AL' : x.h === 12 ? 'UL' : 'A' + x.h); });
  let h = `<p class="lead">An arudha is the image of a house: what the world sees of it, as against what it is. Count from the house to its lord, then the same distance again.</p>`;
  h += southGrid(grid.map(x => x || ''), { label: 'Arudha padas by sign', center: 'Arudha padas', center2: 'sidereal, whole sign', house: i => 'H' + ((i - lag + 12) % 12 + 1), sub: i => JY_PL.filter(id => signOfSid(NAT[id].sid) === i).map(id => JY_SHORT[id]).join(' '), cls: (v, i) => /AL|UL/.test(grid[i]) ? 'hi' : '' }).replace(/class="jybig">/g, 'class="jybig jymid">');
  h += table(['Pada', 'Of house', 'Lord', 'Falls in', 'House', 'Planets there', 'Reads as'], AR.map(x => tr([`<strong>${ARUDHA_NAME[x.h - 1]}</strong>`, `${x.h} (${SIGNS[x.hs]})`, `${esc(nm(x.lord))} in ${SIGNS[x.ls]}`, `${SIGNS[x.a]}${x.ex ? ' <span class="tiny">(moved to the 10th: it fell on the house or its 7th)</span>' : ''}`, x.house, occ(x.a) || '—', ARUDHA_SENSE[x.h - 1]])));
  h += arudha12Html();
  const SL = specialLagnas();
  h += `<h4>Special lagnas</h4>` + table(['Lagna', 'Position', 'House', 'Reads as', 'How'], SL.map(x => tr([`<strong>${x.n}</strong>`, x.lon != null ? (x.rise ? riseLabel : sidLabel)(x.lon) : x.sign != null ? SIGNS[x.sign] : '—', x.sign != null ? (x.sign - lag + 12) % 12 + 1 : '—', x.sense, `<span class="tiny">${esc(x.why)}</span>`]))) + riseNote(SL.some(x => x.rise));
  h += GUESS_S('arudha', 'Scorpio and Aquarius take the stronger of their two lords (Mars or Ketu, Saturn or Rahu) by the simplest test: the lord not sitting in the sign, then the one with more company. Sunrise is the Sun\'s upper limb at the birthplace with refraction. Varnada and pranapada lagna are not added yet.');
  return box('Arudhas and special lagnas', h);
}

// ----- 6. Saturn timeline -----
function saturnSegments() {
  return jyMemo('satseg', '', () => {
    const t0 = BIRTH.date.getTime(), t1 = Math.max(t0 + 100 * E.YEAR * 864e5, Date.now() + 20 * E.YEAR * 864e5), step = 6 * 864e5, segs = [];
    const sg = t => signOfSid(jySid('saturn', new Date(t)));
    let prev = sg(t0), start = t0, t = t0;
    while (t < t1) {
      const t2 = Math.min(t + step, t1), s2 = sg(t2);
      if (s2 !== prev) { let lo = t, hi = t2; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (sg(m) === prev) lo = m; else hi = m; } segs.push({ s: prev, a: start, b: hi }); start = hi; prev = s2; }
      t = t2;
    }
    segs.push({ s: prev, a: start, b: t1 });
    return segs;
  });
}
function saturnSpans(ref, cats) { // merge sign segments into spans by category, folding back retrograde dips
  const segs = saturnSegments(), raw = [];
  for (const g of segs) { const rel = (g.s - ref + 12) % 12 + 1, cat = cats[rel]; if (!cat) continue; const L = raw[raw.length - 1]; if (L && L.cat === cat && g.a - L.b < 1) L.b = g.b; else raw.push({ cat, a: g.a, b: g.b, rel }); }
  const out = [];
  for (const r of raw) { const L = out[out.length - 1]; if (L && L.cat === r.cat && r.a - L.b < 500 * 864e5) L.b = r.b; else out.push(Object.assign({}, r)); }
  return out;
}
function saturnPane() {
  const ms = signOfSid(NAT.moon.sid), ls = tu() ? null : signOfSid(NAT.asc.sid);
  const moonCats = { 12: 'sade sati: rising', 1: 'sade sati: peak', 2: 'sade sati: setting', 4: 'kantaka: 4th from the Moon', 8: 'ashtama: 8th from the Moon' };
  const lagCats = { 4: '4th from the lagna', 8: '8th from the lagna' };
  const mSp = saturnSpans(ms, moonCats), lSp = ls == null ? [] : saturnSpans(ls, lagCats);
  const t0 = BIRTH.date.getTime(), t1 = t0 + 90 * E.YEAR * 864e5, now = S.date.getTime(), pct = t => Math.max(0, Math.min(100, (t - t0) / (t1 - t0) * 100));
  const COL = { 'sade sati: rising': '#b48ad8', 'sade sati: peak': '#8f5fc8', 'sade sati: setting': '#b48ad8', 'kantaka: 4th from the Moon': 'var(--orange)', 'ashtama: 8th from the Moon': '#e0567a', '4th from the lagna': 'var(--orange)', '8th from the lagna': '#e0567a' };
  const lane = (sp, label) => `<div class="satlane"><span class="satlab">${label}</span><div class="satbar">${sp.filter(x => x.b > t0 && x.a < t1).map(x => `<span class="satseg" style="left:${pct(x.a)}%;width:${Math.max(0.3, pct(x.b) - pct(x.a))}%;background:${COL[x.cat]}" title="${esc(x.cat)}: ${fdate(new Date(x.a))} to ${fdate(new Date(x.b))}"></span>`).join('')}<span class="now" style="left:${pct(now)}%"></span></div></div>`;
  const ages = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90];
  let h = `<p class="lead">Saturn takes about two and a half years to cross a sign. Over the Moon's sign and its two neighbours it makes sade sati, the seven and a half years of weight; in the 4th and the 8th it squeezes from the side.</p>`;
  const cur = mSp.concat(lSp).filter(x => now >= x.a && now < x.b), satNow = jySid('saturn', S.date);
  h += `<p class="youhere"><span class="g">▼</span> <strong>You are here</strong>, ${fdate(S.date)}: Saturn in ${SIGNS[signOfSid(satNow)]} (${posShort(satNow)}), ${ORD((signOfSid(satNow) - ms + 12) % 12 + 1)} from the Moon${ls == null ? '' : `, ${ORD((signOfSid(satNow) - ls + 12) % 12 + 1)} from the lagna`}. ${cur.length ? 'Now in ' + andList(cur.map(x => `<strong>${esc(x.cat)}</strong> (to ${fdate(new Date(x.b))})`)) + '.' : 'No sade sati, 4th or 8th from the Moon or the lagna right now.'}</p>`;
  h += `<div class="sattl">${lane(mSp, 'From the Moon')}${ls == null ? '' : lane(lSp, 'From the lagna')}<div class="satlane"><span class="satlab"></span><div class="satages">${ages.map(a => `<span style="left:${a / 90 * 100}%">${a}</span>`).join('')}</div></div></div>`;
  h += `<p class="tiny"><span style="color:#8f5fc8">■</span> sade sati (peak darker) · <span style="color:var(--orange)">■</span> 4th · <span style="color:#e0567a">■</span> 8th · ages from birth to 90 · the white line is the scrubbed date; move it with the date control.</p>`;
  const sadeCycles = []; mSp.filter(x => x.cat.startsWith('sade')).forEach(x => { const L = sadeCycles[sadeCycles.length - 1]; if (L && x.a - L.b < 500 * 864e5) { L.b = x.b; L.parts.push(x); } else sadeCycles.push({ a: x.a, b: x.b, parts: [x] }); });
  const ageAt = t => ((t - t0) / (E.YEAR * 864e5)).toFixed(1);
  h += `<h4>Sade sati cycles</h4>` + table(['Cycle', 'From', 'To', 'Ages', 'Peak (over the Moon)'], sadeCycles.filter(c => c.b > t0 && c.a < t1).map((c, i) => { const pks = c.parts.filter(p => p.cat.includes('peak')), pk = pks.length ? { a: Math.min(...pks.map(p => p.a)), b: Math.max(...pks.map(p => p.b)) } : null; return tr([i + 1, fromCell(c.a, 'sade'), fdate(new Date(c.b)), `${ageAt(c.a)} to ${ageAt(c.b)}`, pk ? `${fdate(new Date(pk.a))} to ${fdate(new Date(pk.b))}` : '—'], now >= c.a && now < c.b ? NOW_ROW : ''); }));
  const others = mSp.filter(x => !x.cat.startsWith('sade')).concat(lSp).sort((a, b) => a.a - b.a).filter(x => x.b > t0 && x.a < t1);
  h += `<h4>4th and 8th</h4>` + table(['Phase', 'From', 'To', 'Ages'], others.map(x => tr([esc(x.cat), fromCell(x.a, 'phase'), fdate(new Date(x.b)), `${ageAt(x.a)} to ${ageAt(x.b)}`], now >= x.a && now < x.b ? NOW_ROW : '')));
  h += GUESS_S('saturn', 'Sidereal (Lahiri) signs, whole sign from the Moon and the lagna. A retrograde dip back into the previous sign is folded into the same period when it lasts less than about 16 months, so each period runs from first entry to final exit.');
  return box('Saturn timeline', h);
}

// ----- 7. Shoola and Kalanala: the trident, Adi Devi's under the Shakta lens and Shiva's under the classical one -----
const tridentName = () => `${lensDeity('trident')}'s trident`;
const TRI_PART = k => [1, 2, 28].includes(k) ? 'tip' : [3, 4, 26, 27].includes(k) ? 'centre prong' : [5, 6, 7, 23, 24, 25].includes(k) ? 'cross-bar' : [8, 9, 10, 20, 21, 22].includes(k) ? 'side prong' : 'shaft';
const KALANALA_RES = k => [1, 2, 28].includes(k) ? ['fear and anxiety', 'vs'] : [9, 21].includes(k) ? ['healing; illness lifts', 'm'] : k >= 11 && k <= 19 ? [`danger: the shaft where ${lensDeity('trident')} grips`, 'vs'] : ['gains in every field', 's'];
const PRONG_SHAKTI = k => [8, 9, 10].includes(k) ? 'the right prong, Kriya (action)' : [20, 21, 22].includes(k) ? 'the left prong, Ichchha (will)' : [1, 2, 28, 3, 4, 26, 27].includes(k) ? 'the centre prong, Jnana (knowing)' : '';
function tridentXY(k) {
  const P = { 28: [-34, 34], 1: [0, 10], 2: [34, 34], 3: [34, 82], 4: [34, 128], 5: [80, 170], 6: [135, 170], 7: [190, 170], 8: [210, 130], 9: [210, 84], 10: [210, 38], 11: [34, 214], 12: [34, 262], 13: [34, 310], 14: [34, 358], 15: [0, 404], 16: [-34, 358], 17: [-34, 310], 18: [-34, 262], 19: [-34, 214], 20: [-210, 38], 21: [-210, 84], 22: [-210, 130], 23: [-190, 170], 24: [-135, 170], 25: [-80, 170], 26: [-34, 128], 27: [-34, 82] };
  return P[k];
}
// extra width at both sides of a diagram, for labels that would run past its edge: [text, the room it has] of each label at a side
const sidePad = labels => Math.ceil(Math.max(0, ...labels.map(([t, room]) => t.length * 7 + 4 - room)));
function tridentSVG(start28, title, mark, base) {
  base = base || 1;
  const cx = 300, y0 = 16, W = 600, H = 446;
  const pad = sidePad([8, 9, 10, 20, 21, 22].map(k => { const cnt = (k - base + 28) % 28 + 1, nk = NAK28[(start28 + cnt - 1) % 28]; return [`${cnt} ${NAK_SHORT(nk)} ${mark(cnt, nk).txt || ''}`.trim(), 80]; }));
  let s = `<svg viewBox="${-pad} 0 ${W + 2 * pad} ${H}" text-anchor="middle" class="jysvg jytri" role="img" aria-label="${esc(title)}">`;
  s += `<path d="M${cx},${y0 + 2} L${cx},${y0 + 420} M${cx - 210},${y0 + 14} L${cx - 210},${y0 + 152} L${cx + 210},${y0 + 152} L${cx + 210},${y0 + 14} M${cx - 210},${y0 + 4} l-10,22 M${cx - 210},${y0 + 4} l10,22 M${cx + 210},${y0 + 4} l-10,22 M${cx + 210},${y0 + 4} l10,22 M${cx},${y0 - 6} l-11,22 M${cx},${y0 - 6} l11,22" class="trishape"/>`;
  for (let k = 1; k <= 28; k++) {
    const [dx, dy] = tridentXY(k), x = cx + dx, y = y0 + dy, cnt = (k - base + 28) % 28 + 1, nk = NAK28[(start28 + cnt - 1) % 28], m = mark(cnt, nk), bar = [5, 6, 7, 23, 24, 25].includes(k), tip = [1, 15].includes(k);
    const lx = bar || tip ? x : x + (dx < 0 ? -10 : 10), ly = bar ? y + ([6, 24].includes(k) ? 28 : 15) : k === 1 ? y - 4 : k === 15 ? y + 18 : y + 4, anc = bar || tip ? 'middle' : dx < 0 ? 'end' : 'start';
    s += `<g class="tri ${m.cls || ''}"><circle cx="${x}" cy="${y}" r="${m.cls ? 6 : 3.5}" class="kdot"/><text x="${k === 1 ? x + 14 : lx}" y="${ly}" class="jysmall" text-anchor="${k === 1 ? 'start' : anc}">${cnt} ${esc(NAK_SHORT(nk))}${m.txt ? ` <tspan class="trc">${m.txt}</tspan>` : ''}</text></g>`;
  }
  return s + '</svg>';
}
// Shoola: laid out as the Kundli tool draws it. Count 1 (the base star) is the foot of the handle.
const SHOOLA_XY = { 1: [0, 400], 2: [-28, 362], 3: [-28, 322], 4: [-28, 282], 5: [-28, 242], 6: [-28, 202], 7: [-28, 164], 8: [-182, 40], 9: [-210, -14], 10: [-238, 40], 11: [-238, 78], 12: [-238, 116], 13: [-210, 166], 14: [-28, 40], 15: [0, -14], 16: [28, 40], 17: [28, 80], 18: [-28, 80], 19: [28, 120], 20: [182, 40], 21: [210, -14], 22: [238, 40], 23: [238, 78], 24: [238, 116], 25: [210, 166], 26: [28, 172], 27: [28, 212], 28: [28, 252] };
const shoolaSpot = c => c === 1 ? 'handle foot' : c <= 7 ? `handle, left side, ${ORD(c - 1)} from the foot` : c === 8 ? 'left prong, inner side' : c === 9 ? 'left prong tip'
  : c <= 12 ? `left prong, outer side, ${ORD(c - 9)} from the tip` : c === 13 ? 'crossbar, left end' : c === 14 ? 'centre prong, left side, 1st from the tip' : c === 15 ? 'centre prong tip'
  : c === 16 ? 'centre prong, right side, 1st from the tip' : c === 17 ? 'centre prong, right side, 2nd from the tip' : c === 18 ? 'centre prong, left side, 2nd from the tip' : c === 19 ? 'centre prong, right side, 3rd from the tip'
  : c === 20 ? 'right prong, inner side' : c === 21 ? 'right prong tip' : c <= 24 ? `right prong, outer side, ${ORD(c - 21)} from the tip` : c === 25 ? 'crossbar, right end' : `handle, right side, ${ORD(c - 25)} from the crossbar`;
function shoolaSVG(base28, under, janma28) {
  const cx = 300, y0 = 40, W = 600, H = 480;
  const pad = sidePad([10, 11, 12, 22, 23, 24].flatMap(c => [[NAK_SHORT(NAK28[(base28 + c - 1) % 28]), 60], [(under[c] || []).join(' '), 60]]));
  let s = `<svg viewBox="${-pad} 0 ${W + 2 * pad} ${H}" text-anchor="middle" class="jysvg jytri" role="img" aria-label="Shoola chakra: the 28 stars on a trident from the base star at the foot of the handle">`;
  s += `<path d="M${cx},${y0} L${cx},${y0 + 384} M${cx - 210},${y0} L${cx - 210},${y0 + 140} L${cx + 210},${y0 + 140} L${cx + 210},${y0}" class="trishape"/>`;
  for (let c = 1; c <= 28; c++) {
    const [dx, dy] = SHOOLA_XY[c], x = cx + dx, y = y0 + dy, nk = NAK28[(base28 + c - 1) % 28], mid = [1, 9, 13, 15, 21, 25].includes(c);
    const inner = c === 8 || c === 20, anc = mid ? 'middle' : (dx < 0) !== inner ? 'end' : 'start', tx = mid ? x : inner ? x + (dx < 0 ? 16 : -16) : x + (dx < 0 ? -2 : 2), jn = (base28 + c - 1) % 28 === janma28;
    s += `<g class="tri ${jn ? 'janma' : ''}"><text x="${tx}" y="${y}" class="jysmall" text-anchor="${anc}">${esc(NAK_SHORT(nk))}</text>`;
    if (under[c]) s += `<text x="${tx}" y="${y + 13}" class="jysmall shpl" text-anchor="${anc}">${under[c].join(' ')}</text>`;
    s += `</g>`;
  }
  s += `<text x="${cx}" y="${y0 + 400 + (under[1] ? 28 : 15)}" class="jytiny">base star</text>`;
  return s + '</svg>';
}
function tridentPane() {
  const T = jyTransit(), j28 = nak28(NAT.moon.sid), sunNat = nak28(NAT.sun.sid), sunNow = nak28(T.sun.sid), moonNow = nak28(T.moon.sid);
  const kOf = (start, x) => (x - start + 28) % 28 + 1;
  const trAt = start => { const m = {}; JY_PL.forEach(id => { const k = kOf(start, nak28(T[id].sid)); (m[k] = m[k] || []).push(JY_SHORT[id]); }); return m; };
  const mk = (start, withTr) => { const t = withTr ? trAt(start) : {}; return (k, nk) => ({ cls: (start + k - 1) % 28 === j28 ? 'janma' : '', txt: (t[k] || []).join(' ') }); };
  const kN = kOf(sunNat, j28), kT = kOf(sunNow, j28), kM = kOf(moonNow, j28);
  const res = k => { const [t, c] = KALANALA_RES(k); return `${tag(t, c)} on ${PRONG_SHAKTI(k) || 'the ' + TRI_PART(k)}`; };
  let h = `<p class="lead">${tridentName()}: the Sun's star stands at the centre point and the other 27 stars, Abhijit among them, run clockwise around the prongs, the cross-bar and the shaft.</p><p class="lead">Where your birth star falls tells how the Sun's month treats you. The three prongs are read as ${S.shakta ? 'the Devi' : 'Shiva'}'s three powers: Ichchha (will), Jnana (knowing) and Kriya (action).</p>`;
  h += `<div><div><h4>Kalanala now · Sun in ${esc(NAK28[sunNow])}</h4>${tridentSVG(sunNow, 'Kalanala trident from the transiting Sun', mk(sunNow, true))}<p>Your birth star (${esc(NAK28[j28])}) is <strong>${ORD(kT)}</strong> from the Sun: ${res(kT)}.</p></div>`;
  const sunB = V5.shoolaBase === 'moon' ? j28 : nak28(NAT.sun.sid), pts = JY_PL.concat(tu() ? [] : ['asc']), under = {};
  const SH = { sun: 'Su', moon: 'Mo', mars: 'Ma', mercury: 'Me', jupiter: 'Ju', venus: 'Ve', saturn: 'Sa', node_true: 'Ra', snode_true: 'Ke', asc: 'As' };
  pts.forEach(id => { const c = kOf(sunB, nak28(NAT[id].sid)); (under[c] = under[c] || []).push(SH[id]); });
  const jc = kOf(sunB, j28);
  h += `<div>${v5Chips('shoolaBase', [['sun', 'Shoola from the birth Sun\'s star'], ['moon', 'Shoola from the birth star']], 'Base')}<h4>Shoola · base star: ${V5.shoolaBase === 'moon' ? 'the birth star' : 'birth Sun'} in ${esc(NAK28[sunB])}${V5.shoolaBase === 'moon' ? ' (tips at the 9th, 15th and 21st)' : ''}</h4>${shoolaSVG(sunB, under, j28)}`;
  h += table(['Planet', 'Nakshatra', 'Position'], pts.map(id => tr([id === 'asc' ? 'Lagna' : esc(nm(id).replace(/ \((True|Mean)\)/, '').replace('North Node', 'Rahu').replace('South Node', 'Ketu')), esc(NAK28[nak28(NAT[id].sid)]), shoolaSpot(kOf(sunB, nak28(NAT[id].sid)))])));
  h += `<p>Your birth star (${esc(NAK28[j28])}) sits at the ${shoolaSpot(jc)}.</p></div></div>`;
  h += `<p><strong>Kalanala at birth:</strong> the Sun was in ${esc(NAK28[sunNat])}, and the birth star stood <strong>${ORD(kN)}</strong> from it: ${res(kN)}.</p>`;
  h += `<p class="tiny">Gold ring: your birth star. Letters beside a star: planets passing through it on ${fdate(S.date)}.</p>`;
  h += `<h4>The Kalanala readings by count from the Sun</h4>` + ul(['1st, 2nd and 28th (the point): fear and anxiety.', '3rd, 4th, 8th, 10th, 20th, 22nd, 26th, 27th, and the cross-bar 5th to 7th and 23rd to 25th: gains in every field.', '9th and 21st: illness lifts, healing.', '11th to 19th (the shaft): danger; the old texts say death only in the rarest cases.']);
  h += GUESS_S('trident', 'Kalanala follows the Surya Kalanala rules (Sun\'s star at number 1, 28 stars clockwise). ¶The Kalanala figure¶The figure is a reconstruction: the source gives the readings by count, and their mirror pattern fixes the shape (point 1, shaft 11 to 19, cross-bar 5 to 7 and 23 to 25), but the exact star positions in the old diagram may differ. ¶Shoola layout¶Shoola follows the Kundli tool\'s layout: the 28 stars counted from the base star (the birth Sun\'s) at the foot of the handle, each birth planet and the Lagna written under its star. That is one modern tool, not a classical text. ¶Position names¶The drawing and the position names match the tool\'s screenshot; the names for the inner side of each side prong and the two ends of the crossbar are named here by analogy, since its table does not show them. No readings yet, only positions. ¶Base switch¶The Base switch can move the Shoola count to the birth star (the Moon\'s), as other teachers count it, with the 9th, 15th and 21st stars at the three tips; the layout is unchanged.');
  return box(`Shoola and Kalanala: ${tridentName()}`, h);
}

// ----- 8. Tripataki year -----
const TRIPAT_PT = [[2, 0], [1, 0], [0, 1], [0, 2], [0, 3], [1, 4], [2, 4], [3, 4], [4, 3], [4, 2], [4, 1], [3, 0]]; // varsha lagna at the top middle, signs counter-clockwise
const TRIPAT_DIV = { moon: [9, 1], sun: [4, 1], mercury: [4, 1], jupiter: [4, 1], venus: [4, 1], saturn: [4, 1], mars: [6, 1], node_true: [6, -1], snode_true: [6, -1] };
function tripatLines(i) { // the other ends of the three lines through point i
  const [x, y] = TRIPAT_PT[i], key = p => TRIPAT_PT.findIndex(q => q[0] === p[0] && q[1] === p[1]), out = [];
  if (y === 0 || y === 4) out.push(key([x, 4 - y])); else out.push(key([4 - x, y]));
  for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { let px = x + dx, py = y + dy; if (px < 0 || px > 4 || py < 0 || py > 4) continue; while (px > 0 && px < 4 && py > 0 && py < 4) { px += dx; py += dy; } const k = key([px, py]); if (k >= 0 && k !== i) out.push(k); }
  return [...new Set(out)];
}
// Counted from the UTC birthday, and so is the age beside it; the tropical return counts from the birthday as typed. For a birth near midnight
// around New Year the two can give the same return the names of two neighbouring years.
function siderealReturn(year, lat, lng) {
  const A = E.A, bm = BIRTH.date.getUTCMonth(), bd = BIRTH.date.getUTCDate();
  let d = new Date(Date.UTC(year, bm, bd));
  for (let i = 0; i < 3; i++) { const target = E.norm(NAT.sun.sid + jyAy(d)); const t = A.SearchSunLongitude(target, A.MakeTime(new Date(d.getTime() - 4 * 864e5)), 10); if (!t) break; d = t.date; }
  return d;
}
// when the sidereal year that begins in calendar year y starts, for Tripataki and Varshaphal alike
const yearStart = (y, p) => jyMemo('sret', y + '|' + p.lat + '|' + p.lng, () => siderealReturn(y, p.lat, p.lng).getTime());
// the calendar year that names the running sidereal year; for a birth around 1 January a year can begin a few days before or after its own calendar year
const runningYear = p => { let y = S.date.getUTCFullYear() + 1; while (yearStart(y, p) > +S.date) y--; return y; };
function tripatakiPane() {
  if (tu()) return jyNeedTime('Tripataki year');
  const p = place(), by = BIRTH.date.getUTCFullYear();
  const Y = runningYear(p);
  const rd = new Date(yearStart(Y, p));
  const vch = jyMemo('vch', +rd + '|' + p.lat + '|' + p.lng, () => { const c = E.chart(rd, p.lat, p.lng, { fast: true }); return { asc: c.pts.Ascendant.sid }; });
  const vl = signOfSid(vch.asc), completed = Y - by, run = completed + 1;
  if (completed < 0) return box('Tripataki year', '<p class="muted">Choose a date after birth.</p>');
  const prog = {}; JY_PL.forEach(id => { const [dv, dir] = TRIPAT_DIV[id], rem = run % dv || dv, ns = signOfSid(NAT[id].sid); prog[id] = { sign: ((ns + dir * (rem - 1)) % 12 + 12) % 12, rem, ns }; });
  const ptOfSign = sg => (sg - vl + 12) % 12, at = {}; JY_PL.forEach(id => { const k = ptOfSign(prog[id].sign); (at[k] = at[k] || []).push(id); });
  const ben = id => id === 'moon' || !!JY_BENEFIC[id];
  const sc = 64, off = 40, W = sc * 4 + off * 2, P = i => [off + TRIPAT_PT[i][0] * sc, off + TRIPAT_PT[i][1] * sc];
  const pad = sidePad(TRIPAT_PT.map(([px], i) => [px === 0 || px === 4 ? (at[i] || []).map(id => JY_SHORT[id]).join(' ') : '', off - 14]));
  let s = `<svg viewBox="${-pad} 0 ${W + 2 * pad} ${W}" text-anchor="middle" class="jysvg jytrip" role="img" aria-label="Tripataki chakra for the year">`;
  for (let k = 1; k <= 3; k++) { s += `<line x1="${off + k * sc}" y1="${off}" x2="${off + k * sc}" y2="${off + 4 * sc}" class="tline"/><line x1="${off}" y1="${off + k * sc}" x2="${off + 4 * sc}" y2="${off + k * sc}" class="tline"/>`; }
  const drawn = new Set(); TRIPAT_PT.forEach((_, i) => tripatLines(i).forEach(j => { const kk = [i, j].sort().join('-'); if (drawn.has(kk)) return; drawn.add(kk); const [a, b] = P(i), [c, d] = P(j); if (a !== c && b !== d) s += `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" class="tline diag"/>`; }));
  const moonPt = ptOfSign(prog.moon.sign), moonLines = tripatLines(moonPt);
  TRIPAT_PT.forEach((_, i) => {
    const [x, y] = P(i), sg = (vl + i) % 12, here = at[i] || [], hit = moonLines.includes(i);
    const dx = TRIPAT_PT[i][0] === 0 ? -1 : TRIPAT_PT[i][0] === 4 ? 1 : 0, dy = TRIPAT_PT[i][1] === 0 ? -1 : TRIPAT_PT[i][1] === 4 ? 1 : 0;
    s += `<circle cx="${x}" cy="${y}" r="${i === moonPt ? 7 : 4}" class="tpt ${i === moonPt ? 'moonpt' : hit ? 'hitpt' : ''}"/>`;
    const sy = dy < 0 ? y - 12 : dy > 0 ? y + 18 : y - 8, py = dy < 0 ? y - 25 : dy > 0 ? y + 31 : y + 16;
    s += `<text x="${x + dx * 14}" y="${sy}" class="jysmall" text-anchor="${dx < 0 ? 'end' : dx > 0 ? 'start' : 'middle'}">${SG[sg]}&#xFE0E;${i === 0 ? ' VL' : ''}</text>`;
    if (here.length) s += `<text x="${x + dx * 14}" y="${py}" class="jytiny trc" text-anchor="${dx < 0 ? 'end' : dx > 0 ? 'start' : 'middle'}">${here.map(id => JY_SHORT[id]).join(' ')}</text>`;
  });
  s += '</svg>';
  const vedhaOn = id => { const k = ptOfSign(prog[id].sign); return tripatLines(k).flatMap(j => at[j] || []).concat((at[k] || []).filter(o => o !== id)).filter(o => o !== id); };
  const mv = vedhaOn('moon'), mb = mv.filter(ben), mm = mv.filter(x => !ben(x));
  let h = `<p class="lead">The year's flag: the signs are set around three crossing lines from the year's rising sign (the varsha lagna), and each planet steps forward by your age. A planet at the far end of any line through another strikes it (vedha). The Moon's strikes set the tone of the year.</p>`;
  h += `<div class="kv"><div><b>Year</b><span>${Y} to ${Y + 1}, running year ${run} (age ${completed})</span></div><div><b>Sidereal solar return</b><span>${fdt(rd)}</span></div><div><b>Varsha lagna</b><span>${SIGNS[vl]} (${posShort(vch.asc)})</span></div><div><b>Moon of the year</b><span>${SIGNS[prog.moon.sign]}</span></div></div>`;
  h += s;
  h += `<p class="lead">The Moon is struck by ${mv.length ? andList([...new Set(mv)].map(x => `<strong class="${ben(x) ? 'teal' : 'rose'}">${esc(nm(x))}</strong>`)) : 'no planet'}: ${!mv.length ? 'a quiet year, carried by the rest of the chart.' : mm.length && !mb.length ? 'malefic pressure only, a year of obstacles.' : mb.length && !mm.length ? 'benefic support only, a year that opens.' : 'mixed: support and pressure together.'}</p>`;
  h += table(['Planet', 'Birth sign', 'Step', 'Year sign', 'Struck by'], JY_PL.map(id => tr([`${esc(nm(id))}`, SIGNS[prog[id].ns], `${run} ÷ ${TRIPAT_DIV[id][0]} → ${prog[id].rem}${TRIPAT_DIV[id][1] < 0 ? ' (backwards)' : ''}`, SIGNS[prog[id].sign], vedhaOn(id).map(o => `<span class="${ben(o) ? 'teal' : 'rose'}">${esc(nm(o))}</span>`).join(', ') || '—'])));
  h += `<p class="tiny">The year runs from the sidereal solar return before ${fdate(S.date)}, cast at ${esc(p.name)} (change the place in the Timing controls).</p>`;
  h += GUESS_S('tripataki', 'Steps follow the Jagannatha Hora reconstruction: Moon by 9, Mars by 6, Rahu and Ketu backwards by 6, the rest by 4, counted from the birth sign. Some authors put Mars with the 4-year group. ¶Year and Moon¶The year starts at the sidereal (Tajika) solar return. The Moon is counted a benefic here whatever its phase.');
  return box('Tripataki year', h);
}

// the panels by kind, so the menu stays short; a panel no group names goes to the last one
const JY_GROUPS = [['Chart & strength', ['sudarsana', 'ashtaka', 'shadbala', 'yogas', 'doshas', 'natures', 'argala', 'arudha']], ['Points', ['points', 'sahams', 'release', 'hold']], ['Wheels & grids', ['sbc', 'kota', 'trident', 'directions', 'chakra']], ['Vargas & systems', ['vpair', 'cooc', 'ayanamsa', 'tally']], ['Time & birth day', ['panchanga', 'saturn', 'tripataki', 'varsha', 'tithipravesha', 'kalachakra', 'dashas', 'adhana', 'ayurdaya']]];
function jyGroups() { const all = subsShown('jyotish', JY_SUBS).map(x => x[0]), named = JY_GROUPS.flatMap(g => g[1]), G = JY_GROUPS.map(([n, l]) => [n, l.filter(k => all.includes(k))]); G[G.length - 1][1].push(...all.filter(k => !named.includes(k))); return G.filter(x => x[1].length); }
document.addEventListener('click', ev => { const t = ev.target.closest && ev.target.closest('[data-jgroup]'); if (!t) return; const k = t.dataset.jgroup, g = jyGroups().find(x => x[1][0] === k); if (g && g[1].includes(S.jsub)) return; S.jsub = k; REFOCUS = KEEP = `[data-jgroup="${k}"]`; render(); });
function jyotishPane(L) {
  const sub = subPick('jyotish', JY_SUBS, S.jsub), few = !sysOn('vedic', 'adv');
  const G = jyGroups(), g = G.find(x => x[1].includes(sub)) || G[0], lab = k => (JY_SUBS.find(x => x[0] === k) || ['', k])[1];
  const nav = few ? `<div class="subnav jypanels" role="group" aria-label="Jyotish">${subsShown('jyotish', JY_SUBS).map(([k]) => `<button class="chip ${sub === k ? 'on' : ''}" data-jsub="${k}" aria-pressed="${sub === k}">${esc(lab(k))}</button>`).join('')}</div>` : `<div class="subnav jygroups" role="group" aria-label="Kinds of Jyotish panel">${G.map(x => `<button class="chip ${x === g ? 'on' : ''}" data-jgroup="${x[1][0]}" aria-pressed="${x === g}">${esc(x[0])}</button>`).join('')}</div><div class="subnav jypanels" role="group" aria-label="${esc(g[0])}">${g[1].map(k => `<button class="chip ${sub === k ? 'on' : ''}" data-jsub="${k}" aria-pressed="${sub === k}">${esc(lab(k))}</button>`).join('')}</div>`;
  const note = ['ashtaka', 'sbc', 'kota', 'trident', 'saturn', 'tripataki'].includes(sub) ? `<p class="tiny muted">Transits and "you are here" follow the date in the controls (${fdt(S.date)}).</p>` : '';
  let body;
  try {
    body = JY_EXTRA[sub] ? JY_EXTRA[sub]() : sub === 'sudarsana' ? sudarsanaPane() : sub === 'ashtaka' ? ashtakaPane() : sub === 'sbc' ? sbcPane() : sub === 'kota' ? kotaPane() : sub === 'arudha' ? arudhaPane() : sub === 'saturn' ? saturnPane() : sub === 'trident' ? tridentPane() : tripatakiPane();
  } catch (e) { console.error(e); body = box('Something went wrong', `<p class="mono small">${esc(e.message)}</p>`); }
  return nav + note + frameText(withPlain(body, sub));
}

