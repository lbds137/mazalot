// ---------- What holds without a birth time (TASK-128) ----------
// One consolidated Simple panel listing, for the open chart, what stays true all day when the birth
// time is unknown, what shifted during that birth day, and what is always a noon guess — with all ten
// claim families named so none is silent. Uses dayEnds, moonHalf, natalAspect, karakaSlots, vargaOpen,
// and E.vimshottari. No chart name, place, coordinates, zone name, sunrise/sunset clock times or notes.
const NT_BODIES = OUT_TEN.concat(['node_true', 'node_mean', 'lilith_mean']);
function notimeSamples() {
  return jyMemo('notime-day', [S.ay].join('|'), () => {
    const [d0, d1] = dayEnds(BIRTH.date, PLACES.birth.tz);
    return [0, 1, 2, 3, 4].map(i => {
      const t = Math.min(+d0 + (d1 - d0) * i / 4, d1 - 6e4), d = new Date(t);
      const ch = E.chart(d, 0, 0, { fast: true }), pts = {};
      for (const k in ch.pts) {
        const id = ENGINE_ID[k];
        if (id && NT_BODIES.includes(id)) pts[id] = { trop: ch.pts[k].lon, sid: E.norm(ch.pts[k].lon - ch.ayanamsa) };
      }
      const mTrop = pts.moon.trop, mSid = pts.moon.sid, sTrop = pts.sun.trop, sSid = pts.sun.sid;
      const el = E.norm(mTrop - sTrop), nk = E.nak(mSid);
      return {
        t, pts,
        star: nk.name,
        tithi: Math.floor(el / 12) + 1,
        yoga: Math.floor(E.norm(mSid + sSid) / (40 / 3)),
        karana: Math.floor(el / 6),
        bird: SX.birdOf(nk.i, el >= 180)
      };
    });
  });
}
const ntUniq = arr => arr.filter((v, i) => arr.indexOf(v) === i);
const ntTithiLabel = t => `${t <= 15 ? 'Waxing' : 'Waning'} ${tithiName(t)} (${t} of 30)`;
function notimeData() {
  const samples = notimeSamples();
  const nodeId = S.node === 'mean' ? 'node_mean' : 'node_true';
  const ids = OUT_TEN.concat([nodeId, 'lilith_mean']);
  const bodies = ids.map(id => {
    const tropSigns = ntUniq(samples.map(s => SIGNS[outSign(s.pts[id].trop)]));
    const sidSigns = ntUniq(samples.map(s => SIGNS[outSign(s.pts[id].sid)]));
    return { id, tropSigns, sidSigns, tropHold: tropSigns.length === 1, sidHold: sidSigns.length === 1 };
  });
  const stars = ntUniq(samples.map(s => s.star));
  const tithis = ntUniq(samples.map(s => s.tithi));
  const yogas = ntUniq(samples.map(s => s.yoga));
  const karanas = ntUniq(samples.map(s => s.karana));
  const birds = ntUniq(samples.map(s => s.bird));
  const half = Math.round(moonHalf(BIRTH.date, PLACES.birth.tz));
  // Non-Moon aspects across the 9 other planets: hold if every sample gives the same type.
  const aspIds = OUT_TEN.filter(id => id !== 'moon'), aspHold = [], aspShift = [];
  for (let i = 0; i < aspIds.length; i++) {
    for (let j = i + 1; j < aspIds.length; j++) {
      const a = aspIds[i], b = aspIds[j], lum = a === 'sun' || b === 'sun';
      const got = samples.map(s => natalAspect(s.pts[a].trop, s.pts[b].trop, lum));
      const types = ntUniq(got.map(g => g ? g.type : ''));
      if (got.every(Boolean) && types.length === 1) aspHold.push({ p1: a, p2: b, type: got[0].type, orb: got[2].orb });
      else if (got.some(Boolean)) aspShift.push({ p1: a, p2: b, types: types.filter(Boolean) });
    }
  }
  aspHold.sort((x, y) => x.orb - y.orb);
  const who = { tu: true, date: BIRTH.date, tz: PLACES.birth.tz, nat: NAT };
  const akSlots = karakaSlots(+V5.karakas, who)[0];
  const ishtaHolds = akSlots.length === 1 && !vargaOpen(akSlots[0], 9, who);
  const d9Hold = JY_PL.filter(id => !vargaOpen(id, 9, who));
  const d9Shift = JY_PL.filter(id => vargaOpen(id, 9, who));
  const [d0, d1] = dayEnds(BIRTH.date, PLACES.birth.tz);
  const vEnds = [d0, new Date(d1 - 6e4)].map(d => E.vimshottari(d, lonAt('Moon', d, true)).find(m => S.date >= m.start && S.date < m.end));
  const dasha = !vEnds[0] || !vEnds[1] ? { status: 'none' }
    : vEnds[0].lord === vEnds[1].lord ? { status: 'hold', lord: vEnds[0].lord }
      : { status: 'shift', lords: ntUniq([vEnds[0].lord, vEnds[1].lord]) };
  return { bodies, stars, tithis, yogas, karanas, birds, half, aspHold, aspShift, akSlots, ishtaHolds, d9Hold, d9Shift, dasha };
}
const ntPill = (txt, kind) => `<span class="pill ${kind}">${esc(txt)}</span>`;
const ntJoinOr = list => list.length < 2 ? list.join('') : list.join(' or ');
function notimePane() {
  const D = notimeData();
  const planets = D.bodies.filter(b => OUT_TEN.includes(b.id));
  const pTropHold = planets.filter(b => b.tropHold).length;
  const pTropMoved = planets.filter(b => !b.tropHold).map(b => nm(b.id));
  const starOk = D.stars.length === 1, tithiOk = D.tithis.length === 1;
  const starTithiCard = starOk && tithiOk
    ? `${esc(D.stars[0])} · ${esc(ntTithiLabel(D.tithis[0]))}`
    : [starOk ? `Star holds (${esc(D.stars[0])})` : `Star changes (${esc(ntJoinOr(D.stars))})`, tithiOk ? 'tithi holds' : 'tithi changes'].join('; ');
  const lead = tu()
    ? 'This chart has no birth time, so it uses 12:00 local noon as a stand-in. Below is what holds all day on this date, what shifted between midnight and midnight, and what is always a noon guess.'
    : 'This chart has a birth time entered. Below is what would still hold all day on this birth date if the time were unknown, and what relies on the time you entered.';
  let h = box('What holds without a birth time', `<p class="lead">${lead}</p>` +
    `<div class="kv">` +
    `<div><b>Planet signs (tropical)</b><span>${pTropHold} of ${planets.length} hold all day${pTropMoved.length ? ` (${esc(andList(pTropMoved))} change${pTropMoved.length > 1 ? '' : 's'})` : ''}</span></div>` +
    `<div><b>Birth star &amp; tithi</b><span>${starTithiCard}</span></div>` +
    `<div><b>Moon’s daily travel</b><span>About ±${D.half}° from noon</span></div>` +
    `<div><b>Angles &amp; houses</b><span>Always need the birth time</span></div>` +
    `</div>`);

  // Box 2: Holds all day on this birth date
  const holdRows = D.bodies.filter(b => b.tropHold || b.sidHold).map(b => {
    const tCell = b.tropHold ? esc(b.tropSigns[0]) : `Changes: ${esc(ntJoinOr(b.tropSigns))}`;
    const sCell = b.sidHold ? esc(b.sidSigns[0]) : `Changes: ${esc(ntJoinOr(b.sidSigns))}`;
    const st = b.tropHold && b.sidHold ? ntPill('Holds all day', 'm') : ntPill('Changes in one zodiac', 's');
    return tr([`${glyphHTML(b.id)} ${esc(nm(b.id))}`, tCell, sCell, st]);
  });
  const holdItems = [];
  if (starOk) holdItems.push(`<strong>Birth star (nakshatra):</strong> ${esc(D.stars[0])} holds all day (its quarter, or pada, still needs the birth time).`);
  if (tithiOk) holdItems.push(`<strong>Lunar day (tithi):</strong> ${esc(ntTithiLabel(D.tithis[0]))} holds all day.`);
  if (D.yogas.length === 1) holdItems.push(`<strong>Nitya yoga:</strong> ${esc(NITYA_YOGAS[D.yogas[0]])} holds all day.`);
  if (D.karanas.length === 1) holdItems.push(`<strong>Karana:</strong> ${esc(karanaName(D.karanas[0]))} holds all day.`);
  const aspSample = D.aspHold.slice(0, 6).map(a => `${nm(a.p1)} ${ASPN[a.type] || a.type.toLowerCase()} ${nm(a.p2)}`).join(', ');
  holdItems.push(`<strong>Non-Moon aspects:</strong> ${D.aspHold.length ? `${D.aspHold.length} hold within orb all day (${esc(aspSample)}${D.aspHold.length > 6 ? ', and more' : ''}); exact orbs still shift slightly for fast inner planets.` : 'None stay within orb all day among the non-Moon planets.'} Non-Moon midpoints, the 90° dial, harmonics, fixed-star hits, and prenatal syzygy or eclipses also hold.`);
  if (D.akSlots.length === 1) holdItems.push(`<strong>Soul planet (atmakaraka):</strong> ${esc(nm(D.akSlots[0]))} holds all day under the current karaka count.`);
  if (D.ishtaHolds) holdItems.push(`<strong>Ishta-devata seat:</strong> holds all day because both the soul planet and its Navamsha (D9) sign stay put.`);
  if (D.d9Hold.length) holdItems.push(`<strong>Navamsha (D9) signs that hold:</strong> ${esc(andList(D.d9Hold.map(nm)))}.`);
  if (D.dasha.status === 'hold') holdItems.push(`<strong>Running Vimshottari main period:</strong> ${esc(D.dasha.lord)} holds across the day for the wheel’s date (exact start and end dates still need the birth time).`);
  if (D.birds.length === 1) holdItems.push(`<strong>Birth bird (Pancha Pakshi):</strong> ${esc(SX.BIRD[D.birds[0]])} holds all day.`);
  holdItems.push(`<strong>Day-level calendars &amp; fixed lists:</strong> Maya Tzolk’in, Haab’ and Long Count, Tibetan birth year, Nine Star Ki, Mahabote, BaZi year, month and day pillars (except near a solar-term or late-night Zi-hour edge), Dead Sea Scrolls 4Q318, and non-Moon sky lists (Manazil, Xiu, Egyptian decans, MUL.APIN, Solomon and Goetia decans).`);
  holdItems.push(`<strong>Question and choice tools:</strong> Horary, Prashna and Electional use the moment asked rather than the birth time.`);
  const bothChanged = D.bodies.filter(b => !b.tropHold && !b.sidHold);
  h += box('Holds all day on this birth date',
    (holdRows.length ? `<div class="tw"><table><thead><tr><th>Body</th><th>Tropical sign</th><th>Sidereal sign</th><th>Status</th></tr></thead><tbody>${holdRows.join('')}</tbody></table></div>` : '<p class="muted">Every listed body changed sign in both zodiacs on this birth date.</p>') +
    (bothChanged.length ? `<p class="small muted">Left out of the table above because they changed sign in both zodiacs: ${esc(andList(bothChanged.map(b => nm(b.id))))}.</p>` : '') +
    `<ul class="list">${holdItems.map(t => `<li>${t}</li>`).join('')}</ul>`
  );

  // Box 3: Depends on the birth hour — noon guess only
  const shifted = [];
  for (const b of D.bodies) {
    if (!b.tropHold && !b.sidHold) shifted.push(`<strong>${glyphHTML(b.id)} ${esc(nm(b.id))}:</strong> changed sign in both zodiacs — tropical ${esc(ntJoinOr(b.tropSigns))}, sidereal ${esc(ntJoinOr(b.sidSigns))}.`);
    else if (!b.tropHold) shifted.push(`<strong>${glyphHTML(b.id)} ${esc(nm(b.id))}:</strong> changed tropical sign (${esc(ntJoinOr(b.tropSigns))}); sidereal ${esc(b.sidSigns[0])} held.`);
    else if (!b.sidHold) shifted.push(`<strong>${glyphHTML(b.id)} ${esc(nm(b.id))}:</strong> changed sidereal sign (${esc(ntJoinOr(b.sidSigns))}); tropical ${esc(b.tropSigns[0])} held.`);
  }
  if (!starOk) shifted.push(`<strong>Birth star (nakshatra):</strong> shifted between ${esc(ntJoinOr(D.stars))}.`);
  if (!tithiOk) shifted.push(`<strong>Lunar day (tithi):</strong> shifted between ${esc(ntJoinOr(D.tithis.map(ntTithiLabel)))}.`);
  if (D.yogas.length > 1) shifted.push(`<strong>Nitya yoga:</strong> shifted between ${esc(ntJoinOr(D.yogas.map(y => NITYA_YOGAS[y])))}.`);
  if (D.karanas.length > 1) shifted.push(`<strong>Karana:</strong> shifted between ${esc(ntJoinOr(D.karanas.map(karanaName)))}.`);
  if (D.birds.length > 1) shifted.push(`<strong>Birth bird (Pancha Pakshi):</strong> shifted between ${esc(ntJoinOr(D.birds.map(b => SX.BIRD[b])))}.`);
  if (D.aspShift.length) {
    const sample = D.aspShift.slice(0, 6).map(a => `${nm(a.p1)}–${nm(a.p2)} (${a.types.map(t => ASPN[t] || t.toLowerCase()).join('/')})`).join(', ');
    shifted.push(`<strong>Non-Moon aspects entering or leaving orb:</strong> ${esc(sample)}${D.aspShift.length > 6 ? `, and ${D.aspShift.length - 6} more` : ''}.`);
  }
  if (D.akSlots.length > 1) shifted.push(`<strong>Soul planet (atmakaraka):</strong> may be ${esc(orList(D.akSlots))}.`);
  if (!D.ishtaHolds) shifted.push(`<strong>Ishta-devata seat:</strong> not fixed without the birth time (either the soul planet or its Navamsha sign shifts).`);
  if (D.d9Shift.length) shifted.push(`<strong>Navamsha (D9) signs that shift:</strong> ${esc(andList(D.d9Shift.map(nm)))} (the Moon always crosses divisions in a day).`);
  if (D.dasha.status === 'shift') shifted.push(`<strong>Running Vimshottari main period:</strong> may be ${esc(ntJoinOr(D.dasha.lords))} on the wheel’s date.`);
  const alwaysNoon = [
    '<strong>Rising sign, Midheaven and houses:</strong> Ascendant (Lagna), MC, all 12 house cusps, house rulers, chart ruler and diamond-chart houses.',
    '<strong>Written readings &amp; AI reading:</strong> Reading: in plain words, Reading: this chart, Across all charts and AI reading all stay closed without a time. What stands out stays open with untimed guards.',
    `<strong>Exact degrees &amp; the Moon’s star quarter (pada):</strong> the Moon travels about ±${D.half}° from noon, crossing 3 to 4 padas. All Moon aspects, Moon midpoints and portraits, natal-Moon transits and eclipses, Kota pala, Past-life chapter (Karma Vipaka) and Born on a junction are noon guesses.`,
    '<strong>Day or night birth (sect) &amp; sunrise/sunset boundaries:</strong> Hellenistic sect, hayz and triplicity lords, planetary hours, Vedic vara and Persian day (change at sunrise), Hebrew calendar day and Shabbat 156a hour (changes at sunset).',
    '<strong>Angles-only &amp; local-sky tools:</strong> Lots (Fortune, Spirit, Eros, Necessity), Vertex and East Point, Arudha padas and special lagnas, Upagrahas, Astrocartography and Local space, Star parans and ziqpu stars, Hyleg and kadkhuda, Conception chart (Adhana), Ayurdaya, Tree of Life Ascendant (Earth) and Seven gates IC.',
    '<strong>Divisional charts:</strong> D10 through D150 are switched off without a birth time; D2 through D9 have no divisional rising sign and hide any body that shifts sign during the day.',
    '<strong>Dasha dates, return charts &amp; rising-sign periods:</strong> Vimshottari, Yogini, Kalachakra and conditional dasha dates and sub-periods, Profections, Zodiacal Releasing, Jaimini Chara dasha, Firdaria, Decennials, Distributions, Primary directions, Huber Life Clock, Balbillus, Quotidian angles, Tripataki, Solar and Lunar Return charts, Varshaphal and Tithi Pravesha. Non-Moon return and outer-planet life-cycle dates are approximate (a few days out).',
    '<strong>Hour-dependent Vedic &amp; World systems:</strong> house-based yogas, Laghu Parashari functional natures, Shadbala, States of the planets (Avasthas), Curses of a past birth, Argala, Badhaka, Pushkara degrees, BaZi hour pillar (and exact Da Yun start date, about two months out), Zi Wei Dou Shu, Mandaean birth sign, Victor of the chart (Almuten) and Dead Sea Scrolls 4Q186.'
  ];
  h += box('Depends on the birth hour — noon guess only',
    `<h4>Shifted during this birth day</h4>` +
    (shifted.length ? `<ul class="list">${shifted.map(t => `<li>${t}</li>`).join('')}</ul>` : '<p>None of the listed signs, stars, tithis, soul planet or birth bird changed during this birth day (beyond the Moon’s Navamsha and pada).</p>') +
    `<h4>Always a noon guess without a birth time</h4>` +
    `<ul class="list">${alwaysNoon.map(t => `<li>${t}</li>`).join('')}</ul>`
  );

  // Box 4: All 10 claim families at a glance (no silent families)
  const fams = [
    ['signs', 'Planet signs (tropical & sidereal)',
      pTropHold === planets.length && D.bodies.every(b => b.sidHold) ? ntPill('All hold', 'm') : ntPill(`${pTropHold}/${planets.length} trop`, 's'),
      'Slow and inner planets usually hold all day; any planet near a sign edge and often the Moon change during the day.'],
    ['star', 'Birth star, pada & Panchanga',
      starOk && tithiOk ? ntPill('Star & tithi hold', 'm') : ntPill('Mixed', 's'),
      'Star (nakshatra), tithi, yoga, karana and birth bird hold only when unchanged across the day; the star’s quarter (pada) always needs the time.'],
    ['angles', 'Rising sign, Midheaven, houses & sect',
      ntPill('Noon guess', 'vs'),
      'All angles, houses, house rulers, day/night sect, Lots, Vertex, East Point, Arudhas, Upagrahas, ACG, Local space and parans depend on the birth hour.'],
    ['aspects', 'Aspects, midpoints & fixed stars',
      D.aspShift.length ? ntPill('Non-Moon mixed', 's') : ntPill('Non-Moon hold', 'm'),
      'Non-Moon aspects that stay within orb all day, midpoints, dial, harmonics and fixed-star hits hold; Moon aspects and exact orbs shift.'],
    ['vargas', 'Divisional charts, soul planet & Ishta seat',
      D.ishtaHolds && D.akSlots.length === 1 ? ntPill('Partial', 's') : ntPill('Noon guess', 'vs'),
      'D10–D150 are off. D2–D9 hide shifting bodies and have no lagna. Soul planet and Ishta seat hold only when unchanged across the day.'],
    ['vedic', 'Yogas, doshas, strength & states',
      ntPill('Mixed', 's'),
      'Sign-only combinations and non-hour doshas can hold when settled all day; house-based yogas, Shadbala, Avasthas, Curses, Argala, Badhaka and Junctions need the time.'],
    ['timing', 'Timing, dashas, returns & question charts',
      D.dasha.status === 'hold' ? ntPill('Main period holds', 's') : D.dasha.status === 'shift' ? ntPill('Period shifts', 'vs') : ntPill('Needs time', 'vs'),
      'Dasha dates, sub-periods, rising-sign periods and return charts need the time; non-Moon return dates are approximate. Horary, Prashna and Electional use the moment asked.'],
    ['reading', 'Written readings & Overview',
      ntPill('Needs time', 'vs'),
      'Reading: in plain words, Reading: this chart, Across all charts and AI reading stay closed without a time; Overview and What stands out stay open with untimed guards.'],
    ['world', 'World calendars & sky lists',
      ntPill('Mixed', 's'),
      'Maya, Tibetan, Nine Star Ki, Mahabote, BaZi day/month/year pillars and non-Moon sky lists hold; BaZi hour pillar, Da Yun dates, Zi Wei, Mandaean, Victor, 4Q186 and sunset/sunrise day edges need the time.'],
    ['together', 'Two people (Together & matching)',
      ntPill('Partial', 's'),
      'Non-Moon cross-aspects hold when neither chart shifts; Moon-based kuta matching, Kuja, composite and Davison rising signs, and partner birth-time effects are shown as ranges or left out.']
  ];
  h += box('Claim families at a glance',
    `<p class="small muted">Every group of claims in Mazalot Orrery is accounted for below, so nothing relies silently on the noon stand-in.</p>` +
    `<div class="tw"><table><thead><tr><th>Claim family</th><th>This chart</th><th>What holds and what is a noon guess</th></tr></thead><tbody>` +
    fams.map(([k, label, status, note]) => `<tr data-family="${k}"><td><strong>${esc(label)}</strong></td><td>${status}</td><td>${esc(note)}</td></tr>`).join('') +
    `</tbody></table></div>` +
    GUESS_S('notime', 'Each birth day runs from local midnight to the next local midnight in the birthplace’s zone, sampled at five evenly spaced instants (midnight, 06:00, noon, 18:00 and just before the next midnight) using the page’s fast chart calculation and the selected ayanamsa. Navamsha (D9) and soul-planet checks reuse the page’s hourly day-sky check (25 samples). ¶What a short sample can miss¶A very brief retrograde dip or a boundary crossing lasting under an hour — or a solar-term or late-night Zi-hour edge in BaZi — is not caught by five samples alone. ¶Public mode¶This panel never prints the chart’s name, birthplace, coordinates, time zone name, sunrise or sunset clock times, or private notes.')
  );
  return h;
}
