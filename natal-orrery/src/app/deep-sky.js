// ---------- deep sky and orbital points: galactic points, planetary nodes, lunar perigee, prenatal syzygy and eclipses ----------
// Engine math lives in chart/chart.js (galactic, planetNodes, meanPerigee, interpPerigee, prenatalSyzygy, prenatalEclipses).
const PN_BODIES = ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
const GAL_IDS = ['gal_center', 'gal_anti'], SGC_ID = 'gal_super';
const pnodeOut = d => d.getUTCFullYear() > 2050; // the page takes births from 1800 to 2100
const PNODE_IDS = PN_BODIES.map(b => 'pan_' + b).concat(PN_BODIES.map(b => 'pdn_' + b));
const PERI_IDS = ['peri_mean', 'peri_interp'];
const HYP_IDS = ['selena', 'waldemath'];
const DS_IDS = GAL_IDS.concat([SGC_ID], PNODE_IDS, PERI_IDS, HYP_IDS, ['syzygy']);
const GAL_ORB = 1;
(() => {
  const P = { mercury: ['Mercury', '☿'], venus: ['Venus', '♀'], mars: ['Mars', '♂'], jupiter: ['Jupiter', '♃'], saturn: ['Saturn', '♄'], uranus: ['Uranus', '♅'], neptune: ['Neptune', '♆'], pluto: ['Pluto', '♇'] };
  const names = {
    gal_center: { name: 'Galactic Center', short: 'GC', color: '#c58cf5' }, gal_anti: { name: 'Galactic Anticenter', short: 'GA', color: '#c58cf5' },
    gal_super: { name: 'Super-Galactic Center', short: 'SG', color: '#c58cf5' },
    peri_mean: { name: 'Lunar Perigee (mean)', short: 'Pr', color: '#f0597a' }, peri_interp: { name: 'Lunar Perigee (interpolated)', short: 'Pri', color: '#f0597a' },
    selena: { name: 'Selena (White Moon)', short: 'Sl', color: '#6fa8ff' },
    waldemath: { name: 'Dark Moon (Waldemath)', short: 'Wm', color: '#c58cf5' },
    syzygy: { name: 'Prenatal Syzygy', short: 'Sy', color: '#9aa7ff' }
  };
  for (const b of PN_BODIES) {
    names['pan_' + b] = { name: P[b][0] + ' ascending node', short: P[b][0].slice(0, 2) + '☊', color: '#2fe0c0' };
    names['pdn_' + b] = { name: P[b][0] + ' descending node', short: P[b][0].slice(0, 2) + '☋', color: '#2fe0c0' };
    GLYPH['pan_' + b] = P[b][1]; GLYPH['pdn_' + b] = P[b][1]; SUB['pan_' + b] = '☊'; SUB['pdn_' + b] = '☋';
    ENGINE_ID['pan_' + b] = 'pan_' + b; ENGINE_ID['pdn_' + b] = 'pdn_' + b;
  }
  Object.assign(C.NAMES, names);
  for (const k in names) ID_NAME[k] = names[k].name;
  Object.assign(GLYPH, { gal_center: 'GC', gal_anti: 'GA', gal_super: 'SG', peri_mean: 'Pr', peri_interp: 'Pr', selena: 'Sl', waldemath: 'Wm', syzygy: 'Sy' });
  SUB.peri_interp = 'i';
  Object.assign(ENGINE_ID, { 'Galactic Center': 'gal_center', 'Galactic Anticenter': 'gal_anti', 'Super-Galactic Center': 'gal_super', 'Mean Perigee': 'peri_mean', 'Interp Perigee': 'peri_interp', 'Selena': 'selena', 'Dark Moon (Waldemath)': 'waldemath' });
  // Advanced-mode switches, read as off in Simple mode like the other wheel extras
  const def = { galactic: false, pnodes: false, perigee: false, selena: false, waldemath: false, syzygy: false };
  for (const k in def) { S_RAW[k] = store.get(k, def[k]); Object.defineProperty(S, k, { get: () => (S.advanced ? S_RAW[k] : false), set: v => { S_RAW[k] = v; }, enumerable: true }); }
  S.supergal = store.get('supergal', false); S.tnoExtra = store.get('tnoExtra', false);
})();
function dsPersist() { ['galactic', 'pnodes', 'perigee', 'selena', 'waldemath', 'syzygy'].forEach(k => store.set(k, S_RAW[k])); store.set('supergal', S.supergal); store.set('tnoExtra', S.tnoExtra); astPersist(); }
const dsKey = () => [S.galactic, S.supergal, S.pnodes, S.perigee, S.selena, S.waldemath, S.syzygy, S.tnoExtra].map(Number).join('') + '|' + astPickKey();
// the deep-sky ids drawn on the natal ring
function dsIds() {
  let out = [];
  if (S.galactic) out = out.concat(GAL_IDS, S.supergal ? [SGC_ID] : []);
  if (S.pnodes) out = out.concat(PNODE_IDS);
  if (S.perigee) out = out.concat(PERI_IDS);
  if (S.selena && NAT.selena) out.push('selena');
  if (S.waldemath && NAT.waldemath) out.push('waldemath');
  if (S.syzygy && NAT.syzygy) out.push('syzygy');
  return out;
}
// on transit, progressed, arc and return rings only the perigee and hypothetical moons move enough to show
const dsOuterOk = id => (PERI_IDS.includes(id) && S.perigee) || (id === 'selena' && S.selena) || (id === 'waldemath' && S.waldemath);
// ---------- natal values: the syzygy point, the prenatal eclipses, the galactic plane ----------
let PRENATAL = null, GAL_PLANE = null;
function deepSkyNatal(ch, put) {
  GAL_PLANE = ch.galPlane || null;
  let ecl = null;
  PRENATAL = {
    syz: E.prenatalSyzygy(ch.date),
    // reading this runs the eclipse walk, which may throw
    get ecl() { return ecl || (ecl = E.prenatalEclipses(ch.date)); }
  };
  if (PRENATAL.syz) put('syzygy', PRENATAL.syz.lon, false);
}
// natal points within GAL_ORB of a galactic point (the galactic points themselves, apsides and nodes of planets left out)
function galContacts(galId) {
  const g = NAT[galId]; if (!g) return [];
  const ids = BASE.concat(EXTRA, S.lots && !tu() ? LOTS_IDS : []).filter(id => NAT[id] && !(tu() && ['asc', 'mc'].includes(id)) && !moonOut(id));
  return ids.map(id => [id, E.sep(NAT[id].trop, g.trop)]).filter(x => x[1] <= GAL_ORB).sort((a, b) => a[1] - b[1]);
}
const galShown = () => GAL_IDS.concat(S.supergal ? [SGC_ID] : []).filter(id => NAT[id]);
function galContactsAll() { const out = []; for (const g of galShown()) for (const [id, o] of galContacts(g)) out.push({ g, id, o }); return out.sort((a, b) => a.o - b.o); }
// ---------- wheel: galactic-plane rim ticks and the perigee convergence halo ----------
function galPlaneTicks(L, X, Y, rA, rB) {
  if (!S.galactic || !GAL_PLANE || LAYERS[L.name].n) return '';
  const ay = ringAy(L);
  let s = '<g class="galplane" pointer-events="none">';
  [[GAL_PLANE.gcSide, 'galactic plane, Galactic Center side'], [GAL_PLANE.acSide, 'galactic plane, anticenter side']].forEach(([lon, t]) => {
    const a = sidFrame(E.norm(lon - ay), L); if (a == null) return;
    s += `<line x1="${f1(X(a, rA - 6))}" y1="${f1(Y(a, rA - 6))}" x2="${f1(X(a, rB + 8))}" y2="${f1(Y(a, rB + 8))}" stroke="var(--violet)" stroke-width="2.4" stroke-linecap="round"><title>${esc(cap(t))}: ${posShort(lon)}</title></line>`;
    s += `<circle cx="${f1(X(a, rB + 8))}" cy="${f1(Y(a, rB + 8))}" r="2.6" fill="var(--violet)"/>`;
  });
  return s + '</g>';
}
// ---------- chips ----------
function dsChips() {
  if (!S.advanced) return '';
  const chip = (k, on, label, title) => `<button type="button" class="chip ${on ? 'on' : ''}" data-dsky="${k}" aria-pressed="${!!on}" title="${esc(title)}">${label}</button>`;
  let s = chip('perigee', S.perigee, 'Perigee', 'Show the lunar perigee (Priapus), mean and interpolated, opposite the Black Moon');
  s += chip('selena', S.selena, 'Selena', 'Show Selena (White Moon), the hypothetical 7-year lunar point (Swiss Ephemeris seorbel.txt)');
  s += chip('waldemath', S.waldemath, 'Dark Moon', 'Show the Waldemath Dark Moon, a hypothetical second Earth moon separate from Black Moon Lilith (Swiss Ephemeris seorbel.txt)');
  s += chip('pnodes', S.pnodes, 'Planet nodes', 'Show the heliocentric ascending and descending nodes of Mercury to Pluto');
  s += chip('galactic', S.galactic, 'Galactic', 'Show the Galactic Center, the anticenter and the galactic plane crossings');
  if (S.galactic) s += chip('supergal', S.supergal, 'Super-galactic', 'Also show the Super-Galactic Center (Virgo cluster)');
  s += chip('syzygy', S.syzygy, 'Syzygy', 'Show the last new or full moon before birth as a point');
  return s;
}
function dsToggle(k) {
  if (k === 'supergal' || k === 'tnoExtra') { S[k] = !S[k]; AST_CACHE = {}; } else S[k] = !S[k];
  CACHE = {}; REFOCUS = `[data-dsky="${k}"]`;
}
// ---------- panels ----------
const fdtUT = d => d.toISOString().slice(0, 16).replace('T', ' ') + ' UT';
function prenatalBox() {
  if (!PRENATAL) return '';
  const rows = [], z = PRENATAL.syz, e = PRENATAL.ecl;
  if (z) rows.push(tr([`${glyphHTML('syzygy')} ${z.full ? 'Full moon' : 'New moon'} before birth`, `${pos(z.lon)}${z.full ? ` <span class="muted tiny">(Sun ${posShort(z.sun)})</span>` : ''}`, posShort(E.norm(z.lon - E.lahiri(E.time(z.date)))), esc(fdate(z.date)), esc(fdtUT(z.date)), '—'], `class="click" tabindex="0" aria-describedby="kb-hint" data-key="n:syzygy" data-id="syzygy"`));
  const ek = { total: 'total', partial: 'partial', annular: 'annular', hybrid: 'hybrid', penumbral: 'penumbral' };
  if (e.solar) rows.push(tr([`<span class="g">☉</span> Solar eclipse before birth (${esc(ek[e.solar.kind] || e.solar.kind)})`, pos(e.solar.lon), posShort(E.norm(e.solar.lon - E.lahiri(E.time(e.solar.date)))), esc(fdate(e.solar.date)), esc(fdtUT(e.solar.date)), sarosCell({ sol: true, date: e.solar.date }, null, true)]));
  if (e.lunar) rows.push(tr([`<span class="g">☽</span> Lunar eclipse before birth (${esc(ek[e.lunar.kind] || e.lunar.kind)})`, pos(e.lunar.lon), posShort(E.norm(e.lunar.lon - E.lahiri(E.time(e.lunar.date)))), esc(fdate(e.lunar.date)), esc(fdtUT(e.lunar.date)), sarosCell({ sol: false, date: e.lunar.date }, null, true)]));
  return box('Before birth: syzygy and eclipses', table(['Event', 'Tropical', 'Sidereal', 'Date', 'Moment (UT)', 'Saros series'], rows) +
    GUESS_S('syzygy', 'The syzygy is the last new or full moon before the birth moment. Its degree is the Moon\'s at the exact phase; for a full moon the Sun\'s opposite degree is shown beside it. ¶Eclipse degrees¶Eclipse degrees are the Sun\'s (solar) or the Moon\'s (lunar) at greatest eclipse, from Astronomy Engine\'s global eclipse searches.'));
}
function deepSkyPositionsBox() {
  let h = '';
  if (S.galactic) {
    const ids = galShown(), rows = ids.map((id, i) => tr([`${glyphHTML(id)} ${esc(nm(id))}`, pos(NAT[id].trop), posShort(NAT[id].sid), `${natalChart.pts[ID_NAME[id]].lat >= 0 ? '+' : ''}${natalChart.pts[ID_NAME[id]].lat.toFixed(2)}°`, galContacts(id).map(([c, o]) => `${esc(nm(c))} ${orbFmt(o)}`).join(', ') || '—'], `class="click" tabindex="${i === 0 ? '0' : '-1'}" aria-describedby="kb-hint" data-key="n:${id}" data-id="${id}"`));
    if (GAL_PLANE) { const ay = E.norm(NAT.asc.trop - NAT.asc.sid); rows.push(tr(['Galactic plane × ecliptic (Galactic Center side)', pos(GAL_PLANE.gcSide), posShort(GAL_PLANE.gcSide - ay), '0°', '—']), tr(['Galactic plane × ecliptic (anticenter side)', pos(GAL_PLANE.acSide), posShort(GAL_PLANE.acSide - ay), '0°', '—'])); }
    h += box('Galactic points', table(['Point', 'Tropical', 'Sidereal', 'Ecl. latitude', `Natal points within ${GAL_ORB}°`], rows) +
      GUESS_S('galactic', `Sgr A* (J2000 RA 17h45m40.04s, Dec −29°00′28.1″) and the north galactic pole (RA 192.85948°, Dec +27.12825°) are carried to the date by precession and nutation and turned into ecliptic longitude and latitude; the sidereal value subtracts the Lahiri ayanamsa. The anticenter is the opposite point. ¶Galactic plane¶The galactic plane crossings are where the galactic equator meets the ecliptic, drawn as violet ticks on the rim. ¶Super-Galactic Center¶The Super-Galactic Center is taken at M87, the centre of the Virgo cluster, the core of de Vaucouleurs' Local Supercluster. ¶Conjunctions¶A natal point within ${GAL_ORB}° of a galactic point is listed as a conjunction.`));
  }
  if (S.pnodes) {
    const rows = PN_BODIES.map((b, i) => tr([`${glyphHTML('pan_' + b)} ${esc(cap(b))}`, pos(NAT['pan_' + b].trop), pos(NAT['pdn_' + b].trop), posShort(NAT['pan_' + b].sid)], `class="click" tabindex="${i === 0 ? '0' : '-1'}" aria-describedby="kb-hint" data-key="n:pan_${b}" data-id="pan_${b}"`));
    h += box('Planetary nodes (heliocentric)', table(['Planet', 'Ascending node', 'Descending node', 'Asc. sidereal'], rows) + (BIRTH && pnodeOut(BIRTH.date) ? '<p class="note" role="note">The birth is after 2050. These elements are made for 1800 to 2050, so the nodes are less exact here.</p>' : '') +
      GUESS_S('pnodes', 'Mean heliocentric nodes from the inclination and longitude of the ascending node in JPL\'s approximate Keplerian elements (Table 1, valid 1800 to 2050), with their century rates. ¶Orbit plane¶The orbit plane is carried from the J2000 ecliptic to the ecliptic of date; the node is where they meet. The descending node is opposite. Within about 0.1° of the Swiss Ephemeris mean nodes.'));
  }
  if (S.perigee) {
    const ids = PERI_IDS.filter(id => NAT[id]), rows = ids.map((id, i) => tr([`${glyphHTML(id)} ${esc(nm(id))}`, pos(NAT[id].trop), posShort(NAT[id].sid), orbFmt(E.sep(NAT[id].trop, NAT[id === 'peri_mean' ? 'lilith_mean' : 'lilith_interp'].trop))], `class="click" tabindex="${i === 0 ? '0' : '-1'}" aria-describedby="kb-hint" data-key="n:${id}" data-id="${id}"`));
    h += box('Lunar perigee (Priapus)', table(['Point', 'Tropical', 'Sidereal', 'From its Black Moon'], rows) +
      GUESS_S('perigee', 'The mean perigee is the mean Black Moon\'s opposite point, projected onto the ecliptic in the same way. ¶Interpolated perigee¶The interpolated perigee is found as the interpolated Black Moon is: with the Sun held where it is at the moment, the Moon is moved along its orbit to where it comes nearest the Earth (for the Black Moon, farthest). The Sun\'s pull shapes the two ends differently, so they need not be exactly opposite. Both follow Swiss Ephemeris\'s method. ¶Drawing¶When the two perigees fall within 3° of each other the convergence halo draws them as one glyph with a dot for each, as it does for the Black Moons and the nodes.'));
  }
  const hypIds = HYP_IDS.filter(id => S[id] && NAT[id]);
  if (hypIds.length) {
    const rows = hypIds.map((id, i) => {
      const nk = E.nak(NAT[id].sid), sepNote = id === 'waldemath' && NAT.lilith_mean ? orbFmt(E.sep(NAT[id].trop, NAT.lilith_mean.trop)) : '—';
      return tr([`${glyphHTML(id)} ${esc(nm(id))}`, pos(NAT[id].trop), posShort(NAT[id].sid), `${esc(nk.name)} ${nk.pada}`, sepNote], `class="click" tabindex="${i === 0 ? '0' : '-1'}" aria-describedby="kb-hint" data-key="n:${id}" data-id="${id}"`);
    });
    const title = hypIds.length === 2 ? 'Hypothetical moons (Selena & Waldemath)' : hypIds[0] === 'selena' ? 'Selena (White Moon)' : 'Dark Moon (Waldemath)';
    h += box(title, table(['Point', 'Tropical', 'Sidereal', 'Nakshatra', 'From Black Moon Lilith'], rows) +
      GUESS_S('hypmoon', 'Selena (White Moon) and Waldemath\'s Dark Moon follow the orbital elements published in Swiss Ephemeris seorbel.txt (bodies 56 and 58, geocentric). ¶Selena¶Selena uses a uniform circular ecliptic cycle of about 7 years (242.2205555° + 5143.5418158° × T from J2000). ¶Waldemath Dark Moon¶Waldemath uses Dieter Koch\'s elements for Dr. Georg Waldemath\'s hypothetical second Earth moon. It is a separate point from Black Moon Lilith (the lunar apogee).'));
  }
  return h;
}
// inspector: a card for a galactic point, and the contacts list on the overview
function galCard(id) {
  const n = NAT[id], lat = natalChart.pts[ID_NAME[id]].lat, hits = galContacts(id);
  return box(`<span class="g">${GLYPH[id]}</span> ${esc(nm(id))}`, `<div class="kv"><div><b>Tropical</b><span>${pos(n.trop, true)}</span></div><div><b>Sidereal</b><span>${pos(n.sid)} · ${E.nak(n.sid).name} ${E.nak(n.sid).pada}</span></div><div><b>Ecliptic latitude</b><span>${lat >= 0 ? '+' : ''}${lat.toFixed(3)}°</span></div>${tu() ? '' : `<div><b>House</b><span>${n.placH}</span></div>`}</div>` +
    (hits.length ? `<h4>Conjunctions within ${GAL_ORB}°</h4>` + table(['Natal point', 'Orb'], hits.map(([c, o], i) => tr([`${glyphHTML(c)} ${esc(nm(c))}`, orbFmt(o)], `class="click" tabindex="${i === 0 ? '0' : '-1'}" aria-describedby="kb-hint" data-key="n:${c}" data-id="${c}"`))) : `<p class="muted small">No natal point within ${GAL_ORB}°.</p>`));
}
function galFlagHTML(id) {
  if (!S.galactic || DS_IDS.includes(id)) return '';
  const hits = galShown().map(g => [g, NAT[id] ? E.sep(NAT[id].trop, NAT[g].trop) : 99]).filter(x => x[1] <= GAL_ORB);
  return hits.length ? `<p class="note" role="note"><b>Galactic contact:</b> ${hits.map(([g, o]) => `conjunct the ${esc(nm(g))} (orb ${orbFmt(o)})`).join('; ')}.</p>` : '';
}
function galOverviewBox() {
  if (!S.galactic) return '';
  const all = galContactsAll();
  return box('Galactic contacts', all.length ? table(['Natal point', 'Galactic point', 'Orb'], all.map((x, i) => tr([`${glyphHTML(x.id)} ${esc(nm(x.id))}`, esc(nm(x.g)), orbFmt(x.o)], `class="click" tabindex="${i === 0 ? '0' : '-1'}" aria-describedby="kb-hint" data-key="n:${x.id}" data-id="${x.id}"`))) : `<p class="muted small">No natal point within ${GAL_ORB}° of ${andList(galShown().map(g => 'the ' + nm(g)))}.</p>`);
}
function galReadingBox(L) {
  if (!S.galactic || !['tropical', 'sidereal', 'draconic'].includes(L.name)) return '';
  const all = galContactsAll();
  const txt = all.length ? ul(all.map(x => `${esc(nm(x.id))} is conjunct the ${esc(nm(x.g))} (orb ${orbFmt(x.o)}).`)) : `<p class="small">No natal point lies within ${GAL_ORB}° of ${andList(galShown().map(g => 'the ' + nm(g)))}.</p>`;
  return box('Galactic contacts', txt + `<p class="tiny muted">Conjunctions by ecliptic longitude, orb ${GAL_ORB}°. The Galactic Center is at ${pos(NAT.gal_center.trop)}, ecliptic latitude ${natalChart.pts['Galactic Center'].lat.toFixed(2)}°.</p>`);
}
