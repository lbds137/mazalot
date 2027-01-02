// ---------- What holds without a birth time (TASK-128) ----------
// Simple-first panel listing, for the open chart, a short three-box answer first (what you can
// trust, what depends on the hour, what needs a birth time) followed by a collapsible Full list
// (closed in Simple, open in Advanced) covering all twelve bodies, specialist tools, and all ten
// areas of the page. Reuses daySky, moonHalf, untimedMd, natalAspect, karakaSlots, and vargaOpen.
// No chart name, place, coordinates, zone name, sunrise/sunset clock times or private notes.
const ntUniq = arr => arr.filter((v, i) => arr.indexOf(v) === i);
const ntFromTo = list => list.length < 2 ? list.join('') : list.length === 2 ? `from ${list[0]} to ${list[1]}` : `from ${list[0]} through ${list.slice(1, -1).join(', ')} to ${list[list.length - 1]}`;
const ntTithiLabel = t => `${t <= 15 ? 'Waxing' : 'Waning'} ${tithiName(t)} (${t} of 30)`;
const ntPill = (txt, kind) => `<span class="pill ${kind}">${esc(txt)}</span>`;

function notimeData() {
  const sky = daySky();
  // 'node_true' always holds the chosen node (true or mean) via E.setNode / applyNode.
  const ids = OUT_TEN.concat(['node_true', 'lilith_mean']);
  const bodies = ids.map(id => {
    const tropSigns = ntUniq(sky.map(N => SIGNS[outSign(N[id].trop)]));
    const sidSigns = ntUniq(sky.map(N => SIGNS[outSign(N[id].sid)]));
    return { id, tropSigns, sidSigns, tropHold: tropSigns.length === 1, sidHold: sidSigns.length === 1 };
  });
  const stars = [], tithis = [], yogas = [], karanas = [], birds = [];
  for (const N of sky) {
    const mTrop = N.moon.trop, mSid = N.moon.sid, sTrop = N.sun.trop, sSid = N.sun.sid;
    const el = E.norm(mTrop - sTrop), nk = E.nak(mSid);
    stars.push(nk.name);
    tithis.push(Math.floor(el / 12) + 1);
    yogas.push(Math.floor(E.norm(mSid + sSid) / (40 / 3)));
    karanas.push(Math.floor(el / 6));
    birds.push(SX.birdOf(nk.i, el >= 180));
  }
  const half = Math.round(moonHalf(BIRTH.date, PLACES.birth.tz));
  const span = Math.round(E.sep(sky[0].moon.trop, sky[sky.length - 1].moon.trop));
  // Non-Moon aspects across the 9 other planets: hold if every hourly sample gives the same type.
  const aspIds = OUT_TEN.filter(id => id !== 'moon'), aspHold = [], aspShift = [];
  for (let i = 0; i < aspIds.length; i++) {
    for (let j = i + 1; j < aspIds.length; j++) {
      const a = aspIds[i], b = aspIds[j], lum = a === 'sun' || b === 'sun';
      const got = sky.map(N => natalAspect(N[a].trop, N[b].trop, lum));
      const types = ntUniq(got.map(g => g ? g.type : ''));
      if (got.every(Boolean) && types.length === 1) aspHold.push({ p1: a, p2: b, type: got[0].type, orb: got[12].orb });
      else if (got.some(Boolean)) aspShift.push({ p1: a, p2: b, types: types.filter(Boolean) });
    }
  }
  aspHold.sort((x, y) => x.orb - y.orb);
  const who = { tu: true, date: BIRTH.date, tz: PLACES.birth.tz, nat: NAT };
  const akSlots = karakaSlots(+V5.karakas, who)[0];
  const ishtaHolds = akSlots.length === 1 && !vargaOpen(akSlots[0], 9, who);
  const d9Hold = JY_PL.filter(id => !vargaOpen(id, 9, who));
  const d9Shift = JY_PL.filter(id => vargaOpen(id, 9, who));
  const dasha = untimedMd(S.date);
  return {
    bodies,
    stars: ntUniq(stars),
    tithis: ntUniq(tithis),
    yogas: ntUniq(yogas),
    karanas: ntUniq(karanas),
    birds: ntUniq(birds),
    half,
    span,
    aspHold,
    aspShift,
    akSlots,
    ishtaHolds,
    d9Hold,
    d9Shift,
    dasha
  };
}

