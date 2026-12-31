// ---------- v6 "World" tab: other sky traditions, one sub-panel each ----------
const WS_SUBS = [], WS_PANE = {};
let WSUB = store.get('wsub', 'bazi');
document.addEventListener('click', ev => { const t = ev.target.closest && ev.target.closest('[data-wsub]'); if (!t) return; WSUB = t.dataset.wsub; store.set('wsub', WSUB); REFOCUS = KEEP = `[data-wsub="${WSUB}"]`; render(); });
function worldPane(L) {
  if (!BIRTH) return '';
  const sub = subPick('world', WS_SUBS, WSUB);
  const nav = `<div class="subnav picker" role="group" aria-label="World">${subsShown('world', WS_SUBS).map(([k, v]) => `<button class="chip ${sub === k ? 'on' : ''}" data-wsub="${k}" aria-pressed="${sub === k}">${esc(v)}</button>`).join('')}</div>`;
  let body; try { body = WS_PANE[sub](L); } catch (e) { console.error(e); body = box('Something went wrong', `<p class="mono small">${esc(e.message)}</p>`); }
  return nav + withPlain(body, sub);
}
// local wall-clock parts of a moment in a time zone
function wsLocal(d, tz) {
  const p = parts(d, tz);
  return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour + p.minute / 60 + p.second / 3600 };
}
// local mean solar time from longitude: 4 minutes a degree, as in meanOffset (app/time.js) and planetaryHours (chart/chart.js)
function wsLMT(d, lng) { const t = new Date(d.getTime() + lng / 15 * 36e5); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), h: t.getUTCHours() + t.getUTCMinutes() / 60 + t.getUTCSeconds() / 3600 }; }
// the clock at the birthplace, for the birth or a moment near it: the chart zone's when it fits the place, local mean time when it does not
function wsBirth(d = BIRTH.date) { return E.zoneFits(wsLocal(BIRTH.date, PLACES.birth.tz).h, BIRTH.date, BIRTH.lng) ? wsLocal(d, PLACES.birth.tz) : wsLMT(d, BIRTH.lng); }
const wsJDN = (y, m, d) => Math.floor(Date.UTC(y, m - 1, d) / 864e5) + 2440588;
const wsKV = rows => `<div class="tw"><table><tbody>${rows.map(r => `<tr><td class="muted">${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</tbody></table></div>`;
