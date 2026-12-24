// ---------- v6.25 Find: search every tab, sub-panel, layer and wheel toggle by name or topic ----------
// Topic words per tab and sub-panel (what a reader might type), so a search finds a panel by what it holds.
const FIND_TOPICS = {
  summary: 'summary overview headlines what matters at a glance',
  inspect: 'overview birth data born atmakaraka chart lord dasha now nitya tithi birth star point card house card yoni animal',
  positions: 'true node mean node rahu ketu nodes planets degrees signs houses nakshatra pada star deity star devi mahavidya graha deity retrograde gandanta antiscia declination out of bounds decans list galactic center anticenter planetary nodes lunar perigee priapus syzygy prenatal eclipse saros',
  aspects: 'aspects orbs conjunction opposition trine square sextile quincunx',
  synastry: 'synastry partner relationship compatibility composite atmakaraka darakaraka ak dk angle locks yoni koota',
  threads: 'lilith black moon serpent nodes rahu ketu mind and time saturn moon sade sati stars mansions nakshatra lunar mansion linked behenian parans eclipses',
  alfonsine: 'alfonsine tables fixed stars constellations parans star hits',
  timing: 'dasha vimshottari profections muhurta tara bala chandrabala planetary hours solar arc scrubber transits',
  jyotish: 'jyotish vedic indian astrology',
  yours: 'your layer personal',
  pro: 'pro math technical',
  world: 'world traditions chinese tibetan maya arabic egyptian babylonian',
  reading: 'written reading interpretation ai reading text',
  sudarsana: 'sudarshana chakra three rings lagna moon sun agreement', ashtaka: 'ashtakavarga bindus sarva points', sbc: 'sarvatobhadra chakra vedha special stars star goddess',
  kota: 'kota chakra fort stambha svami pala', adhana: 'conception chart adhana trutine of hermes prenatal epoch estimate', arudha: 'arudha padas 12th from arudha lagna ketu special lagnas hora ghati upapada', saturn: 'saturn timeline sade sati transit you are here',
  trident: 'shoola kalanala trident trishula adi devi durga kali shiva', tripataki: 'tripataki year chakra vedha', yogas: 'yogas raja dhana combinations', panchanga: 'panchanga tithi vara nakshatra yoga karana nitya five limbs',
  hebrew: 'hebrew jewish birth date molad mazal sefer yetzirah letters talmud shabbat 156a planetary hour', babylon: 'babylonian horoscope tablet micro-zodiac dodecatemoria secret places bit nisirti ishtar', persia: 'persian zoroastrian yazata roj mah shahenshahi kadmi fasli almuten figuris victor great conjunctions jupiter saturn',
  points: 'upagrahas gulika mandi dhuma varnada pranapada lagna chara karakas seven eight', sahams: 'sahams sphutas yogi avayogi duplicate yogi punya matri trisphuta beeja kshetra', directions: 'kalachakra wheel of directions dikpalas guardians spokes hub', vpair: 'two vargas together mixed divisional charts',
  argala: 'argala virodhargala intervention obstruction bolt', release: 'release markers moksha kaivalya ketu 12th karakamsha', hold: 'whose you are devotee shakta bhakti ishta devata claims bond kaula test', natures: 'laghu parashari functional nature yogakaraka maturity ages', doshas: 'doshas kuja manglik kala sarpa ganda mula pitru shrapit exceptions',
  shadbala: 'shadbala strength rupas ishta kashta phala vimshopaka vaisheshikamsha', varsha: 'varshaphal tajika annual chart muntha year lord', tithipravesha: 'tithi pravesha birthday lunar return year', kalachakra: 'kalachakra dasha',
  ayurdaya: 'ayurdaya longevity', ayanamsa: 'ayanamsa lahiri raman krishnamurti comparator', cooc: 'varga co-occupancy divisional signs shared grid pairs',
  gana: 'gana deva manushya rakshasa host clan counts', knots: 'gandanta knots water fire junction', ishta: 'ishta devata seat karakamsha atmakaraka deity of the heart mahavidya tally extended reading devata map',
  flags: 'transit flags sensitive stars saturn nodes', eclipses: 'eclipse hits solar lunar eclipses knots angles saros series', qliph: 'tree of life sephiroth qliphoth kabbalah spheres paths black moon gamaliel hebrew names sefirot qelipot burgos',
  chakras: 'body chakras', chakra: 'chakras shakta petals letters bija dakini rakini lakini kakini shakini hakini yakini avakahada syllable planet layer', tally: 'across systems convergence tally techniques count this tool interpretation', gates: 'seven gates inanna ereshkigal descent ascent underworld',
  mid: 'midpoints trees', dial: '90 degree dial uranian hamburg', harm: 'harmonics', lots: 'lots arabic parts fortune spirit eros necessity', parans: 'parans rising setting culminating',
  returns: 'returns solar return lunar return', primary: 'primary directions placidus naibod ptolemy', ast: 'chiron asteroids lilith 1181 kaali hekate tno', acg: 'astrocartography map lines places relocation',
  bazi: 'bazi four pillars chinese stems branches nayin da yun luck pillars', tibet: 'tibetan la sok lu wang lungta elements', maya: 'maya tzolkin haab long count calendar round',
  manazil: 'manazil arabic lunar mansions 28 picatrix agrippa stations stars sidereal precession ayanamsa', egdecans: 'egyptian decans dendera', mulapin: 'mul.apin paths anu enlil ea babylonian', xiu: 'xiu chinese lunar lodges 28',
  hits: 'star hits', stars: 'star list', consts: '48 constellations', chart: 'this chart', all: 'across all charts'
};
// [selector, label, topic words, shown only in Advanced, test for whether this chart has the control at all]
const FIND_TOGGLES = [['#shaktabtn', 'Shakta', 'lens deity names classical vedic mahavidya', true], ['#allbtn', 'All points', 'interpolated true lilith mean nodes'], ['#lotsbtn', 'Lots', 'fortune spirit', true, () => !tu()], ['#astbtn', 'Asteroids', 'chiron kaali hekate', true, () => !!AST_DATA], ['#decbtn', 'Decans', 'tarot minor arcana 36', true], ['#profbtn', 'Profection', 'profected year time lord', true, () => !tu()], ['#antbtn', 'Antiscia', 'mirror declination contra', true], ['#cringsel', 'Outer ring', 'xiu decans mul.apin cultural ring', true], ['#apobtn', 'Apsides', 'aphelion apogee mandocca', true], ['#alfbtn', 'Alfonsine', 'stars constellations wheel', true],['[data-legend]', 'Legend', 'what each toggle does help explain'], ['[data-view="diamond"]', 'Diamond chart', 'north indian chart style'], ['[data-view="south"]', 'South Indian chart', 'chart style'], ['[data-view="east"]', 'East Indian chart', 'chart style']];
function findIndex() {
  const out = [], tabLab = Object.fromEntries(TABS), add = (label, where, kw, go, adv) => out.push({ label, where, kw: (label + ' ' + where + ' ' + (kw || '')).toLowerCase(), go, adv });
  TABS.forEach(([k, v]) => add(v, 'Tab', FIND_TOPICS[k], [['data-tab', k]], ADV_TABS.includes(k)));
  const subs = [['jyotish', 'data-jsub', JY_SUBS], ['yours', 'data-ysub', YL_SUBS], ['world', 'data-wsub', WS_SUBS], ['pro', 'data-pro', PRO_SUBS.map(([k, v]) => ['sub:' + k, v])], ['alfonsine', 'data-alfsub', [['hits', 'Chart hits'], ['parans', 'Parans'], ['stars', 'Stars'], ['consts', '48 Constellations']]], ['reading', 'data-rsub', [['chart', 'This chart'], ['all', 'Across all charts']]]];
  subs.forEach(([tab, attr, list]) => list.forEach(([k, v]) => add(v, tabLab[tab], FIND_TOPICS[k.replace('sub:', '')], [['data-tab', tab], [attr, k]], ADV_TABS.includes(tab))));
  [['now', 'Now', 'scrubber sky phase day ruler hour profections'], ['now', 'Time lords and the next changes', 'timeline all period systems', true], ['periods', 'Periods', 'vimshottari dasha tree'], ['periods', 'More period systems', 'yogini zodiacal releasing chara dasha firdaria profections hyleg kadkhuda alcocoden length of life', true], ['moon', 'Moon & hours', 'moon calendar void of course planetary hours muhurta tara bala choosing a night'], ['slow', 'Slow sky', 'graphical ephemeris progressed moon crossings retrograde loops', true]].forEach(([k, n, kw, adv]) => add(n, 'Timing', kw, [['data-tab', 'timing'], ['data-tgroup', k]], !!adv));
  Object.keys(LAYERS).forEach(k => { const l = LAYERS[k]; add(`${l.label} layer`, 'Layer · ' + l.group, (l.desc || '').slice(0, 160), [['layer', k]], !!l.n); });
  FIND_TOGGLES.forEach(([sel, label, kw, adv, has]) => { if (!has || has()) add(label, 'Wheel control', kw, [['sel', sel]], !!adv); });
  return out;
}
function findSearch(q) {
  const toks = q.toLowerCase().split(/\s+/).filter(Boolean); if (!toks.length) return [];
  return findIndex().filter(e => toks.every(t => e.kw.includes(t))).map(e => { const l = e.label.toLowerCase(); return [e, l.startsWith(toks[0]) ? 0 : l.includes(toks[0]) ? 1 : e.where.toLowerCase().includes(toks[0]) ? 2 : 3]; }).sort((a, b) => a[1] - b[1]).map(x => x[0]).slice(0, 8);
}
function findBar() { return `<div class="findbar" role="search"><label class="sr" for="findq">Find a panel</label><input type="search" id="findq" placeholder="Find a panel, layer or toggle (e.g. dasha, nakshatra, eclipse)" autocomplete="off" aria-controls="findres" aria-expanded="false"><div id="findres" role="listbox" hidden></div></div>`; }
let FIND_RES = [], FIND_I = -1;
function findShow(q) {
  const box = document.getElementById('findres'), inp = document.getElementById('findq'); if (!box) return;
  FIND_RES = findSearch(q); FIND_I = FIND_RES.length ? 0 : -1;
  if (!q.trim()) { box.hidden = true; inp.setAttribute('aria-expanded', 'false'); return; }
  box.innerHTML = FIND_RES.length ? FIND_RES.map((e, i) => { const off = e.adv && !S.advanced; return `<button type="button" role="option" class="findopt${i === FIND_I ? ' on' : ''}" data-findi="${i}" aria-selected="${i === FIND_I}"><span>${esc(e.label)}</span><span class="tiny muted">${esc(e.where)}${off ? ' · switches to Advanced' : ''}</span></button>`; }).join('') : '<p class="tiny muted" style="margin:6px 8px">Nothing found. Try a topic word such as dasha, nakshatra, eclipse, mansions or tarot.</p>';
  box.hidden = false; inp.setAttribute('aria-expanded', 'true');
}
function findGo(e) {
  if (!e) return;
  const needAdv = e.adv && !S.advanced;
  const steps = e.go.slice();
  const run = () => {
    for (const [a, v] of steps) {
      if (a === 'layer') { const b = document.querySelector(`[data-layer="${v}"]`); if (b) b.click(); else { const s = document.querySelector('#layersel,#varsel'); if (s) { s.value = v; s.dispatchEvent(new Event('change', { bubbles: true })); } } continue; }
      if (a === 'sel') { let el = document.querySelector(v); if (!el && !S.ovOpen) { S.ovOpen = true; render(); el = document.querySelector(v); } if (el) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.focus({ preventScroll: true }); el.classList.add('findhit'); setTimeout(() => el.classList.remove('findhit'), 2400); } continue; }
      if (a === 'data-jsub' && S.jsub !== v) { S.jsub = v; render(); continue; } // its button may be in a group that is not open
      const el = document.querySelector(`[${a}="${v}"]`); if (el) el.click();
    }
    const last = steps[steps.length - 1];
    if (last[0] !== 'sel') { const target = last[0] === 'layer' ? document.querySelector('.wheelwrap') : document.querySelector('.pane'); if (target) { target.scrollIntoView({ block: 'start', behavior: 'smooth' }); target.classList.add('findhit'); setTimeout(() => target.classList.remove('findhit'), 2400); } }
  };
  if (needAdv) { const a = document.querySelector('[data-adv="1"]'); if (a) a.click(); }
  run();
}
document.addEventListener('input', ev => { if (ev.target.id === 'findq') findShow(ev.target.value); });
document.addEventListener('keydown', ev => {
  if (ev.target.id !== 'findq') return;
  const box = document.getElementById('findres');
  if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { if (!FIND_RES.length) return; ev.preventDefault(); FIND_I = (FIND_I + (ev.key === 'ArrowDown' ? 1 : -1) + FIND_RES.length) % FIND_RES.length; box.querySelectorAll('.findopt').forEach((b, i) => { b.classList.toggle('on', i === FIND_I); b.setAttribute('aria-selected', i === FIND_I); }); }
  else if (ev.key === 'Enter') { ev.preventDefault(); const e = FIND_RES[FIND_I]; ev.target.value = ''; box.hidden = true; findGo(e); }
  else if (ev.key === 'Escape') { ev.target.value = ''; box.hidden = true; ev.target.setAttribute('aria-expanded', 'false'); }
});
document.addEventListener('click', ev => {
  const o = ev.target.closest && ev.target.closest('[data-findi]');
  if (o) { const e = FIND_RES[+o.dataset.findi], q = document.getElementById('findq'); if (q) q.value = ''; document.getElementById('findres').hidden = true; findGo(e); return; }
  if (!(ev.target.closest && ev.target.closest('.findbar'))) { const box = document.getElementById('findres'); if (box && !box.hidden) box.hidden = true; }
});
