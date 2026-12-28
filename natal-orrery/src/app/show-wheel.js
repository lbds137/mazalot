// ---------- "On the wheel" and "Show on wheel": how a panel puts something on the wheel ----------
// The wheel never changes by itself (except in Together): these buttons are the way.
const wheelBtns = (...layers) => {
  const on = layers.filter(k => !TU_OFF(k)); // with no birth time there may be none
  return on.length ? `<p class="controls"><span class="tiny">On the wheel</span>${on.map(k => `<button type="button" class="chip${S.layer === k ? ' on' : ''}" data-wheel="${k}" data-from="${on[0]}" aria-pressed="${S.layer === k}">${LAYERS[k].label}</button>`).join('')}</p>` : '';
};
// for a dated row: the date goes into the one date control, and the wheel shows the transits of that moment
const dayBtn = (t, tz) => `<button type="button" class="chip" data-wheel="transits" data-when="${Math.round(t)}" aria-label="Show on wheel: ${esc(fdate(new Date(Math.round(t)), tz))}">Show on wheel</button>`;
// The lists of coming dates start at the chosen date. A press on one of their rows changes that date,
// so they keep their start until the date is changed some other way: the rows stay where they were.
let LIST_HOLD = null; // { from, shown }
const listDate = () => LIST_HOLD && LIST_HOLD.shown === +S.date ? LIST_HOLD.from : S.date;
// its own listener, as these buttons are in none of the main handler's selectors
function showOnWheel(t) {
  const { wheel, when, from } = t.dataset;
  if (TU_OFF(wheel)) return;
  S.layer = wheel; S.sel = null; S.msg = '';
  if (when) { const start = listDate(); S.date = new Date(+when); LIST_HOLD = { from: start, shown: +S.date }; CACHE = {}; }
  WHEEL_OPEN = true; persist();
  REFOCUS = when ? `[data-when="${when}"]` : `[data-wheel="${wheel}"][data-from="${from}"]`;
  render();
  // a wheel that is off the screen is gone to, and takes the focus with it
  const w = document.querySelector('.wheelwrap'), r = w && w.getBoundingClientRect();
  if (r && (r.bottom <= 0 || r.top >= innerHeight)) { w.tabIndex = -1; w.focus({ preventScroll: true }); w.scrollIntoView({ block: 'start' }); }
}
document.addEventListener('click', ev => { const t = ev.target.closest && ev.target.closest('[data-wheel]'); if (t) showOnWheel(t); });
