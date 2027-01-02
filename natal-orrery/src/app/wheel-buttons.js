// ---------- the three buttons over the wheel: Layer, Date and Display. Each says what it is set to and opens its panel; one panel is open at a time ----------
const CTLS = { layer: 'Layer', date: 'Date', display: 'Display' };
// before there were three buttons, true meant the phone's one fold was open
let CTL_OPEN = (v => v === true ? 'display' : Object.hasOwn(CTLS, v) ? v : '')(store.get('controls', '')), STEPS_OPEN = false;
function ctlSays(k) {
  if (k === 'layer') return `${layerGroup(S.layer)} · ${LAYERS[S.layer].label}${S.layer === 'D32' ? ` · ${d32Short()}` : ''}${S.rectSec ? ` · birth time ${S.rectSec > 0 ? '+' : '−'}${Math.abs(S.rectSec)}s` : ''}`; // a trial birth time must not hide behind a closed panel
  if (k === 'date') return `${Math.abs(S.date - new Date()) < 36e5 ? 'now' : fdate(S.date)} · ${S.place === 'here' ? 'my location' : 'birthplace'}`;
  const n = Object.keys(THREADS).filter(threadOn).length + OVERLAYS.filter(f => f()).length;
  return n ? `${n} extra${n === 1 ? '' : 's'} on` : 'no extras';
}
// the Date panel holds the time slider on a layer that moves with time; the Timing tab has its own, so not while that is open
const sliderInDate = () => ['transits', 'progressed', 'solararc', 'return', 'lunar'].includes(S.layer) && S.tab !== 'timing';
const ctlBar = needs => `<div class="controls ctlbar">${Object.keys(CTLS).map(k => `<button type="button" class="chip fold" data-ctltoggle="${k}" aria-expanded="${CTL_OPEN === k}"${CTL_OPEN === k ? ' aria-controls="ctlpanel"' : ''}>${CTLS[k]}: <b>${esc(ctlSays(k))}</b>${k === 'date' && sliderInDate() ? ' · time slider' : ''} <span aria-hidden="true">${CTL_OPEN === k ? '▴' : '▾'}</span></button>`).join('')}${needs}</div>`;
const ctlPanel = html => CTL_OPEN ? `<div id="ctlpanel" role="region" aria-label="${CTLS[CTL_OPEN]}">${html[CTL_OPEN]()}</div>` : '';
function ctlOpen(k) { if (CTL_OPEN !== k) { CTL_OPEN = k; store.set('controls', k); render(); } } // Find opens the panel that holds what it was asked for
document.addEventListener('click', ev => {
  const t = ev.target.closest && ev.target.closest('[data-ctltoggle],[data-stepsmore]'); if (!t) return;
  const k = t.dataset.ctltoggle;
  if (k) { CTL_OPEN = CTL_OPEN === k ? '' : k; store.set('controls', CTL_OPEN); REFOCUS = KEEP = `[data-ctltoggle=${k}]`; } else { STEPS_OPEN = !STEPS_OPEN; REFOCUS = KEEP = '[data-stepsmore]'; }
  render();
});
