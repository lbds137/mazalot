// Static check: the Shakta tables SHAKTA_NAK_DEITY and SHAKTA_MAHAVIDYA may be read only inside
// lensDeity() (between the "lens:begin" and "lens:end" markers). Their const declarations are allowed.
// Usage: node natal-orrery/check/lens.mjs natal-orrery/src   (exit 1 when any direct use is found)
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
const root = process.argv[2] || 'src', RX = /\bSHAKTA_(NAK_DEITY|MAHAVIDYA)\b/g, hits = [];
const walk = d => readdirSync(d).forEach(f => { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (p.endsWith('.js')) scan(p); });
function scan(p) {
  let inLens = false;
  readFileSync(p, 'utf8').split('\n').forEach((line, i) => {
    if (line.includes('// lens:begin')) inLens = true;
    if (line.includes('// lens:end')) inLens = false;
    if (inLens) return;
    const decl = /^\s*const SHAKTA_(NAK_DEITY|MAHAVIDYA)\s*=/.test(line);
    const n = (line.match(RX) || []).length - (decl ? 1 : 0);
    for (let k = 0; k < n; k++) hits.push(`${p}:${i + 1}`);
  });
}
walk(root);
console.log(`direct uses outside lensDeity(): ${hits.length}`);
hits.forEach(h => console.log('  ' + h));
process.exit(hits.length ? 1 : 0);
