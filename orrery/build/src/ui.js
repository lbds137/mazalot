<script>(function () {
'use strict';
const C = window.CONTENT, E = window.Chart;
// ---------- storage ----------
const store = { get(k, d) { try { const v = localStorage.getItem('orrery.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('orrery.' + k, JSON.stringify(v)); } catch (e) { } } };
// ---------- state ----------
const S = {
  layer: store.get('layer', 'tropical'), tab: store.get('tab', 'inspect'),
  threads: Object.assign({ lilith: false, serpent: false, mother: false, stars: false }, store.get('threads', {})),
  all: store.get('all', false), place: store.get('place', 'birth'), here: null,
  date: null, srYear: null, sel: null,
  view: store.get('view', 'wheel'), zoom: store.get('zoom', 1), station: null, rsub: store.get('rsub', 'chart'),
  form: null, msg: ''
};
const R = x => x;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// ---------- constants ----------
const SIGNS = E.SIGNS, SG = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];
const ELEM = ['fire', 'earth', 'air', 'water'];
const GLYPH = { sun: '☉', moon: '☽', mercury: '☿', venus: '♀', mars: '♂', jupiter: '♃', saturn: '♄', uranus: '♅', neptune: '♆', pluto: '♇', chiron: '⚷', lilith_mean: '⚸', lilith_interp: '⚸', lilith_true: '⚸', lilith_ast: '⚸', node_mean: '☊', node_true: '☊', snode_mean: '☋', snode_true: '☋', asc: 'AC', mc: 'MC', apo_sun: '☉', apo_mercury: '☿', apo_venus: '♀', apo_mars: '♂', apo_jupiter: '♃', apo_saturn: '♄', apo_uranus: '♅', apo_neptune: '♆', apo_pluto: '♇' };
const SUB = { lilith_interp: 'i', lilith_true: 't', lilith_ast: 'a', node_mean: 'm', snode_mean: 'm', apo_sun: 'apo', apo_mercury: 'apo', apo_venus: 'apo', apo_mars: 'apo', apo_jupiter: 'apo', apo_saturn: 'apo', apo_uranus: 'apo', apo_neptune: 'apo', apo_pluto: 'apo' };
const ENGINE_ID = { Sun: 'sun', Moon: 'moon', Mercury: 'mercury', Venus: 'venus', Mars: 'mars', Jupiter: 'jupiter', Saturn: 'saturn', Uranus: 'uranus', Neptune: 'neptune', Pluto: 'pluto', 'North Node': 'node_true', 'Mean Node': 'node_mean', 'South Node': 'snode_true', Lilith: 'lilith_mean', 'True Lilith': 'lilith_true', Ascendant: 'asc', Midheaven: 'mc' };
const ID_NAME = {}; for (const k in ENGINE_ID) ID_NAME[ENGINE_ID[k]] = k;
const BASE = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'lilith_mean', 'node_true', 'snode_true', 'asc', 'mc'];
const EXTRA = ['lilith_true', 'node_mean', 'snode_mean'];
const VEDIC = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'node_true', 'snode_true', 'asc', 'lilith_mean', 'lilith_true', 'uranus', 'neptune', 'pluto', 'mc'];
const THREADS = {
  lilith: { label: 'Lilith', glyph: '⚸', ids: ['lilith_mean', 'lilith_true', 'node_true', 'snode_true', 'node_mean', 'snode_mean'] },
  serpent: { label: 'The Serpent', glyph: '☊', ids: ['node_true', 'snode_true', 'node_mean', 'snode_mean', 'asc', 'saturn', 'uranus', 'jupiter'] },
  mother: { label: 'Saturn & the Moon', glyph: '♄', ids: ['moon', 'saturn', 'lilith_mean', 'asc'] },
  stars: { label: 'Stars & mansions', glyph: '✶', ids: ['moon', 'mercury', 'venus', 'saturn', 'uranus', 'asc'] }
};

// ---------- the loaded chart: everything below derives from it ----------
let BIRTH = null, PLACES = {}, NAT = {}, NAT_CUSPS = [], DRAC_CUSPS = [], SID_ASC = 0, natalChart = null, DASHA = [], NATAL_ASPECTS = [], DRAC_CROSS = [], BEHEN_NOW = [], STAR_HITS = [], CUR = null;
let CHARTS = [];
const NOTE_ALIAS = { lilith_mean: 'lilith', asc: 'ascendant', mc: 'midheaven', node_true: 'north_node', snode_true: 'south_node', lilith_true: 'true_lilith', node_mean: 'mean_node', snode_mean: 'mean_south_node' };
const noteOf = key => { const n = CUR && CUR.notes; const v = n && Object.prototype.hasOwnProperty.call(n, key) ? n[key] : ''; return typeof v === 'string' ? v : ''; };
const pointNote = id => noteOf(id) || (NOTE_ALIAS[id] ? noteOf(NOTE_ALIAS[id]) : '');
const noteHTML = t => t ? `<p class="note" style="white-space:pre-line">${esc(t)}</p>` : '';
const NO_NOTES = '<p class="empty">No notes for this chart.</p>';
const orbSec = o => { const t = Math.round(o * 3600), p = n => String(n).padStart(2, '0'); return `${Math.floor(t / 3600)}°${p(Math.floor(t % 3600 / 60))}′${p(t % 60)}″`; };
const tu = () => !!(CUR && CUR.time == null); // birth time unknown: 12:00 local is used and time-sensitive parts are hidden
const TU_OFF = k => tu() && (k === 'return' || (LAYERS[k] && LAYERS[k].n >= 10)); // layers that need an exact birth time
function utcOf(rec) { const [y, mo, d] = rec.date.split('-').map(Number), [h, mi] = (rec.time || '12:00').split(':').map(Number); return zonedToUtc(y, mo, d, h, mi, rec.tz); }
function buildAspects() {
  const ids = BASE.concat(EXTRA).filter(id => NAT[id] && !['snode_true', 'snode_mean'].includes(id) && !(tu() && ['asc', 'mc'].includes(id))), out = [];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    const a = ids[i], b = ids[j];
    if (a.includes('node') && b.includes('node')) continue;
    if (a.startsWith('lilith') && b.startsWith('lilith')) continue;
    if (['asc', 'mc'].includes(a) && ['asc', 'mc'].includes(b)) continue;
    const lum = ['sun', 'moon'].includes(a) || ['sun', 'moon'].includes(b);
    const x = E.aspect(NAT[a].trop, NAT[b].trop, lum ? 8 : 6);
    if (x) out.push({ id: 'a' + out.length, p1: a, p2: b, type: x.type, glyph: x.glyph, deg: x.exact, orb: orbSec(x.orb), orbVal: x.orb, desc: '' });
  }
  out.sort((p, q) => p.orbVal - q.orbVal); out.forEach((a, i) => { a.id = 'a' + i; });
  return out;
}
function buildCrossings() {
  const ids = BASE.concat(EXTRA).filter(id => NAT[id] && !['snode_true', 'snode_mean'].includes(id) && !(tu() && ['asc', 'mc'].includes(id))), out = [];
  for (const d of ids) for (const n of ids) {
    if (d === n || (d.includes('node') && n.includes('node'))) continue;
    const x = E.aspect(NAT[d].drac, NAT[n].trop, 1);
    if (x) out.push({ drac: d, natal: n, type: x.type, glyph: x.glyph, orb: orbSec(x.orb), orbVal: x.orb, desc: '' });
  }
  return out.sort((p, q) => p.orbVal - q.orbVal);
}
function computeStars() {
  BEHEN_NOW = BEHEN.map(([n, l]) => [n, E.norm(l + (BIRTH.date.getUTCFullYear() - 2000) * 50.29 / 3600)]);
  STAR_HITS = BEHEN_NOW.map(([n, l]) => [n, l, STAR_IDS.filter(id => NAT[id] && E.sep(l, NAT[id].trop) <= 1.5).map(id => [id, E.sep(l, NAT[id].trop)])]).filter(x => x[2].length);
}
function loadChart(rec) {
  CUR = rec; const date = utcOf(rec);
  BIRTH = { date, lat: rec.lat, lng: rec.lng, place: 'Birthplace' };
  PLACES = { birth: { name: 'Birthplace', lat: rec.lat, lng: rec.lng, tz: rec.tz } };
  if (S.place !== 'here') S.place = 'birth';
  natalChart = E.chart(date, rec.lat, rec.lng);
  const ch = natalChart, ay = ch.ayanamsa, nodeT = ch.pts['North Node'].lon, ascS = Math.floor(ch.pts.Ascendant.lon / 30), ascSid = Math.floor(ch.pts.Ascendant.sid / 30);
  NAT = {};
  const put = (id, lon, retro) => {
    const nmx = C.NAMES[id], sid = E.norm(lon - ay);
    NAT[id] = { id, name: nmx.name, trop: lon, sid, drac: E.norm(lon - nodeT), placH: E.houseOf(lon, ch.cusps), wsH: (Math.floor(lon / 30) - ascS + 12) % 12 + 1, vedicH: (Math.floor(sid / 30) - ascSid + 12) % 12 + 1, color: nmx.color, retro: !!retro, data: { name: nmx.name, short: nmx.short } };
  };
  for (const k in ch.pts) { const id = ENGINE_ID[k]; if (id) put(id, ch.pts[k].lon, ch.pts[k].retro); }
  put('snode_mean', E.norm(ch.pts['Mean Node'].lon + 180), false);
  NAT_CUSPS = ch.cusps.slice(); DRAC_CUSPS = ch.cusps.map(c => E.norm(c - nodeT));
  SID_ASC = NAT.asc.sid; DASHA = E.vimshottari(date, NAT.moon.sid);
  NATAL_ASPECTS = buildAspects(); DRAC_CROSS = buildCrossings(); computeStars();
  S.date = new Date(); S.sel = null; S.station = null; CACHE = {};
  const by = +rec.date.slice(0, 4), now = new Date(); let y = now.getUTCFullYear();
  try { const ret = E.solarReturn(NAT.sun.trop, y, rec.lat, rec.lng).date; if (now.getTime() > ret.getTime() + 864e5) y++; } catch (e) { }
  S.srYear = Math.max(by, Math.min(by + 100, y));
  if (TU_OFF(S.layer)) S.layer = 'tropical';
}
const chartLabel = c => `${c.name || 'Unnamed'} · ${c.date}`;
const birthLine = () => `${CUR.name ? esc(CUR.name) + ' · ' : ''}${esc(CUR.date)} ${CUR.time == null ? 'time unknown' : esc(CUR.time)} ${esc(CUR.tz)} · ${CUR.lat.toFixed(4)}°, ${CUR.lng.toFixed(4)}°${CUR.place ? ' · ' + esc(CUR.place) : ''}`;
// ---------- saving, import and export ----------
function saveCharts() { store.set('charts', CHARTS); if (CUR) store.set('last', CUR.id); }
function validZone(tz) { try { new Intl.DateTimeFormat('en-US', { timeZone: tz }); return true; } catch (e) { return false; } }
function validDate(s) { if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false; const [y, m, d] = s.split('-').map(Number), t = new Date(Date.UTC(y, m - 1, d)); return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d && y >= 1800 && y <= 2100; }
function validTime(s) { const m = /^(\d{2}):(\d{2})$/.exec(s); return !!m && +m[1] < 24 && +m[2] < 60; }
// Parse and validate a chart file. Returns { rec } or { error }. Nothing from the file is ever executed or inserted as HTML.
function parseChartFile(text) {
  let o; try { o = JSON.parse(text); } catch (e) { return { error: 'This is not valid JSON, so it cannot be an Orrery chart file.' }; }
  if (!o || typeof o !== 'object' || Array.isArray(o)) return { error: 'The file must contain one JSON object.' };
  if (o.format !== 'orrery-chart') return { error: 'This file is not an Orrery chart file (its "format" should be "orrery-chart").' };
  if (o.version !== 1) return { error: 'Unsupported chart file version: ' + (typeof o.version === 'number' ? o.version : 'missing') + '. This page reads version 1.' };
  if (o.name != null && (typeof o.name !== 'string' || o.name.length > 120)) return { error: '"name" must be a text of up to 120 characters.' };
  const b = o.birth; if (!b || typeof b !== 'object' || Array.isArray(b)) return { error: 'The file has no "birth" object.' };
  if (typeof b.date !== 'string' || !validDate(b.date)) return { error: '"birth.date" must be a real date written YYYY-MM-DD, between 1800 and 2100.' };
  if (b.time !== null && (typeof b.time !== 'string' || !validTime(b.time))) return { error: '"birth.time" must be a 24-hour local time written HH:MM, or null when the birth time is unknown.' };
  if (typeof b.tz !== 'string' || !b.tz || !validZone(b.tz)) return { error: '"birth.tz" must be an IANA time zone such as Region/City.' };
  if (typeof b.lat !== 'number' || !isFinite(b.lat) || Math.abs(b.lat) > 90) return { error: '"birth.lat" must be a number from -90 to 90.' };
  if (typeof b.lng !== 'number' || !isFinite(b.lng) || Math.abs(b.lng) > 180) return { error: '"birth.lng" must be a number from -180 to 180.' };
  if (b.place != null && (typeof b.place !== 'string' || b.place.length > 200)) return { error: '"birth.place" must be a text of up to 200 characters.' };
  let notes = null;
  if (o.notes != null) {
    if (typeof o.notes !== 'object' || Array.isArray(o.notes)) return { error: '"notes" must be an object of text values.' };
    const keys = Object.keys(o.notes); if (keys.length > 500) return { error: '"notes" has too many entries (limit 500).' };
    notes = {};
    for (const k of keys) { const v = o.notes[k]; if (typeof v !== 'string' || v.length > 20000) return { error: 'The note "' + String(k).slice(0, 40) + '" must be text of up to 20,000 characters.' }; if (k === '__proto__') continue; notes[k] = v; }
  }
  const rec = { id: '', name: o.name || '', date: b.date, time: b.time, tz: b.tz, lat: b.lat, lng: b.lng };
  if (b.place) rec.place = b.place; if (notes && Object.keys(notes).length) rec.notes = notes;
  return { rec };
}
function chartToFile(rec) {
  const birth = { date: rec.date, time: rec.time, tz: rec.tz, lat: rec.lat, lng: rec.lng }; if (rec.place) birth.place = rec.place;
  const o = { format: 'orrery-chart', version: 1, name: rec.name || '', birth }; if (rec.notes && Object.keys(rec.notes).length) o.notes = rec.notes;
  return JSON.stringify(o, null, 2) + '\n';
}
function addChart(rec) { // add, or replace by name
  const same = rec.name ? CHARTS.find(c => c.name === rec.name) : null;
  if (same) { rec.id = same.id; CHARTS[CHARTS.indexOf(same)] = rec; } else { rec.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); CHARTS.push(rec); }
  return !!same;
}
function importText(text) {
  const r = parseChartFile(text);
  if (r.error) { S.msg = 'Import failed: ' + r.error; return false; }
  const replaced = addChart(r.rec); S.form = null; loadChart(r.rec); saveCharts();
  S.msg = (replaced ? 'Replaced the chart named "' : 'Imported "') + (r.rec.name || 'Unnamed') + '".'; return true;
}
function exportCurrent() {
  if (!CUR) return;
  const a = document.createElement('a'), url = URL.createObjectURL(new Blob([chartToFile(CUR)], { type: 'application/json' }));
  a.href = url; a.download = ((CUR.name || 'chart').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'chart') + '.orrery.json';
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
}
// ---------- time helpers ----------
function tzOf() { return S.place === 'here' ? Intl.DateTimeFormat().resolvedOptions().timeZone : PLACES[S.place].tz; }
function place() { if (S.place === 'here' && S.here) return S.here; return PLACES[S.place === 'here' || !PLACES[S.place] ? (PLACES.home ? 'home' : 'birth') : S.place]; }
function parts(date, tz) { const f = new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }); const o = {}; for (const p of f.formatToParts(date)) o[p.type] = p.value; return o; }
// A repeated clock time (fall-back) resolves to its FIRST occurrence: every UTC offset in force within a day either side is tried, and the earliest instant whose wall clock reads the asked time wins. A skipped time (spring-forward) has no such instant and keeps the old iteration's answer.
function zonedToUtc(y, mo, d, h, mi, tz) {
  const w = Date.UTC(y, mo - 1, d, h, mi);
  const off = t => { const p = parts(new Date(t), tz); return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - t; };
  const hit = [off(w - 864e5), off(w), off(w + 864e5)].map(o => w - o).filter(t => off(t) === w - t).sort((a, b) => a - b);
  if (hit.length) return new Date(hit[0]);
  let g = w; for (let i = 0; i < 3; i++) g += w - (g + off(g)); return new Date(g);
}
function localInput(date, tz) { const p = parts(date, tz); return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`; }
const fdate = (d, tz) => d.toLocaleDateString('en-US', { timeZone: tz || tzOf(), year: 'numeric', month: 'short', day: 'numeric' });
const ftime = (d, tz) => d.toLocaleTimeString('en-US', { timeZone: tz || tzOf(), hour: 'numeric', minute: '2-digit' });
const fdt = (d, tz) => fdate(d, tz) + ', ' + ftime(d, tz);
const iso = d => d.toISOString().slice(0, 10);
// ---------- formatting ----------
const pos = (l, sec) => E.fmt(l, sec);
const posShort = l => { const t = Math.round(E.norm(l) * 60) % 21600, s = Math.floor(t / 1800), D = Math.floor((t % 1800) / 60), M = t % 60; return `${String(D).padStart(2, '0')}°${String(M).padStart(2, '0')}′ ${SIGNS[s].slice(0, 3)}`; };
const orbFmt = o => { const d = Math.floor(o), m = Math.round((o - d) * 60); return m === 60 ? `${d + 1}°00′` : `${d}°${String(m).padStart(2, '0')}′`; };
const glyphHTML = id => `<span class="g">${GLYPH[id] || '•'}</span>${SUB[id] ? `<sub>${SUB[id]}</sub>` : ''}`;
const nm = id => (NAT[id] && NAT[id].name) || ID_NAME[id] || id;
// ---------- layers ----------
const LAYERS = {
  tropical: { label: 'Tropical', group: 'Natal', desc: 'The birth chart in the tropical zodiac, Placidus houses.' },
  sidereal: { label: 'Sidereal', group: 'Natal', desc: 'The birth chart in the sidereal zodiac (Lahiri), whole-sign houses from the sidereal rising sign.' },
  draconic: { label: 'Draconic', group: 'Natal', desc: 'The soul chart: every point measured from the true North Node (0° Aries = the node). Inner ring: draconic; outer ring: natal tropical.' },
  D2: { label: 'D2', group: 'Divisional', n: 2, desc: 'Hora: the chart of wealth and sustenance. It uses only two signs, Leo (the Sun\'s half, the Devas) and Cancer (the Moon\'s half, the Pitris).' },
  D3: { label: 'D3', group: 'Divisional', n: 3, desc: 'Drekkana: the chart of courage, effort and siblings. Each sign falls in thirds: the sign itself, then its 5th and 9th.' },
  D4: { label: 'D4', group: 'Divisional', n: 4, desc: 'Chaturthamsha: the chart of home, property and fortune.' },
  D5: { label: 'D5', group: 'Divisional', n: 5, desc: 'Panchamsha: the chart of fame, power and authority (Parashara\'s planetary order).' },
  D6: { label: 'D6', group: 'Divisional', n: 6, desc: 'Shashthamsha: the chart of health and struggle.' },
  D7: { label: 'D7', group: 'Divisional', n: 7, desc: 'Saptamsha: the chart of children and creation.' },
  D8: { label: 'D8', group: 'Divisional', n: 8, desc: 'Ashtamsha: the chart of sudden events and longevity.' },
  D9: { label: 'D9', group: 'Divisional', n: 9, desc: 'Navamsa: the chart of the soul, dharma and commitments.' },
  D10: { label: 'D10', group: 'Divisional', n: 10, desc: 'Dasamsa: the chart of vocation and public work.' },
  D11: { label: 'D11', group: 'Divisional', n: 11, desc: 'Rudramsha: the chart of destruction and survival, counted cyclically from Aries (other methods differ).' },
  D12: { label: 'D12', group: 'Divisional', n: 12, desc: 'Dvadashamsha: the chart of the parents and lineage. Each 2°30′ has a deity: Ganesha, the Ashvini Kumaras, Yama, Ahi (the Serpent).' },
  D16: { label: 'D16', group: 'Divisional', n: 16, desc: 'Shodashamsha: the chart of comforts and happiness.' },
  D20: { label: 'D20', group: 'Divisional', n: 20, desc: 'Vimshamsha: the chart of worship and spiritual practice. Each 1°30′ has a goddess (Brihat Parashara Hora Shastra).' },
  D24: { label: 'D24', group: 'Divisional', n: 24, desc: 'Siddhamsha: the chart of learning, mantra and spiritual attainment. Each 1°15′ has a deity (BPHS). The rising sign changes every few minutes of birth time.' },
  D27: { label: 'D27', group: 'Divisional', n: 27, desc: 'Bhamsha (nakshatramsha): the chart of innate strengths and weaknesses. Counted from Aries, Cancer, Libra or Capricorn by element.' },
  D30: { label: 'D30', group: 'Divisional', n: 30, desc: 'Trimshamsha: the chart of trials, hidden enemies and illness. Five unequal portions per sign, read Shakta-wise as parts of the Devi\'s body: Agni her eyes, Vayu her ears, Indra her waist, Kubera her nose, Varuna her shins.' },
  D40: { label: 'D40', group: 'Divisional', n: 40, desc: 'Khavedamsha: the chart of what flows through the mother\'s line. The rising sign changes every few minutes of birth time.' },
  D45: { label: 'D45', group: 'Divisional', n: 45, desc: 'Akshavedamsha: the chart of character and the father\'s line. Its rising sign changes within seconds of birth time; the planets are steadier.' },
  D60: { label: 'D60', group: 'Divisional', n: 60, desc: 'Shashtiamsha: the chart of past karma. Each 30′ has a named deity (BPHS; translations differ on which are benefic). The rising sign changes about every two minutes of birth time, so only the planets are reliable.' },
  D81: { label: 'D81', group: 'Divisional', n: 81, desc: 'Navanavamsha: the D9 of the D9, the soul of the soul. The rising sign changes within a minute or two; the planets hold.' },
  D108: { label: 'D108', group: 'Divisional', n: 108, desc: 'Ashtottaramsha: the epilogue chart, read in later and Nadi lineages for where the soul ends up (counted cyclically from Aries). The rising sign changes about every minute; the planets hold.' },
  D144: { label: 'D144', group: 'Divisional', n: 144, desc: 'Dvadasha-dvadashamsha: the D12 of the D12, the deep lineage. The rising sign changes within a minute; the planets hold.' },
  transits: { label: 'Transits', group: 'Timing', desc: 'The sky at the chosen moment and place (outer ring) against the natal chart (inner ring, natal Placidus houses).' },
  progressed: { label: 'Progressions', group: 'Timing', desc: 'Secondary progressions, one day after birth for each year of life; angles by solar arc. Outer ring: progressed; inner: natal.' },
  return: { label: 'Solar return', group: 'Timing', desc: 'The chart for the Sun\'s return to its natal degree in the chosen year, at the chosen place. Inner ring: the return with its own houses; outer ring: natal.' }
};
function vargaLon(sid, n) { const v = E.varga(sid, n); return v.sign * 30 + ((E.norm(sid) % 30) * n) % 30; }
function natalIds() { return S.all ? BASE.concat(EXTRA) : BASE; }
let CACHE = {};
function engineRing(ch, prefix) { const out = []; for (const k in ch.pts) { const id = ENGINE_ID[k]; if (!id || (tu() && ['asc', 'mc'].includes(id)) || (['lilith_true', 'node_mean'].includes(id) && !S.all)) continue; const P = ch.pts[k]; out.push({ id, key: prefix + id, lon: P.lon, sid: P.sid, retro: P.retro, house: P.house, name: k, eng: P }); } return out; }
function natalRing(field) { return natalIds().filter(id => NAT[id] && !(tu() && ['asc', 'mc'].includes(id))).map(id => ({ id, key: 'n:' + id, lon: NAT[id][field], sid: NAT[id].sid, name: nm(id) })); }
function layer() {
  const L = S.layer, key = (CUR ? CUR.id : '') + '|' + L + '|' + S.all + '|' + (S.date && S.date.getTime()) + '|' + S.place + '|' + S.srYear + '|' + (S.here ? S.here.lat : '');
  if (CACHE.key === key) return CACHE.val;
  const out = { name: L, inner: [], outer: null, cusps: null, whole: false, asc: null, aspects: [], caption: '' };
  if (L === 'tropical' || L === 'sidereal') {
    const f = L === 'tropical' ? 'trop' : 'sid';
    out.inner = natalRing(f); out.asc = L === 'tropical' ? NAT.asc.trop : SID_ASC;
    out.cusps = L === 'tropical' ? NAT_CUSPS : [...Array(12)].map((_, i) => (Math.floor(SID_ASC / 30) + i) % 12 * 30); out.whole = L === 'sidereal' || !!natalChart.wholeSign;
    out.aspects = NATAL_ASPECTS.map(a => ({ a: a.p1, b: a.p2, type: a.type, glyph: a.glyph, orb: a.orbVal, orbStr: a.orb, desc: a.desc, natal: a }));
    out.caption = L === 'tropical' ? 'Natal · tropical · ' + (natalChart.wholeSign ? 'whole sign (Placidus is undefined at this latitude)' : 'Placidus') : `Natal · sidereal (Lahiri ${orbSec(natalChart.ayanamsa)}) · whole sign from ${SIGNS[Math.floor(SID_ASC / 30)]}`;
  } else if (L === 'draconic') {
    out.inner = natalRing('drac'); out.outer = natalRing('trop').map(p => Object.assign(p, { key: 'o:' + p.id }));
    out.asc = NAT.asc.drac; out.cusps = DRAC_CUSPS; out.whole = !!natalChart.wholeSign;
    out.aspects = DRAC_CROSS.map(x => ({ a: x.drac, b: x.natal, type: x.type, glyph: x.glyph, orb: x.orbVal, orbStr: x.orb, desc: x.desc, cross: true }));
    out.caption = 'Draconic (inner) over natal tropical (outer)';
  } else if (LAYERS[L].n) {
    const n = LAYERS[L].n, ids = VEDIC.filter(id => NAT[id]);
    out.inner = ids.map(id => { const v = E.varga(NAT[id].sid, n); return { id, key: 'n:' + id, lon: vargaLon(NAT[id].sid, n), sid: NAT[id].sid, name: nm(id), varga: v }; });
    const lag = E.varga(SID_ASC, n).sign; out.asc = lag * 30 + 15; out.cusps = [...Array(12)].map((_, i) => ((lag + i) % 12) * 30); out.whole = true; out.vlag = lag;
    out.caption = `${L} · whole sign from ${SIGNS[lag]}`;
    out.aspects = signAspects(out.inner);
  } else if (L === 'transits') {
    const p = place(), ch = E.chart(S.date, p.lat, p.lng);
    out.chart = ch; out.inner = natalRing('trop'); out.outer = engineRing(ch, 't:').filter(x => !['asc', 'mc'].includes(x.id) || S.all).map(x => { x.house = E.houseOf(x.lon, NAT_CUSPS); return x; }); out.whole = !!natalChart.wholeSign;
    out.asc = NAT.asc.trop; out.cusps = NAT_CUSPS;
    out.aspects = crossAspects(out.outer, 'transit'); out.caption = `Transits · ${fdt(S.date)} · ${p.name}`;
  } else if (L === 'progressed') {
    const ch = E.progressed(BIRTH.date, BIRTH.lat, BIRTH.lng, S.date, natalChart);
    out.chart = ch; out.inner = natalRing('trop'); out.outer = engineRing(ch, 'p:').map(x => { x.house = E.houseOf(x.lon, NAT_CUSPS); return x; }); out.whole = !!natalChart.wholeSign;
    out.asc = NAT.asc.trop; out.cusps = NAT_CUSPS; out.aspects = crossAspects(out.outer, 'progressed');
    out.caption = `Progressed to ${fdate(S.date)} · age ${ch.age.toFixed(2)} · solar arc ${ch.arc.toFixed(2)}°`;
  } else if (L === 'return') {
    const p = place(), ch = E.solarReturn(NAT.sun.trop, S.srYear, p.lat, p.lng);
    out.chart = ch; out.inner = engineRing(ch, 'r:'); out.outer = natalRing('trop').map(x => Object.assign(x, { key: 'o:' + x.id }));
    out.asc = ch.pts.Ascendant.lon; out.cusps = ch.cusps;
    out.whole = !!ch.wholeSign; out.internal = internalAspects(out.inner); out.aspects = crossAspects(out.inner, 'return');
    out.caption = `Solar return ${S.srYear} · ${fdt(ch.date)} · ${p.name}`;
  }
  if (tu()) { out.cusps = null; out.whole = false; out.asc = 0; out.vlag = null; }
  CACHE = { key, val: out }; return out;
}
function signAspects(ring) {
  const T = { 1: ['Conjunction', '☌'], 3: ['Sextile', '⚹'], 11: ['Sextile', '⚹'], 4: ['Square', '□'], 10: ['Square', '□'], 5: ['Trine', '△'], 9: ['Trine', '△'], 7: ['Opposition', '☍'] }, rank = { Conjunction: 0, Opposition: 1, Square: 2, Trine: 3, Sextile: 4 }, res = [];
  const keep = ['asc', 'sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'node_true', 'snode_true', 'lilith_mean']; ring = ring.filter(p => keep.includes(p.id));
  for (let i = 0; i < ring.length; i++) for (let j = i + 1; j < ring.length; j++) {
    const A_ = ring[i], B = ring[j]; if (A_.id.includes('node') && B.id.includes('node')) continue;
    const d = ((B.varga.sign - A_.varga.sign + 12) % 12) + 1, t = T[d]; if (!t) continue;
    res.push({ a: A_.id, b: B.id, type: t[0], glyph: t[1], orb: 0, orbStr: 'by sign', div: true, sa: A_.varga.sign, sb: B.varga.sign });
  }
  return res.sort((x, y) => rank[x.type] - rank[y.type]);
}
function crossAspects(ring, kind) {
  const res = [], targets = BASE.concat(['lilith_interp', 'lilith_true', 'node_mean']).filter(id => NAT[id]);
  for (const p of ring) for (const id of targets) {
    if (kind === 'progressed' && p.id === id && !['sun', 'moon', 'asc', 'mc', 'mercury', 'venus', 'mars'].includes(id)) continue;
    const slow = ['jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'node_true', 'snode_true', 'lilith_mean'].includes(p.id);
    const orb = kind === 'progressed' || kind === 'return' ? 1 : (p.id === 'moon' ? 3 : slow ? 1.5 : 2);
    const a = E.aspect(p.lon, NAT[id].trop, orb);
    if (a && !(id === 'snode_true' && ['node_true', 'node_mean'].includes(p.id)) && !(p.id === 'snode_true')) res.push({ a: p.key, aid: p.id, b: id, type: a.type, glyph: a.glyph, orb: a.orb, cross: true, kind });
  }
  return res.sort((x, y) => x.orb - y.orb);
}
function internalAspects(ring) { const res = []; for (let i = 0; i < ring.length; i++) for (let j = i + 1; j < ring.length; j++) { const A_ = ring[i], B = ring[j]; if ((A_.id === 'node_true' && B.id === 'snode_true')) continue; const a = E.aspect(A_.lon, B.lon, (A_.id === 'moon' || B.id === 'moon') ? 3 : 2); if (a && !(['asc', 'mc'].includes(A_.id) && ['asc', 'mc'].includes(B.id))) res.push({ a: A_.key, b: B.key, aid: A_.id, bid: B.id, type: a.type, glyph: a.glyph, orb: a.orb }); } return res.sort((x, y) => x.orb - y.orb); }
// ---------- wheel ----------
const ASP_COLOR = { Conjunction: 'var(--gold)', Opposition: 'var(--rose)', Square: 'var(--rose)', Trine: 'var(--teal)', Sextile: 'var(--blue)', Quincunx: 'var(--muted)' };
function threadIds() { const on = Object.keys(THREADS).filter(t => S.threads[t]); const s = new Set(); on.forEach(t => THREADS[t].ids.forEach(i => s.add(i))); return { any: on.length > 0, set: s, on }; }
const f1 = x => x.toFixed(1);
function ptColor(p, L, outer) {
  return p.id.startsWith('lilith') ? 'var(--rose)' : p.id.includes('node') ? 'var(--teal)' : ['asc', 'mc'].includes(p.id) ? 'var(--gold)' : outer && L.name !== 'draconic' && L.name !== 'return' ? 'var(--blue)' : 'var(--text)';
}
// Place points on radial tracks so no two discs overlap.
function layoutTracks(points, tracks, gapPx) {
  const sorted = points.slice().sort((a, b) => a.lon - b.lon), placed = tracks.map(() => []);
  const dpx = (a, b, r) => { const d = Math.abs(E.norm(a - b + 180) - 180); return d * Math.PI / 180 * r; };
  for (const p of sorted) {
    let best = -1, bestD = -1;
    for (let t = 0; t < tracks.length; t++) {
      const md = placed[t].reduce((m, q) => Math.min(m, dpx(q.a, p.lon, tracks[t])), Infinity);
      if (md >= gapPx) { best = t; break; }
      if (md > bestD) { bestD = md; best = t; }
    }
    placed[best].push({ p, a: p.lon, t: best });
  }
  placed.forEach((arr, t) => { // relax remaining overlaps along each track
    const minDeg = gapPx / tracks[t] * 180 / Math.PI; arr.sort((x, y) => x.a - y.a);
    for (let it = 0; it < 80 && arr.length > 1; it++) { let moved = false; for (let i = 0; i < arr.length; i++) { const A_ = arr[i], B = arr[(i + 1) % arr.length]; const d = E.norm(B.a - A_.a); if (d < minDeg) { const push = (minDeg - d) / 2 + .05; A_.a = E.norm(A_.a - push); B.a = E.norm(B.a + push); moved = true; } } if (!moved) break; }
  });
  return placed.flat();
}
function pointDisc(q, L, outer, X, Y, r, T, tickR, tickDir) {
  const p = q.p, dim = T.any && !T.set.has(p.id), selected = S.sel && S.sel.kind === 'point' && S.sel.key === p.key;
  const col = ptColor(p, L, outer), x = X(q.a, r), y = Y(q.a, r);
  const st = S.threads.serpent && S.station ? (C.SERPENT_STATIONS || []).find(s => s.num === S.station) : null;
  let s = `<line x1="${f1(X(p.lon, tickR))}" y1="${f1(Y(p.lon, tickR))}" x2="${f1(X(p.lon, tickR + tickDir * 7))}" y2="${f1(Y(p.lon, tickR + tickDir * 7))}" stroke="${col}" stroke-width="1.4" pointer-events="none" opacity="${dim ? .3 : 1}"/>`;
  s += `<line x1="${f1(X(p.lon, tickR + tickDir * 7))}" y1="${f1(Y(p.lon, tickR + tickDir * 7))}" x2="${f1(x)}" y2="${f1(y)}" stroke="${col}" stroke-width=".6" opacity="${dim ? .15 : .45}" pointer-events="none"/>`;
  s += `<g class="pt click" role="button" data-key="${p.key}" data-id="${p.id}" tabindex="0" style="cursor:pointer" opacity="${dim ? .3 : 1}"><title>${esc(p.name || nm(p.id))} ${posShort(p.lon)}</title>`;
  if (st && st.bodyIds.includes(p.id)) s += `<circle class="pulse" cx="${f1(x)}" cy="${f1(y)}" r="16.5" fill="none" stroke="var(--teal)" stroke-width="2.2"/>`;
  if (T.any && T.set.has(p.id)) { const tc = T.on.find(t => THREADS[t].ids.includes(p.id)); s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="14.5" fill="none" stroke="var(--${tc === 'lilith' ? 'rose' : tc === 'serpent' ? 'teal' : 'violet'})" stroke-width="1.8"/>`; }
  s += `<circle class="hit" cx="${f1(x)}" cy="${f1(y)}" r="11.5" fill="${selected ? 'color-mix(in srgb, var(--gold) 28%, var(--panel))' : 'var(--panel)'}" stroke="${selected ? 'var(--gold)' : col}" stroke-width="${selected ? 2 : 1.1}"/>`;
  const g = GLYPH[p.id] || '•', isTxt = g.length > 1;
  s += `<text x="${f1(x)}" y="${f1(y + (isTxt ? 0 : .5))}" fill="${col}" font-size="${isTxt ? 8.5 : 13.5}" ${isTxt ? 'font-family="var(--mono)" font-weight="700"' : ''} text-anchor="middle" dominant-baseline="central" pointer-events="none">${g}${isTxt ? '' : '︎'}</text>`;
  if (SUB[p.id]) s += `<text x="${f1(x + 8.5)}" y="${f1(y + 9)}" fill="${col}" font-size="7.5" font-family="var(--mono)" font-weight="700" pointer-events="none">${SUB[p.id]}</text>`;
  if (p.retro) s += `<text x="${f1(x + 8.5)}" y="${f1(y - 7)}" fill="var(--muted)" font-size="7" font-family="var(--mono)" pointer-events="none">R</text>`;
  return s + `</g>`;
}
// sidereal longitude -> this layer's frame (null where the layer has no continuous zodiac)
function sidFrame(sid, L) {
  const ay = (L.chart && L.chart.ayanamsa) || E.norm(NAT.asc.trop - NAT.asc.sid);
  if (L.name === 'sidereal') return E.norm(sid);
  if (L.name === 'draconic') return E.norm(sid + E.norm(NAT.asc.trop - NAT.asc.sid) - NAT.node_true.trop);
  if (LAYERS[L.name].n) return null;
  return E.norm(sid + ay);
}
function serpentRing(L, X, Y, rA, rB) { // snake stars and knots on the zodiac band
  let s = ''; const rr = rB - 5.5;
  if (sidFrame(0, L) == null) return s;
  (C.SERPENT_NAKSHATRAS || []).forEach((n, i) => {
    const a0 = sidFrame(n.sidStart, L), a1 = sidFrame(n.sidEnd, L), col = { deity: 'var(--teal)', rahu: 'var(--violet)', ketu: 'var(--gold)', gand: 'var(--gold)' }[n.cat] || 'var(--teal)';
    const p0x = X(a0, rr), p0y = Y(a0, rr), p1x = X(a1, rr), p1y = Y(a1, rr), id = 'sn' + i;
    const up = Y(E.norm(a0 + E.norm(a1 - a0) / 2), rr) < 360;
    s += `<path id="${id}" d="${up ? `M${f1(p1x)} ${f1(p1y)} A${rr} ${rr} 0 0 1 ${f1(p0x)} ${f1(p0y)}` : `M${f1(p0x)} ${f1(p0y)} A${rr} ${rr} 0 0 0 ${f1(p1x)} ${f1(p1y)}`}" fill="none" stroke="${col}" stroke-width="9.5" opacity=".55" pointer-events="none"><title>${esc(n.name)} · ${esc(R(n.deity))} · ${esc(R(n.holds) || '')}</title></path>`;
    s += `<text font-size="7" font-family="var(--mono)" font-weight="700" fill="var(--bg)" pointer-events="none" dy="2.4"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${esc(n.name.toUpperCase())}</textPath></text>`;
  });
  [0, 120, 240].forEach(k => { const a = sidFrame(k, L); s += `<line x1="${f1(X(a, rA))}" y1="${f1(Y(a, rA))}" x2="${f1(X(a, rB))}" y2="${f1(Y(a, rB))}" stroke="var(--gold)" stroke-width="1.4" stroke-dasharray="3 2" pointer-events="none"/><circle cx="${f1(X(a, rr))}" cy="${f1(Y(a, rr))}" r="8" fill="var(--panel)" stroke="var(--gold)" stroke-width="1.2" pointer-events="none"/><text x="${f1(X(a, rr))}" y="${f1(Y(a, rr))}" font-size="11" fill="var(--gold)" text-anchor="middle" dominant-baseline="central" pointer-events="none">∞<title>Gandanta: the knot between water and fire</title></text>`; });
  return s;
}
// ---------- night-kin, karma knots, lunar mansions and Behenian stars (outer rings) ----------
const BEHEN = [['Algol', 56.1667], ['Pleiades', 59.9833], ['Aldebaran', 69.7833], ['Capella', 81.85], ['Sirius', 104.0833], ['Procyon', 115.7833], ['Regulus', 149.8333], ['Alkaid', 176.9333], ['Gienah', 190.7333], ['Spica', 203.8333], ['Arcturus', 204.2333], ['Alphecca', 222.3], ['Antares', 249.7667], ['Vega', 285.3167], ['Deneb Algedi', 323.55]];
const MANSIONS = ['Alnath', 'Allothaim', 'Achaomazon', 'Aldebaran', 'Alchataya', 'Alhanna', 'Aldimiach', 'Alnaza', 'Archaam', 'Algelioche', 'Azobra', 'Alzarpha', 'Alhaire', 'Achureth', 'Agrapha', 'Azubene', 'Alchil', 'Alchas', 'Allatha', 'Abnahaya', 'Abeda', 'Sadahacha', 'Zabadola', 'Sadabath', 'Sadalabra', 'Alpharg', 'Alcharya', 'Albotham'];
const GANA_RAK = [2, 8, 9, 13, 15, 17, 18, 22, 23], GANA_DEVA = [0, 4, 6, 7, 12, 14, 16, 21, 26];
const ganaOf = i => GANA_RAK.includes(i) ? 'Rakshasa' : GANA_DEVA.includes(i) ? 'Deva' : 'Manushya';
const YONI = ['horse', 'elephant', 'sheep', 'serpent', 'serpent', 'dog', 'cat', 'sheep', 'cat', 'rat', 'rat', 'cow', 'buffalo', 'tiger', 'buffalo', 'tiger', 'deer', 'deer', 'dog', 'monkey', 'mongoose', 'monkey', 'lion', 'horse', 'lion', 'cow', 'elephant'];
const STAR_IDS = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'asc', 'mc', 'lilith_mean', 'node_true', 'snode_true'];


