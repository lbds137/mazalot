// ---------- v5 item 8: Vimshottari 4th and 5th levels (Sookshma, Prana) ----------
const VIM_SEQ = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'], VIM_Y = { Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17 };
function vimSplit(p) { // the nine sub-periods of a period, starting from its own lord, in proportion to the Vimshottari years
  const k = VIM_SEQ.indexOf(p.lord), len = p.end - p.start; let c = p.start.getTime();
  return [...Array(9)].map((_, j) => { const l = VIM_SEQ[(k + j) % 9], d = len * VIM_Y[l] / 120, o = { lord: l, start: new Date(c), end: new Date(c + d) }; c += d; return o; });
}
function vimDeepHTML(md, ad, pd, now) {
  const sd = vimSplit(pd), cs = sd.find(x => now >= x.start && now < x.end), pr = cs ? vimSplit(cs) : [], cp = pr.find(x => now >= x.start && now < x.end);
  const span = x => { const h = (x.end - x.start) / 3600e3; return h < 48 ? `${h.toFixed(1)} h` : `${(h / 24).toFixed(1)} d`; };
  let h = `<p class="lead">${cs ? `Sookshma <strong>${cs.lord}</strong> until ${fdt(cs.end)}` : ''}${cp ? `, prana <strong>${cp.lord}</strong> until ${fdt(cp.end)}` : ''}.</p>`;
  h += `<h4>Sookshma dashas of ${md.lord}–${ad.lord}–${pd.lord}</h4>` + table(['Sookshma', 'From', 'To', 'Length'], sd.map(x => tr([x.lord, fromCell(x.start, 'vsk', undefined, fdt), fdt(x.end), span(x)], x === cs ? 'class="cur"' : '')));
  if (cs) h += `<h4>Prana dashas of …–${pd.lord}–${cs.lord}</h4>` + table(['Prana', 'From', 'To', 'Length'], pr.map(x => tr([x.lord, fromCell(x.start, 'vpr', undefined, fdt), fdt(x.end), span(x)], x === cp ? 'class="cur"' : '')));
  h += GUESS_S('vimdeep', 'Each level divides the one above into nine, starting from that period\'s own lord, in proportion to the Vimshottari years (Ketu 7, Venus 20, Sun 6, Moon 10, Mars 7, Rahu 18, Jupiter 16, Saturn 19, Mercury 17, of 120). ¶Years and accuracy¶Years of 365.2422 days, as in the levels above. At these depths a few minutes\' error in the birth time moves the boundaries by hours.');
  return h;
}
// every period, folded: the tables above follow only the current branch
const vimAllHTML = (md, ad) => `<details class="vimall"><summary>Show all periods</summary>${DASHA.map(m => `<details class="vimall"><summary>${m.lord}, ${fdate(m.start)} to ${fdate(m.end)}${m === md ? ' (now)' : ''}</summary>${table(['Antardasha', 'From', 'To'], m.antar.map(a => tr([a.lord, fdate(a.start), fdate(a.end)], a === ad ? 'class="cur"' : '')))}</details>`).join('')}</details>`;
