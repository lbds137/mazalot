// ---------- storage ----------
const store = { get(k, d) { try { const v = localStorage.getItem('natal-orrery.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('natal-orrery.' + k, JSON.stringify(v)); return true; } catch (e) { store.refused(k); return false; } },
  refused(k) { if (/^(devmap|chakramap|bzsex)$/.test(k)) store.lost = (store.lost || new Set()).add(k); },
  // tries a key that refused a write: its stored text goes back as it is, unread, and a key that holds nothing is written and removed
  again(k) { const key = 'natal-orrery.' + k; try { const raw = localStorage.getItem(key); localStorage.setItem(key, raw === null ? '{}' : raw); if (raw === null) localStorage.removeItem(key); } catch (e) { store.refused(k); } } };
// store.set says whether the value was written (a full or blocked storage refuses it). store.lost: which of a chart's own settings,
// the three keys above, were refused; saveFailHTML shows that until "Try saving again" finds those keys working.
// A new visitor starts in Simple. A browser that already holds anything saved by this page keeps Advanced, which was the default
// before; the answer is stored on the first visit, so it only changes when the reader presses the switch.
const ADV_START = (() => {
  const kept = store.get('advanced', null); if (typeof kept === 'boolean') return kept;
  let known = false; try { known = Object.keys(localStorage).some(k => k.startsWith('natal-orrery.') && k !== 'natal-orrery.nav'); } catch (e) { }
  store.set('advanced', known); return known;
})();
// ---------- state ----------
// the chart styles, in button order; adv: only in Advanced
const VIEWS = [{ id: 'wheel', label: 'Wheel' }, { id: 'diamond', label: 'Diamond' }, { id: 'south', label: 'South', title: 'South Indian chart' }, { id: 'east', label: 'East', title: 'East Indian chart' }, { id: 'zenith3d', label: 'Zenith 3D', adv: true }, { id: 'orrery3d', label: 'Orrery 3D', adv: true }];
const viewKept = store.get('view', 'wheel'), threadsKept = store.get('threads', {}) || {}, speedKept = store.get('speed3d', {});
const S = {
  layer: store.get('layer', 'tropical'), tab: store.get('tab', 'inspect'),
  threads: Object.fromEntries(['lilith', 'serpent', 'mother', 'stars'].map(k => [k, threadsKept[k] === true])),
  node: store.get('node', 'true') === 'mean' ? 'mean' : 'true', all: store.get('all', false), lots: store.get('lots', false), apsides: store.get('apsides', false), astWheel: store.get('astWheel', false), decans: store.get('decans', false), profRing: store.get('profRing', false), cring: store.get('cring', ''), antiscia: store.get('antiscia', false), alfonsine: store.get('alfonsine', false), alfSub: store.get('alfSub', 'hits'), alfZone: '', alfQ: '',
  shakta: lensStored(), vargaAll: store.get('vargaAll', false), rectSec: 0,
  partnerId: store.get('partnerId', ''), group: [].concat(store.get('group', []) || []).filter(x => typeof x === 'string'), synSid: store.get('synSid', false),
  redact: store.get('redact', false), pasteOpen: false, notesOpen: false, whatsNew: false,
  place: store.get('place', 'birth'), here: null,
  date: null, srYear: null, sel: null, back: null,
  view: VIEWS.some(v => v.id === viewKept) ? viewKept : 'wheel', zoom: store.get('zoom', 1), station: null, rsub: store.get('rsub', ''), jsub: store.get('jsub', 'sudarsana'), ysub: store.get('ysub', 'gana'), yNodes: store.get('yNodes', true), yLilith: store.get('yLilith', true), yOuter: store.get('yOuter', false), yAst: store.get('yAst', true), coLords: store.get('coLords', 'jaimini'), advanced: ADV_START, sbcMotion: store.get('sbcMotion', false),
  paranMin: 0, paStars: store.get('paStars', false), helio3d: store.get('helio3d', true), inner3d: store.get('inner3d', false), speed3d: speedKept && typeof speedKept === 'object' && !Array.isArray(speedKept) ? speedKept : {}, play3d: false,
  camAz: -32, camEl: 26, camZoom: 1,
  form: null, msg: ''
};
// Simple mode: these wheel extras read as off, but the reader's own setting is kept for Advanced mode
const ADV_FLAGS = ['lots', 'astWheel', 'decans', 'profRing', 'cring', 'antiscia', 'apsides', 'alfonsine'], S_RAW = {};
ADV_FLAGS.forEach(k => { S_RAW[k] = S[k]; Object.defineProperty(S, k, { get: () => (S.advanced ? S_RAW[k] : false), set: v => { S_RAW[k] = v; }, enumerable: true }); });
const R = x => x;
const signHouse = (lon, ascLon) => (Math.floor(E.norm(lon) / 30) - Math.floor(E.norm(ascLon) / 30) + 12) % 12 + 1;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// ---------- constants ----------
const SIGNS = E.SIGNS, SG = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];
const ELEM = ['fire', 'earth', 'air', 'water'];
const D32_STD = E.D32_STD, d32Norm = E.d32Norm;
const D32_PRESETS = [
  ['standard', 'Standard', D32_STD, 'fire and air forward, earth and water backward'],
  ['inverted', 'Inverted', 'bfbf', 'fire and air backward, earth and water forward'],
  ['widdershins', 'Full Widdershins', 'bbbb', 'all signs backward']
];
const D32_ELEMS = [['Fire', 0], ['Earth', 1], ['Air', 2], ['Water', 3]];
const d32DirOf = rec => d32Norm(rec && rec.d32dir);
const d32Dir = () => d32DirOf(CUR);
const d32Preset = (dir = d32Dir()) => D32_PRESETS.find(p => p[2] === dir) || null;
const d32IsExp = (dir = d32Dir()) => dir !== D32_STD;
const d32ElemText = (dir = d32Dir(), short) => D32_ELEMS.map(([lab, i]) => `${lab} ${dir[i] === 'b' ? (short ? 'back' : 'backward') : (short ? 'fwd' : 'forward')}`).join(', ');
const d32Short = (dir = d32Dir()) => { const p = d32Preset(dir); return p ? (p[0] === 'standard' ? p[1] : `${p[1]} (experimental)`) : 'Custom (experimental)'; };
const d32Full = (dir = d32Dir()) => { const p = d32Preset(dir); return p ? (p[0] === 'standard' ? `${p[1]} (${p[3]})` : `${p[1]} (experimental: ${p[3]})`) : `Custom (experimental: ${d32ElemText(dir, true)})`; };
const d32Slug = (dir = d32Dir()) => { const p = d32Preset(dir); return p ? (p[0] === 'standard' ? '' : `-${p[0]}-experimental`) : `-custom-${dir}-experimental`; };
let D32_CUSTOM = false;
function setChartD32Dir(nextDir) {
  if (!CUR) return;
  const dir = d32Norm(nextDir);
  const ok = chartsSave(chartEdit(CUR.id, c => { if (dir === D32_STD) delete c.d32dir; else c.d32dir = dir; }, { ...CUR }), 'chart', CUR);
  if (ok) { const pb = putBack(CUR.id); if (pb) S.msg = pb; }
}
const GLYPH = { ast_lilith: 'Li', kaali: 'Ka', hekate: 'He', sun: '☉', moon: '☽', mercury: '☿', venus: '♀', mars: '♂', jupiter: '♃', saturn: '♄', uranus: '♅', neptune: '♆', pluto: '♇', chiron: '⚷', lilith_mean: '⚸', lilith_interp: '⚸', lilith_true: '⚸', lilith_ast: '⚸', node_mean: '☊', node_true: '☊', snode_mean: '☋', snode_true: '☋', asc: 'AC', mc: 'MC', apo_sun: '☉', apo_mercury: '☿', apo_venus: '♀', apo_mars: '♂', apo_jupiter: '♃', apo_saturn: '♄', apo_uranus: '♅', apo_neptune: '♆', apo_pluto: '♇', lot_fortune: '⊗', lot_spirit: '❖', lot_eros: '❦', lot_necessity: '⚚' };
const SUB = { lilith_interp: 'i', lilith_true: 't', lilith_ast: 'a', node_mean: 'm', snode_mean: 'm', apo_sun: 'apo', apo_mercury: 'apo', apo_venus: 'apo', apo_mars: 'apo', apo_jupiter: 'apo', apo_saturn: 'apo', apo_uranus: 'apo', apo_neptune: 'apo', apo_pluto: 'apo' };
const ENGINE_ID = { Sun: 'sun', Moon: 'moon', Mercury: 'mercury', Venus: 'venus', Mars: 'mars', Jupiter: 'jupiter', Saturn: 'saturn', Uranus: 'uranus', Neptune: 'neptune', Pluto: 'pluto', 'North Node': 'node_true', 'Other Node': 'node_mean', 'South Node': 'snode_true', Lilith: 'lilith_mean', 'Interp Lilith': 'lilith_interp', 'True Lilith': 'lilith_true', Ascendant: 'asc', Midheaven: 'mc', 'Lot of Fortune': 'lot_fortune', 'Lot of Spirit': 'lot_spirit', 'Lot of Eros': 'lot_eros', 'Lot of Necessity': 'lot_necessity', apo_sun: 'apo_sun', apo_mercury: 'apo_mercury', apo_venus: 'apo_venus', apo_mars: 'apo_mars', apo_jupiter: 'apo_jupiter', apo_saturn: 'apo_saturn', apo_uranus: 'apo_uranus', apo_neptune: 'apo_neptune', apo_pluto: 'apo_pluto' };
const ID_NAME = {}; for (const k in ENGINE_ID) ID_NAME[ENGINE_ID[k]] = k; Object.assign(ID_NAME, { chiron: 'Chiron', ast_lilith: 'Lilith (1181)', kaali: 'Kaali (4227)', hekate: 'Hekate (100)' });
const BASE = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'lilith_mean', 'node_true', 'snode_true', 'asc', 'mc'];
const EXTRA = ['lilith_interp', 'lilith_true', 'node_mean', 'snode_mean'];
const LOTS_IDS = ['lot_fortune', 'lot_spirit', 'lot_eros', 'lot_necessity'];
const APO_IDS = ['apo_sun', 'apo_mercury', 'apo_venus', 'apo_mars', 'apo_jupiter', 'apo_saturn', 'apo_uranus', 'apo_neptune', 'apo_pluto'];
const VEDIC = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'node_true', 'snode_true', 'asc', 'lilith_mean', 'lilith_interp', 'lilith_true', 'uranus', 'neptune', 'pluto', 'mc'];
const THREADS = {
  lilith: { label: 'Lilith', glyph: '⚸', ids: ['lilith_mean', 'lilith_interp', 'lilith_true', 'apo_sun', 'node_true', 'snode_true', 'node_mean', 'snode_mean'] },
  serpent: { label: 'The Serpent', glyph: '☊', ids: ['node_true', 'snode_true', 'node_mean', 'snode_mean', 'asc', 'saturn', 'uranus', 'jupiter'] },
  mother: { label: 'The Mind & Time', glyph: '♄', ids: ['moon', 'saturn', 'lilith_mean', 'asc'] },
  stars: { label: 'Stars & mansions', glyph: '✶', ids: ['moon', 'mercury', 'venus', 'saturn', 'uranus', 'asc'] }
};

