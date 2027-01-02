// ---------- every tool of the page in one list: Find searches it, and the Library shows it ----------
// A row is [where, name, plain line, words for Find, needs]. A new tool gets a row here; WHERE-THINGS-GO.md says how to choose its place.
// where: 'tab', 'tab:panel', or either with '#Heading' for a tool inside a longer panel (the start of its heading, without a number).
// name and line may be left out for a panel: they are its own name and its line in plain-words.js.
// needs: what a part needs beyond its panel. 'adv' is the switch at the top; [system, level] is that system.
const V_ADV = ['vedic', 'adv'], W_ADV = ['west', 'adv'];
const TOOL_ROWS = [
  ['Chart', 'Basics', [
    ['summary'], ['inspect'], ['positions'], ['aspects'], ['threads'],
    ['reading:plain', 'Reading: in plain words', 'Tells the whole chart as a short reading, said the way a person would say it.'],
    ['reading:chart', 'Reading: this chart', 'Puts the chart into sentences.'],
    ['reading:chart#AI reading', 'AI reading', 'Sends the chart to an AI service with your own key, and shows what it writes.', 'claude openai gemini key', 'adv'],
    ['notime', 'What holds without a birth time', 'Shows what stays true all day without a birth time, what changes during the day, and what needs a time.', 'untimed unknown holds without birth time']]],
  ['Chart', 'Western', [
    ['western:wxdign'], ['western:wxcond'], ['western:wxpoint'], ['pro:lots'], ['pro:mid'], ['pro:dial'], ['pro:harm'], ['pro:ast'],
    ['positions#Before birth', 'Before birth', 'Gives the last new or full moon and the last eclipses before the birth.', 'syzygy prenatal eclipse saros'],
    ['western:wxdeg'], ['western:wxport'], ['western:wxhelio'], ['western:wxtrip'], ['western:wxdoors'],
    ['western:wxstar'], ['pro:parans'],
    ['alfonsine:hits', 'Alfonsine star hits', 'Shows which fixed stars stand beside the planets, from the star list of King Alfonso.'],
    ['alfonsine:parans', 'Birth-day star parans', 'Shows which stars crossed the horizon or stood overhead on the day of birth.', 'alfonsine zenith culminating'],
    ['alfonsine:stars', 'Alfonsine star catalogue', 'Lists the fixed stars, with the nature each was given.', 'catalog'],
    ['alfonsine:consts', 'The 48 constellations', 'Lists the old constellations and the stars in each.'], ['pro:acg'], ['western:wxlocal']]],
  ['Chart', 'Vedic', [
    ['jyotish:panchanga'], ['jyotish:adhana'], ['jyotish:junction'], ['jyotish:karma'], ['jyotish:starmyths'], ['jyotish:yogas'], ['jyotish:doshas'], ['jyotish:shadbala'], ['jyotish:ashtaka'], ['jyotish:sudarsana'], ['jyotish:natures'], ['jyotish:argala'], ['jyotish:arudha'], ['jyotish:joined'], ['jyotish:avastha'], ['jyotish:curses'], ['jyotish:loka'],
    ['jyotish:points'], ['jyotish:sahams'], ['jyotish:release'], ['jyotish:hold'], ['jyotish:bhrigu'], ['jyotish:badhaka'], ['jyotish:pushkara'], ['jyotish:sbc'], ['jyotish:kota'], ['jyotish:trident'], ['jyotish:directions'], ['jyotish:chakra'], ['jyotish:vpair'], ['jyotish:cooc'], ['jyotish:ayanamsa'], ['jyotish:tally']]],
  ['Chart', 'World', [
    ['world:hebrew'], ['world:bazi'], ['world:bazi#Da Yun', 'Da Yun: the luck pillars', 'Gives the ten-year chapters of a BaZi chart.', 'chinese four pillars'], ['world:ziwei'], ['world:tibet'], ['world:maya'], ['world:persia'],
    ['world:persia#The victor of the chart', 'The victor of the chart', 'Finds the planet with the most say in the chart, by the Persian count.', 'almuten figuris'],
    ['world:persia#The great conjunctions', 'The great conjunctions', 'Gives the meetings of Jupiter and Saturn around the birth.', 'persian'],
    ['world:babylon'], ['world:manazil'], ['world:xiu'], ['world:egdecans'], ['world:mulapin'], ['world:ziqpu'],
    ['world:scrolls'], ['world:solomon'], ['world:goetia'], ['world:mandaean'], ['world:mahabote'], ['world:ninestar']]],
  ['Chart', 'Your layer', [['yours:gana'], ['yours:knots'], ['yours:ishta'], ['yours:qliph'], ['yours:chakras'], ['yours:gates']]],
  ['Timing', 'Now', [
    ['timing:now#The sky', 'The sky on the date', 'Gives the Moon, the day ruler and the planetary hour for the chosen date.', 'phase sunrise sunset now'],
    ['timing:now#Time lords', 'Time lords on one line', 'Draws every period system on one line, so you can see where they turn together.', 'timeline all period systems now', W_ADV],
    ['timing:now#Next changes', 'Next changes', 'Lists the next dates on which a period begins, in every system.', 'time lords upcoming', W_ADV]]],
  ['Timing', 'Western periods', [
    ['timing:wperiods#Annual', 'Annual & monthly profections', 'Moves the rising sign one house for each year of life, and names the lord of the year.', 'profected time lord'],
    ['timing:wperiods#Zodiacal Releasing', 'Zodiacal Releasing', 'Divides life into chapters by sign, from the Lot of Fortune or Spirit.', 'valens peak loosing of the bond time lords'],
    ['timing:wperiods#Persian Firdaria', 'Persian Firdaria', 'Gives each planet a run of years in a fixed order, 75 in all.', 'firdar time lords'],
    ['western:wxdec'], ['western:wxbound'], ['western:wxbalb'], ['western:wxhuber'],
    ['timing:wperiods#Hyleg', 'Hyleg & kadkhuda', 'The old arithmetic for a length of life, shown as arithmetic and not as a forecast.', 'alcocoden giver of life length of life']]],
  ['Timing', 'Vedic periods', [
    ['timing:periods#Vimshottari', 'Vimshottari dasha', 'Divides life into chapters by planet, from the Moon\'s birth star. The one most used.', 'mahadasha antardasha tree'],
    ['timing:periods#Yogini', 'Yogini dasha', 'Eight yoginis take turns, in a round of 36 years.', 'more vedic periods', V_ADV],
    ['timing:periods#Jaimini Chara', 'Chara dasha', 'Gives each sign a chapter of life, by Jaimini\'s count.', 'jaimini more vedic periods', V_ADV],
    ['jyotish:kalachakra', 'Kalachakra dasha'], ['jyotish:dashas'],
    ['jyotish:varsha#Mudda', 'Mudda dasha', 'Fits the round of Vimshottari into one year.', 'varshaphal annual'], ['jyotish:ayurdaya']]],
  ['Timing', 'Transits and progressions', [
    ['western:wxdates'], ['western:wxmoon'], ['western:wxprog'], ['western:wxarc'], ['western:wxconv'], ['western:wxquot'], ['pro:primary'],
    ['timing:slow#Graphical ephemeris', 'Graphical ephemeris', 'Draws the slow planets as lines across the months ahead.', 'retrograde loops slow sky'],
    ['jyotish:saturn'], ['jyotish:kakshya'], ['yours:flags'], ['yours:eclipses']]],
  ['Timing', 'Years and returns', [['pro:returns'], ['western:wxkin'], ['western:wxvenus'], ['yours:bmclock'], ['jyotish:varsha'], ['jyotish:tithipravesha'], ['jyotish:tripataki'], ['world:baziyear']]],
  ['Timing', 'Moon and hours', [
    ['timing:moon#Planetary hours', 'Planetary hours', 'Shows which planet rules each hour of the day.', 'chaldean day ruler'],
    ['timing:moon#A month of the Moon', 'A month of the Moon', 'Shows the Moon\'s phase and sign for each day of a month, and when she is void of course.', 'calendar void of course'],
    ['timing:moon#Almanac', 'Almanac', 'Lists what the sky does in a month or a year: phases, eclipses, sign changes, planets that turn and their angles.', 'calendar ephemeris events ingress station retrograde equinox solstice ekadashi shivaratri ics'],
    ['jyotish:pakshi']]],
  ['Timing', 'Choose or ask', [
    ['timing:moon#Muhurta', 'Muhurta: choosing a night', 'Compares the coming nights with this chart\'s birth star and Moon sign.', 'tara bala chandrabala choosing a day', ['vedic', 'simple']],
    ['western:wxelect'], ['western:wxhor'], ['jyotish:prashna']]],
  ['Together', 'The pair', [
    ['synastry'],
    ['synastry#Soul, Karaka', 'Soul planets and gana of two charts', 'Compares the two soul planets, the partner planets and the clans of the stars.', 'atmakaraka darakaraka'],
    ['synastry#Black Moon', 'Black Moon and nodes between two charts', 'Lists where Lilith and the nodes of one chart touch the other.', 'locks rahu ketu'],
    ['synastry#Exact Cross-Aspects', 'Cross-aspects', 'Lists every angle between the planets of the two charts, closest first.', 'synastry orbs']]],
  ['Together', 'Vedic matching', [
    ['synastry#Kuta matching', 'Kuta matching', 'Compares two birth Moons by the old points, in three ways.', 'koota ashtakoota guna milan porutham 36 points marriage', ['vedic', 'simple']],
    ['synastry#Kuja', 'Kuja (Manglik) of two charts', 'Shows whether Mars troubles one chart, both or neither.', 'mars dosha marriage', ['vedic', 'simple']],
    ['synastry#Yoni koota', 'Yoni koota', 'Compares the animals of the two birth stars.', 'kuta', ['vedic', 'simple']]]],
  ['Together', 'Chinese pillars', [['world:bazitogether']]],
  ['Together', 'Across all charts', [['reading:all', 'Reading: across all charts', 'Follows each point through every kind of chart of this person.', 'synthesis', 'adv']]],
  ['Settings', 'For the whole page', [
    ['positions#True or mean node', 'True or mean node', 'Chooses how the lunar nodes are reckoned, on every panel.', 'rahu ketu'],
    ['positions#Zodiac and houses', 'Zodiac and houses', 'Chooses the house system and where the sidereal zodiac starts, on every panel.', 'ayanamsa placidus whole sign koch'],
    ['aspects#Orbs', 'Orbs', 'Chooses how close an angle must be to count, and whether the small ones are shown.', 'minor aspects']]]
];
// the button that opens a panel inside a tab
const SUB_ATTR = { jyotish: ['data-jsub', '', () => JY_SUBS], yours: ['data-ysub', '', () => YL_SUBS], world: ['data-wsub', '', () => WS_SUBS], western: ['data-v5', 'wxSub:', () => WX_SUBS], pro: ['data-pro', 'sub:', () => PRO_SUBS], alfonsine: ['data-alfsub', ''], reading: ['data-rsub', ''], timing: ['data-tgroup', ''] };
function toolEntry([where, name, line, words, need], place, head) {
  const [at, part] = where.split('#'), [tab, sub] = at.split(':'), A = SUB_ATTR[tab], q = !sub ? null : A[2] && A[2]().find(x => x[0] === sub);
  const n = need || (tab === 'timing' ? TIMING_NEED[sub] : sub ? subNeed(tab, sub) : sysOfTab(tab)), tabName = TABS.find(t => t[0] === tab)[1], p = line || PLAIN[sub] || PLAIN_TAB[tab];
  return { id: where, label: name || (q ? q[1] : tabName), line: p, place, head, where: tab === 'timing' ? 'Timing · ' + TIMING_GROUPS.find(t => t[0] === sub)[1] : sub || part ? tabName : 'Tab', kw: [words, FIND_TOPICS[sub || (part ? '' : tab)]].join(' '),
    go: [['data-tab', tab]].concat(sub ? [[A[0], A[1] + sub]] : [], part ? [['part', part]] : []), adv: n === 'adv', sys: n === 'adv' ? null : n };
}
const toolList = () => TOOL_ROWS.flatMap(([place, head, L]) => L.map(r => toolEntry(r, place, head)));
const dashaList = () => dxGroups().flatMap(([g, O]) => Object.keys(O).map(k => ({ id: 'dasha:' + k, label: O[k][0] + ' dasha', line: O === DX_STAR ? 'Opens for some charts only: ' + O[k][1].replace(/^(The|A) /, x => x.toLowerCase()) : O[k][1][0].toUpperCase() + O[k][1].slice(1) + '.', place: 'Timing', head: 'Vedic periods', group: g, where: 'Jyotish · More dashas', kw: g, go: [['data-tab', 'jyotish'], ['data-jsub', 'dashas'], ['dasha', k]], adv: false, sys: V_ADV })));

