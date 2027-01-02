// ---------- v5 shared helpers: settings, signs, houses, drishti, dignity ----------
const V5 = Object.assign({ yAll: false, pWhen: 'birth', sbView: 'graha', vyOff: 0, tpOff: 0, kcDasha: false, ayRef: 'lahiri', kotaPlan: 'jhora', shoolaBase: 'sun', vainasika: '23', ayDetail: 'lagna', chMap: 'rulers', chZod: 'sid', ringFrame: 'trop', mansFrame: 'trop', bzSolar: true, bzZi: 'split', wsDate: 'birth', gateOrder: 'descent', mayaCorr: 584283, tgroup: 'now', argRef: 'h1', karakas: '7', argBack: true, vtOpen: false, moonRule: 'half', sudV: 1, sudPts: 'grahas', sudFrom: 'sign', sbBase: 'moon', sbCount: '27', sbLetter: '', vpA: 1, vpB: 9, tlHalo: false, kcBase: 'sun', mcOff: 0, almOff: 0, almSpan: 'm', almShow: 'all', coA: 'sun', coB: 'moon', dxSel: 'now', dxUttara: 'lagna', hylegVar: 'ptolemy', wxSub: 'wxdates', wxSid: false, wxSpan: '12', wxWho: 'slow', wxAsp: 'major', wxHow: 'all', wxSky: true, wxBounds: 'egyptian', wxTri: 'dorothean', wxProg: 'tertiary', wxSig: 'asc', wxKey: 'naibod', wxWin: 'near', wxDecFrom: 'sect', wxDecCal: '360', wxQ: 7, wxHorSys: 'regiomontanus', prMode: 'time', prNo: 1, kuSys: 'eight', wxBalb: 'cut', wxPort: '', kakG: 'saturn', smView: 'chart' }, (() => { const v = store.get('v5', {}); return v && typeof v === 'object' ? v : {}; })());
const v5Save = () => store.set('v5', V5);
// 'moon' was the default point of the portrait and was saved with the rest: unset, a chart without a birth time can open on another
if (V5.wxPort === 'moon') V5.wxPort = '';
document.addEventListener('click', ev => {
  const t = ev.target.closest && ev.target.closest('[data-v5]'); if (!t) return;
  const i = t.dataset.v5.indexOf(':'), k = t.dataset.v5.slice(0, i), v = t.dataset.v5.slice(i + 1);
  if (!(k in V5)) return;
  V5[k] = typeof V5[k] === 'number' ? +v : typeof V5[k] === 'boolean' ? v === '1' : v;
  if (k === 'karakas') computeThreads(); // the soul planet leads the Mind and Time thread
  v5Save(); REFOCUS = KEEP = `${t.closest('.pane') ? '.pane ' : ''}${t.dataset.focus || t.id ? t.dataset.focus || '#' + t.id : `[data-v5="${t.dataset.v5}"]`}`; render(); // a button whose value changes when pressed has an id
});
const v5Chips = (k, opts, label, cur = V5[k]) => `<div class="subnav" role="group"${label ? ` aria-label="${esc(label)}"` : ''}>${label ? `<span class="tiny muted">${esc(label)}</span>` : ''}${opts.map(([v, lab]) => { const on = String(cur) === String(typeof V5[k] === 'boolean' ? (v ? true : false) : v); return `<button type="button" class="chip ${on ? 'on' : ''}" data-v5="${k}:${typeof v === 'boolean' ? (v ? 1 : 0) : v}" aria-pressed="${on}">${lab}</button>`; }).join('')}</div>`;
const v5Sgn = id => signOfSid(NAT[id].sid);
const v5Lag = () => tu() ? v5Sgn('moon') : v5Sgn('asc');
const v5H = (id, ref) => (v5Sgn(id) - (ref == null ? v5Lag() : ref) + 12) % 12 + 1;
const v5Lord = h => RULER[(v5Lag() + h - 1) % 12];
const v5Owns = id => [...Array(12)].map((_, i) => i + 1).filter(h => v5Lord(h) === id);
const v5Ex = (id, s) => EXALT[id] === s;
const v5Deb = (id, s) => id in EXALT && (EXALT[id] + 6) % 12 === s;
const V5_ASP = { mars: [4, 7, 8], jupiter: [5, 7, 9], saturn: [3, 7, 10] };
const v5AspOff = id => V5_ASP[id] || [7];
const v5AspSign = (a, s) => v5AspOff(a).includes((s - v5Sgn(a) + 12) % 12 + 1);
const v5Asp = (a, b) => v5AspSign(a, v5Sgn(b));
const V5_COMBUST = { moon: 12, mars: 17, mercury: 14, jupiter: 11, venus: 10, saturn: 15 };
const v5CombOrb = id => id === 'mercury' && NAT[id].retro ? 12 : id === 'venus' && NAT[id].retro ? 8 : V5_COMBUST[id];
const v5Combust = id => id in V5_COMBUST && E.sep(NAT[id].sid, NAT.sun.sid) <= v5CombOrb(id);
const V5_KENDRA = [1, 4, 7, 10], V5_TRIKONA = [1, 5, 9], V5_DUSTHANA = [6, 8, 12];
const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const v5Dig = (id, s) => v5Ex(id, s) ? 'exalted' : v5Deb(id, s) ? 'debilitated' : RULER[s] === id ? 'own sign' : '';
const V5_STATUS = { formed: ['formed', 'm'], partial: ['partial', 's'], cancelled: ['cancelled', 'vs'], absent: ['not formed', ''], unsure: ['not determined', ''] };
const v5Status = st => tag(V5_STATUS[st][0], V5_STATUS[st][1]);
const v5Need = what => `<p class="note" role="note">${what}</p>`;
// Sunrise on or before a moment at a place (upper limb, refraction), and the next one
function v5Sunrises(date, lat, lng) {
  const A = E.A, obs = new A.Observer(lat, lng, 0);
  const prev = lastSunrise(date, lat, lng);
  const nx = A.SearchRiseSet(A.Body.Sun, obs, +1, A.MakeTime(new Date(date.getTime() + 60000)), 2);
  const set = prev ? A.SearchRiseSet(A.Body.Sun, obs, -1, A.MakeTime(prev), 1) : null;
  return { rise: prev, next: nx ? nx.date : null, set: set ? set.date : null };
}
// a chart for any moment, in the jyotish shape used by the v5 panels: { id: { sid, trop, speed, retro } } plus asc
function v5Chart(date, lat, lng) {
  const ch = E.chart(date, lat, lng, { fast: true }), out = { _ch: ch, _ay: ch.ayanamsa };
  // Rahu and Ketu always count as retrograde here, as the Jyotish rules have it, though the true node does move forward for days at a time; no ℞ is shown for them.
  for (const k in ch.pts) { const id = ENGINE_ID[k]; if (id && (JY_PL.includes(id) || ['asc', 'mc', 'uranus', 'neptune', 'pluto'].includes(id))) out[id] = { sid: ch.pts[k].sid, trop: ch.pts[k].lon, speed: ch.pts[k].speed, retro: id.includes('node') || !!ch.pts[k].retro }; }
  return out;
}
// a graha's name with its deity under the lens in use, for table cells: "Saturn · Kali"
const lensOf = id => lensDeity('graha', id) || '';
const lensTag = id => lensOf(id) ? ` <span class="tiny lensname">${esc(lensOf(id))}</span>` : '';
const grahaCell = id => `<strong>${esc(nm(id))}</strong>${lensTag(id)}`;
const nakTag = n => { const d = lensDeity('nak', n); return d ? ` <span class="tiny lensname">${esc(d)}</span>` : ''; };
