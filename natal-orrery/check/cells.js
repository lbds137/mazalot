// The points of a crowded cell in the South, East and North Indian charts: each stays inside its cell's outline, off the cell's labels
// and clear of the other points. Draws the charts with the page's own functions, on made-up points, and measures the picture. Plain node.
const fs = require('fs'), path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, '..', 'src', 'app', f), 'utf8');
const wheel = read('03-wheel-diamond-3d.js'), from = wheel.indexOf('function diamondSVG('), to = wheel.indexOf('\n}\n', from) + 3;
if (from < 0 || to < 3) throw new Error('diamondSVG not found in 03-wheel-diamond-3d.js');
// lagnaSign and noLagnaText ride along: chart-styles.js and diamondSVG call them, and the page defines them in 02-layers.js.
// Extract each by its first line and parse the cut so CRLF, trailing comments or a wrapped first line ending in '}' behave cleanly.
function cutOneLine(src, name) {
  const safe = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m = new RegExp(`^function ${safe}\\(`, 'm').exec(src);
  if (!m) throw new Error(`${name} not found in 02-layers.js`);
  const from = m.index, nl = src.indexOf('\n', from), line = (nl < 0 ? src.slice(from) : src.slice(from, nl)).replace(/\r$/, '');
  try { new Function(line); } catch (e) {
    throw new Error(`${name} in 02-layers.js must stay on one line: cells.js extracts it by its first line (${e.message})`, { cause: e });
  }
  return line;
}
const layers = read('02-layers.js'), lagnaFn = cutOneLine(layers, 'lagnaSign'), noLagnaFn = cutOneLine(layers, 'noLagnaText');
const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
const page = {
  E: { norm: v => ((v % 360) + 360) % 360 }, C: {}, S: { threads: {} }, V5: {}, SIGNS, SG: Array(12).fill('S'), ELEM: ['fire', 'earth', 'air', 'water'], GLYPH: {}, SUB: {}, THREADS: {}, SERP_DEFS: '',
  LAYERS: { sidereal: { label: 'Sidereal' }, d9: { label: 'D9', n: 9 } }, f1: v => v.toFixed(1), esc: String, nm: String, tu: () => false, posShort: () => "29°59' Sag", ptColor: () => 'red', ptLensTip: () => '', convAria: () => '',
  threadIds: () => ({ any: false, set: new Set(), on: [] })
};
const { signGridSVG, diamondSVG } = new Function(...Object.keys(page), lagnaFn + '\n' + noLagnaFn + '\n' + read('chart-styles.js') + wheel.slice(from, to) + 'return { signGridSVG, diamondSVG };')(...Object.values(page));

const attr = (tag, name) => (new RegExp(` ${name}="([^"]*)"`).exec(tag) || [])[1], num = (tag, name) => +attr(tag, name);
// distance from a point to a cell's outline, below 0 outside it
function edge([x, y], poly) {
  let inside = false, d = Infinity;
  poly.forEach(([ax, ay], i) => {
    const [bx, by] = poly[(i + 1) % poly.length], dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    d = Math.min(d, Math.hypot(x - ax - t * dx, y - ay - t * dy));
    if ((ay > y) !== (by > y) && x < dx * (y - ay) / dy + ax) inside = !inside;
  });
  return inside ? d : -d;
}
// what is wrong in a drawn chart, and the smallest scale of a point
function measure(svg) {
  const polys = [...svg.matchAll(/<polygon [^>]*>/g)].map(m => attr(m[0], 'points').split(' ').map(p => p.split(',').map(Number)));
  const points = [...svg.matchAll(/<g class="pt"([^>]*)>.*?(<circle class="hit"[^>]*>)/g)].map(m => {
    const [tx, ty, k] = (/translate\((\S+) (\S+)\) scale\((\S+)\)/.exec(m[1]) || [0, 0, 0, 1]).slice(1).map(Number); return { at: [num(m[2], 'cx') * k + tx, num(m[2], 'cy') * k + ty], r: num(m[2], 'r') * k, k };
  });
  const labels = [...svg.replace(/<g class="pt".*?<\/g>/g, '').matchAll(/(<text [^>]*>)([^<]*)</g)].map(([, tag, text]) => {
    const size = num(tag, 'font-size'), w = [...text.replace(/\ufe0e/g, '')].length * size * .6, x = num(tag, 'x') - (attr(tag, 'text-anchor') === 'middle' ? w / 2 : 0), central = attr(tag, 'dominant-baseline') === 'central';
    return { text, x, w, y: num(tag, 'y') - size * (central ? .4 : .75), h: size * .8 };
  });
  const wrong = new Set(), slack = .3; // the drawing rounds to a tenth
  points.forEach((p, i) => {
    if (Math.max(...polys.map(c => edge(p.at, c))) < p.r - slack) wrong.add('crosses its outline');
    for (const l of labels) if (Math.hypot(p.at[0] - Math.max(l.x, Math.min(p.at[0], l.x + l.w)), p.at[1] - Math.max(l.y, Math.min(p.at[1], l.y + l.h))) < p.r - slack) wrong.add(`covers "${l.text}"`);
    for (const o of points.slice(i + 1)) if (Math.hypot(p.at[0] - o.at[0], p.at[1] - o.at[1]) < p.r + o.r - slack) wrong.add('two points overlap');
  });
  return { n: points.length, wrong: [...wrong], k: Math.min(...points.map(p => p.k)) };
}

