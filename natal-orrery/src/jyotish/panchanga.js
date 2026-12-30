// ---------- v5 item 2: Panchanga at birth or for any date ----------
const TITHI_NAMES = ['Pratipada', 'Dvitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dvadashi', 'Trayodashi', 'Chaturdashi'];
const NITYA_YOGAS = ['Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti', 'Shula', 'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyana', 'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti'];
const NITYA_YOGA_HARD = [0, 5, 8, 9, 12, 14, 16, 18, 26]; // the yogas the texts mark as inauspicious
const KARANA_MOVE = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti'];
const VARA = [['Ravivara', 'sun'], ['Somavara', 'moon'], ['Mangalavara', 'mars'], ['Budhavara', 'mercury'], ['Guruvara', 'jupiter'], ['Shukravara', 'venus'], ['Shanivara', 'saturn']];
const tithiName = t => t === 15 ? 'Purnima' : t === 30 ? 'Amavasya' : TITHI_NAMES[(t - 1) % 15];
const karanaName = k => k === 0 ? 'Kimstughna' : k === 57 ? 'Shakuni' : k === 58 ? 'Chatushpada' : k === 59 ? 'Naga' : KARANA_MOVE[(k - 1) % 7];
// angle functions of time (degrees, increasing)
const v5Elong = d => E.norm(E.bodyEcl('Moon', d).lon - E.bodyEcl('Sun', d).lon);
const v5MoonSid = d => E.norm(E.bodyEcl('Moon', d).lon - jyAy(d));
const v5YogaSum = d => E.norm(E.bodyEcl('Moon', d).lon + E.bodyEcl('Sun', d).lon - 2 * jyAy(d));
// the moment an increasing angle passes target, searching forward (dir 1) or back (dir -1) from d0
function v5Cross(fn, d0, target, dir, maxDays) {
  const diff = t => ((fn(new Date(t)) - target + 540) % 360) - 180, step = 2 * 3600e3 * dir, a = d0.getTime();
  let t0 = a, f0 = diff(a);
  for (let t = a + step; Math.abs(t - a) <= (maxDays || 3) * 864e5; t += step) {
    const f1 = diff(t);
    const hit = dir > 0 ? f0 < 0 && f1 >= 0 && f1 - f0 < 90 : f0 >= 0 && f1 < 0 && f0 - f1 < 90;
    if (hit) { let lo = Math.min(t0, t), hi = Math.max(t0, t); for (let i = 0; i < 32; i++) { const m = (lo + hi) / 2; if (diff(m) < 0) lo = m; else hi = m; } return new Date(hi); }
    t0 = t; f0 = f1;
  }
  return null;
}
function panchangaAt(d, lat, lng) {
  const el = v5Elong(d), ms = v5MoonSid(d), ys = v5YogaSum(d);
  const t = Math.floor(el / 12) + 1, k = Math.floor(el / 6), n = Math.floor(ms / (40 / 3)), y = Math.floor(ys / (40 / 3));
  const span = (fn, w, i) => ({ start: v5Cross(fn, d, i * w, -1), end: v5Cross(fn, d, ((i + 1) * w) % 360, 1) });
  const sr = v5Sunrises(d, lat, lng), lmt = x => new Date(x.getTime() + lng / 15 * 3600e3);
  const vDay = sr.rise ? lmt(sr.rise).getUTCDay() : lmt(d).getUTCDay();
  return { d, el, t, k, n, y, ms, pada: Math.floor((ms % (40 / 3)) / (10 / 3)) + 1, tithi: span(v5Elong, 12, t - 1), karana: span(v5Elong, 6, k), nak: span(v5MoonSid, 40 / 3, n), yoga: span(v5YogaSum, 40 / 3, y), vara: vDay, sr };
}
function panchangaPane() {
  const birth = V5.pWhen === 'birth', p = birth ? { lat: BIRTH.lat, lng: BIRTH.lng, tz: PLACES.birth.tz, name: 'the birthplace' } : place(), tz = birth ? PLACES.birth.tz : tzOf();
  const d = birth ? BIRTH.date : S.date;
  const P = jyMemo('panch', d.getTime() + '|' + p.lat + '|' + p.lng, () => panchangaAt(d, p.lat, p.lng));
  const when = x => x ? fdt(x, tz) : '—', rng = s => `<span class="tiny muted">${when(s.start)} → ${when(s.end)}</span>`;
  const paksha = P.t <= 15 ? 'Shukla (waxing)' : 'Krishna (waning)', tn = tithiName(P.t), kn = karanaName(P.k), nak = E.NAK[P.n], yg = NITYA_YOGAS[P.y], [vn, vl] = VARA[P.vara];
  const nity = P.t === 15 ? `${lensDeity('tithi', 15)} (full Moon)` : lensDeity('tithi', P.t);
  let h = `<p class="lead">The five limbs of the day: the lunar day (tithi), the weekday (vara), the Moon's star (nakshatra), the yoga of Sun and Moon together, and the half-tithi (karana).</p>`;
  h += v5Chips('pWhen', [['birth', 'At birth'], ['date', 'At the date in the controls']], 'When');
  h += `<p class="tiny muted">${birth ? `Birth moment, ${when(d)}, at the birthplace.` : `${when(d)} at ${p.name === 'Birthplace' || !p.name ? 'the birthplace' : esc(p.name)}.`}${tu() && birth ? ' The birth time is unknown, so the limbs that change within the day (tithi, nakshatra, yoga, karana) may differ.' : ''}</p>`;
  h += `<div class="tw"><table><thead><tr><th>Limb</th><th>Value</th><th>Runs</th><th>How</th></tr></thead><tbody>`;
  h += tr(['<strong>Tithi</strong>', `${paksha} ${P.t <= 15 ? P.t : P.t - 15}: <strong>${tn}</strong> (tithi ${P.t} of 30)${S.shakta ? `<br><span class="tiny">Nitya: <strong>${esc(nity)}</strong>, with Lalita as the sixteenth</span>` : ''}`, rng(P.tithi), `<span class="tiny">Moon ${P.el.toFixed(2)}° ahead of the Sun; one tithi per 12°</span>`]);
  h += tr(['<strong>Vara</strong>', `<strong>${vn}</strong>, the day of ${['sun', 'moon'].includes(vl) ? 'the ' : ''}${esc(nm(vl))}`, `<span class="tiny muted">from sunrise${S.redact ? '' : ' ' + when(P.sr.rise)}</span>`, '<span class="tiny">the weekday runs from sunrise to sunrise</span>']);
  h += tr(['<strong>Nakshatra</strong>', `<strong>${esc(nak)}</strong> ${tu() && birth ? '(pada unknown)' : `pada ${P.pada}`} <span class="tiny">(${esc(lensDeity('nak', nak))})</span>`, rng(P.nak), `<span class="tiny">sidereal Moon ${P.ms.toFixed(2)}°; 13°20′ each</span>`]);
  h += tr(['<strong>Yoga</strong>', `<strong>${yg}</strong> (${P.y + 1} of 27)${NITYA_YOGA_HARD.includes(P.y) ? ' ' + tag('marked hard', 'vs') : ''}`, rng(P.yoga), '<span class="tiny">sidereal Sun + Moon, in 13°20′ steps</span>']);
  h += tr(['<strong>Karana</strong>', `<strong>${kn}</strong> (${P.k + 1} of 60)${kn === 'Vishti' ? ' ' + tag('Vishti (Bhadra)', 'vs') : ''}`, rng(P.karana), '<span class="tiny">half a tithi, 6°; seven movable karanas cycle, four fixed ones close the month</span>']);
  h += `</tbody></table></div>`;
  if (S.redact) h += `<p class="tiny">${SUN_HIDDEN}</p>`;
  else if (P.sr.rise) h += `<p class="tiny">Sunrise ${when(P.sr.rise)}${P.sr.set ? ', sunset ' + when(P.sr.set) : ''}${P.sr.next ? ', next sunrise ' + when(P.sr.next) : ''}.</p>`;
  h += GUESS_S('panchanga', 'True (drik) positions from the Astronomy Engine, sidereal by Lahiri. Tithi and karana from the Moon\'s elongation from the Sun; nakshatra from the sidereal Moon; yoga from the sum of the sidereal Sun and Moon. ¶Times and Nitya¶The weekday changes at local sunrise (upper limb, with refraction), not at midnight. Start and end times are found by search, to the minute. The Nitya follows the tithi as elsewhere in this page: Kameshvari to Chitra through the bright half, back from Chitra to Kameshvari through the dark half, with Lalita as the sixteenth.');
  return box('Panchanga', h);
}
JY_SUBS.push(['panchanga', 'Panchanga']); JY_EXTRA.panchanga = panchangaPane;