// ---------- the Library: the same list, with its plain lines ----------
let LIB = Object.assign({ by: 'tradition', open: ['Shared', 'Chart: Basics'] }, store.get('library', null)), LIB_Q = '';
if (!['tradition', 'purpose'].includes(LIB.by)) LIB.by = 'tradition'; if (!Array.isArray(LIB.open)) LIB.open = [];
const libRow = e => { const on = findTurnsOn(e); return `<li class="librow"><button type="button" class="linkbtn" data-lib="${esc(e.id)}">${esc(e.label)}</button> <span class="libtag">${LIB.by === 'purpose' ? e.sys ? SYSTEMS[e.sys[0]].label : 'Shared' : e.place}${e.adv || (e.sys && e.sys[1] === 'adv') ? ' · Advanced' : ''}</span><br><span class="small muted">${esc(e.line)}${on ? ` <i>${on.replace(/^ · (.)/, (m, c) => c.toUpperCase())}.</i>` : ''}</span></li>`; };
function libLists() {
  const all = toolList(), D = dashaList(), toks = LIB_Q.toLowerCase().split(/\s+/).filter(Boolean), hit = e => toks.every(t => (findWords(e) + ' ' + e.line.toLowerCase()).includes(t));
  const groups = LIB.by === 'purpose' ? TOOL_ROWS.map(([p, h]) => [p + ': ' + h, all.filter(e => e.place === p && e.head === h)]) : [['Shared', all.filter(e => !e.sys)]].concat(Object.keys(SYSTEMS).map(k => [SYSTEMS[k].label, all.filter(e => e.sys && e.sys[0] === k), k]));
  const fold = (name, n, body, note = '') => `<details class="libgroup" data-libgroup="${esc(name)}" ${toks.length || LIB.open.includes(name) ? 'open' : ''}><summary><b>${esc(name)}</b> <span class="muted">· ${n}${note}</span></summary>${body}</details>`;
  const out = groups.map(([name, L, k]) => {
    const rows = L.filter(hit), dx = L.some(e => e.id === 'jyotish:dashas') ? D.filter(hit) : []; if (!rows.length && !dx.length) return '';
    const dashas = dx.length ? fold(`${name === 'Vedic' ? '' : 'Timing: '}More dashas, one by one`, dx.length, `<ul class="liblist">${dx.map(libRow).join('')}</ul>`) : '';
    const on = k && !sysOn(k) ? `<p class="small">${esc(SYSTEMS[k].what)}. <button type="button" class="chip" data-libsys="${k}">Turn on ${SYSTEMS[k].label}</button></p>` : '';
    return fold(name, rows.length, `${on}<ul class="liblist">${rows.map(libRow).join('')}</ul>${dashas}`, (dx.length ? `, and ${dx.length} dashas` : '') + (k && !sysOn(k) ? ' · off' : ''));
  }).join('');
  return out || '<p class="muted">Nothing found. Try a topic word such as dasha, nakshatra, eclipse, mansions or tarot.</p>';
}
function libraryPane() {
  const by = (k, t) => `<button type="button" class="chip ${LIB.by === k ? 'on' : ''}" data-libby="${k}" aria-pressed="${LIB.by === k}">${t}</button>`;
  return box('Library', `${inPlaces() ? '' : `<p class="wnlib"><button type="button" class="chip" data-whatsnew>What's new</button></p>`}<div class="controls"><label class="sr" for="libq">Show only the tools that match</label><input type="search" id="libq" value="${esc(LIB_Q)}" placeholder="Type a name or a topic" autocomplete="off"><span class="lg" role="group" aria-label="Sort the list">${by('tradition', 'By tradition')}${by('purpose', 'By purpose')}</span></div><div id="liblists">${libLists()}</div><p class="tiny muted">The drawings and marks of the wheel are under its own three buttons, Layer, Date and Display. Find lists them too.</p>`);
}
document.addEventListener('input', ev => { if (ev.target.id === 'libq') { LIB_Q = ev.target.value; document.getElementById('liblists').innerHTML = libLists(); } });
// a fold that the reader opens or closes is remembered, at the press itself (its toggle event comes later, and is lost if the page has moved on); one opened by a search is not
document.addEventListener('click', ev => { const d = ev.target.closest && ev.target.closest('.libgroup > summary')?.parentElement; if (!d || LIB_Q.trim()) return; const n = d.dataset.libgroup; LIB.open = LIB.open.filter(x => x !== n).concat(d.open ? [] : n); store.set('library', LIB); });
document.addEventListener('click', ev => {
  const t = ev.target.closest && ev.target.closest('[data-lib],[data-libby],[data-libsys]'); if (!t) return;
  if (t.dataset.libby) { LIB.by = t.dataset.libby; store.set('library', LIB); REFOCUS = KEEP = `[data-libby="${LIB.by}"]`; render(); }
  else if (t.dataset.libsys) { const k = t.dataset.libsys; sysSet(k, 'simple'); REFOCUS = KEEP = `[data-libgroup="${SYSTEMS[k].label}"] > summary`; render(); }
  else findGo(toolList().concat(dashaList()).find(e => e.id === t.dataset.lib));
});
