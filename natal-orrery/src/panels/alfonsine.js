// ---------- Alfonsine Tables stars & 48 classical constellations ----------
// which rows the catalogs open on: in the four places, the ones near a point of this chart; a name typed searches them all
const alfZone = () => S.alfZone || (inPlaces() ? 'mine' : 'all');
const ALF_NONE = 'Nothing here is near a point of this chart. Press All to see the whole catalog.';
function alfStarRowsHTML(zone, q) {
  const ql = (q || '').trim().toLowerCase();
  const hitMap = new Map(ALF_HITS.map(h => [h.st.idx, h.hits]));
  const list = ALF_NOW.filter(st => {
    const con = ALF_CONST[st.c];
    if (zone === 'mine' && !ql && !hitMap.has(st.idx)) return false;
    if (zone === 'beh' && !st.bh) return false;
    if (['N', 'Z', 'S'].includes(zone) && con[2] !== zone) return false;
    if (!ql) return true;
    return (st.n + ' ' + st.a + ' ' + st.by + ' ' + con[0] + ' ' + con[1] + ' ' + st.p + ' ' + st.nt).toLowerCase().includes(ql);
  }).sort((a, b) => a.lon - b.lon);
  if (!list.length) return `<tr><td colspan="5" class="muted">${zone === 'mine' && !ql ? ALF_NONE : 'No matching stars.'}</td></tr>`;
  return list.map((st, i) => {
    const nh = hitMap.get(st.idx), con = ALF_CONST[st.c];
    return tr([
      `<span class="g ${nh ? 'rose' : 'blue'}">${st.bh ? '✶' : '✦'}</span> <strong>${esc(st.n)}</strong><br><span class="tiny muted">${esc(st.a)} · ${esc(st.by)}</span>`,
      `<a href="#" data-ring="const:${st.c}">${esc(con[0])}</a><br><span class="tiny muted">${esc(st.p)}</span>`,
      `${posShort(st.lon)}<br><span class="tiny muted">lat ${st.b >= 0 ? '+' : ''}${st.b.toFixed(1)}° · m${st.m.toFixed(1)}</span>`,
      esc(st.nt),
      nh ? `<span class="pill vs">${esc(nh.map(h => nm(h[0]) + ' ' + orbFmt(h[1])).join(', '))}</span>` : (st.bh ? '<span class="pill s">Behenian</span>' : '')
    ], `class="click" tabindex="${i === 0 ? '0' : '-1'}" aria-describedby="kb-hint" data-ring="alf:${st.idx}"`);
  }).join('');
}
function alfConstRowsHTML(zone, q) {
  const ql = (q || '').trim().toLowerCase();
  const hitMap = new Map(ALF_HITS.map(h => [h.st.idx, h.hits]));
  const list = ALF_CONST_NOW.filter(c => {
    if (zone === 'mine' && !ql && !ALF_NOW.some(st => st.c === c.idx && hitMap.has(st.idx))) return false;
    if (['N', 'Z', 'S'].includes(zone) && c.z !== zone) return false;
    if (!ql) return true;
    const starNames = ALF_NOW.filter(st => st.c === c.idx).map(st => st.n + ' ' + st.a).join(' ');
    return (c.n + ' ' + c.a + ' ' + c.nt + ' ' + c.d + ' ' + starNames).toLowerCase().includes(ql);
  });
  if (!list.length) return `<tr><td colspan="5" class="muted">${zone === 'mine' && !ql ? ALF_NONE : 'No matching constellations.'}</td></tr>`;
  return list.map((c, i) => {
    const stars = ALF_NOW.filter(st => st.c === c.idx);
    const hits = stars.filter(st => hitMap.has(st.idx));
    return tr([
      `<strong>${esc(c.n)}</strong><br><span class="tiny muted">${esc(c.a)}</span>`,
      `<span class="pill ${c.z === 'Z' ? 's' : c.z === 'N' ? 'c' : 'm'}">${ALF_ZONE[c.z]}</span>`,
      `${posShort(c.s0)} – ${posShort(c.s1)}`,
      esc(c.nt),
      `${stars.length} star${stars.length === 1 ? '' : 's'}${hits.length ? `<br><span class="pill vs">${hits.map(s => esc(s.n)).join(', ')}</span>` : ''}`
    ], `class="click" tabindex="${i === 0 ? '0' : '-1'}" aria-describedby="kb-hint" data-ring="const:${c.idx}"`);
  }).join('');
}
const alfSub = () => ['parans', 'stars', 'consts'].includes(S.alfSub) ? S.alfSub : 'hits';
function alfonsinePane(L) {
  const sub = alfSub();
  const nav = `<div class="subnav">${[['hits', `Chart hits (${ALF_HITS.length})`], ['parans', `Parans (${PARANS.length})`], ['stars', `Stars (${ALF_NOW.length})`], ['consts', '48 Constellations']].map(([k, v]) => `<button type="button" class="chip ${sub === k ? 'on' : ''}" data-alfsub="${k}">${esc(v)}</button>`).join('')}<span style="flex:1"></span><button type="button" class="chip ${S.alfonsine ? 'on' : ''}" data-act="toggle-alf">${S.alfonsine ? 'On wheel' : 'Show on wheel'}</button></div>`;
  if (sub === 'parans') {
    if (tu()) return nav + box('Birth-day fixed star parans', '<p class="note">Parans depend on the local horizon and meridian at the birth latitude, so they require a known birth time.</p>');
    const zenithNow = ALF_NOW.map(st => ({ st, h: E.eclToHor(st.lon, st.b, BIRTH.date, CUR.lat, CUR.lng) }));
    const nearZ = zenithNow.filter(x => x.h.alt >= 75 || (x.h.alt > 0 && Math.abs(x.h.haDeg) <= 2.8)).sort((a, b) => Math.abs(a.h.haDeg) - Math.abs(b.h.haDeg));
    const zList = nearZ.slice(0, 8).map(x => `<a href="#" data-ring="alf:${x.st.idx}"><strong>${esc(x.st.n)}</strong></a> (${esc(ALF_CONST[x.st.c][0])}: alt ${x.h.alt.toFixed(1)}°, HA ${x.h.haDeg >= 0 ? '+' : ''}${x.h.haDeg.toFixed(1)}°)`).join('; ');
    const pRows = PARANS.map(pr => tr([
      `<span class="g ${pr.orbMin <= 1.0 ? 'rose' : 'gold'}">${pr.star.bh ? '✶' : '✦'}</span> <strong>${esc(pr.star.n)}</strong><br><span class="tiny muted">${esc(ALF_CONST[pr.star.c][0])}</span>`,
      esc(pr.starEvt),
      `<strong>${esc(pr.body)}</strong> · ${esc(pr.bodyEvt)}`,
      `<span class="mono">${pr.orbMin.toFixed(2)}m</span>`,
      `<button type="button" class="chip" data-paranjump="${pr.offsetMin.toFixed(2)}">Zenith 3D (${pr.offsetMin >= 0 ? '+' : ''}${(pr.offsetMin / 60).toFixed(1)}h)</button>`
    ]));
    return nav + (nearZ.length ? box('Culminating & near-zenith stars at birth', `<p class="small">${zList}.</p>`) : '') + box('Birth-day parans (co-rising / culminating / setting ≤ 2.5m)', `<p class="small muted">Classical local-space parans across the 24-hour sidereal birth day: when an Alfonsine fixed star and a natal planet cross a cardinal horizon or meridian axis simultaneously. Click any row's button to scrub the 3D Zenith Dome to that exact alignment.</p>` + (pRows.length ? table(['Star', 'Star angle', 'Planet & angle', 'Orb (min)', 'Inspect in 3D'], pRows) : '<p class="muted">No parans within 2.5 minutes at this latitude.</p>'));
  }
  if (sub === 'hits') {
    const nRows = ALF_HITS.map((h, i) => {
      const st = h.st, con = ALF_CONST[st.c];
      return tr([
        `<span class="g rose">${st.bh ? '✶' : '✦'}</span> <strong>${esc(st.n)}</strong><br><span class="tiny muted">${esc(st.a)} · ${esc(st.by)}</span>`,
        `<a href="#" data-ring="const:${st.c}">${esc(con[0])}</a><br><span class="tiny muted">${esc(st.p)}</span>`,
        `${posShort(st.lon)}<br><span class="tiny muted">lat ${st.b >= 0 ? '+' : ''}${st.b.toFixed(1)}°</span>`,
        esc(st.nt),
        h.hits.map(x => `<strong>${esc(nm(x[0]))}</strong> <span class="mono tiny">${orbFmt(x[1])}</span>`).join('<br>')
      ], `class="click" tabindex="${i === 0 ? '0' : '-1'}" aria-describedby="kb-hint" data-ring="alf:${st.idx}"`);
    });
    let h = nav + box('Natal Alfonsine star conjunctions (≤ 1°30′)', `<p class="small muted">Classical Ptolemaic / Alfonsine fixed stars and 48 constellations mapped to accurate J2000 coordinates precessed to the birth epoch. Select any star or constellation to inspect it.</p>` + (nRows.length ? table(['Star', 'Constellation & part', 'Position', 'Nature', 'Natal contact'], nRows) : '<p class="muted">No cataloged Alfonsine stars within 1°30′ of a natal point.</p>'));
    const tHits = alfLayerHits(L);
    if (L.chart) {
      const label = { transits: 'Transits', progressed: 'Progressions', solararc: 'Solar arc', return: 'Solar return' }[L.name] || LAYERS[L.name].label;
      const tRows = tHits.map((x, i) => {
        const st = x.st, con = ALF_CONST[st.c];
        return tr([
          `<span class="g gold">${st.bh ? '✶' : '✦'}</span> <strong>${esc(st.n)}</strong><br><span class="tiny muted">${esc(st.a)}</span>`,
          `<a href="#" data-ring="const:${st.c}">${esc(con[0])}</a> · ${esc(st.p)}`,
          esc(st.nt),
          x.hits.map(y => `<strong>${esc(y[0].name || nm(y[0].id))}</strong> <span class="mono tiny">${orbFmt(y[1])}</span>`).join('<br>')
        ], `class="click" tabindex="${i === 0 ? '0' : '-1'}" aria-describedby="kb-hint" data-ring="alf:${st.idx}"`);
      });
      h += box(`${esc(label)} contacts to Alfonsine stars (≤ 1°00′)`, tRows.length ? table(['Star', 'Constellation & part', 'Nature', 'Active contact'], tRows) : '<p class="muted small">No active layer points within 1°00′ of a cataloged star.</p>');
    }
    return h;
  }
  const zones = sub === 'stars'
    ? [['all', 'All'], ['beh', 'Behenian (15)'], ['N', 'Northern'], ['Z', 'Zodiacal'], ['S', 'Southern']]
    : [['all', 'All (48)'], ['N', 'Northern (21)'], ['Z', 'Zodiacal (12)'], ['S', 'Southern (15)']];
  const fbar = `<div class="controls" style="margin:0 0 8px"><input type="search" id="alfq" placeholder="${sub === 'stars' ? 'Filter stars, Alfonsine names, parts, nature…' : 'Filter constellations, stars, nature…'}" value="${esc(S.alfQ || '')}" style="flex:1;min-width:180px">${(inPlaces() ? [['mine', 'This chart'], ...zones] : zones).map(([k, l]) => `<button type="button" class="chip ${alfZone() === k ? 'on' : ''}" aria-current="${alfZone() === k}" data-alfzone="${k}">${l}</button>`).join('')}</div>`;
  if (sub === 'stars') {
    return nav + box('Alfonsine fixed star catalog', `<p class="small muted">${ALF_NOW.length} classical fixed stars spanning all 48 Ptolemaic constellations, precessed to the birth epoch.</p>${fbar}<div class="tw"><table><thead><tr><th>Star</th><th>Constellation & part</th><th>Position</th><th>Nature</th><th>Chart</th></tr></thead><tbody id="alftbody">${alfStarRowsHTML(alfZone(), S.alfQ)}</tbody></table></div>`);
  }
  return nav + box('The 48 classical Alfonsine / Ptolemaic constellations', `<p class="small muted">The pre-IAU canon of 21 Northern, 12 Zodiacal, and 15 Southern figures (with Argo Navis kept whole), as transmitted in the Almagest and Tabulae Alfonsinae.</p>${fbar}<div class="tw"><table><thead><tr><th>Constellation</th><th>Zone</th><th>Span (birth)</th><th>Nature</th><th>Stars</th></tr></thead><tbody id="alftbody">${alfConstRowsHTML(alfZone(), S.alfQ)}</tbody></table></div>`);
}
function synastryPane(L) {
  const others = CHARTS.filter(c => CUR && c.id !== CUR.id);
  if (!others.length) {
    return box('Multi-Chart Synastry & Composite Engine', `<p>Only one chart (<strong>${esc(chartName(CUR, 'Unnamed'))}</strong>) is currently stored in this browser. Add or import a second chart to compute bi-wheel synastry, composite midpoints, Chara Karaka locks, Gana resonance, and shared stars.</p><div class="controls"><button type="button" class="chip on" data-act="new">Enter partner birth data</button><button type="button" class="chip" data-act="import">Import partner .orrery.json</button><button type="button" class="chip" data-act="paste">Paste partner JSON</button></div>`);
  }
  const PB = partnerBundle(); if (!PB) return '';
  const Aname = esc(chartName(CUR, 'Chart A')), Bname = esc(chartName(PB.rec, 'Chart B'));
  const f = S.synSid ? 'sid' : 'trop';
  const toolbar = `${wheelBtns(...REL_LAYERS)}<div class="controls" style="margin-bottom:8px">${inPlaces() || REL_LAYERS.includes(S.layer) ? '' : partnerSel(others)}<div class="seg sm" role="group" aria-label="Synastry zodiac"><button type="button" class="${!S.synSid ? 'on' : ''}" data-act="syn-trop">Tropical</button><button type="button" class="${S.synSid ? 'on' : ''}" data-act="syn-sid">Sidereal (${ayWord()})</button></div></div>`; // else relWho() in 04-tabs-render-events.js draws it over the wheel: keep the two in step

  // These tables are of two birth charts, whatever the layer; a composite or Davison has aspects of its own in Aspects
  const joint = JOINT_LAYERS.includes(S.layer) ? (S.layer === 'davison' ? 'Davison chart' : 'composite') : '';
  const pairNote = !joint ? '' : `<p class="note pairnote" role="note">The tables here compare the birth charts of ${Aname} and ${Bname}, so they do not change with the ${S.layer === 'davison' ? 'Davison' : 'Composite'} layer.${groupRecs().length ? ` The others added to the ${joint} are not in them.` : ''} For the ${joint}’s own angles, open <button type="button" class="chip" ${inPlaces() ? 'data-row="aspects"' : 'data-tab="aspects"'}>Aspects</button></p>`;

  // Chara Karakas, by the page's choice of seven or eight
  const kA = karakaSlots(+V5.karakas), kB = karakaSlots(+V5.karakas, { ...dayOf(PB), nat: PB.nat });
  // a place that changed hands on an untimed day names everyone who held it, and takes part in no lock
  const sure = ids => (ids.length === 1 ? ids[0] : null), akdk = (lab, ids, nat) => `${lab} ${sure(ids) ? `${nm(ids[0])} (${posShort(nat[ids[0]].sid)})` : orList(ids)}`;
  const akA = sure(kA[0]), dkA = sure(kA[kA.length - 1]), akB = sure(kB[0]), dkB = sure(kB[kB.length - 1]);
  const lock = (a, b) => a && b && E.aspect(NAT[a].sid, PB.nat[b].sid, 6), akAsp = lock(akA, akB), akDk1 = lock(akA, dkB), akDk2 = lock(dkA, akB);

  // Gana & Night-kin counts
  const cntGana = (nat, g) => STAR_IDS.filter(id => nat[id] && !((nat === NAT ? tu() : PB.tu) && ['asc', 'mc'].includes(id)) && ganaOf(E.nak(nat[id].sid).i) === g);
  const moonGA = ganaOf(E.nak(NAT.moon.sid).i), moonGB = ganaOf(E.nak(PB.nat.moon.sid).i);
  const lagGA = tu() ? '—' : ganaOf(E.nak(NAT.asc.sid).i), lagGB = PB.tu ? '—' : ganaOf(E.nak(PB.nat.asc.sid).i);

  // D9 & D20 Resonance
  const d9Locks = [], d20Locks = [];
  const unsure = new Set(), open = (id, n) => vargaOpen(id, n) || vargaOpen(id, n, dayOf(PB));
  ['asc', 'sun', 'moon', 'venus', 'mars', 'jupiter', 'saturn', 'node_true', 'lilith_mean'].forEach(id => {
    if (!NAT[id] || !PB.nat[id] || ((tu() || PB.tu) && id === 'asc')) return;
    const v9a = E.varga(NAT[id].sid, 9), v9b = E.varga(PB.nat[id].sid, 9);
    if (open(id, 9)) unsure.add(id); else if (v9a.sign === v9b.sign) d9Locks.push(`${nm(id)} shares D9 ${SIGNS[v9a.sign]}`);
    const v20a = E.varga(NAT[id].sid, 20), v20b = E.varga(PB.nat[id].sid, 20);
    if (open(id, 20)) unsure.add(id); else if (v20a.deity && v20a.deity === v20b.deity) d20Locks.push(`Both hold <strong>${esc(v20a.deity)}</strong> on ${nm(id)} in D20`);
  });
  if (!tu() && !PB.tu) {
    if (E.varga(NAT.moon.sid, 9).sign === E.varga(PB.nat.asc.sid, 9).sign) d9Locks.push(`${Aname} D9 Moon sits on ${Bname} D9 Lagna (${SIGNS[E.varga(NAT.moon.sid, 9).sign]})`);
    if (E.varga(PB.nat.moon.sid, 9).sign === E.varga(NAT.asc.sid, 9).sign) d9Locks.push(`${Bname} D9 Moon sits on ${Aname} D9 Lagna (${SIGNS[E.varga(PB.nat.moon.sid, 9).sign]})`);
  }

  // Shared Alfonsine fixed stars (<= 1.6 deg in both charts)
  const sharedStars = [];
  ALF_NOW.forEach(st => {
    const hA = STAR_IDS.filter(id => NAT[id] && !(tu() && ['asc', 'mc'].includes(id)) && E.sep(st.lon, NAT[id].trop) <= 1.6);
    const hB = STAR_IDS.filter(id => PB.nat[id] && !(PB.tu && ['asc', 'mc'].includes(id)) && E.sep(st.lon, PB.nat[id].trop) <= 1.6);
    if (hA.length && hB.length) sharedStars.push(`<strong>${esc(st.n)}</strong> (${esc(ALF_CONST[st.c][0])}): ${Aname} ${hA.map(nm).join(', ')} ↔ ${Bname} ${hB.map(nm).join(', ')}`);
  });

  // Cross-aspects
  const idsA = natalIds().filter(id => NAT[id] && !(tu() && ['asc', 'mc'].includes(id)));
  const idsB = natalIds().filter(id => PB.nat[id] && !(PB.tu && ['asc', 'mc'].includes(id)));
  const ringA = idsA.map(id => ({ id, key: 'n:' + id, lon: NAT[id][f] }));
  const ringB = idsB.map(id => ({ id, key: 'b:' + id, lon: PB.nat[id][f] }));
  const cross = synastryCrossAspects(ringB, ringA, S.synSid);

  // Nodal & Black Moon locks
  const abyssLocks = cross.filter(x => x.aid.startsWith('lilith') || x.b.startsWith('lilith') || x.aid.includes('node') || x.b.includes('node')).slice(0, 10)
    .map(x => `<strong>${Bname} ${esc(nm(x.aid))}</strong> ${x.glyph} ${x.type.toLowerCase()} <strong>${Aname} ${esc(nm(x.b))}</strong> <span class="mono tiny">(${x.orbStr})</span>`);

  let h = toolbar + pairNote;
  if (wants('synastry', 'Soul, Karaka')) h += box(`Soul, Karaka & Gana Architecture · ${Aname} × ${Bname}`, `<div class="kv">
    <div><b>${Aname} AK / DK</b><span>${akdk('AK', kA[0], NAT)}<br>${akdk('DK', kA[kA.length - 1], NAT)}</span></div>
    <div><b>${Bname} AK / DK</b><span>${akdk('AK', kB[0], PB.nat)}<br>${akdk('DK', kB[kB.length - 1], PB.nat)}</span></div>
    <div><b>Moon & Lagna Gana</b><span>${Aname}: ☽ ${moonGA} · AC ${lagGA}<br>${Bname}: ☽ ${moonGB} · AC ${lagGB}</span></div>
    <div><b>Rakshasa / Deva / Manushya</b><span>${Aname}: ${cntGana(NAT, 'Rakshasa').length}R · ${cntGana(NAT, 'Deva').length}D · ${cntGana(NAT, 'Manushya').length}M<br>${Bname}: ${cntGana(PB.nat, 'Rakshasa').length}R · ${cntGana(PB.nat, 'Deva').length}D · ${cntGana(PB.nat, 'Manushya').length}M</span></div>
  </div>` + ul([
    akAsp ? `<strong>Atmakaraka lock:</strong> ${Aname} AK ${nm(akA)} ${akAsp.glyph} ${akAsp.type.toLowerCase()} ${Bname} AK ${nm(akB)} (${orbSec(akAsp.orb)}).` : '',
    akDk1 ? `<strong>AK–DK lock:</strong> ${Aname} AK ${nm(akA)} ${akDk1.glyph} ${akDk1.type.toLowerCase()} ${Bname} DK ${nm(dkB)} (${orbSec(akDk1.orb)}).` : '',
    akDk2 ? `<strong>DK–AK lock:</strong> ${Aname} DK ${nm(dkA)} ${akDk2.glyph} ${akDk2.type.toLowerCase()} ${Bname} AK ${nm(akB)} (${orbSec(akDk2.orb)}).` : '',
    d9Locks.length ? `<strong>Navamsha (D9) locks:</strong> ${d9Locks.join('; ')}.` : '',
    d20Locks.length ? `<strong>Vimshamsha (D20) shared goddesses:</strong> ${d20Locks.join('; ')}.` : '',
    unsure.size ? `Left out of the D9 or D20 comparison, their sign there being unknown without a birth time: ${andList([...unsure].map(id => esc(nm(id))))}.` : '',
    sharedStars.length ? `<strong>Shared Alfonsine stars:</strong> ${sharedStars.join('; ')}.` : ''
  ]));
  if (wants('synastry', 'Black Moon') && abyssLocks.length) h += box('Black Moon Lilith & Nodal Spine Locks', ul(abyssLocks));
  else if (partOf('synastry') === 'Black Moon') h += box('Black Moon Lilith & Nodal Spine Locks', '<p class="muted">No point of one chart is at an angle to Lilith or a node of the other within the orbs.</p>');
  const cRows = cross.map(x => tr([`${x.glyph} ${x.type}`, `${Bname} ${esc(nm(x.aid))}`, `${Aname} ${esc(nm(x.b))}`, `<span class="mono">${x.orbStr}</span>`]));
  if (sysOn('vedic') && wants('synastry', 'Kuta matching')) h += kutaBox(Aname, Bname, PB);
  if (partOf('synastry') === 'Kuja') h += sysOn('vedic') ? kujaBox(Aname, Bname, PB) : vedicOffBox('Kuja (Manglik)');
  if (!sysOn('vedic') && ['Kuta matching', 'Yoni koota'].includes(partOf('synastry'))) h += vedicOffBox(partOf('synastry'));
  if (wants('synastry', 'Exact Cross-Aspects')) h += box(`Exact Cross-Aspects (${S.synSid ? 'Sidereal ' + ayWord() : 'Tropical'})`, cRows.length ? table(['Aspect', Bname, Aname, 'Orb'], cRows.slice(0, 45)) + (cRows.length > 45 ? `<details><summary class="small">${cRows.length - 45} more, with wider orbs</summary>${table(['Aspect', Bname, Aname, 'Orb'], cRows.slice(45))}</details>` : '') : '<p class="muted">No cross-aspects within orb.</p>');
  if (sysOn('vedic') && wants('synastry', 'Yoni koota')) h += yoniKootaBox(Aname, Bname, NAT.moon.sid, PB.nat.moon.sid);
  return h;
}
function notesEditorHTML() {
  if (!CUR) return '';
  const layerKey = S.layer, ptId = S.sel && S.sel.kind === 'point' ? S.sel.id : null;
  return `<div class="card notescard" role="region" aria-label="Edit notes and sealed commentary">
    <h3>Notes & Sealed Commentary · ${esc(CUR.name || 'Unnamed')}</h3>
    <p class="small muted">Notes, <strong>sealed commentary</strong> included, travel only in <em>Export Full</em>. <em>Export Public</em> leaves out every note, the name and the place.</p>
    <div class="ngrid">
      <div><label for="nt-overview">Overview note</label><textarea id="nt-overview">${esc(noteOf('overview'))}</textarea></div>
      <div><label for="nt-layer">Active layer note: ${esc(LAYERS[layerKey].label)} (key: ${esc(layerKey)})</label><textarea id="nt-layer" data-nkey="${esc(layerKey)}">${esc(noteOf(layerKey))}</textarea></div>
      ${ptId ? `<div><label for="nt-pt">Selected point note: ${esc(nm(ptId))} (key: ${esc(ptId)})</label><textarea id="nt-pt" data-nkey="${esc(ptId)}">${esc(pointNote(ptId))}</textarea></div>` : ''}
      <div><label for="nt-sealed" class="rose">⚸ Sealed commentary (shown only with Public mode off)</label><textarea id="nt-sealed">${esc(noteOf('sealed'))}</textarea></div>
    </div>
    <div class="row">
      <button type="button" class="chip on" data-act="notes-save">Save notes</button>
      <button type="button" class="chip" data-act="export-public" title="${esc(EXPORT_HOLDS.pub)}">Export Public</button>
      <button type="button" class="chip" data-act="export-full" title="${esc(EXPORT_HOLDS.full)}">Export Full</button>
      <button type="button" class="chip" data-act="notes-close">Close</button>
    </div>
  </div>`;
}
