// ---------- eclipse hit-scanner ----------
const EC_CACHE = new Map(); // the ephemeris and the eclipse list ask for different windows; holds node places: setNode empties it
function ecList(y0, years) {
  const key = y0 + '|' + years; const kept = EC_CACHE.get(key); if (kept) { EC_CACHE.delete(key); EC_CACHE.set(key, kept); return kept; } // moved to the end: the first entry is the least recently used
  const span = [new Date(Date.UTC(y0, 0, 1)), new Date(Date.UTC(y0 + years, 0, 1))], out = [...E.eclipses(true, ...span), ...E.eclipses(false, ...span)].sort((a, b) => a.date - b.date);
  for (const x of out) x.sid = E.norm(x.lon - E.lahiri(E.time(x.date)));
  if (EC_CACHE.size >= 6) EC_CACHE.delete(EC_CACHE.keys().next().value);
  EC_CACHE.set(key, out); return out;
}
function ecTargets() {
  const T = [], add = (id, label, lon, zod) => { if (isFinite(lon)) T.push({ id, label, lon: E.norm(lon), zod }); };
  add('node_true', 'Rahu (North Node)', NAT.node_true.trop, 't'); add('snode_true', 'Ketu (South Node)', NAT.snode_true.trop, 't');
  if (!tu()) { add('asc', 'Ascendant', NAT.asc.trop, 't'); add('dsc', 'Descendant', NAT.asc.trop + 180, 't'); add('mc', 'Midheaven', NAT.mc.trop, 't'); add('ic', 'Imum Coeli', NAT.mc.trop + 180, 't'); }
  for (const id of ['lilith_mean', 'lilith_interp', 'lilith_true']) if (NAT[id]) add(id, nm(id), NAT[id].trop, 't');
  KNOT_INFO.forEach((k, j) => add('knot' + j, `Gandanta knot, ${k[0]}`, j * 120, 's'));
  if (TM.ecPlanets) for (const id of ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto']) if (NAT[id] && !(tu() && id === 'moon')) add(id, nm(id), NAT[id].trop, 't');
  return T;
}
const EC_KIND = { total: 'Total', annular: 'Annular', partial: 'Partial', hybrid: 'Hybrid', penumbral: 'Penumbral' };
function eclipsePane() {
  const y0 = TM.ecFrom || new Date().getUTCFullYear(), years = TM.ecYears || 10, orb = TM.ecOrb || 3, tz = tzOf();
  const list = ecList(y0, years), T = ecTargets(), rows = [];
  let nHit = 0;
  for (const x of list) {
    const hits = T.map(t => ({ t, d: E.sep(t.zod === 's' ? x.sid : x.lon, t.lon) })).filter(h => h.d <= orb).sort((a, b) => a.d - b.d);
    if (hits.length) nHit++;
    if (!hits.length && !TM.ecAll) continue;
    rows.push(tr([`${fdate(x.date, tz)}<br>${dayBtn(x.date, tz)}`, `${EC_KIND[x.kind] || x.kind} ${x.sol ? 'solar' : 'lunar'}`, `${posShort(x.lon)}<br><span class="tiny muted">${sidLabel(x.sid)}</span>`, hits.length ? hits.map(h => `<strong>${esc(h.t.label)}</strong> (${dms(h.d)})`).join('<br>') + (sarosReturns(x) ? '<br><span class="pill s">returning prenatal series</span>' : '') : '<span class="muted">none</span>', sarosCell(x, tz, false, list)], hits.length ? 'class="cur"' : ''));
  }
  const yNow = new Date().getUTCFullYear();
  let h = `<p class="lead">Eclipses from ${y0} to ${y0 + years - 1} that fall within ${orb}° of the birth nodes${tu() ? '' : ', angles'}, Black Moons or the three gandanta knots${TM.ecPlanets ? ', or a birth planet' : ''}: ${nHit} of ${list.length}.${tu() ? ' The birth time is unknown, so the angles are left out.' : ''}</p>`;
  if (tu() && TM.ecPlanets) h += `<p class="note" role="note">${WX_MOON_OUT}</p>`;
  h += `<div class="subnav" role="group" aria-label="Years"><span class="tiny" style="align-self:center">From:</span>${tmChips('ecFrom', [[yNow - 10, yNow - 10], [yNow, yNow], [BIRTH.date.getUTCFullYear(), 'birth year']])}<span class="tiny" style="align-self:center;margin-left:8px">Span:</span>${tmChips('ecYears', [[10, '10 years'], [20, '20 years'], [50, '50 years']])}<span class="tiny" style="align-self:center;margin-left:8px">Orb:</span>${tmChips('ecOrb', [[1, '1°'], [3, '3°'], [5, '5°']])}</div>`;
  h += `<div class="subnav" role="group" aria-label="Show">${tmChips('ecPlanets', [[1, 'Include birth planets'], [0, 'Nodes, angles, Black Moons, knots']])}${tmChips('ecAll', [[1, 'List every eclipse'], [0, 'Only hits']])}</div>`;
  h += rows.length ? table(['Date', 'Eclipse', 'Where (tropical; sidereal)', 'Falls on', 'Saros series'], rows) : '<p class="muted">No eclipse in this span falls within the orb of these points.</p>';
  h += GUESS_S('eclipse', `Eclipses are found worldwide, whether or not they can be seen at any one place. The eclipse degree is the Sun's longitude at the greatest solar eclipse, or the Moon's at the middle of a lunar eclipse. ¶Types and shadow¶The types are those of NASA's catalogues (Espenak and Meeus); a hybrid eclipse is annular on part of its path and total on the rest. The size of the Earth's shadow follows Danjon's rule, as there. Sources that use Chauvenet's rule make the shadow slightly larger and call a few penumbral eclipses partial, such as the one of 3 March 1988. ¶Zodiacs and orb¶The nodes, angles and Black Moons are compared in the tropical zodiac; the gandanta knots (0° Aries, 0° Leo and 0° Sagittarius sidereal, where a water sign meets a fire sign) are compared sidereally, with the Lahiri ayanamsa. Orb ${orb}°, measured along the ecliptic.`) + GUESS_S('saros', 'Saros numbers count from the reference eclipses of 8 April 2024 (solar, Saros 139) and 8 November 2022 (lunar, Saros 136): eclipses 358 lunations apart (one inex) sit in neighbouring series, and eclipses 223 lunations apart (one saros, about 18 years 11 days 8 hours) sit in the same series. ¶Members and returns¶The member number counts from the first eclipse of the series in NASA\'s Saros catalogues (Espenak and Meeus). A hit from the same series as the prenatal solar or lunar eclipse is marked as a returning prenatal series.');
  return box('Eclipse hits', h);
}

