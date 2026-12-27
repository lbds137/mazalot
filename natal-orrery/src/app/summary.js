// ---------- v6.26 Summary: one headline per panel, quoted from the panel itself; this tool's selection ----------
// Each line renders its panel with the same functions the tab uses and quotes the panel's own headline.
// Nothing is counted across lines, weighed or ranked. Private content (notes, sealed commentary,
// Extended reading) is quoted only when its panel shows it, so it never appears in Public (Sealed) mode.
const sumTxt = el => el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
const sumKV = (r, lab) => { for (const d of r.querySelectorAll('.kv > div')) { const b = sumTxt(d.querySelector('b')); if (lab instanceof RegExp ? lab.test(b) : b === lab) return [b, sumTxt(d.querySelector('span'))]; } return null; };
const sumRow = (r, lab) => { for (const tr of r.querySelectorAll('tr')) { const c = tr.querySelectorAll('td'); if (c.length > 1 && sumTxt(c[0]) === lab) return [lab, sumTxt(c[1])]; } return null; };
const sumCitem = (r, lab) => { for (const c of r.querySelectorAll('.citem')) { const b = sumTxt(c.querySelector('b span')); if (b.replace(/^\d+ · /, '').startsWith(lab)) return [b.replace(/^\d+ · /, ''), sumTxt(c.querySelector('.cval'))]; } return null; };
const sumSel = (r, sel, lab) => { const el = r.querySelector(sel); if (!el) return null; const c = el.cloneNode(true), tag = c.querySelector('.interptag'); if (tag) tag.remove(); return [lab, sumTxt(c), !!tag]; };
const SUM_LINES = [
  { panel: 'Inspector', tab: 'inspect', sys: 'vedic', pick: r => sumKV(r, 'Dasha now') },
  { panel: 'Inspector', tab: 'inspect', sys: 'vedic', pick: r => sumKV(r, 'Atmakaraka') },
  { panel: 'Inspector', tab: 'inspect', sys: 'vedic', pick: r => sumKV(r, 'Birth star') },
  { panel: 'Inspector', tab: 'inspect', sys: 'vedic', pick: r => sumKV(r, 'Birth Nitya') || sumKV(r, 'Birth tithi') },
  { panel: 'Timing', tab: 'timing', part: 'now', sys: 'west', pick: r => sumCitem(r, 'Profections') },
  { panel: 'Gana counts', tab: 'yours', sub: ['ysub', 'gana'], pick: r => sumKV(r, /count/) },
  { panel: 'Ishta-devata seat', tab: 'yours', sub: ['ysub', 'ishta'], pick: r => sumSel(r, '.seatsum', '') },
  { panel: 'Transit flags', tab: 'yours', sub: ['ysub', 'flags'], pick: r => sumSel(r, '.youhere', '') },
  { panel: 'Yogas', tab: 'jyotish', sub: ['jsub', 'yogas'], pick: r => sumKV(r, 'Formed') },
  { panel: 'BaZi', tab: 'world', sub: ['wsub', 'bazi'], pick: r => sumRow(r, 'Day Master') },
  { panel: "Maya Tzolk'in", tab: 'world', sub: ['wsub', 'maya'], pick: r => sumSel(r, '.lead b', "Tzolk'in day") },
  // private lines: present only when the panel itself shows them (never in Public mode)
  { panel: 'Inspector', tab: 'inspect', priv: 1, pick: r => sumSel(r, 'p.note', 'Your note') },
  { panel: 'Inspector', tab: 'inspect', priv: 1, pick: r => sumSel(r, '.sealedbox p', 'Sealed commentary') },
  { panel: 'Ishta-devata seat', tab: 'yours', sub: ['ysub', 'ishta'], priv: 1, pick: r => sumSel(r, '.extread p', 'Extended reading (not traditional Jyotish)') }
];
function sumRender(e, L) {
  const save = { tab: S.tab, jsub: S.jsub, ysub: S.ysub, w: WSUB, sel: S.sel, tg: V5.tgroup };
  try {
    S.tab = e.tab; S.sel = null; V5.tgroup = 'now';
    if (e.sub) { if (e.sub[0] === 'wsub') WSUB = e.sub[1]; else S[e.sub[0]] = e.sub[1]; }
    const f = { inspect: inspector, timing: timingPane, yours: yoursPane, jyotish: jyotishPane, world: worldPane }[e.tab];
    const t = document.createElement('template'); t.innerHTML = f(L); return t.content;
  } catch (err) { return null; } finally { S.tab = save.tab; S.jsub = save.jsub; S.ysub = save.ysub; WSUB = save.w; S.sel = save.sel; V5.tgroup = save.tg; }
}
let SUM_CACHE = { key: '', rows: [] }; // holds node places: setNode empties it
function summaryRows(L) {
  // editing a chart keeps its id, so the key holds the birth instant, place and time-known state too
  const key = JSON.stringify([CUR && CUR.id, BIRTH && [BIRTH.date.getTime(), BIRTH.lat, BIRTH.lng, PLACES.birth && PLACES.birth.tz, tu()], CUR && CUR.notes,S.shakta, S.redact, S.advanced, SYS_SET, S.date && S.date.toDateString(), S.yNodes, S.yLilith, S.yOuter, S.yAst, S.coLords, typeof V5 !== 'undefined' ? V5 : 0, store.get('devmap', {})]);
  if (SUM_CACHE.key === key) return SUM_CACHE.rows;
  const roots = {}, rows = [];
  SUM_LINES.forEach((e, i) => {
    if (e.sub ? !sysOn(...subNeed(e.tab, e.sub[1])) : !tabShown(e.tab)) return;
    if (e.sys && !sysOn(e.sys)) return;
    if (e.priv && S.redact) return;
    const k = e.tab + (e.sub ? ':' + e.sub[1] : '');
    if (!(k in roots)) roots[k] = sumRender(e, L);
    const r = roots[k]; if (!r) return;
    const got = e.pick(r); if (!got || !got[1]) return;
    rows.push({ i, panel: e.panel, lab: got[0], txt: got[1], interp: !!got[2], priv: !!e.priv });
  });
  SUM_CACHE = { key, rows }; return rows;
}
function summaryPane(L) {
  const rows = summaryRows(L);
  const li = rows.map(r => `<li class="sumline${r.priv ? ' priv' : ''}"><span class="sumpanel">${esc(r.panel)}</span><q>${r.lab ? esc(r.lab) + ': ' : ''}${esc(r.txt)}</q>${r.interp ? ' <span class="interptag">this tool\'s interpretation</span>' : ''} <button type="button" class="linkbtn" data-sumgo="${r.i}" aria-label="Open ${esc(r.panel)}">Open</button></li>`).join('');
  return box('Summary', `<p class="lead">One line from each of a few panels, quoted as that panel states it. Each line links to its panel. <span class="interptag">this tool's selection</span></p><p class="tiny muted">Which panels appear here is this tool's selection. The lines are not counted, weighed or ranked against each other; read each one in its own panel and method.${S.redact ? ' Public mode is on, so notes, sealed commentary and the Extended reading are left out.' : ''}</p><ul class="sumlist">${li || '<li class="empty">No panel headline is available for this chart.</li>'}</ul>${Object.keys(SYSTEMS).every(k => sysOn(k, 'adv')) ? '' : '<p class="tiny muted">Your layer, Vedic and World add their lines when they are turned on under Showing.</p>'}`);
}
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-sumgo]'); if (!b) return;
  const e = SUM_LINES[+b.dataset.sumgo]; if (!e) return;
  findGo({ go: [['data-tab', e.tab]].concat(e.sub ? [[{ ysub: 'data-ysub', jsub: 'data-jsub', wsub: 'data-wsub' }[e.sub[0]], e.sub[1]]] : e.part ? [['data-tgroup', e.part]] : []), sys: e.sub ? subNeed(e.tab, e.sub[1]) : null });
});
