// ---------- Kalachakra, the wheel of directions: 28 stars on eight spokes and a hub, counted from a base star ----------
// each spoke lists its counts from the rim inwards; the fourth of every seven stands in the hub
const KC_SPOKES = [['East', 90, [1, 2, 3]], ['South-east', 45, [7, 6, 5]], ['South', 0, [8, 9, 10]], ['South-west', -45, [14, 13, 12]], ['West', -90, [15, 16, 17]], ['North-west', -135, [21, 20, 19]], ['North', 180, [22, 23, 24]], ['North-east', 135, [28, 27, 26]]];
const KC_HUB = [[4, 67.5], [11, -22.5], [18, -112.5], [25, 157.5]];
const KC_GUARD = { East: ['Indra', 'Aindri'], 'South-east': ['Agni', 'Agnidevata, the goddess of fire'], South: ['Yama', 'Varahi'], 'South-west': ['Nirriti', 'Khadgadharini, who holds the sword'], West: ['Varuna', 'Varuni'], 'North-west': ['Vayu', 'Mrigavahini, who rides the deer'], North: ['Kubera', 'Kaumari'], 'North-east': ['Ishana', 'Shuladharini, who holds the trident'] }; // the goddesses: Devi Kavacha
function directionsPane() {
  if (tu() && V5.kcBase === 'asc') V5.kcBase = 'sun';
  const base = V5.kcBase || 'sun', b0 = nak28(NAT[base].sid), at = k => NAK28[(b0 + k - 1) % 28], here = {};
  JY_PL.concat(tu() ? [] : ['asc']).forEach(id => { const k = (nak28(NAT[id].sid) - b0 + 28) % 28 + 1; (here[k] = here[k] || []).push(id); });
  const W = 520, c = W / 2, xy = (a, r) => [c + r * Math.cos(a * Math.PI / 180), c - r * Math.sin(a * Math.PI / 180)], R = [208, 160, 112];
  let s = `<svg viewBox="0 0 ${W} ${W}" text-anchor="middle" class="jysvg" role="img" aria-label="Kalachakra wheel of directions, East at the top">`;
  [232, 184, 136, 88].forEach(r => { s += `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="var(--line2)"/>`; });
  const cell = (k, a, r) => { const [x, y] = xy(a, r), l = here[k]; return `<g><title>${esc(`${k}: ${at(k)}${l ? ', ' + l.map(nm).join(', ') : ''}`)}</title><text x="${x}" y="${y - (l ? 3 : -3)}" class="jysmall" ${k === 1 ? 'style="fill:var(--gold);font-weight:700"' : ''}>${esc(NAK_SHORT(at(k)))}</text>${l ? `<text x="${x}" y="${y + 11}" class="jypl">${l.map(i => JY_SHORT[i]).join(' ')}</text>` : ''}</g>`; };
  KC_SPOKES.forEach(([n, a, ks]) => { [a - 22.5, a + 22.5].forEach(q => { const [x0, y0] = xy(q, 88), [x1, y1] = xy(q, 232); s += `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="var(--line2)"/>`; }); ks.forEach((k, i) => { s += cell(k, a, R[i]); }); const [x, y] = xy(a, 246); s += `<text x="${x}" y="${y + 4}" class="jytiny">${n.split('-').map(q => q[0].toUpperCase()).join('')}</text>`; });
  KC_HUB.forEach(([k, a]) => { s += cell(k, a, 54); });
  s += '</svg>';
  let h = `<p class="lead">Twenty-eight stars on eight spokes, three to a spoke and four in the hub. The count starts at the rim in the East and goes in and out like breath: in through one spoke, across the hub, out through the next.</p>`;
  h += v5Chips('kcBase', [['sun', 'The birth Sun\'s star'], ['moon', 'The birth star']].concat(tu() ? [] : [['asc', 'The rising star']]), 'Count from') + s;
  h += table(['Direction', S.shakta ? 'Guardian, through the Devi' : 'Guardian', 'Stars, rim to hub', 'Birth points'], KC_SPOKES.map(([n, , ks]) => tr([`<strong>${n}</strong>`, esc(KC_GUARD[n][S.shakta ? 1 : 0]), ks.map(k => esc(at(k)) + nakTag(at(k))).join(', '), ks.flatMap(k => here[k] || []).map(i => esc(nm(i)) + lensTag(i)).join(', ') || '—'])).concat([tr(['<strong>Hub</strong>', '', KC_HUB.map(([k]) => esc(at(k)) + nakTag(at(k))).join(', '), KC_HUB.flatMap(([k]) => here[k] || []).map(i => esc(nm(i)) + lensTag(i)).join(', ') || '—'])]));
  h += GUESS_S('directions', 'The birth Sun\'s star is the 1st in the birth chart; software uses the rising star for other charts. Stars are the 28 with Abhijit. East is at the top, as on the Sarvatobhadra grid. ¶Guardians¶Through the Devi, the guardians are the goddesses the Devi Kavacha sets over the eight directions; some printings have Kauberi in the North. This is a different thing from the Kalachakra dasha.');
  return box('Kalachakra: the wheel of directions', h);
}
JY_SUBS.push(['directions', 'Wheel of directions']); JY_EXTRA.directions = directionsPane;
// ---------- two vargas in one chart ----------
function vpairPane() {
  const vs = coVargas(), a = vs.includes(V5.vpA) ? V5.vpA : 1, b = vs.includes(V5.vpB) ? V5.vpB : vs[0], ids = JY_PL.concat(tu() ? [] : ['asc'], S.yLilith ? ['lilith_mean'] : []);
  const sel = (k, v, lab) => `<label class="small">${lab} <select data-vpsel="${k}">${vs.map(n => `<option value="${n}" ${n === v ? 'selected' : ''}>D${n}${coName(n) ? ' ' + esc(coName(n)) : ''}</option>`).join('')}</select></label>`;
  const put = n => { const c = Array(12).fill('').map(() => []); ids.forEach(id => { if (!vargaOpen(id, n)) c[coSign(id, n)].push(JY_SHORT[id]); }); return c.map(l => l.join(' ')); }, A = put(a), B = put(b), la = tu() ? null : coSign('asc', a), lb = tu() ? null : coSign('asc', b), same = ids.filter(id => !vargaOpen(id, a) && !vargaOpen(id, b) && coSign(id, a) === coSign(id, b));
  const cell = (id, n, lag) => vargaOpen(id, n) ? 'unknown' : SIGNS[coSign(id, n)] + (lag == null ? '' : ` <span class="tiny">H${(coSign(id, n) - lag + 12) % 12 + 1}</span>`);
  let h = `<p class="lead">One square of twelve signs with two divisional charts in it. The large letters are the first chart, the small ones under them the second.</p><div class="controls" style="gap:12px">${sel('vpA', a, 'Large')} ${sel('vpB', b, 'Small')}</div>`;
  h += southGrid(A, { label: `D${a} and D${b} in one chart`, center: `D${a} over D${b}`, center2: 'by sign', sub: i => B[i], house: la == null ? null : i => `${(i - la + 12) % 12 + 1}/${(i - lb + 12) % 12 + 1}` }).replace(/class="jybig">/g, 'class="jybig jymid">');
  h += `<p class="tiny">${la == null ? '' : `The two numbers in a corner are its house in D${a} and in D${b}. `}Keeps its sign in both: ${same.map(id => esc(nm(id))).join(', ') || 'none'}.</p>`;
  const gone = ids.filter(id => vargaOpen(id, a) || vargaOpen(id, b));
  if (gone.length) h += `<p class="note" role="note">Left off a divisional chart, their sign there being unknown without a birth time: ${andList(gone.map(id => esc(nm(id))))}.</p>`;
  h += table(['Point', `D${a}`, `D${b}`], ids.map(id => tr([esc(nm(id)) + lensTag(id), cell(id, a, la), cell(id, b, lb)], same.includes(id) ? 'class="cur"' : '')));
  return box('Two vargas in one chart', h);
}
document.addEventListener('change', ev => { const t = ev.target; if (t && t.dataset && t.dataset.vpsel) { V5[t.dataset.vpsel] = +t.value; v5Save(); REFOCUS = KEEP = `[data-vpsel="${t.dataset.vpsel}"]`; render(); } else if (t && t.id === 'sbletter') { V5.sbLetter = t.value; v5Save(); REFOCUS = KEEP = '#sbletter'; render(); } });
JY_SUBS.push(['vpair', 'Two vargas together']); JY_EXTRA.vpair = vpairPane;
// ---------- the inner cells of the Sarvatobhadra: vowels, consonants, signs, tithi groups and weekdays ----------
const SBC_IN = (() => { // East at the top, North on the left: '1,1' is the row and column, as in SBC_CELL
  const m = {}, put = (r, c, k, t) => { m[r + ',' + c] = [k, t]; };
  [[0, 0, 'a'], [0, 8, 'ā'], [8, 8, 'i'], [8, 0, 'ī'], [1, 1, 'u'], [1, 7, 'ū'], [7, 7, 'ṛ'], [7, 1, 'ṝ'], [2, 2, 'ḷ'], [2, 6, 'ḹ'], [6, 6, 'e'], [6, 2, 'ai'], [3, 3, 'o'], [3, 5, 'au'], [5, 5, 'aṃ'], [5, 3, 'aḥ']].forEach(([r, c, t]) => put(r, c, 'vowel', t));
  ['a', 'va', 'ka', 'ha', 'ḍa'].forEach((t, i) => put(1, 2 + i, 'letter', t)); ['ma', 'ṭa', 'pa', 'ra', 'ta'].forEach((t, i) => put(2 + i, 7, 'letter', t)); ['na', 'ya', 'bha', 'ja', 'kha'].forEach((t, i) => put(7, 6 - i, 'letter', t)); ['ga', 'sa', 'da', 'cha', 'la'].forEach((t, i) => put(6 - i, 1, 'letter', t));
  [[2, 3, 1], [2, 4, 2], [2, 5, 3], [3, 6, 4], [4, 6, 5], [5, 6, 6], [6, 5, 7], [6, 4, 8], [6, 3, 9], [5, 2, 10], [4, 2, 11], [3, 2, 0]].forEach(([r, c, s]) => put(r, c, 'sign', s));
  [[3, 4, 'Nanda', [0, 2]], [4, 5, 'Bhadra', [1, 3]], [5, 4, 'Jaya', [4]], [4, 3, 'Rikta', [5]], [4, 4, 'Purna', [6]]].forEach(([r, c, t, d]) => put(r, c, 'tithi', { t, d }));
  return m;
})();
const SBC_LETTERS = Object.values(SBC_IN).filter(x => x[0] === 'letter').map(x => x[1]);
function sbcPath(name, dir) { // every inner cell a vedha passes over
  const [r, c] = SBC_CELL[name], d = dir === 'front' ? (r === 0 ? [1, 0] : r === 8 ? [-1, 0] : c === 0 ? [0, 1] : [0, -1]) : (r === 0 ? [[1, -1], [1, 1]] : r === 8 ? [[-1, 1], [-1, -1]] : c === 0 ? [[-1, 1], [1, 1]] : [[1, -1], [-1, -1]])[dir === 'left' ? 0 : 1], out = [];
  for (let y = r + d[0], x = c + d[1]; y >= 0 && y <= 8 && x >= 0 && x <= 8; y += d[0], x += d[1]) if (SBC_IN[y + ',' + x]) out.push(y + ',' + x);
  return out;
}
const sbcCellTxt = ([k, v]) => k === 'sign' ? SIGNS[v].slice(0, 3) : k === 'tithi' ? v.t : v;
function sbcPersonal() { // the cells that belong to this chart: Moon sign, lagna sign, tithi group, weekday group and a chosen letter
  const ti = Math.floor(natElong() / 12) % 15, tg = ['Nanda', 'Bhadra', 'Jaya', 'Rikta', 'Purna'][ti % 5], out = [], find = f => Object.keys(SBC_IN).find(k => f(SBC_IN[k])), add = (what, k) => k && out.push({ what, k });
  add(`the Moon's sign, ${SIGNS[v5Sgn('moon')]}`, find(x => x[0] === 'sign' && x[1] === v5Sgn('moon'))); if (!tu()) add(`the rising sign, ${SIGNS[v5Sgn('asc')]}`, find(x => x[0] === 'sign' && x[1] === v5Sgn('asc')));
  add(`the birth tithi's group, ${tg}`, find(x => x[0] === 'tithi' && x[1].t === tg));
  if (!tu()) { const w = SB_WEEK.indexOf(shadbala().facts.vara); add(`the birth weekday, ${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][w]}`, find(x => x[0] === 'tithi' && x[1].d.includes(w))); }
  if (V5.sbLetter) add(`the letter ${V5.sbLetter}`, find(x => x[0] === 'letter' && x[1] === V5.sbLetter));
  return out;
}