let failed = 0;
// Self-check cutOneLine against CRLF, trailing comments, EOF, line anchoring and a wrapped first line ending in '}'.
{
  const badCut = [];
  const eq = (label, got, want) => { if (got !== want) badCut.push(`${label}: got ${JSON.stringify(got)}`); };
  const throws = (label, fn, re, wantCause) => {
    try { fn(); badCut.push(`${label}: did not throw`); } catch (e) {
      if (!re.test(e.message)) badCut.push(`${label}: wrong message "${e.message}"`);
      if (wantCause && !(e.cause instanceof wantCause)) badCut.push(`${label}: missing ${wantCause.name} cause`);
    }
  };
  eq('LF', cutOneLine('function f() { return 1; }\n', 'f'), 'function f() { return 1; }');
  eq('CRLF', cutOneLine('function f() { return 1; }\r\n', 'f'), 'function f() { return 1; }');
  eq('trailing comment', cutOneLine('function f() { return 1; } // }\n', 'f'), 'function f() { return 1; } // }');
  eq('EOF', cutOneLine('function f() { return 1; }', 'f'), 'function f() { return 1; }');
  eq('line anchor', cutOneLine('// function f() {\n  function f() { return 0; }\nfunction f() { return 1; }\n', 'f'), 'function f() { return 1; }');
  eq('$ name', cutOneLine('function $f() { return 1; }\n', '$f'), 'function $f() { return 1; }');
  throws('wrapped }', () => cutOneLine('function f(x) { if (x) { return 1; }\n  return 2;\n}\n', 'f'), /must stay on one line/, SyntaxError);
  throws('missing', () => cutOneLine('// function f() {}\n', 'f'), /not found/);
  const ok = !badCut.length; if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} cutOneLine: handles LF, CRLF, trailing comments, EOF, line anchor and wrapped bodies${badCut.length ? ' — ' + badCut.join('; ') : ''}`);
}
const MOST = 18; // more than any chart puts in one sign
for (const [name, draw] of [['South Indian', L => signGridSVG(L, 'south')], ['East Indian', L => signGridSVG(L, 'east')], ['North Indian', diamondSVG]]) {
  const bad = []; let least = 1, charts = 0;
  for (const layer of ['sidereal', 'd9']) for (let lagna = 0; lagna < 12; lagna++) for (let sign = 0; sign < 12; sign++) for (let n = 1; n <= MOST; n++) {
    const inner = Array.from({ length: n }, (_, i) => ({ id: 'p' + i, key: 'p' + i, lon: sign * 30 + 1 + i })), m = measure(draw({ name: layer, whole: true, asc: lagna * 30 + 15, inner }));
    charts++; least = Math.min(least, m.k); if (m.n !== n || m.wrong.length) bad.push(`${n} points in ${SIGNS[sign]}, ${SIGNS[lagna]} rising (${layer}): ${m.n !== n ? m.n + ' drawn' : m.wrong.join(', ')}`);
  }
  const ok = !bad.length && least >= .75; if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: up to ${MOST} points in a cell stay inside it, off its labels and apart — ${charts} charts, smallest scale ${least}${bad.length ? `; ${bad.length} wrong, first: ${bad.slice(0, 3).join(' | ')}` : ''}`);
}
if (failed) { console.log(failed + ' check(s) failed'); process.exit(1); }
