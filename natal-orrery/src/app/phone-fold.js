// ---------- phones: the controls above the wheel fold into one line that says what they are set to ----------
let CTL_OPEN = store.get('controls', false) === true, STEPS_OPEN = false;
function ctlFold(dated) {
  const near = Math.abs(S.date - new Date()) < 36e5, thr = Object.keys(THREADS).filter(threadOn).length, set = [];
  if (dated) set.push(near ? 'now' : fdate(S.date), S.place === 'here' ? 'my location' : 'birthplace');
  if (thr) set.push(`${thr} thread${thr === 1 ? '' : 's'}`); if (S.all) set.push('all points');
  return `<button type="button" class="chip fold ctlfold" data-ctltoggle aria-expanded="${CTL_OPEN}" aria-controls="ctlpanel"><span>${dated ? 'Date &amp; display' : 'Display'}${set.length ? `<span class="muted">: ${esc(set.join(' · '))}</span>` : ''}</span> <span aria-hidden="true">${CTL_OPEN ? '▴' : '▾'}</span></button>`;
}
const ctlShown = () => !MOB() || CTL_OPEN;
function ctlOpen() { if (!ctlShown()) { CTL_OPEN = true; store.set('controls', true); render(); } } // Find opens the fold to reach a switch inside it
document.addEventListener('click', ev => {
  const t = ev.target.closest && ev.target.closest('[data-ctltoggle],[data-stepsmore]'); if (!t) return;
  if ('ctltoggle' in t.dataset) { CTL_OPEN = !CTL_OPEN; store.set('controls', CTL_OPEN); REFOCUS = KEEP = '[data-ctltoggle]'; } else { STEPS_OPEN = !STEPS_OPEN; REFOCUS = KEEP = '[data-stepsmore]'; }
  render();
});