// ---------- the loaded chart: everything below derives from it ----------
let BIRTH = null, RAW_BIRTH_UTC = null, PLACES = {}, NAT = {}, NAT_CUSPS = [], DRAC_CUSPS = [], SID_ASC = 0, natalChart = null, DASHA = [], YOGINI = [], FIRDARIA = [], PARANS = [], ORBIT_CACHE = {}, PARTNER_CACHE = new Map(), NATAL_ASPECTS = [], DRAC_CROSS = [], BEHEN_NOW = [], STAR_HITS = [], ALF_NOW = [], ALF_CONST_NOW = [], ALF_HITS = [], CUR = null; // PARTNER_CACHE holds node places: setNode empties it
let CHARTS = [];
const SHAKTA_MAHAVIDYA = { sun: 'Matangi', moon: 'Bhuvaneshvari', mars: 'Bagalamukhi', mercury: 'Shodashi', jupiter: 'Tara', venus: 'Kamala', saturn: 'Kali', node_true: 'Chinnamasta', node_mean: 'Chinnamasta', snode_true: 'Dhumavati', snode_mean: 'Dhumavati', asc: 'Bhairavi' };
const SHAKTA_NAK_DEITY = { Ashwini: 'Ashvini-Shakti', Bharani: 'Kalaratri', Krittika: 'Agnidevi (Svaha)', Rohini: 'Brahmani', Mrigashira: 'Chandraghanta', Ardra: 'Raudri', Punarvasu: 'Aditi', Pushya: 'Tara', Ashlesha: 'Kundalini (Naga-Shakti)', Magha: 'Matrikas', 'Purva Phalguni': 'Bhagamalini', 'Uttara Phalguni': 'Aparajita', Hasta: 'Savitri', Chitra: 'Srishtikartri', Swati: 'Vayavi', Vishakha: 'Indrani-Svaha', Anuradha: 'Aditi', Jyeshtha: 'Aindri & Jyeshtha Devi (Dhumavati)', Mula: 'Mahakali (Nirriti)', 'Purva Ashadha': 'Apah-Devi', 'Uttara Ashadha': 'Vishvamatri', Shravana: 'Sarasvati', Dhanishta: 'Vasundhara', Shatabhisha: 'Varuni', 'Purva Bhadrapada': 'Rudrani', 'Uttara Bhadrapada': 'Kundalini of the Deep', Revati: 'Annapurna' };
const SHAKTA_D24_MAP = { Skandamata: 'Skandamata', Parashudhara: 'Parashudharini (Axe of the Devi)', Anala: 'Svaha', Vishvakarma: 'Srishtikartri', Bhaga: 'Bhagamalini', Mitra: 'Aditi', Mahamaya: 'Mahamaya', Antaka: 'Kalaratri', Vrishadhvaja: 'Maheshvari', Govindarupini: 'Govindarupini', Madana: 'Kameshvari', Bhima: 'Bhima-Devi' };
const SHAKTA_D60_MAP = { Kshitisha: 'Bhudevi (the Earth as Devi)', Kalarupa: 'Mahakali (Time embodied)', Shitala: 'Shitala Mata', Sheetala: 'Shitala Mata', Chandramukhi: 'Lalita as Shodashi (the moon-faced)', Ghora: 'Ghora-Kali', Rakshasa: 'Rakshasi Retinue', Deva: 'Retinue of the Devi', Kubera: 'Yaksha-Shakti', Yaksha: 'Yakshi Retinue', Kinnara: 'Kinnara (Singer of Manidvipa Court)', Bhrashta: 'Fallen Gate', Kulaghna: 'Dhumavati (Kulaghna)', Garala: 'Kalakuta-Shakti', Vahni: 'Svaha (Fire)', Maya: 'Mahamaya', Purishaka: 'Smoky Pyre', Apampati: 'Varuni', Marutvan: 'Aindri', Kala: 'Kali as Time', Sarpa: 'Kundalini', Amrita: 'Amriteshvari', Indu: 'Chandraghanta', Mridu: 'Lalita-Mridu', Komala: 'Bala-Komala', Heramba: 'Vighna-Shakti', Brahma: 'Brahmani', Vishnu: 'Vishnumaya (Mahamaya)', Maheshvara: 'Bhairavi-Maheshvari', Ardra: 'Raudri', Kalinasha: 'Kali Strife-Breaker', Kshishitisha: 'Bhuvaneshvari', Kamalakara: 'Kamalatmika', Gulika: 'Shadow-Portion', Mrityu: 'Kalaratri', Davagni: 'Jvalamukhi', Yama: 'Kalaratri', Kantaka: 'Pratyangira (Thorn-Breaker)', Sudha: 'Amrita-Shakti', Purnachandra: 'Lalita Purnachandra', Vishadagdha: 'Poison-Burner', Kulanasha: 'Dhumavati (Kulanasha)', Vamshakshaya: 'Dhumavati (End of Line)', Utpata: 'Ugra-Tara', Saumya: 'Gentle Form of the Devi', Karaladamshtra: 'Karala (Fanged Face of Chamunda)', Indumukhi: 'Moon-Faced Shakti', Pravina: 'Matangi-Pravina', Kalapavaka: 'Kalagni-Rudrani', Dandayudha: 'Danda-Natha (Varahi)', Nirmala: 'Vimala', Krura: 'Chandi-Krura', Atishitala: 'Sheetala-Devi', Payodhi: 'Ocean of Manidvipa', Bhramana: 'Bhramari', Chandrarekha: 'Crescent-Crowned Devi' };
const SHAKTA_D12_MAP = { Ganesha: 'Vinayaki (the Ganesha-Yogini)', 'Ashvini Kumaras': 'Saranyu (mother of the Ashvins)', Yama: 'Kalaratri', 'Ahi (the Serpent)': 'Manasa (the Serpent Devi)' };
const SHAKTA_D3_MAP = { Narada: 'Sarasvati', Agastya: 'Lopamudra (seer of the Hadi-vidya)', Durvasa: 'Anasuya' };
const SHAKTA_D10_MAP = { Indra: 'Aindri', Agni: 'Svaha', Yama: 'Varahi', Nirriti: 'Nirriti', Varuna: 'Varuni', Vayu: 'Shivaduti', Kubera: 'Kauberi', Ishana: 'Maheshvari', Brahma: 'Brahmani', Ananta: 'Kundalini' };
const SHAKTA_D16_MAP = { Brahma: 'Brahmani', Vishnu: 'Vaishnavi', Hara: 'Maheshvari', Surya: 'Savitri' };
const SHAKTA_D40_MAP = { Vishnu: 'Vaishnavi', Chandra: 'Chandraghanta', Marichi: 'Usha', Tvashta: 'Srishtikartri', Dhata: 'Dhatri', Shiva: 'Maheshvari', Ravi: 'Savitri', Yama: 'Kalaratri', Yaksha: 'Yakshini', Gandharva: 'Gandharvi', Kala: 'Mahakali', Varuna: 'Varuni' };
const SHAKTA_D45_MAP = { Brahma: 'Brahmani', Shiva: 'Maheshvari', Vishnu: 'Vaishnavi' };
const NITYAS = ['Kameshvari','Bhagamalini','Nityaklinna','Bherunda','Vahnivasini','Mahavajreshvari','Shivaduti','Tvarita','Kulasundari','Nitya','Nilapataka','Vijaya','Sarvamangala','Jvalamalini','Chitra'];
const nityaOf = t => { const k = ((t - 1) % 15) + 1; return t <= 15 ? NITYAS[k - 1] : NITYAS[15 - k]; };
const SHAKTA_D30_MAP = { 'Agni: her eyes': 'Agni: her eyes & spear', 'Vayu: her ears': 'Vayu: her ears & bow', 'Indra: her waist': 'Indra: her waist & thunderbolt', 'Kubera: her nose': 'Kubera: her nose & wine cup', 'Varuna: her shins': 'Varuna: her shins & noose' };
// ---------- lens: every deity name on the page goes through lensDeity() ----------
// Shakta lens (default): Devi names. Classical lens: Vedic names; graha deities from BPHS 3.18 (nodes: navagraha puja adhidevatas).
const GRAHA_DEITY_CLASSICAL = { sun: 'Agni', moon: 'Varuna', mars: 'Skanda', mercury: 'Vishnu', jupiter: 'Indra', venus: 'Shachi', saturn: 'Brahma', node_true: 'Kala', node_mean: 'Kala', snode_true: 'Chitragupta', snode_mean: 'Chitragupta' };
const LENS_KEY = 'natal-orrery.lens';
// The key is spelled out here, not LENS_KEY: S, above, calls this while it is built, before the LENS_KEY const is initialized.
function lensStored() { try { const v = localStorage.getItem('natal-orrery.lens'); if (v === 'classical') return false; if (v === 'shakta') return true; const old = localStorage.getItem('natal-orrery.shakta'); return old === null ? true : JSON.parse(old) !== false; } catch (e) { return true; } }
function lensSave() { try { localStorage.setItem(LENS_KEY, S.shakta ? 'shakta' : 'classical'); } catch (e) { } }
const lensName = () => S.shakta ? 'Shakta lens' : 'Classical Vedic lens';
// Vedic star deity (NAK_INFO)
const nakVedic = nakName => { const i = E.NAK.indexOf(nakName); return i >= 0 && typeof NAK_INFO !== 'undefined' ? NAK_INFO[i][0] : ''; };
// lens:begin (the only place that reads the Shakta tables)
function lensDeity(kind, key, n) {
  const sh = S.shakta;
  if (kind === 'graha') return (sh ? SHAKTA_MAHAVIDYA[key] : GRAHA_DEITY_CLASSICAL[key]) || '';
  if (kind === 'nak') return (sh && SHAKTA_NAK_DEITY[key]) || nakVedic(key);
  if (kind === 'tithi') return sh ? nityaOf(key) : '';
  if (kind === 'varga') {
    const d = key; if (!d || !sh) return d || '';
    const XM = { 3: SHAKTA_D3_MAP, 10: SHAKTA_D10_MAP, 12: SHAKTA_D12_MAP, 16: SHAKTA_D16_MAP, 24: SHAKTA_D24_MAP, 30: SHAKTA_D30_MAP, 40: SHAKTA_D40_MAP, 45: SHAKTA_D45_MAP, 60: SHAKTA_D60_MAP }[n];
    return (XM && XM[d]) || d;
  }
  if (kind === 'trident') return sh ? 'Adi Devi' : 'Shiva'; // whose trishula the Shoola and Kalanala tridents are
  if (kind === 'shaktaNak') return sh ? SHAKTA_NAK_DEITY[key] || '' : '';
  return '';
}
// lens:end
const lensHead = kind => ({ graha: S.shakta ? 'Mahavidya' : 'Graha deity', nak: S.shakta ? 'Star Devi' : 'Star deity', varga: S.shakta ? 'Shakta portion' : 'Deity', tithi: S.shakta ? 'Nitya' : '' })[kind] || '';
function fmtDeity(d, n) { return lensDeity('varga', d, n); }
function fmtNakDeity(nakName, fallback) { return lensDeity('shaktaNak', nakName) || fallback; }
const NOTE_ALIAS = { lilith_mean: 'lilith', lilith_interp: 'interp_lilith', asc: 'ascendant', mc: 'midheaven', node_true: 'north_node', snode_true: 'south_node', lilith_true: 'true_lilith', node_mean: 'mean_node', snode_mean: 'mean_south_node' };
const noteOf = key => { const n = CUR && CUR.notes; const v = n && Object.prototype.hasOwnProperty.call(n, key) ? n[key] : ''; return typeof v === 'string' ? v : ''; };
const pointNote = id => noteOf(id) || (NOTE_ALIAS[id] ? noteOf(NOTE_ALIAS[id]) : '');
const noteHTML = t => t && !S.redact ? `<p class="note" style="white-space:pre-line">${esc(t)}</p>` : '';
// WHAT PUBLIC MODE HIDES, the rule for every panel: only what names or places the person of a chart, or lets a reader work out
// where they were born or live (name, birthplace, home, coordinates, zone, private notes). A subject is never a reason to hide: a
// panel about length of life or about what follows death shows in public mode too, and only such a value inside it is left out.
// So no sunrise, sunset or planetary-hour times: two of them give the latitude of a place, and with the time zone its longitude.
// A point counted from sunrise gives the same time back, so riseLabel names only its sign. Rising times give the latitude too.
const SUN_HIDDEN = 'Sunrise, sunset and the times that follow from them are hidden in public mode.';
const riseLabel = sid => S.redact ? SIGNS[signOfSid(sid)] : sidLabel(sid);
const birthdayIn = y => new Date(Date.UTC(y, +CUR.date.slice(5, 7) - 1, +CUR.date.slice(8, 10), 12)); // noon of the birthday, as typed
const dayBirth = () => E.risen(NAT.sun.trop, NAT.asc.trop, natalChart.mcBelow); // born with the Sun above the horizon
const riseNote = any => S.redact && any ? '<p class="tiny">A point counted from sunrise shows only its sign in public mode.</p>' : '';
function sealedHTML(key) {
  if (S.redact) return '';
  const txt = noteOf('sealed_' + key) || (NOTE_ALIAS[key] ? noteOf('sealed_' + NOTE_ALIAS[key]) : '') || (key === 'overview' ? noteOf('sealed') : '');
  return txt ? `<section class="sealedbox"><h3>⚸ Sealed commentary (not in the AI reading)</h3><p style="white-space:pre-line;margin:0">${esc(txt)}</p></section>` : '';
}
const NO_NOTES_TXT = '<p class="empty">No notes for this chart.</p>';
const NO_NOTES = { toString: () => (S.redact ? '' : NO_NOTES_TXT) };
const orbSec = o => { const t = Math.round(o * 3600), p = n => String(n).padStart(2, '0'); return `${Math.floor(t / 3600)}°${p(Math.floor(t % 3600 / 60))}′${p(t % 60)}″`; };
const tu = () => !!(CUR && CUR.time == null); // birth time unknown: 12:00 local is used and time-sensitive parts are hidden
// without a birth time the noon Moon is too far out to be read by degree
const moonOut = id => tu() && id === 'moon';
const TU_OFF = k => tu() && (k === 'return' || k === 'lunar' || (LAYERS[k] && LAYERS[k].n >= 10)); // layers that need an exact birth time
// The zone of a chart's birthplace, with its longitude: before standard time the clock went by that (time.js).
const zoneOf = rec => placeZone(rec.tz, rec.lng);
// `read` is parts, or intlParts for the moment that the zone data of the browser alone would give
function utcOf(rec, read = parts) { const [y, mo, d] = rec.date.split('-').map(Number), [h, mi, sc = 0] = (rec.time || '12:00').split(':').map(Number); return zonedToUtc(y, mo, d, h, mi, read === intlParts ? rec.tz : zoneOf(rec), sc, read); }
function buildAspects() {
  const ids = BASE.concat(EXTRA).filter(id => NAT[id] && !['snode_true', 'snode_mean'].includes(id) && !(tu() && ['asc', 'mc'].includes(id))), out = [];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    const a = ids[i], b = ids[j];
    if (a.includes('node') && b.includes('node')) continue;
    if (a.startsWith('lilith') && b.startsWith('lilith')) continue;
    if (['asc', 'mc'].includes(a) && ['asc', 'mc'].includes(b)) continue;
    const lum = ['sun', 'moon'].includes(a) || ['sun', 'moon'].includes(b);
    const x = natalAspect(NAT[a].trop, NAT[b].trop, lum);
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
  const dy = (BIRTH.date.getTime() - Date.UTC(2000, 0, 1, 12)) / (365.25 * 864e5);
  const prec = dy * 50.29 / 3600 + E.nutLon(E.time(BIRTH.date)); // precession and nutation, to the equinox the chart's own points use
  const activeIds = () => STAR_IDS.filter(id => NAT[id] && !(tu() && ['asc', 'mc'].includes(id)));
  const ids = activeIds();
  BEHEN_NOW = BEHEN.map(([n, l]) => [n, E.norm(l + prec)]);
  STAR_HITS = BEHEN_NOW.map(([n, l]) => [n, l, ids.filter(id => E.sep(l, NAT[id].trop) <= 1.5).map(id => [id, E.sep(l, NAT[id].trop)])]).filter(x => x[2].length);
  ALF_CONST_NOW = ALF_CONST.map((c, idx) => ({ idx, n: c[0], a: c[1], z: c[2], nt: c[3], s0: E.norm(c[4] + prec), s1: E.norm(c[5] + prec), d: c[6] }));
  ALF_NOW = ALF_STARS.map((st, idx) => Object.assign({}, st, { idx, lon: E.norm(st.l + prec), sid: E.norm(st.l + prec - natalChart.ayanamsa) }));
  ALF_HITS = ALF_NOW.map(st => ({ st, hits: ids.filter(id => E.sep(st.lon, NAT[id].trop) <= 1.5).map(id => [id, E.sep(st.lon, NAT[id].trop)]).sort((a, b) => a[1] - b[1]) })).filter(x => x.hits.length).sort((a, b) => a.hits[0][1] - b.hits[0][1]);
}
function buildChartStateFromDate(rec, effDate, fullReload) {
  BIRTH = { date: effDate, lat: rec.lat, lng: rec.lng, place: 'Birthplace' };
  PLACES = { birth: { name: 'Birthplace', lat: rec.lat, lng: rec.lng, tz: zoneOf(rec) } };
  if (S.place !== 'here') S.place = 'birth';
  natalChart = E.chart(effDate, rec.lat, rec.lng);
  const ch = natalChart, ay = ch.ayanamsa, nodeT = ch.pts['North Node'].lon, ascLon = ch.pts.Ascendant.lon, ascSidLon = ch.pts.Ascendant.sid;
  NAT = {};
  const put = (id, lon, retro) => {
    const nmx = C.NAMES[id], sid = E.norm(lon - ay);
    NAT[id] = { id, name: nmx.name, trop: lon, sid, drac: E.norm(lon - nodeT), placH: E.houseOf(lon, ch.cusps), wsH: signHouse(lon, ascLon), vedicH: signHouse(sid, ascSidLon), color: nmx.color, retro: !!retro, data: { name: nmx.name, short: nmx.short } };
  };
  for (const k in ch.pts) { const id = ENGINE_ID[k]; if (id) put(id, ch.pts[k].lon, ch.pts[k].retro); }
  put('snode_mean', E.norm(ch.pts['Other Node'].lon + 180), false);
  deepSkyNatal(ch, put);
  NAT_CUSPS = ch.cusps.slice(); DRAC_CUSPS = ch.cusps.map(c => E.norm(c - nodeT));
  SID_ASC = NAT.asc.sid;
  // counted from the Moon's exact place: from a noon guess a period can end years away, so there are none without a birth time
  DASHA = tu() ? [] : E.vimshottari(effDate, NAT.moon.sid);
  YOGINI = tu() ? [] : E.yoginiDasha(effDate, NAT.moon.sid);
  FIRDARIA = tu() ? [] : E.firdaria(effDate, NAT.asc.trop, NAT.sun.trop, ch.mcBelow);
  NATAL_ASPECTS = buildAspects(); DRAC_CROSS = buildCrossings(); computeStars();
  if (fullReload) {
    PARANS = tu() ? [] : E.solveParans(effDate, rec.lat, rec.lng, ALF_NOW, 2.5);
    ORBIT_CACHE = {};
  }
  computeThreads();
  CACHE = {};
}
// threads follow each chart's own points instead of a fixed list
function computeThreads() {
  const has = id => NAT[id] && !(tu() && ['asc', 'mc'].includes(id));
  const uniq = a => [...new Set(a.filter(x => x && has(x)))];
  const ak = atmaUnsure() ? null : atmaOf(); // no thread for a soul planet that the unknown hour decides
  const ll = tu() ? null : RULER[Math.floor(E.norm(NAT.asc.sid) / 30)];
  THREADS.mother.ids = uniq(['moon', 'saturn', 'lilith_mean', ak, ll, 'asc']);
  const knot = id => { const s = E.norm(NAT[id].sid); return [0, 120, 240].some(j => Math.abs(E.norm(s - j + 180) - 180) < 10 / 3); };
  const pool = STAR_IDS.filter(id => has(id) && !/node/.test(id));
  const nearNode = id => ['node_true', 'snode_true'].some(nd => NAT[nd] && E.sep(NAT[id].sid, NAT[nd].sid) <= 10);
  THREADS.serpent.ids = uniq(['node_true', 'snode_true', 'node_mean', 'snode_mean', ...pool.filter(knot), ...pool.filter(id => GRAHA.includes(id) && nearNode(id))]);
  const starPts = (STAR_HITS || []).flatMap(h => h[2].map(x => x[0]));
  const paranPts = (PARANS || []).filter(p => p.orbMin <= 0.5).map(p => String(p.body).toLowerCase());
  THREADS.stars.ids = uniq(['moon', ...starPts, ...paranPts]).slice(0, 7);
}
function recomputeRectified() {
  if (!CUR || !RAW_BIRTH_UTC) return;
  const eff = new Date(RAW_BIRTH_UTC.getTime() + (S.rectSec || 0) * 1000);
  buildChartStateFromDate(CUR, eff, false);
}
function commitRectSec() {
  if (!CUR || tu() || !S.rectSec) return;
  const eff = new Date(RAW_BIRTH_UTC.getTime() + S.rectSec * 1000);
  const p = parts(eff, zoneOf(CUR));
  const date = CUR.date = `${p.year}-${p.month}-${p.day}`, time = CUR.time = `${p.hour}:${p.minute}:${p.second}`;
  S.rectSec = 0;
  const ok = chartsSave(chartEdit(CUR.id, c => { c.date = date; c.time = time; }, CUR), 'chart', CUR);
  RAW_BIRTH_UTC = utcOf(CUR);
  buildChartStateFromDate(CUR, RAW_BIRTH_UTC, true);
  savedMsg(ok, `Committed rectified birth time: ${CUR.date} ${CUR.time}.`, CUR.id);
}
function loadChart(rec) {
  CUR = rec; S.rectSec = 0; S.paranMin = 0; S.whatsNew = false; D32_CUSTOM = false; E.setD32Dir(d32DirOf(rec)); store.set('last', rec.id);
  RAW_BIRTH_UTC = utcOf(rec);
  buildChartStateFromDate(rec, RAW_BIRTH_UTC, true);
  S.date = new Date(); S.sel = null; S.station = null;
  if (!S.partnerId || S.partnerId === rec.id || !CHARTS.some(c => c.id === S.partnerId)) {
    const other = CHARTS.find(c => c.id !== rec.id);
    S.partnerId = other ? other.id : '';
  }
  const by = +rec.date.slice(0, 4), now = new Date(); let y = now.getUTCFullYear();
  try { const ret = E.solarReturn(NAT.sun.trop, birthdayIn(y), rec.lat, rec.lng).date; if (now.getTime() > ret.getTime() + 864e5) y++; } catch (e) { }
  S.srYear = Math.max(by, Math.min(by + 100, y));
  if (TU_OFF(S.layer)) S.layer = 'tropical';
}
const effTimeText = () => {
  if (!CUR || CUR.time == null) return 'time unknown';
  if (!S.rectSec || !BIRTH) return CUR.time;
  const p = parts(BIRTH.date, zoneOf(CUR));
  return `${p.hour}:${p.minute}:${p.second} (Δt ${S.rectSec > 0 ? '+' : ''}${S.rectSec}s)`;
};
// Public mode shows no chart's name: a chart reads "Chart n" by its place in the saved list, so it reads the same in every view.
const chartNo = c => { const i = CHARTS.findIndex(x => x.id === c.id); return i < 0 ? 'This chart' : `Chart ${i + 1}`; };
// Where the Sun did not rise, the latitude is why; public mode leaves it out, as it narrows down the birthplace.
const atLat = () => S.redact ? '' : ' at this latitude';
const chartName = (c, or) => S.redact && c ? chartNo(c) : (c && c.name) || or; // every name on screen goes through this
const chartLabel = c => `${chartName(c, 'Unnamed')} · ${c.date}`;
// Names for a list of charts, each cut to `room` characters so that the date after it shows. Charts that would read the same
// keep the end of the name as well as its start; if that does not tell them apart either, they are numbered, past any number
// that would give another chart's own name.
const chartLabels = (charts, room) => {
  if (S.redact) return charts.map(chartLabel); // "Chart n" is short, and no two are alike
  const cut = (c, max, tail) => {
    const n = [...(c.name || '')]; if (n.length <= max) return c.name;
    return n.slice(0, max - 1 - tail).join('').trim() + '…' + (tail ? n.slice(-tail).join('').trim() : '');
  };
  const label = (c, max, tail, no) => chartLabel({ name: (cut(c, max, tail) || 'Unnamed') + (no ? ' ' + no : ''), date: c.date });
  const clash = (list, i) => list.filter(x => x === list[i]).length > 1, half = Math.floor(room / 2) - 1;
  const start = charts.map(c => label(c, room, 0)), both = charts.map((c, i) => clash(start, i) ? label(c, room, half) : start[i]);
  const used = new Set(both.filter((x, i) => !clash(both, i)));
  return both.map((own, i) => {
    if (!clash(both, i)) return own;
    let no = 0, x; do { no++; x = label(charts[i], room - 1 - String(no).length, half - 1, no); } while (used.has(x));
    used.add(x); return x;
  });
};
const birthLine = () => S.redact
  ? `${chartNo(CUR)} · ${esc(CUR.date)} ${esc(effTimeText())} · public mode (name, location & notes hidden)`
  : `${CUR.name ? esc(CUR.name) + ' · ' : ''}${esc(CUR.date)} ${esc(effTimeText())} ${esc(CUR.tz)} · ${CUR.lat.toFixed(4)}°, ${CUR.lng.toFixed(4)}°${CUR.place ? ' · ' + esc(CUR.place) : ''}`;
