// ---------- Jyotish sub "Chakras": the seven centres of the Ṣaṭ-cakra-nirūpaṇa, a planet layer and a letter layer ----------
// [name, petals, petal letters (IAST), bija, element, presiding deity, Shakti]
const CHAKRAS = [
  ['Muladhara', 4, ['va', 'śa', 'ṣa', 'sa'], 'laṃ', 'earth', 'Brahma', 'Dakini'],
  ['Svadhisthana', 6, ['ba', 'bha', 'ma', 'ya', 'ra', 'la'], 'vaṃ', 'water', 'Vishnu', 'Rakini'],
  ['Manipura', 10, ['ḍa', 'ḍha', 'ṇa', 'ta', 'tha', 'da', 'dha', 'na', 'pa', 'pha'], 'raṃ', 'fire', 'Rudra', 'Lakini'],
  ['Anahata', 12, ['ka', 'kha', 'ga', 'gha', 'ṅa', 'ca', 'cha', 'ja', 'jha', 'ña', 'ṭa', 'ṭha'], 'yaṃ', 'air', 'Isha', 'Kakini'],
  ['Vishuddha', 16, ['a', 'ā', 'i', 'ī', 'u', 'ū', 'ṛ', 'ṝ', 'ḷ', 'ḹ', 'e', 'ai', 'o', 'au', 'aṃ', 'aḥ'], 'haṃ', 'ether (akasha)', 'Sadashiva', 'Shakini'],
  ['Ajna', 2, ['ha', 'kṣa'], 'oṃ', 'mind (manas)', 'Shambhu (Paramashiva)', 'Hakini'],
  ['Sahasrara', 1000, [], '—', 'beyond the elements', 'Paramashiva', 'Yakini']
];
// Avakahada chakra: the syllable of each nakshatra pada, with the petal letter it begins with. [syllable, petal letter]
const AVAKAHADA = [
  [['cu', 'ca'], ['ce', 'ca'], ['co', 'ca'], ['lā', 'la']], [['lī', 'la'], ['lū', 'la'], ['le', 'la'], ['lo', 'la']], [['a', 'a'], ['ī', 'ī'], ['u', 'u'], ['e', 'e']],
  [['o', 'o'], ['vā', 'va'], ['vī', 'va'], ['vū', 'va']], [['ve', 'va'], ['vo', 'va'], ['kā', 'ka'], ['kī', 'ka']], [['ku', 'ka'], ['gha', 'gha'], ['ṅa', 'ṅa'], ['cha', 'cha']],
  [['ke', 'ka'], ['ko', 'ka'], ['ha', 'ha'], ['hī', 'ha']], [['hu', 'ha'], ['he', 'ha'], ['ho', 'ha'], ['ḍā', 'ḍa']], [['ḍī', 'ḍa'], ['ḍū', 'ḍa'], ['ḍe', 'ḍa'], ['ḍo', 'ḍa']],
  [['mā', 'ma'], ['mī', 'ma'], ['mū', 'ma'], ['me', 'ma']], [['mo', 'ma'], ['ṭā', 'ṭa'], ['ṭī', 'ṭa'], ['ṭū', 'ṭa']], [['ṭe', 'ṭa'], ['ṭo', 'ṭa'], ['pā', 'pa'], ['pī', 'pa']],
  [['pū', 'pa'], ['ṣa', 'ṣa'], ['ṇa', 'ṇa'], ['ṭha', 'ṭha']], [['pe', 'pa'], ['po', 'pa'], ['rā', 'ra'], ['rī', 'ra']], [['rū', 'ra'], ['re', 'ra'], ['ro', 'ra'], ['tā', 'ta']],
  [['tī', 'ta'], ['tū', 'ta'], ['te', 'ta'], ['to', 'ta']], [['nā', 'na'], ['nī', 'na'], ['nū', 'na'], ['ne', 'na']], [['no', 'na'], ['yā', 'ya'], ['yī', 'ya'], ['yū', 'ya']],
  [['ye', 'ya'], ['yo', 'ya'], ['bhā', 'bha'], ['bhī', 'bha']], [['bhū', 'bha'], ['dhā', 'dha'], ['phā', 'pha'], ['ḍhā', 'ḍha']], [['bhe', 'bha'], ['bho', 'bha'], ['jā', 'ja'], ['jī', 'ja']],
  [['khī', 'kha'], ['khū', 'kha'], ['khe', 'kha'], ['kho', 'kha']], [['gā', 'ga'], ['gī', 'ga'], ['gū', 'ga'], ['ge', 'ga']], [['go', 'ga'], ['sā', 'sa'], ['sī', 'sa'], ['sū', 'sa']],
  [['se', 'sa'], ['so', 'sa'], ['dā', 'da'], ['dī', 'da']], [['dū', 'da'], ['tha', 'tha'], ['jha', 'jha'], ['ña', 'ña']], [['de', 'da'], ['do', 'da'], ['cā', 'ca'], ['cī', 'ca']]
];
// the petal (chakra index, petal index) carrying a letter
function petalOf(letter) { for (let c = 0; c < 6; c++) { const i = CHAKRAS[c][2].indexOf(letter); if (i >= 0) return { c, i }; } return null; }
function padaSyllable(sid) { const nk = E.nak(sid), [syl, letter] = AVAKAHADA[nk.i][nk.pada - 1]; return { nk, syl, letter, petal: petalOf(letter) }; }
// planet layer (modern convention): an editable map, saved per chart in this browser and written only to Export Full
const CHAKRA_PTS = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'node_true', 'snode_true', 'lilith_mean', 'uranus', 'neptune', 'pluto'];
const CHAKRA_DEFAULT = { saturn: 0, jupiter: 1, mars: 2, venus: 3, mercury: 4, sun: 5, moon: 5, lilith_mean: 0 };
function chakraMap() { const all = store.get('chakramap', {}), mine = (CUR && all && typeof all === 'object' && all[CUR.id]) || {}; const out = Object.assign({}, CHAKRA_DEFAULT); for (const k of CHAKRA_PTS) { const v = mine[k]; if (v === null || v === -1) delete out[k]; else if (Number.isInteger(v) && v >= 0 && v <= 6) out[k] = v; } return out; }
function chakraMapSet(id, v) { if (!CUR) return; const all = store.get('chakramap', {}), m = all && typeof all === 'object' ? all : {}; m[CUR.id] = Object.assign({}, m[CUR.id] || {}, { [id]: v }); store.set('chakramap', m); }
S.chPlanets = store.get('chPlanets', true); S.chLetters = store.get('chLetters', true);
// the chakras that the letter layer lights (Moon's pada, and the Lagna's when the time is known)
function chakraLetterHits() {
  if (tu()) return []; // a syllable goes by the pada, which a noon Moon does not give
  return [{ who: 'Moon', ...padaSyllable(NAT.moon.sid) }, { who: 'Lagna', ...padaSyllable(NAT.asc.sid) }].filter(x => x.petal);
}
function chakraSVG(map, hits) {
  const W = 400, step = 88, top = 40, cx = 150, H = top + step * 6 + 60;
  const col = ['#e05252', '#f08a3c', '#e8c547', '#4fbf75', '#4aa8e0', '#6b6fd8', '#b58cf0'];
  let s = `<svg viewBox="0 0 ${W} ${H}" class="jysvg chakrasvg" role="img" aria-label="The seven chakras as a column, Sahasrara at the top, with the chart's placements beside each">`;
  s += `<line x1="${cx}" y1="${top}" x2="${cx}" y2="${top + step * 6}" stroke="var(--line2)" stroke-width="2"/>`;
  for (let c = 6; c >= 0; c--) {
    const y = top + (6 - c) * step, [name, petals, letters, bija] = CHAKRAS[c], lit = hits.some(h => h.petal && h.petal.c === c), n = Math.min(petals, 24), r = 24;
    s += `<g class="chk ${lit ? 'lit' : ''}"><title>${esc(name)}: ${petals} petals, bija ${esc(bija)}</title>`;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2, x = cx + Math.cos(a) * (r + 9), yy = y + Math.sin(a) * (r + 9);
      const hit = hits.some(h => h.petal && h.petal.c === c && h.petal.i === i);
      s += `<ellipse cx="${f1(x)}" cy="${f1(yy)}" rx="${petals > 16 ? 4 : 7}" ry="${petals > 16 ? 2.5 : 4}" transform="rotate(${f1(a * 180 / Math.PI)} ${f1(x)} ${f1(yy)})" fill="${hit ? 'var(--gold)' : col[c]}" opacity="${hit ? 1 : .55}"${hit ? ' stroke="var(--text)" stroke-width="1"' : ''}/>`;
    }
    s += `<circle cx="${cx}" cy="${y}" r="${r}" fill="var(--panel)" stroke="${lit ? 'var(--gold)' : col[c]}" stroke-width="${lit ? 3 : 2}"/><text x="${cx}" y="${y + 4}" text-anchor="middle" class="jyc" style="font-size:13px">${esc(bija)}</text>`;
    s += `<text x="${cx - 44}" y="${y + 4}" text-anchor="end" style="font-size:11px">${esc(name)}</text>`;
    const here = CHAKRA_PTS.filter(id => S.chPlanets && map[id] === c && NAT[id]).map(id => JY_SHORT[id] || GLYPH[id] || id);
    const lets = hits.filter(h => h.petal && h.petal.c === c).map(h => `${h.who} ${h.syl}`);
    s += `<text x="${cx + 44}" y="${y - 3}" style="font-size:12px">${esc(here.join(' '))}</text>`;
    if (lets.length) s += `<text x="${cx + 44}" y="${y + 13}" style="font-size:11px; fill:var(--gold)">${esc(lets.join(' · '))}</text>`;
    s += `</g>`;
  }
  return s + '</svg>';
}
function chakraPane() {
  const map = chakraMap(), hits = S.chLetters ? chakraLetterHits() : [];
  const chip = (k, on, label) => `<button type="button" class="chip ${on ? 'on' : ''}" data-chtog="${k}" aria-pressed="${!!on}">${label}</button>`;
  let h = `<p class="lead">The seven centres of the Ṣaṭ-cakra-nirūpaṇa, read through the Shaktis who preside over them, with this chart's placements beside each.</p>`;
  h += `<div class="subnav" role="group" aria-label="Chakra layers">${chip('planets', S.chPlanets, 'Planet layer (modern convention)')}${chip('letters', S.chLetters, 'Letter layer (Moon and Lagna syllables)')}</div>`;
  h += `<div class="chakragrid">${chakraSVG(map, hits)}<div>`;
  const rows = [6, 5, 4, 3, 2, 1, 0].map(c => {
    const [name, petals, letters, bija, el, deity, shakti] = CHAKRAS[c], lit = hits.filter(x => x.petal.c === c);
    const lettersHTML = letters.length ? letters.map((l, i) => lit.some(x => x.petal.i === i) ? `<b class="gold">${esc(l)}</b>` : esc(l)).join(' ') : 'all fifty letters, twenty times over';
    return tr([`<strong>${esc(name)}</strong>${lit.length ? ` <span class="pill s">${esc(lit.map(x => x.who).join(', '))}</span>` : ''}`, `${petals}: ${lettersHTML}`, esc(bija), esc(el), esc(deity), esc(shakti)], lit.length ? 'class="cur"' : '');
  });
  h += table(['Chakra', 'Petals and letters', 'Bija', 'Element', 'Deity', 'Shakti'], rows);
  h += `</div></div>`;
  if (S.chLetters) h += `<h4>Letter layer</h4>` + ul(chakraLetterHits().map(x => `${esc(x.who)}: ${esc(x.nk.name)} pada ${x.nk.pada}, syllable <strong>${esc(x.syl)}</strong>, the petal <strong>${esc(x.letter)}</strong> of ${esc(CHAKRAS[x.petal.c][0])} (${esc(CHAKRAS[x.petal.c][6])})`).concat(tu() ? ["No syllable is matched: it goes by the star's pada, which needs the birth time."] : []));
  if (S.chPlanets) {
    const pts = CHAKRA_PTS.filter(id => NAT[id]);
    const opts = cur => `<option value="-1" ${cur == null ? 'selected' : ''}>not placed</option>` + CHAKRAS.map((c, i) => `<option value="${i}" ${cur === i ? 'selected' : ''}>${esc(c[0])}</option>`).join('');
    h += `<h4>Planet layer (modern convention)</h4>` + table(['Point', 'Centre', 'Sign (sidereal)', 'Dignity', 'Nakshatra'], pts.map(id => {
      const sg = signOfSid(NAT[id].sid), nk = E.nak(NAT[id].sid), dg = dignity(id, sg);
      return tr([`${glyphHTML(id)} ${esc(nm(id))}`, `<select data-chakramap="${id}" aria-label="Centre for ${esc(nm(id))}">${opts(map[id])}</select>`, SIGNS[sg], dg ? esc(dg) : '—', `${esc(nk.name)} ${nk.pada}`]);
    }));
    h += `<p class="tiny">The map is saved for this chart in this browser. It goes into Export Full only, never Export Public.</p>`;
  }
  h += GUESS_S('chakra', 'Petal counts, letters, bijas, elements, deities and Shaktis follow the Ṣaṭ-cakra-nirūpaṇa as Avalon gives it; the Sahasrara Shakti (Yakini) follows the Lalita Sahasranama. ¶Planet layer¶The planet layer is a modern pairing (Saturn to Muladhara, Jupiter to Svadhisthana, Mars to Manipura, Venus to Anahata, Mercury to Vishuddha, the Sun and Moon to Ajna); the mean Black Moon starts at Muladhara, and every point can be moved. ¶Letter layer¶The letter layer takes the avakahada syllable of the Moon\'s pada and the Lagna\'s pada, and lights the petal that carries its first letter.');
  return box('Chakras (Shakta reading)', h);
}
document.addEventListener('change', ev => {
  const t = ev.target; if (!t || !t.dataset || t.dataset.chakramap == null) return;
  const v = parseInt(t.value, 10); chakraMapSet(t.dataset.chakramap, v >= 0 && v <= 6 ? v : null); REFOCUS = `[data-chakramap="${t.dataset.chakramap}"]`; render();
});
document.addEventListener('click', ev => {
  const t = ev.target.closest && ev.target.closest('[data-chtog]'); if (!t) return;
  if (t.dataset.chtog === 'planets') { S.chPlanets = !S.chPlanets; store.set('chPlanets', S.chPlanets); } else { S.chLetters = !S.chLetters; store.set('chLetters', S.chLetters); }
  REFOCUS = `[data-chtog="${t.dataset.chtog}"]`; render();
});
JY_SUBS.push(['chakra', 'Chakras']); JY_EXTRA.chakra = chakraPane;
