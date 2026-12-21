// ---------- v5.15 "Start here" guide (Simple mode only) ----------
if (!S.advanced && !store.get('guideSeen', false)) S.tab = 'guide';
function guidePane(L) {
  store.set('guideSeen', true);
  const step = (n, title, body) => `<div class="gstep"><div class="gnum">${n}</div><div><h4>${title}</h4>${body}</div></div>`;
  const go = (tab, label) => `<button type="button" class="linkbtn" data-tab="${tab}">${label}</button>`;
  const glyphs = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'node_true', 'snode_true', 'lilith_mean'];
  const legend = glyphs.map(id => `<span class="gleg"><span class="g">${GLYPH[id] || ''}&#xFE0E;</span> ${esc(nm(id))}</span>`).join('');
  const asp = Object.entries(ASP_COLOR).map(([k, c]) => `<span class="gleg"><span class="gline" style="background:${c}"></span> ${k}</span>`).join('');
  let h = `<p class="lead">A birth chart drawn from the sky at the moment and place of birth. Everything is computed inside this page; charts are kept in this browser only.</p>`;
  h += step(1, 'Enter a birth', `<p>Press <b>New</b> at the top and fill in the date, the time (as exact as known) and the birthplace. Without a time the chart uses noon, and the rising sign and houses are hidden. Several charts can be saved; switch between them with the list at the top.</p>`);
  h += step(2, 'Read the wheel', `<p>The outer band holds the twelve signs, starting with the rising sign on the left (the gold line marked AC). The numbers inside are the twelve houses. Each disc is a planet or point:</p><div class="glegs">${legend}</div><p>Lines across the middle are aspects, the angles between planets:</p><div class="glegs">${asp}</div><p>Click any disc, house number or line, and the ${go('inspect', 'Inspector')} explains it.</p>`);
  h += step(3, 'Change the layer', `<p>The layer buttons above the chart (Natal, Timing, Relationship; a <b>Layer</b> menu on phones) switch between the <b>Tropical</b> chart (Western), the <b>Sidereal</b> chart (Vedic, measured against the stars), the <b>Draconic</b> chart, and the timing charts: <b>Transits</b> (the sky on a chosen date against the birth chart), <b>Progressions</b>, <b>Solar arc</b> and the <b>Solar return</b>. <b>Synastry</b> and <b>Composite</b> compare two saved charts.</p><p>The buttons at the top of the chart's frame switch the drawing: <b>Wheel</b>, or the Indian square charts <b>Diamond</b> (North), <b>South</b> and <b>East</b>.</p>`);
  h += step(4, 'Follow a thread', `<p>Threads light up one group of points across the chart: ${Object.keys(THREADS).map(t => `<b>${esc(R(THREADS[t].label))}</b>`).join(', ')}. Turn them on above the wheel; the ${go('threads', 'Threads')} tab gives the full account.</p>`);
  h += step(5, 'Look through the tabs', `<p>${go('positions', 'Positions')} lists every point with sign, house and nakshatra (lunar mansion). ${go('aspects', 'Aspects')} lists the angles. ${go('timing', 'Timing')} shows the periods running now (dashas, profections, transits); set the date above to look at another day. ${go('reading', 'Reading')} puts the chart into plain sentences.</p>`);
  h += step(6, 'Keep and share', `<p><b>Export</b> saves the chart as a file, and <b>Import</b> opens one. <b>Sealed mode</b> hides the birthplace, private notes and personal panels, for screenshots and sharing; an export made in it leaves out the place and rounds the coordinates.</p>`);
  h += step(7, 'More tools', `<p><b>Advanced</b> (top right) adds the divisional charts, the 3D sky views, and the Jyotish, Your layer, Pro math, World and Alfonsine tabs. <b>Simple</b> brings this guide back.</p>`);
  return box('Start here', h);
}
