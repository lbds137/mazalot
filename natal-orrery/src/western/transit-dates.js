// ---------- the dates of transits, progressions and solar arcs over a stretch of time ----------
const WXT_SLOW = ['jupiter', 'saturn', 'uranus', 'neptune', 'pluto'], WXT_FAST = ['sun', 'mercury', 'venus', 'mars'], WXT_STEP = { moon: 0.25, sun: 2, mercury: 1, venus: 1, mars: 2, jupiter: 4, saturn: 6, uranus: 10, neptune: 10, pluto: 10 }, WXT_PROG = ['sun', 'moon', 'mercury', 'venus', 'mars', 'asc', 'mc'];
const WXT_KIND = { transit: 'transit', prog: 'progressed', arc: 'solar arc', sky: 'sky' }, wxtTargets = () => PRO_BASE.concat('lilith_mean').filter(id => NAT[id] && !(tu() && ['asc', 'mc'].includes(id)));
// without a birth time the natal Moon may be about 6° from its place here: no contact with it is dated, and it is not directed by solar arc
const wxContactIds = () => wxtTargets().filter(id => !moonOut(id));
const WX_MOON_OUT = 'Contacts with the natal Moon are left out: without a birth time the Moon may be about 6° from its noon place.';
// nor is one read from a Moon that is itself moving (converse, progressed, by arc, or the sky's at a moment reckoned from the birth): it is as far out
const WX_MOVER_OUT = '<span class="muted">left out without a birth time</span>';
const wxProgDate = t => new Date(BIRTH.date.getTime() + (t - BIRTH.date.getTime()) / E.YEAR); // a day for a year
function wxProgLon(id, t, sid) {
  if (!['asc', 'mc'].includes(id)) return lonAt(ID_NAME[id], wxProgDate(t), sid);
  const mc = E.norm(NAT.mc.trop + lonAt('Sun', wxProgDate(t)) - NAT.sun.trop), l = id === 'mc' ? mc : E.ascendant(WC.ra(mc, wxEps()), BIRTH.lat, mc, wxEps() * Math.PI / 180);
  return sid ? E.norm(l - E.lahiri(E.time(wxProgDate(t)))) : l;
}
function wxDates() {
  const m = +V5.wxSpan, sid = !!V5.wxSid, t0 = Math.floor(listDate().getTime() / 36e5) * 36e5, end = new Date(t0); end.setUTCMonth(end.getUTCMonth() + m); const t1 = +end, f = wxF();
  return jyMemo('wxdates', [t0, m, sid, V5.wxWho, V5.wxAsp, V5.wxHow, V5.wxSky, S.ay, NAT.node_true.trop].join('|'), () => {
    const angs = WC.ASP.filter(a => V5.wxAsp === 'major' || [0, 90, 180, 270].includes(a[0])), ids = wxContactIds(), aim = skip => ids.filter(id => id !== skip).flatMap(id => angs.map(([a, n, g]) => ({ lon: E.norm(NAT[id][f] + a), id, n, g }))), out = [], want = k => V5.wxHow === 'all' || V5.wxHow === k, DAY = 864e5;
    const put = (kind, mv, xs) => xs.forEach(x => out.push({ t: x.t, kind, mv, id: x.T.id, n: x.T.n, g: x.T.g, back: !x.up }));
    if (want('transit') || V5.wxSky) for (const b of (V5.wxWho === 'slow' ? [] : m <= 1 ? ['moon', ...WXT_FAST] : WXT_FAST).concat(WXT_SLOW)) {
      const fn = t => wxLon(b, t, sid), far = b === 'moon' ? 0 : (WXT_SLOW.includes(b) ? 800 : 260) * DAY, tr = WC.track(fn, t0 - far, t1 + far, WXT_STEP[b] * DAY); // the stretch is searched on both sides, so passes before and after it are counted
      if (want('transit')) put('transit', b, WC.crossings(fn, tr, aim()));
      if (V5.wxSky && b !== 'moon') { WC.crossings(fn, tr, [...Array(12)].map((_, s) => ({ lon: s * 30, s }))).forEach(x => out.push({ t: x.t, kind: 'sky', mv: b, txt: `enters ${SIGNS[x.up ? x.T.s : (x.T.s + 11) % 12]}${x.up ? '' : ', going back'}` })); tr.stations.forEach(s => out.push({ t: s.t, kind: 'sky', mv: b, txt: `turns ${s.turn} at ${posShort(E.norm(s.L))}` })); }
    }
    if (want('prog') && t0 > +BIRTH.date) for (const b of WXT_PROG.filter(id => !(tu() && ['asc', 'mc'].includes(id)))) { const fn = t => wxProgLon(b, t, sid), tr = WC.track(fn, t0, t1, 30 * DAY); put('prog', b, WC.crossings(fn, tr, aim())); }
    if (want('arc') && t0 > +BIRTH.date) { const fn = t => E.norm(lonAt('Sun', wxProgDate(t)) - NAT.sun.trop), tr = WC.track(fn, t0, t1, 60 * DAY); for (const b of ids) put('arc', b, WC.crossings(fn, tr, aim(b).map(T => ({ ...T, lon: E.norm(T.lon - NAT[b][f]) })))); }
    out.sort((a, b) => a.t - b.t);
    // the passes of one contact, back and forth over the same degree
    const by = {}; out.filter(x => x.kind === 'transit').forEach(x => (by[x.mv + x.n + x.g + x.id] ??= []).push(x)); Object.values(by).forEach(L => { let g = [L[0]]; const flush = () => { if (g.length > 1) g.forEach((x, i) => { x.pass = `${i + 1} of ${g.length}`; }); }; for (let i = 1; i < L.length; i++) { if (L[i].t - g[g.length - 1].t < 400 * DAY && L[i].back !== g[g.length - 1].back) g.push(L[i]); else { flush(); g = [L[i]]; } } flush(); });
    return { out: out.filter(x => x.t >= t0 && x.t <= t1), t0, t1 };
  });
}
// slow contacts within a degree on the date itself
function wxNowOrb() {
  const f = wxF(), sid = !!V5.wxSid, t = +S.date, out = [], ids = wxContactIds(), test = (kind, mv, l) => ids.forEach(id => { if (kind === 'arc' && id === mv) return; WC.ASP.forEach(([a, n, g]) => { const o = Math.abs(WC.wrap(l - NAT[id][f] - a)); if (o <= 1) out.push({ kind, mv, id, n, g, o }); }); });
  WXT_SLOW.forEach(b => test('transit', b, wxLon(b, t, sid)));
  if (t > +BIRTH.date) { WXT_PROG.filter(id => !moonOut(id) && !(tu() && ['asc', 'mc'].includes(id))).forEach(b => test('prog', b, wxProgLon(b, t, sid))); const arc = lonAt('Sun', wxProgDate(t)) - NAT.sun.trop; ids.forEach(b => test('arc', b, NAT[b][f] + arc)); }
  return out.sort((a, b) => a.o - b.o);
}
const wxtWhat = x => x.txt ? `<strong>${wxName(x.mv)}</strong> ${esc(x.txt)}` : `<strong>${x.kind === 'transit' ? '' : WXT_KIND[x.kind][0].toUpperCase() + WXT_KIND[x.kind].slice(1) + ' '}${wxName(x.mv)}</strong> ${x.g} <span class="tiny">${x.n}</span> natal <strong>${wxName(x.id)}</strong>`;
wxAdd('wxdates', 'Transit dates', () => {
  const tz = tzOf(), R = wxDates(), M = d => { const [t, timeZone] = inZone(new Date(d), tz); return t.toLocaleDateString('en-US', { timeZone, month: 'long', year: 'numeric' }); }, MAX = 500;
  let h = `<p class="lead">When each planet comes to an exact angle with a place in this birth chart, from the date in the controls onward. Change the date to look at another stretch of time. A press on a row\'s button moves the date, but the list keeps its start.</p>` + v5Chips('wxSpan', [['1', '1 month'], ['3', '3 months'], ['12', '1 year'], ['36', '3 years'], ['120', '10 years']], 'Look ahead') + v5Chips('wxHow', [['all', 'All three'], ['transit', 'Transits'], ['prog', 'Progressions'], ['arc', 'Solar arcs']], 'Method') + v5Chips('wxWho', [['slow', 'Jupiter to Pluto'], ['all', 'All planets']], 'Transiting planets') + v5Chips('wxAsp', [['major', 'All major aspects'], ['hard', 'Conjunction, square, opposition']], 'Aspects') + v5Chips('wxSky', [[true, 'Shown'], [false, 'Hidden']], 'Sign changes and stations') + wxZod();
  const now = wxNowOrb().filter(x => V5.wxHow === 'all' || x.kind === V5.wxHow).slice(0, 24);
  if (tu()) h += '<p class="note" role="note">Contacts with the natal Moon, and the Moon by solar arc, are left out, and so is the progressed Moon within one degree: without a birth time the Moon may be about 6° from its noon place.</p>';
  h += `<h4>Within one degree on ${fdate(S.date, tz)}</h4>` + (now.length ? table(['Contact', 'Off by'], now.map(x => tr([wxtWhat(x), dm(x.o)]))) : '<p class="muted small">No slow contact is within one degree on this date.</p>');
  // without a birth time the progressed places and the solar arc are a guess, and so are the days they come exact
  const soft = x => tu() && (x.kind === 'prog' || x.kind === 'arc'), anySoft = R.out.some(soft);
  let last = ''; const rows = R.out.slice(0, MAX).map(x => { const m = M(x.t), head = m !== last ? `</tbody><tbody><tr><th colspan="2" scope="rowgroup"><span class="gold">${m}</span></th></tr>` : ''; last = m; return head + tr([`<span class="mono">${soft(x) ? softDate(new Date(x.t), tz) : fdt(new Date(x.t), tz)}</span><br>${dayBtn(x.t, tz, '', soft(x) ? softDate : fdate)}`, wxtWhat(x) + (x.back && !x.txt && x.kind === 'transit' ? ' <span class="tiny">℞ going back</span>' : '') + (x.pass ? ` <span class="tiny muted">pass ${x.pass}</span>` : '')]); });
  if (anySoft) h += '<p class="note" role="note">Progressed and solar arc contacts are given by month only: without a birth time they can be months out.</p>';
  h += `<h4>${anySoft ? 'Dates' : 'Exact dates'}, ${fdate(new Date(R.t0), tz)} to ${fdate(new Date(R.t1), tz)}</h4>` + (rows.length ? table(['When', 'What'], rows) : '<p class="muted small">Nothing comes exact in this stretch with these choices.</p>') + (R.out.length > MAX ? `<p class="note" role="note">The first ${MAX} of ${R.out.length} are shown. Choose a shorter time or fewer planets to see the rest.</p>` : '');
  h += GUESS_S('wxdates', `Each date is found on the apparent geocentric longitude, stations included, so a planet that turns back over a degree is listed each time; for the slowest planets a second of arc is some minutes to hours. ¶Progressions and arcs¶Progressions count a day after birth for a year of life; the progressed Midheaven moves with the Sun's arc and the Ascendant follows from it. Solar arcs carry every birth place forward by the progressed Sun's motion. ¶Accuracy and Moon¶A progressed date moves by about a day for every four minutes of birth time when the Ascendant is involved, and the progressed Moon's by a few days for every hour. The transiting Moon is listed for a one-month stretch only.`);
  return box('Transit dates', h);
});
