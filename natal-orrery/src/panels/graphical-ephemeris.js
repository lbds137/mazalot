// ---------- Graphical ephemeris: transiting longitudes over time against bands at the natal points ----------
const EPH_BODIES = [['sun', 'Sun', '#f2c14e'], ['mercury', 'Mercury', '#86d38a'], ['venus', 'Venus', '#e7a6c8'], ['mars', 'Mars', '#ef6f5c'], ['jupiter', 'Jupiter', '#f0a64b'], ['saturn', 'Saturn', '#8f8fd8'], ['uranus', 'Uranus', '#5fc7e8'], ['neptune', 'Neptune', '#6f8cf0'], ['pluto', 'Pluto', '#b07ad8'], ['node_true', 'Rahu', '#7fd3c3']];
Object.assign(TM, Object.assign({ ephMonths: 12, ephStart: 0 }, store.get('tm', {}) || {}));
let EPH_CACHE = { key: '', val: null }, EPH_SID = false; // holds node places: setNode empties EPH_CACHE
// the zodiac follows the active layer; on the transit layer (where a crossing click lands) it keeps the last natal choice
function ephSidereal() {
  const g = LAYERS[S.layer] && LAYERS[S.layer].group;
  if (S.layer === 'sidereal' || g === 'Divisional') EPH_SID = true; else if (S.layer === 'tropical' || S.layer === 'draconic') EPH_SID = false;
  return EPH_SID;
}
function ephWindow() {
  const now = new Date(), s0 = TM.ephStart || Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1), d = new Date(s0);
  const end = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + TM.ephMonths, 1);
  return { t0: s0, t1: end };
}
function ephSamples(t0, t1, sid) {
  const key = [t0, t1, sid].join('|'); if (EPH_CACHE.key === key) return EPH_CACHE.val;
  const days = (t1 - t0) / 864e5, step = days > 800 ? 2 : 1, ts = [];
  for (let t = t0; t <= t1 + 1; t += step * 864e5) ts.push(t);
  const ay = ts.map(t => sid ? E.lahiri(E.time(new Date(t))) : 0), out = {};
  for (const [id, name] of EPH_BODIES) out[id] = ts.map((t, i) => E.norm((id === 'node_true' ? E.nodeLon(E.time(new Date(t))) : E.bodyEcl(name, new Date(t)).lon) - ay[i]));
  EPH_CACHE = { key, val: { ts, out } }; return EPH_CACHE.val;
}
const EPH_LAB = { node_true: 'Rahu', snode_true: 'Ketu', lilith_mean: 'Black Moon', asc: 'Ascendant', mc: 'Midheaven' };
const ephWrap = d => ((d + 540) % 360) - 180;
function ephPane() {
  const sid = ephSidereal(), { t0, t1 } = ephWindow(), { ts, out } = ephSamples(t0, t1, sid), tz = tzOf();
  const W = 960, L0 = 92, R0 = 30, T0 = 34, PH = 720, H = T0 + PH + 26, PW = W - L0 - R0;
  const X = t => L0 + (t - t0) / (t1 - t0) * PW, Y = lon => T0 + (360 - lon) / 360 * PH;
  const nat = BASE.filter(id => NAT[id] && !(tu() && (id === 'asc' || id === 'mc'))).map(id => ({ id, lon: sid ? NAT[id].sid : NAT[id].trop }));
  let s = `<svg viewBox="0 0 ${W} ${H}" class="jysvg ephsvg" role="toolbar" aria-label="Graphical ephemeris: transiting longitudes from ${esc(fdate(new Date(t0), tz))} to ${esc(fdate(new Date(t1 - 864e5), tz))}, ${sid ? 'sidereal' : 'tropical'}">`;
  // sign grid
  for (let k = 0; k <= 12; k++) { const y = Y(k * 30); s += `<line x1="${L0}" x2="${W - R0}" y1="${f1(y)}" y2="${f1(y)}" stroke="var(--line)" stroke-width="1"/>`; if (k < 12) s += `<text x="${W - R0 + 4}" y="${f1(Y(k * 30 + 15) + 4)}" class="g" style="font-size:12px;fill:var(--muted)">${SG[k]}&#xFE0E;</text>`; }
  // month ticks
  const d0 = new Date(t0), nM = Math.round((t1 - t0) / (30.44 * 864e5)), every = nM > 24 ? 6 : nM > 12 ? 2 : 1;
  for (let m = 0; m <= nM; m++) { const t = Date.UTC(d0.getUTCFullYear(), d0.getUTCMonth() + m, 1); if (t > t1) break; const x = X(t); s += `<line x1="${f1(x)}" x2="${f1(x)}" y1="${T0}" y2="${T0 + PH}" stroke="var(--line)" stroke-width="${m % every ? .4 : 1}"/>`; if (m % every === 0 && m < nM) s += `<text x="${f1(x + 3)}" y="${T0 - 8}" style="font-size:11px;fill:var(--muted)">${new Date(t).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', year: m === 0 || new Date(t).getUTCMonth() === 0 ? '2-digit' : undefined })}</text>`; }
  // natal bands, labels spread so they do not overlap
  const lab = nat.map(n => ({ ...n, y: Y(n.lon) })).sort((a, b) => a.y - b.y);
  for (let i = 1; i < lab.length; i++) { const prev = lab[i - 1].ly || lab[i - 1].y; if (lab[i].y - prev < 12) lab[i].ly = prev + 12; }
  for (const n of lab) {
    const y = n.y; s += `<rect x="${L0}" y="${f1(y - 2)}" width="${PW}" height="4" fill="var(--gold)" opacity=".16"/><line x1="${L0}" x2="${W - R0}" y1="${f1(y)}" y2="${f1(y)}" stroke="var(--gold)" stroke-width=".6" opacity=".6"/>`;
    const ly = Math.max(n.ly || y, y); s += `<text x="${L0 - 6}" y="${f1(ly + 4)}" text-anchor="end" style="font-size:11px;fill:var(--gold)">${esc(EPH_LAB[n.id] || nm(n.id))}</text>`;
  }
  // the selected date
  if (S.date.getTime() >= t0 && S.date.getTime() <= t1) s += `<line x1="${f1(X(S.date.getTime()))}" x2="${f1(X(S.date.getTime()))}" y1="${T0}" y2="${T0 + PH}" stroke="var(--text)" stroke-dasharray="3 3" stroke-width="1"/>`;
  // transit lines, broken at the 0°/360° seam
  for (const [id, name, col] of EPH_BODIES) {
    const v = out[id]; let d = '';
    for (let i = 0; i < v.length; i++) { const jump = i && Math.abs(v[i] - v[i - 1]) > 180; d += `${!i || jump ? 'M' : 'L'}${f1(X(ts[i]))} ${f1(Y(v[i]))}`; }
    s += `<path d="${d}" fill="none" stroke="${col}" stroke-width="1.6"><title>${esc(name)}</title></path>`;
  }
  // crossings: a transit planet reaching the exact degree of a natal point
  const marks = [];
  for (const [id, name, col] of EPH_BODIES) {
    const v = out[id];
    for (const n of nat) for (let i = 1; i < v.length; i++) {
      const a = ephWrap(v[i - 1] - n.lon), b = ephWrap(v[i] - n.lon);
      if (Math.abs(a) < 30 && Math.abs(b) < 30 && (a === 0 || a * b < 0)) {
        const t = ts[i - 1] + (ts[i] - ts[i - 1]) * (a / (a - b)), retro = b < a;
        marks.push({ t, lon: n.lon, col, title: `${name}${retro ? ' (retrograde)' : ''} on natal ${EPH_LAB[n.id] || nm(n.id)}, ${fdate(new Date(t), tz)}` });
      }
    }
  }
  // eclipses inside the window
  const y0 = new Date(t0).getUTCFullYear(), ecl = ecList(y0, new Date(t1).getUTCFullYear() - y0 + 1).filter(x => x.date.getTime() >= t0 && x.date.getTime() < t1);
  for (const x of ecl) {
    const lon = sid ? x.sid : x.lon, hit = nat.filter(n => E.sep(lon, n.lon) <= 3);
    marks.push({ t: x.date.getTime(), lon, ecl: true, hit: hit.length > 0, title: `${EC_KIND[x.kind] || x.kind} ${x.sol ? 'solar' : 'lunar'} eclipse, ${fdate(x.date, tz)}${hit.length ? ', within 3° of natal ' + hit.map(n => EPH_LAB[n.id] || nm(n.id)).join(', ') : ''}` });
  }
  marks.sort((a, b) => a.t - b.t);
  // one Tab stop for all the marks: the one whose day is nearest the date in the controls (the first of that day)
  const dayOf = t => Math.floor(t / 864e5), away = m => Math.abs(dayOf(m.t) - dayOf(S.date.getTime())), tabAt = marks.reduce((b, m, i) => away(m) < away(marks[b]) ? i : b, 0);
  for (const [i, m] of marks.entries()) {
    const x = f1(X(m.t)), y = f1(Y(m.lon)), day = dayOf(m.t) * 864e5 + 12 * 36e5;
    s += `<g class="ephmark" role="button" tabindex="${i === tabAt ? 0 : -1}" data-ephdate="${day}" aria-label="${esc(m.title)}. Open this date in the transit layer"><title>${esc(m.title)}</title>`;
    s += m.ecl ? `<path d="M${x} ${f1(+y - 7)}L${f1(+x + 7)} ${y}L${x} ${f1(+y + 7)}L${f1(+x - 7)} ${y}Z" fill="${m.hit ? 'var(--rose)' : 'var(--panel)'}" stroke="var(--rose)" stroke-width="1.5"/>` : `<circle cx="${x}" cy="${y}" r="4.5" fill="${m.col}" stroke="var(--panel)" stroke-width="1.5"/>`;
    s += `</g>`;
  }
  s += `</svg>`;
  const legend = EPH_BODIES.map(([, name, col]) => `<span class="ephkey"><i style="background:${col}"></i>${esc(name)}</span>`).join('') + `<span class="ephkey"><i class="d"></i>eclipse</span><span class="ephkey"><i class="b"></i>natal point</span>`;
  let h = `<p class="lead">Transiting planets from ${esc(fdate(new Date(t0), tz))} to ${esc(fdate(new Date(t1 - 864e5), tz))}, ${sid ? frameText('sidereal (Lahiri)') : 'tropical'}, against bands at the natal points. Retrograde loops show as lines turning back; a dot marks a crossing of a natal degree and a diamond an eclipse (filled when it falls within 3° of a natal point). Selecting a mark opens that date in the transit layer. On a keyboard, the left and right arrow keys, Home and End move between marks in date order.</p>`;
  h += `<div class="subnav" role="group" aria-label="Span"><span class="tiny" style="align-self:center">Span:</span>${tmChips('ephMonths', [[3, '3 months'], [6, '6 months'], [12, '12 months'], [24, '2 years'], [60, '5 years']])}<span style="width:8px"></span><button type="button" class="chip" data-ephshift="-1">Earlier</button><button type="button" class="chip" data-ephshift="0">This month</button><button type="button" class="chip" data-ephshift="1">Later</button></div>`;
  h += `<div class="ephlegend">${legend}</div><div class="zoomwrap ephwrap">${s}</div>`;
  h += `<p class="tiny">${marks.filter(m => !m.ecl).length} crossings and ${ecl.length} eclipses in this span. The dashed line is the date in the controls.</p>`;
  h += GUESS_S('ephem', 'Longitudes are sampled once a day (every two days for spans over two years) from Astronomy Engine, with the ' + nodeWord() + ' node for Rahu; crossings are interpolated between samples, so their dates can be a few hours off. ¶Zodiac and marks¶The zodiac follows the active layer: sidereal (Lahiri) on the sidereal and divisional layers, tropical otherwise. Only exact conjunctions with natal points are marked.');
  return box('Graphical ephemeris', h);
}
function ephOpen(t) { S.date = new Date(+t.dataset.ephdate); S.layer = 'transits'; S.sel = null; CACHE = {}; persist(); REFOCUS = `[data-ephdate="${t.dataset.ephdate}"]`; render(); }
document.addEventListener('click', ev => {
  const m = ev.target.closest && ev.target.closest('[data-ephdate]'); if (m) { ephOpen(m); return; }
  const t = ev.target.closest && ev.target.closest('[data-ephshift]'); if (!t) return;
  const v = +t.dataset.ephshift, { t0 } = ephWindow(), d = new Date(t0), step = Math.max(1, Math.round(TM.ephMonths / 2));
  TM.ephStart = v === 0 ? 0 : Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + v * step, 1); tmSave(); REFOCUS = `[data-ephshift="${v}"]`; render();
});
// the keyboard bridge in 04-tabs-render-events.js gives the marks Enter and Space; these keys move between them
document.addEventListener('keydown', ev => {
  const m = ev.target && ev.target.closest && ev.target.closest('.ephmark'); if (!m || ev.ctrlKey || ev.metaKey || ev.altKey) return;
  const all = [...m.parentNode.querySelectorAll('.ephmark')], i = all.indexOf(m), to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: all.length - 1 }[ev.key];
  if (to === undefined) return;
  ev.preventDefault(); const next = all[(to + all.length) % all.length];
  m.setAttribute('tabindex', '-1'); next.setAttribute('tabindex', '0'); next.focus();
});