function ntSignText(b, useTrop, useSid) {
  if (useTrop && useSid) return `${esc(b.tropSigns[0])} (sidereal ${esc(b.sidSigns[0])})`;
  return useTrop ? esc(b.tropSigns[0]) : `sidereal ${esc(b.sidSigns[0])}`;
}

function ntMoveLine(b, useTrop, useSid) {
  const name = b.id === 'moon' ? 'Your Moon' : `Your ${esc(nm(b.id))}`;
  const verb = b.id === 'moon' ? 'moved' : 'changed';
  const many = (useTrop && b.tropSigns.length > 2) || (useSid && b.sidSigns.length > 2);
  const tip = b.id === 'moon'
    ? (many ? 'Read each and see which fits.' : 'Read both and see which fits.')
    : (many ? 'Check each to see which fits.' : 'Check both to see which fits.');
  if (useTrop && useSid) {
    if (!b.tropHold && !b.sidHold) {
      return `${name} ${verb} ${esc(ntFromTo(b.tropSigns))} during the day (sidereal ${esc(ntFromTo(b.sidSigns))}). ${tip}`;
    }
    if (!b.tropHold) {
      return `${name} ${verb} ${esc(ntFromTo(b.tropSigns))} during the day (its sidereal sign stayed in ${esc(b.sidSigns[0])} all day). ${tip}`;
    }
    return `${name} ${verb} ${esc(ntFromTo(b.sidSigns))} in the sidereal zodiac during the day (its tropical sign stayed in ${esc(b.tropSigns[0])} all day). ${tip}`;
  }
  if (useTrop) return `${name} ${verb} ${esc(ntFromTo(b.tropSigns))} during the day. ${tip}`;
  return `${name} ${verb} ${esc(ntFromTo(b.sidSigns))} in the sidereal zodiac during the day. ${tip}`;
}

