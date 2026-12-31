// ---------- "On the wheel" and "Show on wheel": how a panel puts something on the wheel ----------
// The wheel never changes by itself (except in Together): these buttons are the way.
const wheelBtns = (...layers) => {
  const on = layers.filter(k => !TU_OFF(k)); // with no birth time there may be none
  return on.length ? `<p class="controls"><span class="tiny">On the wheel</span>${on.map(k => `<button type="button" class="chip${S.layer === k ? ' on' : ''}" data-wheel="${k}" data-from="${on[0]}" aria-pressed="${S.layer === k}">${LAYERS[k].label}</button>`).join('')}</p>` : '';
};
// for a dated row: the date goes into the one date control, and the wheel shows the transits of that moment
// `fmt` is how the row beside it writes its date: a date given by month only is not named to the day here either.
const dayBtn = (t, tz, k, fmt = fdate) => `<button type="button" class="chip" data-wheel="transits"${k ? ` data-k="${k}"` : ''} data-when="${Math.round(t)}" aria-label="Show on wheel: ${esc(fmt(new Date(Math.round(t)), tz))}">Show on wheel</button>`;
// The first date of a period, with its button. `k` names the table: nested periods start at the same instant.
// A period already running at birth has none, and a redacted page has none, as these starts give the birth time away.
const fromCell = (t, k, tz, fmt = fdate) => fmt(new Date(+t), tz) + (S.redact || +t <= +BIRTH.date ? '' : `<br>${dayBtn(+t + 6e4, tz, k, fmt === softDate ? softDate : fdate)}`); // a minute in, so it falls inside the period
// The lists of coming dates start at the chosen date. A press on one of their rows changes that date,
// so they keep their start until the date is changed some other way: the rows stay where they were.
let LIST_HOLD = null; // { from, shown }. Not kept across a reload, on purpose
const listDate = () => LIST_HOLD && LIST_HOLD.shown === +S.date ? LIST_HOLD.from : S.date;
// its own listener, as these buttons are in none of the main handler's selectors
function showOnWheel(t) {
  const { wheel, when, from, k } = t.dataset;
  if (TU_OFF(wheel)) return;
  S.layer = wheel; S.sel = null; S.msg = '';
  if (when) { const start = listDate(); S.date = new Date(+when); LIST_HOLD = { from: start, shown: +S.date }; CACHE = {}; }
  wheelShow(); persist();
  REFOCUS = when ? `[data-when="${when}"]${k ? `[data-k="${k}"]` : ''}` : `[data-wheel="${wheel}"][data-from="${from}"]`;
  render(); wheelInView();
}
// a wheel that is off the screen is gone to, and takes the focus with it
function wheelInView() {
  const w = document.querySelector('.wheelwrap'), r = w && w.getBoundingClientRect();
  if (r && (r.bottom <= 0 || r.top >= innerHeight)) { w.tabIndex = -1; w.focus({ preventScroll: true }); w.scrollIntoView({ block: 'start' }); }
}
document.addEventListener('click', ev => { const t = ev.target.closest && ev.target.closest('[data-wheel]'); if (t) showOnWheel(t); });
// The other buttons of a panel that draw on the wheel (a thread, the Alfonsine stars, a ring, a mansion, a mark of the ephemeris,
// the current lords, a paran in the 3D view) keep their own handlers. While the wheel is put away they first bring it back; one that takes its drawing off again does not.
const DRAWS = '[data-thread],[data-act=toggle-alf],[data-mansring],[data-cringset],[data-mansag],[data-ephdate],#tlhalo,[data-paranjump]';
document.addEventListener('click', ev => {
  const t = ev.target.closest && ev.target.closest(DRAWS); if (!t || !t.closest('.pane') || t.classList.contains('on') || !(wheelAway() || wheelFolded())) return;
  wheelShow(); setTimeout(wheelInView);
}, true);
