// Does cmp.js fail when it should? Runs it on small copies of ref.json: untouched (must pass), with a missing value, with a
// shifted value and with a column gone (each must exit 1). Plain node; exits nonzero on any failure.
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const rows = Object.entries(require('./ref.json')).slice(0, 5), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cmp-gate-'));
const CASES = [
  ['an untouched copy passes', 0, () => {}, /accuracy within limits/],
  ['a missing value fails', 1, r => { r[2].mean = null; }, /FAIL mean \(engine\) .* 1 unusable values/],
  ['a value shifted by one degree fails', 1, r => { r[2].intp += 1; }, /FAIL interp \(engine\) max/],
  ['a column that is gone fails', 1, r => r.forEach(x => { delete x.perg; }), /FAIL perigee \(engine\) .* 5 unusable values/]
];
let failed = 0;
try {
  for (const [name, code, change, says] of CASES) {
    const copy = rows.map(([jd, r]) => [jd, { ...r }]), file = path.join(dir, 'ref.json');
    change(copy.map(([, r]) => r)); fs.writeFileSync(file, JSON.stringify(Object.fromEntries(copy)));
    const p = spawnSync(process.execPath, [path.join(__dirname, 'cmp.js'), file], { encoding: 'utf8' }), ok = p.status === code && says.test(p.stdout);
    console.log((ok ? 'ok  ' : 'FAIL') + ' ' + name); if (!ok) { failed++; console.log(p.stdout + p.stderr); }
  }
} finally { fs.rmSync(dir, { recursive: true, force: true }); }
if (failed) { console.log(failed + ' check(s) failed'); process.exit(1); }
console.log('cmp.js fails when it should');
