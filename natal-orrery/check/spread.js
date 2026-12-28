// Holds spreadLine (src/jyotish/your-layer.js), which places the names of crowded dots on a Gandanta line, to places worked by hand.
// Usage: node natal-orrery/check/spread.js
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'jyotish', 'your-layer.js'), 'utf8');
const from = src.indexOf('function spreadLine('), to = src.indexOf('\n}', from);
if (from < 0 || to < 0) throw new Error('your-layer.js: no "function spreadLine(" to cut the source at');
const spreadLine = new Function(src.slice(from, to + 2) + '; return spreadLine;')();
let bad = 0, n = 0;
// names 22 apart on a line from 0 to 600
const say = (name, xs, want) => { n++; const got = spreadLine(xs, 22, 0, 600); if (got.join() !== want.join()) { bad++; console.error('FAIL', name, got.join(' '), 'expected', want.join(' ')); } };
say('dots that are already apart stay on themselves', [10, 50, 90], [10, 50, 90]);
say('two dots in one place, centred on it', [100, 100], [89, 111]);
say('three dots in one place', [200, 200, 200], [178, 200, 222]);
say('a crowd held at the low end', [0, 5], [0, 22]);
say('a crowd held at the high end', [595, 600], [578, 600]);
say('one dot past the high end', [700], [600]);
// 125 and 126 join first, and the pair then reaches back to 100: three names centred on their mean, 117
say('a crowd that joins twice', [100, 125, 126], [95, 117, 139]);
say('places come back in the order the dots were given', [126, 100, 125], [139, 95, 117]);
say('no dots', [], []);
console.log(bad ? bad + ' failed' : `spread: ${n} lines of names placed as worked by hand`); process.exit(bad ? 1 : 0);
