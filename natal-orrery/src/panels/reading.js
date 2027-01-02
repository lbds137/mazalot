// ---------- reading ----------
// ---------- readings: every chart, every element, every interaction ----------
const RULER = ['mars', 'venus', 'mercury', 'moon', 'sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'saturn', 'jupiter'];
const EXALT = { sun: 0, moon: 1, mars: 9, mercury: 5, jupiter: 3, venus: 11, saturn: 6 };
const GRAHA = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'];
const ORD = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 > 10 && n % 100 < 14) ? 0 : (n % 10 < 4 ? n % 10 : 0)] || 'th');
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;

const RDX = () => C.READINGS || {};
const MN = () => RDX().MEAN || {};
const PL = id => ((MN().planet || {})[id] || [nm(id), nm(id)]);
const DIGNITY_TEXT = { both: 'exalted, and its own sign', exalted: 'exalted', debilitated: 'debilitated', own: 'in its own sign' };
function dignityKey(id, sign) { if (!(id in EXALT)) return ''; if (EXALT[id] === sign) return RULER[sign] === id ? 'both' : 'exalted'; if ((EXALT[id] + 6) % 12 === sign) return 'debilitated'; if (RULER[sign] === id) return 'own'; return ''; }
function dignity(id, sign) { return DIGNITY_TEXT[dignityKey(id, sign)] || ''; }
function lordOf(id, lag) { if (!GRAHA.includes(id)) return []; const out = []; for (let s = 0; s < 12; s++) if (RULER[s] === id) out.push(((s - lag + 12) % 12) + 1); return out.sort((a, b) => a - b); }
function houseMean(layerName, h) { const M = MN(), n = LAYERS[layerName] && LAYERS[layerName].n; const v = n && M.vhouse && M.vhouse[String(n)]; return (v ? v[h - 1] : (M.house || [])[h - 1]) || ''; }
// one row per element of the chart
function elementsFor(L) {
  const name = L.name, n = LAYERS[name].n, M = MN(), out = [];
  const timing = ['transits', 'progressed', 'solararc'].includes(name);
  const ring = timing ? L.outer : L.inner;
  const sidLag = Math.floor(SID_ASC / 30);
  for (const p of ring) {
    const id = p.id; let sign, house, tags = [], extra = [];
    const astH = () => (AST_KEYS.includes(id) && !tu() && astNatal()[id] ? E.houseOf(astNatal()[id].trop, NAT_CUSPS) : undefined);
    if (name === 'tropical') { sign = Math.floor(E.norm(p.lon) / 30); house = NAT[id] ? NAT[id].placH : astH(); }
    else if (name === 'draconic') { sign = Math.floor(E.norm(p.lon) / 30); house = NAT[id] ? NAT[id].placH : astH(); }
    else if (name === 'sidereal') { sign = Math.floor(E.norm(p.sid) / 30); house = (sign - sidLag + 12) % 12 + 1; }
    else if (n) { sign = p.varga.sign; house = (sign - L.vlag + 12) % 12 + 1; }
    else if (name === 'return') { sign = Math.floor(E.norm(p.lon) / 30); house = p.house; }
    else { sign = Math.floor(E.norm(p.lon) / 30); house = E.houseOf(p.lon, NAT_CUSPS); }
    if (id === 'asc' && !timing) house = 1;
    const pl = PL(id), sm = (M.sign || [])[sign] || '', hm = houseMean(name, house);
    let text;
    if (timing) text = `${name === 'solararc' ? 'Directed by solar arc, ' + pl[0] : cap(pl[0])}, moving ${sm}, crosses the natal ${ORD(house)} house: ${hm}.`;
    else if (name === 'return') text = `For the year, ${pl[0]} ${/ and /.test(pl[0].split(':')[0]) ? 'are' : 'is'} at work ${sm}, in the return\'s ${ORD(house)} house: ${hm}. It falls in the natal ${ORD(E.houseOf(p.lon, NAT_CUSPS))}.`;
    else if (id === 'asc') text = `The rising sign: ${pl[0]}, entered ${sm}.`;
    else text = `${cap(pl[0])}, ${sm}, in the field of ${hm}.`;
    // Vedic detail
    const vedic = name === 'sidereal' || n || timing || name === 'return';
    if (vedic && (name === 'sidereal' || timing || name === 'return')) { const nk = E.nak(p.sid), nd = (M.nak || {})[nk.name]; if (nd) extra.push(`Star: ${nk.name} ${nk.pada}, ruled by ${nk.lord}, under ${nd[0]}: ${nd[1]}.`); if (E.gandanta(p.sid)) tags.push('gandanta knot'); }
    if (n && p.varga.deity) { const fd = fmtDeity(p.varga.deity, n), dd = !S.shakta && (M.deity || {})[p.varga.deity]; extra.push(`Portion: ${esc(fd)}${dd ? ', ' + dd : ''}.`); }
    if (name === 'sidereal' || n) {
      const dg = dignity(id, sign); if (dg) tags.push(dg);
      const lag = name === 'sidereal' ? sidLag : L.vlag, lo = lordOf(id, lag);
      if (lo.length) extra.push(`Rules the ${andList(lo.map(ORD))} ${lo.length > 1 ? 'houses' : 'house'}${lo.includes(house) ? ', and sits in one of them' : ''}.`);
      if (n && NAT[id]) { const d1 = Math.floor(NAT[id].sid / 30); if (d1 === sign && id !== 'asc') tags.push(n === 9 ? 'vargottama' : 'same sign as the birth chart'); }
    }
    if (p.retro) tags.push('retrograde');
    const ov = ((RDX().RD || {})[name] || {}).focus; if (ov && ov[id]) extra.push(ov[id]);
    out.push({ id, key: p.key, name: p.name || nm(id), sign, house, tags, text, extra, lon: p.lon });
  }
  return out;
}
function elementHTML(e, L) {
  const tagH = e.tags.length ? ' · ' + e.tags.map(t => `<span class="pill ${/exalt|own|vargottama/.test(t) ? 's' : /debil/.test(t) ? 'c' : /knot/.test(t) ? 'vs' : ''}">${esc(t)}</span>`).join(' ') : '';
  return `<div class="el"><div class="h click" role="button" tabindex="0" data-key="${e.key}" data-id="${e.id}" style="cursor:pointer">${glyphHTML(e.id)} ${esc(e.name)} <span class="tag">${SIGNS[e.sign]}${e.id === 'asc' && !['transits', 'progressed', 'solararc'].includes(L.name) ? '' : ' · house ' + e.house}</span>${tagH}</div><p class="small">${e.text}${e.extra.length ? ' ' + e.extra.join(' ') : ''}</p></div>`;
}
// interactions
const ASPN = { Conjunction: 'conjunct', Opposition: 'opposite', Square: 'square', Trine: 'trine', Sextile: 'sextile', Quincunx: 'quincunx' };
// what an aspect does, or for a minor one without a reading, how far apart the two stand
const aspSays = type => (MN().asp || {})[type] || `stand ${(ASP_ALL.find(x => x[0] === type) || [0, 0])[1]}° apart, a minor aspect`;
function aspectSentence(a, pa, pb, prefix) { return `${prefix || ''}${esc(nm(pa))} ${ASPN[a.type] || a.type.toLowerCase()} ${esc(nm(pb))} (${a.orbStr || orbFmt(a.orb)}): ${PL(pa)[1]} and ${PL(pb)[1]} ${aspSays(a.type)}.`; }
function drishti(L, els) {
  const res = [], byHouse = {}; els.forEach(e => { (byHouse[e.house] = byHouse[e.house] || []).push(e); });
  const SPEC = { mars: [4, 7, 8], jupiter: [5, 7, 9], saturn: [3, 7, 10] };
  for (const e of els) {
    if (!GRAHA.includes(e.id)) continue;
    for (const k of (SPEC[e.id] || [7])) {
      const t = ((e.house - 1 + k - 1) % 12) + 1, occ = (byHouse[t] || []).filter(x => x.id !== 'asc' && x.id !== 'mc' && !x.id.startsWith('snode') && x.id !== 'node_mean');
      if (!occ.length && t !== 1) continue;
      res.push(`<strong>${esc(nm(e.id))}</strong> from the ${ORD(e.house)} casts its ${ORD(k)}-house glance on the ${ORD(t)}${occ.length ? `, where ${andList(occ.map(x => esc(nm(x.id))))} ${occ.length > 1 ? 'stand' : 'stands'}` : ', the rising sign'}: ${PL(e.id)[1]} watches over ${occ.length ? andList([...new Set(occ.map(x => PL(x.id)[1]))]) : 'the self'}.`);
    }
  }
  return res;
}
function conjGroups(els) {
  const g = {}; els.filter(e => e.id !== 'asc' && e.id !== 'mc').forEach(e => { (g[e.sign] = g[e.sign] || []).push(e); });
  const M = MN();
  return Object.values(g).filter(a => a.length > 1).map(a => `<strong>${andList(a.map(e => esc(nm(e.id))))}</strong> share ${SIGNS[a[0].sign]} (house ${a[0].house}): ${andList([...new Set(a.map(e => PL(e.id)[1]))])} ${(M.asp || {}).Conjunction}.`);
}
function interactions(L, els) {
  const name = L.name, n = LAYERS[name].n, M = MN(); let h = '';
  if (name === 'tropical') {
    h += figuresReadingHTML(L);
    h += ul(NATAL_ASPECTS.filter(a => (S.all || (natalIds().includes(a.p1) && natalIds().includes(a.p2)))).map(a => `<a href="#" data-natasp="${a.id}"><strong>${esc(nm(a.p1))} ${ASPN[a.type] || a.type} ${esc(nm(a.p2))}</strong></a> <span class="mono tiny">${a.orb}</span><br><span class="small">${R(a.desc)} ${PL(a.p1)[1]} and ${PL(a.p2)[1]} ${aspSays(a.type)}.</span>`));
  } else if (name === 'sidereal' || n) {
    const cj = conjGroups(els), dr = drishti(L, els);
    if (name === 'sidereal') h += figuresReadingHTML(L);
    if (cj.length) h += `<h4>Planets sharing a sign</h4>` + ul(cj);
    h += `<h4>Glances (Parashari aspects by house)</h4>` + ul(dr);
    if (name === 'sidereal') h += `<h4>By degree</h4><p class="small">The degree aspects of the tropical chart hold here too, since the zodiac shift moves every point equally; see the tropical layer's Aspects tab for them.</p>`;
  } else if (name === 'draconic') {
    const seen = new Set((L.aspects || []).map(a => a.a + '|' + a.b + '|' + a.type));
    const extra = [];
    for (const p of L.inner) for (const id of BASE.filter(i => NAT[i])) { const a = E.aspect(p.lon, NAT[id].trop, 2.5); if (a && !seen.has(p.id + '|' + id + '|' + a.type) && !(p.id.includes('node') && id.includes('node'))) extra.push({ a: p.id, b: id, type: a.type, orb: a.orb }); }
    h += ul((L.aspects || []).map(a => `<strong>Draconic ${esc(nm(a.a))} ${ASPN[a.type] || a.type} natal ${esc(nm(a.b))}</strong> <span class="mono tiny">${a.orbStr}</span><br><span class="small">${R(a.desc)} The soul\'s ${PL(a.a)[1]} and the person\'s ${PL(a.b)[1]} ${(M.asp || {})[a.type] || ''}.</span>`));
    if (extra.length) h += `<h4>Wider crossings (to 2°30′)</h4>` + ul(extra.sort((x, y) => x.orb - y.orb).map(a => `Draconic ${esc(nm(a.a))} ${ASPN[a.type]} natal ${esc(nm(a.b))} (${orbFmt(a.orb)}): the soul\'s ${PL(a.a)[1]} and the person\'s ${PL(a.b)[1]} ${(M.asp || {})[a.type]}.`));
  } else {
    const kind = { transits: 'Transiting', progressed: 'Progressed', solararc: 'Solar arc', return: 'Return', composite: 'Composite', davison: 'Davison', synastry: (() => { const pb = partnerBundle(); return esc(chartName(pb && pb.rec, 'Partner')) + '\'s'; })() }[name] || cap(name);
    const joint = ['composite', 'davison'].includes(name);
    const cross = (L.aspects || []).map(a => { const aid = a.aid || a.a, nh = NAT[a.b] && NAT[a.b].placH; return `<a href="#" data-asp='${esc(JSON.stringify([a.a, a.b, a.type]))}'><strong>${kind} ${esc(nm(aid))} ${ASPN[a.type]} ${joint ? kind.toLowerCase().replace('davison', 'Davison') : 'natal'} ${esc(nm(a.b))}</strong></a> <span class="mono tiny">${orbFmt(a.orb)}</span><br><span class="small">${cap(PL(aid)[1])} ${(M.tasp || {})[a.type] || ''} ${PL(a.b)[1]}${nh && !joint ? ` in the natal ${ORD(nh)} house (${houseMean('tropical', nh)})` : ''}.</span>`; });
    h += cross.length ? ul(cross) : '<p class="muted">No contacts to the natal chart within orb at this moment.</p>';
    if (name === 'synastry') h += angleLockReading(L);
    if (name === 'return' && L.internal && L.internal.length) h += `<h4>Inside the return chart</h4>` + ul(L.internal.slice(0, 16).map(a => aspectSentence(a, a.aid, a.bid)));
  }
  return h;
}
// how this chart speaks to the others (generated echoes)
function echoes(L) {
  const name = L.name, n = LAYERS[name].n, out = [];
  if (n) {
    VEDIC.filter(id => NAT[id] && id !== 'mc' && !EXTRA.includes(id)).forEach(id => { const v = E.varga(NAT[id].sid, n).sign, d1 = Math.floor(NAT[id].sid / 30); if (v === d1) out.push(`${nm(id).split(' (')[0]} keeps its birth-chart sign, ${SIGNS[v]}${n === 9 ? ' (vargottama: strengthened)' : ''}.`); });
    const lag = E.varga(SID_ASC, n).sign, d1h = (lag - Math.floor(SID_ASC / 30) + 12) % 12 + 1;
    out.push(`This chart rises in ${SIGNS[lag]}, the sidereal birth chart\'s ${ORD(d1h)} house, so it reads the life from that house\'s angle: ${houseMean('sidereal', d1h)}.`);
  }
  return out;
}
function timingExtras(L) {
  const name = L.name, M = MN(); let h = '';
  if (name === 'transits') {
    const { md, ad } = currentDasha(S.date);
    h += box('The period', md ? `<p>Vimshottari: <strong>${md.lord}–${ad.lord}</strong>, until ${fdate(ad.end)}. The chapter is set by ${PL(lordId(md.lord))[0]}; the sub-period is coloured by ${PL(lordId(ad.lord))[1]}.</p>` : '');
    // gochara from the Moon and the lagna
    const GOOD = { sun: [3, 6, 10, 11], moon: [1, 3, 6, 7, 10, 11], mars: [3, 6, 11], mercury: [2, 4, 6, 8, 10, 11], jupiter: [2, 5, 7, 9, 11], venus: [1, 2, 3, 4, 5, 8, 9, 11, 12], saturn: [3, 6, 11], node_true: [3, 6, 11], snode_true: [3, 6, 11] };
    const moonS = Math.floor(NAT.moon.sid / 30), lagS = Math.floor(SID_ASC / 30);
    const rows = L.outer.filter(p => GOOD[p.id]).map(p => { const s = Math.floor(E.norm(p.sid) / 30), fm = (s - moonS + 12) % 12 + 1, fl = (s - lagS + 12) % 12 + 1, good = GOOD[p.id].includes(fm); return tr([`${glyphHTML(p.id)} ${esc(nm(p.id))}`, SIGNS[s], ORD(fm), ORD(fl), `<span class="pill ${good ? 's' : 'm'}">${good ? 'supportive' : 'testing'}</span>`]); });
    const satS = Math.floor(E.norm(L.outer.find(p => p.id === 'saturn').sid) / 30), sade = [(moonS + 11) % 12, moonS, (moonS + 1) % 12].indexOf(satS);
    h += box('From the Moon (Vedic gochara)', `<p class="small">Transits counted in sidereal signs from the natal Moon in ${SIGNS[moonS]}, the classical way to read the season, with the house from the ${SIGNS[lagS]} lagna beside it.</p>${table(['Planet', 'Sidereal sign', 'From Moon', 'From lagna', ''], rows)}<p class="small">${sade >= 0 ? `Saturn is in the ${['rising', 'peak', 'setting'][sade]} phase of sade sati, his 7½-year passage over the Moon.` : 'Saturn is outside sade sati, his 7½-year passage over the Moon.'}</p>`);
    // stars shared with natal points
    const shared = []; L.outer.filter(p => ['jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'node_true', 'lilith_mean'].includes(p.id)).forEach(p => { const k = E.nak(p.sid).name; BASE.filter(id => NAT[id] && E.nak(NAT[id].sid).name === k).forEach(id => shared.push(`Transiting ${nm(p.id)} is in ${k}, natal ${nm(id)}\'s star: ${PL(p.id)[1]} walks through the ground of ${PL(id)[1]}.`)); });
    if (shared.length) h += box('Through the natal stars', ul(shared));
  } else if (name === 'progressed') {
    const ps = L.outer.find(p => p.id === 'sun'), pm = L.outer.find(p => p.id === 'moon');
    if (ps && pm) { const el = E.norm(pm.lon - ps.lon), PH = ['new', 'crescent', 'first quarter', 'gibbous', 'full', 'disseminating', 'last quarter', 'balsamic'], PT = ['a seed season: beginning blind, by instinct', 'struggling forward against the old', 'crisis in action: building', 'refining and perfecting', 'illumination: what was begun is seen', 'sharing what has been learned', 'crisis of meaning: letting forms go', 'release and preparation, the dark before the next seed']; const k = Math.floor(el / 45); h += box('The progressed lunation', `<p>The progressed Moon is ${Math.round(el)}° ahead of the progressed Sun: the <strong>${PH[k]}</strong> phase of the 30-year cycle, ${PT[k]}.</p>`); }
  } else if (name === 'solararc') {
    const ch = L.chart, da = L.outer.find(p => p.id === 'asc'), dm = L.outer.find(p => p.id === 'mc');
    h += box('The solar arc', `<p>At age <strong>${ch.age.toFixed(2)}</strong>, the solar arc is <strong>${orbFmt(ch.arc)}</strong> (${ch.arc.toFixed(2)}°). Every natal body and house cusp advances uniformly by that arc${da && dm ? `: directed Ascendant at ${pos(da.lon)} (natal house ${da.house}), directed Midheaven at ${pos(dm.lon)} (natal house ${dm.house})` : ''}.</p>`);
  } else if (name === 'return') {
    const ch = L.chart, ang = [[ch.pts.Ascendant.lon, 'Ascendant'], [ch.pts.Midheaven.lon, 'Midheaven'], [E.norm(ch.pts.Ascendant.lon + 180), 'Descendant'], [E.norm(ch.pts.Midheaven.lon + 180), 'IC']];
    const angular = []; L.inner.filter(p => !['asc', 'mc'].includes(p.id)).forEach(p => ang.forEach(([a, an]) => { const d = Math.abs(E.norm(p.lon - a + 180) - 180); if (d <= 6) angular.push(`Return ${nm(p.id)} on the ${an} (${orbFmt(d)}): ${PL(p.id)[1]} is a main actor of the year.`); }));
    BASE.filter(id => NAT[id] && !['asc', 'mc'].includes(id)).forEach(id => ang.forEach(([a, an]) => { const d = Math.abs(E.norm(NAT[id].trop - a + 180) - 180); if (d <= 3) angular.push(`Natal ${nm(id)} on the return ${an} (${orbFmt(d)}): the year wakes the birth chart\'s ${PL(id)[1]}.`); }));
    const ascS = Math.floor(E.norm(ch.pts.Ascendant.lon) / 30), mcS = Math.floor(E.norm(ch.pts.Midheaven.lon) / 30);
    h += box('The year\'s frame', `<p>${SIGNS[ascS]} rises: the year is met ${(M.sign || [])[ascS]}. The Midheaven is in ${SIGNS[mcS]}: its aim is pursued ${(M.sign || [])[mcS]}. The return Ascendant falls in the natal ${ORD(E.houseOf(ch.pts.Ascendant.lon, NAT_CUSPS))} house, so the year is lived through ${houseMean('tropical', E.houseOf(ch.pts.Ascendant.lon, NAT_CUSPS))}.</p>${angular.length ? ul(angular) : ''}`);
  }
  return h;
}
function chartReading(L) {
  const name = L.name, own = L.lunar ? 'lunar' : name, els = elementsFor(L), note = noteOf(own);
  let h = box(esc(layerLabel(L)), `<p class="lead">${esc(LAYERS[L.lunar ? 'lunar' : name].desc)}</p>${cautionHTML(name)}${leftOffNote(L)}${note ? noteHTML(note) : NO_NOTES}${['transits', 'progressed', 'solararc', 'return'].includes(name) ? `<p class="mono tiny">${esc(L.caption)}</p>` : ''}`) + sealedHTML(own);
  // the generated text speaks of a year; a lunar return is about a month. Your own notes above stay as written.
  const span = t => L.lunar ? t.replace(/The year's frame/g, 'The month\'s frame').replace(/\b([Tt])he year\b(?! rose)/g, '$1he month') : t;
  h += span(timingExtras(L));
  h += span(galReadingBox(L));
  h += box('Every element in this chart', `<p class="small muted">Select a name to see it on the chart.</p>` + span(els.map(e => elementHTML(e, L)).join('')));
  h += box('How the elements interact', span(interactions(L, els)));
  const links = echoes(L);
  if (links.length) h += box('How this chart speaks to the others', span(ul(links)));
  return h;
}
function synthesisReading() {
  let h = '';
  const baseIds = ['asc', 'sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'node_true', 'snode_true', 'lilith_mean', 'lilith_true', 'uranus', 'neptune', 'pluto'];
  const ids = (S.apsides ? baseIds.concat(APO_IDS) : baseIds).filter(id => NAT[id]);
  const vList = S.vargaAll ? VARGA_NS : [9, 10, 12, 20, 24, 30, 60, 108, 150];
  const sg = s => SIGNS[s].slice(0, 3), sidLag = Math.floor(SID_ASC / 30);
  const vs = (id, k) => {
    const v = E.varga(NAT[id].sid, k), l = E.varga(SID_ASC, k).sign, d1 = Math.floor(NAT[id].sid / 30);
    const vargot = v.sign === d1 && vargaFrom(k) !== 'own' ? ' <span class="gold" title="Vargottama with D1">★</span>' : '';
    const dei = v.deity ? `<br><span class="tiny muted">${esc(fmtDeity(v.deity, k).replace(' (the Serpent)', ''))}</span>` : '';
    return `${sg(v.sign)} ${(v.sign - l + 12) % 12 + 1}${vargot}${dei}`;
  };
  const rows = ids.map(id => {
    const n = NAT[id], ss = Math.floor(n.sid / 30);
    return tr([`${glyphHTML(id)} ${esc(nm(id))}`, `${sg(Math.floor(n.trop / 30))} ${n.placH || ''}`, `${sg(ss)} ${(ss - sidLag + 12) % 12 + 1}`, `${sg(Math.floor(E.norm(n.drac) / 30))}`].concat(vList.map(k => vs(id, k))));
  });
  const toggleBtn = `<button type="button" class="chip ${S.vargaAll ? 'on' : ''}" data-act="toggle-vargaall">${S.vargaAll ? 'Showing' : 'Expand'} all ${VARGA_NS.filter(n => vargaFrom(n) !== 'own').length} vargas and ${andList(VARGA_NS.filter(n => vargaFrom(n) === 'own').map(n => 'D' + n))} (D2–D150)</button>`;
  h += box('Each point through every chart', `<p class="small muted">Sign and whole-sign house across systems; <span class="gold">★</span> marks vargottama (same sign as sidereal D1). ${toggleBtn}</p>` + outsideNote(vList) + table(['Point', 'Tropical', 'Sidereal', 'Draconic'].concat(vList.map(k => 'D' + k)), rows));
  return h;
}
// "In plain words" (plainReading, TASK-127) is its own panel in Simple and Advanced: it opens first
// in Simple and sits first in the picker (and in Chart -> Basics in the four places).
function readingSub() {
  if (S.rsub === 'all') return S.advanced ? 'all' : 'plain';
  if (S.rsub === 'plain' || S.rsub === 'chart') return S.rsub;
  return S.advanced ? 'chart' : 'plain';
}
function readingPane(L) {
  if (tu()) return box('Reading', '<p class="note" role="note">The written readings are built around the rising sign and the houses, which need the birth time. Press Edit and add it to see them.</p>');
  const sub = readingSub();
  const chips = [['plain', 'In plain words'], ['chart', 'This chart: ' + layerLabel(L)]].concat(S.advanced ? [['all', 'Across all charts']] : []);
  const nav = `<div class="subnav picker">${chips.map(([k, v]) => `<button class="chip ${sub === k ? 'on' : ''}" data-rsub="${k}">${esc(v)}</button>`).join('')}</div>${sub === 'plain' ? '' : '<p class="tiny muted">Every layer above has its own reading: choose a layer to read it.</p>'}`;
  if (sub === 'all') return nav + synthesisReading();
  if (sub === 'plain') return nav + plainReading();
  return nav + chartReading(L) + (S.advanced ? aiBox(L) : '');
}
function elementCard(sel, L) {
  if (tu()) return ''; // its text is built around the houses, which need the birth time (as readingPane says)
  try { const e = elementsFor(L).find(x => x.key === sel.key || (x.id === sel.id && !sel.key)); if (!e) return ''; return box(`In this chart · ${esc(layerLabel(L))}`, elementHTML(e, L)); } catch (err) { return ''; }
}
// ---------- render ----------
