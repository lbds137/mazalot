// ---------- the almanac: what the sky does in a month or a year, one line for each event ----------
const ALM_BODY = ['sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'], ALM_FAR = ALM_BODY.slice(4), ALM_PHASE = { 0: 'New Moon', 90: 'First quarter', 180: 'Full Moon', 270: 'Last quarter' };
const ALM_SUN = { 0: 'the March equinox', 90: 'the June solstice', 180: 'the September equinox', 270: 'the December solstice' }, ALM_NIGHTS = [[8, 'bright Ashtami (Masik Durgashtami)'], [11, 'bright Ekadashi'], [15, 'Purnima'], [23, 'dark Ashtami (Kalashtami)'], [26, 'dark Ekadashi'], [29, 'dark Chaturdashi (Masik Shivaratri)'], [30, 'Amavasya']];
// the month or year on show, as [start, end] in milliseconds, with its name
function almSpan() {
  // almOff counts months in both views, so changing the view keeps the period
  const tz = tzOf(), [y, m] = localInput(S.date, tz).split('-').map(Number), year = V5.almSpan === 'y', b = new Date(Date.UTC(y, m - 1 + V5.almOff, 1)), Y = b.getUTCFullYear(), M = year ? 0 : b.getUTCMonth(), e = new Date(Date.UTC(year ? Y + 1 : Y, year ? 0 : M + 1, 1));
  return { year, t0: +zonedToUtc(Y, M + 1, 1, 0, 0, tz), t1: +zonedToUtc(e.getUTCFullYear(), e.getUTCMonth() + 1, 1, 0, 0, tz), name: year ? '' + Y : b.toLocaleDateString('en-US', { timeZone: 'UTC', month: 'long', year: 'numeric' }) };
}
// events in plain text: { t, kind, id, txt, end, lons, who }, where lons are the tropical places that can fall on a point of the chart and who names them when there are two
function almEvents(t0, t1, year) {
  const DAY = 864e5, kept = {}, lon = id => t => { const K = kept[id] ??= new Map(); if (!K.has(t)) K.set(t, id === 'lilith_mean' ? E.meanLilith(E.time(new Date(t))) : wxLon(id, t)); return K.get(t); }, diff = (a, b) => t => E.norm(lon(a)(t) - lon(b)(t)), out = [];
  const put = (t, kind, id, txt, lons = [], end = 0, who) => { if (t < t1 && (t >= t0 || end > t0)) out.push({ t, kind, id, txt, lons, end, who }); }, at = l => `at ${posShort(E.norm(l))}`, hit = (f, step, lons) => WC.crossings(f, WC.track(f, t0 - 2 * DAY, t1 + 2 * DAY, step * DAY), lons.map(x => ({ lon: x })));
  const y0 = new Date(t0).getUTCFullYear(), EC = ecList(y0, new Date(t1).getUTCFullYear() - y0 + 1), moon = diff('moon', 'sun');
  hit(moon, 0.5, [0, 90, 180, 270]).forEach(x => { const g = x.T.lon, l = lon('moon')(x.t), ec = g % 180 ? null : EC.find(e => e.sol === !g && Math.abs(+e.date - x.t) < DAY); put(x.t, ec ? 'eclipse' : 'phase', 'moon', `${ALM_PHASE[g]} ${at(l)}` + (ec ? `, with ${/^a/.test(ec.kind) ? 'an' : 'a'} ${ec.kind} ${ec.sol ? 'solar' : 'lunar'} eclipse` : ''), [l]); });
  hit(lon('sun'), 2, [45, 135, 225, 315]).forEach(x => put(x.t, 'sun', 'sun', `Sun halfway from ${ALM_SUN[x.T.lon - 45]} to ${ALM_SUN[(x.T.lon + 45) % 360]}`, [x.T.lon]));
  for (const b of ALM_BODY.concat('lilith_mean')) {
    const f = lon(b), tr = WC.track(f, t0 - 2 * DAY, t1 + 2 * DAY, DAY), n = proName(b);
    WC.crossings(f, tr, SIGNS.map((_, s) => ({ lon: s * 30, s }))).forEach(x => put(x.t, b === 'sun' ? 'sun' : 'sign', b, `${n} enters ${SIGNS[x.up ? x.T.s : (x.T.s + 11) % 12]}${x.up ? '' : ', going back'}${b === 'sun' && ALM_SUN[x.T.lon] ? `: ${ALM_SUN[x.T.lon]}` : ''}`, [x.T.lon]));
    if (b !== 'lilith_mean') tr.stations.forEach(s => put(s.t, 'station', b, `${n} turns ${s.turn} ${at(s.L)}`, [E.norm(s.L)]));
  }
  const P = year ? ALM_FAR : ALM_BODY;
  P.forEach((a, i) => P.slice(i + 1).forEach(b => { const f = diff(a, b); WC.crossings(f, WC.track(f, t0 - 2 * DAY, t1 + 2 * DAY, DAY), WC.ASP.map(([l, w]) => ({ lon: l, w }))).forEach(x => { const l = lon(a)(x.t), m = lon(b)(x.t); put(x.t, 'aspect', a, `${proName(a)} ${x.T.w} ${proName(b)}, ${x.T.lon ? `${posShort(l)} and ${posShort(m)}` : at(l)}`, x.T.lon ? [l, m] : [l], 0, x.T.lon ? [proName(a), proName(b)] : null); }); }));
  if (!year && sysOn('vedic')) { const X = hit(moon, 0.25, [...Array(30)].map((_, i) => i * 12)); ALM_NIGHTS.forEach(([n, w]) => X.filter(x => x.T.lon === (n - 1) * 12).forEach(x => { const e = v5Cross(v5Elong, new Date(x.t), n * 12 % 360, 1); put(x.t, 'tithi', 'moon', `Tithi ${n}, ${w}, begins`, [], e ? +e : 0); })); }
  return out.sort((a, b) => a.t - b.t);
}
// what is on show: the Vedic days are not offered in a year or with the Vedic system off
const almShown = () => V5.almShow === 'tithi' && (V5.almSpan === 'y' || !sysOn('vedic')) ? 'all' : V5.almShow;
const almKinds = () => ({ all: null, sky: ['phase', 'eclipse', 'sun'], planets: ['sign', 'station', 'aspect'], tithi: ['tithi'] })[almShown()];
function almList() {
  const R = almSpan(), L = jyMemo('almanac', [R.t0, R.t1, R.year, sysOn('vedic')].join('|'), () => almEvents(R.t0, R.t1, R.year)), K = almKinds();
  return { ...R, L: K ? L.filter(x => K.includes(x.kind)) : L };
}
// the points of the birth chart within a degree of an event, or opposite it; of two places, the one on the point comes before the one opposite
const almTouch = x => wxContactIds().flatMap(id => x.lons.flatMap((l, i) => { const o = Math.abs(WC.wrap(l - NAT[id].trop)), who = x.who && x.who[i]; return o <= 1 ? [{ id, o, w: 'on', who }] : o >= 179 ? [{ id, o: 180 - o, w: 'opposite', who }] : []; }).sort((a, b) => (a.w !== 'on') - (b.w !== 'on') || a.o - b.o).slice(0, 1)).sort((a, b) => a.o - b.o);
function almanacBox() {
  const tz = tzOf(), R = almList(), vedic = sysOn('vedic') && !R.year, unit = R.year ? 'year' : 'month', nav = (id, off, t) => `<button type="button" class="chip" id="${id}" data-v5="almOff:${off}">${t}</button>`;
  let h = `<p class="lead">What the sky does in this ${unit}: the Moon's phases, eclipses, sign changes, planets that turn, and the exact angles between planets. It is the same for everyone; a line in gold says where an event falls on this chart.</p>`;
  h += v5Chips('almSpan', [['m', 'A month'], ['y', 'A year']], 'Show') + v5Chips('almShow', [['all', 'Everything'], ['sky', 'Sun, Moon and eclipses'], ['planets', 'Planets']].concat(vedic ? [['tithi', 'Vedic days']] : []), 'Events', almShown());
  const step = R.year ? 12 : 1;
  h += `<div class="subnav" role="group" aria-label="Move the almanac">${nav('almprev', V5.almOff - step, `Earlier ${unit}`)}${nav('almnow', 0, `This ${unit}`)}${nav('almnext', V5.almOff + step, `Later ${unit}`)}<button type="button" class="chip" data-almics>Save for a calendar app</button></div><h4>The sky in ${R.name}</h4>`;
  let last = ''; const rows = R.L.map(x => {
    const d = new Date(x.t), day = R.year ? localInput(d, tz).slice(0, 7) : fdate(d, tz), [z, timeZone] = inZone(d, tz), head = day === last ? '' : `</tbody><tbody><tr><th colspan="2" scope="rowgroup">${z.toLocaleDateString('en-US', R.year ? { timeZone, month: 'long' } : { timeZone, weekday: 'long', month: 'long', day: 'numeric' })}</th></tr>`; last = day;
    const T = almTouch(x).map(q => `${q.who ? q.who + ' ' : ''}${q.w} the birth ${wxName(q.id)} (${dm(q.o)})`).join(', '), big = ['phase', 'eclipse', 'sun', 'station'].includes(x.kind), when = R.year ? fdt(d, tz).replace(/, \d{4}/, '') : ftime(d, tz);
    return head + tr([`<button type="button" class="linkbtn small" style="white-space:nowrap" data-almt="${x.t}" aria-label="Go to ${esc(R.year ? when : fdt(d, tz))}">${when}</button>`, `<span class="g">${GLYPH[x.id] || ''}&#xFE0E;</span> ${big ? `<strong>${esc(x.txt)}</strong>` : esc(x.txt)}${x.t < R.t0 ? ' <span class="tiny muted">(under way as the month begins)</span>' : ''}${x.end ? ` <span class="tiny muted">until ${fdt(new Date(x.end), tz)}</span>` : ''}${T ? `<br><span class="small gold">${T}</span>` : ''}`]);
  });
  if (tu()) h += `<p class="note" role="note">${WX_MOON_OUT}</p>`;
  h += rows.length ? table(['When', 'What'], rows) : `<p class="muted small">Nothing of this kind happens in this ${unit}.</p>`;
  h += `<p class="tiny">Press a time to move the date there. The calendar file holds the events listed here, and nothing about the chart.</p>`;
  h += GUESS_S('almanac', `Places are tropical and geocentric, and times are in the zone of the place in the controls. ¶Angles¶They are the conjunction, sextile, square, trine and opposition; the month lists those between the Sun and all the planets, the year only those from Jupiter outward. The Moon's own angles and sign changes are left out, because she makes a hundred angles in a month. ¶Times¶Phases, tithis and the Sun's events agree with Swiss Ephemeris to about a minute. The slowest planets move so little that their times can be hours off: over 2020 to 2029 the worst was just under 6½ hours, for Neptune sextile Pluto. ¶Birth points¶The Black Moon is the mean one. An event falls on a birth point when it is within 1° of it or of the place opposite.${vedic ? ' ¶Tithis¶A tithi is given from its beginning to its end; which civil day keeps a fast or a feast depends on the local rule (at sunrise for Ekadashi, at midnight for Shivaratri), so it is not decided here. A tithi has no place in the sky, so none is marked on the chart.' : ''}`);
  return box('Almanac', h);
}
// the events as an iCalendar file: times in UT, lines folded at 75 bytes (RFC 5545)
function almIcs(R, now = new Date()) {
  const z = t => new Date(t).toISOString().replace(/[-:]|\.\d+/g, ''), fold = l => l.replace(/.{72}(?=.)/g, '$&\r\n '), safe = s => s.replace(/[\\;,]/g, '\\$&').replace(/°/g, ' deg ').replace(/[′']/g, "'");
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Mazalot//Almanac//EN', 'CALSCALE:GREGORIAN', ...R.L.flatMap(x => ['BEGIN:VEVENT', // no exact time and no degree: both can differ a little between a month and a year
    `UID:${new Date(x.t).toISOString().slice(0, 10)}-${x.kind}-${x.txt.replace(/( at)?,? \d+°.*/, '').replace(/\W+/g, '')}@mazalot`, `DTSTAMP:${z(+now)}`, `DTSTART:${z(x.t)}`, 'DURATION:PT0S', `SUMMARY:${safe(x.txt)}`, ...(x.end ? [`DESCRIPTION:Ends ${new Date(x.end).toISOString().slice(0, 16).replace('T', ' ')} UT`] : []), 'TRANSP:TRANSPARENT', 'END:VEVENT']), 'END:VCALENDAR', ''].map(fold).join('\r\n');
}
document.addEventListener('click', ev => {
  const t = ev.target.closest && ev.target.closest('[data-almt],[data-almics]'); if (!t) return;
  if ('almics' in t.dataset) { const R = almList(); expDownload(new Blob([almIcs(R)], { type: 'text/calendar' }), `almanac-${R.name.toLowerCase().replace(/\s+/g, '-')}.ics`); return; }
  S.date = new Date(+t.dataset.almt); V5.almOff = 0; v5Save(); CACHE = {}; REFOCUS = KEEP = `[data-almt="${t.dataset.almt}"]`; render();
});
