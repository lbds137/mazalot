// ---------- the chart of a question, and choosing a moment to begin ----------
const WXH_SYS = [['regiomontanus', 'Regiomontanus'], ['placidus', 'Placidus'], ['whole', 'Whole sign']], WXH_NATURE = { saturn: 'cold and dry', mercury: 'cold and dry', jupiter: 'warm and moist', mars: 'hot and dry', sun: 'hot and dry', venus: 'cold and moist', moon: 'cold and moist' };
const WXH_DESC = {
  regiomontanus: 'Lilly\'s horary standard — projects twelve equal slices of the sky\'s equator onto the zodiac from the horizon.',
  placidus: 'Modern standard — divides the time each point spends above and below the horizon into thirds.',
  whole: 'Oldest system — each full zodiac sign is one house, starting from the rising sign.'
};
let wxHorLast = null, wxHorSw = null;
// cusps and house lookup for one moment; where a system fails near the poles, whole signs stand in
function wxCusps(date, pl, asc, mcBelow, sys) {
  let cusps = E.houseCusps(E.time(date), pl.lat, pl.lng, sys), fell = false;
  if (!E.housesHold(cusps, pl.lat, { e: E.obliq(date) * Math.PI / 180, mcBelow }, sys)) { fell = true; cusps = [...Array(12)].map((_, i) => (WC.sg(asc) + i) % 12 * 30); }
  return { cusps, fell, house: l => E.houseOf(l, cusps) };
}
// the sky and the houses of one moment
function wxCast(date, pl, sys) {
  const ch = E.chart(date, pl.lat, pl.lng, { fast: true }), P = {}, V = {}; WC.G7.forEach(g => { P[g] = ch.pts[ID_NAME[g]].lon; V[g] = ch.pts[ID_NAME[g]].speed; });
  const asc = ch.pts.Ascendant.lon, H = wxCusps(date, pl, asc, ch.mcBelow, sys);
  return { ch, P, V, asc, mc: ch.pts.Midheaven.lon, ...H, mcBelow: ch.mcBelow, day: E.risen(P.sun, asc, ch.mcBelow) };
}
function wxHorDiff(date, pl, K, h0, fromSys, toSys) {
  const prev = wxCusps(date, pl, K.asc, K.mcBelow, fromSys), label = s => (WXH_SYS.find(x => x[0] === s) || [s, s])[1];
  const fromLabel = label(fromSys), toLabel = label(toSys), parts = [];
  if (h0 !== 1) {
    const s0 = WC.sg(prev.cusps[h0 - 1]), s1 = WC.sg(K.cusps[h0 - 1]), l0 = WC.LORD[s0], l1 = WC.LORD[s1];
    if (l0 !== l1) parts.push(`The ${ord(h0)} house moved from ${SIGNS[s0]} to ${SIGNS[s1]}, so ${nm(l1)} now rules the matter instead of ${nm(l0)}.`);
    else if (s0 !== s1) parts.push(`The ${ord(h0)} house moved from ${SIGNS[s0]} to ${SIGNS[s1]} (still ruled by ${nm(l1)}).`);
  }
  const moved = [];
  WC.G7.forEach(g => {
    const a = prev.house(K.P[g]), b = K.house(K.P[g]);
    if (a === b) return;
    let line = `${nm(g)} moved from the ${ord(a)} to the ${ord(b)}`;
    if (g === 'saturn') {
      const wasW = a === 1 || a === 7, nowW = b === 1 || b === 7;
      if (!wasW && nowW) line += ' (adds a caution below)';
      else if (wasW && !nowW) line += ' (removes a caution below)';
      else if (wasW && nowW) line += ' (changes the Saturn caution below)';
    }
    moved.push(line);
  });
  if (moved.length) parts.push(moved.join('; ') + '.');
  if (parts.length) return `<p class="note wxhor-diff" role="status" aria-live="polite"><strong>${esc(fromLabel)} → ${esc(toLabel)}:</strong> ${esc(parts.join(' '))}</p>`;
  const msg = K.fell && prev.fell ? 'nothing changed — both systems fall back to whole signs at this latitude.'
    : K.fell ? `nothing changed — ${toLabel} falls back to whole signs at this latitude.`
    : prev.fell ? `nothing changed — ${fromLabel} was already falling back to whole signs at this latitude.`
    : `nothing changed for this question — every planet stayed in the same house${h0 === 1 ? '' : `, and the ${ord(h0)} house kept ${SIGNS[WC.sg(K.cusps[h0 - 1])]} (${nm(WC.LORD[WC.sg(K.cusps[h0 - 1])])})`}.`;
  return `<p class="note wxhor-diff" role="status" aria-live="polite"><strong>${esc(fromLabel)} → ${esc(toLabel)}:</strong> ${esc(msg)}</p>`;
}
const wxHour = (date, pl, tz) => { const h = E.planetaryHours(date, pl.lat, pl.lng, tz), x = h && h.hours.find(q => date >= q.start && date < q.end); return x ? lordId(x.ruler) : null; };
const wxVoid = t => moonVoids(t - 3 * 864e5, t + 4 * 864e5).find(v => t >= v.a && t < v.b) || null;
function wxStrictures(K, date, pl, tz) {
  const d = WC.dg(K.asc), L1 = WC.LORD[WC.sg(K.asc)], v = wxVoid(+date), out = [], hr = wxHour(date, pl, tz), sat = K.house(K.P.saturn), sunD = E.sep(K.P[L1], K.P.sun), tri = WC.TRI.lilly[WC.sg(K.asc) % 4];
  if (d < 3) out.push(`The first three degrees of ${SIGNS[WC.sg(K.asc)]} rise: the matter is too young to judge.`); if (d > 27) out.push(`The last three degrees of ${SIGNS[WC.sg(K.asc)]} rise: the matter is already settled, or has been asked elsewhere.`);
  if (v) out.push(`The Moon is void of course until ${fdt(new Date(v.b), tz)}: little comes of it.`); if (K.P.moon >= 195 && K.P.moon < 225) out.push('The Moon is on the burned path (15° Libra to 15° Scorpio).'); if (WC.dg(K.P.moon) >= 27) out.push('The Moon is in the last degrees of her sign: things are about to change.');
  if (sat === 1) out.push('Saturn is in the 1st house: the question seldom comes to good.'); if (sat === 7) out.push('Saturn is in the 7th house: the one who judges the chart may err.'); if (L1 !== 'sun' && sunD <= 8.5 && sunD > 17 / 60) out.push(`${nm(L1)}, lord of the Ascendant, is combust: the one who asks is overwhelmed or not heard.`);
  if (hr && !(hr === L1 || tri.includes(hr) || WXH_NATURE[hr] === WXH_NATURE[L1])) out.push(`${nm(hr)} rules the hour and does not agree with ${nm(L1)}, lord of the Ascendant.`);
  return { out, hr };
}
const wxPos = (id, t) => lonAt(ID_NAME[id], new Date(t));
const wxCtl = () => `<p class="tiny">The date and place in the controls are the moment and place of the chart. Press Now to cast it for this moment.</p>`;
function wxPerfHTML(R, a, b, tz, K) {
  const A = wxName(a), B = wxName(b), at = t => fdt(new Date(t), tz); if (R.same) return `<li>${A} rules both the asker and the matter: it is already in the asker\'s hands.</li>`;
  if (R.hit) { const rec = WC.receptions(K.P), m = rec.mutual.some(x => [x.a, x.b].includes(a) && [x.a, x.b].includes(b)), o = rec.guest.some(x => [x.host, x.guest].includes(a) && [x.host, x.guest].includes(b)), soft = ['conjunction', 'sextile', 'trine'].includes(R.hit.n);
    let t = `<li>${tag(R.inOrb ? 'joining' : 'wide, but joining', R.inOrb ? 'm' : '')} ${A} and ${B} meet by <strong>${R.hit.n}</strong> on ${at(R.hit.t)}, before either leaves its sign. ${soft ? 'That aspect brings it about with ease.' : R.hit.n === 'square' ? 'A square brings it about with effort' + (m || o ? ', helped by reception.' : '.') : 'An opposition brings it about and then regrets or undoes it' + (m || o ? ', softened by reception.' : '.')}${m ? ' They receive each other.' : o ? ' One receives the other.' : ''}</li>`;
    if (R.first.length) t += `<li>${tag('first in line', '')} Before that, ${R.first.slice(0, 2).map(x => `${wxName(x.g)} reaches ${wxName(x.to)} by ${x.n} on ${at(x.t)}`).join(', and ')}. The old rule calls this prohibition: another matter or person cuts in.</li>`; return t; }
  let t = `<li>${tag('no meeting', '')} ${A} and ${B} do not come to an exact aspect before one of them leaves its sign.</li>`; R.translation.forEach(x => { t += `<li>${tag('carried', 'm')} ${wxName(x.g)} leaves ${wxName(x.from)} and goes to ${wxName(x.to)} (exact ${at(x.fw.t)}), and so carries the light between them: a go-between can bring it about.</li>`; }); R.collection.forEach(x => { t += `<li>${tag('gathered', 'm')} Both come to ${wxName(x.g)}, a slower planet, who gathers their light: someone with more weight can bring it about.</li>`; }); return t;
}
wxAdd('wxhor', 'Horary', () => {
  const pl = place(), tz = tzOf(), t = +S.date, sys = WXH_SYS.some(x => x[0] === V5.wxHorSys) ? V5.wxHorSys : 'regiomontanus', K = wxCast(S.date, pl, sys), h0 = Math.min(12, Math.max(1, +V5.wxQ || 7)), L1 = WC.LORD[WC.sg(K.asc)], LQ = WC.LORD[WC.sg(K.cusps[h0 - 1])], ST = wxStrictures(K, S.date, pl, tz), o = { tri: 'lilly', bounds: 'ptolemaic' }, C = WC.condition(K.P, K.V, K.asc, K.mcBelow);
  const R = jyMemo('wxhor', [t, pl.lat, pl.lng, sys, h0].join('|'), () => ({ m: h0 === 1 ? null : WC.perfection(wxPos, L1, LQ, t), c: h0 === 1 || LQ === 'moon' || L1 === 'moon' ? null : WC.perfection(wxPos, 'moon', LQ, t), next: WC.G7.filter(g => g !== 'moon').flatMap(g => WC.meets(wxPos, 'moon', g, t, WC.signExit(wxPos, 'moon', t)).map(x => ({ g, ...x }))).sort((x, y) => x.t - y.t), last: WC.G7.filter(g => g !== 'moon').flatMap(g => WC.meets(wxPos, 'moon', g, t, t - 3 * 864e5).map(x => ({ g, ...x }))).sort((x, y) => y.t - x.t)[0] }));
  if (wxHorLast && wxHorLast.t === t && wxHorLast.lat === pl.lat && wxHorLast.lng === pl.lng && wxHorLast.h0 === h0) {
    if (wxHorLast.sys !== sys) wxHorSw = { from: wxHorLast.sys, to: sys };
  } else wxHorSw = null;
  wxHorLast = { sys, t, lat: pl.lat, lng: pl.lng, h0 };
  const diffHTML = wxHorSw && wxHorSw.to === sys ? wxHorDiff(S.date, pl, K, h0, wxHorSw.from, sys) : '';
  const guideHTML = `<ul class="clean small wxhor-guide">${WXH_SYS.map(([k, lab]) => `<li><strong>${esc(lab)}:</strong> ${esc(WXH_DESC[k])}</li>`).join('')}</ul>`;
  let h = `<p class="lead">A chart cast for the moment a question is asked and understood. The rising sign and its lord are the one who asks; the house of the matter and its lord are what is asked about; the Moon tells how it moves.</p>` + wxCtl() + `${wxTopicSel('wxtopic')}` + v5Chips('wxHorSys', WXH_SYS, 'Houses') + diffHTML + guideHTML + (K.fell ? v5Need('This house system fails at this latitude and moment, so whole signs stand in.') : '');
  h += `<p><strong>${fdt(S.date, tz)}</strong>. ${posShort(K.asc)} rises.</p><h4>Can it be judged?</h4>` + (ST.out.length ? `<ul class="clean">${ST.out.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="tiny">These are cautions, not refusals: Lilly himself judged charts that had them.</p>` : `<p>None of the old cautions stands in the way.${ST.hr ? ` ${wxName(ST.hr)} rules the hour and agrees with the Ascendant.` : ''}</p>`);
  const who = [[L1, 'the asker'], ...(h0 === 1 ? [] : [[LQ, `the matter (${ord(h0)} house, ${SIGNS[WC.sg(K.cusps[h0 - 1])]})`]]), ['moon', 'how it moves']];
  h += `<h4>Who stands for what</h4>` + table(['Planet', 'Where', 'How strong'], [...new Set(who.map(x => x[0]))].map(g => [g, who.filter(x => x[0] === g).map(x => x[1]).join(', and ')]).map(([g, w]) => { const D = WC.dignities(g, K.P[g], K.day, o), c = C[g], H = K.house(K.P[g]); return tr([`<strong>${wxName(g)}</strong><br><span class="tiny">${w}</span>`, `<span class="mono">${posShort(K.P[g])}</span><br><span class="tiny">${ord(H)} house</span>`, `${D.held.map(x => x[0]).join(', ')}<br><span class="tiny">${['angular', 'succedent', 'cadent'][(H - 1) % 3]}, ${c.motion}${c.sun && c.sun !== 'free' ? ', ' + c.sun : ''}</span>`]); }));
  h += h0 === 1 ? '<h4>Does it come about?</h4><p>A question about the asker alone needs no second planet. Read the lord of the Ascendant\'s strength above, and what the Moon goes to next.</p>' : `<h4>Does it come about?</h4><ul class="clean">${wxPerfHTML(R.m, L1, LQ, tz, K)}${R.c ? wxPerfHTML(R.c, 'moon', LQ, tz, K) : ''}</ul>`;
  h += `<h4>The Moon\'s road</h4><p>${R.last ? `She last left ${wxName(R.last.g)} by ${R.last.n}. ` : ''}${R.next.length ? `Next she meets ${R.next.slice(0, 5).map(x => `${wxName(x.g)} by ${x.n} (${fdt(new Date(x.t), tz)})`).join(', then ')}.` : 'She meets no planet before leaving her sign.'}</p>`;
  h += `<h4>The whole chart</h4>` + table(['Planet', 'Place', 'House'], WC.G7.map(g => tr([`<strong>${wxName(g)}</strong>${K.V[g] < 0 ? ' ℞' : ''}`, `<span class="mono">${posShort(K.P[g])}</span>`, ord(K.house(K.P[g]))]))) + `<p class="tiny">House cusps: ${K.cusps.map((c, i) => `${ord(i + 1)} ${posShort(c)}`).join(' · ')}</p>`;
  h += GUESS_S('wxhor', 'Seven planets, tropical zodiac, Lilly\'s dignities and Ptolemaic bounds. Two planets are in orb within half the sum of their orbs (Sun 15°, Moon 12°, Mercury, Venus and Mars 7°, Jupiter and Saturn 9°). ¶Meetings and houses¶A meeting counts when it is exact before either planet leaves the sign it is in, stations included. The Moon is carrying light when she left one planet within a day and a half and joins the other. A planet within 5° before a cusp is still counted in the house it stands in. The panel lists the testimony; the judgment is left to the reader.');
  return box('Horary', h);
});
// ----- election: every half hour of two weeks, scored by plain rules -----
function wxElect(h0, t0, pl) {
  const DAY = 864e5, N = 14 * 48, obl = E.obliq(new Date(t0)) * Math.PI / 180, T = i => t0 + i * DAY / 48, coarse = Object.fromEntries(WC.G7.filter(g => g !== 'moon').map(g => [g, [...Array(16)].map((_, k) => wxPos(g, t0 + k * DAY))])), moonAt = [...Array(14 * 8 + 2)].map((_, k) => wxPos('moon', t0 + k * DAY / 8)), lin = (A, x) => { const k = Math.floor(x), a = A[k]; return E.norm(a + WC.wrap(A[k + 1] - a) * (x - k)); }, voids = moonVoids(t0 - DAY, t0 + 15 * DAY), out = [];
  const EASY = ['conjunction', 'sextile', 'trine'], moonNext = {}; const next = t => { const s = Math.floor(t / (DAY / 8)); return moonNext[s] ??= WC.G7.filter(g => g !== 'moon').flatMap(g => { const m = WC.meets(wxPos, 'moon', g, s * DAY / 8, WC.signExit(wxPos, 'moon', s * DAY / 8)); return m.map(x => ({ g, ...x })); }).sort((a, b) => a.t - b.t); };
  for (let i = 0; i < N; i++) {
    const t = T(i), P = { moon: lin(moonAt, i / 6) }, V = {}; for (const g in coarse) { P[g] = lin(coarse[g], i / 48); V[g] = WC.wrap(coarse[g][Math.floor(i / 48) + 1] - coarse[g][Math.floor(i / 48)]); } V.moon = 13;
    const tm = E.time(new Date(t)), asc = E.houseCusps(tm, pl.lat, pl.lng, 'equal')[0], mc = E.houseCusps(tm, pl.lat, pl.lng, 'porphyry')[9], L1 = WC.LORD[WC.sg(asc)], hs = (WC.sg(asc) + h0 - 1) % 12, LQ = WC.LORD[hs], day = E.risen(P.sun, asc, E.mcBelow(mc, pl.lat, obl)), why = [], add = (n, w) => why.push([n, w]);
    if (voids.some(v => t >= v.a && t < v.b)) add(-4, 'the Moon is void of course'); else { const nx = next(t).find(x => x.t > t); if (nx) { if (['venus', 'jupiter'].includes(nx.g)) add(EASY.includes(nx.n) ? 3 : 1, `the Moon goes next to ${nm(nx.g)} by ${nx.n}`); if (['mars', 'saturn'].includes(nx.g)) add(EASY.slice(1).includes(nx.n) ? 0 : -3, `the Moon goes next to ${nm(nx.g)} by ${nx.n}`); } }
    if (E.norm(P.moon - P.sun) < 180) add(1, 'the Moon is waxing'); if (P.moon >= 195 && P.moon < 225) add(-2, 'the Moon is on the burned path'); if (E.sep(P.moon, P.sun) < 12) add(-3, 'the Moon is hidden by the Sun');
    for (const [g, w] of [[L1, 'lord of the Ascendant'], ...(LQ !== L1 ? [[LQ, `lord of the ${ord(h0)}`]] : [])]) { if (g !== 'moon') { if (V[g] < 0) add(-3, `${nm(g)}, ${w}, is retrograde`); const s = E.sep(P[g], P.sun); if (g !== 'sun' && s <= 8.5 && s > 17 / 60) add(-3, `${nm(g)}, ${w}, is combust`); } const sc = WC.dignities(g, P[g], day, { tri: 'dorothean', bounds: 'egyptian' }).held.filter(x => x[1] >= 3); if (sc.length) add(2, `${nm(g)}, ${w}, has dignity by ${sc[0][0]}`); const H = WC.m12(WC.sg(P[g]) - WC.sg(asc)) + 1; if ([1, 4, 7, 10].includes(H)) add(2, `${nm(g)}, ${w}, is in an angular sign`); if ([6, 8, 12].includes(H)) add(-1, `${nm(g)}, ${w}, is in the ${ord(H)}`); }
    for (const [g, n] of [['venus', 3], ['jupiter', 3], ['mars', -4], ['saturn', -4]]) for (const [l, w] of [[asc, 'rises'], [mc, 'stands on the Midheaven'], [E.norm(asc + 180), 'sets']]) if (E.sep(P[g], l) <= 6) add(w === 'sets' ? Math.sign(n) * 2 : n, `${nm(g)} ${w}`);
    for (const [g, n] of [['venus', 1], ['jupiter', 1], ['mars', -2], ['saturn', -2]]) if (h0 !== 1 && WC.sg(P[g]) === hs) add(n, `${nm(g)} is in the ${ord(h0)}`);
    out.push({ t, asc, s: why.reduce((a, x) => a + x[0], 0), why: why.filter(x => x[0]).sort((a, b) => b[0] - a[0]) });
  }
  const pick = []; out.slice().sort((a, b) => b.s - a.s || a.t - b.t).forEach(x => { if (pick.length < 8 && pick.every(p => Math.abs(p.t - x.t) >= 3 * 36e5)) pick.push(x); }); return { pick, now: out[0] };
}
wxAdd('wxelect', 'Choosing a moment', () => {
  const pl = place(), tz = tzOf(), h0 = Math.min(12, Math.max(1, +V5.wxQ || 7)), t0 = Math.ceil(listDate().getTime() / 18e5) * 18e5, R = jyMemo('wxelect', [t0, pl.lat, pl.lng, h0].join('|'), () => wxElect(h0, t0, pl)), why = x => x.why.map(([n, w]) => `<span class="mono tiny">${n > 0 ? '+' : '−'}${Math.abs(n)}</span> ${esc(w)}`).join('<br>');
  let h = `<p class="lead">The question turned round: when is a good moment to begin? Every half hour of the two weeks after the chosen date is weighed by the old rules of election. A press on a row\'s button moves the date, but the list keeps its start.</p>` + wxCtl() + `${wxTopicSel('wxtopic')}`;
  h += `<h4>The eight best moments, at least three hours apart</h4>` + table(['When', 'Why'], R.pick.map(x => tr([`<strong>${fdt(new Date(x.t), tz)}</strong><br><span class="tiny">${posShort(x.asc)} rises<br>${x.s > 0 ? '+' : ''}${x.s} in all</span><br>${dayBtn(x.t, tz)}`, why(x)]))) + `<p class="small">For comparison, the first half hour of the stretch has ${R.now.s > 0 ? '+' : ''}${R.now.s}${R.now.why.length ? ': ' + R.now.why.map(x => esc(x[1])).join('; ') : ''}.</p>`;
  h += GUESS_S('wxelect', 'What counts comes from Dorotheus and the later election books: a Moon who is not void, burned or hidden and who goes to a benefic; lords of the Ascendant and of the matter direct, clear of the Sun, dignified and angular; Venus or Jupiter on an angle, and Mars and Saturn off them. ¶Points and limits¶The points for each are this tool\'s own. Houses are whole signs, angles count within 6°, and the birth chart is not consulted: a moment that is good in the sky can still sit badly with a person\'s own chart, so set it beside the Transits layer.');
  return box('Choosing a moment', h);
});