// ---------- saving, import and export ----------
// A save reads the stored list again, makes this tab's one change to it and writes it back, so what another open tab has added,
// edited or removed since this tab last looked stays as it is. A change is a function that edits the list it is given.
const chartOk = c => c && typeof c === 'object' && typeof c.id === 'string' && validDate(c.date) && (c.time === null || validTime(c.time)) && typeof c.tz === 'string' && validZone(c.tz) && typeof c.lat === 'number' && typeof c.lng === 'number' && Math.abs(c.lat) <= 90 && Math.abs(c.lng) <= 180;
// A saved record that is not a chart, and a `charts` value that is not a list, are not thrown away. Every read moves them, as the text
// they were saved as, to the key `charts-unread`, where rejectsHTML counts them and hands them out as a file. HELD: the storage refused
// that move, so a save must leave them where they are. It writes the rejected records back with the list, or (false: nothing in
// `charts` can be read) does not write at all. UNMOVED is their text, for the count and the file. DROP: the reader asked for their
// removal, so they are not moved and the save that follows writes the list without them.
let HELD = null, UNMOVED = [], DROP = false;
const setAside = () => { const v = store.get('charts-unread', []); return Array.isArray(v) ? v.filter(s => typeof s === 'string') : []; };
const rejects = () => setAside().concat(UNMOVED);
function chartsStored() {
  let raw = null, v; try { raw = localStorage.getItem('natal-orrery.charts'); v = JSON.parse(raw); } catch (e) { }
  HELD = null; UNMOVED = []; if (raw == null) return [];
  const list = Array.isArray(v), bad = list ? v.filter(c => !chartOk(c)) : [raw], kept = setAside(), add = [...new Set(bad.map(c => list ? JSON.stringify(c) : c))].filter(s => !kept.includes(s));
  if (add.length && !DROP && !store.set('charts-unread', kept.concat(add))) { HELD = list ? bad : false; UNMOVED = add; }
  return list ? v.filter(chartOk) : [];
}
// A change the storage refused waits in PENDING, is made again to every list read after it, and goes in with the next save that works.
// So this tab keeps showing what it could not save, and saveFailHTML says so until it is saved. kind: 'chart', 'notes' or 'gone' (a removal).
// who: the chart the change is to. also: what else belongs to the change (a file's own settings for its chart), written once the list is.
let PENDING = [];
function chartsFresh() { const list = chartsStored(); PUT_BACK.clear(); PENDING.forEach(p => p.change(list)); return list; }
function chartsSave(change, kind, who, also) {
  if (change) PENDING.push({ change, kind, id: who.id, name: who.name, also });
  const list = chartsFresh(), ok = HELD !== false && store.set('charts', HELD ? list.concat(HELD) : list);
  if (ok) OWED.push(...settle(list, PENDING.splice(0).filter(p => p.also)));
  chartsTake(list); return ok;
}
// A chart's settings that the storage refused after its list was written wait here for "Try saving again".
let OWED = [];
// Runs each entry's `also` and returns those refused again. They are not marked in store.lost, which is for settings changed by
// hand: those are not held.
function settle(list, owed) { const lost = store.lost; store.lost = null; const left = owed.filter(p => !p.also(list)); store.lost = lost; return left; }
// The list just read becomes this tab's own. The open chart follows its stored record, and is worked out again when its birth data
// are no longer the same. If another tab removed it, the first chart opens in its place, or the birth form when none is left.
function chartsTake(list) {
  CHARTS.splice(0, Infinity, ...list);
  const was = CUR, mine = was && list.find(c => c.id === was.id);
  if (!was || mine === was) return;
  CUR = mine || null; CACHE = {};
  if (mine) {
    if (d32DirOf(mine) !== E.getD32Dir()) { E.setD32Dir(d32DirOf(mine)); if (typeof jyForget === 'function') jyForget(); }
    if (['date', 'time', 'tz', 'lat', 'lng'].some(k => mine[k] !== was[k])) loadChart(mine);
    return;
  }
  S.notesOpen = S.delAsk = false; if (list[0]) loadChart(list[0]); else natalChart = null;
  S.msg = 'The chart that was open here was removed in another tab.';
}
// A change to one chart, made to its stored record. If another tab removed the chart while it was being edited here, this tab's
// copy (back) goes into the list again, and the message says so.
const PUT_BACK = new Set(); // the charts the last read of the list put back
const chartEdit = (id, edit, back) => list => { let c = list.find(x => x.id === id); if (!c && back) { PUT_BACK.add(id); list.push(c = back); } if (c) edit(c); };
// What the save just made put back, to be said straight after it (the next read of the list forgets it). The chart `own` is "this
// chart"; any other, put back because its change was still waiting, is named.
function putBack(own) {
  return [...PUT_BACK].map(id => {
    const c = CHARTS.find(x => x.id === id); if (!c) return '';
    const kept = ['devmap', 'chakramap', 'bzsex'].some(k => (store.get(k, {}) || {})[id]);
    return `Another tab had removed ${id === own ? 'this chart' : `"${chartName(c, 'Unnamed')}"`}, and saving here put it back${kept ? '' : ', without any devata, chakra or BaZi settings it had'}.`;
  }).filter(Boolean).join(' ');
}
const withPutBack = (text, own) => [text, putBack(own)].filter(Boolean).join(' ');
// the message after a save of the chart `id`: none when the storage refused it, because then saveFailHTML speaks
const savedMsg = (ok, text, id) => { S.msg = ok ? withPutBack(text, id) : ''; };
function validZone(tz) { try { new Intl.DateTimeFormat('en-US', { timeZone: tz }); return true; } catch (e) { return false; } }
function validDate(s) { if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false; const [y, m, d] = s.split('-').map(Number), t = new Date(Date.UTC(y, m - 1, d)); return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d && y >= 1800 && y <= 2100; }
function validTime(s) { const m = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(s); return !!m && +m[1] < 24 && +m[2] < 60 && (m[3] == null || +m[3] < 60); }
// Parse and validate a chart file. Returns { rec } or { error }. Nothing from the file is ever executed or inserted as HTML.
function parseChartFile(text) {
  const clean = String(text == null ? '' : text).replace(/^﻿/, '').trim();
  let o; try { o = JSON.parse(clean); } catch (e) { return { error: 'This is not valid JSON, so it cannot be an Orrery chart file.' }; }
  if (!o || typeof o !== 'object' || Array.isArray(o)) return { error: 'The file must contain one JSON object.' };
  if (o.format !== 'orrery-chart') return { error: 'This file is not an Orrery chart file (its "format" should be "orrery-chart").' };
  if (o.version !== 1 && o.version !== 2) return { error: 'Unsupported chart file version: ' + (typeof o.version === 'number' ? o.version : 'missing') + '. This page reads versions 1 and 2.' };
  if (o.name != null && (typeof o.name !== 'string' || o.name.length > 120)) return { error: '"name" must be a text of up to 120 characters.' };
  const b = o.birth; if (!b || typeof b !== 'object' || Array.isArray(b)) return { error: 'The file has no "birth" object.' };
  if (typeof b.date !== 'string' || !validDate(b.date)) return { error: '"birth.date" must be a real date written YYYY-MM-DD, between 1800 and 2100.' };
  if (b.time !== null && (typeof b.time !== 'string' || !validTime(b.time))) return { error: '"birth.time" must be a 24-hour local time written HH:MM or HH:MM:SS, or null when the birth time is unknown.' };
  if (typeof b.tz !== 'string' || !b.tz || !validZone(b.tz)) return { error: '"birth.tz" must be an IANA time zone such as Region/City.' };
  if (typeof b.lat !== 'number' || !isFinite(b.lat) || Math.abs(b.lat) > 90) return { error: '"birth.lat" must be a number from -90 to 90.' };
  if (typeof b.lng !== 'number' || !isFinite(b.lng) || Math.abs(b.lng) > 180) return { error: '"birth.lng" must be a number from -180 to 180.' };
  if (b.place != null && (typeof b.place !== 'string' || b.place.length > 200)) return { error: '"birth.place" must be a text of up to 200 characters.' };
  let notes = null;
  if (o.notes != null) {
    if (typeof o.notes !== 'object' || Array.isArray(o.notes)) return { error: '"notes" must be an object of text values.' };
    // no limit of its own on a note or on how many: the notes boxes set none, so a limit here would refuse the page's own export
    notes = {};
    for (const k of Object.keys(o.notes)) { const v = o.notes[k]; if (typeof v !== 'string') return { error: 'The note "' + String(k).slice(0, 40) + '" must be text.' }; if (k === '__proto__') continue; notes[k] = v; }
  }
  const rec = { id: '', name: o.name || '', date: b.date, time: b.time, tz: b.tz, lat: b.lat, lng: b.lng };
  if (b.place) rec.place = b.place; if (o.redact === true) rec.redact = true; if (notes && Object.keys(notes).length) rec.notes = notes;
  if (o.d32dir != null) {
    if (!E.d32Valid(o.d32dir)) return { error: '"d32dir" must be four letters of f or b (fire, earth, air, water).' };
    if (o.d32dir !== D32_STD) rec.d32dir = o.d32dir;
  }
  let devmap = null;
  if (o.devmap != null) {
    if (typeof o.devmap !== 'object' || Array.isArray(o.devmap)) return { error: '"devmap" must be an object of text values.' };
    devmap = {}; for (const k of Object.keys(o.devmap).slice(0, 50)) { const v = o.devmap[k]; if (k === '__proto__' || typeof v !== 'string') continue; devmap[String(k).slice(0, 40)] = v.slice(0, 60); }
  }
  let chakramap = null;
  if (o.chakramap != null) {
    if (typeof o.chakramap !== 'object' || Array.isArray(o.chakramap)) return { error: '"chakramap" must be an object of centre numbers.' };
    chakramap = {}; for (const k of Object.keys(o.chakramap).slice(0, 80)) { const v = o.chakramap[k]; if (!CHAKRA_PTS.includes(k)) continue; if (v === null || (Number.isInteger(v) && v >= 0 && v <= 6)) chakramap[k] = v; }
  }
  return { rec, devmap, chakramap };
}
function chartToFile(rec, forcePublic) {
  const pub = !!(forcePublic || S.redact);
  let dateOut = rec.date, timeOut = rec.time, tzOut = rec.tz;
  // Public: a known birth moment is written in UTC. With no birth time the chart is drawn for 12:00 local,
  // so the file keeps the zone; the rounded coordinates already give the area.
  if (pub && rec.time != null) {
    // Offsets before standard time can include seconds. Those of a birthplace's own mean time would tell its longitude to about 300 m,
    // so that moment is rounded to the minute, which moves the chart less than the rounded coordinates do.
    const t = utcOf(rec), own = meanOffset(t, zoneOf(rec)) != null, u = own ? new Date(Math.round(t / 6e4) * 6e4) : t;
    dateOut = u.toISOString().slice(0, 10);
    timeOut = u.toISOString().slice(11, !own && (rec.time.length > 5 || u.getUTCSeconds() > 0) ? 19 : 16);
    tzOut = 'UTC';
  }
  const birth = {
    date: dateOut,
    time: timeOut,
    tz: tzOut,
    lat: pub ? Math.round(rec.lat * 2) / 2 : rec.lat,
    lng: pub ? Math.round(rec.lng * 2) / 2 : rec.lng
  };
  if (rec.place && !pub) birth.place = rec.place;
  // A public file carries no name and no notes: public mode hides every note on screen, and the
  // name would identify the person. The full export keeps both.
  const o = { format: 'orrery-chart', version: 2, name: pub ? '' : rec.name || '', birth };
  if (pub || rec.redact) o.redact = true;
  const d32 = d32DirOf(rec); if (d32 !== D32_STD) o.d32dir = d32;
  if (!pub && rec.notes && Object.keys(rec.notes).length) o.notes = { ...rec.notes };
  if (!pub) { const dm = (store.get('devmap', {}) || {})[rec.id]; if (dm && typeof dm === 'object' && Object.keys(dm).length) o.devmap = dm; }
  if (!pub) { const cm = (store.get('chakramap', {}) || {})[rec.id] || {}, known = CHAKRA_PTS.filter(k => cm[k] !== undefined); if (known.length) o.chakramap = Object.fromEntries(known.map(k => [k, cm[k]])); }
  return JSON.stringify(o, null, 2) + '\n';
}
// A chart's own settings in this browser: those of the chart `gone` are removed, and r's, from a file, are kept for the chart `id`.
// It may run again after a refusal (settle), so it goes by the charts in `list` now: a chart put back keeps its settings, a chart
// removed since gets none, and a setting made since stays over the file's. False when a write was refused.
function chartSettings(gone, id, r, list) {
  const here = x => list.some(c => c.id === x); let ok = true;
  for (const k of ['devmap', 'chakramap', 'bzsex', 'flagSeen']) {
    const all = store.get(k, {}), m = all && typeof all === 'object' ? all : {}, mine = here(id) && r[k] && Object.keys(r[k]).length, drop = gone && !here(gone) && m[gone];
    if (!mine && !drop) continue;
    if (drop) delete m[gone]; if (mine) m[id] = Object.assign({}, r[k], m[id]);
    if (!store.set(k, m)) ok = false;
  }
  return ok;
}
// clockOk: the reader has seen which moment the page takes for this birth (clockNoteHTML)
// Puts a new chart into the list and opens it. r.rec is the chart, from the birth form (r.form) or from a file, which can bring the
// chart's own settings (r.devmap, r.chakramap). It says "Imported" only when everything was written.
// A saved chart with the same name is never replaced unasked: the chart waits in S.nameAsk for nameAskHTML's answer, r.pick ('both' or
// 'replace'). A replacement is a new chart in the old one's place: it takes nothing over, and the old chart's notes and settings go.
function chartIn(r) {
  const rec = r.rec, old = rec.name && !r.pick && chartsFresh().find(c => c.name === rec.name);
  S.msg = ''; if (!r.form) S.pasteOpen = false;
  if (old) { r.old = old.id; S.nameAsk = r; REFOCUS = '#nameboth'; return; }
  const gone = r.pick === 'replace' && r.old;
  rec.clockOk = true; rec.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); S.form = S.nameAsk = null; S.pasteOpen = false; S.whatsNew = false; CUR = null;
  const file = { devmap: r.devmap, chakramap: r.chakramap, bzsex: r.bzsex }; // not all of r: a refused `own` waits with what it holds
  const own = list => chartSettings(gone, rec.id, file, list);
  own.file = ['devmap', 'chakramap'].some(k => file[k] && Object.keys(file[k]).length); // what saveFailHTML calls it if refused
  const saved = chartsSave(list => { const i = gone ? list.findIndex(c => c.id === gone) : -1; if (i >= 0) list[i] = rec; else list.push(rec); }, 'chart', rec, own), ok = saved && !OWED.some(o => o.also === own); // another chart's waiting settings are saveFailHTML's to say
  if (saved && !ok) S.msg = putBack(rec.id);
  if (rec.redact) { S.redact = true; store.set('redact', true); }
  loadChart(rec);
  // public files written before the zone was kept say UTC here; a true UTC birth looks the same, so this is only a hint
  const oldPublic = rec.redact && rec.time == null && rec.tz === 'UTC' ? ' It has no birth time and gives its zone as UTC. If the birth was in another zone, export the original chart again: an older version of this page left the zone out, which moves the Moon.' : '';
  const name = chartName(rec, 'Unnamed');
  if (ok) S.msg = withPutBack((gone ? `Replaced ${S.redact ? 'a saved chart' : `the chart named "${name}"`}. The old chart, its notes and its settings are gone.` : r.pick ? (S.redact ? 'Kept both charts.' : `Kept both: two charts are now named "${name}".`) : r.form ? '' : `Imported "${name}".`) + (r.form ? '' : oldPublic), rec.id);
}
// Above anything the page can save and so export: browsers give a page a few million characters of storage, at up to 3 bytes each in a file.
// (A control character is stored escaped, so the storage limit counts its six characters too.) A file is measured in bytes, pasted
// text in characters, so a paste in letters of more than one byte gets more through than a file does.
const IMPORT_MAX = 20 * 1024 * 1024;
function importText(text) {
  if (String(text).length > IMPORT_MAX) { S.msg = 'Import failed: the text is larger than 20 MB, so it is not an Orrery chart file.'; return false; }
  const r = parseChartFile(text);
  if (r.error) { S.msg = 'Import failed: ' + r.error; return false; }
  chartIn(r); return true;
}
function exportCurrent(forcePublic) {
  if (!CUR) return;
  const pub = !!(forcePublic || S.redact);
  // The public file's name leaves the chart name out, as its contents do.
  const slug = pub ? 'chart-public' : ((CUR.name || 'chart').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'chart');
  const a = document.createElement('a'), url = URL.createObjectURL(new Blob([chartToFile(CUR, pub)], { type: 'application/json' }));
  a.href = url; a.download = slug + '.orrery.json';
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
}
// ---------- time helpers ----------
function tzOf() { if (S.place !== 'here') return PLACES[S.place].tz; const tz = Intl.DateTimeFormat().resolvedOptions().timeZone; return S.here ? placeZone(tz, S.here.lng) : tz; }
function place() { if (S.place === 'here' && S.here) return S.here; return PLACES[S.place === 'here' || !PLACES[S.place] ? (PLACES.home ? 'home' : 'birth') : S.place]; }
// inZone, parts, offsetText, zonedToUtc and localInput live in time.js; the chart engine reads the clock the same way
E.inZone = inZone;
const fdate = (d, tz) => { const [t, timeZone] = inZone(d, tz || tzOf()); return t.toLocaleDateString('en-US', { timeZone, year: 'numeric', month: 'short', day: 'numeric' }); };
// a date worked from a noon birth, where that may move it by weeks or months: month and year only
const softDate = (d, tz) => tu() ? 'about ' + fdate(d, tz).replace(/ \d+,/, '') : fdate(d, tz);
const ftime = (d, tz) => { const [t, timeZone] = inZone(d, tz || tzOf()); return t.toLocaleTimeString('en-US', { timeZone, hour: 'numeric', minute: '2-digit' }); };
const fdt = (d, tz) => fdate(d, tz) + ', ' + ftime(d, tz);
const iso = d => d.toISOString().slice(0, 10);
// ---------- formatting ----------
const pos = (l, sec) => E.fmt(l, sec);
const posShort = l => { const [deg, name] = E.fmt(l).split(' '); return `${deg} ${name.slice(0, 3)}`; };
// Exact 13°20′ (800′) sidereal span per nakshatra (0..26), avoiding float 19′/39′ truncation from posShort(i * 40 / 3).
const nakSpanRange = i => {
  const fmt = k => { const tot = k * 800, s = Math.floor(tot / 1800), rem = tot % 1800; return `${String(Math.floor(rem / 60)).padStart(2, '0')}°${String(rem % 60).padStart(2, '0')}′ ${SIGNS[s % 12].slice(0, 3)}`; };
  return `${fmt(i)} to ${fmt(i + 1)}`;
};
const orbFmt = o => { const d = Math.floor(o), m = Math.round((o - d) * 60); return m === 60 ? `${d + 1}°00′` : `${d}°${String(m).padStart(2, '0')}′`; };
const glyphHTML = id => `<span class="g">${GLYPH[id] || '•'}</span>${SUB[id] ? `<sub>${SUB[id]}</sub>` : ''}`;
const nm = id => (NAT[id] && NAT[id].name) || ID_NAME[id] || id;
