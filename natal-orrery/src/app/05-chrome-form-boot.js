// ---------- chart chrome: header, birth-data form, saved charts, import and export ----------
const ZONES = ['UTC', 'America/New_York', 'America/Chicago', 'America/Denver', 'America/Phoenix', 'America/Los_Angeles', 'America/Anchorage', 'America/Honolulu', 'America/Toronto', 'America/Vancouver', 'America/Mexico_City', 'America/Bogota', 'America/Lima', 'America/Santiago', 'America/Argentina/Buenos_Aires', 'America/Sao_Paulo', 'America/Caracas', 'America/Halifax', 'America/St_Johns', 'Atlantic/Reykjavik', 'Atlantic/Azores', 'Europe/London', 'Europe/Dublin', 'Europe/Lisbon', 'Europe/Madrid', 'Europe/Paris', 'Europe/Brussels', 'Europe/Amsterdam', 'Europe/Berlin', 'Europe/Rome', 'Europe/Zurich', 'Europe/Vienna', 'Europe/Prague', 'Europe/Warsaw', 'Europe/Stockholm', 'Europe/Oslo', 'Europe/Copenhagen', 'Europe/Helsinki', 'Europe/Athens', 'Europe/Bucharest', 'Europe/Budapest', 'Europe/Sofia', 'Europe/Kyiv', 'Europe/Istanbul', 'Europe/Moscow', 'Africa/Casablanca', 'Africa/Lagos', 'Africa/Cairo', 'Africa/Johannesburg', 'Africa/Nairobi', 'Asia/Jerusalem', 'Asia/Tehran', 'Asia/Dubai', 'Asia/Karachi', 'Asia/Kolkata', 'Asia/Kathmandu', 'Asia/Dhaka', 'Asia/Bangkok', 'Asia/Jakarta', 'Asia/Singapore', 'Asia/Hong_Kong', 'Asia/Shanghai', 'Asia/Manila', 'Asia/Seoul', 'Asia/Tokyo', 'Australia/Perth', 'Australia/Adelaide', 'Australia/Sydney', 'Pacific/Auckland', 'Pacific/Fiji'];
const OWN_TIME = 'the mean time of the birthplace itself, because there was no standard time yet';
const MSGS = { clock: 'This local time does not exist in that time zone (the clocks skipped it). Pick a time just before or after.' };
// ---------- theme: Dark (default), Light or System, kept in this browser ----------
const THEMES = [['dark', 'Dark'], ['light', 'Light'], ['system', 'System']];
function themePref() { const t = store.get('theme', 'dark'); return THEMES.some(x => x[0] === t) ? t : 'dark'; }
function applyTheme(t) { const r = document.documentElement; if (t === 'system') r.removeAttribute('data-theme'); else r.setAttribute('data-theme', t); }
// the switch for every system at once; the page's own buttons and Find both set it here
function setAdvanced(on) { S.advanced = on; store.set('advanced', on); sysFollow(); }
function advSwitch() { return `<div class="seg themeseg" role="group" aria-label="View">${[['0', 'Simple'], ['1', 'Advanced']].map(([k, l]) => { const on = (k === '1') === !!S.advanced; return `<button type="button" data-adv="${k}" aria-pressed="${on}" class="${on ? 'on' : ''}" title="${k === '1' ? 'Every system at Advanced, with the overlays and the 3D views; a system you turned off stays off' : 'The core chart, the Start here guide and a few panels of each system'}">${l}</button>`; }).join('')}</div>`; }
function themeSwitch() {
  const cur = themePref();
  return `<div class="seg themeseg" role="group" aria-label="Colour theme">${THEMES.map(([k, l]) => `<button type="button" data-theme-set="${k}" aria-pressed="${cur === k}" class="${cur === k ? 'on' : ''}">${l}</button>`).join('')}</div>`;
}
// ---------- the ⋯ menu and the in-page delete confirmation (phone: 640 px and narrower) ----------
// On a phone the menu holds every chart action; wider screens keep the everyday ones as buttons beside it.
const MQ = window.matchMedia ? window.matchMedia('(max-width: 640px)') : { matches: false };
const MOB = () => MQ.matches;
let KEEP = null; // selector of the control just used: the next render keeps it where it is on screen (and the tab strip's sideways scroll)
function keepPlace(sel, y0, x0) {
  const el = document.querySelector(sel); if (!el) return;
  el.scrollLeft = x0;
  const d = el.getBoundingClientRect().top - y0; if (Math.abs(d) >= 1) window.scrollBy({ top: d, left: 0, behavior: 'instant' });
  if (sel !== '.tabs') return;
  const tb = el, a = tb.querySelector('[aria-selected="true"]'); if (!a) return;
  const r = tb.getBoundingClientRect(), ar = a.getBoundingClientRect();
  if (ar.left < r.left) tb.scrollLeft -= r.left - ar.left + 6; else if (ar.right > r.right) tb.scrollLeft += ar.right - r.right + 6;
}
let BACKY = null; // page scroll to restore after "Back to <tab>"
let REFOCUS = null; // selector to focus after the next render (a render rebuilds the page, which drops focus)
if (MQ.addEventListener) MQ.addEventListener('change', () => { const a = document.getElementById('app'); if (a && a.firstChild) { if (S.delAsk) { S.delAsk = false; REFOCUS = '#menubtn'; } renderTyped(); } });
// a way to find a control again after a redraw: its id, or else the first of its data attributes
function sameAgain(e) {
  if (e.id) return '#' + CSS.escape(e.id);
  const d = [...e.attributes].find(x => x.name.startsWith('data-')); return d ? `[${d.name}="${CSS.escape(d.value)}"]` : null;
}
// A window that crosses a width is drawn again. What is typed but not saved yet goes along (pasted text, notes, the birth form, Find, a key, a number, a name),
// and so does the focus, with the cursor, unless focusSel names where focus goes next.
function renderTyped(focusSel) {
  const form = document.getElementById('chartform'), a = document.activeElement, sel = a && a !== document.body && sameAgain(a), tz = form && !document.getElementById('tzedit').hidden;
  if (form && (S.form || typing())) S.form = Object.assign(S.form || {}, formValues(form)); // an untouched first form stays open to a chart from another tab
  const kept = [...document.querySelectorAll('#app textarea,#app input')].filter(e => !e.closest('#chartform') && (e.matches('textarea') || (!/^(checkbox|radio|range|file)$/.test(e.type) && e.value !== e.defaultValue))).map(e => [sameAgain(e), e.value, e.scrollTop]).filter(x => x[0]);
  const at = !focusSel && sel && [sel, a.selectionStart, a.selectionEnd]; // null where a field has no text cursor or focus is moved explicitly
  if (kept.some(x => x[0] === '#findq')) FIND_OPEN = true; // on a phone Find is folded away until it is asked for
  if (focusSel) REFOCUS = focusSel;
  render();
  for (const [q, v, y] of kept) { const e = document.querySelector(q); if (e) { e.value = v; e.scrollTop = y; if (e.matches('input')) saveOnLeave(e); if (e.id === 'findq') findShow(v); } }
  if (tz) { const b = document.getElementById('tzchange'); if (b && document.getElementById('tzedit').hidden) b.click(); }
  const e = at && document.querySelector(at[0]); if (!e) return;
  e.focus({ preventScroll: true }); if (at[1] != null) e.setSelectionRange(at[1], at[2]); if (e.matches('input,textarea,select')) e.scrollIntoView({ block: 'nearest' });
}
// A browser says "change" only for what was typed into a field itself, not for a value put back into it: this says it when the field is left, or on Enter
function saveOnLeave(e) {
  let done = false; const say = () => { if (done || !e.isConnected || e.value === e.defaultValue) return; const a = document.activeElement; if (a && a !== e && a !== document.body) REFOCUS = sameAgain(a); e.dispatchEvent(new Event('change', { bubbles: true })); };
  e.addEventListener('change', () => { done = true; }); e.addEventListener('keydown', ev => { if (ev.key === 'Enter') say(); });
  e.addEventListener('blur', () => setTimeout(say)); // later, because a redraw takes the field away with the focus in it
}
// what each export file holds: the button tooltips and the message after saving
const EXPORT_HOLDS = { full: 'The file holds everything saved with the chart, including any name, birthplace and notes, so keep it private.', pub: 'The file has no name, place or notes, and rounded coordinates. It still holds the birth date, and the time if there is one.' };
// each opens the panel that holds the choice, where its own buttons stay
const SETTINGS = [['positions#Zodiac and houses', 'House system and ayanamsa…'], ['positions#True or mean node', 'True or mean node…'], ['aspects#Orbs', 'Orbs…']];
function menuHTML(places) {
  const mob = MOB(), full = mob || places, mi = (act, label, title) => `<button type="button" class="menuitem" data-act="${act}"${title ? ` title="${esc(title)}"` : ''}>${label}</button>`;
  return `<div class="menuwrap"><button type="button" id="menubtn" class="chip menubtn" aria-label="Menu: chart actions, settings and colour theme" aria-expanded="false" aria-controls="menu"><span aria-hidden="true">⋯</span></button><div id="menu" class="menu" role="group" aria-label="Chart actions, settings and colour theme" hidden>${full ? mi('new', 'New') : ''}${full && CUR ? mi('edit', 'Edit birth data') : ''}${CUR && !S.redact ? mi('notes', 'Notes & Sealed…') : ''}${full && CUR && !S.redact ? mi('export', 'Export Full', EXPORT_HOLDS.full) : ''}${CUR && (full || !S.redact) ? mi('export-public', 'Export Public', EXPORT_HOLDS.pub) : ''}${full ? mi('import', 'Import file') : ''}${mi('paste', 'Paste JSON')}${CUR ? mi('redact', S.redact ? 'Exit Public mode' : 'Public mode (seal PII)') : ''}${mob && !places ? `<div class="menulab" aria-hidden="true">View</div>${advSwitch()}` : ''}${CUR ? `<div class="menulab" aria-hidden="true">Layout</div>${navSwitch()}` : ''}${CUR && !S.form ? `<div class="menulab" aria-hidden="true">Settings</div>${SETTINGS.map(([id, label]) => `<button type="button" class="menuitem" data-setting="${id}">${label}</button>`).join('')}` : ''}<div class="menulab" aria-hidden="true">Colour theme</div>${themeSwitch()}${CUR ? `<div class="menusep">${mi('delete', 'Delete chart…')}</div>` : ''}</div></div>`;
}
function pasteHTML() {
  return `<div class="card pastecard" role="region" aria-label="Paste chart JSON"><h3>Import chart from JSON text</h3><p class="small muted">Paste the contents of an <code>.orrery.json</code> file below (useful when a mobile browser blocks file pickers).</p><textarea id="pastetxt" spellcheck="false" placeholder='{"format":"orrery-chart","version":1,...}'></textarea><div class="row"><button type="button" class="chip on" data-act="paste-go">Import pasted JSON</button><button type="button" class="chip" data-act="paste-cancel">Cancel</button></div></div>`;
}
function delAskHTML() {
  return `<div class="note asknote" role="alertdialog" aria-labelledby="delq" aria-describedby="deld"><b id="delq">Remove "${esc(chartName(CUR, 'this chart'))}" from this browser?</b> <span id="deld">Export it first if you want to keep it.</span><div class="row"><button type="button" class="chip" id="delno" data-act="delete-no">Keep it</button><button type="button" class="chip" data-act="delete-yes">Remove chart</button></div></div>`;
}
// A new chart has the name of a saved one (chartIn). "Keep both" is the first button and has the focus. The last one saves nothing, and Escape pressed in the ask means it too.
// The ask of a birth form goes when that form is left or sent again.
function nameAskHTML() {
  const a = S.nameAsk; if (!a || (a.form && a.form !== S.form)) { S.nameAsk = null; return ''; }
  const twin = CHARTS.find(c => c.id === a.old); // the one "Replace" would remove
  return `<div class="note asknote nameask" role="alertdialog" aria-labelledby="nameq" aria-describedby="named"><b id="nameq">${S.redact ? `${twin ? chartNo(twin) : 'A saved chart'} already has this name` : `A saved chart is already named "${esc(a.rec.name)}"`}.</b> <span id="named">Keep both charts, or replace the old one with the new one? Replacing removes the old chart, its notes and its settings from this browser: export it first if you want to keep them.</span><div class="row"><button type="button" class="chip" id="nameboth" data-act="name-both">Keep both</button><button type="button" class="chip" data-act="name-replace">Replace the old chart</button><button type="button" class="chip" data-act="name-cancel">${a.form ? 'Cancel' : 'Cancel import'}</button></div></div>`;
}
// Saved records the page could not read as charts (chartsStored set them aside): how many, and the two ways out, a file or a
// removal that asks first. It stays until they are removed, and is read out when it appears or the count changes.
let REJ_SAID = 0;
function rejectsHTML() {
  const n = rejects().length, one = n === 1, them = one ? 'it' : 'them', recs = one ? 'record' : 'records', said = n !== REJ_SAID; REJ_SAID = n;
  if (!n) { S.rejAsk = false; return ''; }
  if (S.rejAsk) return `<div class="note asknote rejects" role="alertdialog" aria-labelledby="rejq" aria-describedby="rejd"><b id="rejq">Remove the ${n} unreadable ${recs} from this browser?</b> <span id="rejd">This cannot be undone. Download ${them} first if you want to keep ${them}.</span><div class="row"><button type="button" class="chip" id="rejno" data-act="rejects-keep">Keep ${them}</button><button type="button" class="chip" data-act="rejects-remove">Remove ${them}</button></div></div>`;
  return `<div class="note asknote rejects"><span${said ? ' role="status"' : ''}><b>${n} saved ${recs} could not be read as ${one ? 'a chart' : 'charts'}.</b> ${one ? 'It is' : 'They are'} not in your list, and nothing was deleted: the page keeps ${them} apart in this browser. Download ${them} to see what ${one ? 'it holds' : 'they hold'}.</span><div class="row"><button type="button" class="chip" id="rejget" data-act="rejects-get">Download ${them}</button><button type="button" class="chip" data-act="rejects-ask">Remove ${them}…</button></div></div>`;
}
// The storage refused a save. This stays, through every redraw, until a save works; it is read out when it appears or changes.
let SAVE_SAID = '';
function saveFailHTML() {
  const n = PENDING.length, owed = !n && OWED.length, p = n ? PENDING[n - 1] : OWED[OWED.length - 1];
  if (!n && !owed && !store.lost) { SAVE_SAID = ''; return ''; }
  // public mode has no names: a chart still in the list goes by its number there, as everywhere else. One that is not says
  // "a chart" here and not chartNo's "This chart", because the change need not be to the open one
  const no = p && S.redact ? CHARTS.findIndex(c => c.id === p.id) + 1 : 0;
  const name = p && (!S.redact ? `"${esc(p.name || 'Unnamed')}"` : no ? `Chart ${no}` : 'a chart'), gone = n === 1 && p.kind === 'gone', removal = owed && !p.also.file;
  const charts = owed && new Set(OWED.map(o => o.id)).size; // one chart can have two writes waiting
  const what = n > 1 ? `Your last ${n} changes were` : n ? (gone ? `The removal of ${name} was` : p.kind === 'notes' ? `Your notes on ${name} were` : !S.redact ? `The chart ${name} was` : no ? `${name} was` : 'A chart was')
    : !owed ? 'A setting of this chart was' : charts > 1 ? `The settings of ${charts} charts were` : removal ? `The removal of the old settings of ${name} was` : `The settings from the file for ${name} were`;
  // (a settings removal in OWED goes unmentioned while a change waits, and comes back into view once that is saved)
  // an imported file's own settings wait in either list, and an export does not hold them yet
  const held = [...PENDING, ...OWED].some(o => o.also && o.also.file) ? ' Keep the file you imported: until then its settings are lost if the page closes or reloads.' : '';
  const then = n ? (gone ? 'The chart will be back when the page reloads.' : `Export ${n > 1 ? 'each chart you changed' : 'the chart'} now and keep the file: what you see here will be gone when the page closes or reloads.`) + held
    : !owed ? 'The change was not kept: make it again once there is room.' : `Try saving again once there is room.${held}`;
  // the lines above name only what is held; a change made by hand and refused is not, so it gets its own sentence
  const hand = (n || owed) && store.lost ? ' A setting you changed was not kept either: make that change again once there is room.' : '';
  const alert = what + hand + held !== SAVE_SAID; SAVE_SAID = what + hand + held;
  return `<div class="note asknote savefail" role="${alert ? 'alert' : 'group'}" aria-label="Not saved"><b>${what} NOT saved in this browser.</b> The browser's storage for this page is full or blocked. ${then}${hand}<div class="row">${CUR && !gone && !owed ? `<button type="button" class="chip" data-act="export-full" title="${esc(EXPORT_HOLDS.full)}">Export Full</button>` : ''}<button type="button" class="chip" id="saveagain" data-act="save-again">Try saving again</button></div></div>`;
}
// A chart saved before the page knew the old clocks (src/data/old-zones.json) opens at another moment than it used to. This says so, once.
// A shift smaller than the birth time's own precision, a minute or a second, is left out.
function clockNoteHTML() {
  if (!CUR || CUR.clockOk || S.redact || S.form) return '';
  const now = utcOf(CUR), shift = Math.round((now - utcOf(CUR, intlParts)) / 1000), a = Math.abs(shift);
  if (a < (CUR.time && CUR.time.length > 5 ? 1 : 60)) return '';
  const some = (n, unit) => (n ? [`${n} ${unit}${n === 1 ? '' : 's'}`] : []);
  const long = a < 60 ? some(a, 'second') : [...some(Math.floor(Math.round(a / 60) / 60), 'hour'), ...some(Math.round(a / 60) % 60, 'minute')];
  const clock = meanOffset(now, zoneOf(CUR)) == null ? 'on the clock its own country kept then' : 'in ' + OWN_TIME;
  return `<div class="note asknote"><span role="status"><b>This chart has been corrected.</b> ${tu() ? 'It is still drawn for noon' : 'The birth time is still the one you typed'}, but the page now reads it ${clock}. That is ${long.join(' ')} ${shift > 0 ? 'later' : 'earlier'} than before, so ${tu() ? 'the Moon has moved a little' : 'the Ascendant and the houses have moved'}.</span><div class="row"><button type="button" class="chip" data-act="clock-ok">Got it</button></div></div>`;
}
function menuOpen() { const m = document.getElementById('menu'); return !!m && !m.hidden; }
function setMenu(open, focusBtn) {
  const m = document.getElementById('menu'), b = document.getElementById('menubtn'); if (!m || !b) return;
  m.hidden = !open; b.setAttribute('aria-expanded', String(open));
  if (open) { const f = m.querySelector('button'); if (f) f.focus(); } else if (focusBtn) b.focus();
}
document.addEventListener('click', ev => {
  const t = ev.target; if (!t || !t.closest) return;
  if (t.closest('#menubtn')) { setMenu(!menuOpen(), true); return; }
  const set = t.closest('[data-setting]');
  if (set) { setMenu(false, false); if (inPlaces()) openFromList(set.dataset.setting, !ev.detail); else findGo(findIndex().find(x => x.id === set.dataset.setting)); return; }
  if (menuOpen() && !t.closest('#menu')) { setMenu(false, false); if (document.activeElement === document.body || !document.activeElement) { const b = document.getElementById('menubtn'); if (b) b.focus(); } }
});
document.addEventListener('keydown', ev => {
  if (ev.key !== 'Escape') return;
  if (menuOpen()) { ev.preventDefault(); setMenu(false, true); }
  else if (S.delAsk) { ev.preventDefault(); S.delAsk = false; REFOCUS = '#menubtn'; render(); }
  else if (S.rejAsk) { ev.preventDefault(); S.rejAsk = false; REFOCUS = '#rejget'; render(); }
  else if (S.nameAsk && ev.target.closest && ev.target.closest('.nameask')) { ev.preventDefault(); actOn('name-cancel'); render(); }
  else if (S.whatsNew && !(ev.target && ev.target.matches && ev.target.matches('input,textarea,select'))) { ev.preventDefault(); S.whatsNew = false; renderTyped(WN_FROM || '.vtag'); }
});
document.addEventListener('focusout', ev => { // tabbing out of the open menu closes it (focus stays where the user went)
  if (!menuOpen()) return; const to = ev.relatedTarget, w = document.querySelector('.menuwrap');
  if (to && w && !w.contains(to)) setMenu(false, false);
});
const ORRERY_VER = '1.34.0';
function headerHTML(places) {
  const mob = MOB(), room = mob ? 18 : 32; // a long name is shortened here so the date after it always shows; the line under the title has it whole
  const names = chartLabels(CHARTS, room);
  const sel = CHARTS.length ? `<select id="chartsel" aria-label="Saved charts">${CHARTS.map((c, i) => `<option value="${esc(c.id)}" ${CUR && c.id === CUR.id ? 'selected' : ''}>${esc(names[i])}</option>`).join('')}</select>` : '';
  const btn = (act, label, title, cls) => `<button type="button" class="chip ${cls || ''}" data-act="${act}" title="${esc(title)}">${label}</button>`;
  const bar = places ? sel + (mob ? `<button type="button" class="chip" data-findfold aria-expanded="${FIND_OPEN}">Find</button>` : quarterNav() + findBar()) + (CUR && S.redact ? btn('redact', 'Exit Public mode', 'Public mode is on: names, the location and every note are hidden', 'on') : '') + menuHTML(true) : mob ? sel + menuHTML() : `${sel}${btn('new', 'New', 'Enter birth data for a new chart')}${CUR ? btn('edit', 'Edit', 'Edit this chart') : ''}${btn('import', 'Import', 'Load a chart file (or drop one on the page)')}${CUR ? S.redact ? btn('export', 'Export Public', EXPORT_HOLDS.pub) : btn('export', 'Export Full', EXPORT_HOLDS.full) : ''}${CUR && S.redact ? btn('redact', 'Exit Public mode', 'Public mode is on: names, the location and every note are hidden', 'on') : ''}${menuHTML()}${advSwitch()}`;
  return `<div class="brand"><div class="brandrow"><h1>Mazalot <span>Orrery</span></h1><button type="button" class="vtag" data-whatsnew aria-expanded="${!!S.whatsNew}"${S.whatsNew ? ' aria-controls="whatsnew"' : ''} aria-label="What's new, version ${ORRERY_VER}" title="What's new in Mazalot Orrery">v${ORRERY_VER}</button></div><p>${CUR ? birthLine() : 'No chart loaded'}</p></div><div class="toggles chartbar">${bar}</div>${S.msg ? `<div class="msgrow"><div class="msgbar" role="status">${esc(S.msg)}</div></div>` : ''}${saveFailHTML()}${clockNoteHTML()}${S.delAsk && CUR ? delAskHTML() : ''}${nameAskHTML()}${rejectsHTML()}`;
}
// ---------- offline birthplace search (GeoNames cities, embedded in this page) ----------
const fold = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ø/g, 'o').replace(/ł/g, 'l').replace(/đ/g, 'd').replace(/ı/g, 'i').replace(/ß/g, 'ss').replace(/æ/g, 'ae').replace(/œ/g, 'oe').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
let CI = null;
function cityIndex() {
  if (CI) return CI;
  const D = window.CITIES; CI = { n: 0, name: [], reg: [], cty: [], zone: [], lat: [], lng: [], nf: [], hay: [] };
  if (!D || !D.n) return CI;
  Object.assign(CI, unpackCities(D)); CI.name.forEach((name, i) => { const nf = fold(name); CI.nf.push(nf); CI.hay.push(' ' + nf + ' ' + fold(CI.reg[i]) + ' ' + fold(CI.cty[i])); });
  CI.n = CI.name.length; return CI;
}
const cityLabel = (I, i) => [I.name[i], I.reg[i] && I.reg[i] !== I.name[i] ? I.reg[i] : '', I.cty[i]].filter(Boolean).join(', ');
function searchCities(q, max) {
  const I = cityIndex(), words = fold(q).split(' ').filter(Boolean); if (!words.length || !I.n) return [];
  const first = [], second = [];
  for (let i = 0; i < I.n && first.length < max; i++) {
    const h = I.hay[i]; let ok = true;
    for (const w of words) if (h.indexOf(' ' + w) < 0) { ok = false; break; }
    if (!ok) continue;
    if (I.nf[i].startsWith(words[0])) first.push(i); else if (second.length < max) second.push(i);
  }
  return first.concat(second).slice(0, max);
}
function nearestCity(lat, lng) {
  const I = cityIndex(); let best = -1, bd = 1e9; const k = Math.cos(lat * Math.PI / 180);
  for (let i = 0; i < I.n; i++) { const dy = I.lat[i] - lat, dx = (((I.lng[i] - lng + 540) % 360) - 180) * k, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = i; } }
  return best < 0 ? null : { i: best, km: Math.sqrt(bd) * 111.2 };
}
// ---------- coordinates pasted from a map or typed by hand ----------
function parseCoords(text) {
  let s = String(text || '').trim(); if (!s) return null;
  try { s = decodeURIComponent(s.replace(/\+/g, ' ')); } catch (e) { }
  const N = '(-?\\d+(?:\\.\\d+)?)';
  let m = new RegExp('@' + N + ',' + N).exec(s) || new RegExp('!3d' + N + '!4d' + N).exec(s) || new RegExp('[?&](?:q|ll|query|center)=' + N + '[,\\s]+' + N).exec(s);
  let lat, lng;
  if (m) { lat = +m[1]; lng = +m[2]; }
  else {
    const part = '(\\d+(?:[.,]\\d+)?)\\s*[°º]?\\s*(?:(\\d+(?:[.,]\\d+)?)\\s*[\'′’]\\s*)?(?:(\\d+(?:[.,]\\d+)?)\\s*(?:"|″|”|\'\'|′′)\\s*)?';
    const num = x => (x == null ? 0 : parseFloat(String(x).replace(',', '.')));
    const after = [...s.matchAll(new RegExp(part + '([NSEWnsew])\\b', 'g'))], before = [...s.matchAll(new RegExp('\\b([NSEWnsew])\\s*' + part, 'g'))].map(r => [r[0], r[2], r[3], r[4], r[1]]);
    const hem = after.length >= 2 ? after : before.length >= 2 ? before : null;
    if (hem) {
      const toV = r => { const v = num(r[1]) + num(r[2]) / 60 + num(r[3]) / 3600; return /[SsWw]/.test(r[4]) ? -v : v; };
      const a = hem[0], b = hem[1], isLat = r => /[NnSs]/.test(r[4]);
      if (isLat(a) === isLat(b)) return { error: 'Give one latitude (N or S) and one longitude (E or W).' };
      lat = toV(isLat(a) ? a : b); lng = toV(isLat(a) ? b : a);
    } else {
      m = new RegExp('^\\(?\\s*' + N + '\\s*[°º]?\\s*[,;\\s]\\s*' + N + '\\s*[°º]?\\s*\\)?$').exec(s) || /^\(?\s*(-?\d+,\d+)\s+(-?\d+,\d+)\s*\)?$/.exec(s.replace(/[°º]/g, ''));
      if (!m) return null;
      lat = +String(m[1]).replace(',', '.'); lng = +String(m[2]).replace(',', '.');
    }
  }
  if (!isFinite(lat) || !isFinite(lng)) return null;
  if (Math.abs(lat) > 90 && Math.abs(lng) <= 90) { const t = lat; lat = lng; lng = t; }
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return { error: 'Those numbers are not a place on Earth (latitude goes from -90 to 90, longitude from -180 to 180).' };
  return { lat: Math.round(lat * 1e4) / 1e4, lng: Math.round(lng * 1e4) / 1e4 };
}
const fmtLL = (lat, lng) => `${Math.abs(lat)}° ${lat < 0 ? 'S' : 'N'}, ${Math.abs(lng)}° ${lng < 0 ? 'W' : 'E'}`;
// ---------- the birth form ----------
function formHTML() {
  const f = S.form || {}, v = k => esc(f[k] == null ? '' : f[k]), tuOn = !!f.tu;
  const hasPlace = f.lat !== '' && f.lat != null && f.lng !== '' && f.lng != null;
  return `<header class="top">${headerHTML()}</header>${S.whatsNew ? whatsNewHTML() : ''}${S.pasteOpen ? pasteHTML() : ''}<div class="card formcard"><h2>${f.id ? 'Edit chart' : 'Birth details'}</h2>
  <p class="small intro">Enter the birth details; your charts stay on this device.</p>
  ${f.id || CHARTS.length ? '' : `<p class="lead">This page draws a birth chart — the sky of one moment: put in the details, or see a made-up example first.</p><p><button type="button" class="linkbtn" data-act="load-example">See an example chart</button></p>`}
  <form id="chartform" autocomplete="off" novalidate>
    <div class="ffield"><label for="f-name">Name (optional)</label><input id="f-name" name="name" maxlength="120" autocomplete="off" value="${v('name')}"></div>
    <div class="ffield"><label for="f-date">Birth date</label><input id="f-date" name="date" type="date" min="1800-01-01" max="2100-12-31" required value="${v('date')}">
      <p id="oldstyle" class="small" aria-live="polite"></p></div>
    <div class="ffield"><label for="f-time">Birth time (local clock, 24-hour; optional seconds)</label><input id="f-time" name="time" type="time" step="1" ${tuOn ? 'disabled' : ''} value="${tuOn ? '' : v('time')}">
      <label class="chk" for="f-tu"><input id="f-tu" name="tu" type="checkbox" ${tuOn ? 'checked' : ''}> <span>I don't know the birth time</span></label>
      <p id="tunote" class="small muted" ${tuOn ? '' : 'hidden'}>The chart will use 12:00 noon and be marked as time-unknown. The rising sign, houses, Midheaven, the Moon's exact degree and nakshatra pada, and the fast divisional charts are unreliable without a birth time, so they are hidden or marked.</p></div>
    <div class="ffield" id="qwrap"><label for="f-q">Birthplace</label>
      <input id="f-q" name="q" type="search" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="res" placeholder="Start typing a town or city" autocapitalize="off" spellcheck="false" value="${v('q')}">
      <ul id="res" class="results" role="listbox" aria-label="Matching places" hidden></ul>
      <p id="picked" class="small" aria-live="polite">${hasPlace && f.place ? esc('Chosen: ' + f.place + ' (' + fmtLL(+f.lat, +f.lng) + ')') : ''}</p></div>
    <div class="ffield tzrow"><span class="lbl">Time zone, filled in from the birthplace</span>
      <span class="tzline"><b id="tzshow">not set yet</b><button type="button" class="linkbtn" id="tzchange" aria-expanded="false" aria-controls="tzedit">change</button></span>
      <div id="tzedit" hidden><label for="f-tz">Time zone name, such as Europe/Paris</label><input id="f-tz" name="tz" list="zones" placeholder="Region/City" value="${v('tz')}"></div></div>
    <details id="fallback" class="fallback" ${f.openFallback ? 'open' : ''}><summary>Can't find your town?</summary>
      <div class="ffield"><label for="f-coords">Paste the coordinates</label><input id="f-coords" name="coords" inputmode="text" autocapitalize="off" spellcheck="false" placeholder="for example 48.86, 2.35" value="${v('coords')}">
        <p class="small muted">In Google Maps, long-press the spot and copy the numbers at the top. A map link, "48.86N 2.35E" and "48°51′N 2°21′E" also work.</p>
        <p id="coordfb" class="small" aria-live="polite"></p></div>
      <div class="fgrid"><div class="ffield"><label for="f-lat">Latitude (north is positive)</label><input id="f-lat" name="lat" inputmode="decimal" value="${v('lat')}"></div>
        <div class="ffield"><label for="f-lng">Longitude (east is positive)</label><input id="f-lng" name="lng" inputmode="decimal" value="${v('lng')}"></div></div>
      <div class="ffield"><label for="f-place">Place name (optional)</label><input id="f-place" name="place" maxlength="200" value="${v('place')}"></div>
    </details>
    <datalist id="zones">${ZONES.map(z => `<option value="${z}">`).join('')}</datalist>
    <p id="utcprev" class="mono small muted" aria-live="polite"></p>
    <p id="formerr" class="err" role="alert">${esc(f.err || '')}</p>
    <div class="row"><button class="chip on" type="submit">Save and open</button>${CHARTS.length ? '<button class="chip" type="button" data-act="cancel">Cancel</button>' : ''}<button class="chip" type="button" data-act="import">Import a chart file</button><button class="chip" type="button" data-act="paste">Paste JSON</button></div>
  </form></div>
  ${formFooter()}`;
}
// read the form into a record, or an error message
function readForm(form) {
  const g = n => (form.elements[n] ? form.elements[n].value : '').trim(), num = x => (x === '' ? NaN : Number(x.replace(',', '.')));
  const tu = !!(form.elements.tu && form.elements.tu.checked);
  const rec = { name: g('name'), date: g('date'), time: tu ? null : g('time'), tz: g('tz'), lat: num(g('lat')), lng: num(g('lng')) }, place = g('place');
  if (place) rec.place = place;
  if (!validDate(rec.date)) return { error: 'Enter the birth date (a real date between the years 1800 and 2100).' };
  if (!tu && !validTime(rec.time)) return { error: 'Enter the birth time as hours and minutes, or tick "I don\'t know the birth time".' };
  if (!isFinite(rec.lat) || !isFinite(rec.lng)) return { error: 'Choose the birthplace from the list. If your town is not there, open "Can\'t find your town?" and paste its coordinates.' };
  if (Math.abs(rec.lat) > 90) return { error: 'Latitude must be between -90 and 90 (north is positive).' };
  if (Math.abs(rec.lng) > 180) return { error: 'Longitude must be between -180 and 180 (east is positive).' };
  if (!rec.tz) return { error: 'The time zone is not set yet. Choose a birthplace, or press "change" under Time zone and type it.' };
  if (!validZone(rec.tz)) return { error: 'That time zone name is not recognised. Use a name like Europe/Paris, or choose the birthplace again.' };
  const u = utcOf(rec), t = tu ? '12:00' : rec.time, hasSec = !tu && t.length > 5;
  if (!isFinite(u.getTime()) || localInput(u, zoneOf(rec), hasSec) !== rec.date + 'T' + t) return { error: MSGS.clock };
  return { rec, utc: u };
}
function utcPreview(form) {
  const r = readForm(form); if (r.error) return r.error;
  const u = r.utc, zone = zoneOf(r.rec), t = r.rec.time == null ? '12:00' : r.rec.time, hasSec = r.rec.time != null && t.length > 5, want = r.rec.date + 'T' + t, amb = [-3600e3, 3600e3].some(d => localInput(new Date(u.getTime() + d), zone, hasSec) === want);
  return `${r.rec.time == null ? 'Time unknown, 12:00 local used. ' : ''}= ${u.toISOString().slice(0, hasSec ? 19 : 16).replace('T', ' ')} universal time (${offsetText(u, zone)}${meanOffset(u, zone) == null ? '' : ', ' + OWN_TIME})${amb ? '; this clock time happens twice that day, the first is used' : ''}`;
}
function submitForm(form) {
  const r = readForm(form);
  if (r.error) { S.form = Object.assign(S.form || {}, formValues(form), { err: r.error }); return false; }
  const rec = r.rec, id = S.form && S.form.id;
  if (!id) { S.form = Object.assign(S.form || {}, formValues(form), { err: '' }); chartIn({ rec, form: S.form }); return true; } // the form keeps what was typed while nameAskHTML asks
  // an edit writes the form's fields onto the stored record and keeps its notes, which another tab may have changed since, and its
  // mark of having come from a public file
  rec.id = id; rec.clockOk = true; const mine = CHARTS.find(c => c.id === id); CUR = null;
  savedMsg(chartsSave(chartEdit(id, c => { const { notes: n, redact, d32dir } = c; for (const k in c) delete c[k]; Object.assign(c, rec); if (n) c.notes = n; if (redact) c.redact = redact; if (d32dir) c.d32dir = d32dir; }, mine), 'chart', rec), '', id);
  S.form = null; loadChart(CHARTS.find(c => c.id === id) || rec); return true;
}
const FORM_FIELDS = ['name', 'date', 'time', 'tz', 'lat', 'lng', 'place', 'coords', 'q'];
function formValues(form) {
  const o = {}; for (const n of FORM_FIELDS) if (form.elements[n]) o[n] = form.elements[n].value;
  o.tu = !!(form.elements.tu && form.elements.tu.checked); o.openFallback = !!(document.getElementById('fallback') && document.getElementById('fallback').open); return o;
}
// ---------- form behaviour (all in the page, no re-render while typing) ----------
let SR = [], SA = -1;
const $ = id => document.getElementById(id);
// Where civil records kept the Old Style (Julian) calendar into the 19th and 20th centuries: the first day of the new one, and the time zones
// there (dates from Wikipedia's list of adoption dates of the Gregorian calendar; Soviet Russia's for the rest of the empire).
// Left out on purpose: Warsaw, where the Old Style came only beside the New one, if at all (not checked in a source), and the Ottoman lands outside Turkey,
// whose calendar also numbered its years in its own way. A Julian 29 February of 1800 or 1900 cannot be typed at all, so no note helps there.
const OLD_STYLE = [
  ['1912-11-28', 'Europe/Tirane'], ['1915-05-25', 'Europe/Vilnius'], ['1915-09-05', 'Europe/Riga'], ['1916-04-14', 'Europe/Sofia'], ['1917-03-01', 'Europe/Istanbul Asia/Istanbul Turkey'],
  ['1918-02-14', 'Europe/Moscow Europe/Simferopol Europe/Volgograd Europe/Kirov Europe/Astrakhan Europe/Saratov Europe/Ulyanovsk Europe/Samara Europe/Minsk Europe/Chisinau Asia/Yekaterinburg Asia/Omsk Asia/Novosibirsk Asia/Barnaul Asia/Tomsk Asia/Novokuznetsk Asia/Krasnoyarsk Asia/Irkutsk Asia/Chita Asia/Yakutsk Asia/Khandyga Asia/Vladivostok Asia/Ust-Nera Asia/Magadan Asia/Sakhalin Asia/Srednekolymsk Asia/Kamchatka Asia/Anadyr Asia/Almaty Asia/Qyzylorda Asia/Qostanay Asia/Aqtobe Asia/Aqtau Asia/Atyrau Asia/Oral Asia/Tashkent Asia/Samarkand Asia/Bishkek Asia/Dushanbe Asia/Ashgabat'],
  ['1918-03-01', 'Europe/Tallinn Europe/Kyiv Europe/Kiev Europe/Zaporozhye'], ['1918-05-01', 'Asia/Tbilisi Asia/Yerevan Asia/Baku'], ['1919-01-28', 'Europe/Belgrade Europe/Skopje Europe/Podgorica'], ['1919-04-14', 'Europe/Bucharest'], ['1923-03-01', 'Europe/Athens']
];
// the note under the birth date, or nothing: a date copied from an Old Style record is 11 to 13 days early
function oldStyleNote(date, tz) {
  const row = OLD_STYLE.find(r => r[1].split(' ').includes(tz)); if (!row || !validDate(date) || date >= row[0]) return '';
  const [y, m, d] = date.split('-').map(Number), c = m < 3 ? y - 1 : y, days = Math.floor(c / 100) - Math.floor(c / 400) - 2, day = t => fdate(new Date(t), 'UTC');
  return `Records there could use the Old Style (Julian) calendar until ${row[0].slice(0, 4)}. If this date comes from such a record, enter ${day(Date.UTC(y, m - 1, d + days))} instead: ${days} days later.`;
}
function refreshForm() {
  const f = $('chartform'); if (!f) return;
  const tz = f.elements.tz.value.trim(), lng = parseFloat(f.elements.lng.value.replace(',', '.')), zone = isFinite(lng) ? placeZone(tz, lng) : tz, d = f.elements.date.value, show = $('tzshow');
  let t = tz || 'not set yet';
  if (tz && validZone(tz) && d && validDate(d)) { try { const off = offsetText(zonedToUtc(+d.slice(0, 4), +d.slice(5, 7), +d.slice(8, 10), 12, 0, zone), zone); if (off) t += ' (' + off + ' on that date)'; } catch (e) { } }
  show.textContent = t;
  $('oldstyle').textContent = oldStyleNote(d, tz);
  const ready = d && (f.elements.tu.checked || f.elements.time.value) && tz && f.elements.lat.value !== '' && f.elements.lng.value !== '';
  $('utcprev').textContent = ready ? utcPreview(f) : '';
}
function closeResults() { const ul = $('res'); if (!ul) return; ul.hidden = true; ul.innerHTML = ''; SR = []; SA = -1; const q = $('f-q'); if (q) { q.setAttribute('aria-expanded', 'false'); q.removeAttribute('aria-activedescendant'); } }
function showResults(qtext) {
  const ul = $('res'), q = $('f-q'); if (!ul) return;
  if (!window.CITIES) { ul.hidden = false; ul.innerHTML = '<li class="nores">The town list is missing from this page. Open "Can\'t find your town?" below.</li>'; return; }
  if (fold(qtext).length < 2) { closeResults(); return; }
  SR = searchCities(qtext, 8); SA = -1; const I = cityIndex();
  ul.hidden = false; q.setAttribute('aria-expanded', 'true');
  ul.innerHTML = SR.length ? SR.map((i, k) => `<li role="option" id="opt${k}" class="opt" data-i="${k}" aria-selected="false">${esc(cityLabel(I, i))}</li>`).join('') : '<li class="nores">No match in the list. Try another spelling, or open "Can\'t find your town?" below.</li>';
}
function setActive(k) {
  const items = [...document.querySelectorAll('#res .opt')]; if (!items.length) return;
  SA = (k + items.length) % items.length; items.forEach((el, j) => { el.classList.toggle('act', j === SA); el.setAttribute('aria-selected', j === SA ? 'true' : 'false'); });
  $('f-q').setAttribute('aria-activedescendant', 'opt' + SA); items[SA].scrollIntoView({ block: 'nearest' });
}
function pickResult(k) {
  const I = cityIndex(), i = SR[k], f = $('chartform'); if (i == null || !f) return;
  const label = cityLabel(I, i);
  f.elements.q.value = label; f.elements.lat.value = I.lat[i]; f.elements.lng.value = I.lng[i]; f.elements.tz.value = I.zone[i]; f.elements.place.value = label;
  $('picked').textContent = 'Chosen: ' + label + ' (' + fmtLL(I.lat[i], I.lng[i]) + ')'; $('coordfb').textContent = ''; f.elements.coords.value = '';
  closeResults(); refreshForm();
}
function onCoords(f) {
  const fb = $('coordfb'), r = parseCoords(f.elements.coords.value);
  if (!f.elements.coords.value.trim()) { fb.textContent = ''; fb.className = 'small'; return; }
  if (!r) { fb.textContent = 'Could not read that yet. Try 48.86, 2.35 or a map link.'; fb.className = 'small'; return; }
  if (r.error) { fb.textContent = r.error; fb.className = 'small errtxt'; return; }
  f.elements.lat.value = r.lat; f.elements.lng.value = r.lng; f.elements.q.value = ''; closeResults();
  const near = nearestCity(r.lat, r.lng), I = cityIndex();
  if (near) { f.elements.tz.value = I.zone[near.i]; fb.textContent = 'Using ' + fmtLL(r.lat, r.lng) + '. The time zone comes from the nearest town in the list (' + cityLabel(I, near.i) + ', about ' + Math.round(near.km) + ' km away); check it and press "change" under Time zone if it is wrong.'; }
  else fb.textContent = 'Using ' + fmtLL(r.lat, r.lng) + '. Set the time zone with "change" under Time zone.';
  fb.className = 'small'; $('picked').textContent = ''; refreshForm();
}
document.addEventListener('input', ev => {
  if (ev.target && ev.target.id === 'alfq') { S.alfQ = ev.target.value; const tb = document.getElementById('alftbody'); if (tb) tb.innerHTML = S.alfSub === 'stars' ? alfStarRowsHTML(alfZone(), S.alfQ) : alfConstRowsHTML(alfZone(), S.alfQ); return; }
  if (ev.target && ev.target.id === 'paranrng') {
    S.paranMin = parseFloat(ev.target.value) || 0;
    const lbl = document.getElementById('paranlbl');
    if (lbl) { const pSign = S.paranMin >= 0 ? '+' : '−', pAbs = Math.abs(S.paranMin); lbl.textContent = S.paranMin === 0 ? 'Birth moment (0m)' : `${pSign}${Math.floor(pAbs / 60)}h ${String(Math.round(pAbs % 60)).padStart(2, '0')}m`; }
    draw3DCanvas();
    return;
  }
  if (ev.target && ev.target.id === 'tscrub' && BIRTH) {
    const yrs = parseFloat(ev.target.value) || 0;
    S.date = new Date(BIRTH.date.getTime() + yrs * E.YEAR * 864e5);
    CACHE = {};
    const lbl = document.getElementById('tslbl');
    if (lbl) lbl.textContent = `${fdate(S.date)} · age ${yrs.toFixed(2)}y`;
    if (['zenith3d', 'orrery3d'].includes(S.view)) draw3DCanvas();
    else {
      const wz = document.querySelector('.wzoom');
      // With the time unknown, or on a layer with no rising sign, the diamond pane holds a note, not a chart — the same guard as chartView.
      if (wz && !(S.view === 'diamond' && (tu() || layer().asc == null))) { const L = layer(); wz.innerHTML = flatChartSVG(L); afterDraw(); }
    }
    return;
  }
  if (ev.target && ev.target.id === 'rectrng' && CUR) {
    S.rectSec = parseInt(ev.target.value, 10) || 0;
    recomputeRectified();
    const wz = document.querySelector('.wzoom');
    if (wz && !['zenith3d', 'orrery3d'].includes(S.view) && !(S.view === 'diamond' && (tu() || layer().asc == null))) { const L = layer(); wz.innerHTML = flatChartSVG(L); afterDraw(); }
    else if (['zenith3d', 'orrery3d'].includes(S.view)) draw3DCanvas();
    return;
  }
  const f = ev.target.form; if (!f || f.id !== 'chartform') return;
  const n = ev.target.name;
  if (n === 'q') { f.elements.lat.value = ''; f.elements.lng.value = ''; f.elements.tz.value = ''; f.elements.place.value = ''; $('picked').textContent = ''; showResults(ev.target.value); }
  else if (n === 'coords') onCoords(f);
  refreshForm();
});
document.addEventListener('change', ev => {
  const f = ev.target.form; if (!f || f.id !== 'chartform') return;
  if (ev.target.name === 'tu') { const on = ev.target.checked; f.elements.time.disabled = on; if (on) f.elements.time.value = ''; $('tunote').hidden = !on; }
  refreshForm();
});
document.addEventListener('keydown', ev => {
  if (!ev.target || ev.target.id !== 'f-q') return;
  const open = !$('res').hidden && SR.length;
  if (ev.key === 'ArrowDown') { if (open) { ev.preventDefault(); setActive(SA + 1); } else showResults(ev.target.value); }
  else if (ev.key === 'ArrowUp' && open) { ev.preventDefault(); setActive(SA - 1); }
  else if (ev.key === 'Enter' && open) { ev.preventDefault(); pickResult(SA >= 0 ? SA : 0); }
  else if (ev.key === 'Escape') closeResults();
});
document.addEventListener('click', ev => {
  const t = ev.target; if (!t || !t.closest) return;
  const o = t.closest('#res .opt'); if (o) { pickResult(+o.dataset.i); return; }
  if (t.closest('#tzchange')) { const e = $('tzedit'), b = $('tzchange'); e.hidden = !e.hidden; b.setAttribute('aria-expanded', String(!e.hidden)); b.textContent = e.hidden ? 'change' : 'done'; if (!e.hidden) $('f-tz').focus(); return; }
  const av = t.closest('[data-adv]'); if (av) { setAdvanced(av.dataset.adv === '1'); REFOCUS = '[data-adv="' + av.dataset.adv + '"]'; render(); return; }
  const th = t.closest('[data-theme-set]'); if (th) { store.set('theme', th.dataset.themeSet); applyTheme(th.dataset.themeSet); document.querySelectorAll('[data-theme-set]').forEach(b => { const on = b.dataset.themeSet === th.dataset.themeSet; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); return; }
  if (!t.closest('#qwrap') && $('res') && !$('res').hidden) closeResults();
});
function initForm() {
  const f = $('chartform'); if (!f) return;
  SR = []; SA = -1;
  if (f.elements.tz.value && !f.elements.q.value && S.form && S.form.place && !S.form.coords) f.elements.q.value = S.form.place;
  refreshForm();
}
document.addEventListener('submit', ev => { if (ev.target.id !== 'chartform') return; ev.preventDefault(); submitForm(ev.target); render(); });
let IMP_EL = null;
function ensureImportInput() {
  if (IMP_EL && IMP_EL.isConnected) return IMP_EL;
  IMP_EL = document.createElement('input');
  IMP_EL.type = 'file';
  IMP_EL.id = 'impfile';
  IMP_EL.className = 'imp-offscreen';
  IMP_EL.tabIndex = -1;
  IMP_EL.setAttribute('aria-hidden', 'true');
  IMP_EL.addEventListener('change', ev => {
    ev.stopPropagation();
    const f = IMP_EL.files && IMP_EL.files[0];
    readChartFile(f, IMP_EL);
  });
  document.body.appendChild(IMP_EL);
  return IMP_EL;
}
function triggerImportPicker() {
  const f = ensureImportInput();
  f.value = '';
  f.click();
}
function actOn(act) {
  if (act === 'new') { S.form = {}; S.pasteOpen = false; S.notesOpen = false; S.whatsNew = false; }
  else if (act === 'edit' && CUR) { S.form = { id: CUR.id, name: CUR.name, date: CUR.date, time: CUR.time || '', tu: CUR.time == null, tz: CUR.tz, lat: CUR.lat, lng: CUR.lng, place: CUR.place || '', q: CUR.place || '' }; S.pasteOpen = false; S.notesOpen = false; S.whatsNew = false; }
  else if (act === 'cancel') S.form = null;
  else if (act === 'notes') { S.notesOpen = !S.notesOpen; S.pasteOpen = false; S.whatsNew = false; }
  else if (act === 'notes-close') { S.notesOpen = false; }
  else if (act === 'notes-save' && CUR) {
    // only a box that was typed in is written, as its own note, so a note saved in another tab while this editor was open stays
    const typed = [['nt-overview', 'overview'], ['nt-layer'], ['nt-pt'], ['nt-sealed', 'sealed']].map(([id, k]) => { const e = document.getElementById(id); return e && e.value !== e.defaultValue && [k || e.dataset.nkey, e.value.trim()]; }).filter(x => x && x[0]);
    savedMsg(chartsSave(chartEdit(CUR.id, c => { c.notes = Object.assign({}, c.notes); for (const [k, s] of typed) { if (s) c.notes[k] = s; else delete c.notes[k]; if (NOTE_ALIAS[k]) delete c.notes[NOTE_ALIAS[k]]; } }, CUR), 'notes', CUR), 'Saved notes and sealed commentary.', CUR.id);
    S.notesOpen = false; CACHE = {};
  }
  else if (act === 'export' || act === 'export-public') { const pub = act === 'export-public' || S.redact; exportCurrent(pub); S.msg = pub ? 'Exported Public. ' + EXPORT_HOLDS.pub : 'Exported Full. ' + EXPORT_HOLDS.full; }
  else if (act === 'export-full') { const prev = S.redact; S.redact = false; exportCurrent(false); S.redact = prev; S.msg = 'Exported Full. ' + EXPORT_HOLDS.full; }
  else if (act === 'import') { triggerImportPicker(); }
  else if (act === 'load-example') { importText(JSON.stringify(EXAMPLE_CHART)); REFOCUS = '.tabs [role="tab"][aria-selected="true"]'; }
  else if (act === 'paste') { S.pasteOpen = !S.pasteOpen; S.notesOpen = false; S.whatsNew = false; if (S.pasteOpen) REFOCUS = '#pastetxt'; }
  else if (act === 'paste-cancel') { S.pasteOpen = false; }
  else if (act === 'redact') { S.redact = !S.redact; S.msg = ''; CACHE = {}; jyForget(); } // a message written before may hold a name, a kept sentence the latitude
  else if (act === 'toggle-alf') { S.alfonsine = !S.alfonsine; if (S.alfonsine) S.threads.stars = true; }
  else if (act === 'toggle-apo') { S.apsides = !S.apsides; CACHE = {}; }
  else if (act === 'toggle-vargaall') { S.vargaAll = !S.vargaAll; }
  else if (act === 'toggle-synsid') { S.synSid = !S.synSid; CACHE = {}; }
  else if (act === 'syn-trop') { S.synSid = false; CACHE = {}; }
  else if (act === 'syn-sid') { S.synSid = true; CACHE = {}; }
  else if (act === 'rect-commit') { commitRectSec(); }
  else if (act === 'helio3d') { S.helio3d = !S.helio3d; }
  else if (act === 'inner3d') { S.inner3d = !S.inner3d; }
  else if (act === 'ast3d') { S.astWheel = !S.astWheel; CACHE = {}; persist(); }
  else if (act === 'play3d') { S.play3d = !S.play3d; }
  else if (act === 'paran-zero') { S.paranMin = 0; S.play3d = false; }
  else if (act === 'cam-reset') { S.camAz = -32; S.camEl = 26; S.camZoom = 1; }
  else if (act === 'delete' && CUR) { S.delAsk = true; REFOCUS = '#delno'; } // confirmed in the page, not with a native dialog
  else if (act === 'clock-ok' && CUR) { const id = CUR.id; if (chartsSave(chartEdit(id, c => { c.clockOk = true; }), 'chart', CUR)) S.msg = putBack(id) || S.msg; REFOCUS = '#menubtn'; }
  else if ((act === 'name-both' || act === 'name-replace') && S.nameAsk) { REFOCUS = '#menubtn'; S.nameAsk.pick = act.slice(5); chartIn(S.nameAsk); }
  else if (act === 'name-cancel' && S.nameAsk) { REFOCUS = S.nameAsk.form ? '#f-name' : '#menubtn'; S.nameAsk = null; }
  else if (act === 'rejects-get') { REFOCUS = '#rejget'; expDownload(new Blob([JSON.stringify({ format: 'orrery-unreadable-charts', about: 'Saved records that the Orrery could not read as charts.', items: rejects().map(s => { try { return JSON.parse(s); } catch (e) { return s; } }) }, null, 1)], { type: 'application/json' }), 'orrery-unreadable-charts.json'); }
  else if (act === 'rejects-ask') { S.rejAsk = true; REFOCUS = '#rejno'; }
  else if (act === 'rejects-keep') { S.rejAsk = false; REFOCUS = '#rejget'; }
  else if (act === 'rejects-remove') { // the list is written without them first, or the next read would set the same records aside again
    S.rejAsk = false; REFOCUS = '#menubtn';
    DROP = true; const ok = chartsSave(); DROP = false;
    if (ok) { try { localStorage.removeItem('natal-orrery.charts-unread'); } catch (e) { } } else chartsStored();
    S.msg = ok && !rejects().length ? withPutBack('The unreadable records were removed from this browser.') : 'The unreadable records could not be removed: the browser refused the change.';
  }
  else if (act === 'save-again') { // settings owed are written; a key that refused a change made by hand is only tried, as it is: that change is not held
    const lost = [...(store.lost || [])]; store.lost = null; SAVE_SAID = ''; REFOCUS = '#saveagain';
    const before = OWED.length, ok = chartsSave(); // what this save adds to OWED was tried just now: only the older entries are run
    if (ok) OWED = [...settle(CHARTS, OWED.slice(0, before)), ...OWED.slice(before)]; lost.forEach(store.again);
    if (ok && !store.lost && !OWED.length) { S.msg = withPutBack(lost.length ? 'Saved. A setting change that was refused earlier was not kept: check it, and make it again if it is missing.' : 'Saved. Everything you see here is now kept in this browser.'); REFOCUS = '#menubtn'; }
    else if (ok) S.msg = putBack(); // something is still refused, and saveFailHTML says so; what this save put back is said too
  }
  else if (act === 'delete-no') { S.delAsk = false; REFOCUS = '#menubtn'; }
  else if (act === 'delete-yes' && CUR) {
    S.delAsk = false; REFOCUS = '#menubtn';
    const was = CUR, id = was.id; CUR = null; const ok = chartsSave(list => { const i = list.findIndex(c => c.id === id); if (i >= 0) list.splice(i, 1); }, 'gone', was, list => chartSettings(id, null, {}, list));
    const next = CHARTS[0] || null;
    if (next) { loadChart(next); S.msg = ok ? withPutBack('Chart removed.') : ''; } else { natalChart = null; S.msg = ''; }
  }
}
function readFileTextFallback(file) {
  if (typeof file.text === 'function') return file.text();
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(String(fr.result || ''));
    fr.onerror = () => reject(fr.error || new Error('read failed'));
    fr.readAsText(file);
  });
}
async function readChartFile(file, inputEl) {
  if (!file) return;
  // the result message sits in the header; Import may have been pressed at the foot of a long form, so bring it on screen
  const shown = () => { render(); const m = document.querySelector('.nameask,.savefail,.msgbar'); if (m) m.scrollIntoView({ block: 'nearest' }); };
  try {
    if (file.size > IMPORT_MAX) { S.msg = 'Import failed: the file is larger than 20 MB, so it is not an Orrery chart file.'; shown(); return; }
    let text;
    try { text = await readFileTextFallback(file); } catch (e) { S.msg = 'Import failed: the file could not be read.'; shown(); return; }
    importText(text); shown();
  } finally {
    if (inputEl) inputEl.value = '';
  }
}
// Phone: a dense chakra drawn at phone width has text too small to read, so it goes into a strip that scrolls sideways at a readable size.
function phoneDiagrams(root) {
  if (!MOB()) return;
  root.querySelectorAll('svg.jysvg,svg.acgmap').forEach(sv => {
    if (sv.closest('.zoomwrap')) return;
    const vb = sv.viewBox && sv.viewBox.baseVal, w = sv.getBoundingClientRect().width;
    if (!vb || !vb.width || !w) return;
    let fmin = 99; sv.querySelectorAll('text').forEach(t => { const f = parseFloat(getComputedStyle(t).fontSize); if (f && f < fmin) fmin = f; });
    if (fmin === 99) fmin = 11;
    const need = Math.min(1.5, 10.5 / fmin); // smallest label shown at about 10.5px
    if (w / vb.width >= need * 0.95) return;
    const wrap = document.createElement('div'); wrap.className = 'zoomwrap';
    sv.parentNode.insertBefore(wrap, sv); wrap.appendChild(sv);
    sv.style.minWidth = Math.round(vb.width * need) + 'px'; sv.style.maxWidth = 'none';
    const hint = document.createElement('p'); hint.className = 'tiny zoomhint'; hint.textContent = 'Swipe sideways to see the whole chart.';
    wrap.parentNode.insertBefore(hint, wrap.nextSibling);
  });
}
// Another tab saved its charts: this tab takes the stored list as its own. The page is drawn again at once unless someone is typing
// (an open form or notes editor with something typed, pasted text, or the cursor in a field); then the list waits for the next draw.
// The first form of a browser with no chart is judged by what it holds, so one emptied again is not being typed.
let STALE = false;
const blankForm = f => { const v = formValues(f); return !v.tu && !FORM_FIELDS.some(k => v[k]) && ![...f.elements].some(e => e.validity && e.validity.badInput); };
const typing = () => {
  const a = document.activeElement; if (a && a.matches('input,textarea,select')) return true;
  const first = !CUR && document.getElementById('chartform'); if (first && !blankForm(first)) return true;
  // a checkbox's value does not change when it is ticked, so it is typed in when its tick differs from the one it was drawn with
  return [...document.querySelectorAll(first ? '#pastetxt' : '#chartform input,#pastetxt,.notescard textarea')].some(e => e.type === 'checkbox' ? e.checked !== e.defaultChecked : e.value !== e.defaultValue);
};
window.addEventListener('storage', ev => {
  if (ev.key !== null && ev.key !== 'natal-orrery.charts' && ev.key !== 'natal-orrery.charts-unread') return;
  STALE = true; const a = document.activeElement;
  if (!typing()) { if (a && a.id) REFOCUS = '#' + CSS.escape(a.id); render(); }
});
function render() {
  const app = document.getElementById('app'), first = !CUR && document.getElementById('chartform');
  if (first && (S.form || typing())) S.form = Object.assign(S.form || {}, formValues(first)); // a first chart being typed is kept, and another tab's chart does not take its place; once kept it follows the fields
  if (first && STALE && !typing()) S.form = null; // emptied again: what another tab saved may take its place (only then, so an empty form's error stays)
  if (STALE && !S.form && !S.notesOpen) { STALE = false; try { chartsTake(chartsFresh()); if (!CUR && CHARTS[0]) loadChart(CHARTS[0]); } catch (e) { console.error(e); } }
  const ks = KEEP, k0 = ks && document.querySelector(ks), y0 = k0 && k0.getBoundingClientRect().top, x0 = k0 && k0.scrollLeft; KEEP = null;
  const l0 = document.querySelector('.qside'), s0 = l0 && l0.querySelector('.qlist'), ly = s0 ? s0.scrollTop : 0, r0 = l0 && l0.querySelector('.recent'), rh = r0 ? r0.offsetHeight : 0; // the list of tools stays where it was scrolled to (the list, not the card, is its scroller)
  const w0 = document.querySelector('.wscroll'), mid = w0 && w0.scrollWidth && w0.scrollHeight ? [(w0.scrollLeft + w0.clientWidth / 2) / w0.scrollWidth, (w0.scrollTop + w0.clientHeight / 2) / w0.scrollHeight] : [.5, .5];
  if (!CUR || S.form) { app.innerHTML = formHTML(); initForm(); }
  else { chartRender(app); mount3DCanvas(); syncAnim3D(); phoneDiagrams(app); listFit(); }
  const l1 = l0 && document.querySelector('.qside');
  if (l1 && l1.dataset.place === l0.dataset.place) {
    const r1 = l1.querySelector('.recent'); if (r1 && rh > r1.offsetHeight) r1.style.minHeight = rh + 'px'; // shorter names at its foot must not let a list scrolled to its end slide down
    const s1 = l1.querySelector('.qlist'); if (s1) s1.scrollTop = ly;
  }
  if (REFOCUS) { let e = document.querySelector(REFOCUS); REFOCUS = null; if (e && e.disabled) e = document.getElementById('layersel'); if (!e && inPlaces()) e = document.querySelector('.panelhead h2'); if (e) e.focus({ preventScroll: true }); }
  const w1 = document.querySelector('.wscroll'); if (w1 && S.zoom > 1) { w1.scrollLeft = mid[0] * w1.scrollWidth - w1.clientWidth / 2; w1.scrollTop = mid[1] * w1.scrollHeight - w1.clientHeight / 2; } // a zoomed chart keeps the part that was in view; at Fit it starts at its top
  afterDraw();
  if (k0) keepPlace(ks, y0, x0);
  if (BACKY != null) { window.scrollTo(0, BACKY); BACKY = null; }
}
document.addEventListener('dragover', ev => { if (ev.dataTransfer && [...(ev.dataTransfer.types || [])].includes('Files')) { ev.preventDefault(); document.body.classList.add('dropping'); } });
document.addEventListener('dragleave', ev => { if (!ev.relatedTarget) document.body.classList.remove('dropping'); });
document.addEventListener('drop', ev => { document.body.classList.remove('dropping'); if (!ev.dataTransfer || !ev.dataTransfer.files || !ev.dataTransfer.files.length) return; ev.preventDefault(); readChartFile(ev.dataTransfer.files[0]); });

// ---------- boot ----------
(function boot() {
  ensureImportInput();
  chartsTake(chartsStored());
  const last = store.get('last', null), rec = CHARTS.find(c => c.id === last) || CHARTS[0];
  if (rec) { try { loadChart(rec); } catch (e) { CUR = null; S.msg = 'The saved chart could not be loaded: ' + e.message; } }
  render();
})();
})();
