// ---------- Jyotish sub "Across systems": which techniques name each planet and point ----------
const TALLY_PTS = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'node_true', 'snode_true', 'uranus', 'neptune', 'pluto', 'lilith_mean', 'asc', 'mc'];
const TALLY_ANGLE_ORB = 5;
function tallyTechniques() {
  const T = [], add = (key, label, ids, note) => T.push({ key, label, ids: [...new Set(ids.filter(id => id && NAT[id]))], note: note || '' });
  const timed = !tu();
  // atmakaraka (highest degree in sign, by the page's choice of seven or eight) and ishta seat (12th from the karakamsha in the navamsha, occupant or lord; grahas aspecting it)
  const { ak, seat, occ, open, why } = ishtaSeat(), akOpen = atmaUnsure();
  if (!akOpen) add('ak', 'Atmakaraka', [ak]);
  if (!open) {
    add('ishta', 'Ishta seat (occupant, or its lord)', occ.length ? occ : [coLordPick(seat).lord]);
    add('ishtasp', 'Aspects the ishta seat (navamsha rasi drishti)', JY_PL.filter(id => !vargaOpen(id, 9) && rasiAspects(E.varga(NAT[id].sid, 9).sign, seat)));
  }
  if (timed) {
    const h5 = (signOfSid(NAT.asc.sid) + 4) % 12, in5 = JY_PL.filter(id => signOfSid(NAT[id].sid) === h5);
    add('h5', '5th house (occupant, or its lord)', in5.length ? in5 : [coLordPick(h5).lord]);
    add('ruler', 'Chart ruler (tropical and Vedic)', [RULER[Math.floor(NAT.asc.trop / 30)], RULER[signOfSid(NAT.asc.sid)]]);
  }
  // period lords at the date in the controls
  const { md, ad } = currentDasha(S.date), yg = currentYogini(S.date);
  if (timed) { // without a birth time there are no periods, and "none" would read as a finding
    add('vim', 'Vimshottari lords now (MD, AD)', [md && lordId(md.lord), ad && lordId(ad.lord)], `at ${fdate(S.date)}`);
    add('yog', 'Yogini lords now (MD, AD)', [yg.md && lordId(yg.md.ruler), yg.ad && lordId(yg.ad.ruler)], `at ${fdate(S.date)}`);
  }
  // Kalanala: grahas whose star, counted from the birth Sun's star, sits on a named point of the trident (1, 2, 28 tips; 9, 21 side prongs)
  const s28 = nak28(NAT.sun.sid), kOf = id => (nak28(NAT[id].sid) - s28 + 28) % 28 + 1;
  add('kalanala', 'Kalanala named points (counts 1, 2, 28, 9, 21 from the Sun\'s star)', JY_PL.filter(id => id !== 'sun' && [1, 2, 28, 9, 21].includes(kOf(id))), 'the Sun is the base star and is not counted');
  add('gandanta', 'Gandanta', TALLY_PTS.filter(id => NAT[id] && !(tu() && (id === 'asc' || id === 'mc' || id === 'moon')) && E.gandanta(NAT[id].sid)));
  // chakra: points placed (planet layer map) in a centre the letter layer lights
  const lit = new Set(chakraLetterHits().map(h => h.petal.c)), map = chakraMap();
  add('chakra', 'Chakra lit by the letter layer', Object.keys(map).filter(id => lit.has(map[id])));
  if (timed) {
    const ang = [['asc', 0], ['asc', 180], ['mc', 0], ['mc', 180]];
    add('angles', `On an angle (within ${TALLY_ANGLE_ORB}°)`, TALLY_PTS.filter(id => NAT[id] && id !== 'asc' && id !== 'mc' && ang.some(([a, o]) => E.sep(NAT[id].trop, NAT[a].trop + o) <= TALLY_ANGLE_ORB)));
  }
  const figL = { name: 'tropical', inner: FIG_IDS.filter(id => NAT[id]).map(id => ({ id, key: 'n:' + id, lon: NAT[id].trop })) };
  const figs = findFigures(figL);
  add('figures', 'Member of an aspect figure', figs.flatMap(f => f.ids), figs.length ? figs.map(f => f.name).join(', ') : 'none found');
  const gal = galContactsAll();
  add('deepsky', 'Conjunct a galactic point', gal.map(x => x.id), gal.length ? gal.map(x => `${nm(x.id)} with ${nm(x.g)}`).join(', ') : 'none within the orb');
  return { T, timed, open, why, akOpen };
}
function tallyPane() {
  const { T, timed, open, why, akOpen } = tallyTechniques();
  const pts = TALLY_PTS.filter(id => NAT[id] && !(!timed && (id === 'asc' || id === 'mc')));
  const rows = pts.map(id => { const named = T.filter(t => t.ids.includes(id)); return tr([`${glyphHTML(id)} ${esc(nm(id))}`, named.length ? named.map(t => esc(t.label)).join('<br>') : '<span class="muted">—</span>', String(named.length)]); });
  let h = `<p class="lead">For each planet and point, the techniques on this page that name it. <span class="interptag">this tool's interpretation</span></p><p class="small">The count is how many of the ${T.length} techniques listed below name it. It is a tally, not a weighting and not evidence: the list of techniques was chosen for this tool, and techniques picked after looking at a chart can always be made to agree.</p>`;
  h += table(['Point', 'Named by', 'Count'], rows);
  h += `<h4>Techniques</h4>` + ul(T.map(t => `<strong>${esc(t.label)}</strong>: ${t.ids.length ? andList(t.ids.map(id => esc(nm(id)))) : 'none'}${t.note ? ` <span class="tiny muted">(${esc(t.note)})</span>` : ''}`));
  if (!timed) h += `<p class="small" role="note">The birth time is unknown, so the 5th house, the chart ruler, the angles and the dasha lords are left out, ${open ? `and so are the ${akOpen ? 'atmakaraka line and the ' : ''}two ishta seat lines: ${esc(why)}` : 'and the ishta seat lines count no planet whose navamsha changes during the day, the Moon among them'}.</p>`;
  h += GUESS_S('tally', `Each technique is computed as elsewhere on this page: the atmakaraka from ${V5.karakas === '8' ? 'eight grahas with Rahu' : 'the seven planets'}; the ishta seat 12th from the karakamsha in the navamsha (occupant, or its lord by the co-lord setting) and the grahas aspecting it by rasi drishti; ¶Houses and lords¶the 5th house from the sidereal Lagna; the chart ruler as the lord of the rising sign in both zodiacs; Vimshottari and Yogini lords at the date in the controls; ¶Stars and joins¶Kalanala counted in 28 stars from the birth Sun's star, taking the three tips (1, 2, 28) and the side-prong tips (9, 21), with the Sun itself left out as the base; gandanta at the water-fire joins; ¶Centres and contacts¶the chakra centres lit by the Moon's and Lagna's syllables, through the planet map on the Chakras sub; angles within ${TALLY_ANGLE_ORB}° (tropical); members of aspect figures on the tropical wheel; and natal points conjunct a galactic point. ¶How counting works¶Each technique counts once per point, and counts whether or not its layer is switched on in the display (the Super-Galactic Center only when it is on). The list of techniques is a choice made for this tool.`);
  return box('Across systems: which techniques name each point', h);
}
JY_SUBS.push(['tally', 'Across systems']); JY_EXTRA.tally = tallyPane;
