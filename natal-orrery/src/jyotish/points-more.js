// ---------- Upagrahas, two more special lagnas, the chara karakas by seven or eight, sphutas and the natal Sahams ----------
const UPA_NAME = { dhuma: 'Dhuma', vyatipata: 'Vyatipata', parivesha: 'Parivesha', indrachapa: 'Indrachapa', upaketu: 'Upaketu', kala: 'Kala', mrityu: 'Mrityu', ardhaprahara: 'Ardhaprahara', yamaghantaka: 'Yamaghantaka', gulika: 'Gulika', mandi: 'Mandi' };
const UPA_SHORT = { dhuma: 'Dh', vyatipata: 'Vy', parivesha: 'Pv', indrachapa: 'Ic', upaketu: 'Uk', kala: 'Kl', mrityu: 'Mr', ardhaprahara: 'Ap', yamaghantaka: 'Yg', gulika: 'Gk', mandi: 'Md' };
// the graha each one belongs to
const UPA_OF = { dhuma: 'mars', vyatipata: 'node_true', parivesha: 'moon', indrachapa: 'venus', upaketu: 'snode_true', kala: 'sun', mrityu: 'mars', ardhaprahara: 'mercury', yamaghantaka: 'jupiter', gulika: 'saturn', mandi: 'saturn' };
// The upagrahas taken from the eighths of the day or the night: name, the graha that rules the eighth, and whether its middle counts.
const UPA_DAY = [['kala', 'sun', 1], ['mrityu', 'mars', 1], ['ardhaprahara', 'mercury', 1], ['yamaghantaka', 'jupiter', 1], ['gulika', 'saturn', 0], ['mandi', 'saturn', 1]];
function upagrahas() {
  return jyMemo('upagraha', '', () => {
    const s = NAT.sun.sid, o = {}, why = {}; o.dhuma = E.norm(s + 400 / 3); o.vyatipata = E.norm(360 - o.dhuma); o.parivesha = E.norm(o.vyatipata + 180); o.indrachapa = E.norm(360 - o.parivesha); o.upaketu = E.norm(o.indrachapa + 50 / 3);
    Object.assign(why, { dhuma: 'the Sun plus 133°20′', vyatipata: '360° less Dhuma', parivesha: 'opposite Vyatipata', indrachapa: '360° less Parivesha', upaketu: 'Indrachapa plus 16°40′, one sign short of the Sun' });
    if (tu()) return { o, why };
    const sr = v5Sunrises(BIRTH.date, BIRTH.lat, BIRTH.lng), f = shadbala().facts; if (!sr.rise || !sr.set || !sr.next) return { o, why, none: true };
    const day = BIRTH.date < sr.set, a = day ? sr.rise : sr.set, len = ((day ? sr.set : sr.next) - a) / 8, first = (SB_WEEK.indexOf(f.vara) + (day ? 0 : 4)) % 7;
    const at = (g, half) => v5Chart(new Date(+a + ((SB_WEEK.indexOf(g) - first + 7) % 7 + (half ? .5 : 0)) * len), BIRTH.lat, BIRTH.lng).asc.sid;
    UPA_DAY.forEach(([k, g, h]) => { o[k] = at(g, h); why[k] = `the degree rising at the ${h ? 'middle' : 'start'} of ${nm(g) === 'Sun' ? 'the Sun' : nm(g)}'s eighth of the ${day ? 'day' : 'night'}`; });
    return { o, why };
  });
}
function varnadaSign() { // B. V. Raman's way of counting: odd signs forward from Aries, even signs back from Pisces
  const hl = specialLagnas().find(x => x.n === 'Hora lagna'); if (!hl || hl.sign == null) return null;
  const l = v5Sgn('asc'), h = hl.sign, odd = s => s % 2 === 0, cnt = s => odd(s) ? s + 1 : 12 - s, a = cnt(l), b = cnt(h);
  const n = (odd(l) === odd(h) ? a + b : Math.abs(a - b)) % 12 || 12; return odd(l) ? n - 1 : 12 - n;
}
function pranapada() {
  const rise = lastSunrise(BIRTH.date, BIRTH.lat, BIRTH.lng); if (!rise) return null;
  return E.norm(NAT.sun.sid + (BIRTH.date - rise) / 60000 * 5 + [0, 240, 120][v5Sgn('sun') % 3]);
}
const KARAKA8 = [['Atmakaraka', 'the soul'], ['Amatyakaraka', 'the counsellor, work'], ['Bhratrukaraka', 'siblings, the guru'], ['Matrukaraka', 'the mother'], ['Pitrukaraka', 'the father'], ['Putrakaraka', 'children, learning'], ['Gnatikaraka', 'kin and rivals'], ['Darakaraka', 'the partner']];
const karakaDeg = (id, N = NAT) => id === 'node_true' ? 30 - N[id].sid % 30 : N[id].sid % 30;
function karakaRank(n, N = NAT) { return GRAHA.concat(n === 8 ? ['node_true'] : []).sort((a, b) => karakaDeg(b, N) - karakaDeg(a, N)); }
function atmaOf(N = NAT) { return karakaRank(+V5.karakas, N)[0]; } // the soul planet, for the whole page
// Who may hold each place in the ranking: one graha with a birth time, and everyone who held it that day without one
function karakaSlots(n, who = { date: BIRTH.date, tz: PLACES.birth.tz, tu: tu(), nat: NAT }) {
  const ranks = (who.tu ? daySky(who.date, who.tz) : [who.nat]).map(N => karakaRank(n, N));
  return ranks[0].map((_, i) => [...new Set(ranks.map(r => r[i]))]);
}
const orList = ids => ids.map(nm).join(' or ');
const atmaUnsure = () => tu() && karakaSlots(+V5.karakas)[0].length > 1;
// soul planet, its navamsha sign (karakamsha), the 12th sign from it (ishta seat) and the grahas occupying that seat in D9
function ishtaSeat(N = NAT) {
  const ak = atmaOf(N), kk = E.varga(N[ak].sid, 9).sign, seat = (kk + 11) % 12, own = N === NAT;
  // why: what keeps the karakamsha, and with it the seat, unknown
  const why = !own ? '' : atmaUnsure() ? `the soul planet may be ${orList(karakaSlots(+V5.karakas)[0])}` : vargaOpen(ak, 9) ? `the soul planet is ${ak === 'moon' ? 'the Moon' : nm(ak)}, whose navamsha may change during the day` : '';
  // may: left out of the seat for want of a time, yet in it at some hour of the day
  const may = own && !why ? JY_PL.filter(id => vargaOpen(id, 9) && daySky().some(S_ => E.varga(S_[id].sid, 9).sign === seat)) : [];
  return { ak, kk, seat, why, open: !!why, may, occ: JY_PL.filter(id => N[id] && !(own && vargaOpen(id, 9)) && E.varga(N[id].sid, 9).sign === seat) };
}
function charaKarakas(n) {
  const deg = karakaDeg, ids = karakaRank(n);
  return KARAKA8.filter(k => n === 8 || k[0] !== 'Pitrukaraka').map((k, i) => ({ k, id: ids[i], deg: deg(ids[i]) }));
}
// what stands within a degree of a point: the grahas, the lagna and the Black Moon
const nearPts = sid => JY_PL.concat(['asc', 'lilith_mean', 'lilith_true']).filter(id => NAT[id] && !(tu() && id === 'asc') && E.sep(NAT[id].sid, sid) <= 1).map(id => `${nm(id)} ${orbSec(E.sep(NAT[id].sid, sid)).replace(/\d+″/, '')}`);
const nearCell = sid => { const l = nearPts(sid); return l.length ? tag(esc(l.join(', ')), 's') : ''; };
const riseNear = sid => S.redact ? '<span class="tiny muted">hidden</span>' : nearCell(sid); // for a point counted from sunrise
function pointsPane() {
  const U = upagrahas(), H = sid => tu() ? '—' : (signOfSid(sid) - v5Sgn('asc') + 12) % 12 + 1;
  let h = `<p class="lead">Sensitive points the grahas do not mark: the shadow points of the Sun and of the day, and the ranking of the grahas by degree.</p><h4>Upagrahas</h4>`;
  h += table(['Point', 'Position', 'House', 'Found by', 'Within 1°'], Object.keys(UPA_NAME).filter(k => k in U.o).map(k => tr([`<strong>${UPA_NAME[k]}</strong><br><span class="tiny">of ${esc(nm(UPA_OF[k]).replace(/ \(.*/, ''))}</span>${lensTag(UPA_OF[k])}`, (UPA_DAY.some(x => x[0] === k) ? riseLabel : sidLabel)(U.o[k]), H(U.o[k]), `<span class="tiny">${U.why[k]}</span>`, (UPA_DAY.some(x => x[0] === k) ? riseNear : nearCell)(U.o[k])]))) + riseNote('kala' in U.o);
  if (tu()) h += v5Need('Gulika, Mandi and the others that divide the day need the birth time.');
  else {
    const v = varnadaSign(), p = pranapada();
    h += `<h4>Two more special lagnas</h4>` + (v == null || p == null ? '<p class="muted">The Sun did not rise on the birth day' + atLat() + '.</p>' : table(['Point', 'Position', 'House', 'Found by'], [tr(['<strong>Varnada lagna</strong>', SIGNS[v], (v - v5Sgn('asc') + 12) % 12 + 1, '<span class="tiny">the lagna and the hora lagna counted, odd signs from Aries and even signs back from Pisces, then added or subtracted</span>']), tr(['<strong>Pranapada lagna</strong>', riseLabel(p), H(p), '<span class="tiny">the Sun moved one sign for every six minutes since sunrise, then to the 9th or 5th from a fixed or dual Sun</span>'])]));
  }
  const k7 = charaKarakas(7), k8 = charaKarakas(8), s7 = karakaSlots(7), s8 = karakaSlots(8);
  // a place that changed hands on an untimed day names everyone who held it, without the noon degree
  const held = (x, ids) => (ids.length > 1 ? `${esc(orList(ids))}` : `${esc(nm(x.id))}${lensTag(x.id)} <span class="tiny mono">${x.deg.toFixed(1)}°</span>`);
  h += `<h4>Chara karakas, seven and eight</h4>${v5Chips('karakas', [['7', 'Seven'], ['8', 'Eight, with Rahu']], 'The whole page uses')}<p class="small">The grahas ranked by how far each has gone through its sign. The eight-karaka list adds Rahu, counted from the end of the sign because he moves backwards, and gives the father a karaka of his own.</p>` + table(['Karaka', 'Carries', 'With seven', 'With eight'], k8.map((x, i) => { const j = k7.findIndex(q => q.k[0] === x.k[0]), y = k7[j]; return tr([`<strong>${x.k[0]}</strong>`, `<span class="tiny">${x.k[1]}</span>`, y ? held(y, s7[j]) : '<span class="muted">with the mother</span>', held(x, s8[i])], y && y.id !== x.id && s7[j].length === 1 && s8[i].length === 1 ? 'class="cur"' : ''); })) + '<p class="tiny">Highlighted: the two lists give a different graha. The choice above sets the soul planet, and with it the karakamsha, the ishta seat, the release markers and the synastry locks.</p>';
  h += GUESS_S('points', 'Day and night are cut into eight equal parts from sunrise and sunset, ruled in weekday order from the day\'s own lord by day and from the fifth lord on by night; the eighth part has no lord. ¶Gulika and Mandi¶Gulika is taken at the start of Saturn\'s part and Mandi at its middle. Each upagraha is shown with the graha it belongs to, and that graha\'s deity. Some teachers use one point for both, or give Mandi a fixed time by weekday. ¶Sunrise and Pranapada¶Sunrise is the Sun\'s upper limb with refraction, as elsewhere here; Pranapada moves 5° for each minute of difference in that. ¶Varnada¶Varnada is counted B. V. Raman\'s way; other authors count the last step differently and can reach another sign. ¶Mother karaka¶In the seven-karaka list the mother\'s karaka also stands for the father.');
  return box('Upagrahas, lagnas and karakas', h);
}
JY_SUBS.push(['points', 'Upagrahas & karakas']); JY_EXTRA.points = pointsPane;
// ----- Sahams of the birth chart, and the sphutas -----
function natalSahams() {
  const sr = v5Sunrises(BIRTH.date, BIRTH.lat, BIRTH.lng), day = sunIsUp(sr, BIRTH.date, BIRTH.lat, BIRTH.lng), p = id => NAT[id].sid, L = p('asc'), Su = p('sun'), Mo = p('moon'), Ma = p('mars'), Me = p('mercury'), Ju = p('jupiter'), Ve = p('venus'), Sa = p('saturn');
  const dn = (a, b, c) => day ? tjSaham(a, b, c) : tjSaham(b, a, c), pu = dn(Mo, Su, L);
  return { day, rows: [['Punya', 'fortune and merit', pu, 'Moon − Sun + lagna'], ['Vidya', 'learning', dn(Su, Mo, L), 'Sun − Moon + lagna'], ['Yasas', 'fame', dn(Ju, pu, L), 'Jupiter − Punya + lagna'], ['Mitra', 'friends', dn(Ju, pu, Ve), 'Jupiter − Punya + Venus'], ['Mahatmya', 'greatness', dn(pu, Ma, L), 'Punya − Mars + lagna'], ['Asha', 'desires', dn(Sa, Ma, L), 'Saturn − Mars + lagna'], ['Matri', 'the mother', dn(Mo, Ve, L), 'Moon − Venus + lagna'], ['Pitri', 'the father', dn(Sa, Su, L), 'Saturn − Sun + lagna'], ['Bhratri', 'siblings', tjSaham(Ju, Sa, L), 'Jupiter − Saturn + lagna, day and night'], ['Gaurava', 'the teacher, honour', dn(Su, Mo, Ju), 'Sun − Moon + Jupiter'], ['Putra', 'children', dn(Ju, Mo, L), 'Jupiter − Moon + lagna'], ['Karma', 'work', dn(Ma, Me, L), 'Mars − Mercury + lagna'], ['Vivaha', 'partnership', dn(Ve, Sa, L), 'Venus − Saturn + lagna']] };
}
function sphutaRows() {
  const p = id => NAT[id].sid, g = upagrahas().o.gulika, n = E.norm, yo = n(p('sun') + p('moon') + 280 / 3), av = n(yo + 560 / 3), tri = g == null ? null : n(p('asc') + p('moon') + g);
  return { yo, av, rows: [['Yogi point', yo, 'Sun + Moon + 93°20′'], ['Avayogi point', av, 'Yogi point + 186°40′'], ['Tithi sphuta', n(p('moon') - p('sun')), 'Moon − Sun'], ['Rahu tithi sphuta', n(p('node_true') - p('sun')), 'Rahu − Sun'], ['Beeja sphuta', n(p('sun') + p('jupiter') + p('venus')), 'Sun + Jupiter + Venus'], ['Kshetra sphuta', n(p('moon') + p('jupiter') + p('mars')), 'Moon + Jupiter + Mars']].concat(g == null ? [] : [['Trisphuta', tri, 'lagna + Moon + Gulika', 1], ['Chatusphuta', n(tri + p('sun')), 'Trisphuta + Sun', 1], ['Panchasphuta', n(tri + p('sun') + p('node_true')), 'Chatusphuta + Rahu', 1], ['Prana sphuta', n(5 * p('asc') + g), 'lagna × 5 + Gulika', 1], ['Deha sphuta', n(8 * p('moon') + g), 'Moon × 8 + Gulika', 1], ['Mrityu sphuta', n(7 * g + p('sun')), 'Gulika × 7 + Sun', 1]]) };
}
function sahamPane() {
  if (tu()) return jyNeedTime('Sahams and sphutas');
  const A = natalSahams(), Q = sphutaRows(), H = sid => (signOfSid(sid) - v5Sgn('asc') + 12) % 12 + 1, yn = E.nak(Q.yo), an = E.nak(Q.av), dup = RULER[signOfSid(Q.yo)];
  let h = `<p class="lead">A Saham is a point worked out from three places in the chart, each for one matter of life. The sphutas are sums of places. A point matters most where something in the chart stands on it, so contacts within one degree are marked.</p>`;
  h += `<div class="kv"><div><b>Yogi</b><span>${esc(yn.lord)}${lensTag(lordId(yn.lord))}, lord of ${esc(yn.name)}${nakTag(yn.name)}: helps</span></div><div><b>Duplicate Yogi</b><span>${esc(nm(dup))}${lensTag(dup)}, lord of ${SIGNS[signOfSid(Q.yo)]}: helps</span></div><div><b>Avayogi</b><span>${esc(an.lord)}${lensTag(lordId(an.lord))}, lord of ${esc(an.name)}${nakTag(an.name)}: hinders</span></div></div>`;
  h += `<h4>Sahams</h4>` + table(['Saham', 'Position', 'House', 'Formula', 'Within 1°'], A.rows.map(([n, m, l, f]) => tr([`<strong>${n}</strong> <span class="tiny">${m}</span>`, sidLabel(l), H(l), `<span class="tiny">${f}${A.day || /day and night/.test(f) ? '' : ' (first two swapped by night)'}</span>`, nearCell(l)])));
  h += `<h4>Sphutas</h4>` + table(['Point', 'Position', 'House', 'Formula', 'Within 1°'], Q.rows.map(([n, l, f, rise]) => tr([`<strong>${n}</strong>`, (rise ? riseLabel : sidLabel)(l), H(l), `<span class="tiny">${f}</span>`, (rise ? riseNear : nearCell)(l)]))) + riseNote(Q.rows.some(r => r[3]));
  h += v5Need('Prana, Deha and Mrityu sphuta belong to the old longevity methods. They are places in the zodiac and nothing more here: this page draws no span of life from them.');
  h += GUESS_S('sahams', `Born by ${A.day ? 'day' : 'night'}. A Saham is A − B + C, with 30° added when C does not lie between B and A; most swap A and B by night. ¶Fertility and birth time¶Beeja is read for a man's fertility and Kshetra for a woman's in the texts. The sums that multiply the lagna, the Moon or Gulika move several degrees for each minute of birth time.`);
  return box('Sahams and sphutas', h);
}
JY_SUBS.push(['sahams', 'Sahams & sphutas']); JY_EXTRA.sahams = sahamPane;
