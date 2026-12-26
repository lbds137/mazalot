// Builds the single-file Mazalot Orrery page from src/.
// No dependencies. Usage: node build.mjs [output path]   (default: dist/Natal_Orrery.html)
// src/index.html is the page skeleton; each {{include:path}} is replaced by that file from src/. Whole-line // comments of the
// page's own scripts stay in src/ and are left out of the built page; everything else goes in byte for byte.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// a comment that names a licence or a source stays in the page
const KEEP_COMMENT = /(?:licen[cs]e|copyright|©|\(c\)\s*\d{4}|public domain)/i, KEEP_LICENCE_ID = /\b(?:CC BY|AGPL|MIT|ISC)\b/;
const withoutComments = js => js.split('\n').filter(l => !/^\s*\/\//.test(l) || KEEP_COMMENT.test(l) || KEEP_LICENCE_ID.test(l)).join('\n');
const root = dirname(fileURLToPath(import.meta.url)), src = join(root, 'src');
const out = process.argv[2] || join(root, 'dist', 'Natal_Orrery.html');
const html = readFileSync(join(src, 'index.html'), 'utf8')
  .replace(/\{\{include:([^}]+)\}\}/g, (_, p) => { const text = readFileSync(join(src, p), 'utf8'); return p.endsWith('.js') && !p.startsWith('engine/') ? withoutComments(text) : text; });
if (html.includes('{{include:')) throw new Error('An include was not resolved.');
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, html);
console.log(`Wrote ${out} (${(Buffer.byteLength(html) / 1e6).toFixed(2)} MB).`);
