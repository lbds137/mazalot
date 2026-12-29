// ---------- the chart's Tab stops, the list of the wheel's stars, and what is measured after a draw ----------
// The chart has one Tab stop per ring, and the arrow keys, Home and End move inside it. A ring is every mark of one kind:
// the points (the inner and the outer circle apart), the house numbers, the stars, the mansions and so on.
const RING_AT = {}; // ring → the mark that holds its Tab stop, kept across draws
let RING_SEL = null; // the card that was open at the last draw
// a mark with no key, ring or house is an angle lock
const ringOf = e => e.dataset.key ? 'pt-' + e.dataset.key.split(':')[0] : e.dataset.ring ? e.dataset.ring.split(':')[0] : e.dataset.house ? 'house' : 'lock';
const ringName = e => e.dataset.key || e.dataset.ring || e.dataset.house || e.getAttribute('aria-label');
function ringStop(list, to) { list.forEach(e => e.setAttribute('tabindex', e === to ? '0' : '-1')); }
// the marks of one ring in the order the arrows take them: the order drawn, which goes round the chart, except where a ring says where each mark stands (data-at)
const ringList = (svg, ring) => [...svg.querySelectorAll('[tabindex]')].filter(e => ringOf(e) === ring).sort((a, b) => (a.dataset.at || 0) - (b.dataset.at || 0));
function ringTabs() {
  // a card just opened takes its ring's Tab stop, from wherever it was opened
  const sel = JSON.stringify(S.sel || null), opened = sel !== RING_SEL; if (document.querySelector('.wheelwrap .wzoom svg')) RING_SEL = sel; // a card opened with the wheel put away waits for it
  document.querySelectorAll('.wheelwrap .wzoom svg').forEach(svg => {
    new Set([...svg.querySelectorAll('[tabindex]')].map(ringOf)).forEach(ring => {
      const list = ringList(svg, ring);
      // the mark of a card just opened, else the one last focused, else the one whose card is open, else the first
      const chosen = S.sel && list.find(e => e.dataset.house ? S.sel.kind === 'house' && +e.dataset.house === S.sel.n : e.dataset.ring ? e.dataset.ring === `${S.sel.kind}:${S.sel.i}` : S.sel.key && e.dataset.key === S.sel.key);
      if (opened && chosen) RING_AT[ring] = ringName(chosen);
      ringStop(list, list.find(e => ringName(e) === RING_AT[ring]) || chosen || list[0]);
      // a ring of one mark has nowhere for the arrows to go, so neither hint names them
      list.forEach(e => { e.toggleAttribute('data-many', list.length > 1); if (e.getAttribute('role') === 'button') e.setAttribute('aria-describedby', list.length > 1 ? 'kb-ring' : 'kb-one'); });
    });
  });
}
const ringMark = ev => { const e = ev.target; return e && e.matches && e.matches('.wheelwrap .wzoom svg [tabindex]') ? e : null; };
document.addEventListener('focusin', ev => {
  const e = ringMark(ev); if (!e) return;
  const ring = ringOf(e); RING_AT[ring] = ringName(e); ringStop(ringList(e.ownerSVGElement, ring), e);
});
document.addEventListener('keydown', ev => {
  const e = ringMark(ev); if (!e || ev.altKey || ev.ctrlKey || ev.metaKey) return;
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, Home: 0, End: 0 }[ev.key]; if (step === undefined) return;
  const list = ringList(e.ownerSVGElement, ringOf(e)); if (list.length < 2) return;
  ev.preventDefault();
  list[ev.key === 'Home' ? 0 : ev.key === 'End' ? list.length - 1 : (list.indexOf(e) + step + list.length) % list.length].focus();
});

// The bright stars on the wheel as rows: their names there are too small and too close to press. A row opens the same card.
// The Alfonsine stars have their rows in the Alfonsine tab.
let STARLIST_OPEN = false;
function starListHTML(L) {
  const at = S.threads.stars && !S.alfonsine && starsFrame(L); if (!at) return '';
  const rows = BEHEN_NOW.map(([n, l], i) => ({ n, l, i, a: E.norm(at(l)), hit: STAR_HITS.find(h => h[0] === n) })).sort((p, q) => p.a - q.a).map((p, k) => {
    const open = !!(S.sel && S.sel.kind === 'star' && S.sel.i === p.i);
    return tr([`✶ ${esc(p.n)}`, posShort(p.l), p.hit ? `<span class="rose">within 1.5° of ${p.hit[2].map(h => esc(nm(h[0])) + ' (' + orbFmt(h[1]) + ')').join(', ')}</span>` : ''], `class="click" ${open ? 'aria-current="true" ' : ''}tabindex="${k === 0 ? '0' : '-1'}" aria-describedby="kb-hint" data-ring="star:${p.i}"`);
  });
  return `<details class="starlist"${STARLIST_OPEN ? ' open' : ''}><summary>The bright stars on the wheel, as a list</summary><div class="tw">${table(['Star', 'At birth', 'Near'], rows)}</div></details>`;
}
document.addEventListener('toggle', ev => { if (ev.target.matches && ev.target.matches('details.starlist')) STARLIST_OPEN = ev.target.open; }, true);

// A flag line cut short on a computer gives its full words to the pointer. One that fits has no title, which a screen reader would read a second time.
function flagTitle() {
  document.querySelectorAll('.flagbar .flagwords').forEach(w => {
    if (!MOB() && w.scrollWidth > w.clientWidth) w.title = w.textContent.split(/flags?: /)[1]; else w.removeAttribute('title');
  });
}
window.addEventListener('resize', flagTitle);
function afterDraw() { ringTabs(); flagTitle(); }
