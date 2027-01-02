const TABS = [['summary', 'Summary'], ['inspect', 'Inspector'], ['positions', 'Positions'], ['aspects', 'Aspects'], ['synastry', 'Synastry'], ['threads', 'Threads'], ['alfonsine', 'Alfonsine'], ['timing', 'Timing'], ['western', 'Western'], ['jyotish', 'Jyotish'], ['yours', 'Your layer'], ['pro', 'Pro math'], ['world', 'World'], ['reading', 'Reading'], ['notime', 'No birth time'], ['library', 'Library']];
const LAYER_GROUPS = ['Natal', 'Divisional', 'Timing', 'Relationship'];
const layerOrder = () => LAYER_GROUPS.filter(g => sysOn('vedic', 'adv') || g !== 'Divisional').flatMap(g => Object.entries(LAYERS).filter(([, v]) => v.group === g).sort((a, b) => vargaRank(a[1]) - vargaRank(b[1])).map(([k]) => k)); // the arrows walk the list's own order
const visibleTabs = () => (S.advanced ? [] : [['guide', 'Start here']]).concat(TABS.filter(t => tabShown(t[0])));
// A selection made from another tab remembers that tab and the page scroll, for the card's "Back to <tab>".
function noteBack(sel0, tab0) { if (S.sel && S.sel !== sel0 && S.tab === 'inspect' && tab0 !== 'inspect') S.back = { tab: tab0, y: window.scrollY }; }
function stepLayer(d) { const en = layerOrder().filter(k => !TU_OFF(k)), i = en.indexOf(S.layer), n = en[i + d]; if (n) { S.layer = n; S.sel = null; } }
const layerOpt = k => TU_OFF(k) ? `<option value="${k}" disabled>${LAYERS[k].label} (needs time)</option>` : `<option value="${k}" ${S.layer === k ? 'selected' : ''}>${LAYERS[k].label}</option>`;
function layerBar() {
  const en = layerOrder().filter(k => !TU_OFF(k)), i = en.indexOf(S.layer);
  return `<div class="layerbar"><label for="layersel">Layer</label><div class="layerrow"><button type="button" class="chip" data-layerstep="-1" aria-label="Previous layer" ${i <= 0 ? 'disabled' : ''}>\u2039</button><select id="layersel">${LAYER_GROUPS.filter(g => sysOn('vedic', 'adv') || g !== 'Divisional').map(g => g === 'Divisional' ? vargaGroups(layerOpt) : `<optgroup label="${g}">${Object.entries(LAYERS).filter(([, v]) => v.group === g).map(([k]) => layerOpt(k)).join('')}</optgroup>`).join('')}</select><button type="button" class="chip" data-layerstep="1" aria-label="Next layer" ${i < 0 || i >= en.length - 1 ? 'disabled' : ''}>\u203A</button></div></div>`;
}
const threadOn = t => !!S.threads[t];
const THREAD_INFO = {
  lilith: 'The Black Moon, the Moon\'s far point from the Earth, in its three calculations (mean, interpolated, true), with the Sun\'s far point and the lunar nodes. It marks where the chart meets the untamed, refused and unassimilated: what will not be domesticated.',
  serpent: 'The lunar nodes, Rahu and Ketu, the points where eclipses happen, with every point caught in a gandanta knot (where a water sign tips into a fire sign) and every planet within 10° of a node. It marks the chart\'s fate line: its hungers, its karmic debts and the knots it was born tied in.',
  mother: 'The Moon (mind, body, mother) and Saturn (time, karma, limits), with the Black Moon, the Ascendant, and this chart\'s own atmakaraka (soul planet) and chart lord. Saturn passing over the Moon is sade sati in Jyotish; this thread follows the mind under the weight of time.',
  stars: 'The fixed-star layer: points within 1.5° of the fifteen Behenian stars and the tightest birth-day parans, with the nakshatras by gana (a letter on each: D Deva, M Manushya, R Rakshasa), the gandanta knots and the twenty-eight lunar mansions drawn around the wheel, both with their names. Each nakshatra is linked to the mansion on the same list index (Abhijit counted 22nd): hover one to see its counterparts. A control above the wheel counts the mansions in the tropical or the sidereal zodiac. Click a star or mansion for its card.'
};
const REL_LAYERS = ['synastry', 'composite', 'davison'];
// the one place the partner is picked: the top of a Together panel in the four places, over the wheel or in the Synastry tab in the old layout
// two charts with the same name and date are numbered here as in the chart picker
const pickLabel = () => { const all = chartLabels(CHARTS, Infinity); return c => all[CHARTS.indexOf(c)]; };
const partnerSel = others => { const p = partnerPick(), label = pickLabel(); return `<label>Partner <select id="partsel">${others.map(c => `<option value="${esc(c.id)}" ${p && c.id === p.id ? 'selected' : ''}>${esc(label(c))}</option>`).join('')}</select></label>`; };
// a composite or Davison can hold more than two: who else is in it, and a list to add from
const groupSel = others => {
  if (!['composite', 'davison'].includes(S.layer) && pinHere() !== 'world:bazitogether') return '';
  const p = partnerPick(), inn = groupRecs(), left = others.filter(c => c !== p && !inn.includes(c));
  if (!inn.length && !left.length) return '';
  const label = pickLabel();
  return `<span class="lg groupsel" role="group" aria-label="More people in this chart">${left.length && inn.length < GROUP_MAX - 2 ? `<label>Add a person <select id="groupadd"><option value="">Pick a chart…</option>${left.map(c => `<option value="${esc(c.id)}">${esc(label(c))}</option>`).join('')}</select></label>` : ''}${inn.map(c => `<button type="button" class="chip on" data-groupdel="${esc(c.id)}" aria-label="Take ${esc(label(c))} out of this chart">${esc(label(c))} ×</button>`).join('')}</span>`;
};
function d32BarHTML() {
  if (S.layer !== 'D32') return '';
  const dir = d32Dir(), exp = d32IsExp(dir), customOn = !d32Preset(dir), showCustom = customOn || D32_CUSTOM;
  const presets = D32_PRESETS.map(([, label, code]) => {
    const on = dir === code;
    const isExp = code !== D32_STD;
    return `<button type="button" class="chip ${on ? 'on' : ''}" data-d32="${code}" aria-pressed="${on}">${esc(label)}${isExp ? ' <span class="d32mini">exp.</span>' : ''}</button>`;
  }).join('');
  const switches = showCustom ? `<div class="d32grid" role="group" aria-label="D32 direction by element">${D32_ELEMS.map(([lab, i]) => {
    const cur = dir[i];
    return `<div class="d32el"><span class="d32elab">${lab}</span><div class="seg sm" role="group" aria-label="${lab} signs counting direction"><button type="button" class="${cur === 'f' ? 'on' : ''}" data-d32el="${i}:f" aria-pressed="${cur === 'f'}">Forward</button><button type="button" class="${cur === 'b' ? 'on' : ''}" data-d32el="${i}:b" aria-pressed="${cur === 'b'}">Backward</button></div></div>`;
  }).join('')}</div>` : '';
  return `<section class="d32bar${exp ? ' is-exp' : ''}" aria-label="D32 counting direction">
    <div class="d32head"><span><b>D32 version:</b> ${esc(d32Full(dir))}</span><span class="pill ${exp ? 'm d32exppill' : 's d32stdpill'}">${exp ? 'Experimental' : 'Default'}</span></div>
    <div class="d32row" role="group" aria-label="D32 counting presets">${presets}<button type="button" class="chip ${customOn ? 'on' : ''}" data-d32custom aria-pressed="${customOn}" aria-expanded="${showCustom}">Custom <span class="d32mini">exp.</span></button></div>
    ${switches}
    <p class="d32note">The eight Matrikas follow the counting direction. Saved with this chart; every setting except Standard is experimental.</p>
  </section>`;
}
function chartRender(app) {
  if (!Object.prototype.hasOwnProperty.call(LAYERS, S.layer)) S.layer = 'tropical'; // a saved name this version does not have
  if (!sysOn('vedic', 'adv') && LAYERS[S.layer].group === 'Divisional') S.layer = 'tropical';
  if (!S.advanced) { if (['zenith3d', 'orrery3d'].includes(S.view)) S.view = 'wheel'; }
  const tabs = visibleTabs();
  if (!tabs.find(t => t[0] === S.tab) && !(inPlaces() && S.tab === 'guide')) S.tab = 'inspect';
  if (inPlaces()) placeSync();
  const L = layer(), places = inPlaces(), index = findIndex();
  const group = g => `<div class="lg"><span class="lab">${g}</span>${Object.entries(LAYERS).filter(([, v]) => v.group === g).map(([k, v]) => TU_OFF(k) ? `<button class="chip off" data-layer="${k}" aria-disabled="true" title="Needs the birth time">${v.label} (needs time)</button>` : `<button class="chip ${S.layer === k ? 'on' : ''}" data-layer="${k}" aria-pressed="${S.layer === k}">${v.label}</button>`).join('')}</div>`;
  const varga = LAYERS[S.layer].group === 'Divisional'; const lagS = lagnaSign(L);
  // the divisional charts are one list, so they don't fill the page above the wheel
  const vargaSel = !sysOn('vedic', 'adv') ? '' : `<div class="lg"><label class="lab" for="varsel">Divisional</label><select id="varsel" class="${varga ? 'on' : ''}">${varga ? '' : '<option value="" selected>Pick a chart…</option>'}${vargaGroups(layerOpt)}</select></div>`;
  const relLayer = REL_LAYERS.includes(S.layer);
  // over the wheel, outside Together, the four places name the partner and lead to the picker
  const relWho = () => !places ? partnerSel(others) + groupSel(others) : QUARTER === 'together' ? '' : `<span class="tiny">With <b>${esc([partnerPick(), ...(S.layer === 'synastry' ? [] : groupRecs())].map(pickLabel()).join(' + '))}</b></span> <button type="button" class="chip" data-row="synastry#Exact Cross-Aspects" data-then="#partsel">Change partner</button>`;
  const others = CHARTS.filter(c => CUR && c.id !== CUR.id);
  const tz = tzOf();
  const relCtl = relLayer ? (others.length ? `${relWho()}<button type="button" class="chip ${S.synSid ? 'on' : ''}" data-act="toggle-synsid">${S.synSid ? 'Sidereal ' + ayWord() : 'Tropical'}</button>` : `<button type="button" class="chip on" data-act="import">Import partner .orrery.json</button>`) : '';
  // what the layer itself needs (a year, a partner) is never folded away
  const layerCtl = `${S.layer === 'return' ? `<label>Year <input type="number" id="sry" value="${S.srYear}" min="${+CUR.date.slice(0, 4)}" max="${+CUR.date.slice(0, 4) + 100}" style="width:84px"></label>` : ''}${relCtl}`;
  const controls = ctlBar(layerCtl) + ctlPanel({
    layer: () => (MOB() ? layerBar() : `<nav class="layers" aria-label="Chart layer">${group('Natal')}${vargaSel}${group('Timing')}${group('Relationship')}</nav>`) + `<div class="pinlayer">${pinStar('layer:' + S.layer, 'layer')}</div>` + rectBarHTML(L),
    date: () => `<div class="controls"><label>Date <input type="datetime-local" id="dt" value="${localInput(S.date, tz)}"></label><button class="chip" id="nowbtn">Now</button><label>Place <select id="place"><option value="birth" ${S.place === 'birth' ? 'selected' : ''}>Birthplace</option><option value="here" ${S.place === 'here' ? 'selected' : ''}>My location</option></select></label></div>${sliderInDate() ? temporalScrubberHTML() : ''}`,
    display: () => `<div class="controls"><span class="lg"><span class="lab">Threads</span>${Object.keys(THREADS).map(t => `<button class="chip thread ${t} ${S.threads[t] ? 'on' : ''}" data-thread="${t}" aria-pressed="${!!S.threads[t]}"><span class="g">${THREADS[t].glyph}</span> ${esc(R(THREADS[t].label))}</button>`).join('')}</span>${S.advanced ? overlaysBtn() : allChip()}<button type="button" class="chip fold" data-legend aria-expanded="${!!S.legendOpen}" aria-controls="legendpanel" title="What each toggle does">Legend ${S.legendOpen ? '\u25B4' : '\u25BE'}</button></div>${S.advanced && S.ovOpen ? overlaysPanel() : ''}${S.legendOpen ? legendHTML() : ''}`
  });
  let pane = '';
  try {
    pane = S.tab === 'guide' ? guidePane(L) : S.tab === 'summary' ? summaryPane(L) : S.tab === 'inspect' ? inspector(L) : S.tab === 'positions' ? positions(L) : S.tab === 'aspects' ? aspectsPane(L) : S.tab === 'synastry' ? synastryPane(L) : S.tab === 'threads' ? threadsPane(L) : S.tab === 'alfonsine' ? alfonsinePane(L) : S.tab === 'timing' ? timingPane(L) : S.tab === 'western' ? westernPane(L) : S.tab === 'jyotish' ? jyotishPane(L) : S.tab === 'yours' ? yoursPane(L) : S.tab === 'pro' ? proPane(L) : S.tab === 'world' ? worldPane(L) : S.tab === 'notime' ? notimePane() : S.tab === 'library' ? libraryPane() : readingPane(L);
    pane = withPlainTab(pane, S.tab);
    if (['inspect', 'aspects', 'threads'].includes(S.tab)) pane = cautionHTML(L.name) + pane;
    if (S.tab === 'summary') pane = standsOutSafe() + (places ? overviewTop() : '') + pane;
    if (places && QUARTER === 'together' && others.length && pinHere() !== 'reading:all') pane = `<div class="controls partnerrow">${partnerSel(others)}${groupSel(others)}</div>` + pane;
  } catch (e) { pane = box('Something went wrong', `<p class="mono small">${esc(e.message)}</p>`); console.error(e); }
  // on its own, so that a fault here leaves the panel up, and a fault in the panel leaves the warning up
  if (S.tab !== 'guide' && S.tab !== 'notime') try { pane = noonNotes() + pane; } catch (e) { console.error(e); pane = '<p class="note noonnote" role="note">The note about missing birth times could not be worked out.</p>' + pane; }
  // the old tabs keep the row of pins above the panel; a fault in it must not take the panel down. (It also notes what was opened, from inside this render.)
  if (!places) try { pane = pinRow(index) + pane; } catch (e) { console.error(e); }
  app.classList.toggle('places', places);
  app.innerHTML = `<header class="top">${headerHTML(places)}</header>${S.whatsNew ? whatsNewHTML() : ''}${S.pasteOpen ? pasteHTML() : ''}${S.notesOpen && !S.redact ? notesEditorHTML() : ''}
  ${tu() ? `<div class="note tunote" role="note"><b>Birth time unknown.</b> This chart uses 12:00 local time. The rising sign, houses, Midheaven, the Moon's exact degree and nakshatra pada, the dasha periods and the fast divisional charts are unreliable without it, so the angles, houses and dasha dates are hidden and those charts are switched off. ${places || MOB() ? 'Open the ⋯ menu and choose Edit birth data to add the time.' : 'Press Edit to add the time.'}${S.tab === 'notime' ? '' : ' <button type="button" class="chip" data-notimeopen>What holds without a birth time</button>'}</div>` : ''}${MOB() && (!places || FIND_OPEN) ? findBar() : ''}${places && !wheelAway() && !wheelFolded() ? '' : flagBanner()}
  <div class="grid${places && WIDE() ? ` wide${listFolded() ? ' folded' : ''}` : ''}${wheelAway() ? ' away' : ''}">${places && WIDE() ? listColumn(index) : ''}${wheelAway() ? '' : `<div class="card wheelwrap${CTL_OPEN ? ' ctlon' : ''}">${places && MOB() && QUARTER !== 'chart' ? wheelLine() : ''}${wheelFolded() ? '' : `${controls}${d32BarHTML()}${chartView(L)}${places ? flagBanner() : ''}<div class="caption">${S.view === 'diamond' && lagS != null ? 'North Indian diamond · whole sign from ' + SIGNS[lagS] + (S.layer === 'sidereal' || LAYERS[S.layer].n ? '' : ' (tropical signs)') + ' · ' : ''}${['south', 'east'].includes(S.view) ? (S.view === 'south' ? 'South' : 'East') + ' Indian chart · fixed signs' + (lagS == null ? '' : ', lagna in ' + SIGNS[lagS]) + (S.layer === 'sidereal' || LAYERS[S.layer].n ? '' : ' (tropical signs)') + ' · ' : ''}<span id="layercap">${esc(['diamond', 'south', 'east'].includes(S.view) && lagS != null ? captionNoLagna(L.caption) : L.caption)}</span> · <span class="muted">${esc(layerDesc(S.layer))}${vargaCaution(S.layer) ? ' ' + vargaCaution(S.layer) : ''}</span> <span class="lensbadge ${S.shakta ? 'shk' : 'cls'}" title="Deity names on this page follow the ${esc(lensName())}; the Shakta switch under Overlays (Advanced) changes the lens">${esc(lensName())}</span></div><div class="legend">${[["Conjunction", "conjunction"], ["Square", "square · opposition"], ["Trine", "trine"], ["Sextile", "sextile"]].map(([k, t]) => `<span><span style="color:${ASP_COLOR[k]}">━</span> ${t}</span>`).join("")}${L.outer ? `<span><span style="color:var(--${S.layer === 'synastry' ? 'violet' : 'blue'})">●</span> outer ring: ${S.layer === 'draconic' ? 'natal' : ['return', 'lunar'].includes(S.layer) ? 'natal' : S.layer === 'synastry' && L.partner ? esc(chartName(L.partner.rec, 'partner')) : LAYERS[S.layer].label.toLowerCase()}</span>` : ''}</div>`}</div>`}
  ${places ? `<div class="qmain">${wheelAway() ? `<div class="card wheelstrip">${wheelLine()}</div>` : ''}${WIDE() ? '' : listColumn(index)}<div class="card panel">${panelHead(index)}<div class="pane">${pane}</div></div></div></div>` : `<div class="card">${MOB() ? '' : findBar()}${sysBar()}<div class="tabs" role="tablist">${tabs.map(([k, v]) => `<button role="tab" data-tab="${k}" aria-selected="${S.tab === k}" class="${S.tab === k ? 'on' : ''}">${v}</button>`).join('')}</div><div class="pane">${pane}</div></div></div>`}
  ${chartFooter()}${places && MOB() ? quarterNav() : ''}`;
}
function persist() { store.set('group', S.group); store.set('layer', S.layer); store.set('tab', S.tab); store.set('threads', S.threads); store.set('all', S.all); store.set('lots', S_RAW.lots); store.set('apsides', S_RAW.apsides); store.set('astWheel', S_RAW.astWheel); store.set('decans', S_RAW.decans); store.set('profRing', S_RAW.profRing); store.set('antiscia', S_RAW.antiscia); store.set('alfonsine', S_RAW.alfonsine); store.set('alfSub', S.alfSub); lensSave(); dsPersist(); store.set('vargaAll', S.vargaAll); store.set('partnerId', S.partnerId); store.set('synSid', S.synSid); store.set('helio3d', S.helio3d); store.set('inner3d', S.inner3d); store.set('speed3d', S.speed3d); store.set('redact', S.redact); store.set('place', S.place); store.set('view', S.view); store.set('zoom', S.zoom); store.set('rsub', S.rsub); store.set('jsub', S.jsub); store.set('ysub', S.ysub); store.set('yNodes', S.yNodes); store.set('yLilith', S.yLilith); store.set('yOuter', S.yOuter); store.set('yAst', S.yAst); store.set('coLords', S.coLords); store.set('sbcMotion', S.sbcMotion); }
document.addEventListener('click', ev => {
  const t = ev.target.closest('[data-notimeopen],[data-groupdel],[data-sbcmotion],[data-colords],[data-ytog],[data-ysub],[data-jsub],[data-view],[data-zoom],[data-station],[data-rsub],[data-alfsub],[data-alfzone],[data-layer],[data-d32],[data-d32custom],[data-d32el],[data-tab],[data-thread],[data-ovtoggle],[data-layerstep],[data-tstep],[data-rectstep],[data-paranjump],[data-act],[data-key],[data-house],[data-asp],[data-natasp],[data-goto],[data-ring],[data-selback],[data-selclose],[data-dsky],#nowbtn,#allbtn,#lotsbtn,#astbtn,#decbtn,#profbtn,#antbtn,#apobtn,#alfbtn');
  if (!t) return;
  if (t.dataset.d32 || 'd32custom' in t.dataset || t.dataset.d32el) {
    if (t.dataset.d32) {
      D32_CUSTOM = false;
      setChartD32Dir(t.dataset.d32);
      REFOCUS = KEEP = '[data-d32="' + t.dataset.d32 + '"]';
    } else if ('d32custom' in t.dataset) {
      D32_CUSTOM = d32Preset() ? !D32_CUSTOM : true;
      REFOCUS = KEEP = '[data-d32custom]';
    } else {
      const [idx, ch] = t.dataset.d32el.split(':'), i = +idx;
      if (!Number.isInteger(i) || i < 0 || i > 3 || (ch !== 'f' && ch !== 'b')) return;
      const arr = d32Dir().split('');
      arr[i] = ch;
      D32_CUSTOM = true;
      setChartD32Dir(arr.join(''));
      REFOCUS = KEEP = '[data-d32el="' + t.dataset.d32el + '"]';
    }
    render();
    return;
  }
  if (t.tagName === 'A') ev.preventDefault();
  if ('notimeopen' in t.dataset) {
    if (inPlaces()) openFromList('notime', !ev.detail);
    else { S.tab = 'notime'; S.back = null; REFOCUS = '[data-tab="notime"]'; persist(); render(); }
    return;
  }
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
  else if (t.dataset.zoom) { const z = +t.dataset.zoom; S.zoom = z === 0 ? 1 : Math.max(1, Math.min(4, MOB() ? Math.round(S.zoom || 1) + z : (S.zoom || 1) + z * .5)); }
  else if (t.dataset.station) { const n = +t.dataset.station; S.station = n || null; if (n) S.threads.serpent = true; }
  else if (t.dataset.rsub) S.rsub = t.dataset.rsub;
  else if (t.dataset.sbcmotion) { S.sbcMotion = !S.sbcMotion; REFOCUS = '[data-sbcmotion]'; }
  else if (t.dataset.colords) { S.coLords = t.dataset.colords; REFOCUS = '[data-colords="' + t.dataset.colords + '"]'; }
  else if (t.dataset.ytog) { const f = { nodes: 'yNodes', lilith: 'yLilith', outer: 'yOuter', ast: 'yAst' }[t.dataset.ytog]; if (f) S[f] = !S[f]; REFOCUS = '[data-ytog="' + t.dataset.ytog + '"]'; }
  else if (t.dataset.ysub) { S.ysub = t.dataset.ysub; REFOCUS = '[data-ysub="' + t.dataset.ysub + '"]'; }
  else if (t.dataset.jsub) { S.jsub = t.dataset.jsub; REFOCUS = '[data-jsub="' + t.dataset.jsub + '"]'; }
  else if (t.dataset.layer) { if (TU_OFF(t.dataset.layer)) { S.msg = 'That chart needs the birth time. Press Edit to add it.'; } else { S.layer = t.dataset.layer; S.sel = null; } }
  else if (t.dataset.tab) { S.tab = t.dataset.tab; if (S.tab !== tab0) S.back = null; REFOCUS = '[data-tab="' + t.dataset.tab + '"]'; const q = sysOfTab(S.tab); if (q && !sysOn(...q)) { sysNeed(...q); S.msg = `${SYSTEMS[q[0]].label} is turned on, to open this.`; } }
  else if (t.dataset.thread) { S.threads[t.dataset.thread] = !S.threads[t.dataset.thread]; REFOCUS = '[data-thread="' + t.dataset.thread + '"]'; }
  else if ('ovtoggle' in t.dataset) { S.ovOpen = !S.ovOpen; REFOCUS = '[data-ovtoggle]'; }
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
  else if (t.id === 'allbtn') { S.all = !S.all; CACHE = {}; REFOCUS ='#allbtn'; }
  else if (t.id === 'lotsbtn') { S.lots = !S.lots; CACHE = {}; REFOCUS ='#lotsbtn'; }
  else if (t.id === 'decbtn') { S.decans = !S.decans; REFOCUS ='#decbtn'; }
  else if (t.id === 'antbtn') { S.antiscia = !S.antiscia; REFOCUS ='#antbtn'; }
  else if (t.id === 'profbtn') { S.profRing = !S.profRing; REFOCUS ='#profbtn'; }
  else if (t.id === 'astbtn') { S.astWheel = !S.astWheel; CACHE = {}; REFOCUS ='#astbtn'; }
  else if (t.dataset.dsky) { dsToggle(t.dataset.dsky); }
  else if (t.id === 'apobtn') { S.apsides = !S.apsides; CACHE = {}; REFOCUS ='#apobtn'; }
  else if (t.id === 'alfbtn') { S.alfonsine = !S.alfonsine; if (S.alfonsine) S.threads.stars = true; REFOCUS ='#alfbtn'; }
  else if (t.dataset.alfsub) { S.alfSub = t.dataset.alfsub; S.alfZone = ''; S.alfQ = ''; }
  else if (t.dataset.groupdel) { S.group = groupRecs().map(c => c.id).filter(x => x !== t.dataset.groupdel); CACHE = {}; REFOCUS = KEEP = '#groupadd'; }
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
    const log = document.getElementById('palog'); PA_TOP = log ? log.scrollTop : null;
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
const ROW_ATTRS = ['asp', 'natasp', 'key', 'house', 'ring', 'paranjump', 'ephdate']; // the action attributes those targets carry
const ROW_ACTION = ROW_ATTRS.map(k => '[data-' + k + ']').join(',');
const keyTarget = ev => {
  const t = ev.target && ev.target.closest && ev.target.closest('.click,[role="button"][tabindex]');
  return t && t.matches(ROW_ACTION) && !ev.target.closest('a,button,input,select,textarea') ? t : null; // links and controls keep their own keys
};
const PANE_HEADS = '.pane h3,.pane h4'; // the headings that name a part of the pane; the h5 inside a Method note names none
// the heading an element sits under in the pane, '' outside it
const headOf = (el, heads) => { let last = ''; for (const h of heads) { if (!(h.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING)) break; last = h.textContent; } return last; };
// matches (in document order) sitting under heading `want` in the pane, in a single pass over headings and matches
function underHead(list, want, heads) {
  let i = 0, last = '';
  return list.filter(el => {
    while (i < heads.length && (heads[i].compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING)) last = heads[i++].textContent;
    return last === want;
  });
}
function keyActivate(t) {
  // the click re-renders the page, which drops focus: focus the same target again if the render produced it.
  // The same star can head rows in several tables, so the target is found again by its position among its matches
  // under the same heading, and only then among all of them.
  const attr = ROW_ATTRS.find(k => t.hasAttribute('data-' + k)), again = `${t.tagName.toLowerCase()}[data-${attr}="${CSS.escape(t.getAttribute('data-' + attr))}"]`;
  const all = () => [...document.querySelectorAll(again)], headsNow = () => document.querySelectorAll(PANE_HEADS);
  const h0 = headsNow(), head = headOf(t, h0), was = all(), nth = was.indexOf(t), nthUnder = underHead(was, head, h0).indexOf(t);
  t.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); // SVG targets have no click method, so the event is dispatched
  const found = all(), to = underHead(found, head, headsNow())[nthUnder] || found[nth] || found[0];
  // A row outside the inspector opens the Inspect tab, and its table goes with the render: focus the card's Back
  // button, else its Close button, else the selected tab, which names the context.
  if (!to) { const next = document.querySelector('.pane [data-selback]') || document.querySelector('.pane [data-selclose]') || document.querySelector('[role="tab"][aria-selected="true"]'); if (next) next.focus({ preventScroll: true }); return; }
  const body = to.matches('tr.click') && to.closest('tbody');
  if (body) body.querySelectorAll('tr.click').forEach(r => r.setAttribute('tabindex', r === to ? '0' : '-1')); // the render reset the table's Tab stop to its first row
  if (to.matches('.ephmark')) to.parentNode.querySelectorAll('.ephmark').forEach(r => r.setAttribute('tabindex', r === to ? '0' : '-1')); // and the ephemeris marks' to the first of the day
  to.focus({ preventScroll: true });
}
// Space acts when it is let go, as on a native button, so moving focus away first cancels it; Enter acts at once
let SPACE_ON = null;
document.addEventListener('keyup', ev => { if (ev.key !== ' ') return; const t = SPACE_ON; SPACE_ON = null; if (t && t.isConnected && keyTarget(ev) === t) keyActivate(t); });
document.addEventListener('keydown', ev => {
  if (ev.key === 'Enter' || ev.key === ' ') {
    const t = keyTarget(ev);
    if (t && !(ev.altKey || ev.ctrlKey || ev.metaKey)) ev.preventDefault(); // also while the key is held: Space must not scroll the page
    if (ev.repeat) return; // holding the key must not re-fire the action
    if (ev.altKey || ev.ctrlKey || ev.metaKey) return; // modified keys keep their own meanings
    if (!t) return;
    if (ev.key === ' ') SPACE_ON = t; else keyActivate(t);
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
  if (t.id === 'speed3d') { S.speed3d = { ...S.speed3d, [t.dataset.kind]: +t.value }; persist(); return; } // a running motion reads it on its next frame
  if (t.dataset && t.dataset.devmap != null && CUR) { const all = store.get('devmap', {}), m = all && typeof all === 'object' ? all : {}; m[CUR.id] = Object.assign({}, m[CUR.id] || {}, { [t.dataset.devmap]: t.value.trim().slice(0, 60) }); store.set('devmap', m); REFOCUS = '[data-devmap="' + t.dataset.devmap + '"]'; render(); return; }
  if (t.id === 'layersel' || t.id === 'varsel') { if (LAYERS[t.value] && !TU_OFF(t.value)) { S.layer = t.value; S.sel = null; persist(); REFOCUS = KEEP = '#' + t.id; render(); } return; }
  if (t.id === 'chartsel') { const c = CHARTS.find(x => x.id === t.value); if (c) { S.msg = ''; loadChart(c); render(); } return; }
  if (t.id === 'impfile') { const f = t.files && t.files[0]; readChartFile(f, t); return; }
  if (t.id === 'dt' && t.value) { const [d, hm] = t.value.split('T'); const [y, mo, da] = d.split('-').map(Number), [hh, mi] = hm.split(':').map(Number); S.date = zonedToUtc(y, mo, da, hh, mi, tzOf()); CACHE = {}; render(); }
  else if (t.id === 'place') { S.place = t.value; CACHE = {}; if (S.place === 'here' && !S.here && navigator.geolocation) { navigator.geolocation.getCurrentPosition(g => { S.here = { name: 'My location', lat: g.coords.latitude, lng: g.coords.longitude, tz: Intl.DateTimeFormat().resolvedOptions().timeZone }; CACHE = {}; render(); }, () => { S.place = 'birth'; render(); }); } persist(); render(); }
  else if (t.id === 'sry') { const y = parseInt(t.value, 10); if (y >= +CUR.date.slice(0, 4) && y <= +CUR.date.slice(0, 4) + 100) { S.srYear = y; CACHE = {}; render(); } }
  else if (t.id === 'partsel') { S.partnerId = t.value; CACHE = {}; persist(); REFOCUS = KEEP = '#partsel'; render(); }
  else if (t.id === 'groupadd') { if (t.value) { S.group = groupRecs().map(c => c.id).concat(t.value); CACHE = {}; persist(); REFOCUS = KEEP = document.querySelector('#groupadd option:nth-child(3)') && S.group.length < GROUP_MAX - 2 ? '#groupadd' : '[data-groupdel]'; render(); } }
  else if (t.id === 'tscrub' || t.id === 'rectrng' || t.id === 'paranrng') { render(); }
});
