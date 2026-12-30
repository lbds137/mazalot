// ---------- v5 item 12: Ayanamsa comparator ----------
const AY_PREC = T => (5029.0966 * T + 1.11113 * T * T) / 3600; // general precession in longitude since J2000, degrees
const AY_T = d => (d.getTime() / 864e5 + 2440587.5 - 2451545) / 36525;
// Every ayanamsa here is counted from the true equinox of date (nutation included), as the longitudes it is taken from are.
const AY_FROM = (jd0, ay0) => d => ay0 + AY_PREC(AY_T(d)) - AY_PREC((jd0 - 2451545) / 36525) + E.nutLon(E.time(d));
function ayTrueChitra(d) { // Spica (alpha Virginis) held at 180° sidereal: J2000 position with proper motion and the yearly aberration of its light (up to about 21″), precessed and nutated to the date
  const A = E.A, yrs = (d.getTime() / 864e5 + 2440587.5 - 2451545) / 365.25, r2d = 180 / Math.PI;
  const ra = (201.2982475 + yrs * (-42.35e-3 / 3600) / Math.cos(-11.1613194 / r2d)) / r2d, de = (-11.1613194 + yrs * (-30.67e-3 / 3600)) / r2d;
  const t = A.MakeTime(d), s = A.BaryState(A.Body.Earth, t), c = A.C_AUDAY; // the Earth's velocity over that of light tilts the line of sight
  const v = new A.Vector(Math.cos(de) * Math.cos(ra) + s.vx / c, Math.cos(de) * Math.sin(ra) + s.vy / c, Math.sin(de) + s.vz / c, t), e = A.RotateVector(A.Rotation_EQJ_ECT(t), v);
  return E.norm(Math.atan2(e.y, e.x) * r2d - 180);
}
const AYANAMSAS = [
  ['lahiri', 'Lahiri', d => E.lahiri0(E.time(d)), 'Indian Calendar Reform Committee (1956), the page\'s default'],
  ['chitra', 'True Chitra', ayTrueChitra, 'Spica kept at exactly 0° Libra (180°) on the date'],
  ['raman', 'Raman', AY_FROM(2415020, 360 - 338.98556), 'B. V. Raman: 21°00′52″ at 1900'],
  ['kp', 'Krishnamurti (KP)', AY_FROM(2415020, 360 - 337.636111), 'K. S. Krishnamurti: 22°21′50″ at 1900'],
  ['ss', 'Surya Siddhanta', AY_FROM(1903396.8128654, 0), 'zero in 499 CE (the Siddhantic epoch), carried forward by modern precession']
];
const AY_VARGAS = [1, 2, 3, 4, 7, 9, 10, 12, 16, 20, 24, 27, 30, 40, 45, 60];
function ayCompare() {
  return jyMemo('aycmp', '', () => {
    const d = BIRTH.date, ids = JY_PL.concat(tu() ? [] : ['asc']);
    return AYANAMSAS.map(([k, n, f, why]) => {
      const ay = f(d), pos = {};
      ids.forEach(id => { const sid = E.norm(NAT[id].trop - ay); pos[id] = { sid, nak: E.nak(sid), v: AY_VARGAS.map(n => n === 1 ? Math.floor(sid / 30) : E.varga(sid, n).sign) }; });
      return { k, n, ay, why, pos };
    });
  });
}
function ayanamsaPane() {
  const R = ayCompare(), ref = R.find(r => r.k === V5.ayRef) || R[0], dms = x => { const s = Math.round(x * 3600); return `${Math.floor(s / 3600)}°${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}′${String(s % 60).padStart(2, '0')}″`; };
  const ids = tu() ? JY_PL.filter(id => id !== 'moon') : JY_PL.concat('asc'), lbl = id => id === 'asc' ? 'Lagna' : esc(nm(id));
  let h = `<p class="lead">The sidereal zodiac needs a starting point, and schools disagree on where it sits. This compares five ayanamsas at the birth moment and shows which signs, stars and divisional charts move when you change it.</p>`;
  h += table(['Ayanamsa', 'At birth', 'Against Lahiri', 'Definition'], R.map(r => tr([`<strong>${r.n}</strong>`, dms(r.ay), `${r.ay - R[0].ay >= 0 ? '+' : '−'}${dms(Math.abs(r.ay - R[0].ay))}`, `<span class="tiny">${esc(r.why)}</span>`], r === ref ? 'class="cur"' : '')));
  h += v5Chips('ayRef', R.map(r => [r.k, r.n.replace(' (this page)', '')]), 'Compare against') + v5Chips('ayDetail', [['lagna', 'Lagna by varga'], ['planets', 'Grahas'], ['stars', 'Stars and padas']], 'Show');
  // without a birth time: whether this graha's sign in the nth division changed during the day under any of the five
  // one memo entry for them all: one per graha and division would push everything else out of the cache, the day's sky included
  const opened = () => jyMemo('ayopen', '', () => { const sky = daySky(); return new Set(JY_PL.flatMap(id => AY_VARGAS.filter(n => n > 1 && R.some(r => new Set(sky.map(N => E.varga(E.norm(N[id].sid + r.pos[id].sid - NAT[id].sid), n).sign)).size > 1)).map(n => id + '|' + n))); });
  const open = (id, n) => tu() && n > 1 && (id === 'moon' || opened().has(id + '|' + n));
  const cell = (r, id, j) => { const s = r.pos[id].v[j], diff = s !== ref.pos[id].v[j]; return diff ? `<strong class="gold">${SIGNS[s].slice(0, 3)}</strong>` : `<span class="muted">${SIGNS[s].slice(0, 3)}</span>`; };
  if (tu() && V5.ayDetail !== 'lagna') h += v5Need('The Moon is left out: without a birth time her pada and divisional charts are not known.');
  if (V5.ayDetail === 'lagna') {
    if (tu()) h += v5Need('The lagna needs the birth time.');
    else h += table(['Varga'].concat(R.map(r => r.n.replace(' (this page)', ''))), AY_VARGAS.map((n, j) => tr([`D${n}`].concat(R.map(r => cell(r, 'asc', j))))));
  } else if (V5.ayDetail === 'planets') {
    h += table(['Graha', 'Vargas that change sign (against ' + ref.n.replace(' (this page)', '') + ')'], ids.map(id => { const unknown = AY_VARGAS.filter(n => open(id, n)), ch = AY_VARGAS.filter((n, j) => !open(id, n) && R.some(r => r.pos[id].v[j] !== ref.pos[id].v[j])); return tr([lbl(id), (ch.length ? ch.map(n => { const j = AY_VARGAS.indexOf(n); return `D${n}: ${R.map(r => `${r.n.split(' ')[0]} ${SIGNS[r.pos[id].v[j]].slice(0, 3)}`).join(', ')}`; }).join('<br>') : `<span class="muted">none: the same sign in every ${unknown.length ? 'known ' : ''}varga under all five</span>`) + (unknown.length ? `<br><span class="tiny">Unknown without a birth time: ${unknown.map(n => 'D' + n).join(', ')}</span>` : '')]); }));
  } else {
    h += table(['Graha'].concat(R.map(r => r.n.replace(' (this page)', ''))), ids.map(id => tr([lbl(id)].concat(R.map(r => { const n = r.pos[id].nak, rn = ref.pos[id].nak, diff = n.i !== rn.i || n.pada !== rn.pada; return `<span class="${diff ? 'gold' : 'muted'}">${esc(NAK_SHORT(n.name))} ${open(id, 9) ? '(pada unknown)' : n.pada}</span><br><span class="tiny">${posShort(r.pos[id].sid)}</span>`; })))));
  }
  h += `<p class="tiny">Gold: differs from ${esc(ref.n)}. Signs here are computed from the birth positions with each ayanamsa; the rest of the page keeps ${ayWord()}.</p>`;
  h += GUESS_S('ayanamsa', 'Lahiri is the page\'s default (precessed from the 1956 Calendar Reform value). ¶Nutation¶Every value here includes nutation, the small nodding of the Earth\'s axis (up to about 19″), because the longitudes it is taken from include it too; the sidereal places are then free of it. A printed table of mean ayanamsas can differ by that much. ¶Starting values¶Raman, Krishnamurti and Surya Siddhanta use the Swiss Ephemeris starting values (J1900 for Raman and KP, 499 CE for Surya Siddhanta) carried by the IAU general precession in longitude; Swiss Ephemeris applies its own precession models, so its figures can differ by a few arcseconds. ¶Surya Siddhanta and Chitra¶The Surya Siddhanta value is the zero-point only: the text\'s own trepidation (an oscillation of up to 27°) is not modelled. True Chitra puts Spica (Hipparcos J2000 position with proper motion, the yearly aberration of its light, precessed and nutated to the date) at exactly 180°: its apparent place, as Swiss Ephemeris takes it.');
  return box('Ayanamsa comparator', h);
}
JY_SUBS.push(['ayanamsa', 'Ayanamsas']); JY_EXTRA.ayanamsa = ayanamsaPane;
