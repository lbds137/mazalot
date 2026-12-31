// ---------- Ishta and Kashta phala, Vimshopaka bala and Vaisheshikamsha ----------
const VMS = { 6: { 1: 6, 2: 2, 3: 4, 9: 5, 12: 2, 30: 1 }, 7: { 1: 5, 2: 2, 3: 3, 7: 2.5, 9: 4.5, 12: 2, 30: 1 }, 10: { 1: 3, 2: 1.5, 3: 1.5, 7: 1.5, 9: 1.5, 10: 1.5, 12: 1.5, 16: 1.5, 30: 1.5, 60: 5 }, 16: { 1: 3.5, 2: 1, 3: 1, 4: .5, 7: .5, 9: 3, 10: .5, 12: .5, 16: 2, 20: .5, 24: .5, 27: .5, 30: 1, 40: .5, 45: .5, 60: 4 } };
const VSH = ['', '', 'Parijata', 'Uttama', 'Gopura', 'Simhasana', 'Paravata', 'Devaloka', 'Brahmaloka', 'Shakravahana', 'Shridhama'];
function vimshopaka(g) {
  const s1 = v5Sgn(g), P = { 2: 18, 1: 15, 0: 10, '-1': 7, '-2': 5 };
  const tmp = b => [2, 3, 4, 10, 11, 12].includes((v5Sgn(b) - s1 + 12) % 12 + 1) ? 1 : -1;
  const pts = n => { const s = E.varga(NAT[g].sid, n).sign, l = RULER[s]; return l === g || EXALT[g] === s ? 20 : P[(SB_NAT[g][l] || 0) + tmp(l)]; };
  const out = {}; for (const k in VMS) out[k] = Object.entries(VMS[k]).reduce((t, [n, w]) => t + pts(+n) * w / 20, 0);
  out.own = Object.keys(VMS[10]).map(Number).filter(n => pts(n) === 20);
  return out;
}
// uchcha, the Sun's and Moon's cheshta as the note below states, and the ishta/kashta phala built from them
function phalaOf(O, g) {
  const c = g === 'sun' ? sbFold(NAT.sun.trop + 90) / 3 : g === 'moon' ? sbFold(natElong()) / 3 : O[g].cheshta, u = O[g].uchcha;
  return { u, c, i: Math.sqrt(u * c), x: Math.sqrt((60 - u) * (60 - c)) };
}
function phalaHTML(O) {
  const f = v => v.toFixed(1), R = SB_G.map(g => ({ g, ...phalaOf(O, g) }));
  return `<p>Ishta phala is how much of what is wished for a graha gives, and kashta phala how much of what is not. Each runs from 0 to 60. They come from only two strengths, exaltation and motion.</p>` + table(['Graha', 'Uchcha', 'Cheshta', 'Ishta', 'Kashta', ''], R.map(r => tr([grahaCell(r.g), f(r.u), f(r.c), f(r.i), f(r.x), r.i > r.x ? tag('gives more', 'm') : tag('withholds more', 's')]))) + '<p class="tiny">Ishta = √(uchcha × cheshta); kashta = √((60 − uchcha) × (60 − cheshta)). For the Sun, cheshta is taken from its tropical longitude plus 90°; for the Moon, from its distance from the Sun.</p>';
}
function vimsHTML() {
  const f = v => v.toFixed(1), R = SB_G.map(g => ({ g, ...vimshopaka(g) }));
  return `<p>Vimshopaka scores a graha out of 20 by the sign lords it meets across the vargas. The four columns are four schemes, each with its own set of vargas.</p>` + table(['Graha', '6 vargas', '7 vargas', '10 vargas', '16 vargas', 'Own or exalted (of 10)', 'Vaisheshikamsha'], R.map(r => tr([grahaCell(r.g), f(r[6]), f(r[7]), f(r[10]), f(r[16]), r.own.map(n => 'D' + n).join(', ') || '—', VSH[r.own.length] || '—']))) + '<p class="tiny">In each varga: own or exaltation sign 20, great friend 18, friend 15, neutral 10, enemy 7, great enemy 5, times the varga\'s weight. Friendship is the compound kind, with the temporary part taken from the birth chart. The 10- and 16-varga schemes lean on D60, which moves on every half degree. The Moon crosses that in about an hour.</p>';
}
const moonRuleChips = () => v5Chips('moonRule', [['half', 'The bright half'], ['ashtami', 'The 8th of the bright half to the 8th of the dark']], 'The Moon counts as benefic in');
// Harsha bala (four joys, 5 points each) and Dwadasha-vargiya bala (how many of D1 to D12 suit a graha), for the year chart
const HARSHA_H = { sun: 9, moon: 3, mars: 6, mercury: 1, jupiter: 11, venus: 5, saturn: 12 }, HARSHA_M = ['sun', 'mars', 'jupiter'];
function harshaBala(C, lag, day) {
  return Object.fromEntries(SB_G.map(g => { const s = signOfSid(C[g].sid), h = (s - lag + 12) % 12 + 1, m = HARSHA_M.includes(g); return [g, [h === HARSHA_H[g], RULER[s] === g || EXALT[g] === s, (m ? [4, 5, 6, 10, 11, 12] : [1, 2, 3, 7, 8, 9]).includes(h), m === day]]; }));
}
const dwadashaBala = (C, g) => [...Array(12)].map((_, i) => E.varga(C[g].sid, i + 1).sign).filter(s => RULER[s] === g || EXALT[g] === s || (SB_NAT[g][RULER[s]] || 0) > 0).length;
function tajikaStrengthHTML(V) {
  const H = harshaBala(V.C, V.vl, V.day), y = b => b ? '5' : '·';
  return `<h4>Harsha bala and Dwadasha-vargiya bala</h4>` + table(['Graha', 'Its joy house', 'Own or exalted', 'Its half of the houses', V.day ? 'Day year' : 'Night year', 'Harsha, of 20', 'Good vargas, of 12'], SB_G.map(g => { const x = H[g], n = dwadashaBala(V.C, g); return tr([grahaCell(g), ...x.map(y), `<strong>${x.filter(Boolean).length * 5}</strong>`, `${n} ${n >= 7 ? tag('strong', 'm') : n <= 5 ? tag('weak', 'vs') : ''}`]); })) + '<p class="tiny">Harsha gives 5 points for each of four joys: a set house (Sun 9, Moon 3, Mars 6, Mercury 1, Jupiter 11, Venus 5, Saturn 12); own or exaltation sign; the houses of its kind (Sun, Mars and Jupiter in 4 to 6 and 10 to 12, the others in 1 to 3 and 7 to 9); and a day year for those three, a night year for the others.</p><p class="tiny">Dwadasha-vargiya counts the vargas D1 to D12 where a graha stands in its own, its exaltation or a natural friend\'s sign.</p>';
}
// one card for each graha, strongest first: a bar with a mark at the required minimum
function strengthCards(O) {
  const L = SB_G.slice().sort((a, b) => O[b].ratio - O[a].ratio), mx = Math.max(1.6, ...L.map(g => O[g].ratio)), parts = [['Place', 'sthana'], ['Direction', 'dig'], ['Time', 'kala'], ['Motion', 'cheshta'], ['Nature', 'naisargika'], ['Aspect', 'drik']];
  return `<p class="small">Ranked by strength against what each graha needs. The upright mark is the minimum.</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px">${L.map((g, i) => { const o = O[g], v = vimshopaka(g), ok = o.ratio >= 1; return `<div class="citem" style="padding:10px"><b><span>${i + 1} · ${glyphHTML(g)} ${esc(nm(g))}</span><span>${o.ratio.toFixed(2)}</span></b>${lensOf(g) ? `<div class="csub lensname">${esc(lensOf(g))}</div>` : ''}<svg viewBox="0 0 200 12" style="width:100%;display:block;margin:6px 0" role="img" aria-label="${esc(`${nm(g)}: ${o.ratio.toFixed(2)} of the required strength`)}"><rect y="3" width="200" height="6" rx="3" fill="var(--line)"/><rect y="3" width="${(o.ratio / mx * 200).toFixed(1)}" height="6" rx="3" fill="var(--${ok ? 'teal' : 'rose'})"/><line x1="${(200 / mx).toFixed(1)}" x2="${(200 / mx).toFixed(1)}" y1="0" y2="12" stroke="var(--text)" stroke-width="1.5"/></svg><div class="csub">${o.rupa.toFixed(2)} rupas of ${(SB_REQ[g] / 60).toFixed(1)} needed</div><div class="csub">${parts.map(([n, k]) => `${n} ${Math.round(o[k])}`).join(' · ')}</div><div class="csub">Vimshopaka, 16 vargas: ${v[16].toFixed(1)} of 20</div></div>`; }).join('')}</div>`;
}
