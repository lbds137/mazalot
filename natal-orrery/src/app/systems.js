// ---------- systems: each tradition has its own level (Off, Simple, Advanced) ----------
// S.advanced stays the level of the shared tools: overlays, 3D views, the slow sky, the synthesis reading. A system the reader has not
// set follows it. Pressing Simple or Advanced at the top moves every system along, except one that was turned off by hand.
const SYSTEMS = {
  west: { label: 'Western', what: 'transits, dignities, the progressed Moon', tabs: { western: 'simple', pro: 'adv', alfonsine: 'adv' } },
  vedic: { label: 'Vedic', what: 'Jyotish: dashas, yogas, panchanga', tabs: { jyotish: 'simple' } },
  world: { label: 'World', what: 'Hebrew, Chinese, Tibetan, Maya and others', tabs: { world: 'simple' } },
  yours: { label: 'Your layer', what: 'gana, ishta seat, Tree of Life', tabs: { yours: 'simple' } }
};
const SYS_LEVELS = [['off', 'Off'], ['simple', 'Simple'], ['adv', 'Advanced']], SYS_RANK = { off: 0, simple: 1, adv: 2 }, SYS_START = { west: 'simple', vedic: 'simple', world: 'off', yours: 'off' };
// the panels a system shows at Simple, plainest first; the others wait for Advanced
const SYS_SIMPLE = { jyotish: ['panchanga', 'yogas', 'doshas', 'saturn'], world: ['hebrew', 'bazi', 'tibet', 'maya'], yours: ['gana', 'knots', 'ishta', 'qliph'] };
let SYS_SET = (o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, v]) => Object.prototype.hasOwnProperty.call(SYSTEMS, k) && Object.prototype.hasOwnProperty.call(SYS_RANK, v))))(store.get('systems', {}));
const sysLevel = k => SYS_SET[k] || (S.advanced ? 'adv' : SYS_START[k]);
const sysOn = (k, need = 'simple') => SYS_RANK[sysLevel(k)] >= SYS_RANK[need];
const sysOfTab = tab => { const k = Object.keys(SYSTEMS).find(x => SYSTEMS[x].tabs[tab]); return k ? [k, SYSTEMS[k].tabs[tab]] : null; };
const tabShown = tab => { const q = sysOfTab(tab); return !q || sysOn(...q); };
function sysSet(k, v) { SYS_SET = { ...SYS_SET, [k]: v }; store.set('systems', SYS_SET); CACHE = {}; }
function sysNeed(k, need) { if (!sysOn(k, need)) sysSet(k, need); } // raise a system far enough to show something, never lower it
function sysFollow() { SYS_SET = Object.fromEntries(Object.entries(SYS_SET).filter(([, v]) => v === 'off')); store.set('systems', SYS_SET); CACHE = {}; } // the switch at the top was pressed
// the sub-panels of a tab at its system's level, and the level one of them needs
const subNeed = (tab, k) => { const q = sysOfTab(tab); return !q ? null : [q[0], q[1] === 'adv' || (SYS_SIMPLE[tab] ? !SYS_SIMPLE[tab].includes(k) : tab === 'western' && !WX_SIMPLE.includes(k)) ? 'adv' : 'simple']; };
const subsShown = (tab, list) => { const L = list.filter(x => { const q = subNeed(tab, x[0]); return !q || sysOn(...q); }), O = SYS_SIMPLE[tab], q = sysOfTab(tab); return O && !sysOn(q[0], 'adv') ? L.sort((a, b) => O.indexOf(a[0]) - O.indexOf(b[0])) : L; };
const subPick = (tab, list, k) => { const L = subsShown(tab, list); return L.some(x => x[0] === k) ? k : (L[0] || list[0])[0]; };
const sysSeg = (k, at) => `<div class="sysrow"><span class="syslab"><b id="sys-${at}-${k}">${SYSTEMS[k].label}</b><span class="tiny muted">${SYSTEMS[k].what}</span></span><div class="seg themeseg" role="group" aria-labelledby="sys-${at}-${k}">${SYS_LEVELS.map(([v, l]) => { const on = sysLevel(k) === v; return `<button type="button" data-sys="${k}:${v}" aria-pressed="${on}" class="${on ? 'on' : ''}">${l}</button>`; }).join('')}</div></div>`;
const sysPanel = at => `<div class="syspanel">${Object.keys(SYSTEMS).map(k => sysSeg(k, at)).join('')}</div>`; // at: where it stands, so both copies on a page keep their own ids
// one line above the tabs says which systems are on; it opens the switches in place
let SYS_OPEN = false;
function sysBar() {
  const on = Object.keys(SYSTEMS).filter(k => sysOn(k)).map(k => SYSTEMS[k].label);
  return `<div class="sysbar"><button type="button" class="chip" data-sysopen aria-expanded="${SYS_OPEN}" aria-controls="syspanel"><span class="muted">Showing</span> ${inPlaces() ? (S.advanced ? 'Advanced · ' : 'Simple · ') : ''}${on.length === Object.keys(SYSTEMS).length ? 'all systems' : on.join(', ') || 'the shared tabs only'} <span aria-hidden="true">${SYS_OPEN ? '▴' : '▾'}</span></button>${SYS_OPEN ? `<div id="syspanel">${inPlaces() ? advSwitch() : ''}${sysPanel('bar')}</div>` : ''}</div>`;
}
document.addEventListener('click', ev => {
  const t = ev.target.closest && ev.target.closest('[data-sys],[data-sysopen]'); if (!t) return;
  if ('sysopen' in t.dataset) { SYS_OPEN = !SYS_OPEN; REFOCUS = KEEP = '[data-sysopen]'; render(); return; }
  const [k, v] = t.dataset.sys.split(':'); sysSet(k, v); REFOCUS = KEEP = `${t.closest('.sysbar') ? '.sysbar' : '.pane'} [data-sys="${k}:${v}"]`; render();
});
