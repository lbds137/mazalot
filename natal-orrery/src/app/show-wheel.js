// ---------- "On the wheel" and "Show this day on the wheel": how a panel puts something on the wheel ----------
// The wheel never changes by itself (except in Together): these buttons are the way.
const wheelBtns = (...layers) => `<p class="controls"><span class="tiny">On the wheel</span>${layers.filter(k => !TU_OFF(k)).map(k => `<button type="button" class="chip${S.layer === k ? ' on' : ''}" data-wheel="${k}" aria-pressed="${S.layer === k}">${LAYERS[k].label}</button>`).join('')}</p>`;
// for a dated row: the date goes into the one date control, and the wheel shows the transits of that moment
const dayBtn = (t, tz) => `<button type="button" class="chip" data-wheel="transits" data-when="${Math.round(t)}" aria-label="Show on wheel: ${esc(fdate(new Date(Math.round(t)), tz))}">Show on wheel</button>`;
function showOnWheel(t) {
  S.layer = t.dataset.wheel; S.sel = null; S.msg = '';
  if (t.dataset.when) { S.date = new Date(+t.dataset.when); CACHE = {}; }
  WHEEL_OPEN = true; persist();
  REFOCUS = t.dataset.when ? `[data-when="${t.dataset.when}"]` : `[data-wheel="${t.dataset.wheel}"]:not([data-when])`;
  render();
  // the wheel is often off the screen, above the row that was pressed (and on a phone was one line until now)
  const w = document.querySelector('.wheelwrap'); if (w) w.scrollIntoView({ block: 'nearest' });
}
document.addEventListener('click', ev => { const t = ev.target.closest && ev.target.closest('[data-wheel]'); if (t) showOnWheel(t); });
