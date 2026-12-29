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
// The letters: [letter, name, what Sefer Yetzirah counts it as, sign (0 to 11) of a simple letter, or the Golden Dawn's element or planet, the Golden Dawn's trump]
const TREE_LETTERS = [['א', 'Aleph', 'mother', 'Air', 'The Fool'], ['ב', 'Beth', 'double', 'Mercury', 'The Magician'], ['ג', 'Gimel', 'double', 'the Moon', 'The High Priestess'], ['ד', 'Daleth', 'double', 'Venus', 'The Empress'], ['ה', 'Heh', 'simple', 0, 'The Emperor'], ['ו', 'Vav', 'simple', 1, 'The Hierophant'], ['ז', 'Zayin', 'simple', 2, 'The Lovers'], ['ח', 'Cheth', 'simple', 3, 'The Chariot'], ['ט', 'Teth', 'simple', 4, 'Strength'], ['י', 'Yod', 'simple', 5, 'The Hermit'], ['כ', 'Kaph', 'double', 'Jupiter', 'Wheel of Fortune'], ['ל', 'Lamed', 'simple', 6, 'Justice'], ['מ', 'Mem', 'mother', 'Water', 'The Hanged Man'], ['נ', 'Nun', 'simple', 7, 'Death'], ['ס', 'Samekh', 'simple', 8, 'Temperance'], ['ע', 'Ayin', 'simple', 9, 'The Devil'], ['פ', 'Peh', 'double', 'Mars', 'The Tower'], ['צ', 'Tzaddi', 'simple', 10, 'The Star'], ['ק', 'Qoph', 'simple', 11, 'The Moon'], ['ר', 'Resh', 'double', 'the Sun', 'The Sun'], ['ש', 'Shin', 'mother', 'Fire', 'Judgement'], ['ת', 'Tav', 'double', 'Saturn', 'The World']];
// where each letter stands, in the order of TREE_LETTERS: the Golden Dawn's tree, Isaac Luria's, which joins Chokmah to Geburah and Binah to Chesed and leaves Malkuth one path, and the Vilna Gaon's, which joins Yesod to Chesed and Geburah
const TREE_LAYOUT = {
  golden: [[0, 1], [0, 2], [0, 6], [1, 2], [1, 6], [1, 4], [2, 6], [2, 5], [4, 5], [4, 6], [4, 7], [5, 6], [5, 8], [6, 7], [6, 9], [6, 8], [7, 8], [7, 9], [7, 10], [8, 9], [8, 10], [9, 10]],
  lurianic: [[4, 5], [1, 4], [2, 5], [0, 6], [0, 1], [0, 2], [1, 5], [4, 6], [6, 8], [6, 7], [4, 7], [8, 9], [7, 8], [7, 9], [1, 6], [2, 6], [5, 8], [5, 6], [2, 4], [6, 9], [1, 2], [9, 10]],
  gaon: [[4, 5], [0, 6], [1, 4], [2, 5], [0, 1], [0, 2], [1, 6], [2, 6], [4, 6], [5, 6], [4, 7], [4, 9], [7, 8], [5, 9], [7, 9], [8, 9], [5, 8], [7, 10], [8, 10], [6, 9], [1, 2], [9, 10]]
};
// the height of each sphere where a layout moves them: the Vilna Gaon sets Tiphareth over Chesed and Geburah, and Yesod over Netzach and Hod
const TREE_Y = { gaon: [34, 84, 84, 122, 274, 274, 196, 424, 424, 352, 490] };
// how far along its path a letter is drawn, where the middle is taken by a crossing, a name or Daath
const TREE_LETTER_AT = { golden: { 2: .7, 3: .35, 8: .35, 14: .7, 16: .35 }, lurianic: { 0: .35, 3: .7, 6: .25, 12: .35, 18: .25, 19: .7, 20: .35 }, gaon: { 0: .35, 1: .8, 12: .35, 19: .68, 20: .35, 21: .72 } };
// the Hebrew names take two lines, so these letters stand elsewhere beside them
const TREE_LETTER_AT_HEB = { golden: { 2: .25, 21: .7 }, lurianic: { 3: .25, 21: .7 }, gaon: { 1: .4 } };
// the table of paths stays open or shut as the reader left it: every press redraws the page
let TREE_PATHS_OPEN = false;
document.addEventListener('toggle', ev => { if (ev.target.id === 'treepaths') TREE_PATHS_OPEN = ev.target.open; }, true);
const QL_OUTER = ['neptune', 'uranus', 'pluto'];
const SEPH_MEAN = ['the Crown', 'Wisdom', 'Understanding', 'Knowledge', 'Mercy', 'Severity', 'Beauty', 'Victory', 'Splendour', 'Foundation', 'the Kingdom'];
// The Hebrew names, by the same eleven places as QLIPH: [Hebrew, romanized]. The words' vowels are the dictionary ones.
const SEPH_HEB = [['כתר', 'Keter'], ['חכמה', 'Ḥokhmah'], ['בינה', 'Binah'], ['דעת', 'Daʿat'], ['חסד', 'Ḥesed'], ['גבורה', 'Gevurah'], ['תפארת', 'Tifʾeret'], ['נצח', 'Netzaḥ'], ['הוד', 'Hod'], ['יסוד', 'Yesod'], ['מלכות', 'Malkhut']];
// Moses of Burgos's ten, by his own numbering; he has none for Daʿat. [Hebrew, romanized, what he plays on, vowels known elsewhere]
const QLIPH_HEB = [['תאומיאל', 'Taʾumiel', 'twins', false], ['עוגיאל', 'ʿOgiel', 'encircled', false], ['סתריאל', 'Satriel', 'concealment', false], ['דעת', 'Daʿat', '', true], ['געשכלה', 'Gaʿashekhlah', 'quaking, like a volcano', false], ['גולהב', 'Golahab', 'a body of flame', false], ['תגירירון', 'Tagiriron', 'quarrel', false], ['ערב זרק', 'ʿOrev Zaraq', 'the raven that casts out its young', false], ['סמאל', 'Samael', 'poison of God', true], ['גמליאל', 'Gamliel', 'recompense', true], ['לילית', 'Lilith', 'night; wailing', true]];
const treeHeb = () => TM.treeNames === 'hebrew';
// a sphere's name (i: its place in QLIPH, qm: the qelipah's) as plain text, for the tree, the tooltips and the lists
const treeName = (i, qm) => treeHeb() ? (qm ? QLIPH_HEB : SEPH_HEB)[i][1] : !qm ? QLIPH[i][0] : i === 3 ? 'Daath' : QLIPH[i][1].split(' (')[0];
const hebHTML = s => `<bdi lang="he" class="heb">${esc(s)}</bdi>`;
// a table cell: the Hebrew, its romanized form and the common name it stands for
function treeCell(i, qm) {
  if (!treeHeb()) return esc(QLIPH[i][qm ? 1 : 0]);
  if (qm && i === 3) return '(none in this list)';
  const [heb, rom, sense, known] = (qm ? QLIPH_HEB : SEPH_HEB)[i], common = QLIPH[i][qm ? 1 : 0];
  return `${hebHTML(heb)} ${esc(rom)}${sense ? `, <q>${esc(sense)}</q>` : ''}${known === false ? ' <span class="tiny">(vowels uncertain)</span>' : ''}${common === rom ? '' : `<br><span class="tiny">commonly ${esc(common)}</span>`}`;
}
function qlOn(q) { const id = q[2]; if (!id || !NAT[id]) return null; if (QL_OUTER.includes(id) && !S.yOuter) return null; if (id === 'asc' && tu()) return null; return id; }
function qlCond(id) {
  if (id === 'asc') return '';
  const s = Math.floor(NAT[id].trop / 30), d = dignity(id, s);
  return [d === 'debilitated' ? 'in fall' : d, RULER[(s + 6) % 12] === id ? 'in detriment' : '', NAT[id].retro ? 'retrograde' : ''].filter(Boolean).join(', ');
}
// a path lit by sign is a double line: a gap down its middle, so that it can be told apart without its colour
const treeGap = (x1, y1, x2, y2, cls) => `<line${cls ? ` class="${cls}"` : ''} x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--panel2)" stroke-width="1.6" pointer-events="none"/>`;
const treeKey = (byAsp, bySign) => { const ln = (c, w, d, t, two) => `<span style="display:inline-flex;align-items:center;gap:6px"><svg width="26" height="8" aria-hidden="true"><line x1="0" y1="4" x2="26" y2="4" stroke="${c}" stroke-width="${w}"${d ? ' stroke-dasharray="3 4"' : ''}/>${two ? treeGap(0, 4, 26, 4) : ''}</svg>${t}</span>`; return `<div class="tiny" style="display:flex;flex-wrap:wrap;gap:4px 14px;justify-content:center;margin:6px 0 10px" role="note" aria-label="Key to the lines">${byAsp ? ln('var(--muted)', 2.4, 0, 'solid: an aspect along a path') + ln('var(--muted)', 1.2, 1, 'dashed: an aspect with no path') : ''}${ln('var(--line2)', 1.2, 0, bySign ? 'faint: a path that is not lit' : 'faint: a path with no aspect')}${byAsp ? ['Conjunction', 'Sextile', 'Square', 'Trine', 'Opposition'].map(t => ln(ASP_COLOR[t], 2.4, 0, t.toLowerCase())).join('') : ''}${bySign ? ln('var(--violet)', 4.6, 0, byAsp ? 'double line: lit by sign, violet where there is no aspect' : 'double line: a planet or the Ascendant in the sign', true) : ''}</div>`; };
// the partner's tree beside this one: the same drawing, run on the partner's points
let TREE_BARE = false;
// Draws the partner's tree by lending the page their chart for one call. Nothing qliphPane() calls may use jyMemo: its key would mix the two charts.
function partnerTreeSVG() {
  const PB = partnerBundle(); if (!PB) return ''; const keep = [CUR, NAT, NATAL_ASPECTS];
  try { TREE_BARE = true; CUR = PB.rec; NAT = PB.nat; NATAL_ASPECTS = buildAspects(); const m = qliphPane().match(/<svg viewBox="-36[\s\S]*?<\/svg>/); return m ? m[0] : ''; }
  finally { [CUR, NAT, NATAL_ASPECTS] = keep; TREE_BARE = false; }
}
const treeAnd = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
// The way through the lit paths from one sphere: { sphere: [the sphere before it, the path's letter] }, by the fewest steps, and by the middle pillar where two ways are as short
function treeReach(lit, from = 10) {
  const seen = { [from]: null }, line = [from], mid = p => [p.i, p.j].filter(i => QLIPH[i][4] === 150).length;
  const near = lit.slice().sort((p, q) => mid(q) - mid(p));
  for (const at of line) for (const p of near) { const to = p.i === at ? p.j : p.j === at ? p.i : null; if (to !== null && !(to in seen)) { seen[to] = [at, p]; line.push(to); } }
  return seen;
}
// Why nothing could light a path out of Malkuth or into Kether as things are set: the layout's letters there have no sign, or nothing stands in the sphere to be in aspect
function treeShut(paths, name, byAsp, bySign) {
  return [10, 0].flatMap(t => {
    const own = paths.filter(p => p.i === t || p.j === t), signed = p => TREE_LETTERS[p.n][2] === 'simple', far = t ? 'a path out of it' : 'a path to it';
    if (own.some(p => (bySign && signed(p)) || (byAsp && p.a && p.b))) return [];
    const at = esc(name(t)), letters = own.map(p => TREE_LETTERS[p.n][1]), L = [];
    if (bySign && !own.some(signed)) L.push(`In this layout ${at}'s ${own.length === 1 ? `only path is ${letters[0]}, which has no sign` : `paths are ${treeAnd(letters)}, none with a sign`}, so signs alone never light ${t && own.length === 1 ? 'it' : far}.`); // "it" after a single path is that path
    if (byAsp && !qlOn(QLIPH[t])) L.push(`Nothing stands in ${at} ${t ? 'without a birth time' : 'while the outer planets are left out'}, so aspects cannot light ${far}.`);
    return L;
  });
}
// In words: the pieces the lit paths make, and how far they lead up from Malkuth. paths: [{ i, j, n (letter), asp, held }]; more: further lines for the list
function treeRoadHTML(paths, name, more) {
  const lit = paths.filter(p => p.lit), left = new Set(QLIPH.map((q, i) => i).filter(i => i !== 3)), parts = [];
  while (left.size) { const part = Object.keys(treeReach(lit, [...left][0])).map(Number).sort((a, b) => a - b); part.forEach(i => left.delete(i)); parts.push(part); }
  const joined = parts.filter(p => p.length > 1), alone = parts.filter(p => p.length === 1).map(p => p[0]), up = treeReach(lit), names = a => esc(treeAnd(a.map(name)));
  const L = [`${lit.length} of the 22 paths ${lit.length === 1 ? 'is' : 'are'} lit.`];
  if (joined.length === 1 && !alone.length) L.push('They join all ten spheres in one piece.');
  else if (joined.length) L.push(`They join ${joined.map(names).join('; and, apart from these, ')}.${alone.length ? ` ${names(alone)} ${alone.length === 1 ? 'has' : 'have'} no lit path.` : ''}`);
  // the steps from Malkuth to a sphere, each with the letter of its path and what lights it
  const way = to => { const w = []; for (let at = to; up[at]; at = up[at][0]) w.unshift([at, up[at][1]]); return w.map(([at, p]) => `${esc(name(at))} by ${TREE_LETTERS[p.n][1]} (${treeWhy(p)})`).join(', then '); };
  const cross = lit.filter(p => (p.i < 7) !== (p.j < 7)), tops = 0 in up ? [0] : [1, 2].filter(i => i in up);
  L.push(cross.length ? `Lit between the lower four spheres and the rest: ${cross.map(p => `${TREE_LETTERS[p.n][1]}, ${esc(name(p.i))} to ${esc(name(p.j))} (${treeWhy(p)})`).join('; ')}.` : 'No lit path joins the lower four spheres to the rest.');
  if (tops.length) tops.forEach(t => L.push(`From ${esc(name(10))} a shortest way to ${esc(name(t))}: ${way(t)}.`));
  else { const far = Object.keys(up).map(Number).filter(i => i !== 10); L.push(far.length ? `From ${esc(name(10))} the lit paths lead to ${names(far)}, and no further.` : `No lit path leaves ${esc(name(10))}.`); }
  return `<div id="treeroad"><h4>The way through the lit paths</h4>${ul(L.concat(more))}</div>`;
}
// what lights a path, in words
const treeWhy = p => [p.asp ? `${esc(nm(p.a))} ${p.asp.type.toLowerCase()} ${esc(nm(p.b))}` : '', p.held.length ? `${esc(treeAnd(p.held.map(nm)))} in ${SIGNS[TREE_LETTERS[p.n][3]]}` : ''].filter(Boolean).join('; ');
const treePairHTML = svg => `<div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center">${[[svg, chartName(CUR, 'This chart')], [partnerTreeSVG(), chartName(partnerPick(), 'Partner')]].map(([x, n]) => `<figure style="flex:1 1 260px;margin:0;max-width:420px">${x}<figcaption class="small" style="text-align:center">${esc(n)}</figcaption></figure>`).join('')}</div>`;
function qliphPane() {
  const qm = TM.tree === 'qliph', heb = treeHeb(), lab = (q, i) => treeName(i, qm);
  const halo = w => `stroke="var(--panel2)" stroke-width="${w}" stroke-linejoin="round" paint-order="stroke"`; // keeps a name readable where a line runs behind it; wider for the Hebrew, where a line under a yud would read as a vav
  const layout = TREE_LAYOUT[TM.treeLayout] ? TM.treeLayout : 'golden', at = i => ({ x: QLIPH[i][4], y: (TREE_Y[layout] || [])[i] || QLIPH[i][5] });
  const on = QLIPH.map(qlOn);
  const aspBetween = (i, j) => on[i] && on[j] ? NATAL_ASPECTS.find(a => (a.p1 === on[i] && a.p2 === on[j]) || (a.p1 === on[j] && a.p2 === on[i])) : null;
  let svg = `<svg viewBox="-36 4 372 536" class="jysvg" role="img" aria-label="${qm ? (heb ? 'Tree of the Qelipot' : 'Qliphothic Tree') : 'Tree of Life'} with the birth planets in their spheres" style="max-width:420px;display:block;margin:0 auto">`;
  // which paths are lit: by an aspect between the planets at their ends, by a planet of the tree in the sign of their letter, or by either
  const gd = layout === 'golden', byAsp = TM.treeLight !== 'sign', bySign = TM.treeLight === 'sign' || TM.treeLight === 'both';
  const inSign = s => on.filter(id => id && Math.floor(NAT[id].trop / 30) === s);
  const paths = TREE_LAYOUT[layout].map(([i, j], n) => { const asp = byAsp ? aspBetween(i, j) : null, held = bySign && TREE_LETTERS[n][2] === 'simple' ? inSign(TREE_LETTERS[n][3]) : []; return { i, j, n, asp, held, a: on[i], b: on[j], lit: !!(asp || held.length) }; });
  const pathKey = new Set(paths.map(p => p.i + '-' + p.j));
  paths.forEach(p => { const a = p.asp, A = at(p.i), B = at(p.j); svg += `<line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="${a ? ASP_COLOR[a.type] : p.lit ? 'var(--violet)' : 'var(--line2)'}" stroke-width="${p.held.length ? 4.6 : p.lit ? 2.4 : 1.2}" opacity="${p.lit ? .9 : .7}"><title>${esc(`${lab(QLIPH[p.i], p.i)} – ${lab(QLIPH[p.j], p.j)}, ${TREE_LETTERS[p.n][1]}${a ? `: ${nm(on[p.i])} ${a.type.toLowerCase()} ${nm(on[p.j])} (${a.orb})` : ''}${p.held.length ? `: ${treeAnd(p.held.map(nm))} in ${SIGNS[TREE_LETTERS[p.n][3]]}` : ''}`)}</title></line>${p.held.length ? treeGap(A.x, A.y, B.x, B.y, 'treesign') : ''}`; });
  // aspects between spheres that no path joins
  const extra = [];
  for (let i = 0; i < QLIPH.length; i++) for (let j = i + 1; j < QLIPH.length; j++) { if (!byAsp || pathKey.has(i + '-' + j)) continue; const a = aspBetween(i, j); if (a) { extra.push([i, j, a]); const A = at(i), B = at(j); svg += `<line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="${ASP_COLOR[a.type]}" stroke-width="1.2" stroke-dasharray="3 4" opacity=".75"><title>${esc(`${nm(on[i])} ${a.type.toLowerCase()} ${nm(on[j])} (${a.orb}), no path between these spheres`)}</title></line>`; } }
  // the letters on their paths, set off the middle where two paths cross
  const spot = { ...TREE_LETTER_AT[layout], ...(heb ? TREE_LETTER_AT_HEB[layout] : {}) };
  if (TM.treeLetters) paths.forEach(p => { const A = at(p.i), B = at(p.j), t = spot[p.n] || .5; svg += `<text x="${(A.x + (B.x - A.x) * t).toFixed(1)}" y="${(A.y + (B.y - A.y) * t).toFixed(1)}" text-anchor="middle" dominant-baseline="central" class="treeletter" style="font-size:15px" fill="${p.lit ? 'var(--text)' : 'var(--faint)'}" ${halo(6)}>${TREE_LETTERS[p.n][0]}</text>`; });
  QLIPH.forEach((q, i) => {
    const id = on[i], { x, y } = at(i), daath = i === 3;
    svg += `<g><title>${esc(`${!qm ? `${lab(q, i)}, ${SEPH_MEAN[i]}` : heb ? (daath ? lab(q, i) : `${lab(q, i)}, the averse of ${treeName(i, false)}`) : `${q[1]}, the averse of ${q[0]}`}${id ? `: ${nm(id)} in ${SIGNS[Math.floor(NAT[id].trop / 30)]}` : ''}`)}</title><circle cx="${x}" cy="${y}" r="18" fill="var(--panel2)" stroke="${id ? 'var(--violet)' : 'var(--line2)'}" stroke-width="${id ? 1.8 : 1}" ${daath ? 'stroke-dasharray="3 3"' : ''}/>`;
    svg += `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" style="font-size:19px">${id ? (id === 'asc' ? '⊕' : GLYPH[id]) : '·'}</text>`;
    if (heb) svg += `<text x="${x}" y="${y + 31}" text-anchor="middle" style="font-size:13px" lang="he" class="heb" ${halo(8)}>${esc((qm ? QLIPH_HEB : SEPH_HEB)[i][0])}</text>`;
    svg += `<text x="${x}" y="${y + (heb ? 43 : 29)}" text-anchor="middle" class="treename" font-family="var(--mono)" ${halo(5)}>${esc(lab(q, i))}</text></g>`;
  });
  // the Black Moon: an extension, drawn beside its sphere; it never changes the planets in the spheres or the path colours
  const bmOn = S.yLilith && NAT.lilith_mean, bmI = TM.bmSphere === 'malkuth' ? 10 : 9;
  if (bmOn) { const x = at(bmI).x + 26, y = at(bmI).y - 14; svg += `<g><title>${esc(`Black Moon (extension) in ${lab(QLIPH[bmI], bmI)}: mean ${posShort(NAT.lilith_mean.trop)}`)}</title><line x1="${x}" y1="${y}" x2="${x - 13}" y2="${y + 8}" stroke="var(--rose)" stroke-width="1"/><circle cx="${x}" cy="${y}" r="10" fill="var(--panel2)" stroke="var(--rose)" stroke-width="1.4"/><text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" style="font-size:12px" fill="var(--rose)">⚸</text></g>`; }
  svg += '</svg>';
  let h = `<div class="subnav" role="group" aria-label="Tree">${tmChips('tree', [['seph', heb ? 'Sefirot' : 'Sephiroth'], ['qliph', heb ? 'Qelipot' : 'Qliphoth']])}<span style="width:12px"></span><span class="tiny" style="align-self:center">Names:</span>${tmChips('treeNames', [['common', 'Common'], ['hebrew', 'Hebrew']])}<span style="width:12px"></span><button type="button" class="chip ${S.yOuter ? 'on' : ''}" data-ytog="outer" aria-pressed="${!!S.yOuter}">Include outer planets</button><button type="button" class="chip ${S.yLilith ? 'on' : ''}" data-ytog="lilith" aria-pressed="${!!S.yLilith}">Include Black Moon</button>${partnerPick() ? `<button type="button" id="treepair" class="chip ${TM.treePair ? 'on' : ''}" data-tmset="treePair:${TM.treePair ? 0 : 1}" aria-pressed="${!!TM.treePair}">Beside the partner's tree</button>` : ''}${S.yLilith ? `<span class="tiny" style="align-self:center;margin-left:8px">Black Moon in:</span>${tmChips('bmSphere', [9, 10].map(i => [i === 9 ? 'yesod' : 'malkuth', treeName(i, qm) + (heb && qm ? ` (${treeName(i, false)})` : '')]))}` : ''}</div>`;
  h += `<div class="subnav" role="group" aria-label="Paths"><span class="tiny" style="align-self:center">Light paths by:</span>${tmChips('treeLight', [['aspect', 'Aspects'], ['sign', 'Signs'], ['both', 'Both']])}<span style="width:12px"></span><span class="tiny" style="align-self:center">Letters:</span>${tmChips('treeLayout', [['golden', 'Golden Dawn'], ['lurianic', 'Lurianic'], ['gaon', 'Vilna Gaon']])}<button type="button" id="treeletters" class="chip ${TM.treeLetters ? 'on' : ''}" data-tmset="treeLetters:${TM.treeLetters ? 0 : 1}" aria-pressed="${!!TM.treeLetters}">Show on the paths</button></div>`;
  // without a birth time the Moon is that of noon, and it moves as much as 7.7 degrees in the twelve hours on either side
  // notes: the lines under the road, why nothing can light a path and what a noon Moon leaves open
  const notes = treeShut(paths, i => treeName(i, qm), byAsp, bySign), deg = bySign && tu() && on.includes('moon') ? NAT.moon.trop % 30 : 15;
  if (deg < 7.7 || deg > 22.3) { const s = Math.floor(NAT.moon.trop / 30); notes.push(`Without a birth time the Moon's sign is not certain: at noon it is near the edge of ${SIGNS[s]}. If it was in ${SIGNS[(s + (deg < 7.7 ? 11 : 1)) % 12]}, the paths lit by sign may differ.`); }
  h += `<p class="lead">${qm ?`The ten averse spheres (${heb ? 'qelipot) behind the sefirot' : 'qliphoth) behind the sephiroth'}` : `The ten ${heb ? 'sefirot and Daʿat' : 'sephiroth and Daath'} on the Tree of Life`}, with each birth planet in the sphere of its planet. ${byAsp ? 'Coloured paths join spheres whose planets are in aspect; dashed lines join aspected spheres that no path connects.' : ''}${bySign ? ` A double line is lit by sign: a planet of the tree, or the Ascendant, stands in the sign of its letter.${byAsp ? ' It is violet where there is no aspect.' : ''}` : ''}</p>` + (TREE_BARE ? svg : TM.treePair && partnerPick() ? treePairHTML(svg) : svg) + treeKey(byAsp, bySign) + treeRoadHTML(paths, i => treeName(i, qm), notes);
  h += table(['Sphere', qm ? (heb ? 'Qelipah' : 'Qlipha') : 'Meaning', 'Planet', 'Placement', 'Condition'], QLIPH.map((q, i) => { const id = on[i]; return tr([treeCell(i, false), qm ? treeCell(i, true) : esc(SEPH_MEAN[i]), id ? glyphHTML(id) + ' ' + esc(id === 'asc' ? 'Ascendant (for the Earth)' : nm(id)) : `<span class="muted">${esc(q[3])}${QL_OUTER.includes(q[2]) && !S.yOuter ? '; outer planet hidden' : ''}${q[2] === 'asc' && tu() ? '; needs the birth time' : ''}</span>`, id ? `${posShort(NAT[id].trop)}${tu() ? '' : `, house ${NAT[id].placH}`}` : '', id ? esc(qlCond(id)) : '']); }));
  if (bmOn) {
    const L3 = [['mean', 'lilith_mean'], ['interpolated', 'lilith_interp'], ['true', 'lilith_true']].filter(([, id]) => NAT[id]).map(([n, id]) => `${n} ${posShort(NAT[id].trop)}`);
    const bmA = NATAL_ASPECTS.filter(a => [a.p1, a.p2].includes('lilith_mean') && on.includes(a.p1 === 'lilith_mean' ? a.p2 : a.p1)).map(a => `${a.glyph} ${esc(nm(a.p1 === 'lilith_mean' ? a.p2 : a.p1))} (${a.orb})`);
    h += `<h4>Black Moon (extension)</h4>` + ul([`<span class="g rose">⚸</span> In ${esc(lab(QLIPH[bmI], bmI))}${qm ? '' : ` (${SEPH_MEAN[bmI]})`}: ${L3.join(', ')}.`, bmA.length ? `Mean Black Moon aspects to planets on the tree: ${bmA.join('; ')}.` : 'The mean Black Moon makes no major aspect to a planet on the tree.']);
  }
  const asps = paths.map(p => [p.i, p.j, p.asp]).filter(x => x[2]).concat(extra);
  if (asps.length) h += `<h4>Aspects between the spheres</h4>` + ul(asps.map(([i, j, a]) => `${esc(lab(QLIPH[i], i))} – ${esc(lab(QLIPH[j], j))}: ${esc(nm(on[i]))} ${a.glyph} ${esc(nm(on[j]))} (${a.orb})${pathKey.has(i + '-' + j) ? '' : ', no path'}`));
  const bmS = bmOn ? Math.floor(NAT.lilith_mean.trop / 30) : -1, bmP = paths.find(p => TREE_LETTERS[p.n][3] === bmS);
  h += `<details id="treepaths"${TREE_PATHS_OPEN ? ' open' : ''}><summary>The 22 paths and their letters</summary>${table(['Letter', 'Path', gd ? 'Stands for' : 'Kind', gd ? 'Trump' : 'Sign', 'Lit by'], paths.map(p => { const [ch, name, kind, val, trump] = TREE_LETTERS[p.n], sg = kind === 'simple' ? SIGNS[val] : ''; return tr([`${hebHTML(ch)} ${name}`, `${esc(lab(QLIPH[p.i], p.i))} – ${esc(lab(QLIPH[p.j], p.j))}`, gd ? sg || val : kind, gd ? trump : sg, p.lit ? treeWhy(p) : '']); }))}${bySign && bmP ? `<p class="small">The mean Black Moon stands in ${SIGNS[bmS]}, the sign of ${TREE_LETTERS[bmP.n][1]} (${esc(lab(QLIPH[bmP.i], bmP.i))} – ${esc(lab(QLIPH[bmP.j], bmP.j))}). As an extension it lights no path${bmP.lit ? '' : '; counted, it would light this one'}.</p>` : ''}</details>`;
  h += GUESS_S('tree', "Sphere-to-planet attributions follow the Golden Dawn and Crowley's Liber 777: Saturn to Binah, Jupiter to Chesed, Mars to Geburah, the Sun to Tiphareth, Venus to Netzach, Mercury to Hod, the Moon to Yesod; sephira meanings are the usual English renderings; qlipha names in common spellings, with variants in brackets (Liber 777 names the qlipha of Malkuth Lilith; the Golden Dawn lists Nahemoth). ¶Hebrew names¶The Hebrew names are a second set for the same places and move nothing: the sefirot in their dictionary spelling, and the qelipot as Moses of Burgos numbers them in the 13th century, the source behind most of the common forms. ¶Uncertain readings¶Only his consonants are certain: he wrote no vowels, so names marked uncertain are one possible reading. He sets the seventh, eighth and ninth against Yesod, Netzach and Hod rather than in the order drawn here, other early lists place some names elsewhere, and he has none for Daath. ¶Outer planets¶The outer planets follow a modern convention (Neptune to Kether, Uranus to Chokmah, Pluto to Daath); other modern authors give Pluto to Kether and Neptune to Chokmah. Daath has no qlipha of its own in Liber 777 and no paths. ¶Drawing the tree¶The Ascendant stands for the Earth in Malkuth. Signs, houses, dignities and aspects are tropical, as on the natal wheel. The tree is drawn the right way up; many qliphothic diagrams invert it. ¶Black Moon¶The Black Moon is an extension, not one of the standard attributions: in Gamaliel (Yesod) by default, since the lunar apogee is a point of the Moon's own orbit and modern qliphothic writing in Kenneth Grant's line seats Lilith in Gamaliel; in Nahemoth (Malkuth) as the alternative, after Liber 777, which lists Lilith under Malkuth. It never changes the planets in the spheres or the path colours. ¶Letters and signs¶Sefer Yetzirah gives a sign to each of the twelve simple letters and puts no letter on a tree; the layouts came later. The Golden Dawn layout is that of Liber 777, with Heh at Aries and Tzaddi at Aquarius; its elements, planets and trumps belong to it alone. ¶The two Jewish layouts¶Isaac Luria's tree and the Vilna Gaon's have the three mothers on the level lines, the seven doubles on the upright ones and the twelve simple letters on the slanting ones. The Gaon's sets Tiphareth above Chesed and Geburah, and Yesod above Netzach and Hod; where Daath stands on it is this tool's choice, to give Pluto a place. ¶Source of their letters¶Which letter goes on which line was checked against the diagrams in Aryeh Kaplan's Sefer Yetzirah: figure 4 (page 29) for Luria's tree and figure 5 (page 30) for the Gaon's. Luria's was also checked against a drawing published by Work of the Chariot (workofthechariot.com). The Gaon's rests on Kaplan alone.¶Lighting by sign¶A path of a simple letter is lit when a planet of this tree, or the Ascendant in Malkuth, stands in its tropical sign. Mothers and doubles have no sign and are lit by aspect only. ¶Reading the way up¶Lighting paths by sign is a modern practice, and reading the lit paths as a way up from Malkuth is this tool's own. Signs light about as many paths as aspects do. Even with both counted, many charts are not joined in one piece.");
  return box(qm ? (heb ? 'Tree of the Qelipot' : 'Qliphothic Tree') : 'Tree of Life', h);
}

