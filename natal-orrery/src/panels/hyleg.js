// ---------- Hyleg & kadkhuda: the length-of-life arithmetic of Ptolemy III.10, Dorotheus III, Valens III and Lilly CA, shown as arithmetic only ----------
const HY_MIN = { sun: 19, moon: 25, mercury: 20, venus: 8, mars: 15, jupiter: 12, saturn: 30 }; // Valens III.14
const HY_MEAN = { sun: 64, moon: 67, mercury: 48, venus: 46, mars: 42, jupiter: 49, saturn: 45 }; // Valens III.15
const HY_MAX = { sun: 120, moon: 108, mercury: 76, venus: 84, mars: 66, jupiter: 79, saturn: 57 }; // Valens IV.6
const HY_LILLY = { sun: [1460, 120, 69, 19], moon: ['320 or 321', 108, '66 or 66½', 25], mercury: [450, 76, 48, 20], venus: [151, 82, 45, 8], mars: [264, 66, 40, 15], jupiter: [428, 79, 45, 12], saturn: [465, 57, '43½', 30] }; // Lilly, Christian Astrology ch. CIV
const hyYr = y => { const s = y < 0 ? '−' : ''; y = Math.abs(y); let v = Math.floor(y), m = Math.floor((y - v) * 12), d = Math.round(((y - v) * 12 - m) * 30); if (d >= 30) { d -= 30; m += 1; } if (m >= 12) { m -= 12; v += 1; } return `${s}${v ? v + 'y ' : ''}${m ? m + 'm ' : ''}${d ? d + 'd' : ''}`.trim() || '0y'; };
// Valens III.3's deduction: maximum years less a twelfth of that span per temporal hour (15°) of distance from the nearest angle. His own example: Mercury's 76 maximum, 35° from the ascendent, leaves 61y 2m 20d.
const hySpan = (mx, dist) => mx - mx / 12 * (dist / 15);
const hyD = x => x * Math.PI / 180, hyR = x => x * 180 / Math.PI;
const hyOblq = (() => { let d = null, v = 0; return () => (d === BIRTH.date ? v : (d = BIRTH.date, v = E.obliq(BIRTH.date))); })(); // the chart's own true obliquity, not the mean one; one e_tilt per birth date, not per call
const hyRA = l => { const t = hyD(E.norm(l)); return hyR(Math.atan2(Math.sin(t) * Math.cos(hyD(hyOblq())), Math.cos(t))); };
const hyDec = l => hyR(Math.asin(Math.sin(hyD(E.norm(l))) * Math.sin(hyD(hyOblq()))));
// oblique ascension of an ecliptic degree at the birth latitude; degrees that never rise there are clamped
const hyOA = l => E.norm(hyRA(l) - hyR(Math.asin(Math.max(-1, Math.min(1, Math.tan(hyD(BIRTH.lat)) * Math.tan(hyD(hyDec(l))))))));
// the ecliptic degree that rises while a given degree is on the mid-heaven; beyond the polar circles some degrees never rise, and there hyOA is only a limit
const hyRiseAt = mc => E.ascendant(hyRA(mc), BIRTH.lat, mc, hyD(hyOblq()));
const hySign = l => Math.floor(E.norm(l) / 30), hyDeg = l => E.norm(l) % 30;
// the term and triplicity tables cover every sign today; the guards are for a future partial table, and a null keeps the walk's candidate list intact instead of throwing
const hyTerm = l => { const t = EGYPT_TERMS[hySign(l)]; return t ? t.find(x => hyDeg(l) < x[1])[0] : null; };
const hyTri = (l, day) => { const t = ALM_TRI[hySign(l) % 4]; return t ? t[day ? 0 : 1] : null; }, hyFace = l => ALM_FACE[(hySign(l) * 3 + Math.floor(hyDeg(l) / 10)) % 7];
// Ptolemy's five prorogative places (III.10): the horoscope's twelfth-part from 5° above the horizon up to the 25° that remains, then the whole signs in sextile dexter (the 11th), quartile (the 10th), trine (the 9th) and opposition (the 7th)
const hyPlace = (l, asc) => {
  const rel = ((E.norm(l) - E.norm(asc)) % 360 + 360) % 360, ascS = hySign(asc);
  if (rel <= 25 || rel >= 355) return { p: 1, name: 'the horoscope, 5° above the horizon to the 25° that remains' };
  const off = ((hySign(l) - ascS) % 12 + 12) % 12;
  if (off === 9) return { p: 0, name: 'the mid-heaven' };
  if (off === 10) return { p: 2, name: 'the eleventh place, the Good Daemon' };
  if (off === 6) return { p: 3, name: 'the occident' };
  if (off === 8) return { p: 4, name: 'the ninth place, the God' };
  return { p: 99, name: E.houseOf(l, NAT_CUSPS) >= 7 ? 'above the earth, outside the five places (the 8th and 12th are excluded)' : 'below the earth, outside the horoscope’s own degrees' };
};
// Dorotheus's "the ascendent in the degrees above the earth" (III.2): the risen part of the rising sign, the degrees the ascendent has already carried over the horizon
const doRisen = (l, asc) => hySign(l) === hySign(asc) && ((E.norm(asc) - E.norm(l)) % 360 + 360) % 360 <= 30;
// classical configuration between two longitudes, whole signs: same sign, sextile, quartile, trine or opposition
const hyConfig = (a, b) => [0, 2, 3, 4, 6, 8, 9, 10].includes(((hySign(a) - hySign(b)) % 12 + 12) % 12);
const HY_ASP = d => ({ 0: 'present with it', 2: 'from sextile', 3: 'from quartile', 4: 'from trine', 6: 'from opposition', 8: 'from trine', 9: 'from quartile', 10: 'from sextile' })[((d % 12) + 12) % 12];
// Ptolemy's five modes of domination (III.2), counted over a point
const hyDom = (g, lon, day) => { const s = hySign(lon), out = []; if (RULER[s] === g) out.push('house'); if (EXALT[g] === s) out.push('exaltation'); if (hyTerm(lon) === g) out.push('term'); if (hyTri(lon, day) === g) out.push('trigon'); if (hyConfig(NAT[g].trop, lon)) out.push('phase or aspect'); return out; };
function hylegCalc() {
  return jyMemo('hyleg', '', () => {
    const day = dayBirth(), sy = E.prenatalSyzygy(BIRTH.date) || null; // the search can come up empty, so every use below guards
    const asc = NAT.asc.trop, mc = NAT.mc.trop, ascS = hySign(asc), fort = NAT.lot_fortune.trop;
    // the preceding conjunction (day) and full moon (night): the prenatal-syzygy search's own quarter walk carries the last new moon and the last full moon before birth
    const conjLon = sy && sy.lastNew ? sy.lastNew.lon : null, fullLon = sy && sy.lastFull ? sy.lastFull.lon : null, syzNew = !sy || !sy.full;
    // Dorotheus (III.2): a candidate needs a witnessing lord — of its term, then its triplicity, house, exaltation or face — beholding it
    const witnesses = lon => {
      const cand = [[hyTerm(lon), 'the lord of its term'], [hyTri(lon, day), 'the lord of its triplicity'], [RULER[hySign(lon)], 'the lord of its house']];
      Object.keys(EXALT).forEach(g => { if (EXALT[g] === hySign(lon)) cand.push([g, 'the lord of its exaltation']); });
      cand.push([hyFace(lon), 'the lord of its face']);
      return cand.map(([g, why]) => ({ g, why, ok: !!g && hyConfig(NAT[g].trop, lon), from: g ? HY_ASP(hySign(NAT[g].trop) - hySign(lon)) : '' }));
    };
    // Ptolemy: relations of domination of a planet over three points — the sect light, the preceding conjunction (day) or full moon (night), and the horoscope (day) or Fortune (night); the dominating planet is one of the five, the two lights are not candidates
    const DOM_G = SB_G.filter(g => g !== 'sun' && g !== 'moon');
    const dominators = (base, lightLon, syzLon) => DOM_G.map(g => { const L = hyDom(g, lightLon, day), S = hyDom(g, syzLon, day), B = hyDom(g, base, day); return { g, n: L.length + S.length + B.length, all: !!(L.length && S.length && B.length), L, S, B }; }).sort((a, b) => b.n - a.n);
    // --- Ptolemy's walk: the decision first, then the rows in the order tested, ok meaning reached and accepted ---
    const sect = day ? 'sun' : 'moon', other = day ? 'moon' : 'sun';
    const pSect = hyPlace(NAT[sect].trop, asc), pOther = hyPlace(NAT[other].trop, asc), bothIn = pSect.p < 99 && pOther.p < 99;
    const lightName = g => g === 'sun' ? 'Sun' : 'Moon';
    const domRaw = dominators(day ? asc : fort, NAT[sect].trop, day ? conjLon : fullLon);
    let domWin = domRaw[0].all && domRaw[0].n >= 3 && (!domRaw[1] || domRaw[1].n < 3 || domRaw[0].n > domRaw[1].n) ? domRaw[0] : null;
    if (domWin && bothIn && !(hyPlace(NAT[domWin.g].trop, asc).p < Math.min(pSect.p, pOther.p) && hyConfig(NAT[domWin.g].trop, NAT.sun.trop) && hyConfig(NAT[domWin.g].trop, NAT.moon.trop))) domWin = null;
    let ptPick;
    if (bothIn) ptPick = domWin ? { kind: 'planet', id: domWin.g, place: hyPlace(NAT[domWin.g].trop, asc), note: 'the ruling planet is preferred to both luminaries, because it stands in a place of greater authority and dominates both sect lights' } : { kind: 'planet', id: pSect.p <= pOther.p ? sect : other, place: pSect.p <= pOther.p ? pSect : pOther, note: 'both luminaries qualified; the one in the place of greatest authority is taken' };
    else if (pSect.p < 99) ptPick = { kind: 'planet', id: sect, place: pSect, note: `by ${day ? 'day' : 'night'} the ${day ? 'Sun' : 'Moon'} in a prorogative place comes first` };
    else if (pOther.p < 99) ptPick = { kind: 'planet', id: other, place: pOther, note: `the ${day ? 'Sun' : 'Moon'} is not in a prorogative place, so the other light is taken` };
    else if (domWin) ptPick = { kind: 'planet', id: domWin.g, place: hyPlace(NAT[domWin.g].trop, asc), note: 'the planet with the most relations of domination over all three points' };
    else if (day || syzNew) ptPick = { kind: 'degree', key: 'fall', lon: asc, name: 'the degree of the horoscope', place: hyPlace(asc, asc), note: day ? 'no luminary or planet qualified, so finally the horoscope' : 'nothing qualified, and the preceding syzygy was a new moon, so finally the horoscope' };
    else ptPick = { kind: 'degree', key: 'fall', lon: fort, name: 'the degree of the Lot of Fortune', place: hyPlace(fort, asc), note: 'nothing qualified, and the preceding syzygy was a full moon, so finally the Lot of Fortune' };
    if (ptPick.kind === 'planet') ptPick.key = domWin && ptPick.id === domWin.g ? 'planet' : bothIn ? 'both' : ptPick.id === sect ? 'lum1' : 'lum2';
    else ptPick.key = 'fall';
    const win = k => ptPick.key === k, lightsQual = bothIn || pSect.p < 99 || pOther.p < 99;
    const rows = [];
    rows.push({ key: 'lum1', who: lightName(sect), rule: `by ${day ? 'day' : 'night'} the ${day ? 'Sun' : 'Moon'} is taken first, if it is in one of the five prorogative places`, ok: win('lum1'), why: win('lum1') ? `in ${pSect.name}` : pSect.p >= 99 ? `not in a prorogative place (${pSect.name})` : win('both') ? pSect.p <= pOther.p ? `in ${pSect.name} — taken under the both-lights rule` : `in ${pSect.name}, but ${lightName(other)} stands in the better place` : win('planet') ? `in ${pSect.name}, but ${nm(domWin.g)} stands in a place of greater authority` : `in ${pSect.name}, but not taken` });
    rows.push({ key: 'lum2', who: lightName(other), rule: `if not the ${day ? 'Sun' : 'Moon'}, then the ${day ? 'Moon' : 'Sun'}, if it is in a prorogative place`, ok: win('lum2'), why: win('lum2') ? `in ${pOther.name}` : pSect.p < 99 && pOther.p < 99 ? win('both') ? pOther.p < pSect.p ? `in ${pOther.name} — taken under the both-lights rule` : `in ${pOther.name}, but ${lightName(sect)} stands in the better place` : `in ${pOther.name}, but ${nm(domWin.g)} stands in a place of greater authority` : pSect.p < 99 ? `the ${lightName(sect)} was taken first` : pOther.p >= 99 ? `not in a prorogative place (${pOther.name})` : `in ${pOther.name}, but not taken` });
    if (bothIn) rows.push({ key: 'both', who: 'both lights', rule: 'when both luminaries are in prorogative places, the one in the place of greatest authority is taken', ok: win('both'), why: win('both') ? `${pSect.p <= pOther.p ? lightName(sect) : lightName(other)} stands in the better place` : `${nm(domWin.g)} stands in a place of greater authority and dominates both sect lights` });
    rows.push({ key: 'planet', who: 'a dominating planet', rule: `else the planet with the most relations of domination to the ${day ? 'Sun' : 'Moon'}, to the preceding ${day ? 'conjunction' : 'full moon'}, and to the ${day ? 'horoscope' : 'Lot of Fortune'}, with three of the five modes or more over all three`, ok: win('planet'), why: win('planet') ? `${nm(domWin.g)}: ${domWin.n} relations over all three points (${domWin.L.join(', ')} to the light; ${domWin.S.join(', ')} to the syzygy; ${domWin.B.join(', ')} to the ${day ? 'horoscope' : 'Fortune'})` : lightsQual ? bothIn && domRaw[0].all ? domRaw[0].n >= 3 && (!domRaw[1] || domRaw[1].n < 3 || domRaw[0].n > domRaw[1].n) ? `${nm(domRaw[0].g)} leads with ${domRaw[0].n} relations but does not stand in a place of greater authority than both luminaries, or does not dominate both sect lights` : `${nm(domRaw[0].g)} leads with ${domRaw[0].n} relations but does not clearly outrank ${nm(domRaw[1].g)} (${domRaw[1].n})` : 'a luminary qualified first, so the planet was not reached' : domRaw[0].all ? `${nm(domRaw[0].g)} leads with ${domRaw[0].n} relations but does not clearly outrank ${nm(domRaw[1].g)} (${domRaw[1].n})` : 'no planet dominates all three points' });
    rows.push({ key: 'fall', who: day ? 'the horoscope' : syzNew ? 'the horoscope' : 'the Lot of Fortune', rule: day ? 'else, finally, the horoscope' : `the preceding syzygy was ${syzNew ? 'a new moon, so finally the horoscope' : 'a full moon, so finally the Lot of Fortune'}`, ok: win('fall'), why: win('fall') ? 'the texts’ last resort' : 'not reached — an earlier candidate was taken' });
    // the kadkhuda under Ptolemy: he names no separate governor; when the prorogator is a degree, the nearest thing is the planet with the most dominations over it (III.10 counts "the rulers of these regions" among the prorogatives)
    let ptKadh;
    if (ptPick.kind === 'planet') ptKadh = { g: ptPick.id, why: 'the prorogator itself; Ptolemy has no separate kadkhuda, and the planet taken as prorogator is its own lord of the prorogation' };
    else { const d = SB_G.map(g => ({ g, H: hyDom(g, ptPick.lon, day) })).sort((a, b) => b.H.length - a.H.length), tied = d.filter(x => x.H.length === d[0].H.length);
      ptKadh = d[0].H.length ? { g: d[0].g, why: `${tied.map(x => nm(x.g)).join(' and ')} ${tied.length > 1 ? 'tie' : 'lead'} with ${d[0].H.length} dominations over the prorogating degree (${d[0].H.join(', ')})${tied.length > 1 ? ', and the first of them is taken' : ''} — the texts’ “rulers of these regions”` } : null; }
    // --- Dorotheus's walk (III.1–2): the decision first, then the rows in the order tested ---
    // his places are the whole-sign places of his frame: the ascendent as its risen part, the mid-heaven as the tenth sign, the eleventh sign, and the west cardine as the seventh sign
    const doWS = l => ((hySign(l) - ascS) % 12 + 12) % 12 + 1;
    const doOK = id => doRisen(NAT[id].trop, asc) || NAT[id].wsH === 10 || NAT[id].wsH === 11 || (!day && id === 'moon' && NAT[id].wsH === 7);
    const doName = id => doRisen(NAT[id].trop, asc) ? 'the ascendent, above the earth' : NAT[id].wsH === 10 ? 'the mid-heaven' : NAT[id].wsH === 11 ? 'the eleventh sign, the sign of good fortune' : !day && id === 'moon' && NAT[id].wsH === 7 ? 'the cardine of the west, which III.1 allows the Moon by night' : hySign(NAT[id].trop) === ascS ? 'the ascendent, but below the earth' : `not in one of his places (house ${NAT[id].wsH})`;
    const wSect = witnesses(NAT[sect].trop), wOther = witnesses(NAT[other].trop), wAsc = witnesses(asc), wFort = witnesses(fort), wSyz = sy ? witnesses(sy.lon) : [];
    const okW = wl => wl.find(w => w.ok), hasW = wl => wl.some(w => w.ok);
    const qual1 = doOK(sect) && hasW(wSect), qual2 = !doOK(sect) && doOK(other) && hasW(wOther);
    let doPick;
    if (qual1) doPick = { kind: 'planet', key: 'lum1', id: sect, place: { p: 0, name: doName(sect) }, note: `by ${day ? 'day' : 'night'} the ${day ? 'Sun' : 'Moon'} stands well and is witnessed` };
    else if (qual2) doPick = { kind: 'planet', key: 'lum2', id: other, place: { p: 0, name: doName(other) }, note: `the ${day ? 'Sun' : 'Moon'} is not in one of his places, so the other light is taken` };
    else if (hasW(wAsc)) doPick = { kind: 'degree', key: 'term', lon: asc, name: 'the degree of the ascendent', place: { p: 0, name: 'the first place' }, note: 'neither luminary qualifies, so the ascendent’s term degrees are the haylāj' };
    else if (hasW(wFort)) doPick = { kind: 'degree', key: 'fort', lon: fort, name: 'the Lot of Fortune', place: { p: 0, name: `house ${doWS(fort)}` }, note: 'neither luminary nor the ascendent qualifies, so the lot of fortune' };
    else if (sy && hasW(wSyz)) doPick = { kind: 'degree', key: 'syz', lon: sy.lon, name: sy.full ? 'the full moon before birth' : 'the conjunction before birth', place: { p: 0, name: `house ${doWS(sy.lon)}` }, note: 'last of all, the syzygy degree' };
    const winD = k => doPick && doPick.key === k;
    const drows = [];
    drows.push({ key: 'lum1', who: lightName(sect), rule: `by ${day ? 'day' : 'night'} the ${day ? 'Sun' : 'Moon'} is the haylāj, standing in the ascendent above the earth, the mid-heaven or the eleventh sign, with a witnessing lord`, ok: winD('lum1'), why: `${doName(sect)}; ${hasW(wSect) ? `witnessed by ${nm(okW(wSect).g)}, ${okW(wSect).from}` : 'no witnessing lord beholds it'}` });
    drows.push({ key: 'lum2', who: lightName(other), rule: `if the ${day ? 'Sun' : 'Moon'} is not in one of his places, the other luminary is looked at in those places`, ok: winD('lum2'), why: doOK(sect) ? hasW(wSect) ? `the ${day ? 'Sun' : 'Moon'} stands well and is witnessed, so the other light is not taken` : `the ${day ? 'Sun' : 'Moon'} stands well but unwitnessed; this walk passes to the other light only when the first is not in one of his places, so on that reading the other light is not taken` : `${doName(other)}; ${hasW(wOther) ? `witnessed by ${nm(okW(wOther).g)}, ${okW(wOther).from}` : 'no witnessing lord beholds it'}` });
    drows.push({ key: 'term', who: 'the ascendent’s term degrees', rule: 'else the degrees of the term of the ascendent, with a lord to witness them', ok: winD('term'), why: winD('term') ? `the ascendent at ${posShort(asc)}, witnessed by ${nm(okW(wAsc).g)}, ${okW(wAsc).from}` : qual1 || qual2 ? 'not reached — a luminary was taken first' : 'no witnessing lord beholds the ascendent' });
    drows.push({ key: 'fort', who: 'the Lot of Fortune', rule: 'else the lot of fortune, looked at in the same way', ok: winD('fort'), why: winD('fort') ? `witnessed by ${nm(okW(wFort).g)}, ${okW(wFort).from}` : qual1 || qual2 || hasW(wAsc) ? 'not reached — an earlier candidate was taken' : 'no witnessing lord beholds it' });
    if (sy) drows.push({ key: 'syz', who: sy.full ? 'the full moon before birth' : 'the conjunction before birth', rule: `the nativity falls ${sy.full ? 'between fullness and conjunction, so the fullness’ degree' : 'from conjunction to fullness, so the conjunction’s degree'} is looked at last`, ok: winD('syz'), why: winD('syz') ? `witnessed by ${nm(okW(wSyz).g)}, ${okW(wSyz).from}` : qual1 || qual2 || hasW(wAsc) || hasW(wFort) ? 'not reached — an earlier candidate was taken' : 'no witnessing lord beholds it' });
    // the Dorothean kadkhuda: the witnessing lord, the lord of the term first, then the lord of the triplicity; under III.1 a governor under the Sun's rays does not rule
    let doKadh = null;
    if (doPick) {
      const wl = witnesses(doPick.kind === 'planet' ? NAT[doPick.id].trop : doPick.lon);
      const good = wl.filter(w => w.ok && !(doPick.kind === 'planet' && w.g === doPick.id) && !v5Combust(w.g));
      doKadh = good.length ? { g: good[0].g, why: `${good[0].why} of the haylāj, beholding it ${good[0].from}, free of the Sun’s rays`, skipped: wl.filter(w => w.ok && !good.includes(w)).map(w => `${nm(w.g)} (${doPick.kind === 'planet' && w.g === doPick.id ? 'the haylāj itself' : v5Combust(w.g) ? 'under the Sun’s rays' : 'later in the order of precedence'})`) } : null;
    }
    // --- Valens's arithmetic (III.3 and III.14), applied with the chosen haylāj as the apheta ---
    function valens(pick) {
      const aphLon = pick.kind === 'planet' ? NAT[pick.id].trop : pick.lon, aphId = pick.kind === 'planet' ? pick.id : null;
      // the houseruler: the lord of the apheta's term; its span is the maximum years less a twelfth of that span per temporal hour of distance from the nearest angle
      const hr = hyTerm(aphLon), hrLon = NAT[hr].trop, configured = hyConfig(hrLon, aphLon);
      // III.3: turned away from the apheta but standing in the ascendent or at the mid-heaven, it allots the full span; III.1: turned away and not favorably placed, or standing in the descendant, the nativity lacks a houseruler. The favorable houses and the descendant read in the page's own house system, while the configuration stays whole-sign
      const hrFavorable = NAT[hr].placH === 1 || NAT[hr].placH === 10, noHr = NAT[hr].placH === 7 || (!configured && !hrFavorable);
      const angs = [asc, mc, E.norm(asc + 180), E.norm(mc + 180)], angNames = ['the ascendent', 'the mid-heaven', 'the occident', 'the lower mid-heaven'];
      let dist = 999, ai = 0;
      angs.forEach((a, i) => { const d = ((hrLon - a) % 360 + 360) % 360, dd = d > 180 ? 360 - d : d; if (dd < dist) { dist = dd; ai = i; } });
      const hours = dist / 15, ded = HY_MAX[hr] / 12 * hours, hrSpan = hySpan(HY_MAX[hr], dist), span = noHr ? null : hrFavorable ? HY_MAX[hr] : hrSpan; // well placed in the ascendent or mid-heaven, the full span whatever the aspect; otherwise the deduction by distance from the angle
      // the vital sector: the apheta treated as mid-heaven; the sector runs in the zodiac to the degree that is then ascendent, and its years are the rising times of that arc, sign by sign
      const secEnd = hyRiseAt(aphLon);
      const lines = []; let left = ((secEnd - aphLon) % 360 + 360) % 360, cur = aphLon;
      for (let i = 0; i < 14 && left > 0.05; i++) {
        const s = hySign(cur), piece = Math.min(left, ((s + 1) * 30 - E.norm(cur)) % 360 || 30);
        const rt = ((hyOA(E.norm(cur + piece)) - hyOA(cur)) % 360 + 360) % 360;
        lines.push({ txt: `${piece.toFixed(2)}° of ${SIGNS[s]} at its rising time`, yrs: rt });
        left -= piece; cur = E.norm(cur + piece);
      }
      const sector = lines.reduce((a, l) => a + l.yrs, 0);
      // III.14's minimum scheme, for the star that governs the apheta: its minimum, its sign's rising time, and its houseruler's minimum
      const gx = aphId || hr, gxT = NAT[gx].trop;
      const minLines = [[`minimum of ${nm(gx)}`, HY_MIN[gx]], [`rising time of ${SIGNS[hySign(gxT)]} at this latitude`, ((hyOA((hySign(gxT) + 1) * 30) - hyOA(hySign(gxT) * 30)) % 360 + 360) % 360]];
      const gxTerm = hyTerm(gxT);
      if (gxTerm !== gx) minLines.push([`minimum of ${nm(gxTerm)}, the houseruler of ${nm(gx)}`, HY_MIN[gxTerm]]); else minLines.push([`the houseruler of ${nm(gx)} is ${nm(gx)} itself, so the texts’ third line has nothing to add`, null]);
      return { hr, configured, hrFavorable, noHr, dist, angName: angNames[ai], hours, ded, hrSpan, span, secEnd, lines, sector, lesser: noHr ? sector : Math.min(span, sector), byHr: !noHr && span <= sector, minLines, minTotal: minLines.reduce((a, l) => a + (l[1] || 0), 0) };
    }
    return { day, sy, conjLon, fullLon, domIds: domRaw.map(d => d.g), rows, ptPick, ptKadh, drows, doPick, doKadh, vPt: valens(ptPick), vDo: valens(doPick || ptPick) };
  });
}
function hylegPane() {
  if (tu()) return box('7 · Hyleg & kadkhuda (length of life)', v5Need('The hyleg needs the birth time.'));
  const C = hylegCalc(), isDo = V5.hylegVar === 'dorotheus';
  const rows = isDo ? C.drows : C.rows, pick = isDo ? C.doPick : C.ptPick, kadh = isDo ? C.doKadh : C.ptKadh, V = isDo ? C.vDo : C.vPt;
  let h = v5Chips('hylegVar', [['ptolemy', 'Ptolemy (III.10)'], ['dorotheus', 'Dorotheus (III.1–2)']], 'Hyleg by') + `<p class="note" role="note"><b>The texts’ arithmetic, not a prediction.</b> The hyleg (haylāj) is the star or degree the old authors made the starting point of a span of life, and the kadkhuda (kadhkhudāh) its governor. This panel shows their arithmetic as history only: the year spans it gives are what the texts’ rules produce, not a prediction of any real lifespan, and no date of death is computed.</p>`;
  h += `<h4>The candidates, in the order tested</h4>` + table(['Candidate', 'The rule applied', 'What happened'], rows.map(r => tr([`<strong>${esc(r.who)}</strong>`, `<span class="tiny">${esc(r.rule)}</span>`, `${r.ok ? '<strong>passed:</strong> ' : 'failed: '}${esc(r.why)}`], pick && r.key === pick.key ? 'class="cur"' : '')));
  if (!pick) return box('7 · Hyleg & kadkhuda (length of life)', h + `<p class="note" role="note">No candidate qualified under this author’s rules on this chart.</p>`);
  const aphLon = pick.kind === 'planet' ? NAT[pick.id].trop : pick.lon;
  h += `<h4>The hyleg</h4><p class="lead">${pick.kind === 'planet' ? `<strong>${esc(nm(pick.id))}</strong> at ${posShort(aphLon)}, in ${esc(pick.place.name)}.` : `<strong>${esc(pick.name)}</strong> at ${posShort(aphLon)}, in ${esc(pick.place.name)}.`} ${esc(pick.note)}.</p>`;
  h += kadh ? `<h4>The kadkhuda</h4><p class="lead"><strong>${esc(nm(kadh.g))}</strong>: ${esc(kadh.why)}.</p>` + (kadh.skipped && kadh.skipped.length ? `<p class="tiny">Passed over: ${esc(kadh.skipped.join('; '))}.</p>` : '') : `<p class="note" role="note">No kadkhuda could be named under this author’s rules.</p>`;
  h += `<h4>The years, as the texts’ arithmetic</h4><p class="small">Valens makes the apheta’s span from rising times: the apheta is treated as if it stood on the mid-heaven, and the vital sector runs to the degree that is then the ascendent, a degree of rising time being a year (III.3).</p><p class="small">The houseruler — the lord of the apheta’s term — allots its maximum years, less a twelfth of that span for each temporal hour of its distance from the nearest angle; but standing in the descendant, or turned away from the apheta and in neither the ascendent nor the mid-heaven, it is set aside and the sector governs alone (III.1). The lesser of the two governs.${!S.redact && Math.abs(BIRTH.lat) > 65 ? ' At this latitude some degrees never rise or set, so these rising-time figures are not trustworthy near the clamped degrees.' : ''}</p>`;
  const hrHouse = NAT[V.hr].placH, hrPlaceName = hrHouse === 1 ? 'the ascendent' : hrHouse === 10 ? 'the mid-heaven' : `house ${hrHouse}`;
  const spanCell = V.noHr ? hrHouse === 7 ? `standing in the descendant (house 7), so by III.1 it does not govern — the nativity <strong>lacks a houseruler</strong>, its span not allotted` : `standing in ${hrPlaceName}, turned away from the apheta and in neither favored place, nor configured with it — the nativity <strong>lacks a houseruler</strong> (III.1), so its span is not allotted` : V.hrFavorable ? `${HY_MAX[V.hr]}y, undiminished — well placed in ${esc(hrPlaceName)}${V.configured ? ', and configured with the apheta' : ', though turned away from it'}, so no deduction is taken (III.3)` : `${HY_MAX[V.hr]}y − (${HY_MAX[V.hr]} ÷ 12 = ${hyYr(HY_MAX[V.hr] / 12)} per hour) × ${V.hours.toFixed(2)} h from ${esc(V.angName)} = ${HY_MAX[V.hr]}y − ${hyYr(V.ded)} = <strong>${hyYr(V.span)}</strong>`;
  h += `<div class="kv"><div><b>Houseruler</b><span>${esc(nm(V.hr))}, ${hrHouse === 7 ? `in the descendant (house 7), so by III.1 it does not govern` : V.hrFavorable ? `${V.configured ? 'configured with the apheta and' : 'turned away from the apheta but'} well placed in ${hrPlaceName}, so it allots its full span (III.3)` : V.configured ? `configured with the apheta (house ${hrHouse})` : `turned away from the apheta (house ${hrHouse})`}</span></div><div><b>Its span</b><span>${spanCell}</span></div>${S.redact ? '' : `<div><b>Vital sector</b><span>${posShort(aphLon)} → ${posShort(V.secEnd)} = <strong>${hyYr(V.sector)}</strong></span></div><div><b>The lesser governs</b><span>${V.noHr ? `<strong>${hyYr(V.sector)}</strong> — the apheta’s sector alone, the houseruler being set aside` : `<strong>${hyYr(V.lesser)}</strong> — ${V.byHr ? 'the houseruler’s span is shorter' : 'the apheta’s sector is shorter'}`}</span></div>`}</div>`;
  // a rising time depends on the latitude of the birthplace, so public mode leaves out every figure made from one
  h += S.redact ? '<p class="tiny">The vital sector, the rising times and what follows from them are hidden in public mode, because rising times tell the latitude of the birthplace.</p>' : table(['Rising-time line (III.3)', 'Years'], V.lines.map(l => tr([esc(l.txt), l.yrs.toFixed(2)])));
  h += `<p class="small">Valens’s first scheme (III.14) takes a star’s minimum, its sign’s rising time and its houseruler’s minimum:</p>` + table(['Line (III.14)', 'Years'], V.minLines.map((l, i) => tr([esc(l[0]), S.redact && i === 1 ? 'hidden' : l[1] == null ? '—' : Number.isInteger(l[1]) ? l[1] : l[1].toFixed(2)]))) + `<p class="tiny">${S.redact ? '' : `Total ${V.minTotal.toFixed(2)} years. `}His sect-fellow rule — that members of the same sect in conjunction, aspect or their own signs add to the allotment — is real, but the texts fix no amount for it, so it is not counted here.</p>`;
  const g = kadh ? kadh.g : V.hr;
  h += `<h4>The year tables for ${esc(nm(g))}</h4>` + table(['Table', 'Least / minimum', 'Mean', 'Greater / maximum', 'Greatest'], [
    ['Valens III.14, III.15, IV.6', HY_MIN[g], HY_MEAN[g], HY_MAX[g], '—'],
    [`Valens III.15, second system (${HY_MAX[g]} + ${HY_MIN[g]}) ÷ 2`, HY_MIN[g], (HY_MAX[g] + HY_MIN[g]) / 2, HY_MAX[g], '—'],
    // Lilly's own columns run greatest, greater, mean, least (CA ch. CIV); the page's run least, mean, greater, greatest, so the row is reversed to line up
    ['Lilly CA ch. CIV', HY_LILLY[g][3], HY_LILLY[g][2], HY_LILLY[g][1], HY_LILLY[g][0]]
  ].map(r => tr(r.map(String))));
  h += `<p class="tiny">Lilly’s one explicit word on choosing a tier: an angular, strong kadkhuda “in the 1st or 10th may possibly give his greater years”. Here ${esc(nm(g))} stands in house ${NAT[g].placH}${NAT[g].placH === 1 || NAT[g].placH === 10 ? ', so by Lilly’s hint the greater years are in view' : NAT[g].placH === 4 || NAT[g].placH === 7 ? ', angular, but Lilly’s hint names only the 1st and the 10th, so no tier is preferred' : ', not angular, so no tier is preferred'}. Valens adds only that a star at an angle allows the full amount of its times (III.14). The texts give no rule that fixes one number, and this panel invents none.</p>`;
  h += `<p class="tiny">Not weighed here: the destroying rays — Ptolemy’s anaeretic places, Dorotheus’s malefic meetings, Valens’s anaereta. The texts deduct for them before any span is final, so these figures are the arithmetic before that judgement. Ptolemy measures the years by directions of equinoctial times, benefics adding and malefics subtracting by the hourly periods of their degrees; that measure is not computed on this page.</p>`;
  h += GUESS_S('hyleg', 'Every rule is taken from the sources read for this panel; where the tool had to choose a reading, the line below names it.');
  return box('7 · Hyleg & kadkhuda (length of life)', h);
}
