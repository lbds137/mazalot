// build.mjs: how the tables of src/data/ are packed. Runs the build on a copy of its sources in a temporary folder:
// a packed file that unpacks to the same text is kept as it is, a damaged one is packed again, and a value that JSON
// cannot carry stops the build. Plain node, no deps; exits nonzero on any failure.
// Usage: node natal-orrery/check/build.js   (from the repo root)
const fs = require('fs'), os = require('os'), path = require('path'), zlib = require('zlib'), { spawnSync } = require('child_process');
const from = path.join(__dirname, '..'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'orrery-build-'));
let failed = 0;
const check = (name, ok, detail) => { console.log((ok ? 'ok  ' : 'FAIL') + ' ' + name + (detail ? ' — ' + detail : '')); if (!ok) failed++; };
const at = p => path.join(dir, p), read = p => fs.readFileSync(at(p), 'utf8'), PACKED = 'src/data/tables.b64';
const build = () => { const r = spawnSync(process.execPath, [at('build.mjs'), at('page.html')], { encoding: 'utf8' }); return { ok: r.status === 0, said: r.stdout + r.stderr }; };
const unpacked = () => zlib.inflateRawSync(Buffer.from(read(PACKED), 'base64')).toString('utf8');
try {
  for (const p of ['build.mjs', 'src', 'example-chart.json']) fs.cpSync(path.join(from, p), at(p), { recursive: true });
  const text = unpacked(), committed = read(PACKED), first = build();
  check('a build of the committed sources leaves the packed file alone', first.ok && read(PACKED) === committed, first.ok ? '' : first.said.slice(0, 300));
  const other = zlib.deflateRawSync(text, { level: 1 }).toString('base64');
  fs.writeFileSync(at(PACKED), other); const kept = build();
  check('the same text in other bytes is kept', kept.ok && other !== committed && read(PACKED) === other && read('page.html').includes(other));
  fs.writeFileSync(at(PACKED), committed.slice(0, committed.length / 2)); const again = build();
  check('a damaged packed file is packed again', again.ok && again.said.includes('Packed the tables again') && unpacked() === text);
  fs.appendFileSync(at('src/data/content.js'), '\nwindow.CONTENT.bad = undefined;\n'); const refused = build();
  check('a value JSON cannot carry stops the build', !refused.ok && refused.said.includes('JSON cannot carry'), refused.ok ? 'it was built' : '');
} finally { fs.rmSync(dir, { recursive: true, force: true }); }
if (failed) { console.log(failed + ' check(s) failed'); process.exit(1); }
console.log('all checks passed');