function notimePane() {
  const D = notimeData();
  const westOn = sysOn('west'), vedicOn = sysOn('vedic');
  const useTrop = westOn || !vedicOn, useSid = vedicOn;
  const planets = D.bodies.filter(b => OUT_TEN.includes(b.id));
  const steadyPlanets = planets.filter(b => (!useTrop || b.tropHold) && (!useSid || b.sidHold));
  const movingPlanets = planets.filter(b => !steadyPlanets.includes(b));
  const starOk = D.stars.length === 1, tithiOk = D.tithis.length === 1;

  // Box 1: You can trust these (only planets that hold in every active zodiac)
  const lead = tu()
    ? 'This chart has no birth time, so it uses 12:00 noon as a stand-in. Everything below stays the same from midnight to midnight on this birth date, whatever hour you were born.'
    : 'This chart has a birth time entered. Even without a birth time, everything below would still stay the same all day on this birth date.';
  const sun = steadyPlanets.find(b => b.id === 'sun');
  const sunLine = sun
    ? `<p>Your Sun is in ${ntSignText(sun, useTrop, useSid)} all day, so that holds whatever the hour.</p>`
    : '';
  const otherSteady = sun ? steadyPlanets.filter(b => b.id !== 'sun') : steadyPlanets;
  const trustExtras = [];
  if (westOn && D.aspHold.length) {
    const sample = D.aspHold.slice(0, 4).map(a => `${nm(a.p1)} ${ASPN[a.type] || a.type.toLowerCase()} ${nm(a.p2)}`).join(', ');
    trustExtras.push(`<strong>Non-Moon planet aspects:</strong> ${D.aspHold.length} stay in place all day (such as ${esc(sample)}).`);
  }
  if (vedicOn && starOk && tithiOk) {
    trustExtras.push(`Your birth star (${esc(D.stars[0])}) and lunar day (${esc(ntTithiLabel(D.tithis[0]))}) stay the same all day.`);
  } else if (vedicOn && starOk) {
    trustExtras.push(`Your birth star (${esc(D.stars[0])}) stays the same all day.`);
  } else if (vedicOn && tithiOk) {
    trustExtras.push(`Your lunar day (${esc(ntTithiLabel(D.tithis[0]))}) stays the same all day.`);
  }
  if (vedicOn && D.dasha.status === 'hold') {
    trustExtras.push(`Your running Vimshottari main period (${esc(D.dasha.lord)}) stays the same all day for the wheel’s date, though its exact start and end dates need the birth time.`);
  }
  const trustList = otherSteady.map(b => `<li><strong>${glyphHTML(b.id)} ${esc(nm(b.id))}:</strong> ${ntSignText(b, useTrop, useSid)}</li>`)
    .concat(trustExtras.map(t => `<li>${t}</li>`));
  let h = box('You can trust these',
    `<p class="lead">${lead}</p>` +
    sunLine +
    (trustList.length ? `<ul class="list">${trustList.join('')}</ul>` : '<p class="muted">No planet kept the same sign all day in the selected zodiac.</p>')
  );

  // Box 2: These depend on the hour (only what actually changed on this birth date)
  const hourLines = movingPlanets.map(b => `<li>${ntMoveLine(b, useTrop, useSid)}</li>`);
  if (vedicOn && !starOk) {
    hourLines.push(`<li>Your birth star (nakshatra) changed ${esc(ntFromTo(D.stars))} during the day. ${D.stars.length > 2 ? 'Read each and see which fits.' : 'Read both and see which fits.'}</li>`);
  }
  if (vedicOn && !tithiOk) {
    hourLines.push(`<li>Your lunar day (tithi) changed ${esc(ntFromTo(D.tithis.map(ntTithiLabel)))} during the day.</li>`);
  }
  if (vedicOn && D.dasha.status === 'shift') {
    hourLines.push(`<li>Your running Vimshottari main period on the wheel’s date changed ${esc(ntFromTo(D.dasha.lords))}.</li>`);
  }
  if (westOn && D.aspShift.length) {
    const sample = D.aspShift.slice(0, 4).map(a => `${nm(a.p1)}–${nm(a.p2)} (${a.types.map(t => ASPN[t] || t.toLowerCase()).join('/')})`).join(', ');
    hourLines.push(`<li>${D.aspShift.length === 1 ? 'One non-Moon aspect' : `${D.aspShift.length} non-Moon aspects`} moved into or out of range during the day: ${esc(sample)}${D.aspShift.length > 4 ? `, and ${D.aspShift.length - 4} more` : ''}.</li>`);
  }
  const steadyNote = `Every planet’s sign stayed the same all day${vedicOn && starOk && tithiOk ? ', along with your birth star and lunar day' : ''}. Even so, the Moon moved about ${D.span}° across this day (roughly ${D.half}° either side of noon), so exact Moon degrees and Moon aspects still depend on the hour.`;
  h += box('These depend on the hour',
    hourLines.length ? `<ul class="list">${hourLines.join('')}</ul>` : `<p>${steadyNote}</p>`
  );

  // Box 3: These need a birth time (concise, active-system-aware, jargon-free)
  const isUntimed = tu();
  const needItems = [
    `<strong>Rising sign, Midheaven and houses:</strong> these move through all twelve signs every day, ${isUntimed ? 'so the page hides them without a time.' : 'so they would be hidden without a time.'}`,
    `<strong>Exact Moon degree${vedicOn ? ' and star quarter (pada)' : ''}:</strong> on this birth day the Moon travelled about ${D.span}° (roughly ${D.half}° either side of noon), so Moon aspects${vedicOn ? ' and the quarter of your birth star' : ''} need the hour.`,
    '<strong>Day or night birth:</strong> whether you were born before or after sunrise or sunset changes several traditional chart rules.',
    '<strong>Timing periods and birthday charts:</strong> exact period dates, rising-sign periods and return charts need the birth time.',
    `<strong>Written readings:</strong> ${isUntimed ? 'the full written readings stay closed until a birth time is entered, so they do not guess your rising sign or houses.' : 'the full written readings would stay closed without a birth time, so they do not guess your rising sign or houses.'}`
  ];
  const editHow = inPlaces() || MOB()
    ? 'open the <strong>⋯</strong> menu at the top right and choose <strong>Edit birth data</strong>'
    : 'press <strong>Edit</strong> at the top of the page';
  const needClose = isUntimed
    ? `<p>When you find your birth time, ${editHow} to add it.</p>`
    : '<p>This chart already has a birth time entered, so those parts are open now.</p>';
  h += box('These need a birth time',
    `<ul class="list">${needItems.map(t => `<li>${t}</li>`).join('')}</ul>` +
    needClose
  );

  // One level down: Full list (closed in Simple, open in Advanced)
  const bodyRows = D.bodies.map(b => {
    const tCell = b.tropHold ? esc(b.tropSigns[0]) : `Changed ${esc(ntFromTo(b.tropSigns))}`;
    const sCell = b.sidHold ? esc(b.sidSigns[0]) : `Changed ${esc(ntFromTo(b.sidSigns))}`;
    const st = b.tropHold && b.sidHold ? ntPill('Holds all day', 'm')
      : b.tropHold || b.sidHold ? ntPill('Changes in one zodiac', 's')
        : ntPill('Changes in both', 'vs');
    return tr([`${glyphHTML(b.id)} ${esc(nm(b.id))}`, tCell, sCell, st]);
  });

  const specHold = [];
  if (vedicOn) {
    if (starOk) specHold.push(`<strong>Birth star (nakshatra):</strong> ${esc(D.stars[0])} holds all day (its quarter, or pada, still needs the birth time).`);
    if (tithiOk) specHold.push(`<strong>Lunar day (tithi):</strong> ${esc(ntTithiLabel(D.tithis[0]))} holds all day.`);
    if (D.yogas.length === 1) specHold.push(`<strong>Nitya yoga:</strong> ${esc(NITYA_YOGAS[D.yogas[0]])} holds all day.`);
    if (D.karanas.length === 1) specHold.push(`<strong>Karana:</strong> ${esc(karanaName(D.karanas[0]))} holds all day.`);
    if (D.akSlots.length === 1) specHold.push(`<strong>Soul planet (atmakaraka):</strong> ${esc(nm(D.akSlots[0]))} holds all day under the current karaka count.`);
    if (D.ishtaHolds) specHold.push('<strong>Ishta-devata seat:</strong> holds all day because both the soul planet and its Navamsha (D9) sign stay put.');
    if (D.d9Hold.length) specHold.push(`<strong>Navamsha (D9) signs that hold:</strong> ${esc(andList(D.d9Hold.map(nm)))}.`);
    if (D.dasha.status === 'hold') specHold.push(`<strong>Running Vimshottari main period:</strong> ${esc(D.dasha.lord)} holds across the day for the wheel’s date (exact start and end dates still need the birth time).`);
    if (D.birds.length === 1) specHold.push(`<strong>Birth bird (Pancha Pakshi):</strong> ${esc(SX.BIRD[D.birds[0]])} holds all day.`);
  }
  specHold.push('<strong>Non-Moon sky tools (in general):</strong> midpoints, the 90° dial, harmonics, fixed-star hits, and prenatal syzygy or eclipses usually hold all day (exact orbs still shift slightly for fast inner planets).');
  specHold.push('<strong>Day-level calendars &amp; fixed lists (in general):</strong> Maya Tzolk’in, Haab’ and Long Count, Tibetan birth year, Nine Star Ki, Mahabote, BaZi year, month and day pillars (except near a solar-term or late-night Zi-hour edge), Dead Sea Scrolls 4Q318, and non-Moon sky lists (Manazil, Xiu, Egyptian decans, MUL.APIN, Solomon and Goetia decans) usually hold all day.');
  specHold.push('<strong>Question and choice tools (in general):</strong> Horary, Prashna and Electional use the moment asked rather than the birth time.');

  const specNeed = [];
  if (vedicOn) {
    if (D.yogas.length > 1) specNeed.push(`<strong>Nitya yoga:</strong> changed ${esc(ntFromTo(D.yogas.map(y => NITYA_YOGAS[y])))} during the day.`);
    if (D.karanas.length > 1) specNeed.push(`<strong>Karana:</strong> changed ${esc(ntFromTo(D.karanas.map(karanaName)))} during the day.`);
    if (D.birds.length > 1) specNeed.push(`<strong>Birth bird (Pancha Pakshi):</strong> changed ${esc(ntFromTo(D.birds.map(b => SX.BIRD[b])))} during the day.`);
    if (D.akSlots.length > 1) specNeed.push(`<strong>Soul planet (atmakaraka):</strong> may be ${esc(orList(D.akSlots))}.`);
    if (!D.ishtaHolds) specNeed.push('<strong>Ishta-devata seat:</strong> not fixed without the birth time (either the soul planet or its Navamsha sign shifts).');
    if (D.d9Shift.length) specNeed.push(`<strong>Navamsha (D9) signs that shift:</strong> ${esc(andList(D.d9Shift.map(nm)))} (the Moon always crosses divisions in a day).`);
    if (D.dasha.status === 'shift') specNeed.push(`<strong>Running Vimshottari main period:</strong> changed ${esc(ntFromTo(D.dasha.lords))} on the wheel’s date.`);
  }
  specNeed.push('<strong>Divisional charts:</strong> D10 through D150 are switched off without a birth time; D2 through D9 have no divisional rising sign and hide any body that shifts sign during the day.');
  specNeed.push('<strong>Moon-based specialist readings:</strong> Moon midpoints and portraits, natal-Moon transits and eclipses, Kota pala, Past-life chapter (Karma Vipaka) and Born on a junction all depend on the hour.');
  specNeed.push('<strong>Angles-only &amp; local-sky tools:</strong> Lots (Fortune, Spirit, Eros, Necessity), Vertex and East Point, Arudha padas and special lagnas, Upagrahas, Astrocartography and Local space, Star parans and ziqpu stars, Hyleg and kadkhuda, Conception chart (Adhana), Ayurdaya, Tree of Life Ascendant (Earth) and Seven gates IC.');
  specNeed.push('<strong>Dasha dates, return charts &amp; rising-sign periods:</strong> Vimshottari, Yogini, Kalachakra and conditional dasha dates and sub-periods, Profections, Zodiacal Releasing, Jaimini Chara dasha, Firdaria, Decennials, Distributions, Primary directions, Huber Life Clock, Balbillus, Quotidian angles, Tripataki, Solar and Lunar Return charts, Varshaphal and Tithi Pravesha. Non-Moon return and outer-planet life-cycle dates are approximate (a few days out).');
  specNeed.push('<strong>Hour-dependent Vedic &amp; World systems:</strong> house-based yogas, Laghu Parashari functional natures, Shadbala, States of the planets (Avasthas), Curses of a past birth, Argala, Badhaka, Pushkara degrees, BaZi hour pillar (and exact Da Yun start date, about two months out), Zi Wei Dou Shu, Mandaean birth sign, Victor of the chart (Almuten) and Dead Sea Scrolls 4Q186.');

  const pBothHold = planets.filter(b => b.tropHold && b.sidHold).length;
  const fams = [
    ['signs', 'Planet signs (tropical & sidereal)',
      pBothHold === planets.length ? ntPill('All 10 hold', 'm') : ntPill(`${pBothHold} of ${planets.length} hold in both`, 's'),
      'Slow and inner planets usually hold all day; any planet near a sign edge and often the Moon change during the day.'],
    ['star', 'Birth star, pada & Panchanga',
      starOk && tithiOk ? ntPill('Star & tithi hold', 'm') : ntPill('Mixed', 's'),
      'Star (nakshatra), tithi, yoga, karana and birth bird hold only when unchanged across the day; the star’s quarter (pada) always needs the time.'],
    ['angles', 'Rising sign, Midheaven, houses & sect',
      ntPill('Needs a time', 'vs'),
      'All angles, houses, house rulers, day/night sect, Lots, Vertex, East Point, Arudhas, Upagrahas, ACG, Local space and parans depend on the birth hour.'],
    ['aspects', 'Aspects, midpoints & fixed stars',
      D.aspShift.length ? ntPill('Some shift', 's') : ntPill('Non-Moon hold', 'm'),
      'Non-Moon aspects that stay within orb all day, midpoints, dial, harmonics and fixed-star hits hold; Moon aspects and exact orbs shift.'],
    ['vargas', 'Divisional charts, soul planet & Ishta seat',
      D.ishtaHolds ? ntPill('Partial', 's') : ntPill('Needs a time', 'vs'),
      'D10–D150 are off. D2–D9 hide shifting bodies and have no lagna. Soul planet and Ishta seat hold only when unchanged across the day.'],
    ['vedic', 'Yogas, doshas, strength & states',
      ntPill('Mixed', 's'),
      'Sign-only combinations and non-hour doshas can hold when settled all day; house-based yogas, Shadbala, Avasthas, Curses, Argala, Badhaka and Junctions need the time.'],
    ['timing', 'Timing, dashas, returns & question charts',
      D.dasha.status === 'hold' ? ntPill('Main period holds', 's') : D.dasha.status === 'shift' ? ntPill('Period shifts', 'vs') : ntPill('Needs a time', 'vs'),
      'Dasha dates, sub-periods, rising-sign periods and return charts need the time; non-Moon return dates are approximate. Horary, Prashna and Electional use the moment asked.'],
    ['reading', 'Written readings & Overview',
      ntPill('Needs a time', 'vs'),
      'Reading: in plain words, Reading: this chart, Across all charts and AI reading stay closed without a time; Overview and What stands out stay open with notes where a time is missing.'],
    ['world', 'World calendars & sky lists',
      ntPill('Mixed', 's'),
      'Maya, Tibetan, Nine Star Ki, Mahabote, BaZi day/month/year pillars and non-Moon sky lists hold; BaZi hour pillar, Da Yun dates, Zi Wei, Mandaean, Victor, 4Q186 and sunset/sunrise day edges need the time.'],
    ['together', 'Two people (Together & matching)',
      ntPill('Partial', 's'),
      'Non-Moon cross-aspects hold when neither chart shifts; Moon-based kuta matching, Kuja, composite and Davison rising signs, and partner birth-time effects are shown as ranges or left out.']
  ];

  h += `<section class="box ntfullbox"><details class="outrules ntfull"${S.advanced ? ' open' : ''}>` +
    `<summary>Full list: every body, specialist tools and all ten areas</summary>` +
    `<h4>All twelve bodies (tropical and sidereal)</h4>` +
    `<div class="tw"><table><thead><tr><th>Body</th><th>Tropical sign</th><th>Sidereal sign</th><th>Status</th></tr></thead><tbody>${bodyRows.join('')}</tbody></table></div>` +
    `<h4>Specialist details that hold</h4>` +
    `<ul class="list">${specHold.map(t => `<li>${t}</li>`).join('')}</ul>` +
    `<h4>Specialist details that depend on the hour</h4>` +
    `<ul class="list">${specNeed.map(t => `<li>${t}</li>`).join('')}</ul>` +
    `<h4>All ten areas of the page</h4>` +
    `<p class="small muted">Every area of Mazalot Orrery is accounted for below, so nothing relies silently on the midday stand-in.</p>` +
    `<div class="tw"><table><thead><tr><th>Area</th><th>Without a time</th><th>What holds and what needs a time</th></tr></thead><tbody>` +
    fams.map(([k, label, status, note]) => `<tr data-family="${k}"><td><strong>${esc(label)}</strong></td><td>${status}</td><td>${esc(note)}</td></tr>`).join('') +
    `</tbody></table></div>` +
    GUESS_S('notime', 'Each birth day runs from local midnight to the next local midnight in the birthplace’s zone, checked across 25 evenly spaced hourly samples (reusing the page’s day-sky check with Astronomy Engine and the selected ayanamsa, so 23- and 25-hour clock-change days are covered). ¶What an hourly check can miss¶A very brief retrograde dip or a boundary crossing lasting under an hour — or a solar-term or late-night Zi-hour edge in BaZi — is not caught by hourly samples alone. ¶Public mode¶This panel never prints the chart’s name, birthplace, coordinates, time zone name, sunrise or sunset clock times, or private notes.') +
    `</details></section>`;
  return h;
}
