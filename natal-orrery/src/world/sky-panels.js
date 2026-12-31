// ---------- v6.5-6.8 panels: manazil, Egyptian decans, MUL.APIN paths, Xiu ----------
document.addEventListener('click', ev => { const t = ev.target.closest && ev.target.closest('[data-cringset]'); if (!t) return; S.cring = t.dataset.cringset; store.set('cring', S_RAW.cring); render(); });
const ringBtn = k => `<p><button type="button" class="chip ${S.cring === k ? 'on' : ''}" data-cringset="${S.cring === k ? '' : k}">${S.cring === k ? 'Shown on the wheel (hide)' : 'Show this ring on the wheel'}</button></p>`;
const ptRow = id => glyphHTML(id) + ' ' + esc(nm(id));
// a long table that opens on the rows of this chart: a name typed searches them all, Show all opens it
const CUT = {};
const cutHit = (k, text, mine) => { const c = CUT[k] || {}, q = (c.q || '').trim().toLowerCase(); return q ? text.toLowerCase().includes(q) : !!(c.all || mine); };
const cutRow = (k, cells, mine, attrs = '') => inPlaces() ? tr(cells, `${attrs} data-cut="${k}"${mine ? ' data-mine' : ''}${cutHit(k, cutText(cells), mine) ? '' : ' hidden'}`) : tr(cells, attrs);
// the words of a row's cells as the browser's textContent gives them, so both filters read the same
const cutText = cells => cells.join('').replace(/<[^>]*>/g, '').replace(/&(amp|lt|gt|quot|#39|#x[0-9a-fA-F]+);/g, (m, e) => (e[1] === 'x' ? String.fromCodePoint(parseInt(e.slice(2), 16)) : { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" }[e]));
const cutEmpty = q => (q || '').trim() ? 'No row has that in it.' : 'No row here holds a point of this chart. Press Show all to see every row.';
const cutTools = (k, what, rows) => inPlaces() ? `<div class="controls"><label class="small" for="cut-${k}">Filter ${what}</label><input type="search" id="cut-${k}" data-cutq="${k}" value="${esc((CUT[k] || {}).q || '')}" autocomplete="off"><button type="button" class="chip" data-cutall="${k}" aria-pressed="${!!(CUT[k] || {}).all}">Show all</button></div><p class="small muted">It opens on the rows of this chart.</p><p class="muted" id="cutnone-${k}" role="status"${rows.every(r => /^<tr [^>]* hidden>/.test(r)) ? '' : ' hidden'}>${cutEmpty((CUT[k] || {}).q)}</p>` : '';
const cutApply = k => { const rows = [...document.querySelectorAll(`[data-cut="${k}"]`)]; rows.forEach(r => { r.hidden = !cutHit(k, r.textContent, r.hasAttribute('data-mine')); }); const none = document.getElementById(`cutnone-${k}`); if (none) { none.textContent = cutEmpty((CUT[k] || {}).q); none.hidden = rows.some(r => !r.hidden); } };
document.addEventListener('input', ev => { const k = ev.target.dataset && ev.target.dataset.cutq; if (k) { CUT[k] = { ...CUT[k], q: ev.target.value }; cutApply(k); } });
document.addEventListener('click', ev => { const t = ev.target.closest && ev.target.closest('[data-cutall]'); if (!t) return; const k = t.dataset.cutall, all = !(CUT[k] || {}).all; CUT[k] = { ...CUT[k], all }; t.setAttribute('aria-pressed', all); cutApply(k); });
function manazilPane() {
  const w = 360 / 28, mo = mansionOf(NAT.moon.trop);
  const rows = crIds().map(id => { const l = mansFromTrop(NAT[id].trop), i = Math.floor(l / w), m = MANAZIL[i], into = l - i * w; return tr([ptRow(id), `${i + 1}. ${esc(m[0])}`, `“${esc(m[2])}”`, esc(m[1]), `${Math.floor(into)}°${String(Math.floor(into % 1 * 60)).padStart(2, '0')}′ of 12°51′`], id === 'moon' ? 'class="cur"' : ''); });
  const h = `<p class="lead">The Moon stands in station <b>${mo + 1}, ${esc(MANAZIL[mo][0])}</b>, “${esc(MANAZIL[mo][2])}” (${esc(MANAZIL[mo][1])}).</p>` + mansFrameChips() + table(['Point', 'Station', 'Meaning', 'Stars', 'Into the station'], rows) + mansRingBtn();
  const held = i => crIds().filter(id => mansionOf(NAT[id].trop) === i).map(id => GLYPH[id] ? `<span class="g" title="${esc(nm(id))}">${GLYPH[id]}&#xFE0E;</span>` : esc(nm(id))).join(' ');
  const holds = i => crIds().some(id => mansionOf(NAT[id].trop) === i);
  const xr = MANAZIL.map((m, i) => cutRow('mans', [`${i + 1}`, `<button type="button" class="linkbtn" data-mansag="${i}" title="Open on the ring of the 28 mansions">${esc(m[0])}</button><br><span lang="ar" dir="rtl" class="tiny">${MANAZIL_AR[i]}</span>`, `<b>${esc(MANSIONS[i])}</b>, ${esc(MANS_INFO[i][0])}<br><span class="tiny">${esc(MANS_INFO[i][1])}</span><br><span class="tiny muted">Image: ${esc(MANS_INFO[i][2])}</span>`, esc(PICATRIX_MANS[i][0]), esc(PICATRIX_MANS[i][1]), held(i)], holds(i), `id="mans-row-${i + 1}"${i === mo ? ' class="cur"' : ''}`));
  const xh = `<h4 style="margin-top:16px" id="mz1" tabindex="-1">The 28 mansions: Arabic, Agrippa and Picatrix</h4>` + cutTools('mans', 'the 28 mansions', xr) + table(['#', 'Station', 'Agrippa (II.33, II.46)', 'Picatrix I.4 favours', 'Picatrix I.4 turned to', 'Here'], xr) + `<p class="tiny">Both books count the stations in equal parts from the head of Aries.</p><p class="tiny">The Tropical setting takes that as 0° of the tropical zodiac, as modern handbooks often do; Agrippa's own words are “the head of Aries of the eighth sphere”, the sphere of the fixed stars, which is closer to the Sidereal setting. There the birth points move but the texts stay with the station number.</p><p class="tiny">Agrippa's list descends from the same Arabic sources as Picatrix, so the two often agree; where they differ, both are shown.</p>`;
  const jump = inPlaces() ? `<nav class="jumpbar" aria-label="On this page">${[['mz1', 'The 28 mansions'], ['starstations', 'The stars of the stations']].map(([id, l]) => `<button type="button" class="chip" data-tjump="${id}">${l}</button>`).join('')}</nav>` : '';
  return box('Arabic manazil: the 28 lunar stations', jump + h + xh + cringMethod('manazil')) + starStationsBox();
}
// ---------- the stars the 28 stations are named after, and how the page keeps the sidereal sky ----------
// [station index, star of the Alfonsine catalog]: every star that the station list (MANAZIL) names and the catalog has, so that the count below is not a selection
const STATION_STARS = [[0, 'Sheratan'], [0, 'Mesarthim'], [2, 'Pleiades'], [3, 'Aldebaran'], [5, 'Alhena'], [6, 'Castor'], [6, 'Pollux'], [7, 'Praesepe'], [7, 'Asellus Borealis'], [7, 'Asellus Australis'], [9, 'Algieba'], [9, 'Regulus'], [10, 'Zosma'], [11, 'Denebola'], [12, 'Zavijava'], [12, 'Porrima'], [12, 'Vindemiatrix'], [13, 'Spica'], [15, 'Zubenelgenubi'], [15, 'Zubeneschamali'], [16, 'Dschubba'], [16, 'Graffias'], [17, 'Antares'], [18, 'Shaula'], [18, 'Lesath'], [19, 'Kaus Australis'], [19, 'Nunki'], [19, 'Ascella'], [21, 'Algedi'], [21, 'Dabih'], [23, 'Sadalsuud'], [25, 'Markab'], [25, 'Scheat'], [26, 'Algenib'], [26, 'Alpheratz'], [27, 'Mirach']];
function starStationsBox() {
  const w = 360 / 28, ay = ringAy(), yr = BIRTH.date.getUTCFullYear(), of = l => Math.floor(E.norm(l) / w);
  const S28 = STATION_STARS.map(([i, n]) => { const st = ALF_NOW.find(x => x.n === n); return st && { i, st, t: of(st.lon), s: of(st.lon - ay) }; }).filter(Boolean);
  const cell = (k, i) => k === i ? `<b>✓ ${k + 1}, its own</b>` : `${k + 1}, ${esc(MANAZIL[k][0])}`, cnt = f => S28.filter(x => x[f] === x.i).length;
  const rows = S28.map(x => cutRow('stars', [`${x.i + 1}. ${esc(MANAZIL[x.i][0])}<br><span class="tiny muted">Agrippa: ${esc(MANSIONS[x.i])}</span>`, `${esc(x.st.n)} <span class="tiny muted">${esc(x.st.by)}</span>`, posShort(x.st.lon), cell(x.t, x.i), posShort(E.norm(x.st.lon - ay)), cell(x.s, x.i)], crIds().some(id => mansionOf(NAT[id].trop) === x.i)));
  const deg = `${Math.floor(ay)}°${String(Math.floor(ay % 1 * 60)).padStart(2, '0')}′`;
  const h = `<p>Nearly all the Arabic manazil are named after real stars: al-Dabaran is Aldebaran, al-Qalb is Antares, the Scorpion's heart. Agrippa's 28 mansions are the same stations with Latin names. Both he and the Picatrix cut them as 28 equal parts from the head of Aries.</p><p>Modern handbooks often take that as 0° of the <b>tropical</b> zodiac, which begins at the spring equinox. Agrippa's own words are “the head of Aries of the eighth sphere” (II.33), and the eighth sphere is that of the fixed stars.</p>
<p>The equinox moves back through the stars by about 1° in 72 years, so in a tropical count the stars slowly leave the sections that carry their names. In the <b>sidereal</b> zodiac they keep their places.</p><p>The two zodiacs agreed around 285 CE by the Lahiri reckoning; at this birth (${yr}) they stand <b>${deg}</b> apart, the width of ${(ay / w).toFixed(1)} stations.</p>
<p class="lead">Of the ${S28.length} station stars in this page's catalog, <b>${cnt('s')}</b> stand in their own station by the sidereal count and <b>${cnt('t')}</b> by the tropical one.</p>
<p>Tropical counts from the seasons, sidereal from the stars; this table tests only the star match.</p>`
    + cutTools('stars', 'the station stars', rows) + table(['Station', 'Its star', 'Tropical', 'Tropical station', 'Sidereal', 'Sidereal station'], rows)
    + `<h4 style="margin-top:16px">How the page keeps the sidereal sky</h4>` + ul([
      `<b>One offset.</b> Every sidereal place is the tropical one less the ayanamsa of the birth moment (${ayWord()}, ${deg} here).`,
      `<b>The nakshatras are always sidereal.</b> The ring of 27 is cut from 0° of the sidereal zodiac on every wheel that shows it. The choice of zodiac for the 28 mansions never moves it.`,
      `<b>The stars move with the sky.</b> Their catalog places for the year 2000 are carried to the birth date by precession, so on the tropical, sidereal and draconic wheels each star keeps its distance from the birth points and the nakshatras.`,
      `<b>The 28 mansions can be read either way,</b> with the Tropical and Sidereal buttons above. Tropical is how modern handbooks often read Agrippa and the Picatrix.<br>Sidereal ties the count to the stars, as Agrippa's “eighth sphere” does; his sphere is not exactly the Lahiri zodiac. The names, images and texts stay with the station's number in both.`
    ]) + `<p class="tiny">The stations are equal parts, but their stars are not evenly spaced, so some stars miss their own station in either count. The oldest Arabic stations were the stars themselves, watched as they rose and set, with no equal parts.</p><p class="tiny">The fifteen Behenian stars are a separate list, whose images Agrippa gives in II.47. A star's own small motion since the year 2000 is left out here.</p>`;
  return `<div id="starstations" tabindex="-1">${box('The stars of the Arabic and Agrippan stations, and how the sidereal sky is kept', h)}</div>`;
}
document.addEventListener('click', ev => { if (!(ev.target.closest && ev.target.closest('[data-starstations]'))) return; openManazil(); const h = document.querySelector('#starstations h3'); if (h) { h.scrollIntoView({ block: 'start' }); h.tabIndex = -1; h.focus({ preventScroll: true }); } });
function egDecanPane() {
  const rows = crIds().map(id => { const i = Math.floor(ringFromTrop(NAT[id].trop) / 10), x = EG_DECANS[i]; return tr([ptRow(id), `${SIGNS[Math.floor(i / 3)]} ${['I', 'II', 'III'][i % 3]}`, esc(x[0]), esc(x[1]), i === 9 ? 'Sothis, Sirius: the decan whose rising opened the year' : '']); });
  const h = v5Chips('ringFrame', [['trop', 'Tropical'], ['sid', 'Sidereal']], 'Frame') + table(['Point', 'Decan', 'Egyptian name', 'Greco-Egyptian', 'Note'], rows) + ringBtn('decans');
  return box('Egyptian decans (Dendera list)', h + cringMethod('decans'));
}
function mulapinPane() {
  const d = BIRTH.date, cnt = { Enlil: 0, Anu: 0, Ea: 0 };
  const rows = crIds().map(id => { const dec = eclToDec(NAT[id].trop, crLat(id), d), p = mulPathOfDec(dec); cnt[p]++; return tr([ptRow(id), `${dec >= 0 ? '+' : '−'}${Math.abs(dec).toFixed(1)}°`, `<span style="color:${MUL_COL[p]}"><b>${p}</b></span>`, p === 'Enlil' ? 'northern sky' : p === 'Ea' ? 'southern sky' : 'equatorial band']); });
  const h = `<p class="lead">${Object.entries(cnt).map(([k, v]) => `Path of ${k}: <b>${v}</b>`).join(' · ')}</p>` + table(['Point', 'Declination at birth', 'Path', 'Band'], rows) + ringBtn('mulapin');
  return box('MUL.APIN: the paths of Enlil, Anu and Ea', h + cringMethod('mulapin'));
}
function xiuPane() {
  const d = BIRTH.date, ed = xiuEdges(d);
  const rows = crIds().map(id => { const ra = eclToRA(NAT[id].trop, crLat(id), d), x = xiuOfRA(ra, d); return tr([ptRow(id), `${(ra / 15).toFixed(2)}h (${ra.toFixed(1)}°)`, x ? `${XIU[x.i][0]} ${XIU[x.i][1]}, ${XIU[x.i][2]}` : '', x ? `${E.norm(ra - x.ra0).toFixed(1)}° of ${x.width.toFixed(1)}°` : '', x ? XIU_PALACE(x.i) : '']); });
  const all = ed.map(x => tr([`${x.i + 1}`, `${XIU[x.i][0]} ${XIU[x.i][1]}`, esc(XIU[x.i][2]), `${XIU[x.i][3]}`, `${x.width.toFixed(2)}°`, posShort(x.l0)]));
  const h = table(['Point', 'Right ascension of date', 'Lodge', 'Into the lodge', 'Palace'], rows) + ringBtn('xiu') + `<details><summary class="small">All 28 lodges at the birth date</summary>${table(['#', 'Lodge', 'Name', 'Determinative star', 'Width (RA)', 'Ecliptic start (tropical)'], all)}</details>`;
  return box('The 28 Xiu (lunar lodges)', h + cringMethod('xiu'));
}
WS_SUBS.push(['manazil', 'Manazil'], ['egdecans', 'Egyptian decans'], ['mulapin', 'MUL.APIN'], ['xiu', 'Xiu']);
Object.assign(WS_PANE, { manazil: manazilPane, egdecans: egDecanPane, mulapin: mulapinPane, xiu: xiuPane });
