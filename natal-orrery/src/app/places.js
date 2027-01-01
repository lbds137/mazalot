// ---------- the four places: Chart, Timing, Together and Library, each with its list of tools ----------
// The old row of tabs can still be chosen in the menu, for one release. Both lead to the same panels, by the same ids as pins.
const QUARTERS = [['chart', 'Chart'], ['timing', 'Timing'], ['together', 'Together'], ['library', 'Library']];
// place: [tradition or heading, [[small label, row ids]]]. A row id is an id of findIndex(); 'id=Name' gives the row another name.
const PLACE_LISTS = {
  chart: [
    ['Basics', [['', ['summary=Overview', 'inspect', 'positions', 'positions#True or mean node', 'positions#Zodiac and houses', 'aspects', 'reading:chart', 'reading:chart#AI reading', 'threads']]]],
    ['Western', [['Strength and condition', ['western:wxdign', 'western:wxcond']], ['Points and patterns', ['western:wxpoint', 'pro:lots', 'pro:mid', 'pro:dial', 'pro:harm', 'pro:ast', 'western:wxdeg', 'western:wxport', 'western:wxhelio', 'western:wxtrip', 'western:wxdoors', 'positions#Before birth']],
      ['Stars', ['western:wxstar', 'pro:parans', 'alfonsine:hits', 'alfonsine:parans', 'alfonsine:stars', 'alfonsine:consts']], ['Places', ['pro:acg', 'western:wxlocal']]]],
    ['Vedic', [['Birth day', ['jyotish:panchanga', 'jyotish:adhana', 'jyotish:junction', 'jyotish:karma']], ['Strength and patterns', ['jyotish:yogas', 'jyotish:doshas', 'jyotish:shadbala', 'jyotish:ashtaka', 'jyotish:sudarsana', 'jyotish:natures', 'jyotish:argala', 'jyotish:arudha', 'jyotish:joined', 'jyotish:avastha', 'jyotish:curses', 'jyotish:loka']],
      ['Points', ['jyotish:points', 'jyotish:sahams', 'jyotish:release', 'jyotish:hold', 'jyotish:bhrigu', 'jyotish:badhaka', 'jyotish:pushkara']], ['Wheels and grids', ['jyotish:sbc', 'jyotish:kota', 'jyotish:trident', 'jyotish:directions', 'jyotish:chakra']], ['Vargas and systems', ['jyotish:vpair', 'jyotish:cooc', 'jyotish:ayanamsa', 'jyotish:tally']]]],
    ['World', [['Birth in other calendars', ['world:hebrew', 'world:bazi', 'world:ziwei', 'world:tibet', 'world:maya', 'world:persia', 'world:babylon', 'world:mandaean', 'world:mahabote', 'world:ninestar']], ['Stars and Moon stations', ['world:manazil', 'world:xiu', 'world:egdecans', 'world:mulapin', 'world:ziqpu']], ['Books and scrolls', ['world:scrolls', 'world:solomon', 'world:goetia']]]],
    ['Your layer', [['', ['yours:gana', 'yours:knots', 'yours:ishta', 'yours:qliph', 'yours:chakras', 'yours:gates']]]]],
  timing: [
    ['', [['', ['timing:now=Now']]]],
    ['Western periods', [['', ['timing:wperiods#Annual', 'timing:wperiods#Zodiacal Releasing', 'timing:wperiods#Persian Firdaria', 'western:wxdec', 'western:wxbound', 'western:wxbalb', 'western:wxhuber', 'timing:wperiods#Hyleg']]]],
    ['Vedic periods', [['', ['timing:periods#Vimshottari', 'timing:periods#Yogini', 'timing:periods#Jaimini Chara', 'jyotish:kalachakra', 'jyotish:ayurdaya', 'jyotish:dashas=All dashas']]]],
    ['Transits and progressions', [['', ['western:wxdates', 'western:wxmoon', 'western:wxprog', 'western:wxarc', 'western:wxconv', 'western:wxquot', 'pro:primary', 'timing:slow#Graphical ephemeris', 'jyotish:saturn', 'jyotish:kakshya', 'yours:flags', 'yours:eclipses']]]],
    ['Years and returns', [['', ['pro:returns', 'western:wxkin', 'western:wxvenus', 'yours:bmclock', 'jyotish:varsha', 'jyotish:tithipravesha', 'jyotish:tripataki']]]],
    ['Moon and hours', [['', ['timing:moon#Planetary hours', 'timing:moon#A month of the Moon', 'timing:moon#Almanac', 'jyotish:pakshi']]]],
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
let QUARTER = keyOr(store.get('quarter', 'chart'), PLACE_LISTS, 'chart'), LAST = savedObject('quarterLast');
// Every heading of a list that fits the screen is open. In a longer one only the heading that holds the open tool is, and pressing another
// closes the rest. OPENED: the headings as the reader left them, until another place is opened (null: not touched yet).
let OPENED = null, OPENED_IN = '', LIST_LONG = false;
// from 1000 px on, the list is a column of its own at the left of the wheel; it can be folded to a strip, and that is remembered
const WQ = window.matchMedia ? window.matchMedia('(min-width: 1000px)') : { matches: true }, WIDE = () => WQ.matches;
if (WQ.addEventListener) WQ.addEventListener('change', () => { if (CUR && inPlaces()) renderTyped(); });
// a computer's window that gets taller or lower: which headings fit is worked out again
let WIN_H = innerHeight;
window.addEventListener('resize', () => {
  if (innerHeight === WIN_H) return; WIN_H = innerHeight;
  const side = document.querySelector('.qside'); if (!side || !WIDE()) return;
  const list = document.getElementById('qlist'), y = list.scrollTop; for (const g of side.querySelectorAll('.qgroup')) g.open = true; listFit(); list.scrollTop = y; // the list, not the card, is its scroller
});
let LIST_FOLDED = store.get('listFolded', false) === true;
// on a computer or a tablet the wheel can be put away, so that a panel gets the whole width; that is remembered too
let WHEEL_AWAY = store.get('wheelAway', false) === true;
const wheelAway = () => inPlaces() && !MOB() && WHEEL_AWAY;
function wheelShow() { WHEEL_OPEN = true; if (WHEEL_AWAY) { WHEEL_AWAY = false; store.set('wheelAway', false); } }
// the way back is wheelLine, which stands in the wheel's place
const wheelBtn = () => MOB() || WHEEL_AWAY ? '' : '<button type="button" class="chip wheelaway" data-wheelaway title="Give this panel the whole width">Hide the wheel</button>';
const listFolded = () => WIDE() && LIST_FOLDED && QUARTER !== 'library';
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
  if (QUARTER === 'together' && !REL_LAYERS.includes(S.layer) && CHARTS.some(c => CUR && c.id !== CUR.id)) { WHEEL_BEFORE = S.layer; S.layer = 'synastry'; S.sel = null; }
  else if (was === 'together' && WHEEL_BEFORE) { if (S.layer === 'synastry' && !picked) { S.layer = WHEEL_BEFORE; S.sel = null; } WHEEL_BEFORE = null; }
  else return;
  store.set('wheelBefore', WHEEL_BEFORE); store.set('layer', S.layer);
}
function goQuarter(q) {
  const was = QUARTER; QUARTER = q; LIST_OPEN = WHEEL_OPEN = false; SHOW_HIDDEN = false; ROW = '';
  const last = typeof LAST[q] === 'string' && quarterHolds(q, LAST[q]) ? LAST[q] : QUARTER_START[q];
  S.msg = ''; pinOpen(last); store.set('quarter', q); wheelForPlace(was); persist();
}
const quarterNav = () => `<nav class="quarters" aria-label="Places">${QUARTERS.map(([k, v]) => `<button type="button" data-quarter="${k}"${QUARTER === k ? ' aria-current="page" class="on"' : ''}>${v}${k === 'timing' && CUR && flagSeen() ? flagMark() : ''}</button>`).join('')}</nav>`;
// the row that is marked as open: the one last pressed if it still fits, else the first that leads to the open panel
const openRow = here => { const rows = quarterRows(QUARTER).filter(r => rowIs(r, here)); return (rows.find(r => r.id === ROW) || rows[0] || {}).id; };
const rowName = (r, e) => r.id === 'jyotish:dashas' ? `${r.name} (${dashaList().length})` : r.name || e.label;
function quarterList(index) {
  const open = openRow(listedAs(pinHere())), flag = flagSeen() ? flagMark() : '', byId = new Map(index.map(e => [e.id, e])); let hidden = 0;
  const heads = PLACE_LISTS[QUARTER].map(([head, labels]) => {
    let n = 0, holds = false;
    const body = labels.map(([label, rows]) => {
      const li = rows.map(rowParts).map(r => {
        const e = byId.get(r.id); if (!e) return '';
        const off = findTurnsOn(e); if (off && !SHOW_HIDDEN) { hidden++; return ''; }
        const on = r.id === open, sys = e.sys && SYSTEMS[e.sys[0]].label; n++; holds = holds || on;
        return `<li><button type="button" class="qrow" data-row="${esc(r.id)}"${on ? ' aria-current="page"' : ''}>${esc(rowName(r, e))}${sys && QUARTER !== 'chart' && !head.startsWith(sys) ? ` <span class="libtag">${sys}</span>` : ''}${off ? `<span class="libtag">${off}</span>` : ''}${r.id === 'yours:flags' ? flag : ''}</button></li>`;
      }).join('');
      return li ? (label ? `<h4>${label}</h4>` : '') + `<ul>${li}</ul>` : '';
    }).join('');
    if (!n) return '';
    if (head && n === 1) return `<div class="qlone">${body}</div>`; // one tool needs no heading over it
    return head ? `<details class="qgroup${holds ? ' holds' : ''}" data-qgroup="${esc(head)}" open><summary><b>${head}</b> <span class="muted">· ${n}</span>${holds ? '<span class="libtag holdtag">open tool</span>' : ''}${flag && body.includes('data-row="yours:flags"') ? flag : ''}</summary>${body}</details>` : body;
  }).join('');
  const lib = QUARTER === 'library' ? `<p><button type="button" class="chip" data-tab="guide">Start here</button> <button type="button" class="chip" data-about>About and credits</button></p>` : '';
  const more = hidden ? `<p class="small muted">${hidden} not shown. <button type="button" class="chip" data-showhidden aria-pressed="false">Show them</button></p>` : SHOW_HIDDEN ? '<p class="small muted"><button type="button" class="chip" data-showhidden aria-pressed="true">Hide the ones that are off</button></p>' : '';
  return heads + lib + more;
}
// once the list is drawn, with every heading open: does it fit the screen, and which headings stay open? The open switches of Showing do not count.
function listFit() {
  // the height check skips the narrow layout's closed list; a folded wide list still measures true (same 234px width, hidden only by visibility), so its answer stands while folded
  const list = document.getElementById('qlist'); if (!list || !list.offsetHeight) return;
  const panel = list.querySelector('#syspanel'), groups = [...list.querySelectorAll('.qgroup')], held = list.querySelector('.qgroup.holds');
  // scrollHeight, not offsetHeight: the list is its own scroller, so offsetHeight is the clipped box it
  // shows, and scrollHeight is the content it holds — the height the fit question is about
  LIST_LONG = list.scrollHeight - (panel ? panel.offsetHeight : 0) > innerHeight - 70; // 70: the button over the list, and the margins
  if (OPENED_IN !== QUARTER) { OPENED = null; OPENED_IN = QUARTER; }
  const row = held && held.querySelector('[aria-current]').dataset.row;
  if (OPENED && row && OPENED.row !== row) { OPENED.add(held.dataset.qgroup); OPENED.row = row; }
  for (const g of groups) g.open = OPENED ? OPENED.has(g.dataset.qgroup) : !LIST_LONG || g === held;
}
// a press on a heading. It stays under the pointer: another heading above it closes only where the list or the page can scroll by as much
function groupPress(head) {
  const g = head.parentElement, sc = g.closest('.qlist'), y = head.getBoundingClientRect().top, off = () => head.getBoundingClientRect().top - y;
  const settle = () => { const by = off(); if (!by) return; if (sc && !sc.classList.contains('card')) sc.scrollTop += by; else window.scrollBy({ top: by, left: 0, behavior: 'instant' }); }; // the wide list scrolls itself; a narrow or library list is a card that grows with its content, so the page does the moving
  g.open = !g.open; settle();
  if (g.open && LIST_LONG) for (const o of [...document.querySelectorAll('.qgroup[open]')].reverse()) if (o !== g) { o.open = false; settle(); if (Math.abs(off()) > 1) { o.open = true; settle(); } }
  const held = document.querySelector('.qgroup.holds [aria-current]');
  OPENED = new Set([...document.querySelectorAll('.qgroup[open]')].map(o => o.dataset.qgroup)); OPENED.row = held && held.dataset.row; OPENED_IN = QUARTER;
}
// the list column: what is shown, the pins, the place's own list, and at its foot the recent tools, where one more moves no row. Under 1000 px wide it folds into the button above it, else to a strip.
function listColumn(index) {
  let body;
  try { body = sysBar() + pinRow(index, false, 'pins') + quarterList(index) + pinRow(index, false, 'recent'); } catch (e) { console.error(e); body = `<p class="mono small">${esc(e.message)}</p>`; }
  const name = QUARTERS.find(x => x[0] === QUARTER)[1];
  if (QUARTER === 'library') return `<div id="qlist" class="card qlist open">${body}</div>`; // only its two buttons: nothing to fold away
  if (WIDE()) { const b = foldBtn(name, LIST_FOLDED); return `<div class="card qside${LIST_FOLDED ? ' folded' : ''}" data-place="${QUARTER}"><button type="button" class="chip fold listfold" data-listfold aria-expanded="${b.expanded}" aria-controls="qlist"${b.label ? ` aria-label="${b.label}" title="${b.title}"` : ''}>${b.html}</button><div id="qlist" class="qlist">${body}</div></div>`; }
  return `<button type="button" class="chip fold listfold" data-listfold aria-expanded="${LIST_OPEN}" aria-controls="qlist">Tools in ${name} <span aria-hidden="true">${LIST_OPEN ? '▴' : '▾'}</span></button><div id="qlist" class="card qlist${LIST_OPEN ? ' open' : ''}">${body}</div>`;
}
// the wide fold button's three parts, in the form listColumn renders and foldWide restores in place, so the two cannot drift apart
function foldBtn(name, folded) {
  return { html: folded ? '<span aria-hidden="true">▸</span>' : `<span aria-hidden="true">◂</span> Tools in ${name}`,
    label: folded ? `Tools in ${name}` : '', title: folded ? `Show the tools in ${name}` : '', expanded: String(!folded) };
}
let FOLDSWAP = 0; // the pending label swap, so a quick second press cannot leave a stale one behind
// the wide fold changes the list column where it stands: the column's width transition runs, and no rebuild takes the focus away or moves the page.
// The wide list carries no hidden attribute any more; the folded rules' visibility hides it, so an unfold can fade it back in.
function foldWide(btn) {
  const side = btn.closest('.qside') || document.querySelector('.qside'), grid = side && side.closest('.grid'), list = document.getElementById('qlist');
  if (!side || !grid || !list) { REFOCUS = KEEP = '[data-listfold]'; render(); return; }
  const b = foldBtn(QUARTERS.find(x => x[0] === QUARTER)[1], LIST_FOLDED);
  side.classList.toggle('folded', LIST_FOLDED); grid.classList.toggle('folded', LIST_FOLDED);
  btn.setAttribute('aria-expanded', b.expanded);
  if (b.label) { btn.setAttribute('aria-label', b.label); btn.title = b.title; }
  else { btn.removeAttribute('aria-label'); btn.removeAttribute('title'); }
  // the label swaps through a short fade just after the press; the button's box is the same in both
  // states (only its side margins squeeze), so the list below it does not move while it fades
  clearTimeout(FOLDSWAP); btn.classList.remove('foldsnap');
  if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    btn.classList.add('foldsnap');
    FOLDSWAP = setTimeout(() => { btn.innerHTML = b.html; btn.classList.remove('foldsnap'); }, 70);
  } else btn.innerHTML = b.html;
}
// the head of the panel: where it is, its name and the star
function panelHead(index) {
  const here = pinHere(), row = openRow(listedAs(here)), e = row && index.find(x => x.id === row);
  if (!e || !here) return '';
  const [head] = PLACE_LISTS[QUARTER].find(([, L]) => L.some(([, rows]) => rows.map(rowParts).some(r => r.id === row)));
  const path = [QUARTERS.find(x => x[0] === QUARTER)[1], head].filter(Boolean).join(', ');
  const name = here.startsWith('dasha:') ? (index.find(x => x.id === here) || e).label : rowName(quarterRows(QUARTER).find(r => r.id === row), e);
  return `<div class="panelhead"><p class="qpath">${path}</p><h2 tabindex="-1">${esc(name)}</h2><span class="headbtns">${wheelBtn()}${pinStar(here, here.startsWith('dasha:') ? 'dasha' : 'panel')}</span></div>`;
}
// on a phone, outside Chart, the wheel is one line until it is asked for; on a wider screen that line stands for a wheel that was put away
const wheelLine = () => { const on = WHEEL_OPEN && !wheelAway(); return `<button type="button" class="chip fold wheelline" data-wheelfold aria-expanded="${on}">Wheel: ${esc(LAYERS[S.layer].label)}, ${fdate(S.date)} · ${on ? 'hide' : 'show'}</button>`; };
const wheelFolded = () => inPlaces() && MOB() && QUARTER !== 'chart' && !WHEEL_OPEN;
// what the Overview adds to the Summary: the choice of systems, and what is running now
function overviewTop() {
  const now = [];
  if (sysOn('vedic')) { const { md, ad } = currentDasha(S.date); if (md) now.push(`${md.lord} mahadasha${ad ? `, ${ad.lord} antardasha until ${fdate(ad.end)}` : ''}`); }
  if (sysOn('west') && !tu()) { const p = E.profection(BIRTH.date, S.date, NAT.asc.trop, SID_ASC); now.push(`${ORD(p.house)} house profection, ${p.lord} as time lord`); }
  return box('Which astrology do you use?', `<p class="small">Turn on only what you use. Showing, at the top of the list, changes it later.</p>${sysPanel('overview')}`) +
    (AST_DATA ? '' : box('Chiron and the asteroids', `<p class="small"><b>Get the asteroids</b> brings Chiron, the named asteroids and the dwarf planets onto the wheel and into the panels. Nothing is fetched until it is pressed, and the button also sits in the Start here guide and in Chiron & asteroids; the Load button there reads the file from disk.</p><div class="row astrow"><button type="button" class="chip"${AST_FETCHING ? ' disabled' : ''} data-astfetch title="Fetches the file from the project site and keeps it in this browser; nothing is fetched until pressed">Get the asteroids</button></div>${AST_ERR ? `<p class="small rose">${esc(AST_ERR)}</p>` : ''}`)) +
    (now.length ? box('Running now', `<p>${now.join('. ')}.</p><p><button type="button" class="chip" data-quarter="timing">Open Timing</button></p>`) : '');
}
// chosen with the keyboard, a tool takes the focus to its panel, which is many stops further on
function headFocus() { const h = document.querySelector('.panelhead h2'); if (h) { h.focus({ preventScroll: true }); h.scrollIntoView({ block: 'nearest' }); } }
// a press on a row: the same way in as Find, and the focus stays on the row (on a narrow screen or from the keyboard, goes to the panel)
function openFromList(id, byKey) {
  const e = findIndex().find(x => x.id === id); if (!e) return;
  ROW = id; LIST_OPEN = false;
  if (id.includes('#') && !SPLIT[id.split('#')[0]]) { findGo(e); return; }
  if (e.adv && !S.advanced) setAdvanced(true);
  if (e.sys && !sysOn(...e.sys)) sysNeed(...e.sys);
  S.msg = ''; pinOpen(id); persist(); REFOCUS = `[data-row="${CSS.escape(id)}"]`;
  const top = () => { const l = document.querySelector('.qside'); return l ? l.getBoundingClientRect().top : 0; }, was = top(); render();
  const up = top() - was; if (up < -1) window.scrollBy({ top: up, left: 0, behavior: 'instant' }); // a shorter panel ends the page sooner, which pushes the list up: the page follows, so the row stays under the pointer
  const head = document.querySelector('.panelhead h2');
  if (head && !head.offsetParent) return;
  if (byKey && WIDE()) { headFocus(); return; }
  const fold = document.querySelector('.listfold');
  if (head && fold && !WIDE()) { head.focus({ preventScroll: true }); head.scrollIntoView({ block: 'start' }); }
}
document.addEventListener('click', ev => {
  const t = ev.target.closest && ev.target.closest('[data-quarter],[data-row],[data-listfold],[data-wheelfold],[data-wheelaway],[data-flagok],[data-findfold],[data-showhidden],[data-about],[data-nav],.qgroup > summary'); if (!t) return;
  const d = t.dataset;
  if (d.quarter) { goQuarter(d.quarter); REFOCUS = `[data-quarter="${d.quarter}"]`; render(); window.scrollTo(0, 0); }
  else if (d.row) { openFromList(d.row, !ev.detail); if (d.then) document.querySelector(d.then)?.focus(); } // !ev.detail: a click that no pointer made
  else if ('listfold' in d) { if (WIDE()) { LIST_FOLDED = !LIST_FOLDED; store.set('listFolded', LIST_FOLDED); foldWide(t); } else { LIST_OPEN = !LIST_OPEN; REFOCUS = KEEP = '[data-listfold]'; render(); } }
  else if ('wheelfold' in d && wheelAway()) { wheelShow(); REFOCUS = '[data-ctltoggle]'; render(); wheelInView(); }
  else if ('wheelfold' in d) { WHEEL_OPEN = !WHEEL_OPEN; REFOCUS = KEEP = '[data-wheelfold]'; render(); }
  else if ('wheelaway' in d) { WHEEL_AWAY = true; store.set('wheelAway', true); REFOCUS = '[data-wheelfold]'; render(); document.querySelector('.wheelstrip').scrollIntoView({ block: 'nearest' }); }
  else if ('flagok' in d) { flagSet(); render(); const h = document.querySelector('.panelhead h2, .pane h3'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } } // the Library has no head over its panel
  else if ('findfold' in d) { FIND_OPEN = !FIND_OPEN; REFOCUS = FIND_OPEN ? '#findq' : '[data-findfold]'; render(); }
  else if ('showhidden' in d) { SHOW_HIDDEN = !SHOW_HIDDEN; REFOCUS = KEEP = '[data-showhidden]'; render(); }
  else if ('about' in d) { const f = document.querySelector('footer'); f.tabIndex = -1; f.scrollIntoView({ block: 'start' }); f.focus({ preventScroll: true }); }
  else if (d.nav) { NAV = d.nav === 'tabs' ? 'tabs' : 'places'; store.set('nav', NAV); if (NAV === 'tabs') wheelBack(); REFOCUS = '#menubtn'; render(); }
  else { ev.preventDefault(); groupPress(t); }
});
const navSwitch = () => `<div class="seg themeseg" role="group" aria-label="Layout">${[['places', 'Four places'], ['tabs', 'Old tabs']].map(([v, l]) => `<button type="button" data-nav="${v}" aria-pressed="${NAV === v}" class="${NAV === v ? 'on' : ''}">${l}</button>`).join('')}</div>`;
