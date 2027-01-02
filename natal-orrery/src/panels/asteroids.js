// ---------- Chiron and asteroids (v4.25): optional data file, Swiss Ephemeris derived (AGPL), never bundled into this page ----------
const AST_KEYS = ['chiron', 'ceres', 'pallas', 'juno', 'vesta', 'pholus', 'ast_lilith', 'kaali', 'hekate', 'eris', 'sedna', 'haumea', 'makemake', 'orcus', 'quaoar'];
// dwarf planets and TNOs (from the same optional file); Orcus and Quaoar start off until switched on
const TNO_KEYS = ['eris', 'sedna', 'haumea', 'makemake', 'orcus', 'quaoar'], TNO_OPT = ['orcus', 'quaoar'];
Object.assign(GLYPH, { ceres: '⚳', pallas: '⚴', juno: '⚵', vesta: '⚶', pholus: 'Ph', eris: 'Er', sedna: 'Se', haumea: 'Ha', makemake: 'Mk', orcus: 'Or', quaoar: 'Qu' });
Object.assign(ID_NAME, { ceres: 'Ceres (1)', pallas: 'Pallas (2)', juno: 'Juno (3)', vesta: 'Vesta (4)', pholus: 'Pholus (5145)', eris: 'Eris (136199)', sedna: 'Sedna (90377)', haumea: 'Haumea (136108)', makemake: 'Makemake (136472)', orcus: 'Orcus (90482)', quaoar: 'Quaoar (50000)' });
const AST_META = {
  ceres: { name: 'Ceres (1)', short: 'Ce', color: '#e6c35c' }, pallas: { name: 'Pallas (2)', short: 'Pa', color: '#6fa8ff' },
  juno: { name: 'Juno (3)', short: 'Ju', color: '#f472b6' }, vesta: { name: 'Vesta (4)', short: 'Ve', color: '#f07a5a' },
  pholus: { name: 'Pholus (5145)', short: 'Ph', color: '#58d1c9' }, ast_lilith: { name: 'Lilith (1181)', short: 'Li', color: '#f0597a' },
  kaali: { name: 'Kaali (4227)', short: 'Ka', color: '#c58cf5' }, hekate: { name: 'Hekate (100)', short: 'He', color: '#9aa7ff' },
  eris: { name: 'Eris (136199)', short: 'Er', color: '#a0a2b9' }, sedna: { name: 'Sedna (90377)', short: 'Se', color: '#f07a5a' },
  haumea: { name: 'Haumea (136108)', short: 'Ha', color: '#2fe0c0' }, makemake: { name: 'Makemake (136472)', short: 'Mk', color: '#c9b26a' },
  orcus: { name: 'Orcus (90482)', short: 'Or', color: '#9aa7ff' }, quaoar: { name: 'Quaoar (50000)', short: 'Qu', color: '#c58cf5' }
};
for (const k in AST_META) if (!C.NAMES[k]) C.NAMES[k] = AST_META[k];
// per-body wheel selection, persisted under natal-orrery.astPick (falls back to S.tnoExtra for Orcus/Quaoar)
S.astPick = (() => { const v = store.get('astPick', null); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; })();
const astWheelOn = k => (typeof S.astPick[k] === 'boolean' ? S.astPick[k] : (TNO_OPT.includes(k) ? !!S.tnoExtra : true));
const astPickKey = () => AST_KEYS.map(k => (astWheelOn(k) ? '1' : '0')).join('');
const astPersist = () => store.set('astPick', S.astPick);
function astPickChipsHTML() {
  if (!S.astWheel || !AST_DATA) return '';
  return AST_KEYS.filter(k => AST_DATA.bodies[k]).map(k => {
    const on = astWheelOn(k);
    return `<button type="button" class="chip ${on ? 'on' : ''}" data-astpick="${k}" aria-pressed="${on}" title="${esc((on ? 'Hide ' : 'Show ') + (ID_NAME[k] || astLabel(k)) + ' on the wheel')}"><span class="g">${GLYPH[k] || ''}</span> ${esc(astLabel(k))}</button>`;
  }).join('');
}
const AST_KEY = 'natal-orrery.astdata';
let AST_DATA = null, AST_SRC = '', AST_ERR = '', AST_CACHE = {}, AST_FETCHING = false, AST_OFFER_OFF = false;
const astOfferHidden = () => AST_OFFER_OFF || store.get('astOfferOff', false);
const astMissing = () => AST_DATA ? AST_KEYS.filter(k => !AST_DATA.bodies[k]) : [];
function astParse(o) {
  if (!o || o.format !== 'orrery-asteroids' || o.version !== 1 || typeof o.bodies !== 'object' || !isFinite(o.t0)) throw new Error('This is not an Orrery asteroid file.');
  const out = { t0: +o.t0, tEnd: +o.tEnd, license: String(o.license || ''), source: String(o.source || ''), bodies: {} };
  for (const k of AST_KEYS) {
    const b = o.bodies[k]; if (!b) continue;
    const bin = atob(String(b.d)), n = bin.length >> 1; if (n + 1 !== b.n || !(b.step > 0)) throw new Error('The asteroid file is damaged.');
    const v = new Float64Array(n + 1); let acc = +b.start; v[0] = acc / 3600;
    for (let i = 0; i < n; i++) { let x = bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8); if (x > 32767) x -= 65536; acc += x; v[i + 1] = acc / 3600; }
    out.bodies[k] = { label: String(b.label || k), name: String(b.name || k), step: +b.step, v };
    const hh = b.h;
    if (hh && hh.d && hh.step > 0 && Array.isArray(hh.start) && hh.start.length === 3) {
      const hb = atob(String(hh.d)), m = hb.length >> 1, nn = m / 3;
      if (nn === Math.floor(nn) && nn + 1 === hh.n) {
        const xyz = new Float64Array(3 * (nn + 1)), acc3 = [+hh.start[0], +hh.start[1], +hh.start[2]];
        for (let c = 0; c < 3; c++) xyz[c] = acc3[c] / 1e4;
        for (let i = 0; i < m; i++) { let x = hb.charCodeAt(2 * i) | (hb.charCodeAt(2 * i + 1) << 8); if (x > 32767) x -= 65536; const c = i % 3; acc3[c] += x; xyz[i + 3] = acc3[c] / 1e4; }
        out.bodies[k].h = { step: +hh.step, xyz, n: nn + 1, period: +hh.period || 0 };
      }
    }
  }
  return out;
}
function astInit() {
  AST_DATA = null; AST_SRC = ''; AST_CACHE = {};
  try { const raw = localStorage.getItem(AST_KEY), o = raw === null ? null : JSON.parse(raw); if (o) { AST_DATA = astParse(o); AST_SRC = 'stored'; } } catch (e) { AST_ERR = e.message; }
}
function astLoadText(text) {
  const s = String(text || ''), a = s.indexOf('{'), b = s.lastIndexOf('}');
  const o = JSON.parse(s.slice(a, b + 1)), d = astParse(o);
  let saved = true; try { localStorage.setItem(AST_KEY, JSON.stringify(o)); } catch (e) { saved = false; }
  AST_DATA = d; if (saved) AST_SRC = 'stored'; AST_ERR = ''; AST_CACHE = {}; AST_ORB = {};
  return saved;
}
// apparent geocentric tropical longitude and daily speed, by 4-point Lagrange interpolation
function astLon(k, date) {
  const b = AST_DATA && AST_DATA.bodies[k]; if (!b) return null;
  const jd = date.getTime() / 864e5 + 2440587.5; if (jd < AST_DATA.t0 || jd > AST_DATA.tEnd) return null;
  const x = (jd - AST_DATA.t0) / b.step, n = b.v.length; let i = Math.floor(x) - 1; i = Math.max(0, Math.min(n - 4, i));
  const u = x - i, p = [b.v[i], b.v[i + 1], b.v[i + 2], b.v[i + 3]];
  const w = [-(u - 1) * (u - 2) * (u - 3) / 6, u * (u - 2) * (u - 3) / 2, -u * (u - 1) * (u - 3) / 2, u * (u - 1) * (u - 2) / 6];
  const dw = [-((u - 2) * (u - 3) + (u - 1) * (u - 3) + (u - 1) * (u - 2)) / 6, ((u - 2) * (u - 3) + u * (u - 3) + u * (u - 2)) / 2, -((u - 1) * (u - 3) + u * (u - 3) + u * (u - 1)) / 2, ((u - 1) * (u - 2) + u * (u - 2) + u * (u - 1)) / 6];
  let l = 0, sp = 0; for (let j = 0; j < 4; j++) { l += w[j] * p[j]; sp += dw[j] * p[j]; }
  return { lon: E.norm(l), speed: sp / b.step };
}
// heliocentric ecliptic x, y, z (AU, of date) by 4-point Lagrange interpolation; null without the heliocentric block
function astHelio(k, date) {
  const b = AST_DATA && AST_DATA.bodies[k], h = b && b.h; if (!h) return null;
  const jd = date.getTime() / 864e5 + 2440587.5; if (jd < AST_DATA.t0 || jd > AST_DATA.tEnd) return null;
  const x = (jd - AST_DATA.t0) / h.step; let i = Math.floor(x) - 1; i = Math.max(0, Math.min(h.n - 4, i));
  const u = x - i, w = [-(u - 1) * (u - 2) * (u - 3) / 6, u * (u - 2) * (u - 3) / 2, -u * (u - 1) * (u - 3) / 2, u * (u - 1) * (u - 2) / 6];
  const p = [0, 0, 0]; for (let j = 0; j < 4; j++) for (let c = 0; c < 3; c++) p[c] += w[j] * h.xyz[3 * (i + j) + c];
  const dist = Math.hypot(p[0], p[1], p[2]);
  return { x: p[0], y: p[1], z: p[2], dist, lon: E.norm(Math.atan2(p[1], p[0]) * 180 / Math.PI), lat: Math.asin(p[2] / dist) * 180 / Math.PI };
}
// true when the date lies outside the asteroid file's range (positions there are not shown)
function astOut(date) { if (!AST_DATA || !date) return false; const jd = date.getTime() / 864e5 + 2440587.5; return jd < AST_DATA.t0 || jd > AST_DATA.tEnd; }
function astRangeTxt() { const y = jd => new Date((jd - 2440587.5) * 864e5).getUTCFullYear(); return AST_DATA ? `${y(AST_DATA.t0)} to ${y(AST_DATA.tEnd)}` : '1800 to 2099'; }
function astOutTxt(what) { return `Asteroids not shown: the asteroid file covers ${astRangeTxt()}, and ${what || 'this birth moment (in UT)'} falls outside it.`; }
function astHasHelio() { return !!(AST_DATA && AST_KEYS.some(k => AST_DATA.bodies[k] && AST_DATA.bodies[k].h)); }
let AST_ORB = {};
function astOrbitRing(k, date, steps = 96) {
  const h = AST_DATA && AST_DATA.bodies[k] && AST_DATA.bodies[k].h; if (!h || !h.period) return null;
  const ck = k + '|' + date.getUTCFullYear(); if (AST_ORB[ck]) return AST_ORB[ck];
  const pts = [], lo = (AST_DATA.t0 - 2440587.5) * 864e5, hi = (AST_DATA.tEnd - 2440587.5) * 864e5, span = h.period * 864e5;
  let t0 = date.getTime() - span / 2; t0 = Math.max(lo, Math.min(hi - span, t0));
  for (let i = 0; i <= steps; i++) { const p = astHelio(k, new Date(t0 + span * i / steps)); if (p) pts.push(p); }
  if (Object.keys(AST_ORB).length > 40) AST_ORB = {};
  return (AST_ORB[ck] = pts);
}
const AST3D_COL = { chiron: '#7dd3a8', ceres: '#e6c35c', pallas: '#6fa8ff', juno: '#f472b6', vesta: '#f07a5a', pholus: '#58d1c9', ast_lilith: '#f0597a', kaali: '#c58cf5', hekate: '#9aa7ff' };
function drawAst3D(ctx, cx, cy, R, dt, helio, inner) {
  if (!S.astWheel || !astHasHelio() || inner) return;
  if (astOut(dt)) return `Asteroids not shown: file covers ${astRangeTxt()}`; // a line for drawOrrery3D to write
  const ev = helio ? null : E.helioEcl('Earth', dt);
  for (const k of AST_KEYS) {
    if (!astWheelOn(k)) continue;
    const col = AST3D_COL[k], nm = ID_NAME[k] || k, g = GLYPH[k] || '•';
    const cur = astHelio(k, dt); if (!cur) continue;
    if (helio) {
      const ring = astOrbitRing(k, dt);
      if (ring && ring.length > 2) {
        ctx.save(); ctx.strokeStyle = col; ctx.globalAlpha = 0.3; ctx.lineWidth = 1; ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ring.forEach((pt, idx) => { const sv = vecScaled(pt, false), pr = project3D(sv.x, sv.y, sv.z, cx, cy, R); if (idx === 0) ctx.moveTo(pr.sx, pr.sy); else ctx.lineTo(pr.sx, pr.sy); });
        ctx.stroke(); ctx.restore();
      }
      const sv = vecScaled(cur, false), pb = project3D(sv.x, sv.y, sv.z, cx, cy, R);
      ctx.fillStyle = '#10111b'; ctx.strokeStyle = col; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(pb.sx, pb.sy, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = col; ctx.font = '9.5px "JetBrains Mono", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(g, pb.sx, pb.sy + 0.5);
      HIT3D.push({ sx: pb.sx, sy: pb.sy, r: 10, sel: { kind: 'point', key: 'n:' + k, id: k }, tip: `${nm} · helio ${posShort(cur.lon)} · lat ${cur.lat >= 0 ? '+' : ''}${cur.lat.toFixed(2)}° · ${cur.dist.toFixed(3)} AU` });
    } else {
      // geocentric direction from the Earth (geometric), on a track between Mars and Jupiter (main belt) or Saturn and Uranus (Chiron, Pholus)
      const gx = cur.x - ev.x, gy = cur.y - ev.y, gz = cur.z - ev.z, gd = Math.hypot(gx, gy, gz);
      const lon = E.norm(Math.atan2(gy, gx) * 180 / Math.PI), lat = Math.asin(gz / gd) * 180 / Math.PI;
      const rad = (k === 'chiron' || k === 'pholus') ? 0.16 + 6.5 * 0.082 : 0.16 + 4.5 * 0.082;
      const { x, y, z } = geoPlace(rad, lon, lat);
      const pb = project3D(x, y, z, cx, cy, R), pProj = project3D(x, y, 0, cx, cy, R);
      ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pProj.sx, pProj.sy); ctx.lineTo(pb.sx, pb.sy); ctx.stroke();
      ctx.fillStyle = '#10111b'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(pb.sx, pb.sy, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = col; ctx.font = '9.5px "JetBrains Mono", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(g, pb.sx, pb.sy + 0.5); ctx.restore();
      HIT3D.push({ sx: pb.sx, sy: pb.sy, r: 10, sel: { kind: 'point', key: 'n:' + k, id: k }, tip: `${nm} · geo ${posShort(lon)} · lat ${lat >= 0 ? '+' : ''}${lat.toFixed(2)}° · ${gd.toFixed(3)} AU` });
    }
  }
}
function astAt(date) {
  if (!AST_DATA || !date) return {};
  const key = date.getTime() + '|' + S.ay; if (AST_CACHE[key]) return AST_CACHE[key];
  const ay = E.lahiri(E.time(date)), out = {};
  for (const k of AST_KEYS) { const r = astLon(k, date); if (r) out[k] = { id: k, trop: r.lon, sid: E.norm(r.lon - ay), speed: r.speed, retro: r.speed < 0 }; }
  const ks = Object.keys(AST_CACHE); if (ks.length > 20) AST_CACHE = {};
  return (AST_CACHE[key] = out);
}
const astNatal = () => (BIRTH ? astAt(BIRTH.date) : {});
const PT = id => NAT[id] || astNatal()[id];
// an untimed birth: whether this body's sign in the nth division differs across the birth day, its noon speed held
const astOpen = (P, n) => tu() && new Set([...dayEnds(BIRTH.date, PLACES.birth.tz).map((t, i) => +t - i * 6e4), +BIRTH.date].map(t => E.varga(E.norm(P.sid + (t - BIRTH.date) / 864e5 * (P.speed || 0)), n).sign)).size > 1;
function astCard(k) {
  const P = astNatal()[k]; if (!P) return '';
  const nk = E.nak(P.sid), dm = devMap()[k], open9 = astOpen(P, 9), pl = PL(k);
  const houseH = tu() ? '' : `<div><b>House</b><span>H${E.houseOf(P.trop, NAT_CUSPS)} · Vedic H${(Math.floor(E.norm(P.sid) / 30) - Math.floor(SID_ASC / 30) + 12) % 12 + 1}</span></div>`;
  const lead = (MN().planet || {})[k] ? `<p class="muted small">${esc(cap(pl[0]))}.</p>` : '';
  return box(`<span class="g">${GLYPH[k] || ''}</span> ${esc(nm(k))}`, `${lead}<div class="kv"><div><b>Tropical</b><span>${posShort(P.trop)}${P.retro ? ' ℞' : ''}</span></div><div><b>Sidereal</b><span>${posShort(P.sid)}</span></div>${houseH}<div><b>Nakshatra</b><span>${esc(nk.name)} ${open9 ? '(pada unknown)' : nk.pada}</span></div><div><b>Navamsha</b><span>${open9 ? 'unknown' : SIGNS[E.varga(P.sid, 9).sign]}</span></div><div><b>Devata (map)</b><span>${dm ? esc(dm) : 'none assigned'}</span></div></div><p class="tiny muted">From the optional asteroid file (Swiss Ephemeris, AGPL). Devatas are set in the Extended reading of the ishta panel.</p>`);
}
const astLabel = k => (AST_DATA && AST_DATA.bodies[k] ? AST_DATA.bodies[k].label : k);
const AST_LICENSE_TXT = 'The asteroid file is derived from the Swiss Ephemeris (Astrodienst AG) and is under the GNU AGPL 3.0 or later, or a Swiss Ephemeris commercial licence. It is a separate, optional file; this page does not include it.';
// the committed file also lives beside the page on the project site; a saved copy of the page falls back to the site the page names (og:url)
const AST_FILE = 'Natal_Orrery-asteroids.js';
function astURLs() {
  const out = [];
  try { out.push(new URL(AST_FILE, location.href).href); } catch (e) { }
  const og = document.querySelector('meta[property="og:url"]');
  if (og && og.content) { try { const u = new URL(AST_FILE, og.content).href; if (!out.includes(u)) out.push(u); } catch (e) { } }
  return out;
}
function astFetch(btn) {
  const urls = astURLs(); if (!urls.length || AST_FETCHING) return;
  AST_FETCHING = true; AST_ERR = ''; // the flag survives a re-render; btn alone does not
  render();
  let parseErr = null; // a file that arrived but could not be read is named as such, not as a fetch failure
  const step = i => {
    if (i >= urls.length) {
      AST_FETCHING = false;
      AST_ERR = parseErr ? `The asteroid file was fetched but could not be read (${parseErr.message}). Load it from disk instead: a copy saved earlier may be whole where the site's copy is not.` : 'The asteroid file could not be fetched from the project site. Load it from disk instead: the Load button still works offline.';
      render(); return;
    }
    fetch(urls[i], { signal: AbortSignal.timeout(30000) }).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); }).then(txt => {
      let saved;
      try { saved = astLoadText(txt); } catch (e) { parseErr = e; return step(i + 1); }
      AST_FETCHING = false;
      S.msg = saved ? 'Asteroid file fetched and kept in this browser.' : 'Asteroid file fetched, but this browser could not save it, so a reload will not bring it back: load it again then.';
      render();
    }, () => step(i + 1)); // only the fetch is error-handled: a render() bug must surface as itself, not as "could not be fetched"
  };
  step(0);
}
// the Get button and the error line are one markup shared by the pane, the guide and the Overview offer
const astFetchBtnHTML = () => `<button type="button" class="chip"${AST_FETCHING ? ' disabled' : ''} data-astfetch title="Fetches the file from the project site and keeps it in this browser; nothing is fetched until pressed">${AST_FETCHING ? 'Fetching…' : 'Get the asteroids'}</button>${AST_FETCHING ? ' <span class="tiny muted" role="status" aria-live="polite">Fetching asteroid data…</span>' : ''}`;
const astErrHTML = () => AST_ERR ? `<p class="small rose">${esc(AST_ERR)}</p>` : '';
function astLoaderHTML() {
  const needFetch = !AST_DATA || astMissing().length > 0;
  return `<div class="row astrow"><label class="chip">Load asteroid file <input type="file" accept=".js,.json,application/javascript,application/json" data-astfile hidden></label>${needFetch ? astFetchBtnHTML() : ''}${AST_SRC === 'stored' ? '<button type="button" class="chip" data-astforget="1">Forget the stored asteroid file</button>' : ''}</div>${astErrHTML()}`;
}
function astPane() {
  let h = `<p class="lead">Chiron, Ceres, Pallas, Juno, Vesta, Pholus, 1181 Lilith, 4227 Kaali and 100 Hekate, and the dwarf planets and TNOs Eris, Sedna, Haumea, Makemake, Orcus and Quaoar, from 1800 to 2099. Bodies the loaded file does not hold are left out.</p>`;
  if (!AST_DATA) {
    h += `<p>No asteroid file is loaded. <b>Get the asteroids</b> fetches <span class="mono">Natal_Orrery-asteroids.js</span> from the project site and keeps it in this browser; the Load button reads the same file from disk.</p>` + astLoaderHTML();
    h += GUESS_S('astlic', AST_LICENSE_TXT);
    return box('Chiron and asteroids', h);
  }
  const missing = astMissing();
  if (missing.length) h += `<p class="note small" role="note">This stored asteroid file does not include ${esc(andList(missing.map(k => ID_NAME[k] || k)))}. Press <b>Get the asteroids</b> below to fetch the updated file.</p>`;
  const T = astAt(S.date), N = astNatal(), shown = AST_KEYS.filter(k => AST_DATA.bodies[k]);
  const row = (k, P, birth, idx) => P ? tr([esc(astLabel(k)), `${posShort(P.trop)}${P.retro ? ' ℞' : ''}`, `${SIGNS[Math.floor(P.sid / 30)]} ${Math.floor(P.sid % 30)}°${String(Math.floor((P.sid % 1) * 60)).padStart(2, '0')}′`, `${esc(E.nak(P.sid).name)} ${birth && astOpen(P, 9) ? '(pada unknown)' : E.nak(P.sid).pada}`, birth && astOpen(P, 9) ? 'unknown' : SIGNS[E.varga(P.sid, 9).sign], `${P.speed >= 0 ? '+' : ''}${P.speed.toFixed(3)}°/day`], birth ? `class="click" tabindex="${idx === 0 ? '0' : '-1'}" aria-describedby="kb-hint" data-key="n:${k}" data-id="${k}"` : '') : tr([esc(astLabel(k)), '—', '—', '—', '—', 'outside 1800–2099']);
  const head = ['Point', 'Tropical', frameText('Sidereal (Lahiri)'), 'Nakshatra, pada', 'Navamsha', 'Daily motion'];
  h += `<h4>Birth</h4>` + (BIRTH && astOut(BIRTH.date) ? `<p class="muted" role="note">${esc(astOutTxt())}</p>` : table(head, shown.map((k, i) => row(k, N[k], true, i))));
  h += `<h4>Sky on ${fdate(S.date)}</h4>` + (astOut(S.date) ? `<p class="muted" role="note">${esc(astOutTxt('this date'))}</p>` : table(head, shown.map((k, i) => row(k, T[k], false, i))));
  h += `<p class="tiny">${S.advanced ? 'Toggle individual asteroids on or off on the wheel under Display → Overlays → Asteroids. ' : ''}Devatas for these points are set in the Extended reading of the ishta panel (Your layer).</p>` + astLoaderHTML();
  h += GUESS_S('ast', `Apparent geocentric positions from the Swiss Ephemeris files, sampled every 6 to 8 days (Chiron, Pholus and the TNOs every 10) and interpolated; within about 7″ of the full ephemeris (the TNOs within about 1″). Sidereal positions use the Lahiri ayanamsa, as the rest of the page. ${AST_LICENSE_TXT}`);
  if (TNO_KEYS.some(k => AST_DATA.bodies[k])) h += GUESS_S('tno', 'Eris, Sedna, Haumea, Makemake, Orcus and Quaoar come from the Swiss Ephemeris asteroid files for those numbers, sampled in the optional file like the other asteroids. In Advanced, each asteroid and dwarf planet can be turned on or off individually under Display → Overlays → Asteroids; Orcus and Quaoar start off.');
  return box('Chiron and asteroids', h);
}
document.addEventListener('change', ev => {
  const t = ev.target; if (!t || !t.matches || !t.matches('input[data-astfile]')) return;
  const f = t.files && t.files[0]; if (!f) return;
  f.text().then(txt => { try { S.msg = astLoadText(txt) ? 'Asteroid file loaded.' : `Asteroid file loaded, but this browser could not save it, so a reload will ${AST_SRC === 'stored' ? 'bring back the file stored before' : 'not bring it back'}: load it again then.`; } catch (e) { AST_ERR = 'The asteroid file could not be read: ' + e.message; } render(); });
});
document.addEventListener('click', ev => {
  const pk = ev.target.closest && ev.target.closest('[data-astpick]');
  if (pk) {
    const k = pk.dataset.astpick, on = !astWheelOn(k);
    S.astPick[k] = on;
    if (TNO_OPT.includes(k)) S.tnoExtra = TNO_OPT.some(t => astWheelOn(t));
    astPersist(); store.set('tnoExtra', S.tnoExtra); CACHE = {}; REFOCUS = `[data-astpick="${k}"]`; render(); return;
  }
  const g = ev.target.closest && ev.target.closest('[data-astfetch]'); if (g) { astFetch(g); return; }
  const off = ev.target.closest && ev.target.closest('[data-astoff]'); if (off) { AST_OFFER_OFF = true; store.set('astOfferOff', true); render(); return; } // the Overview offer only; the pane and guide offers stay
  const t = ev.target.closest && ev.target.closest('[data-astforget]'); if (!t) return;
  try { localStorage.removeItem(AST_KEY); } catch (e) { }
  astInit(); render();
});
astInit();
