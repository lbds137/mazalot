// ---------- v6 "World" tab: other sky traditions, one sub-panel each ----------
const WS_SUBS = [], WS_PANE = {};
let WSUB = store.get('wsub', 'bazi');
document.addEventListener('click', ev => { const t = ev.target.closest && ev.target.closest('[data-wsub]'); if (!t) return; WSUB = t.dataset.wsub; store.set('wsub', WSUB); REFOCUS = KEEP = `[data-wsub="${WSUB}"]`; render(); });
function worldPane(L) {
  if (!BIRTH) return '';
  const sub = WS_SUBS.some(x => x[0] === WSUB) ? WSUB : (WS_SUBS[0] || [''])[0];
  const nav = `<div class="subnav" role="group" aria-label="World">${WS_SUBS.map(([k, v]) => `<button class="chip ${sub === k ? 'on' : ''}" data-wsub="${k}" aria-pressed="${sub === k}">${esc(v)}</button>`).join('')}</div>`;
  let body; try { body = WS_PANE[sub](L); } catch (e) { console.error(e); body = box('Something went wrong', `<p class="mono small">${esc(e.message)}</p>`); }
  return nav + body;
}
// local wall-clock parts of a moment in a time zone
function wsLocal(d, tz) {
  const f = new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23' });
  const p = {}; f.formatToParts(d).forEach(x => { p[x.type] = +x.value; });
  return { y: p.year, m: p.month, d: p.day, h: p.hour + p.minute / 60 + p.second / 3600 };
}
// local mean solar time from longitude
function wsLMT(d, lng) { const t = new Date(d.getTime() + lng / 15 * 36e5); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), h: t.getUTCHours() + t.getUTCMinutes() / 60 + t.getUTCSeconds() / 3600 }; }
const wsJDN = (y, m, d) => Math.floor(Date.UTC(y, m - 1, d) / 864e5) + 2440588;
const wsKV = rows => `<div class="tw"><table><tbody>${rows.map(r => `<tr><td class="muted">${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</tbody></table></div>`;
