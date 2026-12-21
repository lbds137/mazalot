const TABS = [['inspect', 'Inspector'], ['positions', 'Positions'], ['aspects', 'Aspects'], ['synastry', 'Synastry'], ['threads', 'Threads'], ['alfonsine', 'Alfonsine'], ['timing', 'Timing'], ['jyotish', 'Jyotish'], ['yours', 'Your layer'], ['pro', 'Pro math'], ['world', 'World'], ['reading', 'Reading']];
const LAYER_GROUPS = ['Natal', 'Divisional', 'Timing', 'Relationship'];
const layerOrder = () => LAYER_GROUPS.filter(g => S.advanced || g !== 'Divisional').flatMap(g => Object.entries(LAYERS).filter(([, v]) => v.group === g).map(([k]) => k));
const visibleTabs = () => S.advanced ? TABS : [['guide', 'Start here']].concat(TABS.filter(t => !ADV_TABS.includes(t[0])));
// A selection made from another tab remembers that tab and the page scroll, for the card's "Back to <tab>".
function noteBack(sel0, tab0) { if (S.sel && S.sel !== sel0 && S.tab === 'inspect' && tab0 !== 'inspect') S.back = { tab: tab0, y: window.scrollY }; }
function stepLayer(d) { const en = layerOrder().filter(k => !TU_OFF(k)), i = en.indexOf(S.layer), n = en[i + d]; if (n) { S.layer = n; S.sel = null; } }
function layerBar() {
  const en = layerOrder().filter(k => !TU_OFF(k)), i = en.indexOf(S.layer);
  const opt = k => TU_OFF(k) ? `<option value="${k}" disabled>${LAYERS[k].label} (needs time)</option>` : `<option value="${k}" ${S.layer === k ? 'selected' : ''}>${LAYERS[k].label}</option>`;
  return `<div class="layerbar"><label for="layersel">Layer</label><div class="layerrow"><button type="button" class="chip" data-layerstep="-1" aria-label="Previous layer" ${i <= 0 ? 'disabled' : ''}>\u2039</button><select id="layersel">${LAYER_GROUPS.map(g => `<optgroup label="${g}">${Object.entries(LAYERS).filter(([, v]) => v.group === g).map(([k]) => opt(k)).join('')}</optgroup>`).join('')}</select><button type="button" class="chip" data-layerstep="1" aria-label="Next layer" ${i < 0 || i >= en.length - 1 ? 'disabled' : ''}>\u203A</button></div></div>`;
}
const threadOn = t => !!S.threads[t];
function threadsBtn() {
  const n = Object.keys(THREADS).filter(threadOn).length;
  return `<button type="button" class="chip thrbtn" data-thrtoggle aria-expanded="${!!S.thrOpen}" aria-controls="thrpanel">Threads: ${n} on ${S.thrOpen ? '\u25B4' : '\u25BE'}</button>`;
}
const THREAD_INFO = {
  lilith: 'The Black Moon, the Moon\'s far point from the Earth, in its three calculations (mean, interpolated, true), with the Sun\'s far point and the lunar nodes. It marks where the chart meets the untamed, refused and unassimilated: what will not be domesticated.',
  serpent: 'The lunar nodes, Rahu and Ketu, the points where eclipses happen, with every point caught in a gandanta knot (where a water sign tips into a fire sign) and every planet within 10° of a node. It marks the chart\'s fate line: its hungers, its karmic debts and the knots it was born tied in.',
  mother: 'The Moon (mind, body, mother) and Saturn (time, karma, limits), with the Black Moon, the Ascendant, and this chart\'s own atmakaraka (soul planet) and chart lord. Saturn passing over the Moon is sade sati in Jyotish; this thread follows the mind under the weight of time.',
  stars: 'The fixed-star layer: points within 1.5° of the fifteen Behenian stars and the tightest birth-day parans, with the nakshatras by gana, the gandanta knots and Agrippa\'s twenty-eight lunar mansions drawn around the wheel. Click a star or mansion for its card.'
};
function threadsExplain() {
  const on = Object.keys(THREADS).filter(threadOn);
  if (!on.length) return '';
  const col = t => t === 'lilith' ? 'rose' : t === 'serpent' ? 'teal' : t === 'stars' ? 'gold' : 'violet';
  return `<div class="thrinfo">${on.map(t => `<p><span class="g" style="color:var(--${col(t)})">${THREADS[t].glyph}</span> <strong>${esc(R(THREADS[t].label))}.</strong> ${THREAD_INFO[t] || ''}</p>`).join('')}<p class="tiny muted">Coloured rings mark each thread\'s points; a point in two threads wears both rings. The Threads tab gives the full reading for this chart and layer.</p></div>`;
}
function threadsPanel() {
  return `<div id="thrpanel" class="thrpanel" role="group" aria-label="Threads shown on the wheel">${Object.keys(THREADS).map(t => `<button type="button" class="chip thread ${t} ${threadOn(t) ? 'on' : ''}" data-thread="${t}" aria-pressed="${threadOn(t)}"><span class="g">${THREADS[t].glyph}</span> ${esc(R(THREADS[t].label))}: <b>${threadOn(t) ? 'on' : 'off'}</b></button>`).join('')}</div>`;
}
function chartRender(app) {
  if (!S.advanced) { if (LAYERS[S.layer] && LAYERS[S.layer].group === 'Divisional') S.layer = 'tropical'; if (['zenith3d', 'orrery3d'].includes(S.view)) S.view = 'wheel'; }
  const L = layer();
  const tabs = visibleTabs();
  if (!tabs.find(t => t[0] === S.tab)) S.tab = 'inspect';
  const group = g => !S.advanced && g === 'Divisional' ? '' : `<div class="lg"><span class="lab">${g}</span>${Object.entries(LAYERS).filter(([, v]) => v.group === g).map(([k, v]) => TU_OFF(k) ? `<button class="chip off" data-layer="${k}" aria-disabled="true" title="Needs the birth time">${v.label} (needs time)</button>` : `<button class="chip ${S.layer === k ? 'on' : ''}" data-layer="${k}" aria-pressed="${S.layer === k}">${v.label}</button>`).join('')}</div>`;
  const timing = ['transits', 'progressed', 'solararc', 'return'].includes(S.layer);
  const relLayer = ['synastry', 'composite'].includes(S.layer);
  const others = CHARTS.filter(c => CUR && c.id !== CUR.id);
  const tz = tzOf();
  const relCtl = relLayer ? (others.length ? `<label>Partner <select id="partselTop">${others.map(c => `<option value="${esc(c.id)}" ${c.id === S.partnerId ? 'selected' : ''}>${esc(chartLabel(c))}</option>`).join('')}</select></label><button type="button" class="chip ${S.synSid ? 'on' : ''}" data-act="toggle-synsid">${S.synSid ? 'Sidereal Lahiri' : 'Tropical'}</button>` : `<button type="button" class="chip on" data-act="import">Import partner .orrery.json</button>`) : '';
  const controls = `<div class="controls">${timing || S.tab === 'timing' || S.tab === 'jyotish' || S.tab === 'yours' || S.tab === 'pro' ? `<label>Date <input type="datetime-local" id="dt" value="${localInput(S.date, tz)}"></label><button class="chip" id="nowbtn">Now</button>` : ''}${timing || S.tab === 'timing' || S.tab === 'jyotish' || S.tab === 'yours' || S.tab === 'pro' ? `<label>Place <select id="place"><option value="birth" ${S.place === 'birth' ? 'selected' : ''}>Birthplace</option><option value="here" ${S.place === 'here' ? 'selected' : ''}>My location</option></select></label>` : ''}${S.layer === 'return' ? `<label>Year <input type="number" id="sry" value="${S.srYear}" min="${+CUR.date.slice(0, 4)}" max="${+CUR.date.slice(0, 4) + 100}" style="width:84px"></label>` : ''}${relCtl}<span style="flex:1"></span>${MOB() ? threadsBtn() : `<span class="lg"><span class="lab">Threads</span>${Object.keys(THREADS).map(t => `<button class="chip thread ${t} ${S.threads[t] ? 'on' : ''}" data-thread="${t}" aria-pressed="${!!S.threads[t]}"><span class="g">${THREADS[t].glyph}</span> ${esc(R(THREADS[t].label))}</button>`).join('')}</span>`}${S.advanced ? shaktaChip() : ''}<button class="chip ${S.all ? 'on' : ''}" id="allbtn" aria-pressed="${!!S.all}" title="Show interpolated and true Lilith and the mean nodes">All points</button>${tu() ? '' : `${S.advanced ? `<button class="chip ${S.lots ? 'on' : ''}" id="lotsbtn" aria-pressed="${!!S.lots}" title="Show Hellenistic Lots (Fortune, Spirit, Eros, Necessity)">Lots</button>` : ''}`}${AST_DATA && S.advanced ? `<button class="chip ${S.astWheel ? 'on' : ''}" id="astbtn" aria-pressed="${!!S.astWheel}" title="Show Chiron, 1181 Lilith, Kaali, Hekate and the dwarf planets on the natal wheel (needs the asteroid file)">Asteroids</button>${S.astWheel && BIRTH && astOut(BIRTH.date) && !['pro', 'yours', 'jyotish'].includes(S.tab) ? `<span class="tiny muted" role="note" style="flex-basis:100%">${esc(astOutTxt())}</span>` : ''}` : ''}${S.advanced ? `<button class="chip ${S.decans ? 'on' : ''}" id="decbtn" aria-pressed="${!!S.decans}" title="Show the 36 decans with their minor tarot cards around the zodiac">Decans</button>` : ''}${S.advanced && !tu() ? `<button class="chip ${S.profRing ? 'on' : ''}" id="profbtn" aria-pressed="${!!S.profRing}" title="Show the annual profection ring: the sign of the year counted from the Ascendant, with its time lord circled">Profection</button>` : ''}${S.advanced ? `<button class="chip ${S.antiscia ? 'on' : ''}" id="antbtn" aria-pressed="${!!S.antiscia}" title="Antiscia, contra-antiscia and declination: mirrored ticks on the tropical wheel and a table under Positions">Antiscia</button>` : ''}${S.advanced ? cringCtl() : ''}${S.advanced ? `<button class="chip ${S.apsides ? 'on' : ''}" id="apobtn" aria-pressed="${!!S.apsides}" title="Show planetary aphelia, Sun apogee (mandoccas), and the apsidal gravity skeleton">Apsides</button>` : ''}${dsChips()}${S.advanced ? `<button class="chip ${S.alfonsine ? 'on' : ''}" id="alfbtn" aria-pressed="${!!S.alfonsine}" title="Show Alfonsine Tables stars and 12 classical zodiacal constellations on the wheel">Alfonsine</button>` : ''}<button type="button" class="chip ${S.legendOpen ? 'on' : ''}" data-legend aria-expanded="${!!S.legendOpen}" aria-controls="legendpanel" title="What each toggle does">Legend</button></div>${S.legendOpen ? legendHTML() : ''}`;
  let pane = '';
  try {
    pane = S.tab === 'guide' ? guidePane(L) : S.tab === 'inspect' ? inspector(L) : S.tab === 'positions' ? positions(L) : S.tab === 'aspects' ? aspectsPane(L) : S.tab === 'synastry' ? synastryPane(L) : S.tab === 'threads' ? threadsPane(L) : S.tab === 'alfonsine' ? alfonsinePane(L) : S.tab === 'timing' ? timingPane(L) : S.tab === 'jyotish' ? jyotishPane(L) : S.tab === 'yours' ? yoursPane(L) : S.tab === 'pro' ? proPane(L) : S.tab === 'world' ? worldPane(L) : readingPane(L);
  } catch (e) { pane = box('Something went wrong', `<p class="mono small">${esc(e.message)}</p>`); console.error(e); }
  app.innerHTML = `<header class="top">${headerHTML()}</header>${S.pasteOpen ? pasteHTML() : ''}${S.notesOpen && !S.redact ? notesEditorHTML() : ''}
  ${tu() ? '<div class="note tunote" role="note"><b>Birth time unknown.</b> This chart uses 12:00 local time. The rising sign, houses, Midheaven, the Moon\'s exact degree and nakshatra pada, and the fast divisional charts are unreliable without it, so the angles and houses are hidden and those charts are switched off. Press Edit to add the time.</div>' : ''}${MOB() ? layerBar() : `<nav class="layers">${group('Natal')}${group('Divisional')}${group('Timing')}${group('Relationship')}</nav>`}${controls}${flagBanner()}${MOB() && S.thrOpen ? threadsPanel() : ''}${threadsExplain()}${rectBarHTML(L)}${timing && S.tab !== 'timing' ? temporalScrubberHTML() : ''}
  <div class="grid"><div class="card wheelwrap">${chartView(L)}<div class="caption">${S.view === 'diamond' && !tu() ? 'North Indian diamond · whole sign from ' + SIGNS[Math.floor(E.norm(L.asc) / 30)] + (S.layer === 'sidereal' || LAYERS[S.layer].n ? '' : ' (tropical signs)') + ' · ' : ''}${['south', 'east'].includes(S.view) ? (S.view === 'south' ? 'South' : 'East') + ' Indian chart · fixed signs' + (tu() ? '' : ', lagna in ' + SIGNS[Math.floor(E.norm(L.asc) / 30)]) + (S.layer === 'sidereal' || LAYERS[S.layer].n ? '' : ' (tropical signs)') + ' · ' : ''}${esc(L.caption)} · <span class="muted">${esc(layerDesc(S.layer))}</span> <span class="lensbadge ${S.shakta ? 'shk' : 'cls'}" title="Deity names on this page follow the ${esc(lensName())}; the Shakta chip switches lenses">${esc(lensName())}</span></div><div class="legend"><span><span style="color:var(--gold)">━</span> conjunction</span><span><span style="color:var(--rose)">━</span> square · opposition</span><span><span style="color:var(--teal)">━</span> trine</span><span><span style="color:var(--blue)">━</span> sextile</span>${L.outer ? `<span><span style="color:var(--${S.layer === 'synastry' ? 'violet' : 'blue'})">●</span> outer ring: ${S.layer === 'draconic' ? 'natal' : S.layer === 'return' ? 'natal' : S.layer === 'synastry' && L.partner ? esc(L.partner.rec.name || 'partner') : LAYERS[S.layer].label.toLowerCase()}</span>` : ''}</div></div>
  <div class="card"><div class="tabs" role="tablist">${tabs.map(([k, v]) => `<button role="tab" data-tab="${k}" aria-selected="${S.tab === k}" class="${S.tab === k ? 'on' : ''}">${v}</button>`).join('')}</div><div class="pane">${pane}</div></div></div>
  <footer>Positions: Astronomy Engine (Don Cross), computed live in this page from the birth data you entered. Mean Lilith is the mean lunar apogee projected onto the ecliptic; true Lilith is osculating (typically within 4′ of Swiss Ephemeris, up to 11′, limited by the Moon model). Mean and true nodes; Lahiri ayanamsa; Placidus houses (whole sign near the polar circles, where Placidus is undefined). D12 and D20 deities from Brihat Parashara Hora Shastra. Alfonsine fixed-star names, anatomical placements, temperaments, and the 48 classical constellations follow the Ptolemaic / Tabulae Alfonsinae canon, mapped to accurate J2000 coordinates precessed to the birth epoch. Charts are saved in this browser only. Place search uses data from <a href="https://www.geonames.org/" rel="noopener">GeoNames</a> (CC BY 4.0).${SOURCE}</footer>`;
}
function persist() { store.set('layer', S.layer); store.set('tab', S.tab); store.set('threads', S.threads); store.set('all', S.all); store.set('lots', S_RAW.lots); store.set('apsides', S_RAW.apsides); store.set('astWheel', S_RAW.astWheel); store.set('decans', S_RAW.decans); store.set('profRing', S_RAW.profRing); store.set('antiscia', S_RAW.antiscia); store.set('alfonsine', S_RAW.alfonsine); store.set('alfSub', S.alfSub); lensSave(); dsPersist(); store.set('vargaAll', S.vargaAll); store.set('partnerId', S.partnerId); store.set('synSid', S.synSid); store.set('helio3d', S.helio3d); store.set('inner3d', S.inner3d); store.set('redact', S.redact); store.set('place', S.place); store.set('view', S.view); store.set('zoom', S.zoom); store.set('rsub', S.rsub); store.set('jsub', S.jsub); store.set('ysub', S.ysub); store.set('yNodes', S.yNodes); store.set('yLilith', S.yLilith); store.set('yOuter', S.yOuter); store.set('yAst', S.yAst); store.set('coLords', S.coLords); store.set('sbcMotion', S.sbcMotion); }
document.addEventListener('click', ev => {
  const t = ev.target.closest('[data-sbcmotion],[data-colords],[data-ytog],[data-ysub],[data-jsub],[data-view],[data-zoom],[data-station],[data-rsub],[data-alfsub],[data-alfzone],[data-layer],[data-tab],[data-thread],[data-thrtoggle],[data-layerstep],[data-tstep],[data-rectstep],[data-paranjump],[data-act],[data-key],[data-house],[data-asp],[data-natasp],[data-goto],[data-ring],[data-selback],[data-selclose],[data-dsky],#nowbtn,#allbtn,#lotsbtn,#astbtn,#decbtn,#profbtn,#antbtn,#apobtn,#alfbtn');
  if (!t) return;
  if (t.tagName === 'A') ev.preventDefault();
  if (t.dataset.act === 'import') {
    if (menuOpen()) setMenu(false, false);
    triggerImportPicker();
    return;
  }
  if (t.dataset.act === 'paste-go') {
    const ta = document.getElementById('pastetxt');
    if (ta) importText(ta.value);
    persist(); render();
    return;
  }
  const tab0 = S.tab, sel0 = S.sel;
  if (t.dataset.ysubgo) S.ysub = t.dataset.ysubgo;
  S.msg = '';
  if (t.dataset.view) S.view = t.dataset.view;
  else if (t.dataset.zoom) { const z = +t.dataset.zoom; S.zoom = z === 0 ? 1 : Math.max(1, Math.min(3, (S.zoom || 1) + z * .5)); }
  else if (t.dataset.station) { const n = +t.dataset.station; S.station = n || null; if (n) S.threads.serpent = true; }
  else if (t.dataset.rsub) S.rsub = t.dataset.rsub;
  else if (t.dataset.sbcmotion) { S.sbcMotion = !S.sbcMotion; REFOCUS = '[data-sbcmotion]'; }
  else if (t.dataset.colords) { S.coLords = t.dataset.colords; REFOCUS = '[data-colords="' + t.dataset.colords + '"]'; }
  else if (t.dataset.ytog) { const f = { nodes: 'yNodes', lilith: 'yLilith', outer: 'yOuter', ast: 'yAst' }[t.dataset.ytog]; if (f) S[f] = !S[f]; REFOCUS = '[data-ytog="' + t.dataset.ytog + '"]'; }
  else if (t.dataset.ysub) { S.ysub = t.dataset.ysub; REFOCUS = '[data-ysub="' + t.dataset.ysub + '"]'; }
  else if (t.dataset.jsub) { S.jsub = t.dataset.jsub; REFOCUS = '[data-jsub="' + t.dataset.jsub + '"]'; }
  else if (t.dataset.layer) { if (TU_OFF(t.dataset.layer)) { S.msg = 'That chart needs the birth time. Press Edit to add it.'; } else { S.layer = t.dataset.layer; S.sel = null; } }
  else if (t.dataset.tab) { S.tab = t.dataset.tab; if (S.tab !== tab0) S.back = null; REFOCUS = '[data-tab="' + t.dataset.tab + '"]'; }
  else if (t.dataset.thread) { S.threads[t.dataset.thread] = !S.threads[t.dataset.thread]; if (MOB()) REFOCUS = '[data-thread="' + t.dataset.thread + '"]'; }
  else if ('thrtoggle' in t.dataset) { S.thrOpen = !S.thrOpen; REFOCUS = '[data-thrtoggle]'; }
  else if (t.dataset.layerstep) { stepLayer(+t.dataset.layerstep); REFOCUS = '[data-layerstep="' + t.dataset.layerstep + '"]'; }
  else if (t.dataset.act) { if (t.classList.contains('menuitem')) REFOCUS = '#menubtn'; actOn(t.dataset.act); }
  else if (t.dataset.key) { S.sel = { kind: 'point', key: t.dataset.key, id: t.dataset.id }; S.tab = 'inspect'; }
  else if (t.dataset.house) { S.sel = { kind: 'house', n: +t.dataset.house }; S.tab = 'inspect'; }
  else if (t.dataset.ring) { const [k, i] = t.dataset.ring.split(':'); S.sel = { kind: k, i: +i }; S.tab = 'inspect'; }
  else if (t.dataset.asp) { S.sel = { kind: 'aspect', a: JSON.parse(t.dataset.asp) }; S.tab = 'inspect'; }
  else if (t.dataset.natasp) { const a = NATAL_ASPECTS.find(x => x.id === t.dataset.natasp); S.sel = { kind: 'aspect', a: [a.p1, a.p2, a.type] }; S.tab = 'inspect'; }
  else if (t.dataset.goto) { const [k, id] = t.dataset.goto.split(':'); S.sel = k === 'house' ? { kind: 'house', n: +id } : { kind: 'point', key: 'n:' + id, id }; S.tab = 'inspect'; if (!['tropical', 'sidereal', 'draconic'].includes(S.layer)) S.layer = 'tropical'; }
  else if ('selback' in t.dataset) { const b = S.back || { tab: 'inspect' }; S.tab = b.tab; S.sel = S.back = null; BACKY = b.y; REFOCUS = '[data-tab="' + b.tab + '"]'; }
  else if ('selclose' in t.dataset) { S.sel = S.back = null; REFOCUS = '[data-tab="inspect"]'; }
  else if (t.id === 'nowbtn') { S.date = new Date(); CACHE = {}; }
  else if (t.id === 'allbtn') { S.all = !S.all; CACHE = {}; if (MOB()) REFOCUS = '#allbtn'; }
  else if (t.id === 'lotsbtn') { S.lots = !S.lots; CACHE = {}; if (MOB()) REFOCUS = '#lotsbtn'; }
  else if (t.id === 'decbtn') { S.decans = !S.decans; if (MOB()) REFOCUS = '#decbtn'; }
  else if (t.id === 'antbtn') { S.antiscia = !S.antiscia; if (MOB()) REFOCUS = '#antbtn'; }
  else if (t.id === 'profbtn') { S.profRing = !S.profRing; if (MOB()) REFOCUS = '#profbtn'; }
  else if (t.id === 'astbtn') { S.astWheel = !S.astWheel; CACHE = {}; if (MOB()) REFOCUS = '#astbtn'; }
  else if (t.dataset.dsky) { dsToggle(t.dataset.dsky); }
  else if (t.id === 'antbtn') { S.antiscia = !S.antiscia; if (MOB()) REFOCUS = '#antbtn'; }
  else if (t.id === 'apobtn') { S.apsides = !S.apsides; CACHE = {}; if (MOB()) REFOCUS = '#apobtn'; }
  else if (t.id === 'alfbtn') { S.alfonsine = !S.alfonsine; if (S.alfonsine) S.threads.stars = true; if (MOB()) REFOCUS = '#alfbtn'; }
  else if (t.dataset.alfsub) { S.alfSub = t.dataset.alfsub; S.alfZone = 'all'; S.alfQ = ''; }
  else if (t.dataset.alfzone) { S.alfZone = t.dataset.alfzone; }
  else if (t.dataset.tstep) {
    const v = t.dataset.tstep;
    if (v === 'now') S.date = new Date();
    else if (v === 'birth' && BIRTH) S.date = new Date(BIRTH.date.getTime());
    else S.date = new Date(S.date.getTime() + parseFloat(v) * 864e5);
    CACHE = {};
  }
  else if (t.dataset.rectstep) {
    const v = t.dataset.rectstep;
    S.rectSec = v === 'zero' ? 0 : Math.max(-180, Math.min(180, (S.rectSec || 0) + parseInt(v, 10)));
    recomputeRectified();
  }
  else if (t.dataset.paranjump) {
    S.paranMin = parseFloat(t.dataset.paranjump) || 0;
    S.view = 'zenith3d'; S.play3d = false;
  }
  noteBack(sel0, tab0);
  if (t.dataset.tab || S.tab !== tab0) KEEP = '.tabs';
  else if (t.dataset.layerstep) KEEP = '[data-layerstep="' + t.dataset.layerstep + '"]';
  else if (t.dataset.layer) KEEP = '[data-layer="' + t.dataset.layer + '"]';
  persist(); render();
});
// Keyboard bridge for the click targets (table rows with class "click", SVG and div targets with role="button"): Enter or Space
// does what a click on the target does, and the arrows, Home and End walk the rows of the table focus sits in.
// It only turns the key into a click; the delegate above still does the routing.
const ROW_ATTRS = ['asp', 'natasp', 'key', 'house', 'ring']; // the action attributes those targets carry
const ROW_ACTION = ROW_ATTRS.map(k => '[data-' + k + ']').join(',');
document.addEventListener('keydown', ev => {
  if (ev.key === 'Enter' || ev.key === ' ') {
    if (ev.repeat) return; // holding the key must not re-fire the action
    if (ev.altKey || ev.ctrlKey || ev.metaKey) return; // modified keys keep their own meanings
    const t = ev.target && ev.target.closest && ev.target.closest('.click,[role="button"][tabindex]');
    if (!t || !t.matches(ROW_ACTION) || ev.target.closest('a,button,input,select,textarea')) return; // links and controls keep their own keys
    // the click re-renders the page, which drops focus: focus the same target again if the render produced it.
    // The same star can head rows in several tables, so the target is found again by its position among its matches.
    const attr = ROW_ATTRS.find(k => t.hasAttribute('data-' + k)), again = `${t.tagName.toLowerCase()}[data-${attr}="${CSS.escape(t.getAttribute('data-' + attr))}"]`;
    const nth = [...document.querySelectorAll(again)].indexOf(t);
    ev.preventDefault(); t.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); // SVG targets have no click method, so the event is dispatched
    const found = document.querySelectorAll(again), to = found[nth] || found[0];
    // A row outside the inspector opens the Inspect tab, and its table goes with the render: focus the card's Back
    // button, else its Close button, else the selected tab, which names the context.
    if (!to) { const next = document.querySelector('.pane [data-selback]') || document.querySelector('.pane [data-selclose]') || document.querySelector('[role="tab"][aria-selected="true"]'); if (next) next.focus({ preventScroll: true }); return; }
    const body = to.matches('tr.click') && to.closest('tbody');
    if (body) body.querySelectorAll('tr.click').forEach(r => r.setAttribute('tabindex', r === to ? '0' : '-1')); // the render reset the table's Tab stop to its first row
    to.focus({ preventScroll: true });
  } else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(ev.key)) {
    if (ev.altKey || ev.ctrlKey || ev.metaKey) return; // modified keys keep their own meanings
    // roving focus across a row table: the rows share one Tab stop, so the keys walk them
    const t = ev.target && ev.target.closest && ev.target.closest('tr.click');
    if (!t || ev.target.closest('a,button,input,select,textarea')) return;
    const body = t.closest('tbody'); if (!body) return;
    const rows = [...body.querySelectorAll('tr.click')], i = rows.indexOf(t);
    const to = ev.key === 'Home' ? rows[0] : ev.key === 'End' ? rows[rows.length - 1] : rows[(i + (ev.key === 'ArrowDown' ? 1 : rows.length - 1)) % rows.length]; // arrows wrap at both ends; Home and End stop at them
    if (to && to !== t) { ev.preventDefault(); t.setAttribute('tabindex', '-1'); to.setAttribute('tabindex', '0'); to.focus(); } // roving tabindex moves with focus, and the page scrolls the row into view
  }
});
document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.dataset && t.dataset.devmap != null && CUR) { const all = store.get('devmap', {}), m = all && typeof all === 'object' ? all : {}; m[CUR.id] = Object.assign({}, m[CUR.id] || {}, { [t.dataset.devmap]: t.value.trim().slice(0, 60) }); store.set('devmap', m); REFOCUS = '[data-devmap="' + t.dataset.devmap + '"]'; render(); return; }
  if (t.id === 'layersel') { if (!TU_OFF(t.value)) { S.layer = t.value; S.sel = null; persist(); REFOCUS = KEEP = '#layersel'; render(); } return; }
  if (t.id === 'chartsel') { const c = CHARTS.find(x => x.id === t.value); if (c) { S.msg = ''; loadChart(c); saveCharts(); render(); } return; }
  if (t.id === 'impfile') { const f = t.files && t.files[0]; readChartFile(f, t); return; }
  if (t.id === 'dt' && t.value) { const [d, hm] = t.value.split('T'); const [y, mo, da] = d.split('-').map(Number), [hh, mi] = hm.split(':').map(Number); S.date = zonedToUtc(y, mo, da, hh, mi, tzOf()); CACHE = {}; render(); }
  else if (t.id === 'place') { S.place = t.value; CACHE = {}; if (S.place === 'here' && !S.here && navigator.geolocation) { navigator.geolocation.getCurrentPosition(g => { S.here = { name: 'My location', lat: g.coords.latitude, lng: g.coords.longitude, tz: Intl.DateTimeFormat().resolvedOptions().timeZone }; CACHE = {}; render(); }, () => { S.place = 'birth'; render(); }); } persist(); render(); }
  else if (t.id === 'sry') { const y = parseInt(t.value, 10); if (y >= +CUR.date.slice(0, 4) && y <= +CUR.date.slice(0, 4) + 100) { S.srYear = y; CACHE = {}; render(); } }
  else if (t.id === 'partsel' || t.id === 'partselTop') { S.partnerId = t.value; CACHE = {}; persist(); render(); }
  else if (t.id === 'tscrub' || t.id === 'rectrng' || t.id === 'paranrng') { render(); }
});
