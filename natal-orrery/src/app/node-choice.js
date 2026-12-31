// ---------- the lunar nodes: true or mean ----------
// One choice for the whole page, saved in this browser. 'node_true' and 'snode_true' are the ids of the chart's nodes, whichever
// version is chosen (saved notes, threads and tables use those ids); 'node_mean' and 'snode_mean' hold the other version, which
// "All points" adds. Only the names, the descriptions and the small letters by the glyphs change places here; the engine does the arithmetic.
const NODE_NAMES = Object.fromEntries(['node', 'snode'].map(k => [k, { true: { ...C.NAMES[k + '_true'] }, mean: { ...C.NAMES[k + '_mean'] } }]));
const nodeOther = () => (S.node === 'mean' ? 'true' : 'mean');
const nodeWord = () => (S.node === 'mean' ? 'mean' : 'true');
function applyNode() {
  E.setNode(S.node);
  for (const k of ['node', 'snode']) for (const [id, ver] of [[k + '_true', S.node], [k + '_mean', nodeOther()]]) {
    C.NAMES[id].name = NODE_NAMES[k][ver].name; C.NAMES[id].short = NODE_NAMES[k][ver].short; CONV_SHORT[id] = ver;
    if (id.endsWith('_mean')) { SUB[id] = ver[0]; const m = C.READINGS.MEAN.planet[id]; m[0] = m[0].replace(/\((true|mean)\)/, `(${ver})`); }
  }
  LAYERS.draconic.desc = LAYERS.draconic.desc.replace(/the (true|mean) North Node/, `the ${nodeWord()} North Node`);
}
function setNode(v) {
  if (!['true', 'mean'].includes(v) || v === S.node) return;
  S.node = v; store.set('node', v); applyNode(); frameReset();
}
// Everything that was worked out from another node, zodiac or house system goes.
function frameReset() {
  // a new cache that holds node, sidereal or house places belongs here too
  PARTNER_CACHE.clear(); EPH_CACHE = { key: '', val: null }; SUM_CACHE = { key: '', rows: [] }; EC_CACHE.clear();
  jyForget();
  recomputeRectified();
}
const nodeSid = ver => (ver === S.node ? NAT.node_true : NAT.node_mean).sid;
// without a birth time: does either version of either node change sign in the nth division during the day?
const nodeOpen = n => ['node_true', 'snode_true', 'node_mean', 'snode_mean'].some(id => vargaOpen(id, n));
// the divisional charts in which Rahu or Ketu takes another sign when the other version is chosen, and those where the day alone decides it
function nodeMoves() {
  const a = nodeSid('true'), b = nodeSid('mean'), sg = (sid, n) => E.varga(sid, n).sign;
  const all = Object.keys(LAYERS).filter(k => LAYERS[k].n && LAYERS[k].from !== 'own' && !TU_OFF(k));
  return { open: all.filter(k => nodeOpen(LAYERS[k].n)), moved: all.filter(k => !nodeOpen(LAYERS[k].n) && [0, 180].some(o => sg(a + o, LAYERS[k].n) !== sg(b + o, LAYERS[k].n))) };
}
function nodeNowLine(L) {
  const n = LAYERS[L.name].n, x = L.name, at = (sid) => { const s = E.varga(sid, n).sign; return SIGNS[s] + (tu() ? '' : ` (house ${(s - L.vlag + 12) % 12 + 1})`); };
  const here = at(NAT.node_true.sid) + '|' + at(NAT.snode_true.sid), ra = at(NAT.node_mean.sid), ke = at(NAT.snode_mean.sid);
  if (nodeOpen(n)) return `Without a birth time the nodes' signs in the ${x} are unknown: they changed during the day.`;
  return here === ra + '|' + ke ? `Rahu and Ketu keep their signs in the ${x} with either version.`
    : `In the ${x}, the ${nodeWord()} node puts Rahu in ${at(NAT.node_true.sid)} and Ketu in ${at(NAT.snode_true.sid)}; the ${nodeOther()} node would put Rahu in ${ra} and Ketu in ${ke}.`;
}
function nodeBox(L) {
  const t = NAT[S.node === 'true' ? 'node_true' : 'node_mean'], m = NAT[S.node === 'true' ? 'node_mean' : 'node_true'], gap = E.sep(t.trop, m.trop), { moved: mv, open } = nodeMoves();
  const nk = p => { const x = E.nak(p.sid); return `${x.name} ${x.pada}`; };
  const chip = (v, lab) => `<button type="button" class="chip ${S.node === v ? 'on' : ''}" data-node="${v}" aria-pressed="${S.node === v}">${lab}</button>`;
  let h = `<div class="subnav" role="group" aria-label="Lunar nodes"><span class="tiny muted rowlabel">Rahu and Ketu from the</span>${chip('true', 'True node')}${chip('mean', 'Mean node')}</div>`;
  h += `<p class="small">The nodes are the two points where the Moon's tilted path crosses the ecliptic. That crossing slides backward through the zodiac in about 18.6 years, and it wobbles as it goes.</p><p class="small">The <b>mean node</b> is the smooth average. The <b>true node</b> includes the wobble. They can be up to about 2° apart, and both are in ordinary use.</p>`;
  h += table(['', 'Rahu, sidereal', 'Nakshatra'], [tr(['True node', posShort(t.sid), nk(t)]), tr(['Mean node', posShort(m.sid), nk(m)]), tr(['Apart', orbSec(gap), ''])]);
  if (LAYERS[L.name].n) h += `<p class="small">${nodeNowLine(L)}</p>`;
  h += `<p class="small">A gap that small rarely moves Rahu or Ketu to another sign in the birth chart. A divisional chart cuts each sign into parts, and the narrower the parts, the more often a gap this size lands in another one: a D9 part is 3°20′ wide, a D108 part only 0°17′.</p><p class="small">In this chart the choice changes the sign of Rahu or Ketu in ${mv.length ? `<b>${mv.join(', ')}</b>` : open.length ? 'none of the others' : 'none of the divisional charts shown'}.${open.length ? ` Without a birth time it cannot be said for ${andList(open)}.` : ''}${sysOn('vedic', 'adv') && !TU_OFF('D32') ? ' D32, made for this page, is left out of this list.' : ''}</p>`;
  return box('True or mean node', h + GUESS_S('nodes', 'The choice holds for the whole page: natal, sidereal, draconic and divisional layers, transits, timing panels and a partner chart. It is saved in this browser and is not part of a chart file. "All points" shows the other version beside the one chosen.'));
}
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-node]'); if (!b) return;
  setNode(b.dataset.node); REFOCUS = KEEP = `[data-node="${b.dataset.node}"]`; render();
});
applyNode();
