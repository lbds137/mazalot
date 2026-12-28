// ---------- Astrocartography (v4.28): where on Earth each birth planet was rising, setting or on the meridian ----------
// Land outline: Natural Earth 1:110m (public domain) via world-atlas 2.0.2 (ISC), equirectangular, 2 px per degree.
const ACG_BODIES = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
const ACG_NAME = { sun: 'Sun', moon: 'Moon', mercury: 'Mercury', venus: 'Venus', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune', pluto: 'Pluto' };
const ACG_ANG = { MC: 'Midheaven (MC)', IC: 'Lower heaven (IC)', AS: 'Rising (AS)', DS: 'Setting (DS)' };
const n180 = x => ((x + 540) % 360) - 180;
function acgLines() {
  const A = E.A, d = natalChart.date, t = A.MakeTime(d), key = 'acg|' + d.getTime();
  if (JY_CACHE[key]) return JY_CACHE[key];
  const gst = A.SiderealTime(t) * 15, rot = A.Rotation_EQJ_EQD(t), out = [];
  for (const id of ACG_BODIES) {
    const body = A.Body[ACG_NAME[id]], v = id === 'moon' ? A.GeoMoon(t) : A.GeoVector(body, t, true), eq = A.EquatorFromVector(A.RotateVector(rot, v));
    const ra = eq.ra * 15, dec = eq.dec, mc = n180(ra - gst);
    const asPts = [], dsPts = [];
    for (let la = -84; la <= 84; la += 0.5) {
      const x = -Math.tan(la * Math.PI / 180) * Math.tan(dec * Math.PI / 180);
      if (Math.abs(x) > 1) { asPts.push(null); dsPts.push(null); continue; }
      const h0 = Math.acos(x) * 180 / Math.PI;
      asPts.push([n180(ra - h0 - gst), la]); dsPts.push([n180(ra + h0 - gst), la]);
    }
    out.push({ id, ang: 'MC', lng: mc }, { id, ang: 'IC', lng: n180(mc + 180) }, { id, ang: 'AS', pts: asPts }, { id, ang: 'DS', pts: dsPts });
  }
  return (JY_CACHE[key] = out);
}
// east-west distance in km from a place to a line, measured along the place's parallel
function acgDist(L, lat, lng) {
  const k = 111.32 * Math.cos(lat * Math.PI / 180);
  if (L.lng != null) return Math.abs(n180(lng - L.lng)) * k;
  const i = Math.round((lat + 84) / 0.5); if (i < 0 || i >= L.pts.length) return Infinity;
  const p = L.pts[i]; if (!p) return Infinity;
  const lo = L.pts[Math.max(0, i - 1)], hi = L.pts[Math.min(L.pts.length - 1, i + 1)];
  if (!lo || !hi) return Math.abs(n180(lng - p[0])) * k;
  const f = (lat + 84) / 0.5 - i, q = f >= 0 ? hi : lo, w = Math.abs(f), x = p[0] + n180(q[0] - p[0]) * w;
  return Math.abs(n180(lng - x)) * k;
}
function acgPath(pts) {
  let s = '', prev = null;
  for (const p of pts) {
    if (!p) { prev = null; continue; }
    const x = (p[0] + 180) * 2, y = (90 - p[1]) * 2;
    s += (prev && Math.abs(p[0] - prev[0]) < 90 ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); prev = p;
  }
  return s;
}
function acgPane() {
  if (tu()) return box('Astrocartography', '<p class="note" role="note">Astrocartography needs the exact birth time: the lines move about 15° of longitude for every hour. Press Edit and add the time to see them.</p>');
  const lines = acgLines(), show = PRO.acgSet || 'personal', ids = show === 'all' ? ACG_BODIES : ACG_BODIES.slice(0, 7);
  const col = id => `color-mix(in srgb, ${(NAT[id] && NAT[id].color) || 'var(--gold)'} var(--mix-${id}, var(--planet-mix)), var(--planet-mix-to))`, sh = id => esc((NAT[id] && NAT[id].data && NAT[id].data.short) || ACG_NAME[id].slice(0, 2));
  let s = `<svg viewBox="0 0 720 360" class="acgmap" role="img" aria-label="World map with planetary lines"><rect width="720" height="360" class="acgsea"/>`;
  for (let g = -60; g <= 60; g += 30) s += `<line x1="0" x2="720" y1="${(90 - g) * 2}" y2="${(90 - g) * 2}" class="acggrid"/>`;
  for (let g = -150; g <= 150; g += 30) s += `<line y1="0" y2="360" x1="${(g + 180) * 2}" x2="${(g + 180) * 2}" class="acggrid"/>`;
  s += `<path d="${ACG_LAND}" class="acgland"/>`;
  // a label that would land on one already drawn steps down (up, along the bottom edge) until it is clear
  const labs = [], lab = (x, y, dir, c, txt) => { x = Math.min(x, 688); while (labs.some(p => Math.abs(p[0] - x) < 32 && Math.abs(p[1] - y) < 9)) y += 9 * dir; labs.push([x, y]); return `<text x="${x}" y="${y}" class="acglab" style="fill:${c}">${txt}</text>`; };
  lines.filter(L => ids.includes(L.id)).forEach(L => {
    const c = col(L.id), cls = 'acgl acg' + L.ang;
    if (L.lng != null) { const x = (L.lng + 180) * 2; s += `<line x1="${x}" x2="${x}" y1="0" y2="360" class="${cls}" style="stroke:${c}"><title>${esc(ACG_NAME[L.id])} ${ACG_ANG[L.ang]}</title></line>` + lab(x + 2, L.ang === 'MC' ? 10 : 356, L.ang === 'MC' ? 1 : -1, c, `${sh(L.id)} ${L.ang}`); }
    else { s += `<path d="${acgPath(L.pts)}" class="${cls}" style="stroke:${c}"><title>${esc(ACG_NAME[L.id])} ${ACG_ANG[L.ang]}</title></path>`; const m = L.pts[Math.round((L.ang === 'AS' ? 30 : -30) + 84) * 2]; if (m) s += lab((m[0] + 180) * 2 + 2, (90 - m[1]) * 2, 1, c, `${sh(L.id)} ${L.ang}`); }
  });
  const bp = !S.redact && CUR ? { lat: CUR.lat, lng: CUR.lng } : null;
  if (bp) s += `<circle cx="${(bp.lng + 180) * 2}" cy="${(90 - bp.lat) * 2}" r="3.5" class="acgbirth"><title>Birthplace</title></circle>`;
  s += '</svg>';
  let h = `<p class="lead">At the moment of birth each planet was rising somewhere on Earth, setting somewhere, and crossing the meridian above or below somewhere. Those places draw lines across the map; living or travelling near a line is read as bringing that planet forward.</p>`;
  h += `<div class="subnav" role="group" aria-label="Planets shown">${[['personal', 'Sun to Saturn'], ['all', 'With outer planets']].map(([k, v]) => `<button type="button" class="chip ${show === k ? 'on' : ''}" data-pro="acgSet:${k}" aria-pressed="${show === k}">${v}</button>`).join('')}</div>`;
  h += s + `<p class="tiny">Solid: on the meridian (MC above, IC below). Dashed: rising (AS). Dotted: setting (DS). ${bp ? 'The dot marks the birthplace.' : 'The birthplace is hidden in Public mode.'}</p>`;
  if (bp) {
    const near = lines.filter(L => ids.includes(L.id)).map(L => ({ L, d: acgDist(L, bp.lat, bp.lng) })).filter(x => x.d <= 1000).sort((a, b) => a.d - b.d);
    h += `<h4>Lines near the birthplace</h4>` + (near.length ? table(['Line', 'Distance', 'Side'], near.map(x => { const ln = x.L.lng != null ? x.L.lng : null; return tr([`<span style="color:${col(x.L.id)}">${esc(ACG_NAME[x.L.id])}</span> ${ACG_ANG[x.L.ang]}`, `${Math.round(x.d)} km`, x.d < 1 ? 'on it' : '']); })) : '<p class="muted small">No line passes within 1,000 km of the birthplace.</p>');
  }
  const I = cityIndex(), N = Math.min(I.n, 1500), rows = [];
  lines.filter(L => ids.includes(L.id)).forEach(L => {
    const hits = []; for (let i = 0; i < N; i++) { const d = acgDist(L, I.lat[i], I.lng[i]); if (d <= 120) hits.push([d, i]); }
    hits.sort((a, b) => a[0] - b[0]);
    if (hits.length) rows.push(tr([`<span style="color:${col(L.id)}">${esc(ACG_NAME[L.id])}</span> ${ACG_ANG[L.ang]}`, hits.slice(0, 5).map(([d, i]) => `${esc(cityLabel(I, i))} <span class="tiny muted">${Math.round(d)} km</span>`).join('<br>')]));
  });
  h += `<h4>Large cities on the lines</h4>` + (rows.length ? table(['Line', 'Within 120 km'], rows) : '<p class="muted small">The city list is not available.</p>');
  h += GUESS_S('acg', `Lines use the planets' apparent geocentric right ascension and declination of date and Greenwich apparent sidereal time at the birth moment, as in Jim Lewis's method: the MC and IC lines are meridians, and the rising and setting lines are where the planet's hour angle equals its semi-arc, with no refraction and the planet's centre on the horizon (zodiacal latitude kept, as in mundo). ¶Distances and map¶Distances are measured east-west along the city's parallel. The city list covers the ${N.toLocaleString()} largest places in the page's town list. Land outline: Natural Earth (public domain).`);
  return box('Astrocartography', h);
}
