// ---------- "What's new": curated visitor-visible changes, opened from the header version button or the Library ----------
// Timeline layout idea adapted from lbds137/blog (MIT): year label, vertical rule with open circle at each month, day heading, serif title and muted description.
let WN_FROM = null;
const WN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WN_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
function wnDayLabel(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const w = WN_DAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  const suf = d % 100 >= 11 && d % 100 <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][d % 10] || 'th');
  return `${w} the ${d}${suf}`;
}
function whatsNewHTML() {
  const years = [];
  for (const e of WHATS_NEW.entries) {
    const [y, m] = e.date.split('-'), mo = WN_MONTHS[+m - 1];
    let yo = years[years.length - 1]; if (!yo || yo.y !== y) { yo = { y, months: [] }; years.push(yo); }
    let moo = yo.months[yo.months.length - 1]; if (!moo || moo.mo !== mo) { moo = { mo, days: [] }; yo.months.push(moo); }
    let dy = moo.days[moo.days.length - 1]; if (!dy || dy.date !== e.date) { dy = { date: e.date, items: [] }; moo.days.push(dy); }
    for (const it of e.items) dy.items.push(it);
  }
  const body = years.map(yo => {
    const ms = yo.months.map(moo => {
      const ds = moo.days.map(dy => {
        const lis = dy.items.map(([lead, text, adv]) => `<li><p class="wntitle">${esc(lead)}${adv === 'adv' ? ' <span class="libtag">Advanced</span>' : ''}</p><p class="wndesc">${esc(text)}</p></li>`).join('');
        return `<section class="wnday"><h5 class="wnday-label"><time datetime="${esc(dy.date)}">${esc(wnDayLabel(dy.date))}</time></h5><ul class="wnitems">${lis}</ul></section>`;
      }).join('');
      return `<section class="wnmonth"><h4 class="wnmonth-label">${esc(moo.mo)}</h4>${ds}</section>`;
    }).join('');
    return `<section class="wnyear"><h3 class="wnyear-label">${esc(yo.y)}</h3><div class="wnmonths">${ms}</div></section>`;
  }).join('');
  return `<section id="whatsnew" class="card whatsnew" aria-labelledby="whatsnew-h"><div class="wnhead"><div><h2 id="whatsnew-h" tabindex="-1">What's new</h2><p class="small muted">Changes you will notice in Mazalot Orrery, newest first. Smaller fixes and behind-the-scenes work are left out.</p></div><button type="button" class="chip" data-wnclose>Close</button></div>${body}</section>`;
}
document.addEventListener('click', ev => {
  const t = ev.target.closest && ev.target.closest('[data-whatsnew],[data-wnclose]'); if (!t) return;
  if ('wnclose' in t.dataset) { S.whatsNew = false; renderTyped(WN_FROM || '.vtag'); return; }
  if (t.classList.contains('vtag') && S.whatsNew) { S.whatsNew = false; renderTyped('.vtag'); return; }
  WN_FROM = t.classList.contains('vtag') ? '.vtag' : t.closest('#qlist') ? '#qlist [data-whatsnew]' : '.pane [data-whatsnew]';
  S.whatsNew = true; renderTyped('#whatsnew-h');
  const box = document.getElementById('whatsnew'); if (box) box.scrollIntoView({ block: 'start' });
});
