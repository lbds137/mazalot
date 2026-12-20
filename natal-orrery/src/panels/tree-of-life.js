// ---------- Qliphothic Tree: the averse spheres, from the standard planet-to-sphere correspondences ----------
// [sephira, qlipha (common spelling, variant), planet id or null, classical sphere, x, y]
const QLIPH = [
  ['Kether', 'Thaumiel', 'neptune', 'Primum Mobile', 150, 34],
  ['Chokmah', 'Ghagiel (Chaigidel)', 'uranus', 'the zodiac (fixed stars)', 262, 98],
  ['Binah', 'Satariel', 'saturn', 'Saturn', 38, 98],
  ['Daath', '(the hidden gate)', 'pluto', '(no classical sphere)', 150, 160],
  ['Chesed', "Gha'agsheblah (Gamchicoth)", 'jupiter', 'Jupiter', 262, 222],
  ['Geburah', 'Golachab', 'mars', 'Mars', 38, 222],
  ['Tiphareth', 'Thagirion', 'sun', 'the Sun', 150, 284],
  ['Netzach', "A'arab Zaraq", 'venus', 'Venus', 262, 346],
  ['Hod', 'Samael', 'mercury', 'Mercury', 38, 346],
  ['Yesod', 'Gamaliel', 'moon', 'the Moon', 150, 408],
  ['Malkuth', 'Nahemoth (Lilith)', 'asc', 'the Earth (the elements)', 150, 490]
];
// the 22 paths by sphere index (Daath, index 3, has none)
const QL_PATHS = [[0, 1], [0, 2], [0, 6], [1, 2], [1, 6], [1, 4], [2, 6], [2, 5], [4, 5], [4, 6], [4, 7], [5, 6], [5, 8], [6, 7], [6, 9], [6, 8], [7, 8], [7, 9], [7, 10], [8, 9], [8, 10], [9, 10]];
const QL_OUTER = ['neptune', 'uranus', 'pluto'];
const SEPH_MEAN = ['the Crown', 'Wisdom', 'Understanding', 'Knowledge', 'Mercy', 'Severity', 'Beauty', 'Victory', 'Splendour', 'Foundation', 'the Kingdom'];
function qlOn(q) { const id = q[2]; if (!id || !NAT[id]) return null; if (QL_OUTER.includes(id) && !S.yOuter) return null; if (id === 'asc' && tu()) return null; return id; }
function qlCond(id) {
  if (id === 'asc') return '';
  const s = Math.floor(NAT[id].trop / 30), d = dignity(id, s);
  return [d === 'debilitated' ? 'in fall' : d, RULER[(s + 6) % 12] === id ? 'in detriment' : '', NAT[id].retro ? 'retrograde' : ''].filter(Boolean).join(', ');
}
function qliphPane() {
  const qm = TM.tree === 'qliph', lab = (q, i) => qm ? (i === 3 ? 'Daath' : q[1].split(' (')[0]) : q[0];
  const on = QLIPH.map(qlOn), col = { Conjunction: 'var(--gold)', Opposition: 'var(--rose)', Square: 'var(--rose)', Trine: 'var(--blue)', Sextile: 'var(--teal)' };
  const aspBetween = (i, j) => on[i] && on[j] ? NATAL_ASPECTS.find(a => (a.p1 === on[i] && a.p2 === on[j]) || (a.p1 === on[j] && a.p2 === on[i])) : null;
  let svg = `<svg viewBox="-36 4 372 536" class="jysvg" role="img" aria-label="Qliphothic Tree with the birth planets in their spheres" style="max-width:420px;display:block;margin:0 auto">`;
  const pathKey = new Set(QL_PATHS.map(([i, j]) => i + '-' + j));
  QL_PATHS.forEach(([i, j]) => { const a = aspBetween(i, j), A = QLIPH[i], B = QLIPH[j]; svg += `<line x1="${A[4]}" y1="${A[5]}" x2="${B[4]}" y2="${B[5]}" stroke="${a ? col[a.type] : 'var(--line2)'}" stroke-width="${a ? 2.4 : 1.2}" opacity="${a ? .9 : .7}"><title>${esc(`${lab(A, i)} – ${lab(B, j)}${a ? `: ${nm(on[i])} ${a.type.toLowerCase()} ${nm(on[j])} (${a.orb})` : ''}`)}</title></line>`; });
  // aspects between spheres that no path joins
  const extra = [];
  for (let i = 0; i < QLIPH.length; i++) for (let j = i + 1; j < QLIPH.length; j++) { if (pathKey.has(i + '-' + j)) continue; const a = aspBetween(i, j); if (a) { extra.push([i, j, a]); const A = QLIPH[i], B = QLIPH[j]; svg += `<line x1="${A[4]}" y1="${A[5]}" x2="${B[4]}" y2="${B[5]}" stroke="${col[a.type]}" stroke-width="1.2" stroke-dasharray="3 4" opacity=".75"><title>${esc(`${nm(on[i])} ${a.type.toLowerCase()} ${nm(on[j])} (${a.orb}), no path between these spheres`)}</title></line>`; } }
  QLIPH.forEach((q, i) => {
    const id = on[i], [x, y] = [q[4], q[5]], daath = i === 3;
    svg += `<g><title>${esc(`${qm ? `${q[1]}, the averse of ${q[0]}` : `${q[0]}, ${SEPH_MEAN[i]}`}${id ? `: ${nm(id)} in ${SIGNS[Math.floor(NAT[id].trop / 30)]}` : ''}`)}</title><circle cx="${x}" cy="${y}" r="18" fill="var(--panel2)" stroke="${id ? 'var(--violet)' : 'var(--line2)'}" stroke-width="${id ? 1.8 : 1}" ${daath ? 'stroke-dasharray="3 3"' : ''}/>`;
    svg += `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" style="font-size:19px" fill="${id ? 'var(--text)' : 'var(--faint)'}">${id ? (id === 'asc' ? '⊕' : GLYPH[id]) : '·'}</text>`;
    svg += `<text x="${x}" y="${y + 29}" text-anchor="middle" font-size="9" font-family="var(--mono)" fill="var(--muted)">${esc(lab(q, i))}</text></g>`;
  });
  // the Black Moon: an extension, drawn beside its sphere; it never changes the planets in the spheres or the path colours
  const bmOn = S.yLilith && NAT.lilith_mean, bmI = TM.bmSphere === 'malkuth' ? 10 : 9;
  if (bmOn) { const [x, y] = [QLIPH[bmI][4] + 26, QLIPH[bmI][5] - 14]; svg += `<g><title>${esc(`Black Moon (extension) in ${lab(QLIPH[bmI], bmI)}: mean ${posShort(NAT.lilith_mean.trop)}`)}</title><line x1="${x}" y1="${y}" x2="${x - 13}" y2="${y + 8}" stroke="var(--rose)" stroke-width="1"/><circle cx="${x}" cy="${y}" r="10" fill="var(--panel2)" stroke="var(--rose)" stroke-width="1.4"/><text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" style="font-size:12px" fill="var(--rose)">⚸</text></g>`; }
  svg += '</svg>';
  let h = `<div class="subnav" role="group" aria-label="Tree">${tmChips('tree', [['seph', 'Sephiroth'], ['qliph', 'Qliphoth']])}<span style="width:12px"></span><button type="button" class="chip ${S.yOuter ? 'on' : ''}" data-ytog="outer" aria-pressed="${!!S.yOuter}">Include outer planets</button><button type="button" class="chip ${S.yLilith ? 'on' : ''}" data-ytog="lilith" aria-pressed="${!!S.yLilith}">Include Black Moon</button>${S.yLilith ? `<span class="tiny" style="align-self:center;margin-left:8px">Black Moon in:</span>${tmChips('bmSphere', [['yesod', qm ? 'Gamaliel' : 'Yesod'], ['malkuth', qm ? 'Nahemoth' : 'Malkuth']])}` : ''}</div>`;
  h += `<p class="lead">${qm ? 'The ten averse spheres (qliphoth) behind the sephiroth' : 'The ten sephiroth and Daath on the Tree of Life'}, with each birth planet in the sphere of its planet. Coloured paths join spheres whose planets are in aspect; dashed lines join aspected spheres that no path connects.</p>` + svg;
  h += table(['Sphere', qm ? 'Qlipha' : 'Meaning', 'Planet', 'Placement', 'Condition'], QLIPH.map((q, i) => { const id = on[i]; return tr([q[0], esc(qm ? q[1] : SEPH_MEAN[i]), id ? glyphHTML(id) + ' ' + esc(id === 'asc' ? 'Ascendant (for the Earth)' : nm(id)) : `<span class="muted">${esc(q[3])}${QL_OUTER.includes(q[2]) && !S.yOuter ? '; outer planet hidden' : ''}${q[2] === 'asc' && tu() ? '; needs the birth time' : ''}</span>`, id ? `${posShort(NAT[id].trop)}${tu() ? '' : `, house ${NAT[id].placH}`}` : '', id ? esc(qlCond(id)) : '']); }));
  if (bmOn) {
    const L3 = [['mean', 'lilith_mean'], ['interpolated', 'lilith_interp'], ['true', 'lilith_true']].filter(([, id]) => NAT[id]).map(([n, id]) => `${n} ${posShort(NAT[id].trop)}`);
    const bmA = NATAL_ASPECTS.filter(a => [a.p1, a.p2].includes('lilith_mean') && on.includes(a.p1 === 'lilith_mean' ? a.p2 : a.p1)).map(a => `${a.glyph} ${esc(nm(a.p1 === 'lilith_mean' ? a.p2 : a.p1))} (${a.orb})`);
    h += `<h4>Black Moon (extension)</h4>` + ul([`<span class="g rose">⚸</span> In ${esc(lab(QLIPH[bmI], bmI))}${qm ? '' : ` (${SEPH_MEAN[bmI]})`}: ${L3.join(', ')}.`, bmA.length ? `Mean Black Moon aspects to planets on the tree: ${bmA.join('; ')}.` : 'The mean Black Moon makes no major aspect to a planet on the tree.']);
  }
  const asps = QL_PATHS.map(([i, j]) => [i, j, aspBetween(i, j)]).filter(x => x[2]).concat(extra);
  if (asps.length) h += `<h4>Aspects between the spheres</h4>` + ul(asps.map(([i, j, a]) => `${esc(lab(QLIPH[i], i))} – ${esc(lab(QLIPH[j], j))}: ${esc(nm(on[i]))} ${a.glyph} ${esc(nm(on[j]))} (${a.orb})${pathKey.has(i + '-' + j) ? '' : ', no path'}`));
  h += GUESS_S('tree', "Sphere-to-planet attributions follow the Golden Dawn and Crowley's Liber 777: Saturn to Binah, Jupiter to Chesed, Mars to Geburah, the Sun to Tiphareth, Venus to Netzach, Mercury to Hod, the Moon to Yesod; sephira meanings are the usual English renderings; qlipha names in common spellings, with variants in brackets (Liber 777 names the qlipha of Malkuth Lilith; the Golden Dawn lists Nahemoth). The outer planets follow a modern convention (Neptune to Kether, Uranus to Chokmah, Pluto to Daath); other modern authors give Pluto to Kether and Neptune to Chokmah. Daath has no qlipha of its own in Liber 777 and no paths. The Ascendant stands for the Earth in Malkuth. Signs, houses, dignities and aspects are tropical, as on the natal wheel. The tree is drawn the right way up; many qliphothic diagrams invert it. The Black Moon is an extension, not one of the standard attributions: in Gamaliel (Yesod) by default, since the lunar apogee is a point of the Moon's own orbit and modern qliphothic writing in Kenneth Grant's line seats Lilith in Gamaliel; in Nahemoth (Malkuth) as the alternative, after Liber 777, which lists Lilith under Malkuth. It never changes the planets in the spheres or the path colours.");
  return box(qm ? 'Qliphothic Tree' : 'Tree of Life', h);
}

