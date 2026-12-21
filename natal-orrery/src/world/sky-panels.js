// ---------- v6.5-6.8 panels: manazil, Egyptian decans, MUL.APIN paths, Xiu ----------
document.addEventListener('click', ev => { const t = ev.target.closest && ev.target.closest('[data-cringset]'); if (!t) return; S.cring = t.dataset.cringset; store.set('cring', S_RAW.cring); render(); });
const ringBtn = k => `<p><button type="button" class="chip ${S.cring === k ? 'on' : ''}" data-cringset="${S.cring === k ? '' : k}">${S.cring === k ? 'Shown on the wheel (hide)' : 'Show this ring on the wheel'}</button></p>`;
const ptRow = id => glyphHTML(id) + ' ' + esc(nm(id));
function manazilPane() {
  const d = BIRTH.date, w = 360 / 28, mo = cringIndexOf('manazil', NAT.moon.trop, d);
  const rows = crIds().map(id => { const l = ringFromTrop(NAT[id].trop), i = Math.floor(l / w), m = MANAZIL[i], into = l - i * w; return tr([ptRow(id), `${i + 1}. ${esc(m[0])}`, `“${esc(m[2])}”`, esc(m[1]), `${Math.floor(into)}°${String(Math.floor(into % 1 * 60)).padStart(2, '0')}′ of 12°51′`], id === 'moon' ? 'class="cur"' : ''); });
  const h = `<p class="lead">The Moon stands in station <b>${mo + 1}, ${esc(MANAZIL[mo][0])}</b>, “${esc(MANAZIL[mo][2])}” (${esc(MANAZIL[mo][1])}).</p>` + v5Chips('ringFrame', [['trop', 'Tropical'], ['sid', 'Sidereal']], 'Frame') + table(['Point', 'Station', 'Meaning', 'Stars', 'Into the station'], rows) + ringBtn('manazil');
  const held = i => crIds().filter(id => Math.floor(ringFromTrop(NAT[id].trop) / w) === i).map(id => GLYPH[id] ? `<span class="g" title="${esc(nm(id))}">${GLYPH[id]}&#xFE0E;</span>` : esc(nm(id))).join(' ');
  const xr = MANAZIL.map((m, i) => tr([`${i + 1}`, `<button type="button" class="linkbtn" data-manssel="${i}" title="Open on the manazil ring">${esc(m[0])}</button><br><span lang="ar" dir="rtl" class="tiny">${MANAZIL_AR[i]}</span>`, `<b>${esc(MANSIONS[i])}</b>, ${esc(MANS_INFO[i][0])}<br><span class="tiny">${esc(MANS_INFO[i][1])}</span><br><span class="tiny muted">Image: ${esc(MANS_INFO[i][2])}</span>`, esc(PICATRIX_MANS[i][0]), esc(PICATRIX_MANS[i][1]), held(i)], `id="mans-row-${i + 1}"${i === mo ? ' class="cur"' : ''}`));
  const xh = `<h4 style="margin-top:16px">The 28 mansions: Arabic, Agrippa and Picatrix</h4>` + table(['#', 'Station', 'Agrippa (II.33, II.46)', 'Picatrix I.4 favours', 'Picatrix I.4 turned to', 'Here'], xr) + `<p class="tiny">Both books count the stations in equal parts from 0° Aries of the tropical zodiac; on the Sidereal frame the birth points move but the texts stay with the station number. Agrippa's list descends from the same Arabic sources as Picatrix, so the two often agree; where they differ, both are shown.</p>`;
  return box('Arabic manazil: the 28 lunar stations', h + xh + cringMethod('manazil'));
}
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
