// Builds the single-file Mazalot Orrery page from src/.
// No dependencies. Usage: node build.mjs [output path]   (default: dist/Natal_Orrery.html)
// src/index.html is the page skeleton; each {{include:path}} is replaced by that file from src/. Whole-line // comments of the
// page's own scripts stay in src/ and are left out of the built page; everything else in an included file goes in byte for byte.
// {{tables}} is replaced by the tables of src/data/ listed in TABLE_FILES, packed (src/data/tables.b64).
// {{csp}} is replaced by the page's content security policy, with a hash of each of its scripts.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { deflateRawSync, inflateRawSync } from 'node:zlib';

// a comment that names a licence or a source stays in the page
const KEEP_COMMENT = /(?:licen[cs]e|copyright|©|\(c\)\s*\d{4}|public domain)/i, KEEP_LICENCE_ID = /\b(?:CC BY|AGPL|MIT|ISC)\b/;
const withoutComments = js => js.split('\n').filter(l => !/^\s*\/\//.test(l) || KEEP_COMMENT.test(l) || KEEP_LICENCE_ID.test(l)).join('\n');
const root = dirname(fileURLToPath(import.meta.url)), src = join(root, 'src');
const out = process.argv[2] || join(root, 'dist', 'Natal_Orrery.html');

// The files whose tables go in packed, joined in this order, and the tables they define. OLD_ZONES is a .json file because engine.py reads it too.
// No comment in these files reaches the page, so a credit the page must show belongs in another file.
const TABLE_FILES = ['content', 'alfonsine-constellations', 'alfonsine-stars', 'lunar-mansions', 'picatrix-mansions', 'method-sources', 'method-sources-v5', 'method-sources-v6', 'acg-land', 'whats-new', 'karma-vipaka', 'star-stories'];
const TABLES = '{ CONTENT: window.CONTENT, ALF_CONST, ALF_STARS, MANS_INFO, PICATRIX_MANS, METHOD_SRC, ACG_LAND, OLD_ZONES, WHATS_NEW, KARMA_VIPAKA, STAR_STORIES }';
function packedTables() {
  const js = TABLE_FILES.map(f => readFileSync(join(src, 'data', f + '.js'), 'utf8')).join('\n;') + '\n;const OLD_ZONES = ' + readFileSync(join(src, 'data', 'old-zones.json'), 'utf8');
  const tables = new Function('window', `${js}\n;return ${TABLES};`)({}), json = JSON.stringify(tables);
  if (!isDeepStrictEqual(JSON.parse(json), tables)) throw new Error('A table in src/data/ holds something JSON cannot carry, such as a function or undefined. Keep the tables to text, numbers, true, false, null, lists and objects.');
  // Another version of Node may pack the same text into other bytes, and CI compares the page byte for byte. So the packed
  // file is committed, and stays as it is for as long as it unpacks to the text of the tables.
  const file = join(src, 'data', 'tables.b64');
  if (existsSync(file)) {
    const old = readFileSync(file, 'utf8');
    try { if (inflateRawSync(Buffer.from(old, 'base64')).toString('utf8') === json) return old; } catch { /* a damaged file (a bad merge, say) is packed again below */ }
  }
  // in short lines, because the review job cannot read a diff with a very long one
  const packed = deflateRawSync(json, { level: 9 }).toString('base64').replace(/.{1,160}/g, '$&\n');
  writeFileSync(file, packed);
  console.log(`Packed the tables again into ${file}: commit it with the page.`);
  return packed;
}

// The browser runs only the scripts listed here by hash: not a file lying beside the page, an inline handler or injected markup.
// Requests go to https addresses, or to a model on this computer (the AI reading); pictures and fonts come from the page itself.
const policy = page => ["default-src 'none'",
  'script-src ' + [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`).join(' '),
  "style-src 'unsafe-inline'", 'img-src data: blob:', 'font-src data:', 'connect-src https: http://localhost:* http://127.0.0.1:*', "base-uri 'none'", "form-action 'none'"].join('; ');

const body = readFileSync(join(src, 'index.html'), 'utf8')
  .replace('{{tables}}', packedTables) // before the includes, so that the marker is the one in index.html
  .replace(/\{\{include:([^}]+)\}\}/g, (_, p) => { const text = readFileSync(join(src, p), 'utf8'); return p.endsWith('.js') && !p.startsWith('engine/') ? withoutComments(text) : text; });
if (body.includes('{{include:') || body.includes('{{tables}}')) throw new Error('An include was not resolved.');
const html = body.replace('{{csp}}', () => policy(body));
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, html);
console.log(`Wrote ${out} (${(Buffer.byteLength(html) / 1e6).toFixed(2)} MB).`);
