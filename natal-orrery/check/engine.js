// Loads natal-orrery's chart engine (src/chart/chart.js) in plain node, with the vendored Astronomy Engine
// (src/engine/astronomy-engine.js, a UMD file) standing in for the './astronomy.node.js' the engine asks for.
// No page, no DOM, no network. Used by cmp.js and true.js; require it, it returns the engine's API.
const fs = require('fs'), path = require('path'), Module = require('module');
const src = path.join(__dirname, '..', 'src');
const astronomy = require(path.join(src, 'engine', 'astronomy-engine.js'));
const code = fs.readFileSync(path.join(src, 'chart', 'chart.js'), 'utf8');
const mod = { exports: {} };
const outer = Module.createRequire(path.join(src, 'chart', 'chart.js'));
const req = id => id === './astronomy.node.js' ? astronomy : outer(id);
new Function('module', 'exports', 'require', code)(mod, mod.exports, req);
module.exports = mod.exports;
