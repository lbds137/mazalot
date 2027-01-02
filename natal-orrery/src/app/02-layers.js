// ---------- layers ----------
const LAYERS = {
  tropical: { label: 'Tropical', group: 'Natal', desc: 'The birth chart in the tropical zodiac, Placidus houses.' },
  sidereal: { label: 'Sidereal', group: 'Natal', desc: 'The birth chart in the sidereal zodiac (Lahiri), whole-sign houses from the sidereal rising sign.' },
  draconic: { label: 'Draconic', group: 'Natal', desc: 'The soul chart: every point measured from the true North Node (0° Aries = the node). Inner ring: draconic; outer ring: natal tropical.' },
  D2: { label: 'D2', group: 'Divisional', n: 2, desc: 'Hora: the chart of wealth and sustenance. It uses only two signs, Leo (the Sun\'s half, the Devas) and Cancer (the Moon\'s half, the Pitris).' },
  D3: { label: 'D3', group: 'Divisional', n: 3, desc: 'Drekkana: the chart of courage, effort and siblings. Each sign falls in thirds: the sign itself, then its 5th and 9th.' },
  D4: { label: 'D4', group: 'Divisional', n: 4, desc: 'Chaturthamsha: the chart of home, property and fortune.' },
  D5: { label: 'D5', group: 'Divisional', n: 5, from: 'later', desc: 'Panchamsha: the chart of fame, power and authority (Parashara\'s planetary order).' },
  D6: { label: 'D6', group: 'Divisional', n: 6, from: 'later', desc: 'Shashthamsha: the chart of health and struggle.' },
  D7: { label: 'D7', group: 'Divisional', n: 7, desc: 'Saptamsha: the chart of children and creation.' },
  D8: { label: 'D8', group: 'Divisional', n: 8, from: 'later', desc: 'Ashtamsha: the chart of sudden events and longevity.' },
  D9: { label: 'D9', group: 'Divisional', n: 9, desc: 'Navamsa: the chart of the soul, dharma and commitments.' },
  D10: { label: 'D10', group: 'Divisional', n: 10, desc: 'Dasamsa: the chart of vocation and public work.' },
  D11: { label: 'D11', group: 'Divisional', n: 11, from: 'later', desc: 'Rudramsha: the chart of destruction and survival, counted cyclically from Aries (other methods differ).' },
  D12: { label: 'D12', group: 'Divisional', n: 12, desc: 'Dvadashamsha: the chart of the parents and lineage. Each 2°30′ has a deity: Ganesha, the Ashvini Kumaras, Yama, Ahi (the Serpent).' },
  D16: { label: 'D16', group: 'Divisional', n: 16, desc: 'Shodashamsha: the chart of comforts and happiness.' },
  D20: { label: 'D20', group: 'Divisional', n: 20, desc: 'Vimshamsha: the chart of worship and spiritual practice. Each 1°30′ has a goddess (Brihat Parashara Hora Shastra).' },
  D24: { label: 'D24', group: 'Divisional', n: 24, desc: 'Siddhamsha: the chart of learning, mantra and spiritual attainment. Each 1°15′ has a deity (BPHS). The rising sign changes every few minutes of birth time.' },
  D27: { label: 'D27', group: 'Divisional', n: 27, desc: 'Bhamsha (nakshatramsha): the chart of innate strengths and weaknesses. Counted from Aries, Cancer, Libra or Capricorn by element.' },
  D30: { label: 'D30', group: 'Divisional', n: 30, desc: 'Trimshamsha: the chart of trials, hidden enemies and illness. Five unequal portions per sign, read Shakta-wise as parts of the Devi\'s body: Agni her eyes, Vayu her ears, Indra her waist, Kubera her nose, Varuna her shins.', descClassical: 'Trimshamsha: the chart of trials, hidden enemies and illness. Five unequal portions per sign, ruled by Agni, Vayu, Indra, Kubera and Varuna.' },
  D32: { label: 'D32', group: 'Divisional', n: 32, from: 'own', desc: 'The left-hand worship chart: hidden, tantric and left-hand practice, beside the orthodox worship of D20. Each 0°56′15″ has one of the eight Matrikas, following the counting direction. Movable signs start at Cancer, fixed at Pisces, dual at Scorpio; by default, fire and air count forward and earth and water backward. The rising sign changes every few minutes of birth time.' },
  D40: { label: 'D40', group: 'Divisional', n: 40, desc: 'Khavedamsha: the chart of what flows through the mother\'s line. The rising sign changes every few minutes of birth time.' },
  D45: { label: 'D45', group: 'Divisional', n: 45, desc: 'Akshavedamsha: the chart of character and the father\'s line. Its rising sign changes within seconds of birth time; the planets are steadier.' },
  D60: { label: 'D60', group: 'Divisional', n: 60, desc: 'Shashtiamsha: the chart of past karma. Each 30′ has a named deity (BPHS; translations differ on which are benefic). The rising sign changes about every two minutes of birth time, so only the planets are reliable.' },
  D81: { label: 'D81', group: 'Divisional', n: 81, from: 'later', desc: 'Navanavamsha: the D9 of the D9, the soul of the soul. The rising sign changes within a minute or two; the planets hold.' },
  D108: { label: 'D108', group: 'Divisional', n: 108, from: 'later', desc: 'Ashtottaramsha: the epilogue chart, read in later and Nadi lineages for where the soul ends up (counted cyclically from Aries). The rising sign changes about every minute; the planets hold.' },
  D144: { label: 'D144', group: 'Divisional', n: 144, from: 'later', desc: 'Dvadasha-dvadashamsha: the D12 of the D12, the deep lineage. The rising sign changes within a minute; the planets hold.' },
  D150: { label: 'D150', group: 'Divisional', n: 150, from: 'later', desc: 'Nadi amsha: 150 equal parts of 0°12′ counted cyclically from Aries. Ultra-sensitive to exact seconds of birth time.' },
  transits: { label: 'Transits', group: 'Timing', desc: 'The sky at the chosen moment and place (outer ring) against the natal chart (inner ring, natal Placidus houses).' },
  progressed: { label: 'Progressions', group: 'Timing', desc: 'Secondary progressions, one day after birth for each year of life; angles by solar arc. Outer ring: progressed; inner: natal.' },
  solararc: { label: 'Solar arc', group: 'Timing', desc: 'Solar arc directions: every natal point and angle advanced by the progressed Sun\'s arc (about 1° per year). Outer ring: directed; inner: natal.' },
  return: { label: 'Solar return', group: 'Timing', desc: 'The chart for the Sun\'s return to its natal degree in the chosen year, at the chosen place. Inner ring: the return with its own houses; outer ring: natal.' },
  lunar: { label: 'Lunar return', group: 'Timing', desc: 'The chart for the Moon\'s return to her natal degree, for the lunar month running on the chosen date, at the chosen place. Inner ring: the return with its own houses; outer ring: natal.' },
  synastry: { label: 'Synastry', group: 'Relationship', desc: 'Bi-wheel comparison: active chart (inner ring) against the chosen partner chart (outer ring), with arcsecond cross-aspects, house overlays, and Vedic karaka / gana locks.' },
  composite: { label: 'Composite', group: 'Relationship', desc: 'Midpoint composite chart: shortest-arc midpoints of every planet, node, Black Moon, and angle between the active chart and the partner chart. With more than two people, each point is their mean direction round the wheel.' },
  davison: { label: 'Davison', group: 'Relationship', desc: 'A real chart for two people or a group: the sky at the average moment of the births, over the average of the birthplaces.' }
};
// "a, b and c": a shared helper, used by panels all over the page
const andList = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
// Where a divisional chart comes from. The sixteen of Brihat Parashara Hora Shastra carry no caution; the rest say so wherever the chart is described.
// Each: the group's name, the caution for one chart, the sentence for a list of them, and the short name a pin carries.
const VARGA_FROM = {
  later: ['Divisional: other sources', 'Caution: this is not one of the sixteen divisional charts of Brihat Parashara Hora Shastra. It comes from other or later teaching, and schools differ on how it is cast and read.',
    (names, one) => `${names} ${one ? 'is' : 'are'} not among the sixteen divisional charts of Brihat Parashara Hora Shastra. ${one ? 'It comes' : 'They come'} from other or later teaching, and schools differ on how ${one ? 'it is' : 'they are'} cast and read.`, 'other sources'],
  own: ['Divisional: made for this page', 'Caution: this chart was made for this page. It is not one of the original divisional charts, and no classical text or tradition holds it.',
    (names, one) => `${names} ${one ? 'was' : 'were'} made for this page, and no classical text or tradition holds ${one ? 'it' : 'them'} (counting version on screen: ${d32Full()}).`, 'made for this page']
};
// the divisions this page draws, by number
const VARGA_NS = Object.values(LAYERS).filter(l => l.n).map(l => l.n);
const vargaFrom = n => (LAYERS['D' + n] || {}).from;
const layerGroup = k => (VARGA_FROM[LAYERS[k].from] || [LAYERS[k].group])[0];
// for a list or count that takes in several divisions at once: which of them carry a caution, and why
const outsideNote = ns => {
  const says = Object.entries(VARGA_FROM).map(([f, v]) => { const names = ns.filter(n => vargaFrom(n) === f).map(n => 'D' + n); return names.length ? v[2](andList(names), names.length === 1) : ''; }).filter(Boolean);
  return says.length ? `<p class="note small vargacaution" role="note">Caution: ${says.join(' ')}</p>` : '';
};
const vargaRank = l => Object.keys(VARGA_FROM).indexOf(l.from) + 1; // the sixteen, then the other sources, then this page's own
const vargaCaution = k => { const c = ((VARGA_FROM[(LAYERS[k] || {}).from] || [])[1]) || ''; return k === 'D32' ? `${c} Counting version on screen: ${d32Full()}.` : c; };
const cautionHTML = k => vargaCaution(k) ? `<p class="note small vargacaution" role="note">${vargaCaution(k)}</p>` : '';
const vargaGroups = opt => [[undefined, 'Divisional']].concat(Object.entries(VARGA_FROM).map(([f, v]) => [f, v[0]])).map(([f, name]) => `<optgroup label="${name}">${Object.keys(LAYERS).filter(k => LAYERS[k].group === 'Divisional' && LAYERS[k].from === f).map(opt).join('')}</optgroup>`).join('');
// The partner a relationship layer shows: the saved pick when it is still another chart,
// else the first other chart. Read-only, so the AI scrub withholds the same person.
function partnerPick() {
  if (!CUR || CHARTS.length < 2) return null;
  return CHARTS.find(c => c.id === S.partnerId && c.id !== CUR.id) || CHARTS.find(c => c.id !== CUR.id) || null;
}
function partnerRec() {
  const p = partnerPick();
  if (p && p.id !== S.partnerId) S.partnerId = p.id;
  return p;
}
// The others a composite or Davison takes in besides the partner. Read-only, like partnerPick(), so the AI scrub withholds the same people.
const GROUP_MAX = 8; // people in one chart, the active one counted
function groupRecs() {
  const p = partnerPick(); if (!p) return [];
  return [...new Set(S.group)].map(id => CHARTS.find(c => c.id === id)).filter(c => c && c.id !== CUR.id && c.id !== p.id).slice(0, GROUP_MAX - 2);
}
const jointBundles = PB => [PB, ...groupRecs().map(bundleOf)];
const JOINT_LAYERS = ['composite', 'davison'];
// the other charts a layer is made with: a joint chart takes in more than the partner
const layerBundles = (PB, name) => !PB ? [] : JOINT_LAYERS.includes(name) ? jointBundles(PB) : [PB];
// whether the Moon among a layer's listed points is a noon guess
const noonMoon = L => {
  if (JOINT_LAYERS.includes(L.name)) return tu() || (L.joint || []).some(b => b.tu);
  if (L.name === 'synastry' && L.partner) return !!L.partner.tu; // lists the partner's points
  // transits are the real sky, and TU_OFF keeps the return layers shut on an untimed chart
  return !['transits', 'return'].includes(L.name) && tu();
};
function partnerBundle() { const rec = partnerRec(); return rec ? bundleOf(rec) : null; }
function bundleOf(rec) {
  const key = rec.id + '|' + rec.date + '|' + rec.time + '|' + rec.tz + '|' + rec.lat + '|' + rec.lng;
  if (PARTNER_CACHE.has(key)) return PARTNER_CACHE.get(key);
  const dt = utcOf(rec), ch = E.chart(dt, rec.lat, rec.lng), ay = ch.ayanamsa, nodeT = ch.pts['North Node'].lon;
  const ascS = Math.floor(ch.pts.Ascendant.lon / 30), ascSid = Math.floor(ch.pts.Ascendant.sid / 30);
  const nat = {};
  const put = (id, lon, retro) => {
    const nmx = C.NAMES[id], sid = E.norm(lon - ay);
    nat[id] = { id, name: nmx.name, trop: lon, sid, drac: E.norm(lon - nodeT), placH: E.houseOf(lon, ch.cusps), wsH: (Math.floor(lon / 30) - ascS + 12) % 12 + 1, vedicH: (Math.floor(sid / 30) - ascSid + 12) % 12 + 1, color: nmx.color, retro: !!retro };
  };
  for (const k in ch.pts) { const id = ENGINE_ID[k]; if (id) put(id, ch.pts[k].lon, ch.pts[k].retro); }
  put('snode_mean', E.norm(ch.pts['Other Node'].lon + 180), false);
  const val = { rec, date: dt, chart: ch, nat, cusps: ch.cusps.slice(), sidAsc: nat.asc.sid, tu: rec.time == null };
  if (PARTNER_CACHE.size > 24) PARTNER_CACHE.clear();
  PARTNER_CACHE.set(key, val);
  return val;
}
// The mean direction of several places round the wheel, and how far they agree: 1 all in one place, 0 spread evenly so that no direction is their mean. For two it is the shortest-arc midpoint.
function circleMean(list) {
  const r = Math.PI / 180, x = list.reduce((s, a) => s + Math.cos(a * r), 0) / list.length, y = list.reduce((s, a) => s + Math.sin(a * r), 0) / list.length;
  return { lon: list.length === 2 ? E.midpoint(list[0], list[1]) : E.norm(Math.atan2(y, x) / r), agree: Math.hypot(x, y) };
}
// below this the people's places are too far apart for their mean to say much
const AGREE_LOW = .5;
const meanOf = list => list.reduce((s, x) => s + x, 0) / list.length;
const jointDate = PBs => new Date(meanOf([BIRTH.date, ...PBs.map(b => b.date)].map(d => d.getTime())));
// the average moment and place of the births, the shorter way round the globe
function davisonOf(PBs) {
  const date = jointDate(PBs), lat = meanOf([BIRTH.lat, ...PBs.map(b => b.rec.lat)]), mid = circleMean([BIRTH.lng, ...PBs.map(b => b.rec.lng)].map(E.norm)), lng = E.norm(mid.lon + 180) - 180;
  return { date, lat, lng, agree: mid.agree, chart: jyMemo('davison', [+date, lat, lng, S.houses, S.ay].join('|'), () => E.chart(date, lat, lng)) };
}
const jointNames = PBs => [chartName(CUR, 'Chart A'), ...PBs.map((b, i) => chartName(b.rec, 'Chart ' + 'BCDEFGH'[i]))];
const noLagnaWhy = PBs => ` · no lagna: one of the ${PBs.length > 1 ? '' : 'two '}charts has no birth time`;
function synastryCrossAspects(outerRing, innerRing, useSid) {
  const res = [];
  for (const pb of outerRing) {
    for (const pa of innerRing) {
      if (pb.id.includes('snode') && pa.id.includes('snode')) continue;
      if (pb.id.includes('snode') && pa.id.includes('node')) continue;
      const lum = ['sun', 'moon', 'asc', 'mc'].includes(pb.id) || ['sun', 'moon', 'asc', 'mc'].includes(pa.id);
      const a = E.aspect(pb.lon, pa.lon, lum ? 6 : 4.5);
      if (a) res.push({ a: pb.key, aid: pb.id, b: pa.id, type: a.type, glyph: a.glyph, orb: a.orb, orbStr: orbSec(a.orb), cross: true, kind: 'synastry', useSid });
    }
  }
  return res.sort((x, y) => x.orb - y.orb);
}
// D32 signs counted backwards run the degree inside their D32 sign backwards too, so part boundaries meet smoothly
function vargaLon(sid, n) { const v = E.varga(sid, n), f = ((E.norm(sid) % 30) * n) % 30; return v.sign * 30 + (n === 32 && v.back ? Math.min(30 - f, 29.9999) : f); }
function natalIds() {
  let out = S.all ? BASE.concat(EXTRA) : BASE.slice();
  if (S.lots && !tu()) out = out.concat(LOTS_IDS);
  if (S.apsides) out = out.concat(APO_IDS);
  return out.concat(dsIds());
}
function vedicIds() {
  let out = S.all ? VEDIC.slice() : VEDIC.filter(id => id !== 'lilith_interp');
  if (S.lots && !tu()) out = out.concat(LOTS_IDS);
  if (S.apsides) out = out.concat(APO_IDS);
  return out;
}
let CACHE = {};
function engineRing(ch, prefix) {
  const out = [];
  for (const k in ch.pts) {
    const id = ENGINE_ID[k];
    if (!id) continue;
    if (tu() && (['asc', 'mc'].includes(id) || LOTS_IDS.includes(id))) continue;
    if (EXTRA.includes(id) && !S.all) continue;
    if (LOTS_IDS.includes(id) && !S.lots) continue;
    if (APO_IDS.includes(id) && !S.apsides) continue;
    if (DS_IDS.includes(id) && !dsOuterOk(id)) continue;
    const P = ch.pts[k];
    out.push({ id, key: prefix + id, lon: P.lon, sid: P.sid, retro: P.retro, house: P.house, name: nm(id), eng: P });
  }
  return out;
}
function natalRing(field) {
  const out = natalIds().filter(id => NAT[id] && !(tu() && ['asc', 'mc'].includes(id))).map(id => ({ id, key: 'n:' + id, lon: NAT[id][field], sid: NAT[id].sid, name: nm(id) }));
  if (S.astWheel && AST_DATA) { const A = astNatal(), dOff = NAT.sun.drac - NAT.sun.trop; for (const k of AST_KEYS) { const P = A[k]; if (!P) continue; out.push({ id: k, key: 'n:' + k, lon: field === 'sid' ? P.sid : field === 'drac' ? E.norm(P.trop + dOff) : P.trop, sid: P.sid, retro: P.retro, name: nm(k) }); } }
  return out;
}
// The rising sign at the end of a caption is left out where the chart says it itself, or has no birth time to know it.
// the Moon's last return to her birth degree, on or before a moment
function lunarReturnDate(d) {
  return new Date(jyMemo('lrdate', Math.floor(d / 6e4) + '|' + NAT.moon.trop, () => { const r = findCrossings('Moon', NAT.moon.trop, new Date(d - 29 * 864e5), new Date(+d + 6e4), STEP.Moon, false).filter(x => x.date <= d); return r.length ? r[r.length - 1].date.getTime() : +BIRTH.date; }));
}
const layerLabel = L => LAYERS[L.lunar ? 'lunar' : L.name].label;
function captionNoLagna(c) { return c.replace(/ · whole sign from \S+$/, ''); }
// the whole-sign index of the layer's lagna, or null where it has none: the birth time is unknown, or a composite lacks a timed partner
function lagnaSign(L) { return !tu() && L.asc != null ? Math.floor(E.norm(L.asc) / 30) : null; }
// why the diamond cannot be drawn from this layer — [a short line for the diamond's own placeholder, the full sentence for the chart view's note and the aria-label]
function noLagnaText(L) { return tu() ? ['No birth time, so no rising sign.', 'The diamond chart is drawn from the rising sign, which needs the birth time.'] : ['composite', 'davison'].includes(L.name) ? ['One chart has no birth time, so no rising sign.', 'The diamond chart is drawn from the rising sign; this ' + jointNoun(L) + ' has none, because one of the charts has no birth time.'] : ['No rising sign in this chart.', 'The diamond chart is drawn from the rising sign, which this chart does not have.']; }
const wholeCusps = asc => [...Array(12)].map((_, i) => ((Math.floor(E.norm(asc) / 30) + i) % 12) * 30);
const natalJointFallback = (out, sid) => { out.inner = natalRing(sid ? 'sid' : 'trop'); out.asc = sid ? SID_ASC : NAT.asc.trop; out.cusps = sid ? wholeCusps(SID_ASC) : NAT_CUSPS; out.whole = sid || !!natalChart.wholeSign; };
function layer() {
  const L = S.layer, key = (CUR ? CUR.id : '') + '|' + L + '|' + (L === 'D32' ? d32Dir() : '') + '|' + S.rectSec + '|' + S.shakta + '|' + S.partnerId + '|' + S.group.join(',') + '|' + S.synSid + '|' + S.all + '|' + S.lots + '|' + S.apsides + '|' + S.astWheel + '|' + dsKey() + '|' + S.redact + '|' + (S.date && S.date.getTime()) + '|' + S.place + '|' + S.srYear + '|' + (S.here ? S.here.lat : '');
  if (CACHE.key === key) return CACHE.val;
  const out = { name: L, inner: [], outer: null, cusps: null, whole: false, asc: null, sid: false, ay: natalChart.ayanamsa, aspects: [], caption: '' };
  if (L === 'tropical' || L === 'sidereal') {
    const f = L === 'tropical' ? 'trop' : 'sid';
    out.sid = L === 'sidereal';
    out.inner = natalRing(f); out.asc = L === 'tropical' ? NAT.asc.trop : SID_ASC;
    out.cusps = L === 'tropical' ? NAT_CUSPS : wholeCusps(SID_ASC); out.whole = L === 'sidereal' || !!natalChart.wholeSign;
    out.aspects = NATAL_ASPECTS.map(a => ({ a: a.p1, b: a.p2, type: a.type, glyph: a.glyph, orb: a.orbVal, orbStr: a.orb, desc: a.desc, natal: a }));
    out.caption = L === 'tropical' ? 'Natal · tropical · ' + (natalChart.houseFallback ? `whole sign (${houseWord()} is undefined here)` : houseWord()) : `Natal · sidereal (${ayWord()} ${orbSec(natalChart.ayanamsa)}) · whole sign from ${SIGNS[Math.floor(SID_ASC / 30)]}`;
  } else if (L === 'draconic') {
    out.inner = natalRing('drac'); out.outer = natalRing('trop').map(p => Object.assign(p, { key: 'o:' + p.id }));
    out.asc = NAT.asc.drac; out.cusps = DRAC_CUSPS; out.whole = !!natalChart.wholeSign;
    out.aspects = DRAC_CROSS.map(x => ({ a: x.drac, b: x.natal, type: x.type, glyph: x.glyph, orb: x.orbVal, orbStr: x.orb, desc: x.desc, cross: true }));
    out.caption = 'Draconic (inner) over natal tropical (outer)';
  } else if (LAYERS[L].n) {
    const n = LAYERS[L].n, ids = vedicIds().filter(id => NAT[id] && !(tu() && ['asc', 'mc'].includes(id)));
    // Without a birth time a body whose sign here the hour decides is in no ring, cell, aspect or reading: out.all keeps it for Positions, out.leftOff names it
    out.all = ids.map(id => { const v = E.varga(NAT[id].sid, n); return { id, key: 'n:' + id, lon: vargaLon(NAT[id].sid, n), sid: NAT[id].sid, name: nm(id), varga: v }; });
    out.inner = out.all.filter(p => !vargaOpen(p.id, n)); out.leftOff = out.all.filter(p => vargaOpen(p.id, n)).map(p => p.id);
    const lag = E.varga(SID_ASC, n).sign; out.asc = lag * 30 + 15; out.cusps = [...Array(12)].map((_, i) => ((lag + i) % 12) * 30); out.whole = true; out.vlag = lag;
    out.caption = `${L === 'D32' ? `D32 · ${d32Short()}` : L} · whole sign from ${SIGNS[lag]}`;
    out.aspects = signAspects(out.inner);
  } else if (L === 'transits') {
    const p = place(), ch = E.chart(S.date, p.lat, p.lng);
    out.chart = ch; out.inner = natalRing('trop'); out.outer = engineRing(ch, 't:').filter(x => !['asc', 'mc'].includes(x.id) || S.all).map(x => { x.house = E.houseOf(x.lon, NAT_CUSPS); return x; }); out.whole = !!natalChart.wholeSign;
    out.asc = NAT.asc.trop; out.cusps = NAT_CUSPS;
    out.aspects = crossAspects(out.outer, 'transit'); out.caption = `Transits · ${fdt(S.date)} · ${p.name}`;
  } else if (L === 'progressed') {
    const ch = E.progressed(BIRTH.date, BIRTH.lat, BIRTH.lng, S.date, natalChart);
    out.chart = ch; out.inner = natalRing('trop'); out.outer = engineRing(ch, 'p:').map(x => { x.house = E.houseOf(x.lon, NAT_CUSPS); return x; }); out.whole = !!natalChart.wholeSign;
    out.asc = NAT.asc.trop; out.cusps = NAT_CUSPS; out.aspects = crossAspects(out.outer, 'progressed');
    out.caption = `Progressed to ${fdate(S.date)} · age ${ch.age.toFixed(2)} · solar arc ${ch.arc.toFixed(2)}°`;
  } else if (L === 'solararc') {
    const ch = E.solarArc(BIRTH.date, BIRTH.lat, BIRTH.lng, S.date, natalChart);
    out.chart = ch; out.inner = natalRing('trop'); out.outer = engineRing(ch, 'd:').map(x => { x.house = E.houseOf(x.lon, NAT_CUSPS); return x; }); out.whole = !!natalChart.wholeSign;
    out.asc = NAT.asc.trop; out.cusps = NAT_CUSPS; out.aspects = crossAspects(out.outer, 'solararc');
    out.caption = `Solar arc to ${fdate(S.date)} · age ${ch.age.toFixed(2)} · arc ${ch.arc.toFixed(2)}°`;
  } else if (L === 'return' || L === 'lunar') {
    // out.ay stays on natalChart.ayanamsa so sidereal rings match the ring cards, while out.inner carries the return chart's own points
    const p = place(), moon = L === 'lunar', ch = moon ? E.chart(lunarReturnDate(S.date), p.lat, p.lng) : E.solarReturn(NAT.sun.trop, birthdayIn(S.srYear), p.lat, p.lng);
    out.name = 'return'; out.lunar = moon;
    out.chart = ch; out.inner = engineRing(ch, 'r:'); out.outer = natalRing('trop').map(x => Object.assign(x, { key: 'o:' + x.id }));
    out.asc = ch.pts.Ascendant.lon; out.cusps = ch.cusps;
    out.whole = !!ch.wholeSign; out.internal = internalAspects(out.inner); out.aspects = crossAspects(out.inner, 'return');
    out.caption = `${moon ? 'Lunar return' : 'Solar return ' + S.srYear} · ${fdt(ch.date)} · ${p.name}`;
  } else if (L === 'synastry') {
    const PB = partnerBundle(), f = S.synSid ? 'sid' : 'trop';
    out.sid = !!S.synSid;
    natalJointFallback(out, out.sid);
    if (PB) {
      const pIds = natalIds().filter(id => PB.nat[id] && !(PB.tu && (['asc', 'mc'].includes(id) || LOTS_IDS.includes(id))));
      out.outer = pIds.map(id => ({ id, key: 'b:' + id, lon: PB.nat[id][f], sid: PB.nat[id].sid, retro: PB.nat[id].retro, house: tu() ? null : (S.synSid ? ((Math.floor(PB.nat[id].sid / 30) - Math.floor(SID_ASC / 30) + 12) % 12 + 1) : E.houseOf(PB.nat[id].trop, NAT_CUSPS)), name: `${chartName(PB.rec, 'Partner')} ${nm(id)}` }));
      out.aspects = synastryCrossAspects(out.outer, out.inner, S.synSid);
      out.partner = PB;
      out.caption = `Synastry (${S.synSid ? 'Sidereal ' + ayWord() : 'Tropical ' + houseWord()}) · ${chartName(CUR, 'Chart A')} (inner) & ${chartName(PB.rec, 'Chart B')} (outer)`;
    } else {
      out.caption = 'Synastry · add or import a second chart to compare';
    }
  } else if (L === 'davison') {
    const PB = partnerBundle(), f = S.synSid ? 'sid' : 'trop';
    out.sid = !!S.synSid;
    if (PB) {
      const PBs = jointBundles(PB), both = !tu() && PBs.every(b => !b.tu), D = davisonOf(PBs), ch = D.chart;
      out.ay = ch.ayanamsa; out.lngAgree = D.agree;
      out.inner = engineRing(ch, 'n:').filter(p => natalIds().includes(p.id) && !(!both && (['asc', 'mc'].includes(p.id) || LOTS_IDS.includes(p.id)))).map(p => ({ id: p.id, key: p.key, lon: f === 'sid' ? p.sid : p.lon, trop: p.lon, sid: p.sid, retro: p.retro, name: 'Davison ' + nm(p.id) }));
      if (both) {
        out.asc = f === 'sid' ? ch.pts.Ascendant.sid : ch.pts.Ascendant.lon; out.cusps = f === 'sid' ? wholeCusps(ch.pts.Ascendant.sid) : ch.cusps; out.whole = f === 'sid' || !!ch.wholeSign;
        out.inner.forEach(p => { p.house = out.whole ? ((Math.floor(p.lon / 30) - Math.floor(out.asc / 30) + 12) % 12 + 1) : E.houseOf(p.lon, out.cusps); });
      } else { out.asc = null; out.cusps = null; out.whole = false; }
      out.aspects = internalAspects(out.inner).map(x => ({ a: x.aid, b: x.bid, type: x.type, glyph: x.glyph, orb: x.orb, orbStr: orbSec(x.orb) }));
      out.partner = PB; out.joint = PBs;
      out.caption = `Davison (${S.synSid ? 'Sidereal ' + ayWord() : 'Tropical ' + houseWord()}) · ${jointNames(PBs).join(' + ')}${both || tu() ? '' : noLagnaWhy(PBs)}`;
    } else {
      natalJointFallback(out, out.sid);
      out.caption = 'Davison · add or import a second chart to build it';
    }
  } else if (L === 'composite') {
    const PB = partnerBundle(), f = S.synSid ? 'sid' : 'trop';
    out.sid = !!S.synSid;
    if (PB) {
      const PBs = jointBundles(PB), bothTime = !tu() && PBs.every(b => !b.tu), trops = id => [NAT[id].trop, ...PBs.map(b => b.nat[id].trop)];
      const ids = natalIds().filter(id => NAT[id] && PBs.every(b => b.nat[id]) && !(!bothTime && (['asc', 'mc'].includes(id) || LOTS_IDS.includes(id))));
      const ayMid = meanOf([natalChart.ayanamsa, ...PBs.map(b => b.chart.ayanamsa)]);
      out.ay = ayMid;
      let compHouse = null;
      if (bothTime) {
        compHouse = E.compositePlacidus(circleMean(trops('mc')).lon, circleMean(trops('asc')).lon, meanOf([CUR.lat, ...PBs.map(b => b.rec.lat)]), jointDate(PBs));
      }
      out.inner = ids.map(id => {
        const m = circleMean(trops(id)); let tropMid = m.lon;
        if (id === 'asc' && compHouse) tropMid = compHouse.asc;
        if (id === 'mc' && compHouse) tropMid = compHouse.mc;
        if (id === 'snode_true') tropMid = E.norm(circleMean(trops('node_true')).lon + 180);
        if (id === 'snode_mean') tropMid = E.norm(circleMean(trops('node_mean')).lon + 180);
        const sidMid = E.norm(tropMid - ayMid);
        return { id, key: 'n:' + id, lon: f === 'sid' ? sidMid : tropMid, trop: tropMid, sid: sidMid, agree: m.agree, name: 'Composite ' + nm(id) };
      });
      if (bothTime && compHouse) {
        if (S.synSid) {
          const cSidAsc = E.norm(compHouse.asc - ayMid);
          out.asc = cSidAsc; out.cusps = wholeCusps(cSidAsc); out.whole = true;
        } else {
          out.asc = compHouse.asc; out.cusps = compHouse.cusps; out.whole = compHouse.wholeSign;
        }
        out.inner.forEach(p => { p.house = out.whole ? ((Math.floor(p.lon / 30) - Math.floor(out.asc / 30) + 12) % 12 + 1) : E.houseOf(p.lon, out.cusps); });
      } else { out.asc = null; out.cusps = null; out.whole = false; }
      out.aspects = internalAspects(out.inner).map(x => ({ a: x.aid, b: x.bid, type: x.type, glyph: x.glyph, orb: x.orb, orbStr: orbSec(x.orb) }));
      out.partner = PB; out.joint = PBs;
      out.caption = `Composite midpoint (${S.synSid ? 'Sidereal ' + ayWord() : 'Tropical'}) · ${jointNames(PBs).join(' + ')}${bothTime || tu() ? '' : noLagnaWhy(PBs)}`;
    } else {
      natalJointFallback(out, out.sid);
      out.caption = 'Composite · add or import a second chart to build midpoints';
    }
  }
  // Birth time unknown: the houses and the rising sign come from a 12:00 chart, so hide them, including each point's natal house and the caption's rising sign.
  if (tu()) {
    out.cusps = null; out.whole = false; out.asc = 0; out.vlag = null;
    // Only points that carry a house get it cleared, so ring objects without one gain no house key.
    [out.inner, out.outer].forEach(r => (r || []).forEach(p => { if (p.house != null) p.house = null; }));
    out.caption = captionNoLagna(out.caption);
    // after the rising sign is cut: that cut is anchored to the caption's end
    if (out.leftOff && out.leftOff.length) out.caption += ` · left off, sign unknown: ${andList(out.leftOff.map(nm))}`;
  }
  CACHE = { key, val: out }; return out;
}
// the same words beside the wheel, the sign aspects and the reading
const leftOffNote = L => L.leftOff && L.leftOff.length ? `<p class="note small leftoff" role="note">Left off this divisional chart, their sign there being unknown without a birth time: ${andList(L.leftOff.map(id => esc(nm(id))))}.</p>` : '';
function signAspects(ring) {
  const T = { 1: ['Conjunction', '☌'], 3: ['Sextile', '⚹'], 11: ['Sextile', '⚹'], 4: ['Square', '□'], 10: ['Square', '□'], 5: ['Trine', '△'], 9: ['Trine', '△'], 7: ['Opposition', '☍'] }, rank = { Conjunction: 0, Opposition: 1, Square: 2, Trine: 3, Sextile: 4 }, res = [];
  const keep = ['asc', 'sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'node_true', 'snode_true', 'lilith_mean']; ring = ring.filter(p => keep.includes(p.id));
  for (let i = 0; i < ring.length; i++) for (let j = i + 1; j < ring.length; j++) {
    const A_ = ring[i], B = ring[j]; if (A_.id.includes('node') && B.id.includes('node')) continue;
    const d = ((B.varga.sign - A_.varga.sign + 12) % 12) + 1, t = T[d]; if (!t) continue;
    res.push({ a: A_.id, b: B.id, type: t[0], glyph: t[1], orb: 0, orbStr: 'by sign', div: true, sa: A_.varga.sign, sb: B.varga.sign });
  }
  return res.sort((x, y) => rank[x.type] - rank[y.type]);
}
function crossAspects(ring, kind) {
  const res = [], targets = BASE.concat(['lilith_interp', 'lilith_true', 'node_mean']).filter(id => NAT[id]);
  for (const p of ring) for (const id of targets) {
    if (kind === 'progressed' && p.id === id && !['sun', 'moon', 'asc', 'mc', 'mercury', 'venus', 'mars'].includes(id)) continue;
    const slow = ['jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'node_true', 'snode_true', 'lilith_mean'].includes(p.id);
    if (kind === 'solararc' && p.id === id) continue;
    const orb = kind === 'progressed' || kind === 'solararc' || kind === 'return' ? 1 : (p.id === 'moon' ? 3 : slow ? 1.5 : 2);
    const a = E.aspect(p.lon, NAT[id].trop, orb);
    if (a && !(id === 'snode_true' && ['node_true', 'node_mean'].includes(p.id)) && !(p.id === 'snode_true')) res.push({ a: p.key, aid: p.id, b: id, type: a.type, glyph: a.glyph, orb: a.orb, cross: true, kind });
  }
  return res.sort((x, y) => x.orb - y.orb);
}
function internalAspects(ring) { const res = []; for (let i = 0; i < ring.length; i++) for (let j = i + 1; j < ring.length; j++) { const A_ = ring[i], B = ring[j]; if ((A_.id === 'node_true' && B.id === 'snode_true')) continue; const a = E.aspect(A_.lon, B.lon, (A_.id === 'moon' || B.id === 'moon') ? 3 : 2); if (a && !(['asc', 'mc'].includes(A_.id) && ['asc', 'mc'].includes(B.id))) res.push({ a: A_.key, b: B.key, aid: A_.id, bid: B.id, type: a.type, glyph: a.glyph, orb: a.orb }); } return res.sort((x, y) => x.orb - y.orb); }
