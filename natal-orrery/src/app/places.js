// ---------- the four places: Chart, Timing, Together and Library, each with its list of tools ----------
// The old row of tabs can still be chosen in the menu, for one release. Both lead to the same panels, by the same ids as pins.
const QUARTERS = [['chart', 'Chart'], ['timing', 'Timing'], ['together', 'Together'], ['library', 'Library']];
// place: [tradition or heading, [[small label, row ids]]]. A row id is an id of findIndex(); 'id=Name' gives the row another name.
const PLACE_LISTS = {
  chart: [
    ['Basics', [['', ['summary=Overview', 'inspect', 'positions', 'aspects', 'reading:chart', 'reading:chart#AI reading', 'threads']]]],
    ['Western', [['Strength and condition', ['western:wxdign', 'western:wxcond']], ['Points and patterns', ['western:wxpoint', 'pro:lots', 'pro:mid', 'pro:dial', 'pro:harm', 'pro:ast', 'positions#Before birth']],
      ['Stars', ['western:wxstar', 'pro:parans', 'alfonsine:hits', 'alfonsine:parans', 'alfonsine:stars', 'alfonsine:consts']], ['Places', ['pro:acg']]]],
    ['Vedic', [['Birth day', ['jyotish:panchanga', 'jyotish:adhana']], ['Strength and patterns', ['jyotish:yogas', 'jyotish:doshas', 'jyotish:shadbala', 'jyotish:ashtaka', 'jyotish:sudarsana', 'jyotish:natures', 'jyotish:argala', 'jyotish:arudha']],
      ['Points', ['jyotish:points', 'jyotish:sahams', 'jyotish:release', 'jyotish:hold']], ['Wheels and grids', ['jyotish:sbc', 'jyotish:kota', 'jyotish:trident', 'jyotish:directions', 'jyotish:chakra']], ['Vargas and systems', ['jyotish:vpair', 'jyotish:cooc', 'jyotish:ayanamsa', 'jyotish:tally']]]],
    ['World', [['Birth in other calendars', ['world:hebrew', 'world:bazi', 'world:tibet', 'world:maya', 'world:persia', 'world:babylon']], ['Stars and Moon stations', ['world:manazil', 'world:xiu', 'world:egdecans', 'world:mulapin']]]],
    ['Your layer', [['', ['yours:gana', 'yours:knots', 'yours:ishta', 'yours:qliph', 'yours:chakras', 'yours:gates']]]]],
  timing: [
    ['', [['', ['timing:now=Now']]]],
    ['Western periods', [['', ['timing:wperiods#Annual', 'timing:wperiods#Zodiacal Releasing', 'timing:wperiods#Persian Firdaria', 'western:wxdec', 'western:wxbound', 'timing:wperiods#Hyleg']]]],
    ['Vedic periods', [['', ['timing:periods#Vimshottari', 'timing:periods#Yogini', 'timing:periods#Jaimini Chara', 'jyotish:kalachakra', 'jyotish:ayurdaya', 'jyotish:dashas=All dashas']]]],
    ['Transits and progressions', [['', ['western:wxdates', 'western:wxmoon', 'western:wxprog', 'pro:primary', 'timing:slow#Graphical ephemeris', 'jyotish:saturn', 'yours:flags', 'yours:eclipses']]]],
    ['Years and returns', [['', ['pro:returns', 'jyotish:varsha', 'jyotish:tithipravesha', 'jyotish:tripataki']]]],
    ['Moon and hours', [['', ['timing:moon#Planetary hours', 'timing:moon#A month of the Moon', 'timing:moon#Almanac']]]],
    ['Choose or ask', [['', ['timing:moon#Muhurta', 'western:wxelect', 'western:wxhor', 'jyotish:prashna']]]],
    // on purpose under Chart too: the same grid is read for the birth and for today
    ['Read today\'s planets', [['', ['jyotish:sbc', 'jyotish:kota']]]]],
  together: [
    ['The pair', [['', ['synastry#Soul, Karaka', 'synastry#Black Moon', 'synastry#Exact Cross-Aspects']]]],
    ['Vedic matching', [['', ['synastry#Kuta matching', 'synastry#Kuja', 'synastry#Yoni koota']]]],
    ['Across all charts', [['', ['reading:all']]]]],
  library: []
};
const QUARTER_START = { chart: 'summary', timing: 'timing:now', together: 'synastry', library: 'library' };
const rowParts = r => { const [id, name] = r.split('='); return { id, base: id.split('#')[0], name }; };
const quarterRows = q => PLACE_LISTS[q].flatMap(([, L]) => L.flatMap(([, rows]) => rows.map(rowParts)));
let NAV = store.get('nav', 'places') === 'tabs' ? 'tabs' : 'places';
const inPlaces = () => NAV === 'places';
const keyOr = (v, o, d) => Object.prototype.hasOwnProperty.call(o, v) ? v : d;
const savedObject = k => { const v = store.get(k, {}); return v && typeof v === 'object' ? v : {}; };
// The long panels whose rows each open one tool, by the name of that tool's heading; the first is what the bare id opens.
// The old tabs show the whole panel.
const SPLIT = {
  'timing:periods': ['Vimshottari', 'Yogini', 'Jaimini Chara'],
  'timing:wperiods': ['Annual', 'Zodiacal Releasing', 'Persian Firdaria', 'Hyleg'],
  'timing:moon': ['Planetary hours', 'A month of the Moon', 'Almanac', 'Muhurta'],
  'timing:slow': ['Graphical ephemeris'],
  synastry: ['Exact Cross-Aspects', 'Soul, Karaka', 'Black Moon', 'Kuta matching', 'Kuja', 'Yoni koota']
};
let PARTS = savedObject('parts');
const partOf = key => !inPlaces() || !SPLIT[key] ? '' : SPLIT[key].includes(PARTS[key]) ? PARTS[key] : SPLIT[key][0];
const setPart = (key, part) => { if (SPLIT[key]) { PARTS = { ...PARTS, [key]: part }; store.set('parts', PARTS); } };
const wants = (key, name) => !partOf(key) || partOf(key) === name;
const vedicOffBox = name => box(name, '<p class="muted">This belongs to Vedic astrology, which is off. Turn it on under Showing, at the top of the list.</p>');
const vedicAdvBox = name => box(name, '<p class="muted">This belongs to Advanced Vedic astrology. Set Vedic to Advanced under Showing, at the top of the list.</p>');
let QUARTER = keyOr(store.get('quarter', 'chart'), PLACE_LISTS, 'chart'), LAST = savedObject('quarterLast'), FOLDS = savedObject('quarterFolds');
let ROW = '', LIST_OPEN = false, WHEEL_OPEN = false, FIND_OPEN = false, SHOW_HIDDEN = false, WHEEL_BEFORE = store.get('wheelBefore', null);
// the pin id of what is open, with the panels that no list holds standing for the row that leads to them
const listedAs = here => here && here.startsWith('dasha:') ? 'jyotish:dashas' : here || S.tab;
// a tool of a split panel is one row; any other panel is every row that leads into it
const rowIs = (r, here) => r.id === here || r.base === here;
const quarterHolds = (q, here) => q === 'library' ? here === 'library' : quarterRows(q).some(r => rowIs(r, here));
// keeps the place in step with what is open (Find, a pin or a press on the wheel may open a tool of another place)
function placeSync() {
  const here = listedAs(pinHere()), was = QUARTER;
  if (!quarterHolds(QUARTER, here)) QUARTER = QUARTERS.map(x => x[0]).find(q => quarterHolds(q, here)) || QUARTER;
  if (QUARTER !== was) { LIST_OPEN = WHEEL_OPEN = false; store.set('quarter', QUARTER); }
  if (CUR && quarterHolds(QUARTER, here) && S.tab !== 'guide' && LAST[QUARTER] !== here) { LAST = { ...LAST, [QUARTER]: here }; store.set('quarterLast', LAST); }
  wheelForPlace(was, S.tab === 'inspect' && S.sel); // a point pressed on the two-person wheel keeps that wheel
}
// the old tabs have no place to leave, so a wheel that Together changed is handed back at the switch
function wheelBack() {
  if (!WHEEL_BEFORE) return;
  if (S.layer === 'synastry') { S.layer = WHEEL_BEFORE; S.sel = null; }
  WHEEL_BEFORE = null; store.set('wheelBefore', null); store.set('layer', S.layer);
}
// the wheel stays as it is from place to place, except that Together shows both people, and hands the wheel back on the way out
function wheelForPlace(was, picked) {
  if (QUARTER === was) return;
  if (QUARTER === 'together' && S.layer !== 'synastry' && CHARTS.some(c => CUR && c.id !== CUR.id)) { WHEEL_BEFORE = S.layer; S.layer = 'synastry'; S.sel = null; }
  else if (was === 'together' && WHEEL_BEFORE) { if (S.layer === 'synastry' && !picked) { S.layer = WHEEL_BEFORE; S.sel = null; } WHEEL_BEFORE = null; }
  else return;
  store.set('wheelBefore', WHEEL_BEFORE); store.set('layer', S.layer);
}
function goQuarter(q) {
  const was = QUARTER; QUARTER = q; LIST_OPEN = WHEEL_OPEN = false; SHOW_HIDDEN = false; ROW = '';
  const last = typeof LAST[q] === 'string' && quarterHolds(q, LAST[q]) ? LAST[q] : QUARTER_START[q];
  S.msg = ''; pinOpen(last); store.set('quarter', q); wheelForPlace(was); persist();
}
const quarterNav = () => `<nav class="quarters" aria-label="Places">${QUARTERS.map(([k, v]) => `<button type="button" data-quarter="${k}"${QUARTER === k ? ' aria-current="page" class="on"' : ''}>${v}</button>`).join('')}</nav>`;
// the row that is marked as open: the one last pressed if it still fits, else the first that leads to the open panel
const openRow = here => { const rows = quarterRows(QUARTER).filter(r => rowIs(r, here)); return (rows.find(r => r.id === ROW) || rows[0] || {}).id; };
const rowName = (r, e) => r.id === 'jyotish:dashas' ? `${r.name} (${dashaList().length})` : r.name || e.label;
function quarterList(index) {
  const open = openRow(listedAs(pinHere())), byId = new Map(index.map(e => [e.id, e])); let hidden = 0;
  const heads = PLACE_LISTS[QUARTER].map(([head, labels]) => {
    let n = 0, holds = false;
    const body = labels.map(([label, rows]) => {
      const li = rows.map(rowParts).map(r => {
        const e = byId.get(r.id); if (!e) return '';
        const off = findTurnsOn(e); if (off && !SHOW_HIDDEN) { hidden++; return ''; }
        const on = r.id === open, sys = e.sys && SYSTEMS[e.sys[0]].label; n++; holds = holds || on;
        return `<li><button type="button" class="qrow" data-row="${esc(r.id)}"${on ? ' aria-current="page"' : ''}>${esc(rowName(r, e))}${sys && QUARTER !== 'chart' && !head.startsWith(sys) ? ` <span class="libtag">${sys}</span>` : ''}${off ? `<span class="libtag">${off}</span>` : ''}</button></li>`;
      }).join('');
      return li ? (label ? `<h4>${label}</h4>` : '') + `<ul>${li}</ul>` : '';
    }).join('');
    if (!n) return '';
    const key = QUARTER + ':' + head, shown = holds || (typeof FOLDS[key] === 'boolean' ? FOLDS[key] : n <= 6);
    return head ? `<details class="qgroup" data-qgroup="${esc(key)}"${shown ? ' open' : ''}><summary><b>${head}</b> <span class="muted">· ${n}</span></summary>${body}</details>` : body;
  }).join('');
  const lib = QUARTER === 'library' ? `<p><button type="button" class="chip" data-tab="guide">Start here</button> <button type="button" class="chip" data-about>About and credits</button></p>` : '';
  const more = hidden ? `<p class="small muted">${hidden} not shown. <button type="button" class="chip" data-showhidden aria-pressed="false">Show them</button></p>` : SHOW_HIDDEN ? '<p class="small muted"><button type="button" class="chip" data-showhidden aria-pressed="true">Hide the ones that are off</button></p>' : '';
  return heads + lib + more;
}
// the list column: what is shown, the pins, then the place's own list. Under 1000 px wide it folds into the button above it.
function listColumn(index) {
  let body;
  try { body = sysBar() + pinRow(index, false) + quarterList(index); } catch (e) { console.error(e); body = `<p class="mono small">${esc(e.message)}</p>`; }
  const name = QUARTERS.find(x => x[0] === QUARTER)[1];
  if (QUARTER === 'library') return `<div id="qlist" class="card qlist open">${body}</div>`; // only its two buttons: nothing to fold away
  return `<button type="button" class="chip fold listfold" data-listfold aria-expanded="${LIST_OPEN}" aria-controls="qlist">Tools in ${name} <span aria-hidden="true">${LIST_OPEN ? '▴' : '▾'}</span></button><div id="qlist" class="card qlist${LIST_OPEN ? ' open' : ''}">${body}</div>`;
}
// the head of the panel: where it is, its name and the star
function panelHead(index) {
  const here = pinHere(), row = openRow(listedAs(here)), e = row && index.find(x => x.id === row);
  if (!e || !here) return '';
  const [head] = PLACE_LISTS[QUARTER].find(([, L]) => L.some(([, rows]) => rows.map(rowParts).some(r => r.id === row)));
  const path = [QUARTERS.find(x => x[0] === QUARTER)[1], head].filter(Boolean).join(', ');
  const name = here.startsWith('dasha:') ? (index.find(x => x.id === here) || e).label : rowName(quarterRows(QUARTER).find(r => r.id === row), e);
  return `<div class="panelhead"><p class="qpath">${path}</p><h2 tabindex="-1">${esc(name)}</h2>${pinStar(here, here.startsWith('dasha:') ? 'dasha' : 'panel')}</div>`;
}
// on a phone, outside Chart, the wheel is one line until it is asked for
const wheelLine = () => `<button type="button" class="chip fold wheelline" data-wheelfold aria-expanded="${WHEEL_OPEN}">Wheel: ${esc(LAYERS[S.layer].label)}, ${fdate(S.date)} · ${WHEEL_OPEN ? 'hide' : 'show'}</button>`;
const wheelFolded = () => inPlaces() && MOB() && QUARTER !== 'chart' && !WHEEL_OPEN;
// what the Overview adds to the Summary: the choice of systems, and what is running now
function overviewTop() {
  const now = [];
  if (sysOn('vedic')) { const { md, ad } = currentDasha(S.date); if (md) now.push(`${md.lord} mahadasha${ad ? `, ${ad.lord} antardasha until ${fdate(ad.end)}` : ''}`); }
  if (sysOn('west') && !tu()) { const p = E.profection(BIRTH.date, S.date, NAT.asc.trop, SID_ASC); now.push(`${ORD(p.house)} house profection, ${p.lord} as time lord`); }
  return box('Which astrology do you use?', `<p class="small">Turn on only what you use. Showing, at the top of the list, changes it later.</p>${sysPanel('overview')}`) +
    (now.length ? box('Running now', `<p>${now.join('. ')}.</p><p><button type="button" class="chip" data-quarter="timing">Open Timing</button></p>`) : '');
}
// a press on a row: the same way in as Find, and the focus stays on the row (on a narrow screen, goes to the panel)
function openFromList(id) {
  const e = findIndex().find(x => x.id === id); if (!e) return;
  ROW = id; LIST_OPEN = false;
  if (id.includes('#') && !SPLIT[id.split('#')[0]]) { findGo(e); return; }
  if (e.adv && !S.advanced) setAdvanced(true);
  if (e.sys && !sysOn(...e.sys)) sysNeed(...e.sys);
  S.msg = ''; pinOpen(id); persist(); REFOCUS = `[data-row="${CSS.escape(id)}"]`; render();
  const head = document.querySelector('.panelhead h2');
  if (head && !head.offsetParent) return;
  const fold = document.querySelector('.listfold');
  if (head && fold && getComputedStyle(fold).display !== 'none') { head.focus({ preventScroll: true }); head.scrollIntoView({ block: 'start' }); }
}
document.addEventListener('click', ev => {
  const t = ev.target.closest && ev.target.closest('[data-quarter],[data-row],[data-listfold],[data-wheelfold],[data-findfold],[data-showhidden],[data-about],[data-nav],.qgroup > summary'); if (!t) return;
  const d = t.dataset;
  if (d.quarter) { goQuarter(d.quarter); REFOCUS = `[data-quarter="${d.quarter}"]`; render(); window.scrollTo(0, 0); }
  else if (d.row) openFromList(d.row);
  else if ('listfold' in d) { LIST_OPEN = !LIST_OPEN; REFOCUS = KEEP = '[data-listfold]'; render(); }
  else if ('wheelfold' in d) { WHEEL_OPEN = !WHEEL_OPEN; REFOCUS = KEEP = '[data-wheelfold]'; render(); }
  else if ('findfold' in d) { FIND_OPEN = !FIND_OPEN; REFOCUS = FIND_OPEN ? '#findq' : '[data-findfold]'; render(); }
  else if ('showhidden' in d) { SHOW_HIDDEN = !SHOW_HIDDEN; REFOCUS = KEEP = '[data-showhidden]'; render(); }
  else if ('about' in d) { const f = document.querySelector('footer'); f.tabIndex = -1; f.scrollIntoView({ block: 'start' }); f.focus({ preventScroll: true }); }
  else if (d.nav) { NAV = d.nav === 'tabs' ? 'tabs' : 'places'; store.set('nav', NAV); if (NAV === 'tabs') wheelBack(); REFOCUS = '#menubtn'; render(); }
  // a fold opened or closed is remembered
  else { const g = t.parentElement; FOLDS = { ...FOLDS, [g.dataset.qgroup]: !g.open }; store.set('quarterFolds', FOLDS); }
});
const navSwitch = () => `<div class="seg themeseg" role="group" aria-label="Layout">${[['places', 'Four places'], ['tabs', 'Old tabs']].map(([v, l]) => `<button type="button" data-nav="${v}" aria-pressed="${NAV === v}" class="${NAV === v ? 'on' : ''}">${l}</button>`).join('')}</div>`;
