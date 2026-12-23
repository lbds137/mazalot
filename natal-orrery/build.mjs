// Builds the single-file Mazalot Orrery page from src/.
// No dependencies. Usage: node build.mjs [output path]   (default: dist/Natal_Orrery.html)
// src/index.html is the page skeleton; each {{include:path}} is replaced by that file from src/, byte for byte.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url)), src = join(root, 'src');
const out = process.argv[2] || join(root, 'dist', 'Natal_Orrery.html');
const html = readFileSync(join(src, 'index.html'), 'utf8')
  .replace(/\{\{include:([^}]+)\}\}/g, (_, p) => readFileSync(join(src, p), 'utf8'));
if (html.includes('{{include:')) throw new Error('An include was not resolved.');
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, html);
console.log(`Wrote ${out} (${html.length} characters).`);
