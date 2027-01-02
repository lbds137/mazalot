// ---------- shared fragments ----------
const box = (title, inner, cls) => `<section class="box ${cls || ''}">${title ? `<h3>${title}</h3>` : ''}${inner}</section>`;
const table = (heads, rows, opts = {}) => `<div class="tw"><table><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
const tr = (cells, attrs) => `<tr ${attrs || ''}>${cells.map(c => `<td>${c}</td>`).join('')}</tr>`;
// the row that holds the date on show: marked for the eye and said to a screen reader
const NOW_ROW = 'class="cur" aria-current="time"';
// a row with the gold bar also says so in words: several can be current at once, so aria-current (one in a set) does not fit
const curRow = (first, rest, on, word = 'current') => tr([on ? `${first} <span class="tiny muted">${word}</span>` : first, ...rest], on ? 'class="cur"' : '');
const ul = items => `<ul class="list">${items.filter(Boolean).map(i => `<li>${i}</li>`).join('')}</ul>`;
const ol = items => `<ol class="list">${items.filter(Boolean).map(i => `<li>${i}</li>`).join('')}</ol>`;
const P = t => `<p>${t}</p>`;
const rankPill = r => { r = String(r || ''); const c = /^Very/.test(r) ? 'vs' : /^Strong/.test(r) ? 's' : /^(Marked|Mixed|Open)/.test(r) ? 'm' : /^Needs/.test(r) ? 'c' : ''; return `<span class="pill ${c}">${esc(r)}</span>`; };
function currentDasha(date) {
  const d = date || S.date;
  const md = DASHA.find(m => d >= m.start && d < m.end);
  const ad = md && md.antar.find(a => d >= a.start && d < a.end);
  const pd = ad && ad.praty && ad.praty.find(p => d >= p.start && d < p.end);
  return { md, ad, pd };
}
function currentYogini(date) {
  const d = date || S.date;
  const md = YOGINI.find(m => d >= m.start && d < m.end);
  const ad = md && md.antar.find(a => d >= a.start && d < a.end);
  return { md, ad };
}
function currentFirdar(date) {
  const d = date || S.date;
  const md = FIRDARIA.find(m => d >= m.start && d < m.end);
  const sd = md && md.subs.find(s => d >= s.start && d < s.end);
  return { md, sd };
}
function pctSpan(d, a, b) { if (!a || !b) return 0; return Math.max(0, Math.min(100, ((d.getTime() - a.getTime()) / Math.max(1, b.getTime() - a.getTime())) * 100)); }
function temporalScrubberHTML() {
  if (!CUR || !BIRTH) return '';
  const now = S.date, ageYr = (now.getTime() - BIRTH.date.getTime()) / (E.YEAR * 864e5);
  const sliderVal = Math.max(0, Math.min(100, ageYr)).toFixed(4);
  const { md, ad, pd } = currentDasha(now);
  const yg = currentYogini(now);
  const fd = currentFirdar(now);
  const pf = tu() ? null : E.profection(BIRTH.date, now, NAT.asc.trop, SID_ASC);
  const sa = E.solarArc(BIRTH.date, BIRTH.lat, BIRTH.lng, now, natalChart);
  const saRing = engineRing(sa, 'd:');
  const saHits = crossAspects(saRing, 'solararc');
  const topSA = saHits[0];
  return `<section class="scrubber" aria-label="Period systems on the chosen date">
    <div class="scrow">
      <span class="mono tiny gold">SCRUB THROUGH TIME</span>
      <span class="mono small" id="tslbl">${esc(fdate(now))} · age ${ageYr >= 0 ? ageYr.toFixed(2) : '0.00'}y</span>
      <input type="range" id="tscrub" min="0" max="100" step="0.002738" value="${sliderVal}" aria-label="Scrub timeline from birth to age 100">
      ${[['-3652.4', '-10y', 1], ['-365.24', '-1y'], ['-30.44', '-1m'], ['-1', '-1d', 1], ['birth', 'Birth', 1], ['now', 'Now'], ['1', '+1d', 1], ['30.44', '+1m'], ['365.24', '+1y'], ['3652.4', '+10y', 1]].filter(x => !x[2] || !MOB() || STEPS_OPEN).map(([v, l]) => `<button type="button" class="chip" ${v === 'now' ? 'id="nowbtn2" ' : ''}data-tstep="${v}">${l}</button>`).join('\n      ')}
      ${MOB() ? `<button type="button" class="chip fold" data-stepsmore aria-expanded="${STEPS_OPEN}">${STEPS_OPEN ? 'Fewer steps ▴' : 'More steps ▾'}</button>` : ''}
    </div>
    <div class="clockgrid" id="clockgrid">
      ${sysOn('vedic') ? `<div class="citem"><b><span>1 · Vimshottari</span><span>to ${pd ? fdate(pd.end) : ad ? fdate(ad.end) : '—'}</span></b><div class="cval">${md ? `${md.lord} · ${ad ? ad.lord : ''}${pd ? ' · ' + pd.lord : ''}` : tu() ? 'Needs birth time' : 'Before birth'}</div><div class="csub">${md && ad ? `MD ${fdate(md.start)} to ${fdate(md.end)} · AD to ${fdate(ad.end)}` : '—'}</div><div class="cbar2"><span style="width:${ad ? pctSpan(now, ad.start, ad.end).toFixed(1) : 0}%"></span></div></div>` : ''}
      ${sysOn('vedic') ? `<div class="citem"><b><span>2 · ${S.shakta ? 'Shakta Yogini' : 'Yogini'}</span><span>to ${yg.ad ? fdate(yg.ad.end) : '—'}</span></b><div class="cval">${yg.md ? `${yg.md.name} (${yg.md.ruler}) · ${yg.ad ? yg.ad.name : ''}` : tu() ? 'Needs birth time' : 'Before birth'}</div><div class="csub">${yg.md ? `36y cycle · ${yg.ad ? yg.ad.ruler + ' sub' : ''}` : '—'}</div><div class="cbar2"><span style="width:${yg.ad ? pctSpan(now, yg.ad.start, yg.ad.end).toFixed(1) : 0}%;background:var(--violet)"></span></div></div>` : ''}
      ${sysOn('west') ? `<div class="citem"><b><span>3 · Persian Firdaria</span><span>${fd.md ? (fd.md.isDay ? 'Diurnal' : 'Nocturnal') : ''}</span></b><div class="cval">${tu() ? 'Needs birth time' : fd.md ? `${fd.md.lord} · ${fd.sd ? fd.sd.lord : ''}` : 'Before birth'}</div><div class="csub">${fd.sd ? `Sub to ${fdate(fd.sd.end)} · Major to ${fdate(fd.md.end)}` : '—'}</div><div class="cbar2"><span style="width:${fd.sd ? pctSpan(now, fd.sd.start, fd.sd.end).toFixed(1) : 0}%;background:var(--teal)"></span></div></div>` : ''}
      ${sysOn('west') ? `<div class="citem"><b><span>4 · Profections</span><span>${pf ? 'Age ' + pf.age : ''}</span></b><div class="cval">${pf ? `${ORD(pf.house)} House · ${SIGNS[pf.tropSign]} (${pf.lord})` : 'Needs birth time'}</div><div class="csub">${pf ? `Sid: ${SIGNS[pf.sidSign]} (${pf.sidLord}) · Mo: ${SIGNS[pf.monthSign].slice(0, 3)} (${pf.monthLord})` : '—'}</div><div class="cbar2"><span style="width:${pf ? pctSpan(now, pf.start, pf.end).toFixed(1) : 0}%;background:var(--blue)"></span></div></div>` : ''}
      ${sysOn('west') ? `<div class="citem"><b><span>5 · Solar Arc</span><span>${orbFmt(sa.arc)}</span></b><div class="cval">${topSA ? `${nm(topSA.aid)} ${topSA.glyph} ${nm(topSA.b)} (${orbFmt(topSA.orb)})` : `Arc ${sa.arc.toFixed(2)}°`}</div><div class="csub">${saHits.length} exact contact${saHits.length === 1 ? '' : 's'} ≤ 1°00′</div><div class="cbar2"><span style="width:${((sa.arc % 30) / 30 * 100).toFixed(1)}%;background:var(--rose)"></span></div></div>` : ''}
    </div>
  </section>`;
}
function rectBarHTML(L) {
  if (!sysOn('vedic', 'adv')) return '';
  if (tu() || !(L.name === 'sidereal' || (LAYERS[L.name] && LAYERS[L.name].n))) return '';
  const n = (LAYERS[L.name] && LAYERS[L.name].n) || 1;
  const win = E.vargaLagnaWindow(BIRTH.date, CUR.lat, CUR.lng, n);
  const fmtS = s => s >= 60 ? `${Math.floor(s / 60)}m ${Math.round(s % 60)}s` : `${s.toFixed(1)}s`;
  return `<div class="rectbar" role="region" aria-label="Live Varga Rectification Scrubber">
    <span class="mono tiny gold">RECTIFY Δt</span>
    <span class="mono small"><strong>${esc(effTimeText())}</strong></span>
    <input type="range" id="rectrng" min="-180" max="180" step="1" value="${S.rectSec || 0}" aria-label="Birth time offset in seconds">
    <button type="button" class="chip" data-rectstep="-10">-10s</button>
    <button type="button" class="chip" data-rectstep="-1">-1s</button>
    <button type="button" class="chip ${S.rectSec === 0 ? 'on' : ''}" data-rectstep="zero">0s</button>
    <button type="button" class="chip" data-rectstep="1">+1s</button>
    <button type="button" class="chip" data-rectstep="10">+10s</button>
    ${S.rectSec ? `<button type="button" class="chip on" data-act="rect-commit" title="Write this rectified time permanently to the chart">Apply Δt</button>` : ''}
    <span class="mono tiny muted">${L.name.toUpperCase()} Lagna <strong>${SIGNS[win.sign]}</strong> · flips −${fmtS(win.back.sec)} → ${SIGNS[win.back.sign]} | +${fmtS(win.fwd.sec)} → ${SIGNS[win.fwd.sign]}</span>
  </div>` + cautionHTML(L.name) + vargaTimesHTML(n);
}
function chapterOf(date) { const { md, ad } = currentDasha(date); return md ? `${md.lord}–${ad ? ad.lord : ''}` : ''; }
// noPada: a Moon taken at noon may stand in any quarter of her star
// `noon` marks a Moon taken at noon, so no pada: true, or the stars it may stand in
function sidLabel(sid, noon) { const n = E.nak(sid); return `${posShort(sid)} · ${Array.isArray(noon) ? noon.map(x => x.name).join(' or ') : n.name} ${noon ? '(pada unknown)' : n.pada}`; }
// ---------- inspector ----------
// The bar over a selected card: "Back to <tab>" when the selection was made from another tab, and Close.
function selBar() {
  const b = S.back && visibleTabs().find(x => x[0] === S.back.tab); // a tab that is not shown is no Back target
  return `<div class="selbar">${b ? `<button type="button" class="chip" data-selback>← Back to ${b[1].toLowerCase()}</button>` : ''}<button type="button" class="chip" data-selclose aria-label="Close: show the chart overview">✕ Close</button></div>`;
}
function inspector(L) {
  const sel = S.sel;
  if (!sel) { S.back = null; return overview(L); }
  return selBar() + inspectSel(sel, L);
}
function inspectSel(sel, L) {
  if (sel.kind === 'house') return houseCard(sel.n, L);
  if (sel.kind === 'aspect') return aspectCard(sel.a, L);
  if (['nak', 'knot', 'mans', 'star', 'alf', 'const', 'decan', 'prof', 'cr'].includes(sel.kind)) return ringCard(sel, L);
  return (isComposite(L) ? '' : elementCard(sel, L)) + pointCard(sel, L); // the reading's element text takes its houses from the active chart
}
// A composite has points of its own and no birth moment, so its cards read the layer's midpoints (L.inner) and never the active chart's birth data.
// The Davison layer is read the same way. It does have a moment and a place of its own, midway between the two births, and those are not the active chart's either.
const isComposite = L => ['composite', 'davison'].includes(L.name) && !!L.partner, jointWord = L => L.name === 'davison' ? 'Davison' : 'composite', jointCap = L => L.name === 'davison' ? 'Davison' : 'Composite', jointNoun = L => L.name === 'davison' ? 'Davison chart' : 'composite', jointDateWord = L => L.name === 'davison' ? 'Davison' : 'midpoint';
function compositeOverview(L) {
  const at = id => L.inner.find(p => p.id === id), sg = (id, f) => { const p = at(id); return p ? SIGNS[Math.floor(p[f] / 30)] : 'none'; };
  const names = jointNames(L.joint), group = names.length > 2, loose = group ? L.inner.filter(p => p.agree < AGREE_LOW) : [], asc = at('asc'), moon = at('moon'), near = (L.aspects || []).filter(x => !loose.some(p => p.id === x.a || p.id === x.b)).sort((x, y) => x.orb - y.orb)[0];
  const cell = (h, v) => `<div><b>${h}</b><span>${v}</span></div>`, signs = f => `☉ ${sg('sun', f)} · ☽ ${sg('moon', f)} · AC ${sg('asc', f)}`;
  return box(`${jointCap(L)} chart`, `<div class="kv">${cell('Made from', names.map(esc).join(' + '))}${cell('Tropical', signs('trop'))}${cell('Sidereal', signs('sid'))}`
    + cell('Chart lord', asc ? `${cap(RULER[Math.floor(asc.trop / 30)])} (tropical) · ${cap(RULER[Math.floor(asc.sid / 30)])} (Vedic)` : `needs ${group ? 'every birth time' : 'both birth times'}`)
    + (moon ? cell('Moon’s star', `${esc(E.nak(moon.sid).name)} · ${lensHead('nak')} ${esc(lensDeity('nak', E.nak(moon.sid).name))}`) : '')
    + (near ? cell('Closest aspect', `${esc(nm(near.a))} ${near.type} ${esc(nm(near.b))}, orb ${near.orbStr}`) : '')
    + cell('This layer', `${esc(layerGroup(L.name))} · ${esc(layerLabel(L))}`)
    + `</div><p class="small">${L.name === 'davison' ? group ? 'A Davison chart for a group is the real sky of the average moment of the births, seen from the average of the birthplaces. Nobody was born then, so no birth tithi or dasha is given.' : 'A Davison chart is the real sky of the moment midway between the two births, seen from the place midway between them. Nobody was born then, so no birth tithi or dasha is given.' : 'A composite is made of midpoints and has no birth moment, so it has no birth date, birth tithi or dasha.'} For those, open ${group ? 'each' : 'either'} person’s own chart.</p>${loose.length ? `<p class="small">Too spread out to average well: ${loose.map(p => esc(nm(p.id))).join(', ')}. In these the people stand far apart round the wheel, so the shared place says little. The Davison chart takes a real sky instead of averaging these places.</p>` : ''}${group ? '<p class="small">This chart describes the group as one. It does not say how any two of the people get on: for that, pick a pair.</p>' : ''}<p class="muted small">${esc(layerDesc(L.name))} Select a point, a house number or an aspect line on the wheel.</p>`);
}
function compositeCard(p, L) {
  const names = jointNames(L.joint), id = p.id, na = NAT[id], nats = [NAT, ...L.joint.map(b => b.nat)], nb = L.partner.nat[id], group = names.length > 2, [f, zod] = S.synSid ? ['sid', 'sidereal'] : ['trop', 'tropical'];
  const cell = (h, v) => `<div><b>${h}</b><span>${v}</span></div>`;
  const asp = (L.aspects || []).filter(x => x.a === id || x.b === id).sort((x, y) => x.orb - y.orb).map(x => tr([`${x.glyph} ${x.type}`, esc(nm(x.a === id ? x.b : x.a)), x.orbStr]));
  const moon = id === 'moon' && noonMoon(L) && L.name === 'composite' ? jointMoon(L, p) : null;
  // a pair's Moon within a day of opposition: an untimed birth can turn the midpoint to the other side
  const turns = moon && moon.flips && !group && E.sep(na.trop, nb.trop) <= 175 ? '<p class="small">The two Moons were close to opposite that day, so without the birth time this midpoint could stand on the other side of the wheel.</p>' : '';
  const wide = group ?(L.name === 'composite' && p.agree != null ? `<p class="small">How closely their places agree: <b>${Math.round(p.agree * 100)}%</b>.${p.agree < AGREE_LOW ? ' They stand too far apart round the wheel for this average to say much.' : ''}</p>` : '') : L.name === 'composite' && E.sep(na.trop, nb.trop) > 175 ? `<p class="small">The two places are nearly opposite, so the midpoint could as well stand on the other side of the wheel: a small change in either birth time can turn it over.</p>` : '';
  return box(`<span class="g">${GLYPH[id] || ''}</span> ${esc(p.name)}`, `<div class="kv">${cell('Tropical', pos(p.trop))}${cell('Sidereal', sidLabel(p.sid, moon ? moon.stars : id === 'moon' && noonMoon(L)))}${p.house ? cell(`${jointCap(L)} house`, p.house) : ''}${names.map((n, i) => cell(`${esc(n)}, ${zod}`, nats[i][id] ? pos(nats[i][id][f]) : '—')).join('')}</div>${wide}${turns}`
    + (asp.length ? `<h4>In the ${jointNoun(L)}</h4>` + table(['Aspect', 'Point', 'Orb'], asp) : `<p class="muted small">No aspect within orb in the ${jointNoun(L)}.</p>`));
}
function overview(L) {
  if (isComposite(L)) return compositeOverview(L);
  const { md, ad } = currentDasha(new Date()), ph = E.moonPhase(new Date());
  const sg = (id, f) => tu() && (id === 'sun' || id === 'moon') ? noonVals(signAt(cap(id), f === 'sid')).join(' or ') : SIGNS[Math.floor(NAT[id][f] / 30)];
  const moonSids = tu() ? noonVals(d => lonAt('Moon', d, true)) : [NAT.moon.sid], stars = tu() ? noonVals(starAt) : [E.nak(NAT.moon.sid).name], tithis = tu() ? noonVals(tithiAt) : [tithiAt(BIRTH.date)];
  const ak = atmaOf();
  const lordT = RULER[Math.floor(NAT.asc.trop / 30)], lordS = RULER[Math.floor(NAT.asc.sid / 30)];
  const hasSec = !!(CUR.time && CUR.time.length > 5);
  const utc = BIRTH.date.toISOString().slice(0, hasSec ? 19 : 16).replace('T', ' ') + ' UT';
  const note = noteOf('overview');
  return box('Natal chart · ' + layerLabel(L), `${natalChart.houseFallback ? '<p class="note">These houses are undefined here (beyond the polar circle), so whole-sign houses from the rising sign are used instead.</p>' : ''}${natalChart.mcBelow && !tu() ? '<p class="note">Inside the polar circles the Midheaven can be below the horizon, as it is here. The Ascendant is the degree that rises in the east.</p>' : ''}${note ? noteHTML(note) : NO_NOTES}
    <div class="kv">
      <div><b>Born</b><span>${esc(CUR.date)} ${CUR.time == null ? 'time unknown (12:00 used)' : esc(CUR.time) + (S.redact ? '' : ' local')}<br>${S.redact ? 'location hidden' : esc(utc) + ' · ' + (meanOffset(BIRTH.date, PLACES.birth.tz) == null ? esc(CUR.tz) : `mean time of the birthplace (${esc(CUR.tz)})`)}</span></div>
      <div><b>Tropical</b><span>☉ ${sg('sun', 'trop')} · ☽ ${sg('moon', 'trop')} · AC ${tu() ? 'unknown' : sg('asc', 'trop')}</span></div>
      <div><b>Sidereal</b><span>☉ ${sg('sun', 'sid')} · ☽ ${sg('moon', 'sid')} · AC ${tu() ? 'unknown' : sg('asc', 'sid')}</span></div>
      <div><b>Chart lord</b><span>${tu() ? 'needs the birth time' : cap(lordT) + ' (tropical) · ' + cap(lordS) + ' (Vedic)'}</span></div>
      ${sysOn('vedic') ? `<div><b>Atmakaraka</b><span>${atmaUnsure() ? `${esc(orList(karakaSlots(+V5.karakas)[0]))} (the birth time decides)` : `${nm(ak)}, ${pos(NAT[ak].sid)}${lensDeity('graha', ak) ? ` · ${lensHead('graha')} ${esc(lensDeity('graha', ak))}` : ''}`}</span></div>
      <div><b>Yoni</b><span>☽ ${[...new Set(moonSids.map(x => yoniLine(x)))].join(' or ')}${tu() ? '' : `<br>AC ${yoniLine(NAT.asc.sid)}`}</span></div>
      <div><b>Dasha now</b><span>${tu() ? 'needs the birth time' : `${md ? md.lord : ''}–${ad ? ad.lord : ''} to ${ad ? fdate(ad.end) : ''}`}</span></div>` : ''}
      <div><b>Moon now</b><span>${ph.phase}, tithi ${ph.tithi}${S.shakta ? ` · Nitya ${esc(lensDeity('tithi', ph.tithi))}` : ''}</span></div>
      ${sysOn('vedic') ? `<div><b>${S.shakta ? 'Birth Nitya' : 'Birth tithi'}</b><span>${tithis.map(t => `tithi ${t} (${t <= 15 ? 'Shukla' : 'Krishna'} ${((t - 1) % 15) + 1})${S.shakta ? ` · ${esc(lensDeity('tithi', t))}, under Lalita as the sixteenth` : ''}`).join(' or ')}</span></div>
      <div><b>Birth star</b><span>${stars.map(s => `${esc(s)} · ${lensHead('nak')} ${esc(lensDeity('nak', s))}`).join(' or ')}</span></div>` : ''}
      <div><b>This layer</b><span>${esc(layerGroup(L.name))} · ${esc(layerLabel(L))}</span></div>
    </div>
    <p class="muted small">${esc(layerDesc(L.name))} Select a point, a house number or an aspect line on the wheel.</p>`) + sealedHTML('overview') + (S.apsides ? mandoccaCard() : '') + galOverviewBox();
}
function mandoccaCard() {
  if (!NAT.apo_sun || !NAT.lilith_mean) return '';
  const ALL_V = VARGA_NS.filter(n => vargaFrom(n) !== 'own'); // a chart made for this page is not counted
  const knownV = ALL_V.filter(n => !vargaOpen('lilith_mean', n) && !vargaOpen('apo_sun', n)), sharedV = knownV.filter(n => E.varga(NAT.apo_sun.sid, n).sign === E.varga(NAT.lilith_mean.sid, n).sign);
  const rows = APO_IDS.filter(id => NAT[id]).map((id, i) => {
    const bId = id.slice(4), ap = NAT[id], bp = NAT[bId];
    return tr([`${glyphHTML(id)} ${esc(nm(id))}`, pos(ap.trop), posShort(ap.sid) + ' · ' + E.nak(ap.sid).name, bp ? orbFmt(E.sep(bp.trop, ap.trop)) : '—'], `class="click" tabindex="${i === 0 ? '0' : '-1'}" aria-describedby="kb-hint" data-key="n:${id}" data-id="${id}"`);
  });
  const lockSep = orbSec(E.sep(NAT.apo_sun.trop, NAT.lilith_mean.trop));
  return box('Mandocca & Apsidal Gravity Skeleton', `<p class="small"><strong>Solar Apogee – Mean Black Moon Lilith lock:</strong> separated by <span class="mono gold">${lockSep}</span>; co-occupying the same sign in <strong>${sharedV.length} of ${knownV.length}</strong> divisional vargas${knownV.length < ALL_V.length ? ' where both signs are known' : ''} (${sharedV.map(n => 'D' + n).join(', ') || 'none'}).</p>` + outsideNote(knownV) + table(['Apsis (Mandocca)', 'Tropical', 'Sidereal & star', 'Body dist.'], rows));
}
function allSystems(id) {
  const n = NAT[id]; if (!n) return '';
  const cell = (b, v) => `<div><b>${b}</b><span>${v}</span></div>`;
  const v = k => { if (vargaOpen(id, k)) return 'unknown'; const x = E.varga(n.sid, k); return SIGNS[x.sign] + (x.deity ? ' · ' + esc(fmtDeity(x.deity, k)) : ''); };
  const nk = E.nak(n.sid), mv = lensDeity('graha', id);
  return `<div class="kv">${cell('Tropical', pos(n.trop, true) + (n.placH && !tu() ? ` · H${n.placH}` : ''))}${cell('Sidereal', pos(n.sid) + (n.vedicH && !tu() ? ` · Vedic H${n.vedicH}` : ''))}${cell('Nakshatra', (id === 'moon' && tu() ? starsNow() : [nk]).map(x => `${x.name}${id === 'moon' && tu() ? ' (pada unknown)' : ' ' + x.pada} · ${x.lord} (${ganaOf(x.i)}) · ${esc(lensDeity('nak', x.name))}`).join(' or '))}${mv ? cell(lensHead('graha'), esc(mv)) : ''}${n.drac != null ? cell('Draconic', pos(n.drac)) : ''}${id === 'moon' && tu() ? cell('Divisional charts', 'not known for the Moon without a birth time') : [9, 10, 12, 20, 24, 60].map(k => cell('D' + k, v(k))).join('')}${E.gandanta(n.sid) ? cell('Gandanta', 'Yes: a knot between water and fire') : ''}</div>`;
}
function pointCard(sel, L) {
  const id = sel.id, n = NAT[id];
  if (isComposite(L)) { const p = L.inner.find(x => x.id === id); return p ? compositeCard(p, L) : overview(L); }
  if (AST_KEYS.includes(id)) return astCard(id);
  if ([...GAL_IDS, SGC_ID].includes(id) && NAT[id] && (!sel.key || sel.key.startsWith('n:'))) return galCard(id);
  let ring = '';
  if (sel.key && sel.key.startsWith('b:') && L.partner) {
    const p = (L.outer || []).find(x => x.key === sel.key);
    if (p) {
      const asp = (L.aspects || []).filter(a => a.a === sel.key).map(a => tr([`${a.glyph} ${a.type}`, nm(a.b), a.orbStr || orbFmt(a.orb)]));
      ring = box(esc(p.name), `<div class="kv"><div><b>Position</b><span>${pos(p.lon)}${p.retro ? ' ℞' : ''}</span></div><div><b>Sidereal</b><span>${sidLabel(p.sid, p.id === 'moon' && noonMoon(L) && starsNow(L.partner.date, L.partner.rec.tz))}</span></div><div><b>In ${esc(chartName(CUR, 'Chart A'))} house</b><span>${p.house || '—'}</span></div></div>${asp.length ? `<h4>Cross-aspects to ${esc(chartName(CUR, 'Chart A'))}</h4>` + table(['Aspect', 'Point', 'Orb'], asp) : '<p class="muted small">No cross-aspect within orb.</p>'}`);
    }
  } else if (sel.key && !sel.key.startsWith('n:') && !sel.key.startsWith('o:') && L.chart) {
    const p = (L.outer || []).concat(L.inner).find(x => x.key === sel.key);
    if (p) {
      const label = { 't:': 'Transiting', 'p:': 'Progressed', 'd:': 'Solar arc', 'r:': 'Solar return' }[sel.key.slice(0, 2)] || '';
      const asp = (L.aspects || []).filter(a => a.a === sel.key).map(a => tr([`${a.glyph} ${a.type}`, nm(a.b), orbFmt(a.orb)]));
      ring = box(`${label} ${esc(p.name)}`, `<div class="kv"><div><b>Position</b><span>${pos(p.lon)}${p.retro ? ' ℞' : ''}</span></div><div><b>Sidereal</b><span>${sidLabel(p.sid, p.id === 'moon' && noonMoon(L))}</span></div><div><b>${L.name === 'return' ? 'Return house' : 'Natal house'}</b><span>${tu() ? '—' : p.house || ''}</span></div>${L.name === 'return' && !tu() ? `<div><b>Natal house</b><span>${E.houseOf(p.lon, NAT_CUSPS)}</span></div>` : ''}</div>${asp.length ? `<h4>To the natal chart</h4>` + table(['Aspect', 'Natal point', 'Orb'], asp) : '<p class="muted small">No contact to the natal chart within orb.</p>'}`);
    }
  }
  if (!n) return ring || overview(L);
  const pl = PL(id);
  let h = ring + box(`<span class="g">${GLYPH[id] || ''}</span> ${esc(nm(id))}`, `${L.leftOff && L.leftOff.includes(id) ? '<p class="note small cardoff" role="note">Left off this divisional chart, because its sign there depends on the hour of birth.</p>' : ''}<p class="muted small">${esc(cap(pl[0]))}.</p>${allSystems(id)}${id === 'lilith_true' ? `<p class="tiny">${esc(TRUE_LILITH_NOTE)}</p>` : ''}${id === 'selena' ? `<p class="tiny">Selena (White Moon): hypothetical 7-year lunar point from Swiss Ephemeris seorbel.txt (body 56).</p>` : ''}${id === 'waldemath' ? `<p class="tiny">Waldemath Dark Moon: hypothetical second Earth moon from Swiss Ephemeris seorbel.txt (body 58, Dieter Koch's elements), separate from Black Moon Lilith.</p>` : ''}${galFlagHTML(id)}${noteHTML(pointNote(id)) || NO_NOTES}`) + sealedHTML(id);
  const zc = alfZodiacConst(n.trop);
  const alfNear = ALF_NOW.map(st => [st, E.sep(st.lon, n.trop)]).filter(x => x[1] <= 1.8).sort((a, b) => a[1] - b[1]);
  if (zc || alfNear.length) {
    let ah = zc ? `<p class="small">Classical zodiacal constellation: <a href="#" data-ring="const:${zc.idx}"><strong>${esc(zc.n)}</strong></a> <span class="muted">(${esc(zc.a)} · ${esc(zc.nt)})</span>.</p>` : '';
    if (alfNear.length) ah += table(['Alfonsine star', 'Constellation & part', 'Nature', 'Orb'], alfNear.map(([st, o], i) => tr([`<span class="g ${o <= 1.5 ? 'rose' : 'blue'}">${st.bh ? '✶' : '✦'}</span> <strong>${esc(st.n)}</strong>`, `${esc(ALF_CONST[st.c][0])} · ${esc(st.p)}`, esc(st.nt), orbFmt(o)], `class="click" tabindex="${i === 0 ? '0' : '-1'}" aria-describedby="kb-hint" data-ring="alf:${st.idx}"`)));
    else ah += '<p class="muted small">No cataloged Alfonsine star within 1°48′.</p>';
    h += box('Alfonsine stars & constellation', ah);
  }
  const asp = NATAL_ASPECTS.filter(a => a.p1 === id || a.p2 === id).sort((x, y) => x.orbVal - y.orbVal).map((a, i) => tr([`${a.glyph} ${a.type}`, nm(a.p1 === id ? a.p2 : a.p1), a.orb], `class="click" tabindex="${i === 0 ? '0' : '-1'}" aria-describedby="kb-hint" data-natasp="${a.id}"`));
  if (asp.length) h += box('Natal aspects', table(['Aspect', 'With', 'Orb'], asp));
  return h;
}
const TRUE_LILITH_NOTE = 'True Lilith is osculating: typically within 4′ of Swiss Ephemeris, up to 11′, limited by the Moon model.';
function houseCard(n, L) {
  if (tu()) return box('Houses', '<p class="note" role="note">Houses are not shown because the birth time is unknown.</p>');
  if (isComposite(L) && !L.cusps) return box('Houses', `<p class="note" role="note">This ${jointNoun(L)} has no houses, because one of the ${L.joint.length > 1 ? '' : 'two '}charts has no birth time.</p>`);
  const hc = C.HOUSE_CUSPS[n - 1], note = isComposite(L) ? '' : noteHTML(noteOf("house" + n)) || NO_NOTES; // a house note belongs to the active chart
  const c = L.cusps ? L.cusps[n - 1] : NAT_CUSPS[n - 1], sgI = Math.floor(E.norm(c) / 30);
  const inH = (L.inner || []).filter(p => L.whole || !L.cusps ? Math.floor(E.norm(p.lon) / 30) === sgI : E.houseOf(p.lon, L.cusps) === n).map(p => nm(p.id));
  const holds = `<p class="small">${inH.length ? 'Points here: ' + inH.map(esc).join(', ') + '.' : 'No points here.'}</p>`;
  if (L.whole || !['tropical', 'transits', 'progressed', 'solararc', 'draconic'].includes(L.name)) {
    return box(`House ${n} · ${esc(layerLabel(L))}`, `<p>${SIGNS[sgI]} ${L.whole || !L.cusps ? '(whole sign)' : 'on the cusp'}${inH.length ? ': ' + inH.map(esc).join(', ') : ', empty'}.</p>${hc ? `<h4>${esc(hc.title)}</h4><p class="muted small">${esc(hc.whatItDoes)}</p>` : ''}${note}`);
  }
  const ruler = RULER[sgI], rh = NAT[ruler] && NAT[ruler].placH;
  return box(esc(hc.title), `<p class="muted small mono">${esc(hc.archetype)} · cusp ${pos(c, true)}</p><p>${esc(hc.whatItDoes)}</p>${holds}<p class="small">The sign on the cusp is ruled by ${cap(ruler)}${rh ? `, which stands in the ${ORD(rh)} house` : ''}.</p>${note}`);
}
function aspectCard(a, L) {
  if (LAYERS[L.name] && LAYERS[L.name].n) { const x = (L.aspects || []).find(y => y.a === a[0] && y.b === a[1] && y.type === a[2]); if (x) return box(`${x.glyph} ${esc(nm(x.a))} ${x.type} ${esc(nm(x.b))}`, `<p class="mono small muted">by sign in the ${L.name}: ${SIGNS[x.sa]}${x.sa === x.sb ? '' : ' and ' + SIGNS[x.sb]}</p>`); }
  const nat = ['tropical', 'sidereal'].includes(L.name) ? NATAL_ASPECTS.find(x => (x.p1 === a[0] && x.p2 === a[1]) || (x.id === a[0])) : null;
  if (nat) return box(`${nat.glyph} ${esc(nm(nat.p1))} ${nat.type} ${esc(nm(nat.p2))}`, `<p class="mono small muted">orb ${nat.orb}</p><p>${PL(nat.p1)[1]} and ${PL(nat.p2)[1]} ${aspSays(nat.type)}.</p>`);
  const x = (L.aspects || []).find(y => y.a === a[0] && y.b === a[1] && y.type === a[2]);
  if (x) return box(`${x.glyph} ${esc(nm(x.aid || x.a))} ${x.type} ${isComposite(L) ? '' : 'natal '}${esc(nm(x.b))}`, `<p class="mono small muted">orb ${x.orbStr || orbFmt(x.orb)}</p>`);
  return overview(L);
}
// ---------- positions ----------
function positions(L) {
  const rows = [];
  const pts = L.outer && L.name !== 'draconic' && L.name !== 'return' ? L.outer : L.inner;
  if (LAYERS[L.name].n) {
    const n = LAYERS[L.name].n, hasDei = !!E.varga(0, n).deity;
    for (const p of L.all) {
      const v = p.varga, h = ((v.sign - L.vlag + 12) % 12) + 1, noon = vargaOpen(p.id, n); // no division from a noon guess
      const cells = [glyphHTML(p.id) + ' ' + esc(nm(p.id)), posShort(p.sid), noon ? 'unknown' : SIGNS[v.sign], tu() ? '—' : h];
      if (hasDei) cells.push(v.deity && !noon ? esc(fmtDeity(v.deity, n)) : '');
      cells.push(esc(lensDeity('graha', p.id)));
      cells.push(v.edge != null && !noon ? v.edge.toFixed(2) + '°' : '');
      rows.push(tr(cells, `class="click" tabindex="${rows.length ? '-1' : '0'}" aria-describedby="kb-hint" data-key="${p.key}" data-id="${p.id}"`));
    }
    const heads = ['Point', 'Natal sidereal', `${L.name} sign`, 'House'].concat(hasDei ? [lensHead('varga')] : [], [lensHead('graha')], ['To edge']);
    return box(`${L.name} positions`, cautionHTML(L.name) + table(heads, rows) + '<p class="tiny">"To edge" is the distance to the nearest varga boundary: under about 0.1° can shift with another ayanamsa, and high division lagnas shift within seconds or minutes of birth time.</p>') + nodeBox(L) + frameBox();
  }
  for (const p of pts) {
    const nk = E.nak(p.sid);
    // an untimed Moon may stand in either of two stars: the chart's own, a synastry partner's, or a joint midpoint moved by its untimed people's share of the day
    const noon = p.id === 'moon' && noonMoon(L), own = ['tropical', 'sidereal', 'draconic'].includes(L.name);
    const joint = noon && L.name === 'composite' ? jointMoon(L, p) : null, theirs = L.name === 'synastry' && L.partner;
    // a Davison Moon is a real one at the joint date: each untimed person moves that date by their share of half a day
    const wide = noon && L.name === 'davison' ? 6.6 * ((tu() ? 1 : 0) + L.joint.filter(b => b.tu).length) / (L.joint.length + 1) : 0;
    const either = !noon ? [nk] : own ? starsNow() : theirs ? starsNow(L.partner.date, L.partner.rec.tz) : joint ? joint.stars : wide ? [...new Set([-wide, 0, wide].map(w => E.nak(E.norm(p.sid + w)).i))].map(i => E.nak((i + 0.5) * 40 / 3)) : [nk];
    const half = !noon ? 0 : joint || wide ? Math.max(1, Math.round(joint ? joint.half : wide)) : Math.round(theirs ? moonHalf(L.partner.date, L.partner.rec.tz) : moonHalf());
    const or = f => either.map(f).join(' or ');
    const house = tu() ? '—' : L.name === 'tropical' ? (NAT[p.id] ? `${NAT[p.id].placH}${NAT[p.id].wsH !== NAT[p.id].placH ? ' (WS ' + NAT[p.id].wsH + ')' : ''}` : (() => { const ph = E.houseOf(p.lon, NAT_CUSPS), wsh = (Math.floor(E.norm(p.lon) / 30) - Math.floor(NAT.asc.trop / 30) + 12) % 12 + 1; return `${ph}${wsh !== ph ? ' (WS ' + wsh + ')' : ''}`; })()) : L.name === 'sidereal' ? (NAT[p.id] ? NAT[p.id].vedicH : (Math.floor(E.norm(p.sid) / 30) - Math.floor(SID_ASC / 30) + 12) % 12 + 1) : (p.house || E.houseOf(p.lon, L.cusps || NAT_CUSPS));
    rows.push(tr([glyphHTML(p.id) + ' ' + esc(p.name), pos(p.lon) + (p.retro ? ' ℞' : '') + (noon ? ` (about ±${half}°${joint && joint.flips ? ', or the far side' : ''})` : ''), house, `${or(x => x.name)} ${noon ? '(pada unknown)' : nk.pada}`, or(x => x.lord), or(x => esc(lensDeity('nak', x.name))), esc(lensDeity('graha', p.id)), E.gandanta(p.sid) ? '<span class="pill vs">knot</span>' : ''], `class="click" tabindex="${rows.length ? '-1' : '0'}" aria-describedby="kb-hint" data-key="${p.key}" data-id="${p.id}"`));
  }
  let extra = '';
  if (L.name === 'return' && L.cusps) extra = box('Natal points in the return houses', table(['Natal point', 'Position', 'Return house'], natalIds().filter(id => NAT[id]).map(id => tr([glyphHTML(id) + ' ' + esc(nm(id)), posShort(NAT[id].trop), E.houseOf(NAT[id].trop, L.cusps)]))));
  return box(`${layerLabel(L)} positions`, table(['Point', L.name === 'sidereal' ? 'Sidereal' : 'Position', L.name === 'sidereal' ? 'Vedic house' : 'House', 'Nakshatra', 'Lord', lensHead('nak'), lensHead('graha'), ''], rows) + `<p class="tiny">${esc(L.caption)}</p>`) + extra + nodeBox(L) + frameBox() + (['tropical', 'sidereal', 'draconic'].includes(L.name) ? deepSkyPositionsBox() + prenatalBox() : '') + (S.decans ? decanBox() : '') + (S.antiscia && ['tropical', 'sidereal', 'draconic'].includes(L.name) ? antisciaBox() : '');
}
function aspectsPane(L) {
  if (LAYERS[L.name].n) return box('Aspects by sign', leftOffNote(L) + '<p class="muted small">Divisional charts are read by sign, so these are whole-sign aspects: the same sign, the 3rd or 11th (sextile), 4th or 10th (square), 5th or 9th (trine) and 7th (opposition). The degrees inside a division carry no weight.</p>' + table(['Aspect', 'Point', 'To', 'Signs'], (L.aspects || []).map((a, i) => tr([a.glyph + ' ' + a.type, esc(nm(a.a)), esc(nm(a.b)), SIGNS[a.sa] + (a.sa === a.sb ? '' : ' – ' + SIGNS[a.sb])], `class="click" tabindex="${i === 0 ? '0' : '-1'}" aria-describedby="kb-hint" data-asp='${esc(JSON.stringify([a.a, a.b, a.type]))}'`))));
  const rows = (L.aspects || []).map((a, i) => tr([a.glyph + ' ' + a.type, L.outer && L.name !== 'draconic' ? `${{ 't:': 'transit ', 'p:': 'prog. ', 'd:': 'arc ', 'r:': 'return ' }[a.a.slice(0, 2)] || ''}${esc(nm(a.aid || a.a))}` : esc(nm(a.a)), (L.outer && L.name !== 'draconic' ? 'natal ' : '') + esc(nm(a.b)), a.orbStr || orbFmt(a.orb)], `class="click" tabindex="${i === 0 ? '0' : '-1'}" aria-describedby="kb-hint" data-asp='${esc(JSON.stringify([a.a, a.b, a.type]))}'`));
  let h = box(L.name === 'return' ? 'Return to natal' : L.outer ? (L.name === 'draconic' ? 'Draconic to natal crossings' : 'To the natal chart') : isComposite(L) ? jointCap(L) + ' aspects' : 'Natal aspects', (rows.length ? table(['Aspect', 'Point', 'To', 'Orb'], rows) : '<p class="muted">No contacts within orb.</p>') + (['tropical', 'sidereal'].includes(L.name) ? '<p class="tiny">Left out: the South Node, which always stands opposite the North Node and so repeats its aspects from the other side; two versions of one point, such as the true and the mean node; and ' + (tu() ? 'the Ascendant and the Midheaven, which need a birth time' : 'the angle between the Ascendant and the Midheaven') + '.</p>' : ''));
  if (L.name === 'return') h += box('Within the return chart', table(['Aspect', 'Point', 'To', 'Orb'], (L.internal || []).map(a => tr([a.glyph + ' ' + a.type, nm(a.aid), nm(a.bid), orbFmt(a.orb)]))));
  if (['tropical', 'sidereal'].includes(L.name)) h += orbBox();
  return h;
}
// ---------- threads ----------
function threadsPane(L) {
  if (tu()) return box('Threads', '<p class="note" role="note">These readings are built around the rising sign and the houses, which need the birth time. Press Edit and add it to see them.</p>');
  const now = S.date, lc = E.lilithCrossings(NAT.lilith_mean.trop, new Date(now.getTime() - 400 * 864e5), new Date(now.getTime() + 3650 * 864e5), [0, 90, 180, 270]);
  const angName = { 0: 'returns to its natal degree', 90: 'squares its natal degree (waxing)', 180: 'opposes its natal degree', 270: 'squares its natal degree (waning)' };
  const layerLine = (ids, f) => { if (LAYERS[L.name].n) return ids.filter(id => NAT[id] && !vargaOpen(id, LAYERS[L.name].n)).map(id => { const v = E.varga(NAT[id].sid, LAYERS[L.name].n); return `${esc(nm(id))}: ${SIGNS[v.sign]}, house ${((v.sign - L.vlag + 12) % 12) + 1}${v.deity ? ', ' + esc(fmtDeity(v.deity, LAYERS[L.name].n)) : ''}`; }); return f ? f() : []; };
  const tl = L.chart ? (L.outer || L.inner).find(p => p.id === 'lilith_mean') : null;
  const where = id => `${nm(id)}: ${pos(NAT[id].trop)}, ${E.nak(NAT[id].sid).name} ${E.nak(NAT[id].sid).pada}, house ${NAT[id].placH}`;
  const asps = id => NATAL_ASPECTS.filter(a => (a.p1 === id || a.p2 === id)).slice(0, 5).map(a => `${a.glyph} ${a.type.toLowerCase()} ${esc(nm(a.p1 === id ? a.p2 : a.p1))} (${a.orb})`);
  // Lilith
  let lil = noteHTML(noteOf('lilith_thread')) + ul([
    `<strong>Mean Lilith</strong> (the mean lunar apogee): ${esc(where('lilith_mean'))}.`,
    NAT.lilith_interp ? `<strong>Interpolated Lilith</strong> (the natural apogee: where the Moon would be farthest from the Earth, with the Sun held where it is at the moment): ${esc(where('lilith_interp'))}.` : '',
    `<strong>True Lilith</strong> (osculating; typically within 4′ of Swiss Ephemeris, up to 11′, limited by the Moon model): ${esc(where('lilith_true'))}.`,
    NAT.apo_sun ? `<strong>Sun Apogee (Mandocca):</strong> ${esc(where('apo_sun'))} (${orbSec(E.sep(NAT.lilith_mean.trop, NAT.apo_sun.trop))} from Mean Lilith).` : '',
    asps('lilith_mean').length ? `<strong>Mean Lilith aspects:</strong> ${asps('lilith_mean').join('; ')}.` : ''
  ]);
  const ll = layerLine(THREADS.lilith.ids.slice(0, 4), () => tl ? [`${L.name === 'return' ? 'Return' : L.name === 'progressed' ? 'Progressed' : L.name === 'solararc' ? 'Solar arc' : 'Transiting'} Lilith at ${pos(tl.lon)}, ${L.name === 'return' ? 'return' : 'natal'} house ${tl.house || E.houseOf(tl.lon, L.cusps || NAT_CUSPS)}${(L.aspects || []).filter(a => a.aid === 'lilith_mean').slice(0, 4).map(a => `; ${a.type.toLowerCase()} natal ${nm(a.b)} (${orbFmt(a.orb)})`).join('')}.`] : []);
  if (ll.length) lil += `<h4>In this layer</h4>` + ul(ll);
  lil += `<h4>Lilith cycle (mean Lilith, about 8.85 years)</h4>` + table(['Date', 'Lilith'].concat(tu() ? [] : ['Dasha']), lc.map(c => tr([fdate(c.date), angName[c.angle]].concat(tu() ? [] : [chapterOf(c.date)]))));
  // Serpent
  const knots = VEDIC.filter(id => NAT[id] && E.gandanta(NAT[id].sid)).map(id => `${nm(id)} (${sidLabel(NAT[id].sid)})`);
  const rahuStars = Object.keys(NAT).filter(id => !EXTRA.includes(id) && ['Rahu', 'Ketu'].includes(E.nak(NAT[id].sid).lord) && !id.includes('node')).map(id => `${nm(id)} (${E.nak(NAT[id].sid).name}, ${E.nak(NAT[id].sid).lord})`);
  const nkOf = id => `${E.nak(NAT[id].sid).name} ${E.nak(NAT[id].sid).pada}`;
  let ser = noteHTML(noteOf('serpent_thread')) + ul([
    `<strong>The gate:</strong> the sidereal rising degree, ${pos(NAT.asc.sid)}, in ${nkOf('asc')}.`,
    `<strong>The spine:</strong> Rahu in ${nkOf('node_true')} (${SIGNS[Math.floor(NAT.node_true.sid / 30)]}), Ketu in ${nkOf('snode_true')} (${SIGNS[Math.floor(NAT.snode_true.sid / 30)]}).`,
    `<strong>In gandanta degrees:</strong> ${knots.join('; ') || 'none'}.`,
    `<strong>Under the nodes' stars:</strong>${rahuStars.length ? ul(rahuStars) : ' none.'}`,
    'Mercury rules the three water-to-fire knot stars (Ashlesha, Jyeshtha, Revati).'
  ]);
  const sl = layerLine(['node_true', 'asc', 'saturn', 'jupiter'], () => L.chart ? (L.aspects || []).filter(a => ['node_true', 'snode_true'].includes(a.aid) || ['node_true', 'snode_true'].includes(a.b)).slice(0, 5).map(a => `${nm(a.aid)} ${a.type.toLowerCase()} natal ${nm(a.b)} (${orbFmt(a.orb)})`) : []);
  if (sl.length) ser += `<h4>In this layer</h4>` + ul(sl);
  // Saturn and the Moon
  const dignityOf = id => { const s = Math.floor(NAT[id].sid / 30), dg = dignity(id, s); return `${SIGNS[s]}${dg ? ', ' + dg : ''}`; };
  let mo = noteHTML(noteOf('mother_thread')) + ul([
    `<strong>The Moon:</strong> ${pos(NAT.moon.trop)}, house ${NAT.moon.placH}; sidereally ${dignityOf('moon')}, ${nkOf('moon')}${Math.floor(NAT.moon.sid / 30) === Math.floor(NAT.moon.trop / 30) ? ' (same sign in both zodiacs)' : ''}.`,
    `<strong>Saturn:</strong> ${pos(NAT.saturn.trop)}, house ${NAT.saturn.placH}${NAT.saturn.retro ? ' ℞' : ''}; sidereally ${dignityOf('saturn')}, ${nkOf('saturn')}.`,
    ...(() => {
      const ak = atmaOf(), ll = tu() ? null : RULER[Math.floor(E.norm(NAT.asc.sid) / 30)];
      const line = (id, role) => `<strong>${role}, ${esc(nm(id))}:</strong> ${pos(NAT[id].trop)}, house ${NAT[id].placH}${NAT[id].retro ? ' ℞' : ''}; sidereally ${dignityOf(id)}, ${nkOf(id)}.`;
      const out = [['moon', 'saturn'].includes(ak) ? `<strong>Atmakaraka:</strong> the ${esc(nm(ak))}, above: the soul planet sits inside this thread.` : line(ak, 'Atmakaraka (soul planet)')];
      if (ll) out.push(ll === ak ? `<strong>Chart lord:</strong> the ${esc(nm(ll))} again, lord of the Vedic rising sign as well as the soul planet.` : ['moon', 'saturn'].includes(ll) ? `<strong>Chart lord:</strong> the ${esc(nm(ll))}, above: lord of the Vedic rising sign.` : line(ll, 'Chart lord (Vedic rising sign)'));
      return out;
    })(),
    asps('moon').length ? `<strong>Moon aspects:</strong> ${asps('moon').join('; ')}.` : '',
    asps('saturn').length ? `<strong>Saturn aspects:</strong> ${asps('saturn').join('; ')}.` : ''
  ]);
  const ml = layerLine(['moon', 'saturn', 'lilith_mean'], () => L.chart ? (L.aspects || []).filter(a => ['moon', 'saturn'].includes(a.b) || ['moon', 'saturn'].includes(a.aid)).slice(0, 5).map(a => `${nm(a.aid)} ${a.type.toLowerCase()} natal ${nm(a.b)} (${orbFmt(a.orb)})`) : []);
  if (ml.length) mo += `<h4>In this layer</h4>` + ul(ml);
  const toggle = t => `<button class="chip thread ${t} ${S.threads[t] ? 'on' : ''}" data-thread="${t}">${S.threads[t] ? 'Highlighted' : 'Highlight on the wheel'}</button>`;
  return box(`<span class="g rose">⚸</span> Lilith ${toggle('lilith')}`, lil) + box(`<span class="g teal">☊</span> The Serpent ${toggle('serpent')}`, ser) + box(`<span class="g violet">♄</span> ${esc(R(THREADS.mother.label))} ${toggle('mother')}`, mo) + box(`<span class="g blue">✶</span> ${esc(THREADS.stars.label)} ${toggle('stars')}`, starsPaneBox(L));
}
// ---------- Yogini dasha: mahadashas and antardashas with planet and Mahavidya ----------
const YOGINI_ID = { Moon: 'moon', Sun: 'sun', Jupiter: 'jupiter', Mars: 'mars', Mercury: 'mercury', Saturn: 'saturn', Venus: 'venus', Rahu: 'node_true' };
const ygCells = x => [`<strong>${esc(x.name)}</strong>`, `${glyphHTML(YOGINI_ID[x.ruler])} ${esc(x.ruler)}`, esc(lensDeity('graha', YOGINI_ID[x.ruler]) || '—')];
function yoginiBox(yg) {
  const first = YOGINI[0], bal = first.end.getTime() - BIRTH.date.getTime(), balY = bal / (E.YEAR * 864e5);
  const nk = E.nak(NAT.moon.sid), left = 1 - (E.norm(NAT.moon.sid) % (40 / 3)) / (40 / 3);
  const lastY = BIRTH.date.getUTCFullYear() + 108;
  const mdRows = YOGINI.filter(m => m.end > BIRTH.date && m.start.getUTCFullYear() <= lastY).map(m => tr([...ygCells(m), m.yrs + 'y', fromCell(m.start < BIRTH.date ? BIRTH.date : m.start, 'ygm'), fdate(m.end)], m === yg.md ? NOW_ROW : ''));
  const adRows = yg.md ? yg.md.antar.map(a => tr([...ygCells(a), fromCell(a.start, 'yga'), fdate(a.end)], a === yg.ad ? NOW_ROW : '')) : [];
  let h = `<p class="lead">${yg.md ? `Now: <strong>${esc(yg.md.name)}</strong> mahadasha (${esc(yg.md.ruler)}, ${esc(lensDeity('graha', YOGINI_ID[yg.md.ruler]))})${yg.ad ? `, <strong>${esc(yg.ad.name)}</strong> antardasha (${esc(yg.ad.ruler)}, ${esc(lensDeity('graha', YOGINI_ID[yg.ad.ruler]))}) until ${fdate(yg.ad.end)}` : ''}.` : 'The selected date precedes birth.'}</p>`;
  h += `<p class="small">Birth star ${esc(nk.name)} (number ${nk.i + 1}): (${nk.i + 1} + 3) mod 8 = ${(nk.i + 4) % 8}, so the first yogini is <strong>${esc(first.name)}</strong>. The Moon has ${(left * 100).toFixed(1)}% of the nakshatra left, which leaves ${balY.toFixed(2)} of ${first.yrs} years of ${esc(first.name)} at birth.</p>`;
  h += `<h4>Mahadashas</h4>` + table(['Yogini', 'Planet', lensHead('graha'), 'Years', 'From', 'To'], mdRows);
  if (yg.md) h += `<h4>Antardashas of ${esc(yg.md.name)}</h4>` + table(['Yogini', 'Planet', lensHead('graha'), 'From', 'To'], adRows);
  h += GUESS_S('yogini', 'Eight yoginis in the order Mangala (Moon, 1 year), Pingala (Sun, 2), Dhanya (Jupiter, 3), Bhramari (Mars, 4), Bhadrika (Mercury, 5), Ulka (Saturn, 6), Siddha (Venus, 7), Sankata (Rahu, 8): a 36-year cycle. ¶Start and periods¶The first yogini is (birth nakshatra number, Ashwini = 1, + 3) mod 8, with 1 = Mangala and 0 = Sankata; its balance is the fraction of the nakshatra the Moon has left. Each antardasha runs mahadasha years × antardasha years / 36, starting from the mahadasha\'s own yogini. Years of 365.2422 days. ¶Deity column¶The deity column follows the lens chosen with the Shakta chip: the Mahavidyas under the Shakta lens (Rahu: Chinnamasta), the classical graha deities otherwise.');
  return box('2 · Yogini dasha (36-year cycle)', h);
}
// ---------- timing ----------
const LORD_COLOR = { Ketu: '#9aa0b5', Venus: '#e7a6c8', Sun: '#f2c14e', Moon: '#d9dde8', Mars: '#ef6f5c', Rahu: '#7fd3c3', Jupiter: '#f0a64b', Saturn: '#8f8fd8', Mercury: '#86d38a' };
// the parts of this tab, so that only the open one is drawn
const TIMING_GROUPS = [['now', 'Now'], ['periods', 'Vedic periods'], ['wperiods', 'Western periods'], ['moon', 'Moon & hours'], ['slow', 'Slow sky']];
// what each part needs: 'adv' is the switch at the top, [system, level] is that system; Find and the Library read it too
const TIMING_NEED = { periods: ['vedic', 'simple'], wperiods: ['west', 'adv'], slow: 'adv' };
const timingGroups = () => TIMING_GROUPS.filter(([k]) => { const n = TIMING_NEED[k]; return !n || (n === 'adv' ? S.advanced : sysOn(...n)); });
// the scrubber's items and the boxes of a period list are numbered as they stand on the page
const timingNumbers = (h, g) => { let n = 0, c = 0; const numbered = ['periods', 'wperiods'].includes(g) && !partOf(`timing:${g}`); return h.replace(/<b><span>\d+ · /g, () => `<b><span>${++c} · `).replace(/<h3>\d+ · /g, () => numbered ? `<h3>${++n} · ` : '<h3>'); };
const timingGroup = () => timingGroups().some(x => x[0] === V5.tgroup) ? V5.tgroup : 'now';
document.addEventListener('click', ev => { const t = ev.target.closest && ev.target.closest('[data-tgroup]'); if (!t) return; V5.tgroup = t.dataset.tgroup; v5Save(); REFOCUS = KEEP = `[data-tgroup="${V5.tgroup}"]`; render(); });
function timingPane(L) {
  const now = S.date, { md, ad, pd } = currentDasha(now), yg = currentYogini(now), fd = currentFirdar(now), p = place();
  const by0 = BIRTH.date.getUTCFullYear(), span0 = Date.UTC(by0, 0, 1), span1 = Date.UTC(by0 + 81, 0, 1), pct = t => ((t - span0) / (span1 - span0) * 100);
  let bar = `<div class="bar">${DASHA.filter(m => m.end.getTime() > span0 && m.start.getTime() < span1).map(m => `<div style="width:${pct(Math.min(m.end, span1)) - pct(Math.max(m.start, span0))}%;background:${LORD_COLOR[m.lord]}" title="${m.lord} ${fdate(m.start)} to ${fdate(m.end)}"><span class="lordn${m.lord.length > 4 ? ' long' : ''}">${m.lord}</span><abbr title="${m.lord}">${m.lord.slice(0, 2)}</abbr></div>`).join('')}<span class="now" style="left:${Math.max(0, Math.min(100, pct(now.getTime())))}%"></span></div><p class="tiny">Mahadashas from birth to ${by0 + 80}; the line marks the scrubbed date.</p>`;
  const adRows = md ? md.antar.map(a => tr([a.lord, fromCell(a.start, 'vad'), fdate(a.end)], a === ad ? NOW_ROW : '')) : [];
  const pdRows = ad && ad.praty ? ad.praty.map(pr => tr([pr.lord, fromCell(pr.start, 'vpd'), fdate(pr.end)], pr === pd ? NOW_ROW : '')) : [];
  const g = timingGroup(), on = k => g === k; let h = on('now') || on('slow') ? temporalScrubberHTML() : '';
  if ((sysOn('vedic', 'adv') || sysOn('west', 'adv')) && on('now')) h += timeLordsBox();
  const lone = !!partOf(`timing:${g}`); // a tool shown alone says why it is empty, where the whole panel leaves its box out
  if (on('periods') && wants('timing:periods', 'Vimshottari')) h += tu() ? dashaNeedTime('1 · Vimshottari dasha') : box(`1 · Vimshottari dasha (${sysOn('vedic', 'adv') ? '5-level MD / AD / PD / SD / PrD' : '3-level MD / AD / PD'})`, `<p class="lead">${md ? `<strong>${md.lord}</strong> mahadasha (${fdate(md.start)} to ${fdate(md.end)}), <strong>${ad ? ad.lord : ''}</strong> antardasha until ${ad ? fdate(ad.end) : ''}${pd ? `, <strong>${pd.lord}</strong> pratyantardasha until ${fdate(pd.end)}` : ''}.` : 'Selected date precedes birth.'}</p>${bar}${dashaNowHTML(md, ad, pd, now)}<h4>Antardashas of ${md ? md.lord : ''}</h4>${table(['Antardasha', 'From', 'To'], adRows)}${pdRows.length ? `<h4>Pratyantardashas of ${md.lord}–${ad.lord}</h4>` + table(['Pratyantar', 'From', 'To'], pdRows) : ''}${sysOn('vedic', 'adv') && pd ? vimDeepHTML(md, ad, pd, now) : ''}${vimAllHTML(md, ad)}`);
  if (on('periods') && wants('timing:periods', 'Yogini')) h += !sysOn('vedic', 'adv') ? (lone ? vedicAdvBox('Yogini dasha') : '') : tu() ? dashaNeedTime('2 · Yogini dasha (36-year cycle)') : YOGINI.length ? yoginiBox(yg) : '';
  if (S.advanced && on('slow') && wants('timing:slow', 'Graphical ephemeris')) h += ephPane();
  if (on('periods') && wants('timing:periods', 'Jaimini Chara')) h += sysOn('vedic', 'adv') ? charaPane() : lone ? vedicAdvBox('Jaimini Chara dasha') : '';
  if (on('wperiods') && wants('timing:wperiods', 'Zodiacal Releasing')) h += zrPane();
  const firdaria = on('wperiods') && wants('timing:wperiods', 'Persian Firdaria'), profections = on('wperiods') && wants('timing:wperiods', 'Annual');
  if (firdaria && !tu() && fd.md) {
    const fdRows = fd.md.subs.map(s => tr([s.lord, fromCell(s.start, 'fir'), fdate(s.end)], s === fd.sd ? NOW_ROW : ''));
    h += box(`5 · Persian Firdaria (${fd.md.isDay ? 'Diurnal' : 'Nocturnal'} 75-year sequence)`, `<p class="lead"><strong>${fd.md.lord}</strong> major firdar (${fd.md.yrs}y: ${fdate(fd.md.start)} to ${fdate(fd.md.end)})${fd.sd ? `, <strong>${fd.sd.lord}</strong> sub-period until ${fdate(fd.sd.end)}` : ''}.</p>` + table(['Sub-ruler', 'From', 'To'], fdRows));
  } else if (firdaria && lone) h += box('Persian Firdaria', `<p class="muted">${tu() ? 'Firdaria starts differently for a birth by day and by night, which needs the birth time.' : 'No firdar covers the selected date.'}</p>`);
  if (profections && !tu()) {
    const pf = E.profection(BIRTH.date, now, NAT.asc.trop, SID_ASC);
    h += box('6 · Annual & Monthly Profections', `<div class="kv"><div><b>Activated House</b><span>${ORD(pf.house)} house (age ${pf.age})</span></div><div><b>Tropical Time Lord</b><span>${SIGNS[pf.tropSign]} · <strong>${pf.lord}</strong></span></div><div><b>Sidereal Time Lord</b><span>${SIGNS[pf.sidSign]} · <strong>${pf.sidLord}</strong></span></div><div><b>Monthly Profection</b><span>${ORD(pf.monthHouse)} house · ${SIGNS[pf.monthSign]} (${pf.monthLord})</span></div></div>`);
  } else if (profections && lone) h += box('Annual & Monthly Profections', '<p class="muted">Profections count from the rising sign, which needs the birth time.</p>');
  if (on('wperiods') && wants('timing:wperiods', 'Hyleg')) h += hylegPane();
  // sky now
  if (on('now') || on('moon')) {
  const ph = E.moonPhase(now), tch = E.chart(now, p.lat, p.lng, { fast: true }), mn = tch.pts.Moon;
  const ph24 = E.planetaryHours(now, p.lat, p.lng, tzOf()) || { hours: [], ruler: '—', sunrise: null, sunset: null, none: true }, cur = ph24.hours.find(x => now >= x.start && now < x.end);
  if (on('now')) h += box(`The sky · ${fdt(now)} · ${esc(p.name)}`, `${wheelBtns('transits', 'progressed', 'solararc')}<div class="kv"><div><b>Moon</b><span>${pos(mn.lon)}<br>${E.nak(mn.sid).name} ${E.nak(mn.sid).pada}</span></div><div><b>Phase</b><span>${ph.phase}, tithi ${ph.tithi} (${ph.waxing ? 'waxing' : 'waning'})</span></div><div><b>Day ruler</b><span>${ph24.ruler}</span></div><div><b>Hour</b><span>${cur ? `${cur.n} · ${cur.ruler}` : 'outside the day computed'}</span></div><div><b>Sunrise · sunset</b><span>${S.redact ? 'hidden in public mode' : ph24.none ? 'the Sun does not rise or set' : ftime(ph24.sunrise) + ' · ' + ftime(ph24.sunset)}</span></div><div><b>Lilith now</b><span>${pos(tch.pts.Lilith.lon)}</span></div></div>`);
  if (on('moon') && wants('timing:moon', 'Planetary hours')) h += box(`Planetary hours · ${fdate(now)} · ${esc(p.name)}`, `${ph24.none ? '<p class="muted small">The Sun does not rise or set at this place on this day, so there are no planetary hours.</p>' : table(['Hour', 'Ruler', ...(S.redact ? [] : ['From', 'To'])], ph24.hours.map(x => tr([x.n, x.ruler, ...(S.redact ? [] : [ftime(x.start), ftime(x.end)])], x === cur ? NOW_ROW : '')))}<p class="tiny">${S.redact ? SUN_HIDDEN + ' ' : ''}Chaldean order from sunrise; day hours are a twelfth of sunrise to sunset, night hours a twelfth of sunset to the next sunrise.</p>`);
  }
  if (on('moon') && wants('timing:moon', 'A month of the Moon')) h += moonCalendarBox();
  if (on('moon') && wants('timing:moon', 'Almanac')) h += almanacBox();
  if (on('moon') && wants('timing:moon', 'Muhurta')) h += sysOn('vedic') ? muhurtaPane() : partOf('timing:moon') ? vedicOffBox('Muhurta: choosing a night') : '';
  // progressions summary
  if (S.advanced && on('slow') && !inPlaces()) { // the four places have the Progressed Moon tool under Transits and progressions
  const pr = E.progressed(BIRTH.date, BIRTH.lat, BIRTH.lng, now, natalChart);
  const phaseName = ['New', 'Crescent', 'First quarter', 'Gibbous', 'Full', 'Disseminating', 'Last quarter', 'Balsamic'][Math.floor(pr.elong / 45)];
  const nextPhase = findProgPhase(now, Math.floor(pr.elong / 45) * 45 + 45);
  h += box('Progressed Moon', `<p><strong>${phaseName}</strong> progressed lunar phase: ${WX_PH_MEANS[Math.floor(pr.elong / 45)]}. Progressed Moon at ${pos(pr.pts.Moon.lon)}${tu() ? '' : ` (natal house ${pr.pts.Moon.house})`}; progressed Sun at ${pos(pr.pts.Sun.lon)}. The next phase begins ${!nextPhase ? 'about —' : tu() ? softDate(nextPhase) + ' (by month: the birth time is unknown)' : 'about ' + fdate(nextPhase)}.</p>`);
  }
  return `<div class="subnav picker" role="group" aria-label="Parts of Timing">${timingGroups().map(([k, n]) => `<button type="button" class="chip ${g === k ? 'on' : ''}" data-tgroup="${k}" aria-pressed="${g === k}">${n}</button>`).join('')}</div>` + timingJump(timingNumbers(h, g));
}
// a row of links to the boxes of this tab, which stays in sight while they scroll
function timingJump(h) {
  const L = []; const out = h.replace(/<section class="box ([^"]*)"><h3>([\s\S]*?)<\/h3>/g, (m, c, t) => { const n = L.length, name = t.replace(/<[^>]*>/g, '').replace(/^\d+ · /, '').split(/ · | \(|: /)[0]; L.push(name); return `<section class="box ${c}" id="tj${n}" tabindex="-1"><h3>${t}</h3>`; });
  return L.length < 4 ? out : `<nav class="jumpbar" aria-label="Jump to a part of Timing">${L.map((n, i) => `<button type="button" class="chip" data-tjump="tj${i}">${n}</button>`).join('')}</nav>${out}`;
}
document.addEventListener('click', ev => { const t = ev.target.closest && ev.target.closest('[data-tjump]'); if (!t) return; const e = document.getElementById(t.dataset.tjump), b = t.closest('.jumpbar'); if (e) { window.scrollTo({ top: e.getBoundingClientRect().top + window.scrollY - b.offsetHeight - 8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); e.focus({ preventScroll: true }); } });
function findProgPhase(from, target) { target = E.norm(target); let t = from.getTime(); const el = d => E.progElong(BIRTH.date, new Date(d)); let prev = E.norm(el(t) - target); for (let k = 0; k < 140; k++) { const t2 = t + 30 * 864e5; const v = E.norm(el(t2) - target); if (v < prev && prev > 300 && v < 60) { let lo = t, hi = t2; for (let j = 0; j < 25; j++) { const mid = (lo + hi) / 2; E.norm(el(mid) - target) > 180 ? lo = mid : hi = mid; } return new Date(hi); } t = t2; prev = v; } return null; }
