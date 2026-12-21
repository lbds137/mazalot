// ---------- antiscia and declination layer (ported from v6.15; toggle S.antiscia, off by default, Advanced) ----------
// helpers from the v6 world rings: mean obliquity of date, ecliptic to declination, a planet's ecliptic latitude at birth
const wOblq = d => 23.4392911 - 0.0130042 * ((d.getTime() / 864e5 + 2440587.5 - 2451545) / 36525);
const eclToDec = (lon, lat, d) => { const r = Math.PI / 180, e = wOblq(d) * r, l = lon * r, b = (lat || 0) * r; return Math.asin(Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin(l)) / r; };
const CR_BODY = { sun: 'Sun', moon: 'Moon', mercury: 'Mercury', venus: 'Venus', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune', pluto: 'Pluto' };
const crLat = id => CR_BODY[id] && id !== 'sun' ? jyMemo('crlat', id, () => E.bodyEcl(CR_BODY[id], BIRTH.date).lat) : 0;
S_RAW.antiscia = store.get('antiscia', false); Object.defineProperty(S, 'antiscia', { get: () => (S.advanced ? S_RAW.antiscia : false), set: v => { S_RAW.antiscia = v; }, enumerable: true });
const ANT_IDS = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'lilith_mean', 'node_true', 'snode_true', 'asc', 'mc'];
const ANT_ORB = 1;
const antIds = () => ANT_IDS.filter(id => NAT[id] && !(tu() && ['asc', 'mc'].includes(id)));
const antSep = (a, b) => Math.abs(E.norm(a - b + 180) - 180);
const antNodePair = (a, b) => a.includes('node') && b.includes('node');
function antisciaData() {
  return jyMemo('antiscia', '', () => {
    const ids = antIds(), d = BIRTH.date, eps = wOblq(d), dec = {};
    ids.forEach(id => { dec[id] = eclToDec(NAT[id].trop, crLat(id), d); });
    const ant = [], par = [];
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
      const a = ids[i], b = ids[j]; if (antNodePair(a, b)) continue;
      const o1 = antSep(E.norm(180 - NAT[a].trop), NAT[b].trop), o2 = antSep(E.norm(360 - NAT[a].trop), NAT[b].trop);
      if (o1 <= ANT_ORB) ant.push({ a, b, kind: 'antiscion', orb: o1 }); if (o2 <= ANT_ORB) ant.push({ a, b, kind: 'contra-antiscion', orb: o2 });
      const p = Math.abs(dec[a] - dec[b]), c = Math.abs(dec[a] + dec[b]);
      if (p <= ANT_ORB) par.push({ a, b, kind: 'parallel', orb: p }); if (c <= ANT_ORB) par.push({ a, b, kind: 'contra-parallel', orb: c });
    }
    const oob = ids.filter(id => CR_BODY[id] && id !== 'sun' && Math.abs(dec[id]) > eps);
    return { ids, dec, eps, ant: ant.sort((x, y) => x.orb - y.orb), par: par.sort((x, y) => x.orb - y.orb), oob };
  });
}
function antisciaBox() {
  const D = antisciaData(), g = id => glyphHTML(id) + ' ' + esc(nm(id)), hit = new Set(D.ant.flatMap(x => [x.a, x.b]));
  const rows = D.ids.map(id => tr([g(id), posShort(NAT[id].trop), posShort(E.norm(180 - NAT[id].trop)), posShort(E.norm(360 - NAT[id].trop)), `${D.dec[id] >= 0 ? '+' : '−'}${Math.abs(D.dec[id]).toFixed(2)}°${D.oob.includes(id) ? ' <b class="rose">out of bounds</b>' : ''}`], hit.has(id) ? 'class="cur"' : ''));
  const li = (xs, f) => xs.length ? `<ul>${xs.map(f).join('')}</ul>` : '<p class="muted small">None within 1°.</p>';
  let h = table(['Point', 'Position', 'Antiscion', 'Contra-antiscion', 'Declination'], rows);
  h += `<h4>Antiscia and contra-antiscia within 1°</h4>` + li(D.ant, x => `<li>${g(x.a)} ${x.kind === 'antiscion' ? 'mirrors' : 'contra-mirrors'} ${g(x.b)}: ${x.kind} <span class="mono tiny">${orbFmt(x.orb)}</span></li>`);
  h += `<h4>Parallels and contra-parallels within 1°</h4>` + li(D.par, x => `<li>${g(x.a)} ${x.kind} ${g(x.b)} <span class="mono tiny">${orbFmt(x.orb)}</span></li>`);
  h += `<h4>Out of bounds</h4>` + (D.oob.length ? `<p>${andList(D.oob.map(g))}: declination beyond the Sun's greatest declination for the date (±${D.eps.toFixed(2)}°).</p>` : `<p class="muted small">No planet beyond ±${D.eps.toFixed(2)}°.</p>`);
  return box('Antiscia and declination', h + GUESS_S('antiscia', 'Antiscia mirror each point across the Cancer–Capricorn axis (180° − λ), contra-antiscia across the Aries–Libra axis (360° − λ), in the tropical zodiac. Mirrors are counted within 1°.') + GUESS_S('decl', 'Declinations use each planet\'s ecliptic latitude at birth; the nodes, the mean Black Moon and the angles are taken on the ecliptic. Parallels and contra-parallels are counted within 1°. A planet is out of bounds when its declination exceeds the obliquity of the ecliptic for the birth date.'));
}
function antisciaTicks(L, X, Y, r) {
  if (!S.antiscia || L.name !== 'tropical' || !BIRTH) return '';
  const D = antisciaData(), hit = new Set(D.ant.map(x => x.a + '|' + x.b + '|' + x.kind));
  let s = '<g pointer-events="none">';
  D.ids.forEach(id => [[E.norm(180 - NAT[id].trop), 'var(--gold)', 'antiscion', ''], [E.norm(360 - NAT[id].trop), 'var(--violet)', 'contra-antiscion', '2 2']].forEach(([l, c, k, da]) => {
    const strong = D.ant.some(x => (x.a === id || x.b === id) && x.kind === k && antSep(l, NAT[x.a === id ? x.b : x.a].trop) <= ANT_ORB);
    s += `<line x1="${f1(X(l, r))}" y1="${f1(Y(l, r))}" x2="${f1(X(l, r - (strong ? 14 : 8)))}" y2="${f1(Y(l, r - (strong ? 14 : 8)))}" stroke="${c}" stroke-width="${strong ? 1.8 : 1}" opacity="${strong ? .9 : .35}" ${da ? `stroke-dasharray="${da}"` : ''}><title>${esc(`${nm(id)} ${k} ${posShort(l)}`)}</title></line>`;
  }));
  return s + '</g>';
}
