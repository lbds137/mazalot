// ---------- more clocks: lunar arc, converse progressions, the angles of the day, the Moon's meeting with herself, Balbillus, the Huber age point, the rounds of Venus ----------
const mcPts = () => wxtTargets(), MC_SKY = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'lilith_mean'];
const mcLon = (id, t) => id === 'lilith_mean' ? E.meanLilith(E.time(new Date(t))) : lonAt(ID_NAME[id], new Date(t));
const mcDay = t => +BIRTH.date + (t - BIRTH.date) / E.YEAR; // the day after birth that stands for this time of life
const mcAngles = t => { const c = E.houseCusps(E.time(new Date(t)), BIRTH.lat, BIRTH.lng, 'porphyry'); return { asc: c[0], mc: c[9] }; };
const mcAsp = (l, ids, orb, all = WC.ASP) => ids.flatMap(id => all.map(([a, n, g]) => ({ id, n, g, o: Math.abs(WC.wrap(l - NAT[id].trop - a)) }))).filter(x => x.o <= orb).sort((x, y) => x.o - y.o);
const mcAspTxt = L => L.map(x => `${x.g} <span class="tiny">${x.n}</span> ${wxName(x.id)} <span class="tiny">${dm(x.o)}</span>`).join('<br>') || '<span class="muted">none</span>';
// the contacts cell of one moving body; a moving Moon has none without a birth time
const mcMoving = (b, l, ids, all) => tu() && b === 'moon' ? WX_MOVER_OUT : mcAspTxt(mcAsp(l, ids, 1, all));
const mcEarly = (name, h = '') => box(name, h + v5Need('The chosen date is before the birth.')), MC_HARD = WC.ASP.filter(a => [0, 90, 180, 270].includes(a[0])), MC_ARC = WC.ASP.filter(a => ![60, 300].includes(a[0]));
wxAdd('wxarc', 'Lunar arc', () => {
  const tz = tzOf(), ids = mcPts(), aimed = wxContactIds(), now = +listDate(), m0 = NAT.moon.trop, arc = t => E.norm(mcLon('moon', mcDay(t)) - m0);
  let h = `<p class="lead">Counting a day for a year, the Moon goes on from her birth place by about a degree a month. Lunar arc moves every point of the chart by that same distance, so the whole chart turns once in about 27 years.</p>`;
  if (S.date < BIRTH.date) return mcEarly('Lunar arc', h);
  const a = arc(+S.date), J = jyMemo('wxarc', [now, tu(), S.node].join(), () => {
    const f = t => mcLon('moon', mcDay(t)), t1 = now + WXY, tr = WC.track(f, now, t1, 20 * 864e5);
    return WC.crossings(f, tr, ids.flatMap(i => aimed.filter(k => k !== i).flatMap(k => MC_ARC.map(([an, n, g]) => ({ lon: m0 + NAT[k].trop + an - NAT[i].trop, i, k, n, g })))).concat([{ lon: m0 + 180, half: 1 }, { lon: m0, half: 2 }]));
  });
  h += `<p>The arc on ${fdate(S.date, tz)} is <strong>${dm(a)}</strong>. The Moon of the arc is the progressed Moon herself.</p>`;
  if (tu()) h += `<p class="note" role="note">${WX_MOON_OUT}</p>`;
  h += table(['Point', 'At birth', 'By lunar arc', 'Within 1° of the birth chart'], ids.map(id => { const l = E.norm(NAT[id].trop + a); return tr([`<strong>${wxName(id)}</strong>`, `<span class="mono">${posShort(NAT[id].trop)}</span>`, `<span class="mono">${posShort(l)}</span>`, mcMoving(id, l, aimed.filter(k => k !== id), MC_ARC)]); }));
  h += `<h4>The next twelve months</h4>` + table(['When', 'What'], J.map(x => tr([`${softDate(new Date(x.t), tz)}<br>${dayBtn(x.t, tz, '', softDate)}`, x.T.half ? `<strong>${x.T.half === 1 ? 'Half a turn: every point stands opposite its own birth place' : 'A whole turn: every point is back at its birth place'}</strong>` : `<strong>${wxName(x.T.i)}</strong> ${x.T.g} <span class="tiny">${x.T.n}</span> ${wxName(x.T.k)}`])));
  h += GUESS_S('wxarc', `The arc is the secondary progressed Moon less the birth Moon. Aspects by arc are taken at 0°, 90°, 120° and 180°. ¶How exact¶${tu() ? 'Without a birth time a date can be off by two months or a little more, and one where the Moon of the arc comes to a point by half a year. The angles, contacts with the natal Moon and the within-1° cell of the Moon of the arc are left out.' : 'An hour of error in the birth time moves the arc by up to 9′, and most dates by less than a week. A date that names the Moon moves by about half a month, because her own place moves by half a degree. The Ascendant and the Midheaven move by about 15°, so their dates need a birth time good to a few minutes: one minute moves them by about a week.'}`);
  return box('Lunar arc', h);
});
wxAdd('wxconv', 'Converse progressions', () => {
  const tz = tzOf(), ids = wxContactIds(), d = new Date(BIRTH.date - (mcDay(+S.date) - BIRTH.date));
  let h = `<p class="lead">The same count as ordinary progressions, a day for a year, but run backward: the sky of the days before birth is read for the years after it.</p>`;
  if (S.date < BIRTH.date) return mcEarly('Converse progressions', h);
  if (tu()) h += `<p class="note" role="note">${WX_MOON_OUT} So is the within-1° cell of the converse Moon.</p>`;
  h += `<p>${fdate(S.date, tz)} is read from the sky ${((BIRTH.date - d) / 864e5).toFixed(1)} days before birth.</p>` + table(['Planet', 'Converse place', 'Within 1° of the birth chart'], MC_SKY.map(b => { const l = mcLon(b, +d); return tr([`<strong>${wxName(b)}</strong>`, `<span class="mono">${posShort(l)}</span>`, mcMoving(b, l, ids)]); }));
  h += GUESS_S('wxconv', 'Secondary progressions taken back from birth. The slow planets stay near their birth places for a whole life, so only an exact contact of theirs says something about one year. The converse angles are left out, because authors differ on how to move them.');
  return box('Converse progressions', h);
});
wxAdd('wxquot', 'The turning angles', () => {
  if (tu()) return proNeedTime('The turning angles');
  let h = `<p class="lead">In ordinary progressions a year of life is one day of sky. Taken as it stands, that day carries the Ascendant and the Midheaven once round the whole zodiac each year, and they pass over every planet of the chart.</p>`;
  if (S.date < BIRTH.date) return mcEarly('The turning angles', h);
  const tz = tzOf(), ids = mcPts(), now = +listDate(), A = mcAngles(mcDay(+S.date)), J = jyMemo('wxquot', [now, S.node].join(), () => ['asc', 'mc'].flatMap(k => { const f = t => mcAngles(mcDay(t))[k], tr = WC.track(f, now, now + WXY / 2, 2 * 864e5); return WC.crossings(f, tr, ids.flatMap(id => [[0, 'conjunction', '☌'], [180, 'opposition', '☍']].map(([a, n, g]) => ({ lon: NAT[id].trop + a, id, n, g, k })))); }).sort((x, y) => x.t - y.t));
  h += `<p>On ${fdate(S.date, tz)} the Ascendant is at <strong>${posShort(A.asc)}</strong> and the Midheaven at <strong>${posShort(A.mc)}</strong>.</p><h4>The next six months</h4>` + table(['When', 'What'], J.map(x => tr([`${fdate(new Date(x.t), tz)}<br>${dayBtn(x.t, tz)}`, `<strong>${wxName(x.T.k)}</strong> ${x.T.g} <span class="tiny">${x.T.n}</span> ${wxName(x.T.id)}`])));
  h += GUESS_S('wxquot', 'The quotidian or daily angles of secondary progressions: the Ascendant and Midheaven of the birthplace at the progressed moment itself, with no solar arc. The usual progressed angles, about a degree a year, are the layer Progressions on the wheel. ¶How exact¶Four minutes of birth time move these dates by about a day, for every year alike.');
  return box('The turning angles', h);
});
wxAdd('wxkin', 'The Moon meets herself', () => {
  if (tu()) return proNeedTime('The Moon meets her progressed place'); // half a day out, and the chart cast for the moment with it
  let h = `<p class="lead">Once a month the Moon in the sky passes the progressed Moon. A chart cast for that moment is read for the four weeks that follow, more for the inner weather than for events.</p>`;
  if (S.date < BIRTH.date) return mcEarly('The Moon meets her progressed place', h);
  const p = place(), tz = p.tz || tzOf(), ids = mcPts(), now = +listDate(), J = jyMemo('wxkin', [now, p.lat, p.lng].join(), () => { const f = t => E.norm(mcLon('moon', t) - mcLon('moon', mcDay(t))), t1 = now + 110 * 864e5; return WC.crossings(f, WC.track(f, now, t1, 864e5), [{ lon: 0 }]).slice(0, 4).map(x => { const c = E.houseCusps(E.time(new Date(x.t)), p.lat, p.lng, 'porphyry'); return { t: x.t, asc: c[0], mc: c[9], moon: mcLon('moon', x.t) }; }); });
  h += table(['When', 'Angles, cast for ' + esc(p.name), 'Close to the birth chart'], J.map(x => tr([`${fdt(new Date(x.t), tz)}<br>${dayBtn(x.t, tz)}`, `Ascendant <span class="mono">${posShort(x.asc)}</span><br>Midheaven <span class="mono">${posShort(x.mc)}</span><br><span class="tiny">Moon ${posShort(x.moon)}</span>`, [['asc', x.asc], ['mc', x.mc], ...MC_SKY.filter(b => b !== 'moon').map(b => [b, mcLon(b, x.t)])].flatMap(([k, l]) => mcAsp(l, ids, 0.5, MC_HARD).map(q => `<strong>${wxName(k)}</strong> ${q.g} ${wxName(q.id)} <span class="tiny">${dm(q.o)}</span>`)).join('<br>') || '<span class="muted">none</span>'])));
  h += GUESS_S('wxkin', `Called the kinetic lunar return: the return is to the progressed Moon and not to the birth Moon. The page's place setting chooses where it is cast. Contacts are conjunctions, squares and oppositions within half a degree. ¶How exact¶An hour of error in the birth time moves each moment by about an hour, and so its angles by about 15°.`);
  return box('The Moon meets her progressed place', h);
});
wxAdd('wxbalb', 'Balbillus', () => {
  if (tu()) return proNeedTime('The years of Balbillus');
  const tz = tzOf(), full = V5.wxBalb === 'full', first = wxDay() ? 'sun' : 'moon', now = wxNow(), R = XC.balbillus(wxP(), first, full, E.YEAR), at = L => L.find(x => now >= x.from && now < x.to), m = at(R), s = m && at(m.sub), row = (x, on) => tr([`<strong>${wxName(x.g)}</strong>`, `${fdate(wxAt(x.from), tz)}<br><span class="tiny">age ${x.from.toFixed(1)}</span>`, fdate(wxAt(x.to), tz)], on ? NOW_ROW : '');
  let h = `<p class="lead">The seven planets share life by their least years, 129 in all. Balbillus, astrologer to Nero, is said to have shortened each share: the farther a planet stood from its exaltation at birth, the more years it lost.</p>` + v5Chips('wxBalb', [['cut', 'Shortened, after Balbillus'], ['full', 'Full years (129)']], 'Years');
  h += m ? `<p>Now: <strong>${wxName(m.g)}</strong> until ${fdate(wxAt(m.to), tz)}, with <strong>${wxName(s.g)}</strong> until ${fdate(wxAt(s.to), tz)}.</p>` : '<p class="muted">The chosen date is outside the years shown.</p>';
  h += table(['Lord', 'From', 'To'], R.map(x => row(x, x === m))); if (m) h += `<h4>Within ${wxName(m.g)}</h4>` + table(['Lord', 'From', 'To'], m.sub.map(x => row(x, x === s)));
  h += GUESS_S('wxbalb', 'Least years: Sun 19, Moon 25, Mercury 20, Venus 8, Mars 15, Jupiter 12, Saturn 30. For each degree between a planet and its exaltation it loses its least years counted in days: Saturn, 30 days a degree. So one in its fall keeps about half. ¶Not settled¶The shortening is as Robert Schmidt rebuilt it and the program Delphic Oracle applies it. Its help names no order for this method. It gives the full 129 years the order of the decennials, so both are taken so here: the light of the sect first, then the zodiac\'s order. Sharing each period among the seven in the measure of their least years is this page\'s own step.');
  return box('The years of Balbillus', h);
});
wxAdd('wxhuber', 'Age point', () => {
  if (tu()) return proNeedTime('The age point');
  const tz = tzOf(), C = E.houseCusps(E.time(BIRTH.date), BIRTH.lat, BIRTH.lng, 'koch'), ok = E.housesHold(C, BIRTH.lat, { e: E.obliq(BIRTH.date) * Math.PI / 180, mcBelow: natalChart.mcBelow }, 'koch');
  let h = `<p class="lead">A point walks round the houses from the Ascendant, six years to a house and the whole circle in 72. What it touches is read as the theme of those years.</p>`;
  if (!ok) return box('The age point', h + v5Need('This near the pole the Koch houses it walks through do not exist.'));
  if (S.date < BIRTH.date) return mcEarly('The age point', h);
  const ap = t => { const a = (t - BIRTH.date) / WXY, k = Math.floor(a / 6), i = k % 12; return E.norm(C[i] + E.norm(C[(i + 1) % 12] - C[i]) * (a / 6 - k)); }, now = wxNow(), k = Math.floor(now / 6), ids = mcPts().filter(id => id !== 'asc'), t0 = Math.max(+BIRTH.date, S.date - WXY), hit = WC.crossings(ap, WC.track(ap, t0, t0 + 10 * WXY, 60 * 864e5), ids.flatMap(id => WC.ASP.map(([a, n, g]) => ({ lon: NAT[id].trop + a, id, n, g }))));
  h += `<p>Now: <strong>${posShort(ap(+S.date))}</strong>, in the ${ord(k % 12 + 1)} house at age ${now.toFixed(1)}. The low point of this house is on ${fdate(wxAt((k + 0.618034) * 6), tz)}, and the next cusp on ${fdate(wxAt((k + 1) * 6), tz)}.</p>`;
  h += `<h4>What it meets, from a year ago to nine years on</h4>` + table(['When', 'Age', 'What'], hit.map(x => curRow(fdate(new Date(x.t), tz), [((x.t - BIRTH.date) / WXY).toFixed(1), `${x.T.g} <span class="tiny">${x.T.n}</span> <strong>${wxName(x.T.id)}</strong>`], x.t > +S.date && !hit.some(y => y.t > +S.date && y.t < x.t), 'next')));
  h += GUESS_S('wxhuber', 'The age progression of Bruno and Louise Huber: Koch houses, whatever the page\'s own house system, with an even pace inside each house. The low point stands at 0.618 of a house, where they read a time of turning inward. They use half-sextiles and quincunxes too, which are left out here.');
  return box('The age point', h);
});
wxAdd('wxvenus', 'Rounds of Venus', () => {
  const tz = tzOf(), now = wxNow(), L = [...Array(12)].map((_, i) => { const t = +BIRTH.date + (i + 1) * 8 * WXY; return { n: i + 1, t, l: mcLon('venus', t) }; }), c = L.findIndex(x => x.t > +S.date);
  let h = `<p class="lead">Every eight years Venus comes back to nearly the same degree on nearly the same day. The scribes of Babylon knew this round of Ishtar's star and used it to foretell her risings. These are the rounds of this chart.</p>`;
  h += table(['Round', 'Completed', 'Venus then', 'From her birth place'], L.map((x, i) => tr([`<strong>${x.n}</strong> <span class="tiny">age ${x.n * 8}</span>`, `${fdate(new Date(x.t), tz)}<br>${dayBtn(x.t, tz)}`, `<span class="mono">${posShort(x.l)}</span>`, `${WC.wrap(x.l - NAT.venus.trop) < 0 ? '−' : '+'}${dm(WC.wrap(x.l - NAT.venus.trop))}`], i === c ? NOW_ROW : '')));
  h += GUESS_S('wxvenus', 'Eight years hold five rounds of Venus from the Sun, less about two and a half days, so she falls a little short or goes a little past each time. Reading the rounds as chapters of one life is this page\'s own step; the tablets used them for the star.');
  return box('The eight-year rounds of Venus', h);
});
// ----- her own calendar -----
YL_SUBS.push(['bmclock', 'Black Moon clock']);
function bmClockPane() {
  const tz = tzOf(), p = place(), ids = wxContactIds(), l0 = NAT.lilith_mean.trop, f = t => mcLon('lilith_mean', t), t0 = S.date - 5 * WXY, J = jyMemo('bmclock', +S.date, () => WC.crossings(f, WC.track(f, t0, t0 + 20 * WXY, 60 * 864e5), [{ lon: l0, w: 'returns to' }, { lon: l0 + 180, w: 'stands opposite' }])), nx = J.find(x => x.t > +S.date);
  let h = `<p class="lead">The Black Moon goes round the zodiac in about eight years and ten months. She comes back to her birth place once in that time, and halfway through she stands across from it.</p>`;
  h += table(['When', 'What', 'The Moon then'], J.map(x => curRow(`${fdt(new Date(x.t), tz)}<br>${dayBtn(x.t, tz)}`, [`She ${x.T.w} her birth place`, E.moonPhase(new Date(x.t)).phase], x === nx, 'next')));
  if (tu()) h += `<p class="note" role="note">${WX_MOON_OUT}${nx ? ' So are contacts from the Moon of the next chart below.' : ''}</p>`;
  if (nx) { const c = E.houseCusps(E.time(new Date(nx.t)), p.lat, p.lng, 'porphyry'); h += `<h4>The next one, cast for ${esc(p.name)}</h4>` + table(['Point', 'Place', 'Within 1° of the birth chart'], (tu() ? [] : [['asc', c[0]], ['mc', c[9]]]).concat(MC_SKY.map(b => [b, mcLon(b, nx.t)])).map(([b, l]) => tr([`<strong>${wxName(b)}</strong>`, `<span class="mono">${posShort(l)}</span>`, mcMoving(b, l, ids)]))); }
  h += GUESS_S('bmclock', `The mean Black Moon, at an even pace, and not the true one, which swings up to 30° to either side.${tu() ? ' Without a birth time a date can be off by half a day, so the angles are left out.' : ''}${tu() ? '' : ' A minute of birth time moves each of these by about a minute, which is a quarter of a degree of the Ascendant.'}`);
  return box('The Black Moon clock', h);
}
