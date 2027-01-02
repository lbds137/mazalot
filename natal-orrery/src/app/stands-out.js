// ---------- What stands out: up to five things about the birth chart, at the top of Summary ----------
// Five fixed rules, printed in the box, always in the same order. A rule that finds nothing adds no line. Which rules there are is this
// page's own choice. The signs are tropical while Western is on, and sidereal while only Vedic is.
const OUT_TEN = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'], OUT_SLOW = ['uranus', 'neptune', 'pluto'], OUT_QUICK = OUT_TEN.slice(0, 5);
const OUT_ASP = ['Conjunction', 'Sextile', 'Square', 'Trine', 'Opposition'];
const OUT_ANGLES = [['asc', 0, 'Ascendant', 'the body, the self and how you begin'], ['mc', 0, 'Midheaven', 'career, reputation and the visible aim'], ['asc', 180, 'Descendant', 'partners and the open other'], ['mc', 180, 'IC, the lowest point', 'home, roots and the inner floor']];
const OUT_DIGN = { own: ['in its own sign', 'A planet in its own sign acts by its own means, like someone at home.'], both: ['exalted, and its own sign'], exalted: ['exalted', 'An exalted planet is received like an honoured guest.'], detriment: ['in detriment', 'A planet in detriment is across from its own sign, and has to work by means that are not its own.'], fall: ['in fall', 'A planet in fall is across from its exaltation, and finds it harder to be heard.'] };
const outZodiac = f => (f === 'sid' ? 'sidereal' : 'tropical'), outSign = l => Math.floor(E.norm(l) / 30), outFrame = () => (!sysOn('west') && sysOn('vedic') ? 'sid' : 'trop');
// Without a birth time the planets can stand anywhere on the day's path (the Moon's is about 13 degrees long): the two ends of the civil day
const dayEnds = (date, tz) => { const h = parts(date, tz); return [0, 1].map(n => zonedToUtc(+h.year, +h.month, +h.day + n, 0, 0, tz)); }; // both midnights: a day the clocks change is not 24 hours
const outDay = () => dayEnds(BIRTH.date, PLACES.birth.tz);
// The values f takes on an untimed birth day, in order. Its two ends and middle are enough for the Sun and Moon: neither goes back, and no sign, star or tithi is passed in under 12 hours.
const noonVals = (f, date = BIRTH.date, tz = PLACES.birth.tz) => { const [a, b] = dayEnds(date, tz); return [...new Set([+a, (+a + +b) / 2, b - 6e4].map(t => f(new Date(t))))]; };
const signAt = (name, sid) => d => SIGNS[outSign(lonAt(name, d, sid))];
const starAt = d => E.nak(lonAt('Moon', d, true)).name;
// one entry a star, at its middle
const starsNow = (date, tz) => noonVals(d => E.nak(lonAt('Moon', d, true)).i, date, tz).map(i => E.nak((i + 0.5) * 40 / 3));
// The points at every hour of a birth day, as sidereal longitudes under their ids. What holds for under an hour is missed.
const daySky = (date = BIRTH.date, tz = PLACES.birth.tz) => jyMemo('daysky', [+date, tz, S.ay].join('|'), () => {
  const [a, b] = dayEnds(date, tz);
  return [...Array(25)].map((_, i) => {
    const ch = E.chart(new Date(Math.min(+a + (b - a) * i / 24, b - 6e4)), 0, 0), N = {};
    for (const k in ch.pts) { const id = ENGINE_ID[k]; if (id) N[id] = { sid: E.norm(ch.pts[k].lon - ch.ayanamsa), trop: ch.pts[k].lon }; }
    N.snode_mean = { sid: E.norm(ch.pts['Other Node'].lon + 180 - ch.ayanamsa), trop: E.norm(ch.pts['Other Node'].lon + 180) };
    return N;
  });
});
// whose day is asked about: the active chart's, or a bundle's (a partner)
const ownDay = () => ({ tu: tu(), date: BIRTH.date, tz: PLACES.birth.tz });
const dayOf = b => ({ tu: b.tu, date: b.date, tz: b.rec.tz });
// Without a birth time, whether this point's sign in the nth division differs across the day (n = 1 is the sign itself)
const signOpen = (id, n, who = ownDay()) => who.tu && jyMemo('dayvarga', [n, +who.date, who.tz, S.ay, n === 32 ? d32Dir() : ''].join('|'), () => {
  const sky = daySky(who.date, who.tz);
  return new Set(Object.keys(sky[0]).filter(k => new Set(sky.map(N => E.varga(N[k].sid, n).sign)).size > 1));
}).has(id);
// The Moon's sign in a division is never known without a time: a navamsha is 3°20′ of the 13° it covers that day. Signs themselves are the noon warning's to name.
const vargaOpen = (id, n, who = ownDay()) => n > 1 && who.tu && (id === 'moon' || signOpen(id, n, who));
// how far the Moon may stand from its noon place on an untimed birth day, in degrees. Measured from mid-day, which is noon except when the clocks changed.
const moonHalf = (date, tz) => { const v = noonVals(d => lonAt('Moon', d, false), date, tz); return Math.max(...v.map(l => E.sep(l, v[Math.floor(v.length / 2)]))); };
// A composite Moon (not a Davison one) is the mean of its people's, so each untimed one moves it: the stars it may stand in, how far from
// its noon place, and whether it may turn to the far side of the wheel
function jointMoon(L, p) {
  const people = [{ tu: tu(), date: BIRTH.date, tz: PLACES.birth.tz, lon: NAT.moon.trop }, ...L.joint.map(b => ({ tu: b.tu, date: b.date, tz: b.rec.tz, lon: b.nat.moon.trop }))];
  const paths = people.map(x => (x.tu ? noonVals(d => lonAt('Moon', d, false), x.date, x.tz) : [x.lon]));
  // three samples a person is 3 to the power of the people, so the means are kept between renders
  const mids = jyMemo('jointmoon', JSON.stringify(paths), () => paths.reduce((all, path) => all.flatMap(h => path.map(l => [...h, l])), [[]]).map(c => circleMean(c).lon));
  const off = mids.map(m => E.sep(m, p.trop));
  return { stars: [...new Set([p.trop, ...mids].map(m => E.nak(E.norm(m - L.ay)).i))].map(i => E.nak((i + 0.5) * 40 / 3)), half: Math.max(0, ...off.filter(o => o <= 90)), flips: off.some(o => o > 90) };
}
const tithiAt = d => E.moonPhase(d).tithi;
// The warning over every panel of a chart without a birth time: what the noon guess may have wrong on that day. A planet that goes back and returns within the day is not caught.
function noonNote(who, date, tz) {
  // both zodiacs whatever systems are on: the Inspector and Positions show signs and stars of both
  // every render asks, so what was found is kept; names are put on afterwards, since the lens changes them
  const { moved, others } = jyMemo('noon', [+date, tz, S.ay].join('|'), () => {
    // signs are named in both zodiacs from three samples; signOpen asks the sidereal divisions at every hour
    const of = f => noonVals(f, date, tz), moved = [], frames = [[false, 'tropical'], [true, 'sidereal']];
    for (const [sid, z] of frames) { const s = of(signAt('Moon', sid)); if (s.length > 1) moved.push(`${z} sign ${s.join(' or ')}`); }
    const n = of(starAt), t = of(tithiAt); if (n.length > 1) moved.push(`star ${n.join(' or ')}`); if (t.length > 1) moved.push(`tithi ${t.join(' or ')}`);
    return { moved, others: OUT_TEN.filter(id => id !== 'moon').flatMap(id => frames.map(([sid, z]) => ({ id, z, s: of(signAt(cap(id), sid)) }))).filter(x => x.s.length > 1) };
  });
  const also = others.map(x => `${esc(nm(x.id))} in ${x.s.join(' or ')} (${x.z})`);
  const ak = sysOn('vedic') ? karakaSlots(+V5.karakas, { date, tz, tu: true })[0] : [];
  return `<p class="note noonnote" role="note"><strong>No birth time${who ? ` for ${who}` : ''}.</strong> Places are those of noon. ${moved.length ? `The Moon changed during that day: ${moved.join('; ')}. What is read from these may differ at the true birth time.` : "The Moon's signs, star and tithi did not change that day."}${also.length ? ` Also changed sign: ${andList(also)}.` : ''}${ak.length > 1 ? ` The soul planet (atmakaraka) may be ${esc(orList(ak))}.` : ''} Exact degrees and the star's pada are not known.</p>`;
}
// A group Davison stands at the mean longitude of the birthplaces, which alone sets its rising sign and houses. A pair's is the midpoint of the shorter way.
function davisonNote() {
  if (S.layer !== 'davison') return '';
  const L = layer();
  if (!L.joint || !L.cusps) return '';
  const say = why => `<p class="note davnote" role="note"><strong>Birthplaces far apart.</strong> ${why} This Davison chart takes its rising sign, Midheaven, houses and lots from that longitude, so read little from them.</p>`;
  if (L.joint.length > 1) return L.lngAgree < AGREE_LOW ? say('They stand too far apart round the globe for their average longitude to mean much.') : '';
  return E.sep(BIRTH.lng, L.partner.rec.lng) > 175 ? say('They are nearly on opposite sides of the globe, so the midpoint longitude could as well be on the other side.') : '';
}
function noonNotes() {
  const PB = S.tab === 'synastry' || REL_LAYERS.includes(S.layer) || (inPlaces() && QUARTER === 'together') ? partnerBundle() : null;
  const others = layerBundles(PB, S.layer);
  return davisonNote() + (tu() ? noonNote('', BIRTH.date, PLACES.birth.tz) : '') + others.map((b, i) => b.tu ? noonNote(esc(chartName(b.rec, 'Chart ' + 'BCDEFGH'[i])), b.date, b.rec.tz) : '').join('');
}
const outSignSure = (id, f) => !tu() || noonVals(d => outSign(lonAt(cap(id), d, f === 'sid'))).length === 1;
function outDignity(id, sign, vedic) { // Vedic astrology has no detriment, and calls the fall debility
  if (!(id in EXALT)) return ''; if (EXALT[id] === sign) return RULER[sign] === id ? 'both' : 'exalted'; /* Mercury in Virgo is both */ if (RULER[sign] === id) return 'own'; if ((EXALT[id] + 6) % 12 === sign) return 'fall'; return !vedic && RULER[(sign + 6) % 12] === id ? 'detriment' : '';
}
const outIds = f => (f === 'sid' ? OUT_TEN.filter(id => GRAHA.includes(id)) : OUT_TEN); // with only Vedic on, the seven planets Jyotish counts
const outAngle = f => {
  if (tu()) return null;
  const near = outIds(f).flatMap(id => OUT_ANGLES.map(([a, add, name, says]) => ({ id, name, says, orb: E.sep(NAT[id].trop, E.norm(NAT[a].trop + add)) }))).filter(x => x.orb <= 1).sort((a, b) => a.orb - b.orb);
  if (!near.length) return null; const x = near[0], more = near.slice(1);
  return { head: `${nm(x.id)} on the ${x.name}, ${orbFmt(x.orb)} away`, says: `A planet this close to an angle is read as strong and easy to see. Here ${PL(x.id)[0]} meets ${x.says}.${more.length ? ` Also within 1°: ${andList(more.map(y => `${nm(y.id)} on the ${y.name}`))}.` : ''}` };
};
const OUT_DEG = { Conjunction: 0, Sextile: 60, Square: 90, Trine: 120, Opposition: 180 };
const outPair = (p, q) => !(tu() && (p === 'moon' || q === 'moon')) && !(OUT_SLOW.includes(p) && OUT_SLOW.includes(q));
// Without a birth time: does no other pair come closer to exact at any hour of the day? Sampled hourly, and signs at the two ends of the day (outSignSure), so a change shorter than that is missed
function outAllDay(a) {
  const [from, to] = outDay().map(Number), ids = OUT_TEN.filter(id => id !== 'moon');
  for (let h = from; h < to + 36e5; h += 36e5) {
    const t = Math.min(h, to), degs = Object.entries(OUT_DEG).filter(([n]) => ORBS[n].on).map(([, d]) => d);
    const L = Object.fromEntries(ids.map(id => [id, lonAt(cap(id), new Date(t))])), own = Math.abs(E.sep(L[a.p1], L[a.p2]) - OUT_DEG[a.type]);
    const lum = [a.p1, a.p2].includes('sun') && ASP_MAJOR.includes(a.type) ? ORBS.lum : 0; // the Moon is never in a pair here
    if (own > ORBS[a.type].orb + lum) return false; // and it has to be an aspect at all at that hour
    const beats = (p, q) => outPair(p, q) && !([p, q].includes(a.p1) && [p, q].includes(a.p2)) && degs.some(d => Math.abs(E.sep(L[p], L[q]) - d) < own);
    if (ids.some((p, i) => ids.slice(i + 1).some(q => beats(p, q)))) return false;
  }
  return true;
}
const outAspect = f => {
  if (f === 'sid' || !sysOn('west')) return null; // a degree-orb aspect is Western technique
  const a = NATAL_ASPECTS.find(x => OUT_ASP.includes(x.type) && OUT_TEN.includes(x.p1) && OUT_TEN.includes(x.p2) && outPair(x.p1, x.p2));
  if (!a || (tu() && !outAllDay(a))) return null;
  return { head: `${nm(a.p1)} ${ASPN[a.type]} ${nm(a.p2)}${tu() ? '' : `, ${orbFmt(a.orbVal)} from exact`}`, says: `The closer an aspect is to exact, the more plainly it is read. ${cap(PL(a.p1)[1])} and ${PL(a.p2)[1]} ${aspSays(a.type)}.` };
};
const outDignities = f => {
  const vedic = f === 'sid', by = {}; if (!sysOn('west') && !vedic) return null;
  GRAHA.filter(id => outSignSure(id, f)).forEach(id => { const s = outSign(NAT[id][f]), d = outDignity(id, s, vedic); if (d) (by[d] = by[d] || []).push(`${nm(id)} in ${SIGNS[s]}`); });
  const has = Object.keys(OUT_DIGN).filter(k => by[k]), word = k => (by[k].length > 1 ? 'each ' : '') + (vedic && k === 'fall' ? 'debilitated' : OUT_DIGN[k][0]);
  const said = [...new Set(has.flatMap(k => (k === 'both' ? ['own', 'exalted'] : [k])))]; // each sentence once, when a planet is both
  return has.length ? { head: `${has.map(k => `${andList(by[k])}, ${word(k)}`).join('; ')} (${outZodiac(f)} signs)`, says: said.map(k => (vedic && k === 'fall' ? 'A debilitated planet is across from its exaltation, and finds it harder to be heard.' : OUT_DIGN[k][1])).join(' ') } : null;
};
// Not the stellium of figures.js: this one needs a planet Mars or quicker, and counts the seven with only Vedic on
const outGathered = f => {
  const by = {}; outIds(f).filter(id => outSignSure(id, f)).forEach(id => { const s = outSign(NAT[id][f]); (by[s] = by[s] || []).push(id); });
  const L = Object.entries(by).filter(([, ids]) => ids.length > 2 && ids.some(id => OUT_QUICK.includes(id))).sort((a, b) => b[1].length - a[1].length || a[0] - b[0]);
  return L.length ? { head: `${L.map(([s, ids]) => `${andList(ids.map(nm))} in ${SIGNS[s]}`).join('; ')} (${outZodiac(f)} signs)`, says: `Planets gathered in one sign give that sign more weight in the chart. ${L.map(([s]) => `${SIGNS[s]} works ${(MN().sign || [])[s] || ''}.`).join(' ')}` } : null;
};
// Vimshottari main period across the two ends of an untimed birth day (anchored at BIRTH.date).
function untimedMd(date = S.date) {
  const [a, b] = outDay().map(d => E.vimshottari(BIRTH.date, lonAt('Moon', d, true)).find(m => date >= m.start && date < m.end));
  if (!a || !b) return { status: 'none' };
  return a.lord === b.lord ? { status: 'hold', md: a, lord: a.lord } : { status: 'shift', lords: [a.lord, b.lord] };
}
const outPeriod = () => {
  if (sysOn('vedic')) {
    let md = currentDasha(S.date).md;
    if (tu()) { const u = untimedMd(S.date); md = u.status === 'hold' ? u.md : null; }
    if (!md) return null;
    const id = { Rahu: 'node_true', Ketu: 'snode_true' }[md.lord] || md.lord.toLowerCase();
    return { head: `${md.lord} mahadasha (main period)${tu() ? '' : `, until ${fdate(md.end)}`}`, says: `The Vimshottari count divides a life among nine rulers, and this one sets the theme of these years: ${PL(id)[0]}.${tu() ? ' Its dates need the birth time.' : ''}`, go: tu() ? null : [['data-tab', 'timing'], ['data-tgroup', 'periods']] }; // untimed, the box it would open asks for the birth time
  }
  if (!sysOn('west', 'adv') || tu()) return null;
  const md = currentFirdar(S.date).md; if (!md) return null; const lord = String(md.lord), id = /north|rahu/i.test(lord) ? 'node_true' : /south|ketu/i.test(lord) ? 'snode_true' : lord.toLowerCase();
  return { head: `Firdar of ${lord} (main period), until ${fdate(md.end)}`, says: `The Persian firdaria divide a life among the planets, and this one sets the theme of these years: ${PL(id)[0]}.`, go: [['data-tab', 'timing'], ['data-tgroup', 'wperiods']] };
};
const OUT_RULES = [
  { k: 'angle', label: 'On an angle', to: 'Positions', find: outAngle, go: [['data-tab', 'positions']] },
  { k: 'aspect', label: 'Closest aspect', to: 'Aspects', find: outAspect, go: [['data-tab', 'aspects']] },
  { k: 'dignity', label: 'At home or far from it', to: 'Dignities', find: outDignities, go: [['data-tab', 'western'], ['data-v5', 'wxSub:wxdign']] },
  { k: 'gathered', label: 'Gathered in one sign', to: 'Positions', find: outGathered, go: [['data-tab', 'positions']] },
  { k: 'period', label: 'Running now', to: 'Timing', find: outPeriod, go: [['data-tab', 'timing'], ['data-tgroup', 'periods']] }
];
const standsOut = (f = outFrame()) => OUT_RULES.map(r => { const x = r.find(f); if (!x) return x; const to = r.k === 'dignity' && f === 'sid' ? { to: 'Positions', go: [['data-tab', 'positions']] } : {}; return { ...r, ...x, ...to }; }).filter(Boolean);
const standsOutSafe = () => { try { return standsOutBox(); } catch (e) { console.error(e); return ''; } }; // a fault in the box must not take Summary down
function standsOutBox() {
  const f = outFrame(), L = standsOut(f), sid = f === 'sid', moved = tu() ? outIds(f).filter(id => !outSignSure(id, f)).map(nm) : [];
  const rule = [sid ? 'one of the seven visible planets within 1° of an angle, which needs a birth time' : 'a planet within 1° of an angle, which needs a birth time', sid ? 'no closest aspect while only Vedic is on: Jyotish does not read aspects by degrees from exact' : !sysOn('west') ? 'no closest aspect while Western is off' : 'the closest of the five major aspects between two planets, of those the orb settings show, leaving out those among Uranus, Neptune and Pluto, which everyone born in the same years has', sid ? 'a planet in its own sign, exalted or debilitated' : 'a planet in its own sign, exalted, in detriment or in fall', sid ? 'three or more of the seven visible planets in one sign, one of them Mars or quicker' : 'three or more planets in one sign, one of them Mars or quicker', 'the long period running on the date of the wheel: Vimshottari with Vedic on, otherwise the firdaria with Western at Advanced'];
  return box('What stands out', `<p class="lead">A place to start: up to five things about this chart, picked by fixed rules. <span class="interptag">this tool's selection</span></p>${tu() ? `<p class="note" role="note">Without a birth time there are no angles, ${sysOn('west') ? 'the closest aspect shows only if one pair stays closest all day (the Moon left out), with no distance, ' : ''}${moved.length ? `${andList(moved)} changed sign that day and ${moved.length > 1 ? 'are' : 'is'} left out of the signs, ` : ''}${sysOn('vedic') ? 'and the period shows only if every hour of the day gives the same one, with no end date' : 'and no period shows, because the firdaria need a birth time'}.</p>` : ''}<ul class="sumlist outlist">${L.map(x => `<li class="sumline" data-outrule="${x.k}"><span class="sumpanel">${esc(x.label)}</span><strong>${esc(x.head)}</strong><br>${esc(x.says)} ${x.go ? `<button type="button" class="linkbtn" data-outgo="${x.k}" aria-label="${esc(`${x.label}: open ${x.to}`)}">Open ${esc(x.to)}</button>` : ''}</li>`).join('') || '<li class="empty">None of the rules finds anything in this chart. That says nothing against it.</li>'}</ul><details class="outrules"><summary>The rules</summary><ul class="clean">${rule.map(t => `<li>${cap(t)}.</li>`).join('')}</ul><p class="tiny muted">The choice of rules is this page's own, and other astrologers would choose others. Their order is fixed: it does not say which matters most. Signs are ${sid ? 'sidereal, because Western is off' : 'tropical'}.</p></details>`, 'outbox');
}
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-outgo]'), x = b && standsOut().find(r => r.k === b.dataset.outgo); if (!x) return; if (x.to === 'Positions' || x.to === 'Aspects') { S.layer = outFrame() === 'sid' ? 'sidereal' : 'tropical'; S.sel = null; } findGo({ go: x.go }); }); // the table has to be the natal one in the line's own zodiac