const mansionOf = trop => Math.floor(E.norm(trop) / (360 / 28));
function sector(X, Y, a0, a1, rIn, rOut) {
  return `M${f1(X(a0, rOut))} ${f1(Y(a0, rOut))} A${rOut} ${rOut} 0 0 0 ${f1(X(a1, rOut))} ${f1(Y(a1, rOut))} L${f1(X(a1, rIn))} ${f1(Y(a1, rIn))} A${rIn} ${rIn} 0 0 1 ${f1(X(a0, rIn))} ${f1(Y(a0, rIn))} Z`;
}
function starsFrame(L) { const ay = E.norm(NAT.asc.trop - NAT.asc.sid); return sidFrame(0, L) == null ? null : (trop => sidFrame(E.norm(trop - ay), L)); }
function starsRing(L, X, Y) {
  const fromTrop = starsFrame(L); if (!fromTrop) return '';
  let s = '<g>'; const SL = (k, i) => S.sel && S.sel.kind === k && S.sel.i === i ? ' stroke="var(--text)" stroke-width="2.2"' : '';
  const nk0 = 356, nk1 = 372, kn0 = 373.5, kn1 = 379, m0 = 382, m1 = 397, rDot = 420, rLab = 436;
  for (let i = 0; i < 27; i++) {
    const a0 = sidFrame(i * 40 / 3, L), a1 = a0 + 40 / 3, g = ganaOf(i);
    const fill = g === 'Rakshasa' ? 'var(--violet)' : g === 'Deva' ? 'var(--gold)' : 'var(--faint)', op = g === 'Rakshasa' ? .85 : g === 'Deva' ? .45 : .45;
    s += `<path data-ring="nak:${i}" style="cursor:pointer" d="${sector(X, Y, a0, a1, nk0, nk1)}" fill="${fill}" opacity="${op}" stroke="var(--bg)" stroke-width=".8"${SL('nak', i)}><title>${esc(E.NAK[i])} · ${g === 'Manushya' ? 'Manushya, human' : g} · yoni: ${YONI[i]}</title></path>`;
  }
  [0, 120, 240].forEach((k, j) => { const a = sidFrame(k, L); s += `<path data-ring="knot:${j}" style="cursor:pointer" d="${sector(X, Y, a - 10 / 3, a + 10 / 3, kn0 - 1, kn1 + 1)}" fill="var(--rose)" opacity=".9"${SL('knot', j)}><title>Karma knot (gandanta): where a water sign gives way to a fire sign</title></path>`; });
  const moonM = mansionOf(NAT.moon.trop);
  for (let i = 0; i < 28; i++) {
    const a0 = fromTrop(i * 360 / 28), a1 = a0 + 360 / 28, mid = a0 + 180 / 28, on = i === moonM;
    const held = STAR_IDS.filter(id => NAT[id] && mansionOf(NAT[id].trop) === i).map(nm);
    s += `<path data-ring="mans:${i}" style="cursor:pointer" d="${sector(X, Y, a0, a1, m0, m1)}" fill="${on ? 'var(--blue)' : i % 2 ? 'var(--line2)' : 'var(--panel2)'}" stroke="var(--line)" stroke-width=".6"${SL('mans', i)}><title>Mansion ${i + 1}, ${MANSIONS[i]}${held.length ? ' · ' + esc(held.join(', ')) : ''}</title></path>`;
    s += `<text x="${f1(X(mid, (m0 + m1) / 2))}" y="${f1(Y(mid, (m0 + m1) / 2))}" font-size="7.5" font-family="var(--mono)" font-weight="${on ? 700 : 400}" fill="${on ? 'var(--bg)' : 'var(--muted)'}" text-anchor="middle" dominant-baseline="central" pointer-events="none">${i + 1}</text>`;
  }
  STAR_IDS.forEach(id => { if (!NAT[id]) return; const a = fromTrop(NAT[id].trop), rak = ganaOf(E.nak(NAT[id].sid).i) === 'Rakshasa'; s += `<line x1="${f1(X(a, nk0 - 2))}" y1="${f1(Y(a, nk0 - 2))}" x2="${f1(X(a, m0 + 4))}" y2="${f1(Y(a, m0 + 4))}" stroke="${rak ? 'var(--gold)' : 'var(--text)'}" stroke-width="1.6" pointer-events="none"/>`; });
  // Behenian stars, labels spread apart
  const items = BEHEN_NOW.map(([n, l], idx) => ({ n, l, idx, a: fromTrop(l), hit: STAR_HITS.find(h => h[0] === n) })).sort((p, q) => p.a - q.a);
  const pos = items.map(p => p.a);
  for (let it = 0; it < 200; it++) { let mv = false; for (let i = 0; i < pos.length; i++) { const j = (i + 1) % pos.length, gap = E.norm(pos[j] - pos[i]); if (gap < 7) { const d = (7 - gap) / 2; pos[i] -= d; pos[j] += d; mv = true; } } if (!mv) break; }
  s += `<circle cx="360" cy="360" r="${rDot}" fill="none" stroke="var(--line)" stroke-dasharray="2 4" pointer-events="none"/>`;
  items.forEach((p, i) => {
    const col = p.hit ? 'var(--rose)' : 'var(--blue)', la = pos[i], tx = X(la, rLab), ty = Y(la, rLab), c = Math.cos((180 + (la - (L.asc || 0))) * Math.PI / 180);
    const tip = p.hit ? `${p.n} · within 1.5° of ${p.hit[2].map(h => nm(h[0]) + ' (' + orbFmt(h[1]) + ')').join(', ')}` : p.n;
    const sel_ = S.sel && S.sel.kind === 'star' && S.sel.i === p.idx;
    s += `<g data-ring="star:${p.idx}" style="cursor:pointer"><title>${esc(tip)}</title>${sel_ ? `<circle cx="${f1(X(p.a, rDot))}" cy="${f1(Y(p.a, rDot))}" r="8" fill="none" stroke="var(--text)" stroke-width="1.6"/>` : ''}<circle cx="${f1(X(la, rLab))}" cy="${f1(Y(la, rLab))}" r="14" fill="transparent"/><line x1="${f1(X(p.a, rDot))}" y1="${f1(Y(p.a, rDot))}" x2="${f1(X(la, rLab - 8))}" y2="${f1(Y(la, rLab - 8))}" stroke="${col}" stroke-width=".7"/><circle cx="${f1(X(p.a, rDot))}" cy="${f1(Y(p.a, rDot))}" r="3.6" fill="${col}"/><text x="${f1(tx)}" y="${f1(ty)}" font-size="11" font-family="var(--sans)" font-weight="${p.hit ? 700 : 400}" fill="${col}" text-anchor="${c > .3 ? 'start' : c < -.3 ? 'end' : 'middle'}" dominant-baseline="central">✶ ${esc(p.n)}</text></g>`;
  });
  return s + '</g>';
}
// ---------- ring data: nakshatras, knots, mansions, Behenian stars, and their readings ----------
const NAK_INFO = [['the Ashvins, the divine horsemen and healers', 'a horse\'s head'], ['Yama, lord of death', 'the yoni, the womb'], ['Agni, fire', 'a razor or flame'], ['Brahma (Prajapati), the creator', 'an ox-cart'], ['Soma, the Moon', 'a deer\'s head'], ['Rudra, the storm', 'a teardrop'], ['Aditi, mother of the gods', 'a quiver of arrows'], ['Brihaspati, the gods\' teacher', 'a cow\'s udder'], ['the Nagas, the serpent people', 'a coiled serpent'], ['the Pitris, the ancestors', 'a throne'], ['Bhaga, delight and fortune', 'the front legs of a bed'], ['Aryaman, the patron of bonds', 'the back legs of a bed'], ['Savitr, the sun at rising', 'a hand'], ['Tvashtar (Vishvakarma), the divine smith', 'a bright jewel'], ['Vayu, the wind', 'a young shoot in the wind'], ['Indra and Agni', 'a triumphal arch'], ['Mitra, friendship', 'a lotus'], ['Indra, chief of the gods', 'an earring or talisman'], ['Nirriti, dissolution', 'a bundle of roots'], ['Apas, the waters', 'a fan'], ['the Vishvedevas, all the gods', 'an elephant\'s tusk'], ['Vishnu, read as Vaishnavi', 'an ear'], ['the eight Vasus', 'a drum'], ['Varuna, lord of the waters', 'an empty circle, the hundred healers'], ['Aja Ekapada, the one-footed unborn', 'the front of a funeral bed'], ['Ahirbudhnya, the serpent of the depths', 'the back of a funeral bed'], ['Pushan, who brings souls home', 'a fish, or a drum']];
const NAK_READ = {};
const KNOT_INFO = [['Pisces into Aries', 'Revati into Ashvini'], ['Cancer into Leo', 'Ashlesha into Magha'], ['Scorpio into Sagittarius', 'Jyeshtha into Mula']];
const MANS_INFO = [['the horns of Aries', 'Causes discord and makes journeys troublesome.', 'A black man in a hair garment, girdled, throwing a small lance, for the destruction of someone.'], ['the belly of Aries', 'Helps to find treasures and to keep captives.', 'A crowned king, in white wax and mastic, to calm the wrath of a prince.'], ['the Pleiades, the showering', 'Profitable to sailors, huntsmen and alchemists.', 'A well-dressed woman seated in a chair, one hand raised to her head, in silver, for good fortune.'], ['the eye of Taurus', 'Harms buildings, fountains, wells and gold mines; drives off creeping things; breeds discord.', 'A soldier on horseback holding a serpent in his right hand, in red wax, for revenge, separation and enmity.'], ['the head of Orion', 'Helps return from travel and instruction; strengthens buildings; gives health and goodwill.', 'A man\'s head, in silver, for the favour of kings and officers.'], ['the little star of great light', 'Helps hunting, sieges and the revenge of princes; destroys harvests; hinders physicians.', 'Two figures embracing, in white wax, for love between two people.'], ['the arm of Gemini', 'Brings gain and friendship; helps lovers; drives off flies; undoes workings of magic.', 'A well-dressed man with his hands raised to heaven, for obtaining any good thing.'], ['the cloudy one, Praesepe', 'Brings love, friendship and fellowship among travellers; drives off mice; afflicts captives.', 'An eagle with a man\'s face, in tin, for victory in war.'], ['the eye of Leo', 'Hinders harvests and travellers; sows discord among men.', 'A man shielding his eyes with his hands, in lead, to cause infirmity.'], ['the forehead of Leo', 'Strengthens buildings; brings love, goodwill and help against enemies.', 'A lion\'s head, in gold, for easing childbirth and curing the sick.'], ['the hair of the lion\'s head', 'Good for voyages, profit in trade and the ransoming of captives.', 'A man riding a lion, holding its ear and a gold bracelet, in gold, for fear, reverence and worship.'], ['the tail of Leo', 'Furthers harvests and plantings; hinders seamen; helps servants, captives and companions.', 'A dragon fighting a man, in black lead, for the separation of lovers.'], ['the wings of Virgo', 'Favours goodwill, gain, voyages and harvests, and the freeing of captives.', 'Two figures embracing, the man in red wax and the woman in white, for love between the married.'], ['the spike of Virgo', 'Causes the love of married folk; cures the sick; helps sailors; hinders journeys by land.', 'A dog biting its tail, in red copper, for separation.'], ['the covered', 'Helps to dig for treasure; furthers divorce and discord and the ruin of houses and enemies; hinders travellers.', 'A man seated writing letters, for friendship and goodwill.'], ['the horns of Scorpio', 'Hinders journeys, marriage, harvests and trade; favours the ransoming of captives.', 'A man seated in a chair holding a balance, in silver, for much merchandising.'], ['the crown of Scorpio', 'Betters ill fortune; makes love last; strengthens buildings; helps seamen.', 'An ape, against thieves and robbers.'], ['the heart of Scorpio', 'Causes discord, sedition and conspiracy against rulers; frees captives; helps buildings.', 'A snake with its tail raised above its head, in copper, against fevers and pains.'], ['the tail of Scorpio', 'Helps sieges and the taking of towns; drives people from their places; destroys seamen and captives.', 'A woman with her hands on her face, in copper, for easing birth.'], ['the beam', 'Helps to tame wild beasts and strengthen prisons; draws a person to a place.', 'Sagittary, half man and half horse, in tin, for hunting.'], ['the desert', 'Good for harvests, gain, buildings and travellers; causes divorce.', 'A man with two faces, before and behind, shut in a brass box with brimstone and jet, for destruction.'], ['the shepherd', 'Helps the escape of servants and captives and the curing of disease.', 'A man with winged feet and a helmet, for the safety of those who flee.'], ['the swallowing', 'Brings divorce, freedom for captives and health for the sick.', 'A cat with a dog\'s head, for destruction.'], ['the star of fortune', 'Favours goodwill among the married and victory for soldiers; hinders the exercise of government.', 'A woman nursing her son.'], ['the butterfly, the spreading forth', 'Helps sieges and revenge; destroys enemies; causes divorce; strengthens prisons and buildings; speeds messengers; binds against intercourse.', 'A man planting, in fig wood, for preserving trees and harvests.'], ['the first drawing', 'Makes for the union and love of people and the health of captives; destroys prisons and buildings.', 'A woman washing and combing her hair, in white wax and mastic, for love and favour.'], ['the second drawing', 'Increases harvests, revenues and gain; heals infirmities; hinders buildings.', 'A winged man holding an empty, pierced vessel, for the drying of fountains and baths.'], ['the fish', 'Increases harvests and trade; keeps travellers safe; gladdens the married; strengthens prisons; loses treasure.', 'A fish, in copper, for gathering fish.']];
const MANS_READ = {};
const STAR_INFO = { Algol: ['the head of Medusa, the demon star', 'Saturn and Jupiter', 'diamond', 'black hellebore'], Pleiades: ['the seven sisters (Alcyone)', 'the Moon and Mars', 'rock crystal', 'fennel'], Aldebaran: ['the eye of the Bull', 'Mars and Venus', 'ruby', 'milk thistle'], Capella: ['the She-Goat, who nursed Zeus', 'Jupiter and Saturn', 'sapphire', 'thyme'], Sirius: ['the Dog Star, the star of Isis', 'Venus', 'beryl', 'juniper'], Procyon: ['the Little Dog, rising before Sirius', 'Mercury and Mars', 'agate', 'water buttercup'], Regulus: ['the heart of the Lion, the royal star', 'Jupiter and Mars', 'garnet', 'mugwort'], Alkaid: ['the tail of the Great Bear', 'Venus and the Moon', 'lodestone', 'chicory'], Gienah: ['the wing of the Crow', 'Saturn and Mars', 'onyx', 'burdock'], Spica: ['the ear of wheat in the Virgin\'s hand', 'Venus and Mercury', 'emerald', 'sage'], Arcturus: ['the Bear-Guard', 'Mars and Jupiter', 'jasper', 'plantain'], Alphecca: ['the jewel of the Northern Crown', 'Venus and Mars', 'topaz', 'rosemary'], Antares: ['the heart of the Scorpion', 'Venus and Jupiter', 'sardonyx', 'birthwort'], Vega: ['the falling Vulture, the Lyre', 'Mercury and Venus', 'chrysolite', 'winter savory'], 'Deneb Algedi': ['the tail of the Goat', 'Saturn and Mercury', 'chalcedony', 'marjoram'] };
const STAR_READ = {};
const STAR_NOTE = { Gienah: 'Agrippa names this star the wing of the Crow; this page takes it as Gienah (γ Corvi). Some modern lists use Algorab (δ Corvi), 2°43′ further on.' };
function ptsIn(test) { return STAR_IDS.filter(id => NAT[id] && test(NAT[id])).map(id => `${esc(nm(id))} (${posShort(NAT[id].trop)})`); }
function ringCard(sel, L) {
  const kv = rows => `<div class="tw"><table><tbody>${rows.map(r => `<tr><td class="muted">${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</tbody></table></div>`;
  const ay = E.norm(NAT.asc.trop - NAT.asc.sid);
  if (sel.kind === 'nak') {
    const i = sel.i, g = ganaOf(i), held = STAR_IDS.filter(id => NAT[id] && E.nak(NAT[id].sid).i === i).map(id => `${esc(nm(id))} (pada ${E.nak(NAT[id].sid).pada})`);
    let h = kv([['Nakshatra', `${i + 1} of 27`], ['Span (sidereal)', `${posShort(i * 40 / 3)} to ${posShort((i + 1) * 40 / 3)}`], ['Deity', esc(NAK_INFO[i][0])], ['Symbol', esc(NAK_INFO[i][1])], ['Lord', esc(E.NAK_LORD[i % 9])], ['Gana', g === 'Manushya' ? 'Manushya, the human' : g === 'Rakshasa' ? 'Rakshasa, the night-walkers\'' : 'Deva, the gods\''], ['Yoni', esc(YONI[i])], ['Points here', held.join(', ') || 'none']]);
    h += `<p>${esc(NAK_READ[i] || (held.length ? `${held.length > 1 ? 'These points stand' : 'This point stands'} in a ${g === 'Manushya' ? 'human' : g} star.` : 'No main point of the birth chart stands in this star.'))}</p>`;
    return box(`<span class="g blue">✶</span> ${esc(E.NAK[i])}`, h);
  }
  if (sel.kind === 'knot') {
    const k = KNOT_INFO[sel.i], held = ptsIn(p => E.gandanta(p.sid) && Math.floor(E.norm(p.sid + 10 / 3) / 120) % 3 === sel.i);
    return box(`<span class="g rose">∞</span> Karma knot: ${esc(k[0])}`, kv([['Where', `The last 3°20′ of the water sign and the first 3°20′ of the fire sign (sidereal), ${esc(k[1])}`], ['Points here', held.join(', ') || 'none']]) + `<p>A gandanta, a knot between water and fire, is read as a place where old karma is tied and must be untied.</p><p>${esc(k[2])}</p>`);
  }
  if (sel.kind === 'mans') {
    const i = sel.i, held = ptsIn(p => mansionOf(p.trop) === i), w = 360 / 28;
    return box(`<span class="g blue">☾</span> Mansion ${i + 1}: ${esc(MANSIONS[i])}`, kv([['Name', esc(MANSIONS_I(i))], ['Span (tropical)', `${posShort(i * w)} to ${posShort((i + 1) * w)}`], ['Virtues (Agrippa II.33)', esc(MANS_INFO[i][1])], ['Image (Agrippa II.46)', esc(MANS_INFO[i][2])], ['Points here', held.join(', ') || 'none']]) + `<p>${esc(MANS_READ[i] || 'No main point of the birth chart stands in this mansion.')}</p>`);
  }
  if (sel.kind === 'star') {
    const [n, l] = BEHEN_NOW[sel.i], inf = STAR_INFO[n] || [], near = STAR_IDS.filter(id => NAT[id] && E.sep(l, NAT[id].trop) <= 5).map(id => [id, E.sep(l, NAT[id].trop)]).sort((a, b) => a[1] - b[1]);
    return box(`<span class="g ${near.some(x => x[1] <= 1.5) ? 'rose' : 'blue'}">✶</span> ${esc(n)}`, kv([['Star', esc(inf[0] || '')], ['Position at birth', posShort(l)], ['Nature', esc(inf[1] || '')], ['Stone', esc(inf[2] || '')], ['Plant', esc(inf[3] || '')], ['Within 5° of', near.map(x => `${esc(nm(x[0]))} (${orbFmt(x[1])})`).join(', ') || 'no main point']]) + `<p>${esc(STAR_READ[n] || (near.some(x => x[1] <= 1.5) ? '' : 'No main point of the birth chart stands within 1.5° of this star.'))}</p>${STAR_NOTE[n] ? `<p class="tiny">${esc(STAR_NOTE[n])}</p>` : ''}<p class="tiny">The fifteen Behenian stars, their stones and plants follow Agrippa, Three Books of Occult Philosophy, I.32.</p>`);
  }
  return '';
}
function MANSIONS_I(i) { return MANS_INFO[i][0]; }
function starsPaneBox(L) {
  const by = g => STAR_IDS.filter(id => NAT[id] && ganaOf(E.nak(NAT[id].sid).i) === g).map(nm);
  const knots = STAR_IDS.filter(id => NAT[id] && E.gandanta(NAT[id].sid)).map(nm);
  const yon = ['moon', 'asc', 'sun'].map(id => `${nm(id)}: ${E.nak(NAT[id].sid).name}, the ${YONI[E.nak(NAT[id].sid).i]}`);
  const mm = mansionOf(NAT.moon.trop);
  let h = `<p class="lead">The nakshatras by gana, the karma knots, Agrippa's twenty-eight mansions of the Moon and the fifteen Behenian stars, drawn around the wheel when highlighted. Click any segment, mansion or star for its card in the Inspector.</p>`;
  h += `<div class="lg" style="margin:4px 0 8px"><span class="tiny"><span style="display:inline-block;width:10px;height:10px;background:var(--violet);opacity:.85;vertical-align:middle"></span> Rakshasa &nbsp; <span style="display:inline-block;width:10px;height:10px;background:var(--gold);opacity:.45;vertical-align:middle"></span> Deva &nbsp; <span style="display:inline-block;width:10px;height:10px;background:var(--faint);opacity:.6;vertical-align:middle"></span> human &nbsp; <span style="display:inline-block;width:10px;height:10px;background:var(--rose);vertical-align:middle"></span> knot &nbsp; <span style="display:inline-block;width:10px;height:10px;background:var(--blue);vertical-align:middle"></span> the Moon's mansion</span></div>`;
  h += ul([
    `<strong>Rakshasa stars, the night-walkers':</strong> ${by('Rakshasa').join(', ')}.`,
    `<strong>Deva stars:</strong> ${by('Deva').join(', ')}. <strong>Human stars:</strong> ${by('Manushya').join(', ')}.`,
    `<strong>In the karma knots:</strong> ${knots.join(', ') || 'none'}.`,
    `<strong>The animals:</strong> ${yon.join('; ')}.`,
    `<strong>The Moon's mansion:</strong> ${mm + 1}, ${MANSIONS[mm]}, ${MANS_INFO[mm][0]}.`,
    `<strong>Behenian stars on the chart:</strong> ${STAR_HITS.map(h => `${h[0]} with ${h[2].map(x => nm(x[0]) + ' (' + orbFmt(x[1]) + ')').join(', ')}`).join('; ') || 'none'}.`
  ]);
  return h;
}
function serpentBody(ax, ay, bx, by, cx, cy) { // head at a (Rahu), tail at b (Ketu)
  const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy);
  let pts = [];
  if (len < 70) { // coiled: the nodes share a sign
    const mx = (ax + bx) / 2, my = (ay + by) / 2, N = 90;
    for (let i = 0; i <= N; i++) { const t = i / N, th = t * Math.PI * 5, rad = 34 - 26 * t; pts.push([mx + rad * Math.cos(th), my + rad * Math.sin(th)]); }
    pts.reverse();
  } else {
    const ux = dx / len, uy = dy / len, nx = -uy, ny = ux, N = 80;
    for (let i = 0; i <= N; i++) { const t = i / N, amp = Math.min(30, len * .09) * Math.pow(Math.sin(Math.PI * t), .7), w = amp * Math.sin(2 * Math.PI * 1.75 * t); pts.push([ax + dx * t + nx * w, ay + dy * t + ny * w]); }
  }
  // outline polygon tapering from head to tail
  const L_ = [], Rr = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty) || 1, t = i / (pts.length - 1);
    const w = 1 + 5.5 * Math.pow(1 - t, .6) * Math.min(1, t * 12 + .4);
    L_.push([pts[i][0] - ty / tl * w, pts[i][1] + tx / tl * w]); Rr.push([pts[i][0] + ty / tl * w, pts[i][1] - tx / tl * w]);
  }
  const poly = L_.concat(Rr.reverse()).map(p => f1(p[0]) + ' ' + f1(p[1])).join(' L');
  const spine = pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join(' L');
  const h0 = pts[0], h1 = pts[3], hx = h0[0] - h1[0], hy = h0[1] - h1[1], hl = Math.hypot(hx, hy) || 1, ang = Math.atan2(hy, hx) * 180 / Math.PI;
  let s = `<g pointer-events="none">`;
  s += `<path d="M${spine}" fill="none" stroke="var(--teal)" stroke-width="16" opacity=".10" stroke-linecap="round"/>`;
  s += `<path d="M${poly} Z" fill="url(#serpGrad)" opacity=".92"/>`;
  s += `<path class="slither" d="M${spine}" fill="none" stroke="var(--bg)" stroke-width="1.6" stroke-dasharray="2 5" opacity=".75"/>`;
  s += `<g transform="translate(${f1(h0[0] + hx / hl * 4)} ${f1(h0[1] + hy / hl * 4)}) rotate(${ang.toFixed(1)})"><path d="M11 0 l6 -2.5 M11 0 l6 2.5" stroke="var(--rose)" stroke-width="1.1" fill="none"/><ellipse cx="0" cy="0" rx="10" ry="7" fill="var(--teal)"/><circle cx="3.5" cy="-3" r="1.6" fill="var(--bg)"/><circle cx="3.5" cy="3" r="1.6" fill="var(--bg)"/></g>`;
  return s + `</g>`;
}
const SERP_DEFS = `<defs><linearGradient id="serpGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--teal)"/><stop offset=".55" stop-color="var(--violet)"/><stop offset="1" stop-color="var(--gold)"/></linearGradient></defs>`;
function wheelSVG(L) {
  const W = 720, cx = 360, cy = 360, bi = !!L.outer;
  const rZo = 350, rZi = 308, rDiv = 252;
  const outerTracks = [288, 264], innerTracks = bi ? [230, 206, 182] : [284, 258, 232], rHn = bi ? 160 : 208, rAsp = bi ? 146 : 192;
  const asc = L.asc == null ? 0 : L.asc;
  const ang = lon => (180 + (lon - asc)) * Math.PI / 180;
  const X = (lon, r) => cx + r * Math.cos(ang(lon)), Y = (lon, r) => cy - r * Math.sin(ang(lon));
  const T = threadIds(); const STW = S.threads.stars && starsFrame(L); let s = `<svg viewBox="${STW ? '-185 -185 1090 1090' : `0 0 ${W} ${W}`}" role="img" aria-label="${esc(L.caption)}" xmlns="http://www.w3.org/2000/svg" style="font-family:var(--glyph)">`;
  s += SERP_DEFS;
  s += `<g pointer-events="none"><circle cx="${cx}" cy="${cy}" r="${rZo}" fill="var(--panel2)" stroke="var(--line2)"/><circle cx="${cx}" cy="${cy}" r="${rZi}" fill="var(--panel)" stroke="var(--line2)"/>`;
  for (let i = 0; i < 12; i++) {
    const a0 = i * 30, el = ELEM[i % 4];
    s += `<line x1="${f1(X(a0, rZi))}" y1="${f1(Y(a0, rZi))}" x2="${f1(X(a0, rZo))}" y2="${f1(Y(a0, rZo))}" stroke="var(--line2)"/>`;
    s += `<text x="${f1(X(a0 + 15, 327))}" y="${f1(Y(a0 + 15, 327))}" fill="var(--${el})" font-size="20" text-anchor="middle" dominant-baseline="central">${SG[i]}︎</text>`;
    for (let d = 5; d < 30; d += 5) s += `<line x1="${f1(X(a0 + d, rZi))}" y1="${f1(Y(a0 + d, rZi))}" x2="${f1(X(a0 + d, rZi + (d % 10 ? 4 : 7)))}" y2="${f1(Y(a0 + d, rZi + (d % 10 ? 4 : 7)))}" stroke="var(--faint)" stroke-width=".6"/>`;
  }
  if (bi) s += `<circle cx="${cx}" cy="${cy}" r="${rDiv}" fill="none" stroke="var(--line2)" stroke-dasharray="2 4"/>`;
  s += `</g>`;
  if (S.threads.serpent) s += serpentRing(L, X, Y, rZi, rZo);
  if (STW) s += starsRing(L, X, Y);
  // houses
  if (L.cusps) {
    L.cusps.forEach((c, i) => {
      const angle = !L.whole && (i === 0 || i === 3 || i === 6 || i === 9);
      s += `<line x1="${f1(X(c, rAsp))}" y1="${f1(Y(c, rAsp))}" x2="${f1(X(c, bi ? rDiv : rZi))}" y2="${f1(Y(c, bi ? rDiv : rZi))}" stroke="${angle ? 'var(--gold2)' : 'var(--line2)'}" stroke-width="${angle ? 1.6 : .8}" ${L.whole ? 'stroke-dasharray="3 4"' : ''} pointer-events="none"/>`;
      const nx = L.cusps[(i + 1) % 12], mid = E.norm(c + E.norm(nx - c) / 2);
      s += `<g class="hn click" role="button" aria-label="House ${i + 1}" data-house="${i + 1}" tabindex="0" style="cursor:pointer"><circle cx="${f1(X(mid, rHn))}" cy="${f1(Y(mid, rHn))}" r="10" fill="transparent"/><text x="${f1(X(mid, rHn))}" y="${f1(Y(mid, rHn))}" fill="var(--muted)" font-size="11" font-family="var(--mono)" text-anchor="middle" dominant-baseline="central">${i + 1}</text></g>`;
    });
    if (!L.whole) { const lab = (lon, t) => `<text x="${f1(X(lon, rAsp - 13))}" y="${f1(Y(lon, rAsp - 13))}" fill="var(--gold)" font-size="9" font-family="var(--mono)" font-weight="700" text-anchor="middle" dominant-baseline="central" pointer-events="none">${t}</text>`; s += lab(L.cusps[0], 'AC') + lab(L.cusps[9], 'MC') + lab(L.cusps[6], 'DC') + lab(L.cusps[3], 'IC'); }
  }
  s += `<circle cx="${cx}" cy="${cy}" r="${rAsp}" fill="none" stroke="var(--line)" pointer-events="none"/>`;
  // aspect lines
  const posOf = {}; const all = (L.inner || []).concat(L.outer || []); all.forEach(p => posOf[p.key] = p.lon);
  const natKey = id => (L.name === 'return') ? 'o:' + id : 'n:' + id;
  const sw = (a1, b1, type, op, a) => { const sel = a && S.sel && S.sel.kind === 'aspect' && S.sel.a && S.sel.a[0] === a.a && S.sel.a[1] === a.b; return `<line ${a ? `class="asp" data-asp='${esc(JSON.stringify([a.a, a.b, a.type]))}'` : ''} x1="${f1(X(a1, rAsp))}" y1="${f1(Y(a1, rAsp))}" x2="${f1(X(b1, rAsp))}" y2="${f1(Y(b1, rAsp))}" stroke="${ASP_COLOR[type] || 'var(--muted)'}" stroke-width="${sel ? 3 : 1.2}" opacity="${op}" style="cursor:pointer"/>`; };
  (L.name === 'return' ? (L.internal || []).slice(0, 14) : []).forEach(a => { s += sw(posOf[a.a], posOf[a.b], a.type, .5); });
  (L.aspects || []).slice(0, L.outer ? 18 : (LAYERS[L.name].n ? 80 : 40)).forEach(a => {
    let A1 = a.cross ? (posOf[a.a] != null ? posOf[a.a] : posOf['n:' + a.a]) : posOf['n:' + a.a], B1 = a.cross ? posOf[natKey(a.b)] : posOf['n:' + a.b];
    if (L.name === 'draconic') { A1 = posOf['n:' + a.a]; B1 = posOf['o:' + a.b]; }
    if (A1 == null || B1 == null) return;
    const hl = T.any && (T.set.has(a.aid || a.a) || T.set.has(a.b));
    s += sw(A1, B1, a.type, T.any ? (hl ? .95 : .1) : .68, a);
  });
  // the serpent's body, from Rahu to Ketu of the chart's own serpent
  if (S.threads.serpent) {
    const ring = L.name === 'return' ? L.outer : L.inner;
    const ra = ring.find(p => p.id === 'node_true'), ke = ring.find(p => p.id === 'snode_true');
    if (ra && ke) s += serpentBody(X(ra.lon, rAsp - 8), Y(ra.lon, rAsp - 8), X(ke.lon, rAsp - 8), Y(ke.lon, rAsp - 8), cx, cy);
  }
  // points
  if (L.outer) layoutTracks(L.outer, outerTracks, 25).forEach(q => { s += pointDisc(q, L, true, X, Y, outerTracks[q.t], T, rZi, -1); });
  layoutTracks(L.inner, innerTracks, 25).forEach(q => { s += pointDisc(q, L, false, X, Y, innerTracks[q.t], T, bi ? rDiv : rZi, -1); });
  return s + `</svg>`;
}
// ---------- North Indian diamond ----------
function diamondSVG(L) {
  const Sz = 700, o = 10, W = 720, h = Sz / 2, q = Sz / 4;
  const P = { TL: [0, 0], TM: [h, 0], TR: [Sz, 0], ML: [0, h], C: [h, h], MR: [Sz, h], BL: [0, Sz], BM: [h, Sz], BR: [Sz, Sz], a: [q, q], b: [3 * q, q], c: [q, 3 * q], d: [3 * q, 3 * q] };
  const H = [['TM', 'b', 'C', 'a', 'C'], ['TL', 'TM', 'a', 'a'], ['TL', 'a', 'ML', 'a'], ['ML', 'a', 'C', 'c', 'C'], ['ML', 'c', 'BL', 'c'], ['BL', 'c', 'BM', 'c'], ['BM', 'c', 'C', 'd', 'C'], ['BM', 'd', 'BR', 'd'], ['BR', 'd', 'MR', 'd'], ['MR', 'd', 'C', 'b', 'C'], ['MR', 'b', 'TR', 'b'], ['TR', 'b', 'TM', 'b']];
  const ring = L.name === 'transits' || L.name === 'progressed' ? L.outer : L.inner;
  const vedicFrame = L.name === 'sidereal' || !!LAYERS[L.name].n;
  const lagSign = Math.floor(E.norm(L.asc) / 30);
  const T = threadIds();
  const st = S.threads.serpent && S.station ? (C.SERPENT_STATIONS || []).find(x => x.num === S.station) : null;
  let s = `<svg viewBox="0 0 ${W} ${W}" role="img" aria-label="North Indian chart" xmlns="http://www.w3.org/2000/svg" style="font-family:var(--glyph)">${SERP_DEFS}<g transform="translate(${o} ${o})">`;
  s += `<rect x="0" y="0" width="${Sz}" height="${Sz}" fill="var(--panel)" stroke="var(--gold2)" stroke-width="1.5"/>`;
  H.forEach((hh, i) => {
    const verts = hh.slice(0, hh.length === 5 ? 4 : 3).map(k => P[k]), inner = P[hh[hh.length - 1]];
    const cen = [verts.reduce((m, v) => m + v[0], 0) / verts.length, verts.reduce((m, v) => m + v[1], 0) / verts.length];
    const sign = (lagSign + i) % 12, el = ELEM[sign % 4], house = i + 1;
    const selH = S.sel && S.sel.kind === 'house' && S.sel.n === house;
    s += `<polygon ${L.whole ? `class="hn click" role="button" aria-label="House ${house}" data-house="${house}" tabindex="0"` : ''} points="${verts.map(v => v.join(',')).join(' ')}" fill="${selH ? 'color-mix(in srgb, var(--gold) 12%, var(--panel))' : i % 3 === 0 ? 'var(--panel2)' : 'var(--panel)'}" stroke="var(--gold2)" stroke-width="1" style="${L.whole ? 'cursor:pointer' : ''}"/>`;
    const lx = inner[0] + (cen[0] - inner[0]) * (hh.length === 5 ? .2 : .32), ly = inner[1] + (cen[1] - inner[1]) * (hh.length === 5 ? .2 : .32);
    s += `<text x="${f1(lx)}" y="${f1(ly)}" fill="var(--${el})" font-size="13" font-family="var(--mono)" font-weight="700" text-anchor="middle" dominant-baseline="central" pointer-events="none">${sign + 1}</text>`;
    s += `<text x="${f1(lx)}" y="${f1(ly + 14)}" fill="var(--${el})" font-size="11" text-anchor="middle" dominant-baseline="central" pointer-events="none" opacity=".8">${SG[sign]}︎</text>`;
    const inHouse = ring.filter(p => p.id !== 'asc' && Math.floor(E.norm(p.lon) / 30) === sign);
    const per = hh.length === 5 ? 4 : 3, gapX = 34, gapY = 34, rows = Math.ceil(inHouse.length / per);
    // triangles: shift points from the centroid toward the wide side
    let ccx = cen[0], ccy = cen[1];
    if (hh.length === 4) { ccx = cen[0] + (cen[0] - inner[0]) * .12; ccy = cen[1] + (cen[1] - inner[1]) * .12; }
    if (house === 1) { s += `<text x="${h}" y="${q - 52}" fill="var(--gold)" font-size="10" font-family="var(--mono)" font-weight="700" text-anchor="middle" pointer-events="none">LAGNA · ${LAYERS[L.name].n ? SIGNS[lagSign].toUpperCase() : posShort(L.asc)}</text>`; ccy += 10; }
    inHouse.forEach((p, k) => {
      const row = Math.floor(k / per), inRow = Math.min(per, inHouse.length - row * per), col = k % per;
      const side = hh.length === 4 && [3, 5, 9, 11].includes(house);
      let x = side ? ccx + (row - (rows - 1) / 2) * gapX : ccx + (col - (inRow - 1) / 2) * gapX, y = side ? ccy + (col - (inRow - 1) / 2) * gapY : ccy + (row - (rows - 1) / 2) * gapY;
      x = Math.max(16, Math.min(Sz - 16, x)); y = Math.max(16, Math.min(Sz - 16, y));
      const dim = T.any && !T.set.has(p.id), selected = S.sel && S.sel.kind === 'point' && S.sel.key === p.key, colr = ptColor(p, L, false);
      const g = GLYPH[p.id] || '•', isTxt = g.length > 1;
      s += `<g class="pt click" role="button" data-key="${p.key}" data-id="${p.id}" tabindex="0" style="cursor:pointer" opacity="${dim ? .3 : 1}"><title>${esc(p.name || nm(p.id))} ${posShort(p.lon)}</title>`;
      if (st && st.bodyIds.includes(p.id)) s += `<circle class="pulse" cx="${f1(x)}" cy="${f1(y)}" r="17" fill="none" stroke="var(--teal)" stroke-width="2.2"/>`;
      if (T.any && T.set.has(p.id)) { const tc = T.on.find(t => THREADS[t].ids.includes(p.id)); s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="15" fill="none" stroke="var(--${tc === 'lilith' ? 'rose' : tc === 'serpent' ? 'teal' : 'violet'})" stroke-width="1.8"/>`; }
      s += `<circle class="hit" cx="${f1(x)}" cy="${f1(y)}" r="12.5" fill="${selected ? 'color-mix(in srgb, var(--gold) 28%, var(--panel))' : 'var(--panel)'}" stroke="${selected ? 'var(--gold)' : colr}" stroke-width="${selected ? 2 : 1.1}"/>`;
      s += `<text x="${f1(x)}" y="${f1(y + .5)}" fill="${colr}" font-size="${isTxt ? 9 : 14}" ${isTxt ? 'font-family="var(--mono)" font-weight="700"' : ''} text-anchor="middle" dominant-baseline="central" pointer-events="none">${g}${isTxt ? '' : '︎'}</text>`;
      if (SUB[p.id]) s += `<text x="${f1(x + 9)}" y="${f1(y + 10)}" fill="${colr}" font-size="7.5" font-family="var(--mono)" font-weight="700" pointer-events="none">${SUB[p.id]}</text>`;
      if (p.retro) s += `<text x="${f1(x + 9)}" y="${f1(y - 7)}" fill="var(--muted)" font-size="7" font-family="var(--mono)" pointer-events="none">R</text>`;
      s += `</g>`;
    });
  });
  if (S.threads.serpent) { // the serpent across the diamond: from Rahu's house to Ketu's
    const ra = (L.name === 'return' ? L.outer : ring).find(p => p.id === 'node_true'), ke = (L.name === 'return' ? L.outer : ring).find(p => p.id === 'snode_true');
    if (ra && ke) {
      const cenOf = lon => { const i = (Math.floor(E.norm(lon) / 30) - lagSign + 12) % 12, hh = H[i], verts = hh.slice(0, hh.length === 5 ? 4 : 3).map(k => P[k]); return [verts.reduce((m, v) => m + v[0], 0) / verts.length, verts.reduce((m, v) => m + v[1], 0) / verts.length]; };
      const A_ = cenOf(ra.lon), B = cenOf(ke.lon);
      s += serpentBody(A_[0], A_[1] - 30, B[0], B[1] - 30, h, h);
    }
  }
  return s + `</g></svg>`;
}
function chartView(L) {
  const z = S.zoom || 1, isD = S.view === 'diamond';
  const svg = isD && tu() ? '<p class="empty" role="note">The diamond chart is drawn from the rising sign, which needs the birth time. Use the wheel, or add the time with Edit.</p>' : isD ? diamondSVG(L) : wheelSVG(L);
  return `<div class="wtools"><div class="seg sm" role="group" aria-label="Chart style"><button data-view="wheel" class="${isD ? '' : 'on'}">Wheel</button><button data-view="diamond" class="${isD ? 'on' : ''}">Diamond</button></div><span style="flex:1"></span><button class="chip" data-zoom="-1" aria-label="Zoom out">−</button><span class="mono tiny">${Math.round(z * 100)}%</span><button class="chip" data-zoom="1" aria-label="Zoom in">+</button>${z !== 1 ? '<button class="chip" data-zoom="0">Fit</button>' : ''}</div><div class="wscroll"><div class="wzoom" style="width:${z * 100}%">${svg}</div></div>`;
}
// ---------- shared fragments ----------
const box = (title, inner, cls) => `<section class="box ${cls || ''}">${title ? `<h3>${title}</h3>` : ''}${inner}</section>`;
const table = (heads, rows, opts = {}) => `<div class="tw"><table><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
const tr = (cells, attrs) => `<tr ${attrs || ''}>${cells.map(c => `<td>${c}</td>`).join('')}</tr>`;
const ul = items => `<ul class="list">${items.filter(Boolean).map(i => `<li>${i}</li>`).join('')}</ul>`;
const ol = items => `<ol class="list">${items.filter(Boolean).map(i => `<li>${i}</li>`).join('')}</ol>`;
const P = t => `<p>${t}</p>`;
const rankPill = r => { r = String(r || ''); const c = /^Very/.test(r) ? 'vs' : /^Strong/.test(r) ? 's' : /^(Marked|Mixed|Open)/.test(r) ? 'm' : /^Needs/.test(r) ? 'c' : ''; return `<span class="pill ${c}">${esc(r)}</span>`; };
function currentDasha(date) { const d = date || S.date; const md = DASHA.find(m => d >= m.start && d < m.end); const ad = md && md.antar.find(a => d >= a.start && d < a.end); return { md, ad }; }
function chapterOf(date) { const { md, ad } = currentDasha(date); return md ? `${md.lord}–${ad ? ad.lord : ''}` : ''; }
function sidLabel(sid) { const n = E.nak(sid); return `${posShort(sid)} · ${n.name} ${n.pada}`; }
// ---------- inspector ----------
function selBar() {
  const b = S.back && TABS.find(x => x[0] === S.back.tab);
  return `<div class="selbar">${b ? `<button type="button" class="chip" data-selback>← Back to ${b[1].toLowerCase()}</button>` : ''}<button type="button" class="chip" data-selclose aria-label="Close: show the chart overview">✕ Close</button></div>`;
}
function inspector(L) {
  const sel = S.sel;
  if (!sel) { S.back = null; return overview(L); }
  return selBar() + inspectSel(sel, L);
}
function inspectSel(sel, L) {
  if (sel.kind === 'house') return houseCard(sel.n, L);
  if (sel.kind === 'aspect') return aspectCard(sel.a, L);
  if (['nak', 'knot', 'mans', 'star'].includes(sel.kind)) return ringCard(sel, L);
  return elementCard(sel, L) + pointCard(sel, L);
}
function overview(L) {
  const { md, ad } = currentDasha(new Date()), ph = E.moonPhase(new Date());
  const sg = (id, f) => SIGNS[Math.floor(NAT[id][f] / 30)];
  const ak = GRAHA.slice().sort((a, b) => (NAT[b].sid % 30) - (NAT[a].sid % 30))[0];
  const lordT = RULER[Math.floor(NAT.asc.trop / 30)], lordS = RULER[Math.floor(NAT.asc.sid / 30)];
  const utc = BIRTH.date.toISOString().slice(0, 16).replace('T', ' ') + ' UT';
  const note = noteOf('overview');
  return box('Natal chart · ' + LAYERS[L.name].label, `${natalChart.wholeSign ? '<p class="note">Placidus houses are undefined at this latitude (near or beyond the polar circle), so whole-sign houses from the rising sign are used instead.</p>' : ''}${note ? noteHTML(note) : NO_NOTES}
    <div class="kv">
      <div><b>Born</b><span>${esc(CUR.date)} ${CUR.time == null ? 'time unknown (12:00 used)' : esc(CUR.time) + ' local'}<br>${esc(utc)} · ${esc(CUR.tz)}</span></div>
      <div><b>Tropical</b><span>☉ ${sg('sun', 'trop')} · ☽ ${sg('moon', 'trop')} · AC ${tu() ? 'unknown' : sg('asc', 'trop')}</span></div>
      <div><b>Sidereal</b><span>☉ ${sg('sun', 'sid')} · ☽ ${sg('moon', 'sid')} · AC ${tu() ? 'unknown' : sg('asc', 'sid')}</span></div>
      <div><b>Chart lord</b><span>${tu() ? 'needs the birth time' : cap(lordT) + ' (tropical) · ' + cap(lordS) + ' (Vedic)'}</span></div>
      <div><b>Atmakaraka</b><span>${cap(ak)}, ${pos(NAT[ak].sid)}</span></div>
      <div><b>Dasha now</b><span>${md ? md.lord : ''}–${ad ? ad.lord : ''} to ${ad ? fdate(ad.end) : ''}</span></div>
      <div><b>Moon now</b><span>${ph.phase}, tithi ${ph.tithi}</span></div>
      <div><b>This layer</b><span>${esc(LAYERS[L.name].group)} · ${esc(LAYERS[L.name].label)}</span></div>
    </div>
    <p class="muted small">${esc(LAYERS[L.name].desc)} Select a point, a house number or an aspect line on the wheel.</p>`);
}
function allSystems(id) {
  const n = NAT[id]; if (!n) return '';
  const cell = (b, v) => `<div><b>${b}</b><span>${v}</span></div>`;
  const v = k => { const x = E.varga(n.sid, k); return SIGNS[x.sign] + (x.deity ? ' · ' + x.deity : ''); };
  const nk = E.nak(n.sid);
  return `<div class="kv">${cell('Tropical', pos(n.trop, true) + (n.placH ? ` · H${n.placH}` : ''))}${cell('Sidereal', pos(n.sid) + (n.vedicH ? ` · Vedic H${n.vedicH}` : ''))}${cell('Nakshatra', `${nk.name} ${nk.pada} · ${nk.lord}`)}${n.drac != null ? cell('Draconic', pos(n.drac)) : ''}${cell('D9', v(9))}${cell('D10', v(10))}${cell('D12', v(12))}${cell('D20', v(20))}${E.gandanta(n.sid) ? cell('Gandanta', 'Yes: a knot between water and fire') : ''}</div>`;
}
function pointCard(sel, L) {
  const id = sel.id, n = NAT[id];
  let ring = '';
  if (sel.key && !sel.key.startsWith('n:') && !sel.key.startsWith('o:') && L.chart) {
    const p = (L.outer || []).concat(L.inner).find(x => x.key === sel.key);
    if (p) {
      const label = { 't:': 'Transiting', 'p:': 'Progressed', 'r:': 'Solar return' }[sel.key.slice(0, 2)] || '';
      const asp = (L.aspects || []).filter(a => a.a === sel.key).map(a => tr([`${a.glyph} ${a.type}`, nm(a.b), orbFmt(a.orb)]));
      ring = box(`${label} ${esc(p.name)}`, `<div class="kv"><div><b>Position</b><span>${pos(p.lon)}${p.retro ? ' ℞' : ''}</span></div><div><b>Sidereal</b><span>${sidLabel(p.sid)}</span></div><div><b>${L.name === 'return' ? 'Return house' : 'Natal house'}</b><span>${p.house || ''}</span></div>${L.name === 'return' ? `<div><b>Natal house</b><span>${E.houseOf(p.lon, NAT_CUSPS)}</span></div>` : ''}</div>${asp.length ? `<h4>To the natal chart</h4>` + table(['Aspect', 'Natal point', 'Orb'], asp) : '<p class="muted small">No contact to the natal chart within orb.</p>'}`);
    }
  }
  if (!n) return ring || overview(L);
  const pl = PL(id);
  let h = ring + box(`<span class="g">${GLYPH[id] || ''}</span> ${esc(nm(id))}`, `<p class="muted small">${esc(cap(pl[0]))}.</p>${allSystems(id)}${id === 'lilith_true' ? `<p class="tiny">${esc(TRUE_LILITH_NOTE)}</p>` : ''}${noteHTML(pointNote(id)) || NO_NOTES}`);
  const asp = NATAL_ASPECTS.filter(a => a.p1 === id || a.p2 === id).sort((x, y) => x.orbVal - y.orbVal).map((a, i) => tr([`${a.glyph} ${a.type}`, nm(a.p1 === id ? a.p2 : a.p1), a.orb], `class="click" tabindex="${i === 0 ? '0' : '-1'}" aria-describedby="kb-hint" data-natasp="${a.id}"`));
  if (asp.length) h += box('Natal aspects', table(['Aspect', 'With', 'Orb'], asp));
  return h;
}
const TRUE_LILITH_NOTE = 'True Lilith is osculating: typically within 4′ of Swiss Ephemeris, up to 11′, limited by the Moon model.';
function houseCard(n, L) {
  if (tu()) return box('Houses', '<p class="note" role="note">Houses are not shown because the birth time is unknown.</p>');
  const hc = C.HOUSE_CUSPS[n - 1], note = noteHTML(noteOf("house" + n)) || NO_NOTES;
  const c = L.cusps ? L.cusps[n - 1] : NAT_CUSPS[n - 1], sgI = Math.floor(E.norm(c) / 30);
  const inH = (L.inner || []).filter(p => L.whole || !L.cusps ? Math.floor(E.norm(p.lon) / 30) === sgI : E.houseOf(p.lon, L.cusps) === n).map(p => nm(p.id));
  const holds = `<p class="small">${inH.length ? 'Points here: ' + inH.map(esc).join(', ') + '.' : 'No points here.'}</p>`;
  if (L.whole || !['tropical', 'transits', 'progressed', 'draconic'].includes(L.name)) {
    return box(`House ${n} · ${esc(LAYERS[L.name].label)}`, `<p>${SIGNS[sgI]} (whole sign)${inH.length ? ': ' + inH.map(esc).join(', ') : ', empty'}.</p>${hc ? `<h4>${esc(hc.title)}</h4><p class="muted small">${esc(hc.whatItDoes)}</p>` : ''}${note}`);
  }
  const ruler = RULER[sgI], rh = NAT[ruler] && NAT[ruler].placH;
  return box(esc(hc.title), `<p class="muted small mono">${esc(hc.archetype)} · cusp ${pos(c, true)}</p><p>${esc(hc.whatItDoes)}</p>${holds}<p class="small">The sign on the cusp is ruled by ${cap(ruler)}${rh ? `, which stands in the ${ORD(rh)} house` : ''}.</p>${note}`);
}
function aspectCard(a, L) {
  if (LAYERS[L.name] && LAYERS[L.name].n) { const x = (L.aspects || []).find(y => y.a === a[0] && y.b === a[1] && y.type === a[2]); if (x) return box(`${x.glyph} ${esc(nm(x.a))} ${x.type} ${esc(nm(x.b))}`, `<p class="mono small muted">by sign in the ${L.name}: ${SIGNS[x.sa]}${x.sa === x.sb ? '' : ' and ' + SIGNS[x.sb]}</p>`); }
  const nat = ['tropical', 'sidereal'].includes(L.name) ? NATAL_ASPECTS.find(x => (x.p1 === a[0] && x.p2 === a[1]) || (x.id === a[0])) : null;
  if (nat) return box(`${nat.glyph} ${esc(nm(nat.p1))} ${nat.type} ${esc(nm(nat.p2))}`, `<p class="mono small muted">orb ${nat.orb}</p><p>${PL(nat.p1)[1]} and ${PL(nat.p2)[1]} ${(MN().asp || {})[nat.type] || ''}.</p>`);
  const x = (L.aspects || []).find(y => y.a === a[0] && y.b === a[1] && y.type === a[2]);
  if (x) return box(`${x.glyph} ${esc(x.a.slice(2) ? nm(x.aid || x.a) : x.a)} ${x.type} natal ${esc(nm(x.b))}`, `<p class="mono small muted">orb ${x.orbStr || orbFmt(x.orb)}</p>`);
  return overview(L);
}
// ---------- positions ----------
function positions(L) {
  const rows = [];
  const pts = L.outer && L.name !== 'draconic' && L.name !== 'return' ? L.outer : L.inner;
  if (LAYERS[L.name].n) {
    const n = LAYERS[L.name].n;
    for (const p of L.inner) { const v = p.varga, h = ((v.sign - L.vlag + 12) % 12) + 1; rows.push(tr([glyphHTML(p.id) + ' ' + esc(nm(p.id)), posShort(p.sid), SIGNS[v.sign], tu() ? '—' : h, v.deity ? `${esc(v.deity)}` : '', v.edge != null ? v.edge.toFixed(2) + '°' : ''], `class="click" tabindex="${rows.length ? '-1' : '0'}" aria-describedby="kb-hint" data-key="${p.key}" data-id="${p.id}"`)); }
    return box(`${L.name} positions`, table(['Point', 'Natal sidereal', `${L.name} sign`, 'House', n >= 12 ? 'Deity' : '', n >= 12 ? 'To edge' : ''], rows) + (n >= 12 ? '<p class="tiny">"To edge" is the distance to the next part: under about 0.1° can move with another ayanamsa; the lagna moves a part in a few minutes of birth time.</p>' : ''));
  }
  for (const p of pts) {
    const nk = E.nak(p.sid);
    const house = tu() ? '—' : L.name === 'tropical' ? `${NAT[p.id] ? NAT[p.id].placH : ''}${NAT[p.id] && NAT[p.id].wsH !== NAT[p.id].placH ? ' (WS ' + NAT[p.id].wsH + ')' : ''}` : L.name === 'sidereal' ? (NAT[p.id] ? NAT[p.id].vedicH : '') : (p.house || E.houseOf(p.lon, L.cusps || NAT_CUSPS));
    rows.push(tr([glyphHTML(p.id) + ' ' + esc(p.name), pos(p.lon) + (p.retro ? ' ℞' : '') + (tu() && p.id === 'moon' ? ' (about ±6°)' : ''), house, `${nk.name} ${tu() && p.id === 'moon' ? '(pada unknown)' : nk.pada}`, nk.lord, E.gandanta(p.sid) ? '<span class="pill vs">knot</span>' : ''], `class="click" tabindex="${rows.length ? '-1' : '0'}" aria-describedby="kb-hint" data-key="${p.key}" data-id="${p.id}"`));
  }
  let extra = '';
  if (L.name === 'return') extra = box('Natal points in the return houses', table(['Natal point', 'Position', 'Return house'], natalIds().filter(id => NAT[id]).map(id => tr([glyphHTML(id) + ' ' + esc(nm(id)), posShort(NAT[id].trop), E.houseOf(NAT[id].trop, L.cusps)]))));
  return box(`${LAYERS[L.name].label} positions`, table(['Point', L.name === 'sidereal' ? 'Sidereal' : 'Position', L.name === 'sidereal' ? 'Vedic house' : 'House', 'Nakshatra', 'Lord', ''], rows) + `<p class="tiny">${esc(L.caption)}</p>`) + extra;
}
function aspectsPane(L) {
  if (LAYERS[L.name].n) return box('Aspects by sign', '<p class="muted small">Divisional charts are read by sign, so these are whole-sign aspects: the same sign, the 3rd or 11th (sextile), 4th or 10th (square), 5th or 9th (trine) and 7th (opposition). The degrees inside a division carry no weight.</p>' + table(['Aspect', 'Point', 'To', 'Signs'], (L.aspects || []).map((a, i) => tr([a.glyph + ' ' + a.type, esc(nm(a.a)), esc(nm(a.b)), SIGNS[a.sa] + (a.sa === a.sb ? '' : ' – ' + SIGNS[a.sb])], `class="click" tabindex="${i === 0 ? '0' : '-1'}" aria-describedby="kb-hint" data-asp='${esc(JSON.stringify([a.a, a.b, a.type]))}'`))));
  const rows = (L.aspects || []).map((a, i) => tr([a.glyph + ' ' + a.type, L.outer && L.name !== 'draconic' ? `${{ 't:': 'transit ', 'p:': 'prog. ', 'r:': 'return ' }[a.a.slice(0, 2)] || ''}${esc(nm(a.aid || a.a))}` : esc(nm(a.a)), (L.outer && L.name !== 'draconic' ? 'natal ' : '') + esc(nm(a.b)), a.orbStr || orbFmt(a.orb)], `class="click" tabindex="${i === 0 ? '0' : '-1'}" aria-describedby="kb-hint" data-asp='${esc(JSON.stringify([a.a, a.b, a.type]))}'`));
  let h = box(L.name === 'return' ? 'Return to natal' : L.outer ? (L.name === 'draconic' ? 'Draconic to natal crossings' : 'To the natal chart') : 'Natal aspects', rows.length ? table(['Aspect', 'Point', 'To', 'Orb'], rows) : '<p class="muted">No contacts within orb.</p>');
  if (L.name === 'return') h += box('Within the return chart', table(['Aspect', 'Point', 'To', 'Orb'], (L.internal || []).map(a => tr([a.glyph + ' ' + a.type, nm(a.aid), nm(a.bid), orbFmt(a.orb)]))));
  return h;
}
// ---------- threads ----------
function threadsPane(L) {
  if (tu()) return box('Threads', '<p class="note" role="note">These readings are built around the rising sign and the houses, which need the birth time. Press Edit and add it to see them.</p>');
  const now = S.date, lc = E.lilithCrossings(NAT.lilith_mean.trop, new Date(now.getTime() - 400 * 864e5), new Date(now.getTime() + 3650 * 864e5), [0, 90, 180, 270]);
  const angName = { 0: 'returns to its natal degree', 90: 'squares its natal degree (waxing)', 180: 'opposes its natal degree', 270: 'squares its natal degree (waning)' };
  const layerLine = (ids, f) => { if (LAYERS[L.name].n) return ids.filter(id => NAT[id]).map(id => { const v = E.varga(NAT[id].sid, LAYERS[L.name].n); return `${esc(nm(id))}: ${SIGNS[v.sign]}, house ${((v.sign - L.vlag + 12) % 12) + 1}${v.deity ? ', ' + v.deity : ''}`; }); return f ? f() : []; };
  const tl = L.chart ? (L.outer || L.inner).find(p => p.id === 'lilith_mean') : null;
  const where = id => `${nm(id)}: ${pos(NAT[id].trop)}, ${E.nak(NAT[id].sid).name} ${E.nak(NAT[id].sid).pada}, house ${NAT[id].placH}`;
  const asps = id => NATAL_ASPECTS.filter(a => (a.p1 === id || a.p2 === id)).slice(0, 5).map(a => `${a.glyph} ${a.type.toLowerCase()} ${esc(nm(a.p1 === id ? a.p2 : a.p1))} (${a.orb})`);
  // Lilith
  let lil = noteHTML(noteOf('lilith_thread')) + ul([
    `<strong>Mean Lilith</strong> (the mean lunar apogee): ${esc(where('lilith_mean'))}.`,
    `<strong>True Lilith</strong> (osculating; typically within 4′ of Swiss Ephemeris, up to 11′, limited by the Moon model): ${esc(where('lilith_true'))}.`,
    asps('lilith_mean').length ? `<strong>Mean Lilith aspects:</strong> ${asps('lilith_mean').join('; ')}.` : ''
  ]);
  const ll = layerLine(THREADS.lilith.ids.slice(0, 3), () => tl ? [`${L.name === 'return' ? 'Return' : L.name === 'progressed' ? 'Progressed' : 'Transiting'} Lilith at ${pos(tl.lon)}, ${L.name === 'return' ? 'return' : 'natal'} house ${tl.house}${(L.aspects || []).filter(a => a.aid === 'lilith_mean').slice(0, 4).map(a => `; ${a.type.toLowerCase()} natal ${nm(a.b)} (${orbFmt(a.orb)})`).join('')}.`] : []);
  if (ll.length) lil += `<h4>In this layer</h4>` + ul(ll);
  lil += `<h4>Lilith cycle (mean Lilith, about 8.85 years)</h4>` + table(['Date', 'Lilith', 'Dasha'], lc.map(c => tr([fdate(c.date), angName[c.angle], chapterOf(c.date)])));
  // Serpent
  const knots = VEDIC.filter(id => NAT[id] && E.gandanta(NAT[id].sid)).map(id => `${nm(id)} (${sidLabel(NAT[id].sid)})`);
  const rahuStars = Object.keys(NAT).filter(id => !EXTRA.includes(id) && ['Rahu', 'Ketu'].includes(E.nak(NAT[id].sid).lord) && !id.includes('node')).map(id => `${nm(id)} (${E.nak(NAT[id].sid).name}, ${E.nak(NAT[id].sid).lord})`);
  const nkOf = id => `${E.nak(NAT[id].sid).name} ${E.nak(NAT[id].sid).pada}`;
  let ser = noteHTML(noteOf('serpent_thread')) + ul([
    `<strong>The gate:</strong> the sidereal rising degree, ${pos(NAT.asc.sid)}, in ${nkOf('asc')}.`,
    `<strong>The spine:</strong> Rahu in ${nkOf('node_true')} (${SIGNS[Math.floor(NAT.node_true.sid / 30)]}), Ketu in ${nkOf('snode_true')} (${SIGNS[Math.floor(NAT.snode_true.sid / 30)]}).`,
    `<strong>In gandanta degrees:</strong> ${knots.join('; ') || 'none'}.`,
    `<strong>Under the nodes' stars:</strong> ${rahuStars.join('; ') || 'none'}.`,
    'Mercury rules the three water-to-fire knot stars (Ashlesha, Jyeshtha, Revati).'
  ]);
  const sl = layerLine(['node_true', 'asc', 'saturn', 'jupiter'], () => L.chart ? (L.aspects || []).filter(a => ['node_true', 'snode_true'].includes(a.aid) || ['node_true', 'snode_true'].includes(a.b)).slice(0, 5).map(a => `${nm(a.aid)} ${a.type.toLowerCase()} natal ${nm(a.b)} (${orbFmt(a.orb)})`) : []);
  if (sl.length) ser += `<h4>In this layer</h4>` + ul(sl);
  // Saturn and the Moon
  const dignityOf = id => { const s = Math.floor(NAT[id].sid / 30), dg = dignity(id, s); return `${SIGNS[s]}${dg ? ', ' + dg : ''}`; };
  let mo = noteHTML(noteOf('mother_thread')) + ul([
    `<strong>The Moon:</strong> ${pos(NAT.moon.trop)}, house ${NAT.moon.placH}; sidereally ${dignityOf('moon')}, ${nkOf('moon')}${Math.floor(NAT.moon.sid / 30) === Math.floor(NAT.moon.trop / 30) ? ' (same sign in both zodiacs)' : ''}.`,
    `<strong>Saturn:</strong> ${pos(NAT.saturn.trop)}, house ${NAT.saturn.placH}${NAT.saturn.retro ? ' ℞' : ''}; sidereally ${dignityOf('saturn')}, ${nkOf('saturn')}.`,
    asps('moon').length ? `<strong>Moon aspects:</strong> ${asps('moon').join('; ')}.` : '',
    asps('saturn').length ? `<strong>Saturn aspects:</strong> ${asps('saturn').join('; ')}.` : ''
  ]);
  const ml = layerLine(['moon', 'saturn', 'lilith_mean'], () => L.chart ? (L.aspects || []).filter(a => ['moon', 'saturn'].includes(a.b) || ['moon', 'saturn'].includes(a.aid)).slice(0, 5).map(a => `${nm(a.aid)} ${a.type.toLowerCase()} natal ${nm(a.b)} (${orbFmt(a.orb)})`) : []);
  if (ml.length) mo += `<h4>In this layer</h4>` + ul(ml);
  const toggle = t => `<button class="chip thread ${t} ${S.threads[t] ? 'on' : ''}" data-thread="${t}">${S.threads[t] ? 'Highlighted' : 'Highlight on the wheel'}</button>`;
  return box(`<span class="g rose">⚸</span> Lilith ${toggle('lilith')}`, lil) + box(`<span class="g teal">☊</span> The Serpent ${toggle('serpent')}`, ser) + box(`<span class="g violet">♄</span> ${esc(R(THREADS.mother.label))} ${toggle('mother')}`, mo) + box(`<span class="g blue">✶</span> ${esc(THREADS.stars.label)} ${toggle('stars')}`, starsPaneBox(L));
}
// ---------- timing ----------
const LORD_COLOR = { Ketu: '#9aa0b5', Venus: '#e7a6c8', Sun: '#f2c14e', Moon: '#d9dde8', Mars: '#ef6f5c', Rahu: '#7fd3c3', Jupiter: '#f0a64b', Saturn: '#8f8fd8', Mercury: '#86d38a' };
function timingPane(L) {
  const now = S.date, { md, ad } = currentDasha(now), p = place();
  const by0 = BIRTH.date.getUTCFullYear(), span0 = Date.UTC(by0, 0, 1), span1 = Date.UTC(by0 + 81, 0, 1), pct = t => ((t - span0) / (span1 - span0) * 100);
  let bar = `<div class="bar">${DASHA.filter(m => m.end.getTime() > span0 && m.start.getTime() < span1).map(m => `<div style="width:${pct(Math.min(m.end, span1)) - pct(Math.max(m.start, span0))}%;background:${LORD_COLOR[m.lord]}" title="${m.lord} ${iso(m.start)} to ${iso(m.end)}">${m.lord}</div>`).join('')}<span class="now" style="left:${Math.max(0, Math.min(100, pct(now.getTime())))}%"></span></div><p class="tiny">Mahadashas from birth to ${by0 + 80}; the line marks the chosen date.</p>`;
  const adRows = md ? md.antar.map((a, i) => tr([a.lord, fdate(a.start), fdate(a.end)], a === ad ? 'class="cur"' : '')) : [];
  let h = box('Vimshottari dasha', `<p class="lead">${md ? `${md.lord} mahadasha (${iso(md.start)} to ${iso(md.end)}), ${ad.lord} antardasha until ${fdate(ad.end)}.` : ''}</p>${bar}<h4>Antardashas of ${md ? md.lord : ''}</h4>${table(['Period', 'From', 'To'], adRows)}`);
  // sky now
  const ph = E.moonPhase(now), tch = E.chart(now, p.lat, p.lng), mn = tch.pts.Moon;
  const ph24 = E.planetaryHours(now, p.lat, p.lng) || { hours: [], ruler: '—', sunrise: null, sunset: null, none: true }, cur = ph24.hours.find(x => now >= x.start && now < x.end);
  h += box(`The sky · ${fdt(now)} · ${esc(p.name)}`, `<div class="kv"><div><b>Moon</b><span>${pos(mn.lon)}<br>${E.nak(mn.sid).name} ${E.nak(mn.sid).pada}</span></div><div><b>Phase</b><span>${ph.phase}, tithi ${ph.tithi} (${ph.waxing ? 'waxing' : 'waning'})</span></div><div><b>Day ruler</b><span>${ph24.ruler}</span></div><div><b>Hour</b><span>${cur ? `${cur.n} · ${cur.ruler}` : 'outside the day computed'}</span></div><div><b>Sunrise · sunset</b><span>${ph24.none ? 'the Sun does not rise or set' : ftime(ph24.sunrise) + ' · ' + ftime(ph24.sunset)}</span></div><div><b>Lilith now</b><span>${pos(tch.pts.Lilith.lon)}</span></div></div>
    <h4>Planetary hours for this day</h4>${ph24.none ? '<p class="muted small">The Sun does not rise or set at this place on this day, so there are no planetary hours.</p>' : table(['Hour', 'Ruler', 'From', 'To'], ph24.hours.map(x => tr([x.n, x.ruler, ftime(x.start), ftime(x.end)], x === cur ? 'class="cur"' : '')))}<p class="tiny">Chaldean order from sunrise; day hours are a twelfth of sunrise to sunset, night hours a twelfth of sunset to the next sunrise.</p>`);
  // progressions summary
  const pr = E.progressed(BIRTH.date, BIRTH.lat, BIRTH.lng, now, natalChart);
  const phaseName = ['New', 'Crescent', 'First quarter', 'Gibbous', 'Full', 'Disseminating', 'Last quarter', 'Balsamic'][Math.floor(pr.elong / 45)];
  const phaseMeaning = { New: 'a new 30-year cycle seeded', Crescent: 'pushing the new against the old', 'First quarter': 'crisis in action, building', Gibbous: 'refining and perfecting', Full: 'fulfillment, seeing clearly', Disseminating: 'sharing what was learned', 'Last quarter': 'crisis in consciousness, reorienting', Balsamic: 'release, surrender and seeding: endings that prepare a new start' };
  const nextPhase = findProgPhase(now, Math.floor(pr.elong / 45) * 45 + 45);
  h += box('Progressed Moon', `<p><strong>${phaseName}</strong> progressed lunar phase: ${phaseMeaning[phaseName]}. Progressed Moon at ${pos(pr.pts.Moon.lon)} (natal house ${pr.pts.Moon.house}); progressed Sun at ${pos(pr.pts.Sun.lon)}. The next phase begins about ${nextPhase ? fdate(nextPhase) : '—'}.</p>`);
  return h;
}
function findProgPhase(from, target) { target = E.norm(target); let t = from.getTime(); const el = d => E.progressed(BIRTH.date, BIRTH.lat, BIRTH.lng, new Date(d), natalChart).elong; let prev = E.norm(el(t) - target); for (let k = 0; k < 140; k++) { const t2 = t + 30 * 864e5; const v = E.norm(el(t2) - target); if (v < prev && prev > 300 && v < 60) { let lo = t, hi = t2; for (let j = 0; j < 25; j++) { const mid = (lo + hi) / 2; E.norm(el(mid) - target) > 180 ? lo = mid : hi = mid; } return new Date(hi); } t = t2; prev = v; } return null; }
// ---------- reading ----------
// ---------- readings: every chart, every element, every interaction ----------
const RULER = ['mars', 'venus', 'mercury', 'moon', 'sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'saturn', 'jupiter'];
const EXALT = { sun: 0, moon: 1, mars: 9, mercury: 5, jupiter: 3, venus: 11, saturn: 6 };
const GRAHA = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'];
const ORD = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 > 10 && n % 100 < 14) ? 0 : (n % 10 < 4 ? n % 10 : 0)] || 'th');
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const andList = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];

const RDX = () => C.READINGS || {};
const MN = () => RDX().MEAN || {};
const PL = id => ((MN().planet || {})[id] || [nm(id), nm(id)]);
function dignity(id, sign) { if (!(id in EXALT)) return ''; if (EXALT[id] === sign) return 'exalted'; if ((EXALT[id] + 6) % 12 === sign) return 'debilitated'; if (RULER[sign] === id) return 'in its own sign'; return ''; }
function lordOf(id, lag) { if (!GRAHA.includes(id)) return []; const out = []; for (let s = 0; s < 12; s++) if (RULER[s] === id) out.push(((s - lag + 12) % 12) + 1); return out.sort((a, b) => a - b); }
function houseMean(layerName, h) { const M = MN(), n = LAYERS[layerName] && LAYERS[layerName].n; const v = n && M.vhouse && M.vhouse[String(n)]; return (v ? v[h - 1] : (M.house || [])[h - 1]) || ''; }
// one row per element of the chart
function elementsFor(L) {
  const name = L.name, n = LAYERS[name].n, M = MN(), out = [];
  const timing = ['transits', 'progressed'].includes(name);
  const ring = timing ? L.outer : L.inner;
  const sidLag = Math.floor(SID_ASC / 30);
  for (const p of ring) {
    const id = p.id; let sign, house, tags = [], extra = [];
    if (name === 'tropical') { sign = Math.floor(E.norm(p.lon) / 30); house = NAT[id] && NAT[id].placH; }
    else if (name === 'draconic') { sign = Math.floor(E.norm(p.lon) / 30); house = NAT[id] && NAT[id].placH; }
    else if (name === 'sidereal') { sign = Math.floor(E.norm(p.sid) / 30); house = (sign - sidLag + 12) % 12 + 1; }
    else if (n) { sign = p.varga.sign; house = (sign - L.vlag + 12) % 12 + 1; }
    else if (name === 'return') { sign = Math.floor(E.norm(p.lon) / 30); house = p.house; }
    else { sign = Math.floor(E.norm(p.lon) / 30); house = E.houseOf(p.lon, NAT_CUSPS); }
    if (id === 'asc' && !timing) house = 1;
    const pl = PL(id), sm = (M.sign || [])[sign] || '', hm = houseMean(name, house);
    let text;
    if (timing) text = `${cap(pl[0])}, moving ${sm}, crosses the natal ${ORD(house)} house: ${hm}.`;
    else if (name === 'return') text = `For the year, ${pl[0]} ${/ and /.test(pl[0].split(':')[0]) ? 'are' : 'is'} at work ${sm}, in the return\'s ${ORD(house)} house: ${hm}. It falls in the natal ${ORD(E.houseOf(p.lon, NAT_CUSPS))}.`;
    else if (id === 'asc') text = `The rising sign: ${pl[0]}, entered ${sm}.`;
    else text = `${cap(pl[0])}, ${sm}, in the field of ${hm}.`;
    // Vedic detail
    const vedic = name === 'sidereal' || n || timing || name === 'return';
    if (vedic && (name === 'sidereal' || timing || name === 'return')) { const nk = E.nak(p.sid), nd = (M.nak || {})[nk.name]; if (nd) extra.push(`Star: ${nk.name} ${nk.pada}, ruled by ${nk.lord}, under ${nd[0]}: ${nd[1]}.`); if (E.gandanta(p.sid)) tags.push('gandanta knot'); }
    if (n && p.varga.deity) { const dd = (M.deity || {})[p.varga.deity]; extra.push(`Portion: ${p.varga.deity}${dd ? ', ' + dd : ''}.`); }
    if (name === 'sidereal' || n) {
      const dg = dignity(id, sign); if (dg) tags.push(dg);
      const lag = name === 'sidereal' ? sidLag : L.vlag, lo = lordOf(id, lag);
      if (lo.length) extra.push(`Rules the ${andList(lo.map(ORD))} ${lo.length > 1 ? 'houses' : 'house'}${lo.includes(house) ? ', and sits in one of them' : ''}.`);
      if (n && NAT[id]) { const d1 = Math.floor(NAT[id].sid / 30); if (d1 === sign && id !== 'asc') tags.push(n === 9 ? 'vargottama' : 'same sign as the birth chart'); }
    }
    if (p.retro) tags.push('retrograde');
    const ov = ((RDX().RD || {})[name] || {}).focus; if (ov && ov[id]) extra.push(ov[id]);
    out.push({ id, key: p.key, name: p.name || nm(id), sign, house, tags, text, extra, lon: p.lon });
  }
  return out;
}
function elementHTML(e, L) {
  const tagH = e.tags.length ? ' · ' + e.tags.map(t => `<span class="pill ${/exalt|own|vargottama/.test(t) ? 's' : /debil/.test(t) ? 'c' : /knot/.test(t) ? 'vs' : ''}">${esc(t)}</span>`).join(' ') : '';
  return `<div class="el"><div class="h click" role="button" data-key="${e.key}" data-id="${e.id}" tabindex="0" style="cursor:pointer">${glyphHTML(e.id)} ${esc(e.name)} <span class="tag">${SIGNS[e.sign]}${e.id === 'asc' && !['transits', 'progressed'].includes(L.name) ? '' : ' · house ' + e.house}</span>${tagH}</div><p class="small">${e.text}${e.extra.length ? ' ' + e.extra.join(' ') : ''}</p></div>`;
}
// interactions
const ASPN = { Conjunction: 'conjunct', Opposition: 'opposite', Square: 'square', Trine: 'trine', Sextile: 'sextile', Quincunx: 'quincunx' };
function aspectSentence(a, pa, pb, prefix) { const M = MN(); return `${prefix || ''}${esc(nm(pa))} ${ASPN[a.type] || a.type.toLowerCase()} ${esc(nm(pb))} (${a.orbStr || orbFmt(a.orb)}): ${PL(pa)[1]} and ${PL(pb)[1]} ${(M.asp || {})[a.type] || ''}.`; }
function drishti(L, els) {
  const res = [], byHouse = {}; els.forEach(e => { (byHouse[e.house] = byHouse[e.house] || []).push(e); });
  const SPEC = { mars: [4, 7, 8], jupiter: [5, 7, 9], saturn: [3, 7, 10] };
  for (const e of els) {
    if (!GRAHA.includes(e.id)) continue;
    for (const k of (SPEC[e.id] || [7])) {
      const t = ((e.house - 1 + k - 1) % 12) + 1, occ = (byHouse[t] || []).filter(x => x.id !== 'asc' && x.id !== 'mc' && !x.id.startsWith('snode') && x.id !== 'node_mean');
      if (!occ.length && t !== 1) continue;
      res.push(`<strong>${esc(nm(e.id))}</strong> from the ${ORD(e.house)} casts its ${ORD(k)}-house glance on the ${ORD(t)}${occ.length ? `, where ${andList(occ.map(x => esc(nm(x.id))))} ${occ.length > 1 ? 'stand' : 'stands'}` : ', the rising sign'}: ${PL(e.id)[1]} watches over ${occ.length ? andList([...new Set(occ.map(x => PL(x.id)[1]))]) : 'the self'}.`);
    }
  }
  return res;
}
function conjGroups(els) {
  const g = {}; els.filter(e => e.id !== 'asc' && e.id !== 'mc').forEach(e => { (g[e.sign] = g[e.sign] || []).push(e); });
  const M = MN();
  return Object.values(g).filter(a => a.length > 1).map(a => `<strong>${andList(a.map(e => esc(nm(e.id))))}</strong> share ${SIGNS[a[0].sign]} (house ${a[0].house}): ${andList([...new Set(a.map(e => PL(e.id)[1]))])} ${(M.asp || {}).Conjunction}.`);
}
function interactions(L, els) {
  const name = L.name, n = LAYERS[name].n, M = MN(); let h = '';
  if (name === 'tropical') {
    h += ul(NATAL_ASPECTS.filter(a => (S.all || (natalIds().includes(a.p1) && natalIds().includes(a.p2)))).map(a => `<a href="#" data-natasp="${a.id}"><strong>${esc(nm(a.p1))} ${ASPN[a.type] || a.type} ${esc(nm(a.p2))}</strong></a> <span class="mono tiny">${a.orb}</span><br><span class="small">${R(a.desc)} ${PL(a.p1)[1]} and ${PL(a.p2)[1]} ${(M.asp || {})[a.type] || ''}.</span>`));
  } else if (name === 'sidereal' || n) {
    const cj = conjGroups(els), dr = drishti(L, els);
    if (cj.length) h += `<h4>Planets sharing a sign</h4>` + ul(cj);
    h += `<h4>Glances (Parashari aspects by house)</h4>` + ul(dr);
    if (name === 'sidereal') h += `<h4>By degree</h4><p class="small">The degree aspects of the tropical chart hold here too, since the zodiac shift moves every point equally; see the tropical layer's Aspects tab for them.</p>`;
  } else if (name === 'draconic') {
    const seen = new Set((L.aspects || []).map(a => a.a + '|' + a.b + '|' + a.type));
    const extra = [];
    for (const p of L.inner) for (const id of BASE.filter(i => NAT[i])) { const a = E.aspect(p.lon, NAT[id].trop, 2.5); if (a && !seen.has(p.id + '|' + id + '|' + a.type) && !(p.id.includes('node') && id.includes('node'))) extra.push({ a: p.id, b: id, type: a.type, orb: a.orb }); }
    h += ul((L.aspects || []).map(a => `<strong>Draconic ${esc(nm(a.a))} ${ASPN[a.type] || a.type} natal ${esc(nm(a.b))}</strong> <span class="mono tiny">${a.orbStr}</span><br><span class="small">${R(a.desc)} The soul\'s ${PL(a.a)[1]} and the person\'s ${PL(a.b)[1]} ${(M.asp || {})[a.type] || ''}.</span>`));
    if (extra.length) h += `<h4>Wider crossings (to 2°30′)</h4>` + ul(extra.sort((x, y) => x.orb - y.orb).map(a => `Draconic ${esc(nm(a.a))} ${ASPN[a.type]} natal ${esc(nm(a.b))} (${orbFmt(a.orb)}): the soul\'s ${PL(a.a)[1]} and the person\'s ${PL(a.b)[1]} ${(M.asp || {})[a.type]}.`));
  } else {
    const kind = { transits: 'Transiting', progressed: 'Progressed', return: 'Return' }[name];
    const cross = (L.aspects || []).map(a => { const nh = NAT[a.b] && NAT[a.b].placH; return `<a href="#" data-asp='${esc(JSON.stringify([a.a, a.b, a.type]))}'><strong>${kind} ${esc(nm(a.aid))} ${ASPN[a.type]} natal ${esc(nm(a.b))}</strong></a> <span class="mono tiny">${orbFmt(a.orb)}</span><br><span class="small">${cap(PL(a.aid)[1])} ${(M.tasp || {})[a.type] || ''} ${PL(a.b)[1]}${nh ? ` in the natal ${ORD(nh)} house (${houseMean('tropical', nh)})` : ''}.</span>`; });
    h += cross.length ? ul(cross) : '<p class="muted">No contacts to the natal chart within orb at this moment.</p>';
    if (name === 'return' && L.internal && L.internal.length) h += `<h4>Inside the return chart</h4>` + ul(L.internal.slice(0, 16).map(a => aspectSentence(a, a.aid, a.bid)));
  }
  return h;
}
// how this chart speaks to the others (generated echoes)
function echoes(L) {
  const name = L.name, n = LAYERS[name].n, out = [];
  if (n) {
    VEDIC.filter(id => NAT[id] && id !== 'mc' && !EXTRA.includes(id)).forEach(id => { const v = E.varga(NAT[id].sid, n).sign, d1 = Math.floor(NAT[id].sid / 30); if (v === d1) out.push(`${nm(id).split(' (')[0]} keeps its birth-chart sign, ${SIGNS[v]}${n === 9 ? ' (vargottama: strengthened)' : ''}.`); });
    const lag = E.varga(SID_ASC, n).sign, d1h = (lag - Math.floor(SID_ASC / 30) + 12) % 12 + 1;
    out.push(`This chart rises in ${SIGNS[lag]}, the sidereal birth chart\'s ${ORD(d1h)} house, so it reads the life from that house\'s angle: ${houseMean('sidereal', d1h)}.`);
  }
  return out;
}
function timingExtras(L) {
  const name = L.name, M = MN(); let h = '';
  if (name === 'transits') {
    const { md, ad } = currentDasha(S.date);
    const lk = l => ({ rahu: 'node_true', ketu: 'snode_true' })[l.toLowerCase()] || l.toLowerCase();
    h += box('The period', md ? `<p>Vimshottari: <strong>${md.lord}–${ad.lord}</strong>, until ${fdate(ad.end)}. The chapter is set by ${PL(lk(md.lord))[0]}; the sub-period is coloured by ${PL(lk(ad.lord))[1]}.</p>` : '');
    // gochara from the Moon and the lagna
    const GOOD = { sun: [3, 6, 10, 11], moon: [1, 3, 6, 7, 10, 11], mars: [3, 6, 11], mercury: [2, 4, 6, 8, 10, 11], jupiter: [2, 5, 7, 9, 11], venus: [1, 2, 3, 4, 5, 8, 9, 11, 12], saturn: [3, 6, 11], node_true: [3, 6, 11], snode_true: [3, 6, 11] };
    const moonS = Math.floor(NAT.moon.sid / 30), lagS = Math.floor(SID_ASC / 30);
    const rows = L.outer.filter(p => GOOD[p.id]).map(p => { const s = Math.floor(E.norm(p.sid) / 30), fm = (s - moonS + 12) % 12 + 1, fl = (s - lagS + 12) % 12 + 1, good = GOOD[p.id].includes(fm); return tr([`${glyphHTML(p.id)} ${esc(nm(p.id))}`, SIGNS[s], ORD(fm), ORD(fl), `<span class="pill ${good ? 's' : 'm'}">${good ? 'supportive' : 'testing'}</span>`]); });
    const satS = Math.floor(E.norm(L.outer.find(p => p.id === 'saturn').sid) / 30), sade = [(moonS + 11) % 12, moonS, (moonS + 1) % 12].indexOf(satS);
    h += box('From the Moon (Vedic gochara)', `<p class="small">Transits counted in sidereal signs from the natal Moon in ${SIGNS[moonS]}, the classical way to read the season, with the house from the ${SIGNS[lagS]} lagna beside it.</p>${table(['Planet', 'Sidereal sign', 'From Moon', 'From lagna', ''], rows)}<p class="small">${sade >= 0 ? `Saturn is in the ${['rising', 'peak', 'setting'][sade]} phase of sade sati, his 7½-year passage over the Moon.` : 'Saturn is outside sade sati, his 7½-year passage over the Moon.'}</p>`);
    // stars shared with natal points
    const shared = []; L.outer.filter(p => ['jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'node_true', 'lilith_mean'].includes(p.id)).forEach(p => { const k = E.nak(p.sid).name; BASE.filter(id => NAT[id] && E.nak(NAT[id].sid).name === k).forEach(id => shared.push(`Transiting ${nm(p.id)} is in ${k}, natal ${nm(id)}\'s star: ${PL(p.id)[1]} walks through the ground of ${PL(id)[1]}.`)); });
    if (shared.length) h += box('Through the natal stars', ul(shared));
  } else if (name === 'progressed') {
    const ps = L.outer.find(p => p.id === 'sun'), pm = L.outer.find(p => p.id === 'moon');
    if (ps && pm) { const el = E.norm(pm.lon - ps.lon), PH = ['new', 'crescent', 'first quarter', 'gibbous', 'full', 'disseminating', 'last quarter', 'balsamic'], PT = ['a seed season: beginning blind, by instinct', 'struggling forward against the old', 'crisis in action: building', 'refining and perfecting', 'illumination: what was begun is seen', 'sharing what has been learned', 'crisis of meaning: letting forms go', 'release and preparation, the dark before the next seed']; const k = Math.floor(el / 45); h += box('The progressed lunation', `<p>The progressed Moon is ${Math.round(el)}° ahead of the progressed Sun: the <strong>${PH[k]}</strong> phase of the 30-year cycle, ${PT[k]}.</p>`); }
  } else if (name === 'return') {
    const ch = L.chart, ang = [[ch.pts.Ascendant.lon, 'Ascendant'], [ch.pts.Midheaven.lon, 'Midheaven'], [E.norm(ch.pts.Ascendant.lon + 180), 'Descendant'], [E.norm(ch.pts.Midheaven.lon + 180), 'IC']];
    const angular = []; L.inner.filter(p => !['asc', 'mc'].includes(p.id)).forEach(p => ang.forEach(([a, an]) => { const d = Math.abs(E.norm(p.lon - a + 180) - 180); if (d <= 6) angular.push(`Return ${nm(p.id)} on the ${an} (${orbFmt(d)}): ${PL(p.id)[1]} is a main actor of the year.`); }));
    BASE.filter(id => NAT[id] && !['asc', 'mc'].includes(id)).forEach(id => ang.forEach(([a, an]) => { const d = Math.abs(E.norm(NAT[id].trop - a + 180) - 180); if (d <= 3) angular.push(`Natal ${nm(id)} on the return ${an} (${orbFmt(d)}): the year wakes the birth chart\'s ${PL(id)[1]}.`); }));
    const ascS = Math.floor(E.norm(ch.pts.Ascendant.lon) / 30), mcS = Math.floor(E.norm(ch.pts.Midheaven.lon) / 30);
    h += box('The year\'s frame', `<p>${SIGNS[ascS]} rises: the year is met ${(M.sign || [])[ascS]}. The Midheaven is in ${SIGNS[mcS]}: its aim is pursued ${(M.sign || [])[mcS]}. The return Ascendant falls in the natal ${ORD(E.houseOf(ch.pts.Ascendant.lon, NAT_CUSPS))} house, so the year is lived through ${houseMean('tropical', E.houseOf(ch.pts.Ascendant.lon, NAT_CUSPS))}.</p>${angular.length ? ul(angular) : ''}`);
  }
  return h;
}
function chartReading(L) {
  const name = L.name, els = elementsFor(L), note = noteOf(name);
  let h = box(esc(LAYERS[name].label), `<p class="lead">${esc(LAYERS[name].desc)}</p>${note ? noteHTML(note) : NO_NOTES}${['transits', 'progressed', 'return'].includes(name) ? `<p class="mono tiny">${esc(L.caption)}</p>` : ''}`);
  h += timingExtras(L);
  h += box('Every element in this chart', `<p class="small muted">Select a name to see it on the chart.</p>` + els.map(e => elementHTML(e, L)).join(''));
  h += box('How the elements interact', interactions(L, els));
  const links = echoes(L);
  if (links.length) h += box('How this chart speaks to the others', ul(links));
  return h;
}
function synthesisReading() {
  let h = '';
  const ids = ['asc', 'sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'node_true', 'lilith_mean', 'uranus', 'neptune', 'pluto'];
  const sg = s => SIGNS[s].slice(0, 3), sidLag = Math.floor(SID_ASC / 30);
  const vs = (id, k) => { const v = E.varga(NAT[id].sid, k), l = E.varga(SID_ASC, k).sign; return `${sg(v.sign)} ${(v.sign - l + 12) % 12 + 1}${v.deity ? `<br><span class="tiny muted">${esc(v.deity.replace(' (the Serpent)', ''))}</span>` : ''}`; };
  const rows = ids.filter(id => NAT[id]).map(id => { const n = NAT[id], ss = Math.floor(n.sid / 30); return tr([`${glyphHTML(id)} ${esc(nm(id))}`, `${sg(Math.floor(n.trop / 30))} ${n.placH || ''}`, `${sg(ss)} ${(ss - sidLag + 12) % 12 + 1}`, `${sg(Math.floor(E.norm(n.drac) / 30))}`, vs(id, 9), vs(id, 10), vs(id, 12), vs(id, 20), vs(id, 24), vs(id, 30)]); });
  h += box('Each point through every chart', `<p class="small muted">Sign and house in each chart; deities for the D12, D20, D24 and D30.</p>` + table(['Point', 'Tropical', 'Sidereal', 'Draconic', 'D9', 'D10', 'D12', 'D20', 'D24', 'D30'], rows));
  return h;
}
function readingPane(L) {
  if (tu()) return box('Reading', '<p class="note" role="note">The written readings are built around the rising sign and the houses, which need the birth time. Press Edit and add it to see them.</p>');
  const sub = S.rsub || 'chart';
  const nav = `<div class="subnav">${[['chart', 'This chart: ' + LAYERS[L.name].label], ['all', 'Across all charts']].map(([k, v]) => `<button class="chip ${sub === k ? 'on' : ''}" data-rsub="${k}">${esc(v)}</button>`).join('')}</div><p class="tiny muted">Every layer above has its own reading: choose a layer to read it.</p>`;
  return nav + (sub === 'all' ? synthesisReading() : chartReading(L));
}
function elementCard(sel, L) {
  try { const e = elementsFor(L).find(x => x.key === sel.key || (x.id === sel.id && !sel.key)); if (!e) return ''; return box(`In this chart · ${esc(LAYERS[L.name].label)}`, elementHTML(e, L)); } catch (err) { return ''; }
}
// ---------- render ----------
const TABS = [['inspect', 'Inspector'], ['positions', 'Positions'], ['aspects', 'Aspects'], ['threads', 'Threads'], ['timing', 'Timing'], ['reading', 'Reading']];
const LAYER_GROUPS = ['Natal', 'Divisional', 'Timing'];
const layerOrder = () => LAYER_GROUPS.flatMap(g => Object.entries(LAYERS).filter(([, v]) => v.group === g).map(([k]) => k));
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
function threadsPanel() {
  return `<div id="thrpanel" class="thrpanel" role="group" aria-label="Threads shown on the wheel">${Object.keys(THREADS).map(t => `<button type="button" class="chip thread ${t} ${threadOn(t) ? 'on' : ''}" data-thread="${t}" aria-pressed="${threadOn(t)}"><span class="g">${THREADS[t].glyph}</span> ${esc(R(THREADS[t].label))}: <b>${threadOn(t) ? 'on' : 'off'}</b></button>`).join('')}</div>`;
}
function chartRender(app) {
  const L = layer();
  const tabs = TABS;
  if (!tabs.find(t => t[0] === S.tab)) S.tab = 'inspect';
  const group = g => `<div class="lg"><span class="lab">${g}</span>${Object.entries(LAYERS).filter(([, v]) => v.group === g).map(([k, v]) => TU_OFF(k) ? `<button class="chip off" data-layer="${k}" aria-disabled="true" title="Needs the birth time">${v.label} (needs time)</button>` : `<button class="chip ${S.layer === k ? 'on' : ''}" data-layer="${k}" aria-pressed="${S.layer === k}">${v.label}</button>`).join('')}</div>`;
  const timing = ['transits', 'progressed', 'return'].includes(S.layer);
  const tz = tzOf();
  const controls = `<div class="controls">${timing || S.tab === 'timing' ? `<label>Date <input type="datetime-local" id="dt" value="${localInput(S.date, tz)}"></label><button class="chip" id="nowbtn">Now</button>` : ''}${timing || S.tab === 'timing' ? `<label>Place <select id="place"><option value="birth" ${S.place === 'birth' ? 'selected' : ''}>Birthplace</option><option value="here" ${S.place === 'here' ? 'selected' : ''}>My location</option></select></label>` : ''}${S.layer === 'return' ? `<label>Year <input type="number" id="sry" value="${S.srYear}" min="${+CUR.date.slice(0, 4)}" max="${+CUR.date.slice(0, 4) + 100}" style="width:84px"></label>` : ''}<span style="flex:1"></span>${MOB() ? threadsBtn() : `<span class="lg"><span class="lab">Threads</span>${Object.keys(THREADS).map(t => `<button class="chip thread ${t} ${S.threads[t] ? 'on' : ''}" data-thread="${t}" aria-pressed="${!!S.threads[t]}"><span class="g">${THREADS[t].glyph}</span> ${esc(R(THREADS[t].label))}</button>`).join('')}</span>`}<button class="chip ${S.all ? 'on' : ''}" id="allbtn" aria-pressed="${!!S.all}" title="Show true Lilith and the mean nodes">All points</button></div>`;
  let pane = '';
  try {
    pane = S.tab === 'inspect' ? inspector(L) : S.tab === 'positions' ? positions(L) : S.tab === 'aspects' ? aspectsPane(L) : S.tab === 'threads' ? threadsPane(L) : S.tab === 'timing' ? timingPane(L) : readingPane(L);
  } catch (e) { pane = box('Something went wrong', `<p class="mono small">${esc(e.message)}</p>`); console.error(e); }
  app.innerHTML = `<header class="top">${headerHTML()}</header>
  ${tu() ? '<div class="note tunote" role="note"><b>Birth time unknown.</b> This chart uses 12:00 local time. The rising sign, houses, Midheaven, the Moon\'s exact degree and nakshatra pada, and the fast divisional charts are unreliable without it, so the angles and houses are hidden and those charts are switched off. Press Edit to add the time.</div>' : ''}${MOB() ? layerBar() : `<nav class="layers">${group('Natal')}${group('Divisional')}${group('Timing')}</nav>`}${controls}${MOB() && S.thrOpen ? threadsPanel() : ''}
  <div class="grid"><div class="card wheelwrap">${chartView(L)}<div class="caption">${S.view === 'diamond' && !tu() ? 'North Indian diamond · whole sign from ' + SIGNS[Math.floor(E.norm(L.asc) / 30)] + (S.layer === 'sidereal' || LAYERS[S.layer].n ? '' : ' (tropical signs)') + ' · ' : ''}${esc(L.caption)} · <span class="muted">${esc(LAYERS[S.layer].desc)}</span></div><div class="legend"><span><span style="color:var(--gold)">━</span> conjunction</span><span><span style="color:var(--rose)">━</span> square · opposition</span><span><span style="color:var(--teal)">━</span> trine</span><span><span style="color:var(--blue)">━</span> sextile</span>${L.outer ? `<span><span style="color:var(--blue)">●</span> outer ring: ${S.layer === 'draconic' ? 'natal' : S.layer === 'return' ? 'natal' : LAYERS[S.layer].label.toLowerCase()}</span>` : ''}</div></div>
  <div class="card"><div class="tabs" role="tablist">${tabs.map(([k, v]) => `<button role="tab" data-tab="${k}" aria-selected="${S.tab === k}" class="${S.tab === k ? 'on' : ''}">${v}</button>`).join('')}</div><div class="pane">${pane}</div></div></div>
  <footer>Positions: Astronomy Engine (Don Cross), computed live in this page from the birth data you entered. Mean Lilith is the mean lunar apogee projected onto the ecliptic; true Lilith is osculating (typically within 4′ of Swiss Ephemeris, up to 11′, limited by the Moon model). Mean and true nodes; Lahiri ayanamsa; Placidus houses (whole sign near the polar circles, where Placidus is undefined). D12 and D20 deities from Brihat Parashara Hora Shastra. Charts are saved in this browser only. Place search uses data from <a href="https://www.geonames.org/">GeoNames</a> (CC BY 4.0).${SOURCE}</footer>`;
}
// the page's source and licence, shown in both footers (the chart's and the birth form's)
const SOURCE = ' · <a href="https://github.com/lbds137/mazalot">Source</a> (AGPL-3.0-only).';
function persist() { store.set('layer', S.layer); store.set('tab', S.tab); store.set('threads', S.threads); store.set('all', S.all); store.set('place', S.place); store.set('view', S.view); store.set('zoom', S.zoom); store.set('rsub', S.rsub); }
document.addEventListener('click', ev => {
  const t = ev.target.closest('[data-view],[data-zoom],[data-station],[data-rsub],[data-layer],[data-tab],[data-thread],[data-thrtoggle],[data-layerstep],[data-act],[data-key],[data-house],[data-asp],[data-natasp],[data-goto],[data-ring],[data-selback],[data-selclose],#nowbtn,#allbtn');
  if (!t) return;
  if (t.tagName === 'A') ev.preventDefault();
  const tab0 = S.tab, sel0 = S.sel;
  S.msg = '';
  if (t.dataset.view) S.view = t.dataset.view;
  else if (t.dataset.zoom) { const z = +t.dataset.zoom; S.zoom = z === 0 ? 1 : Math.max(1, Math.min(3, (S.zoom || 1) + z * .5)); }
  else if (t.dataset.station) { const n = +t.dataset.station; S.station = n || null; if (n) S.threads.serpent = true; }
  else if (t.dataset.rsub) S.rsub = t.dataset.rsub;
  else if (t.dataset.layer) { if (TU_OFF(t.dataset.layer)) { S.msg = 'That chart needs the birth time. Press Edit to add it.'; } else { S.layer = t.dataset.layer; S.sel = null; } }
  else if (t.dataset.tab) { S.tab = t.dataset.tab; REFOCUS = '[data-tab="' + t.dataset.tab + '"]'; }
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
  if (S.sel && S.sel !== sel0 && S.tab === 'inspect' && tab0 !== 'inspect') S.back = { tab: tab0, y: window.scrollY };
  if (t.dataset.tab || S.tab !== tab0) KEEP = '.tabs';
  else if (t.dataset.layerstep) KEEP = '[data-layerstep="' + t.dataset.layerstep + '"]';
  else if (t.dataset.layer) KEEP = '[data-layer="' + t.dataset.layer + '"]';
  persist(); render();
});
// Keyboard bridge for the click rows (the tabbable table rows with class "click"): Enter or Space on a focused row
// does what a click on that row does, and ArrowDown/ArrowUp walk the rows of the table focus sits in.
// It only turns the key into a click; the delegate above still does the routing.
const ROW_ATTRS = ['asp', 'natasp', 'key', 'house']; // the action attributes those rows carry
const ROW_ACTION = ROW_ATTRS.map(k => '[data-' + k + ']').join(',');
document.addEventListener('keydown', ev => {
  if (ev.key === 'Enter' || ev.key === ' ') {
    if (ev.repeat) return; // holding the key must not re-fire the action
    const t = ev.target && ev.target.closest && ev.target.closest('.click');
    if (!t || !t.matches(ROW_ACTION) || ev.target.closest('a,button,input,select,textarea')) return; // links and controls keep their own keys
    // the click re-renders the page, which drops focus: focus what it produced. The row itself if it is still on the page;
    // selecting a row normally replaces the list with its card, so then the card's Back button, else its Close button.
    const attr = ROW_ATTRS.find(k => t.hasAttribute('data-' + k)), again = `${t.tagName.toLowerCase()}.click[data-${attr}="${CSS.escape(t.getAttribute('data-' + attr))}"]`;
    ev.preventDefault(); t.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); // click() is HTMLElement's; the SVG targets dispatch instead
    const to = document.querySelector(again) || document.querySelector('.pane [data-selback]') || document.querySelector('[data-selclose]');
    if (to) to.focus({ preventScroll: true }); // nothing to focus: focus stays where the render put it
  } else if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
    if (ev.altKey || ev.ctrlKey || ev.metaKey) return; // modified arrows keep their own meanings
    // roving focus across a row table: the rows share one Tab stop, so the arrows walk them
    const t = ev.target && ev.target.closest && ev.target.closest('tr.click');
    if (!t || ev.target.closest('a,button,input,select,textarea')) return;
    const body = t.closest('tbody'); if (!body) return;
    const rows = [...body.querySelectorAll('tr.click')], i = rows.indexOf(t);
    const to = rows[(i + (ev.key === 'ArrowDown' ? 1 : rows.length - 1)) % rows.length]; // wraps at both ends
    if (to && to !== t) { ev.preventDefault(); t.setAttribute('tabindex', '-1'); to.setAttribute('tabindex', '0'); to.focus(); } // roving tabindex moves with focus, and the page scrolls the row into view
  }
});
document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.id === 'layersel') { if (!TU_OFF(t.value)) { S.layer = t.value; S.sel = null; persist(); REFOCUS = KEEP = '#layersel'; render(); } return; }
  if (t.id === 'chartsel') { const c = CHARTS.find(x => x.id === t.value); if (c) { S.msg = ''; loadChart(c); saveCharts(); render(); } return; }
  if (t.id === 'impfile') { const f = t.files && t.files[0]; t.value = ''; readChartFile(f); return; }
  if (t.id === 'dt' && t.value) { const [d, hm] = t.value.split('T'); const [y, mo, da] = d.split('-').map(Number), [hh, mi] = hm.split(':').map(Number); S.date = zonedToUtc(y, mo, da, hh, mi, tzOf()); CACHE = {}; render(); }
  else if (t.id === 'place') { S.place = t.value; CACHE = {}; if (S.place === 'here' && !S.here && navigator.geolocation) { navigator.geolocation.getCurrentPosition(g => { S.here = { name: 'My location', lat: g.coords.latitude, lng: g.coords.longitude, tz: Intl.DateTimeFormat().resolvedOptions().timeZone }; CACHE = {}; render(); }, () => { S.place = 'birth'; render(); }); } persist(); render(); }
  else if (t.id === 'sry') { const y = parseInt(t.value, 10); if (y >= +CUR.date.slice(0, 4) && y <= +CUR.date.slice(0, 4) + 100) { S.srYear = y; CACHE = {}; render(); } }
});
// ---------- chart chrome: header, birth-data form, saved charts, import and export ----------
const ZONES = ['UTC', 'America/New_York', 'America/Chicago', 'America/Denver', 'America/Phoenix', 'America/Los_Angeles', 'America/Anchorage', 'America/Honolulu', 'America/Toronto', 'America/Vancouver', 'America/Mexico_City', 'America/Bogota', 'America/Lima', 'America/Santiago', 'America/Argentina/Buenos_Aires', 'America/Sao_Paulo', 'America/Caracas', 'America/Halifax', 'America/St_Johns', 'Atlantic/Reykjavik', 'Atlantic/Azores', 'Europe/London', 'Europe/Dublin', 'Europe/Lisbon', 'Europe/Madrid', 'Europe/Paris', 'Europe/Brussels', 'Europe/Amsterdam', 'Europe/Berlin', 'Europe/Rome', 'Europe/Zurich', 'Europe/Vienna', 'Europe/Prague', 'Europe/Warsaw', 'Europe/Stockholm', 'Europe/Oslo', 'Europe/Copenhagen', 'Europe/Helsinki', 'Europe/Athens', 'Europe/Bucharest', 'Europe/Budapest', 'Europe/Sofia', 'Europe/Kyiv', 'Europe/Istanbul', 'Europe/Moscow', 'Africa/Casablanca', 'Africa/Lagos', 'Africa/Cairo', 'Africa/Johannesburg', 'Africa/Nairobi', 'Asia/Jerusalem', 'Asia/Tehran', 'Asia/Dubai', 'Asia/Karachi', 'Asia/Kolkata', 'Asia/Kathmandu', 'Asia/Dhaka', 'Asia/Bangkok', 'Asia/Jakarta', 'Asia/Singapore', 'Asia/Hong_Kong', 'Asia/Shanghai', 'Asia/Manila', 'Asia/Seoul', 'Asia/Tokyo', 'Australia/Perth', 'Australia/Adelaide', 'Australia/Sydney', 'Pacific/Auckland', 'Pacific/Fiji'];
const MSGS = { clock: 'This local time does not exist in that time zone (the clocks skipped it). Pick a time just before or after.' };
// ---------- theme: Dark (default), Light or System, kept in this browser ----------
const THEMES = [['dark', 'Dark'], ['light', 'Light'], ['system', 'System']];
function themePref() { const t = store.get('theme', 'dark'); return THEMES.some(x => x[0] === t) ? t : 'dark'; }
function applyTheme(t) { const r = document.documentElement; if (t === 'system') r.removeAttribute('data-theme'); else r.setAttribute('data-theme', t); }
function themeSwitch() {
  const cur = themePref();
  return `<div class="seg themeseg" role="group" aria-label="Colour theme">${THEMES.map(([k, l]) => `<button type="button" data-theme-set="${k}" aria-pressed="${cur === k}" class="${cur === k ? 'on' : ''}">${l}</button>`).join('')}</div>`;
}
// ---------- phone layout (640 px and narrower): one menu button, in-page delete confirmation ----------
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
if (MQ.addEventListener) MQ.addEventListener('change', () => { const a = document.getElementById('app'); if (a && a.firstChild) { S.delAsk = false; render(); } });
function menuHTML() {
  const mi = (act, label) => `<button type="button" class="menuitem" data-act="${act}">${label}</button>`;
  return `<div class="menuwrap"><button type="button" id="menubtn" class="chip menubtn" aria-label="Menu: chart actions and colour theme" aria-expanded="false" aria-controls="menu"><span aria-hidden="true">⋯</span></button><div id="menu" class="menu" role="group" aria-label="Chart actions and colour theme" hidden>${mi('new', 'New')}${CUR ? mi('edit', 'Edit') : ''}${CUR ? mi('export', 'Export') : ''}${mi('import', 'Import')}${CUR ? mi('delete', 'Delete…') : ''}<div class="menulab" aria-hidden="true">Colour theme</div>${themeSwitch()}</div></div>`;
}
function delAskHTML() {
  return `<div class="note delask" role="alertdialog" aria-labelledby="delq" aria-describedby="deld"><b id="delq">Remove "${esc(CUR.name || 'this chart')}" from this browser?</b> <span id="deld">Export it first if you want to keep it.</span><div class="row"><button type="button" class="chip" id="delno" data-act="delete-no">Keep it</button><button type="button" class="chip" data-act="delete-yes">Remove chart</button></div></div>`;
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
  if (menuOpen() && !t.closest('#menu')) { setMenu(false, false); if (document.activeElement === document.body || !document.activeElement) { const b = document.getElementById('menubtn'); if (b) b.focus(); } }
});
document.addEventListener('keydown', ev => {
  if (ev.key !== 'Escape') return;
  if (menuOpen()) { ev.preventDefault(); setMenu(false, true); }
  else if (S.delAsk) { ev.preventDefault(); S.delAsk = false; REFOCUS = '#menubtn'; render(); }
});
document.addEventListener('focusout', ev => { // tabbing out of the open menu closes it (focus stays where the user went)
  if (!menuOpen()) return; const to = ev.relatedTarget, w = document.querySelector('.menuwrap');
  if (to && w && !w.contains(to)) setMenu(false, false);
});
function headerHTML() {
  const sel = CHARTS.length ? `<select id="chartsel" aria-label="Saved charts">${CHARTS.map(c => `<option value="${esc(c.id)}" ${CUR && c.id === CUR.id ? 'selected' : ''}>${esc(chartLabel(c))}</option>`).join('')}</select>` : '';
  const btn = (act, label, title) => `<button class="chip" data-act="${act}" title="${esc(title)}">${label}</button>`;
  if (MOB()) return `<div class="brand"><h1>Natal <span>Orrery</span></h1><p>${CUR ? birthLine() : 'No chart loaded'}</p></div><div class="toggles chartbar">${sel}${menuHTML()}</div>${S.msg ? `<div class="msgbar" role="status">${esc(S.msg)}</div>` : ''}${S.delAsk && CUR ? delAskHTML() : ''}`;
  return `<div class="brand"><h1>Natal <span>Orrery</span></h1><p>${CUR ? birthLine() : 'No chart loaded'}</p></div><div class="toggles chartbar">${sel}${btn('new', 'New', 'Enter birth data for a new chart')}${CUR ? btn('edit', 'Edit', 'Edit this chart') : ''}${CUR ? btn('export', 'Export', 'Download this chart as a file') : ''}${btn('import', 'Import', 'Load a chart file (or drop one on the page)')}${CUR ? btn('delete', 'Delete', 'Remove this chart from this browser') : ''}${themeSwitch()}</div>${S.msg ? `<div class="msgbar" role="status">${esc(S.msg)}</div>` : ''}`;
}
// ---------- offline birthplace search (GeoNames cities, embedded in this page) ----------
const fold = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ø/g, 'o').replace(/ł/g, 'l').replace(/đ/g, 'd').replace(/ı/g, 'i').replace(/ß/g, 'ss').replace(/æ/g, 'ae').replace(/œ/g, 'oe').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
let CI = null;
function cityIndex() {
  if (CI) return CI;
  const D = window.CITIES; CI = { n: 0, name: [], reg: [], cty: [], zone: [], lat: [], lng: [], nf: [], hay: [] };
  if (!D || !D.d) return CI;
  for (const line of D.d.split('\n')) {
    const f = line.split('\t'); if (f.length < 6) continue;
    const name = f[0], reg = D.a[parseInt(f[1], 36)] || '', cty = D.c[parseInt(f[2], 36)] || '';
    CI.name.push(name); CI.reg.push(reg); CI.cty.push(cty); CI.zone.push(D.z[parseInt(f[3], 36)]); CI.lat.push(+f[4]); CI.lng.push(+f[5]);
    const nf = fold(name); CI.nf.push(nf); CI.hay.push(' ' + nf + ' ' + fold(reg) + ' ' + fold(cty));
  }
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
  return `<header class="top">${headerHTML()}</header><div class="card formcard"><h2>${f.id ? 'Edit chart' : 'Birth details'}</h2>
  <p class="small intro">Enter the birth details; your charts stay on this device.</p>
  <form id="chartform" autocomplete="off" novalidate>
    <div class="ffield"><label for="f-name">Name (optional)</label><input id="f-name" name="name" maxlength="120" autocomplete="off" value="${v('name')}"></div>
    <div class="ffield"><label for="f-date">Birth date</label><input id="f-date" name="date" type="date" min="1800-01-01" max="2100-12-31" required value="${v('date')}"></div>
    <div class="ffield"><label for="f-time">Birth time (local clock, 24-hour)</label><input id="f-time" name="time" type="time" ${tuOn ? 'disabled' : ''} value="${tuOn ? '' : v('time')}">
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
    <div class="row"><button class="chip on" type="submit">Save and open</button>${CHARTS.length ? '<button class="chip" type="button" data-act="cancel">Cancel</button>' : ''}<button class="chip" type="button" data-act="import">Import a chart file</button></div>
  </form></div>
  <footer>Charts you save stay in this browser only. You can also drop a chart file anywhere on this page. Place search uses data from <a href="https://www.geonames.org/">GeoNames</a> (CC BY 4.0), stored inside this page.${SOURCE}</footer>`;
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
  const u = utcOf(rec), t = tu ? '12:00' : rec.time;
  if (!isFinite(u.getTime()) || localInput(u, rec.tz) !== rec.date + 'T' + t) return { error: MSGS.clock };
  return { rec, utc: u };
}
function offsetText(u, tz) { try { const p = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'shortOffset' }).formatToParts(u).find(x => x.type === 'timeZoneName'); return p ? p.value.replace('GMT', 'UTC') : ''; } catch (e) { return ''; } }
function utcPreview(form) {
  const r = readForm(form); if (r.error) return r.error;
  const u = r.utc, t = r.rec.time == null ? '12:00' : r.rec.time, want = r.rec.date + 'T' + t, amb = [-3600e3, 3600e3].some(d => localInput(new Date(u.getTime() + d), r.rec.tz) === want);
  return `${r.rec.time == null ? 'Time unknown, 12:00 local used. ' : ''}= ${u.toISOString().slice(0, 16).replace('T', ' ')} universal time (${offsetText(u, r.rec.tz)})${amb ? '; this clock time happens twice that day, the first is used' : ''}`;
}
function submitForm(form) {
  const r = readForm(form);
  if (r.error) { S.form = Object.assign(S.form || {}, formValues(form), { err: r.error }); return false; }
  const rec = r.rec, id = S.form && S.form.id;
  if (id) { const old = CHARTS.find(c => c.id === id); rec.id = id; if (old && old.notes) rec.notes = old.notes; CHARTS[CHARTS.indexOf(old)] = rec; } else addChart(rec);
  S.form = null; S.msg = ''; loadChart(rec); saveCharts(); return true;
}
function formValues(form) {
  const o = {}; for (const n of ['name', 'date', 'time', 'tz', 'lat', 'lng', 'place', 'coords', 'q']) if (form.elements[n]) o[n] = form.elements[n].value;
  o.tu = !!(form.elements.tu && form.elements.tu.checked); o.openFallback = !!(document.getElementById('fallback') && document.getElementById('fallback').open); return o;
}
// ---------- form behaviour (all in the page, no re-render while typing) ----------
let SR = [], SA = -1;
const $ = id => document.getElementById(id);
function refreshForm() {
  const f = $('chartform'); if (!f) return;
  const tz = f.elements.tz.value.trim(), d = f.elements.date.value, show = $('tzshow');
  let t = tz || 'not set yet';
  if (tz && validZone(tz) && d && validDate(d)) { try { const off = offsetText(zonedToUtc(+d.slice(0, 4), +d.slice(5, 7), +d.slice(8, 10), 12, 0, tz), tz); if (off) t += ' (' + off + ' on that date)'; } catch (e) { } }
  show.textContent = t;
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
function actOn(act) {
  if (act === 'new') S.form = {};
  else if (act === 'edit' && CUR) S.form = { id: CUR.id, name: CUR.name, date: CUR.date, time: CUR.time || '', tu: CUR.time == null, tz: CUR.tz, lat: CUR.lat, lng: CUR.lng, place: CUR.place || '', q: CUR.place || '' };
  else if (act === 'cancel') S.form = null;
  else if (act === 'export') { exportCurrent(); S.msg = 'Exported "' + ((CUR && CUR.name) || 'chart') + '" as a chart file.'; }
  else if (act === 'import') { const f = document.getElementById('impfile'); if (f) f.click(); }
  else if (act === 'delete' && CUR && MOB()) { S.delAsk = true; REFOCUS = '#delno'; } // phone: confirmed in the page, not with a native dialog
  else if (act === 'delete-no') { S.delAsk = false; REFOCUS = '#menubtn'; }
  else if ((act === 'delete' || act === 'delete-yes') && CUR) {
    if (act === 'delete' && !confirm('Remove "' + (CUR.name || 'this chart') + '" from this browser? Export it first if you want to keep it.')) return;
    S.delAsk = false; if (MOB()) REFOCUS = '#menubtn';
    CHARTS = CHARTS.filter(c => c.id !== CUR.id); const next = CHARTS[0] || null; CUR = null;
    if (next) { loadChart(next); S.msg = 'Chart removed.'; } else { natalChart = null; S.msg = ''; }
    store.set('charts', CHARTS); store.set('last', next ? next.id : null);
  }
}
async function readChartFile(file) {
  if (!file) return;
  // the result message sits in the header; Import may have been pressed at the foot of a long form, so bring it on screen
  const shown = () => { render(); const m = document.querySelector('.msgbar'); if (m) m.scrollIntoView({ block: 'nearest' }); };
  if (file.size > 1024 * 1024) { S.msg = 'Import failed: the file is larger than 1 MB, so it is not an Orrery chart file.'; shown(); return; }
  let text; try { text = await file.text(); } catch (e) { S.msg = 'Import failed: the file could not be read.'; shown(); return; }
  importText(text); shown();
}
function render() {
  const app = document.getElementById('app');
  const ks = KEEP, k0 = ks && document.querySelector(ks), y0 = k0 && k0.getBoundingClientRect().top, x0 = k0 && k0.scrollLeft; KEEP = null;
  if (!CUR || S.form) { app.innerHTML = formHTML(); initForm(); }
  else chartRender(app);
  if (REFOCUS) { let e = document.querySelector(REFOCUS); REFOCUS = null; if (e && e.disabled) e = document.getElementById('layersel'); if (e) e.focus({ preventScroll: true }); }
  if (k0) keepPlace(ks, y0, x0);
  if (BACKY != null) { window.scrollTo({ top: BACKY, left: 0, behavior: 'instant' }); BACKY = null; }
}
document.addEventListener('dragover', ev => { if (ev.dataTransfer && [...(ev.dataTransfer.types || [])].includes('Files')) { ev.preventDefault(); document.body.classList.add('dropping'); } });
document.addEventListener('dragleave', ev => { if (!ev.relatedTarget) document.body.classList.remove('dropping'); });
document.addEventListener('drop', ev => { document.body.classList.remove('dropping'); if (!ev.dataTransfer || !ev.dataTransfer.files || !ev.dataTransfer.files.length) return; ev.preventDefault(); readChartFile(ev.dataTransfer.files[0]); });

// ---------- boot ----------
(function boot() {
  const ok = c => c && typeof c === 'object' && typeof c.id === 'string' && validDate(c.date) && (c.time === null || validTime(c.time)) && typeof c.tz === 'string' && validZone(c.tz) && typeof c.lat === 'number' && typeof c.lng === 'number' && Math.abs(c.lat) <= 90 && Math.abs(c.lng) <= 180;
  const saved = store.get('charts', []);
  CHARTS = Array.isArray(saved) ? saved.filter(ok) : [];
  const last = store.get('last', null), rec = CHARTS.find(c => c.id === last) || CHARTS[0];
  if (rec) { try { loadChart(rec); } catch (e) { CUR = null; S.msg = 'The saved chart could not be loaded: ' + e.message; } }
  render();
})();
})();
</script>
