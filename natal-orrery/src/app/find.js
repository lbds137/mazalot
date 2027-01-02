// ---------- v6.25 Find: search every tab, sub-panel, layer and wheel toggle by name or topic ----------
// Topic words per tab and sub-panel (what a reader might type), so a search finds a panel by what it holds.
const FIND_TOPICS = {
  summary: 'summary overview headlines what stands out strongest what matters at a glance',
  inspect: 'overview birth data born atmakaraka chart lord dasha now nitya tithi birth star point card house card yoni animal',
  positions: 'true node mean node rahu ketu nodes planets degrees signs houses nakshatra pada star deity star devi mahavidya graha deity retrograde gandanta antiscia declination out of bounds decans list galactic center anticenter planetary nodes lunar perigee priapus syzygy prenatal eclipse saros',
  aspects: 'aspects orbs conjunction opposition trine square sextile quincunx',
  synastry: 'synastry partner relationship compatibility composite davison group polycule poly family friends three people atmakaraka darakaraka ak dk angle locks yoni koota kuta matching ashtakoota guna milan porutham 36 points nadi bhakoot gana manglik marriage queer',
  threads: 'lilith black moon serpent nodes rahu ketu mind and time saturn moon sade sati stars mansions nakshatra lunar mansion linked behenian parans eclipses',
  alfonsine: 'alfonsine tables fixed stars constellations parans star hits',
  timing: 'dasha vimshottari profections muhurta tara bala chandrabala planetary hours solar arc scrubber transits',
  jyotish: 'jyotish vedic indian astrology',
  yours: 'your layer personal',
  pro: 'pro math technical',
  world: 'world traditions chinese tibetan maya arabic egyptian babylonian',
  reading: 'written reading interpretation ai reading text plain words whole chart',
  notime: 'no birth time untimed unknown noon guess what holds all day',
  sudarsana: 'sudarshana chakra three rings lagna moon sun agreement', ashtaka: 'ashtakavarga bindus sarva points', sbc: 'sarvatobhadra chakra vedha special stars star goddess',
  kota: 'kota chakra fort stambha svami pala', adhana: 'conception chart adhana trutine of hermes prenatal epoch estimate', arudha: 'arudha padas 12th from arudha lagna ketu special lagnas hora ghati upapada', saturn: 'saturn timeline sade sati transit you are here',
  trident: 'shoola kalanala trident trishula adi devi durga kali shiva', tripataki: 'tripataki year chakra vedha', yogas: 'yogas raja dhana combinations', panchanga: 'panchanga tithi vara nakshatra yoga karana nitya five limbs',
  hebrew: 'hebrew jewish birth date molad mazal sefer yetzirah letters talmud shabbat 156a planetary hour', babylon: 'babylonian horoscope tablet micro-zodiac dodecatemoria secret places bit nisirti ishtar', persia: 'persian zoroastrian yazata roj mah shahenshahi kadmi fasli almuten figuris victor great conjunctions jupiter saturn',
  points: 'upagrahas gulika mandi dhuma varnada pranapada lagna chara karakas seven eight', sahams: 'sahams sphutas yogi avayogi duplicate yogi punya matri trisphuta beeja kshetra', directions: 'kalachakra wheel of directions dikpalas guardians spokes hub', vpair: 'two vargas together mixed divisional charts',
  argala: 'argala virodhargala intervention obstruction bolt', release: 'release markers moksha kaivalya ketu 12th karakamsha', hold: 'whose you are devotee shakta bhakti ishta devata claims bond kaula test', natures: 'laghu parashari functional nature yogakaraka maturity ages', doshas: 'doshas kuja manglik kala sarpa ganda mula pitru shrapit exceptions',
  shadbala: 'shadbala strength rupas ishta kashta phala vimshopaka vaisheshikamsha', varsha: 'varshaphal tajika annual chart muntha year lord', tithipravesha: 'tithi pravesha birthday lunar return year', kalachakra: 'kalachakra dasha',
  dashas: 'conditional rashyamshaka dashas star sign rashi planet rare yearly side by side',
  ayurdaya: 'ayurdaya longevity', ayanamsa: 'ayanamsa lahiri raman krishnamurti comparator', cooc: 'varga co-occupancy divisional signs shared grid pairs',
  gana: 'gana deva manushya rakshasa host clan counts', knots: 'gandanta knots water fire junction', ishta: 'ishta devata seat karakamsha atmakaraka deity of the heart mahavidya tally extended reading devata map',
  flags: 'transit flags sensitive stars saturn nodes', eclipses: 'eclipse hits solar lunar eclipses knots angles saros series', qliph: 'tree of life sephiroth qliphoth kabbalah spheres paths black moon gamaliel hebrew names sefirot qelipot burgos letters tarot trumps zodiac signs golden dawn lurianic luria ari vilna gaon gra road',
  chakras: 'body chakras', chakra: 'chakras shakta petals letters bija dakini rakini lakini kakini shakini hakini yakini avakahada syllable planet layer', tally: 'across systems convergence tally techniques count this tool interpretation', gates: 'seven gates inanna ereshkigal descent ascent underworld',
  mid: 'midpoints trees', dial: '90 degree dial uranian hamburg', harm: 'harmonics', lots: 'lots arabic parts fortune spirit eros necessity', parans: 'parans rising setting culminating',
  returns: 'returns solar return lunar return', primary: 'primary directions placidus naibod ptolemy', ast: 'chiron asteroids lilith 1181 kaali hekate tno', acg: 'astrocartography map lines places relocation',
  bazi: 'bazi four pillars chinese stems branches nayin da yun luck pillars', baziyear: 'bazi year pillars lichun lunar new year ten gods hidden stems empty branches kong wang xun kong tai sui fan tai sui harmony clash harm punishment destruction alliance completion', bazitogether: 'bazi pillars together pair group synastry he hun day master spouse palace chinese compatibility tai sui joint alliance completion', tibet: 'tibetan la sok lu wang lungta elements', maya: 'maya tzolkin haab long count calendar round',
  manazil: 'manazil arabic lunar mansions 28 picatrix agrippa stations stars sidereal precession ayanamsa', egdecans: 'egyptian decans dendera', mulapin: 'mul.apin paths anu enlil ea babylonian', xiu: 'xiu chinese lunar lodges 28',
  western: 'western dignities progressions horary election transits', wxdates: 'transit search dates exact transits progressions solar arc ephemeris upcoming', wxdign: 'essential dignities domicile exaltation triplicity bounds terms face decan detriment fall peregrine mutual reception almuten', wxcond: 'sect hayz combust cazimi under the beams besieged retrograde speed oriental occidental maltreatment bonification', wxmoon: 'secondary progressed crossings lunation cycle phases new moon full moon balsamic ingress', wxprog: 'tertiary minor progressions', wxbound: 'distributions circumambulation jarbakhtar directing through bounds terms partner', wxdec: 'decennials valens firmicus time lords', wxpoint: 'vertex anti-vertex east point equatorial ascendant', wxstar: 'heliacal rising setting behenian stars phasis visibility', wxhor: 'horary question chart lilly strictures perfection translation collection prohibition', wxelect: 'election electional choose a time moment begin', prashna: 'prashna prasna question horary kp krishnamurti 249 108 ithasala tajika arudha',
  wxarc: 'lunar arc directions progressed moon', wxconv: 'converse progressions backward', wxquot: 'quotidian daily progressed angles ascendant midheaven', wxkin: 'kinetic lunar return progressed moon monthly', wxbalb: 'balbillus 129 years time lords least years', wxhuber: 'huber age progression age point koch low point', wxvenus: 'venus eight year cycle ishtar rounds', wxdeg: 'dodecatemoria twelfth part monomoiria degree lord sabian symbols', wxhelio: 'heliocentric sun centred earth', wxlocal: 'local space azimuth compass direction feng shui', wxport: 'persona chart portrait', wxtrip: 'triplicity lords dorotheus sect light', wxdoors: 'afterlife death gate of hades porphyry cave of the nymphs cancer capricorn souls eighth fourth', bmclock: 'black moon lilith return opposition calendar', bhrigu: 'bhrigu bindu rahu moon midpoint destiny point', kakshya: 'kakshya ashtakavarga transit weeks saturn jupiter', badhaka: 'badhaka obstruction badhakesh', pushkara: 'pushkara navamsha bhaga nourishing', joined: 'nadi bhrigu nandi karaka combinations', loka: 'afterlife death naraka hell heaven rebirth moksha loka reincarnation', scrolls: 'dead sea scrolls qumran 4q186 4q318 zodiac light darkness brontologion', solomon: 'testament of solomon 36 decans demons', goetia: 'goetia 72 demons spirits lesser key solomon lemegeton decans', ziqpu: 'ziqpu culminating star overhead babylonian culmination', mandaean: 'mandaean mandaic drower malwasha book of the zodiac', ziwei: 'zi wei dou shu purple star chinese palaces twelve ziwei',
  avastha: 'avastha states of the planets baladi jagradadi deeptadi lajjitadi shayanadi infant dead awake asleep mood', curses: 'curse shapa putra dosha serpent sarpa past birth children ancestors', junction: 'gandanta junction sandhi born on lagna nakshatra tithi knot rite', karma: 'karma vipaka samhita past life previous birth deeds story', starmyths: 'star stories myths 27 nakshatras devi shakta goddess legend folklore', pakshi: 'pancha pakshi five birds tamil vulture owl crow cock peacock good hour', mahabote: 'mahabote burmese myanmar burma weekday animal naga garuda', ninestar: 'nine star ki kyusei japanese lo shu magic square feng shui',
  hits: 'chart hits star hits', stars: 'star list', consts: '48 constellations', chart: 'this chart', all: 'across all charts'
};
// [selector, label, topic words, shown only in Advanced, test for whether this chart has the control at all]
const FIND_TOGGLES = [['#shaktabtn', 'Shakta', 'lens deity names classical vedic mahavidya', true], ['#allbtn', 'All points', 'interpolated true lilith mean nodes'], ['#lotsbtn', 'Lots', 'fortune spirit', true, () => !tu()], ['#astbtn', 'Asteroids', 'chiron kaali hekate', true, () => !!AST_DATA], ['#decbtn', 'Decans', 'tarot minor arcana 36', true], ['#profbtn', 'Profection', 'profected year time lord', true, () => !tu()], ['#antbtn', 'Antiscia', 'mirror declination contra', true], ['#cringsel', 'Outer ring', 'xiu decans mul.apin cultural ring', true], ['#apobtn', 'Apsides', 'aphelion apogee mandocca', true], ['#alfbtn', 'Alfonsine', 'stars constellations wheel', true],['[data-legend]', 'Legend', 'what each toggle does help explain'], ['[data-view="diamond"]', 'Diamond chart', 'north indian chart style'], ['[data-view="south"]', 'South Indian chart', 'chart style'], ['[data-view="east"]', 'East Indian chart', 'chart style']];
const findWords = e => [e.label, e.where, e.kw, e.sys ? SYSTEMS[e.sys[0]].label : ''].join(' ').toLowerCase();
// the note on an entry that has to switch something on before it can open
const findTurnsOn = e => e.sys && !sysOn(...e.sys) ? ` · turns on ${SYSTEMS[e.sys[0]].label}${e.sys[1] === 'adv' ? ' (Advanced)' : ''}` : e.adv && !S.advanced ? ' · switches to Advanced' : '';
function findIndex() {
  // the tools come from tools.js; the tabs and the parts of Timing that hold several of them are found by name as well
  const out = toolList().concat(dashaList()), add = (label, where, kw, go, adv, sys, id) => out.push({ id, label, where, kw, go, adv, sys });
  TABS.filter(t => !out.some(e => e.id === t[0])).forEach(([k, v]) => add(v, 'Tab', FIND_TOPICS[k], [['data-tab', k]], false, sysOfTab(k), pinSub(k) ? undefined : k)); // a tab of several panels is pinned panel by panel
  TIMING_GROUPS.forEach(([k, v]) => { const n = TIMING_NEED[k]; add(v, 'Timing', '', [['data-tab', 'timing'], ['data-tgroup', k]], n === 'adv', n === 'adv' ? null : n, 'timing:' + k); });
  Object.keys(LAYERS).forEach(k => { const l = LAYERS[k]; add(`${l.label} layer`, 'Layer · ' + (l.from ? VARGA_FROM[l.from][0] : l.group), (l.from === 'own' ? 'Made for this page. ' : '') + (l.desc || '').slice(0, 160), [['layer', k]], false, l.group === 'Divisional' ? ['vedic', 'adv'] : null, 'layer:' + k); });
  FIND_TOGGLES.forEach(([sel, label, kw, adv, has]) => { if (!has || has()) add(label, 'Wheel control', kw, [['sel', sel]], !!adv); });
  return out;
}
function findSearch(q) {
  const toks = q.toLowerCase().split(/\s+/).filter(Boolean); if (!toks.length) return [];
  // one of the many dashas comes after another entry that fits as well, so that a search for "dasha" starts with the main ones
  return findIndex().filter(e => toks.every(t => findWords(e).includes(t))).map(e => { const l = e.label.toLowerCase(); return [e, (l.startsWith(toks[0]) ? 0 : l.includes(toks[0]) ? 1 : e.where.toLowerCase().includes(toks[0]) ? 2 : 3) + (e.group ? .5 : 0)]; }).sort((a, b) => a[1] - b[1]).map(x => x[0]).slice(0, 8);
}
function findBar() { return `<div class="findbar" role="search"><label class="sr" for="findq">Find a panel</label><input type="search" id="findq" placeholder="Find a panel, layer or toggle (e.g. dasha, nakshatra, eclipse)" autocomplete="off" aria-controls="findres" aria-expanded="false"><div id="findres" role="listbox" hidden></div></div>`; }
let FIND_RES = [], FIND_I = -1;
function findShow(q) {
  const box = document.getElementById('findres'), inp = document.getElementById('findq'); if (!box) return;
  FIND_RES = findSearch(q); FIND_I = FIND_RES.length ? 0 : -1;
  if (!q.trim()) { box.hidden = true; inp.setAttribute('aria-expanded', 'false'); return; }
  box.innerHTML = FIND_RES.length ? FIND_RES.map((e, i) => `<button type="button" role="option" class="findopt${i === FIND_I ? ' on' : ''}" data-findi="${i}" aria-selected="${i === FIND_I}"><span>${esc(e.label)}</span><span class="tiny muted">${esc(e.where)}${findTurnsOn(e)}</span></button>`).join('') : '<p class="tiny muted" style="margin:6px 8px">Nothing found. Try a topic word such as dasha, nakshatra, eclipse, mansions or tarot.</p>';
  box.hidden = false; inp.setAttribute('aria-expanded', 'true');
}
// brings a tool inside a longer panel into view, under the row of links that stays at the top of Timing; false if this chart does not show it
function findPart(name) {
  const h = [...document.querySelectorAll(PANE_HEADS)].find(x => x.textContent.trim().replace(/^\d+ · /, '').startsWith(name)); if (!h) return false;
  const bar = document.querySelector('.pane .jumpbar'), at = h.tagName === 'H3' ? h.closest('.box') || h : h;
  window.scrollTo({ top: at.getBoundingClientRect().top + window.scrollY - (bar ? bar.offsetHeight : 0) - 8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  h.tabIndex = -1; h.focus({ preventScroll: true }); at.classList.add('findhit'); setTimeout(() => at.classList.remove('findhit'), 2400); return true;
}
// the pin id that a tool's steps lead to: 'tab', 'tab:panel', 'dasha:key', or a tool of a split panel, 'tab:panel#name'
function goPin(steps) {
  const dasha = steps.find(s => s[0] === 'dasha'), sub = steps.slice(1).find(s => s[0] !== 'part'), part = steps.find(s => s[0] === 'part');
  if (dasha) return 'dasha:' + dasha[1];
  const id = steps[0][1] + (sub ? ':' + sub[1].split(':').pop() : '');
  return SPLIT[id] && part ? `${id}#${part[1]}` : id;
}
// a panel is opened by setting what the page shows, not by pressing its buttons, which are not on every screen
function findGo(e) {
  if (!e) return;
  const steps = e.go, [first, firstValue] = steps[0];
  if (e.adv && !S.advanced) setAdvanced(true);
  if (e.sys && !sysOn(...e.sys)) sysNeed(...e.sys);
  if (first === 'data-tab') {
    pinOpen(goPin(steps)); persist();
    KEEP = '.tabs'; REFOCUS = `[data-tab="${firstValue}"]`; render();
  } else if (first === 'layer') {
    wheelShow();
    render(); ctlOpen('layer');
    const b = document.querySelector(`[data-layer="${firstValue}"]`), s = document.querySelector('#layersel,#varsel');
    if (b) b.click(); else if (s) { s.value = firstValue; s.dispatchEvent(new Event('change', { bubbles: true })); }
  } else {
    wheelShow(); render(); if (!document.querySelector(firstValue)) ctlOpen('display');
    let el = document.querySelector(firstValue);
    if (!el && !S.ovOpen) { S.ovOpen = true; render(); el = document.querySelector(firstValue); }
    if (el) findMark(el, 'center').focus({ preventScroll: true });
    return;
  }
  const last = steps[steps.length - 1];
  if (last[0] === 'part' && !partOf((pinHere() || '').split('#')[0]) && findPart(last[1])) return; // a tool shown alone needs no scroll
  // the list of panels above the dasha chooser can be taller than a small screen, so a dasha is shown at its chooser
  const chooser = steps.some(s => s[0] === 'dasha') && document.querySelector('#dxsel');
  const target = chooser || document.querySelector(first === 'layer' ? '.wheelwrap' : '.pane'); if (target) findMark(target, chooser ? 'center' : 'start');
}
// brings the element into view and lights it for a moment
function findMark(el, block) { el.scrollIntoView({ block, behavior: 'smooth' }); el.classList.add('findhit'); setTimeout(() => el.classList.remove('findhit'), 2400); return el; }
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
