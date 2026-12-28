// ---------- v5 item 11: Body chakras along the wand (this tool's interpretation) ----------
// The spine is the wand (Sushumna); the Moon's serpent (Ida) climbs on the left, the Sun's (Pingala) on the right.
// Each lower chakra holds the two signs of one planet, the lunar-half sign on Ida, the solar-half sign on Pingala;
// Ajna holds Cancer (Moon) and Leo (Sun), where the two serpents meet.
const BODY_CHAKRAS = [
  { n: 'Muladhara', sk: 'root', el: 'earth', bija: 'Lam', petals: 4, yogini: 'Dakini', ida: 10, ping: 9 },
  { n: 'Svadhishthana', sk: 'own seat', el: 'water', bija: 'Vam', petals: 6, yogini: 'Rakini', ida: 11, ping: 8 },
  { n: 'Manipura', sk: 'city of jewels', el: 'fire', bija: 'Ram', petals: 10, yogini: 'Lakini', ida: 0, ping: 7 },
  { n: 'Anahata', sk: 'unstruck', el: 'air', bija: 'Yam', petals: 12, yogini: 'Kakini', ida: 1, ping: 6 },
  { n: 'Vishuddha', sk: 'purified', el: 'ether (akasha)', bija: 'Ham', petals: 16, yogini: 'Shakini', ida: 2, ping: 5 },
  { n: 'Ajna', sk: 'command', el: 'mind', bija: 'Om', petals: 2, yogini: 'Hakini', ida: 3, ping: 4 },
  { n: 'Sahasrara', sk: 'thousand-petalled', el: 'beyond the elements', bija: '', petals: 1000, yogini: 'Shiva and Shakti in union', ida: null, ping: null }
];
const CHAKRA_MAPS = {
  rulers: { label: 'Sign rulers', planets: [['saturn'], ['jupiter'], ['mars'], ['venus'], ['mercury'], ['moon', 'sun'], []], src: 'the sign-rulership order along the spine, as taught by modern kriya and Jyotish authors' },
  crown: { label: 'Sun at the crown', planets: [['saturn'], ['jupiter'], ['mars'], ['venus'], ['mercury'], ['moon'], ['sun']], src: 'a modern variant that lifts the Sun to Sahasrara and leaves the Moon at Ajna' },
  none: { label: 'No planet mapping', planets: [[], [], [], [], [], [], []], src: '' }
};
function bodyChakraPane() {
  const map = CHAKRA_MAPS[V5.chMap] || CHAKRA_MAPS.rulers, zod = V5.chZod === 'trop' ? 'trop' : 'sid';
  const ids = JY_PL.concat(S.yOuter ? ['uranus', 'neptune', 'pluto'] : []).concat(S.yLilith ? ['lilith_mean'] : []).filter(id => NAT[id] && (S.yNodes || !id.includes('node')));
  const inSign = s => ids.filter(id => Math.floor(E.norm(NAT[id][zod]) / 30) === s);
  const W = 520, H = 640, cx = W / 2, top = 70, bot = H - 60, step = (bot - top) / 6, yOf = i => bot - i * step;
  let s = `<svg viewBox="0 0 ${W} ${H}" class="jysvg" role="img" aria-label="The chakras along the spine, with the Moon's and Sun's serpents" text-anchor="middle">`;
  s += `<line x1="${cx}" y1="${top - 30}" x2="${cx}" y2="${bot + 25}" stroke="var(--gold)" stroke-width="5" stroke-linecap="round" opacity=".85"/>`;
  const amp = 46, path = side => { let d = `M ${cx} ${bot + 25}`; for (let i = 0; i < 6; i++) { const y0 = i === 0 ? bot + 25 : yOf(i), y1 = yOf(i + 1 > 5 ? 5 : i + 1), sgn = (i % 2 === 0 ? 1 : -1) * side; if (i === 5) break; d += ` C ${cx + sgn * amp * 1.6} ${y0 - (y0 - y1) * .25}, ${cx + sgn * amp * 1.6} ${y1 + (y0 - y1) * .25}, ${cx} ${y1}`; } return d; };
  s += `<path d="${path(-1)}" fill="none" stroke="var(--blue)" stroke-width="3" opacity=".8"/><path d="${path(1)}" fill="none" stroke="var(--rose)" stroke-width="3" opacity=".8"/>`;
  s += `<text x="${cx - 150}" y="${bot + 40}" class="jytiny" fill="var(--blue)">IDA · the Moon's serpent (left)</text><text x="${cx + 150}" y="${bot + 40}" class="jytiny" fill="var(--rose)">PINGALA · the Sun's serpent (right)</text>`;
  BODY_CHAKRAS.forEach((c, i) => {
    const y = i === 6 ? top - 30 : yOf(i), pl = map.planets[i];
    s += `<circle cx="${cx}" cy="${y}" r="${i === 6 ? 20 : 15}" fill="var(--panel)" stroke="var(--gold)" stroke-width="2"/><text x="${cx}" y="${y + 4}" class="jysmall">${c.bija || '∞'}</text>`;
    s += `<text x="${cx}" y="${y - (i === 6 ? 26 : 22)}" class="jytiny" fill="var(--gold)" style="paint-order:stroke;stroke:var(--panel);stroke-width:5px;stroke-linejoin:round">${c.n.toUpperCase()}${pl.length ? ' · ' + pl.map(id => JY_SHORT[id]).join(' ') : ''}</text>`;
    if (c.ida != null) {
      const L = inSign(c.ida), R = inSign(c.ping);
      s += `<text x="${cx - 70}" y="${y + 4}" class="jysmall" text-anchor="end">${SG[c.ida]}︎ ${SIGNS[c.ida].slice(0, 3)}</text><text x="${cx - 150}" y="${y + 4}" class="jysmall natc" text-anchor="end">${L.map(id => JY_SHORT[id] || GLYPH[id]).join(' ')}</text>`;
      s += `<text x="${cx + 70}" y="${y + 4}" class="jysmall" text-anchor="start">${SG[c.ping]}︎ ${SIGNS[c.ping].slice(0, 3)}</text><text x="${cx + 150}" y="${y + 4}" class="jysmall natc" text-anchor="start">${R.map(id => JY_SHORT[id] || GLYPH[id]).join(' ')}</text>`;
    }
  });
  s += `</svg>`;
  let h = `<p class="lead">The spine is the wand. Up it climb two serpents: Ida, the Moon's, on the left, and Pingala, the Sun's, on the right, crossing at each chakra until they meet at Ajna, between the brows. Each lower chakra holds the two signs of one planet, its lunar sign on Ida and its solar sign on Pingala; the birth planets are written beside the signs they occupy.</p>`;
  h += ylToggles() + v5Chips('chZod', [['sid', 'Sidereal signs'], ['trop', 'Tropical signs']], 'Signs') + v5Chips('chMap', Object.entries(CHAKRA_MAPS).map(([k, v]) => [k, v.label]), 'Planet mapping');
  h += s; // phoneDiagrams() adds the sideways scroll and sizes the labels; it skips a diagram that is already wrapped
  h += table(['Chakra', 'Yogini, bija, petals', 'Ida (Moon) side', 'Pingala (Sun) side', 'Planet (this mapping)'], BODY_CHAKRAS.map((c, i) => tr([`<strong>${c.n}</strong><br><span class="tiny">${c.sk}; ${c.el}</span>`, `${c.yogini}${c.bija ? `, ${c.bija}` : ''}, ${c.petals}`, c.ida == null ? '—' : `${SIGNS[c.ida]}: ${inSign(c.ida).map(nm).join(', ') || '—'}`, c.ping == null ? '—' : `${SIGNS[c.ping]}: ${inSign(c.ping).map(nm).join(', ') || '—'}`, map.planets[i].length ? map.planets[i].map(id => `${esc(nm(id))} in ${SIGNS[Math.floor(E.norm(NAT[id][zod]) / 30)]}`).join('; ') : '—'])));
  const tally = BODY_CHAKRAS.map((c, i) => [c.n, c.ida == null ? 0 : inSign(c.ida).length + inSign(c.ping).length]).filter(x => x[1]);
  if (tally.length) { const mx = Math.max(...tally.map(x => x[1])); h += `<p class="small">Most birth planets gather at <strong>${andList(tally.filter(x => x[1] === mx).map(x => x[0]))}</strong> (${mx}).</p>`; }
  h += GUESS_S('chakras', `This tool's interpretation, built from the page's serpent: the Moon's serpent is Ida and the Sun's is Pingala, the spine their wand. ¶Signs and chakras¶The signs follow the old split of the zodiac into a solar half (Leo to Capricorn, on Pingala) and a lunar half (Cancer back to Aquarius, on Ida), so each chakra holds the two signs of one planet. Yoginis, bijas and petals are those of the Shat-chakra-nirupana. ¶Planets and points¶Planet mapping is one option among the modern ones${map.src ? `: here, ${map.src}` : ''}; the chakra texts themselves assign no planets. Counted points follow the Include switches above.`);
  return box('Body chakras: the serpents on the wand', h);
}
YL_SUBS.push(['chakras', 'Body chakras']);
