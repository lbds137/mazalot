import { test as base, expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
const here = p => fileURLToPath(new URL(p, import.meta.url));
export const FILE = process.env.ORRERY_PAGE || here('../dist/Natal_Orrery.html'); // ORRERY_PAGE: run the same tests on another build
// Served to the browser from FILE, with no network, at a web address as on GitHub Pages. Opened as file://, Chromium's throwaway
// test profile now and then loses localStorage on a reload (a saved profile does not), which failed the reload tests at random.
export const PAGE = 'https://orrery.test/';
const serve = (page, html) => page.route(PAGE + '**', r => new URL(r.request().url()).pathname === '/' ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: html }) : r.fulfill({ status: 404, body: '' }));
export const EXAMPLE = here('../example-chart.json'); // the made-up example; never test with a real person's chart
export { expect };
// every test also fails on an uncaught script error and has no network: any web request but the page's own is refused
export const test = base.extend({ page: async ({ page }, use) => { const errs = []; page.on('pageerror', e => errs.push(e.message)); await page.route(/^https?:/, r => r.abort()); await serve(page, await readFile(FILE, 'utf8')); await use(page); expect(errs, 'uncaught script errors').toEqual([]); } });
// a browser that has used the page before (any saved natal-orrery.* key) starts in Advanced
export const knownVisitor = page => page.addInitScript(() => { if (localStorage.getItem('natal-orrery.theme') === null) localStorage.setItem('natal-orrery.theme', '"dark"'); });
export async function openChart(page, { advanced = true } = {}) {
  if (advanced) await knownVisitor(page);
  await page.goto(PAGE); await page.locator('#impfile').setInputFiles(EXAMPLE);
  await expect(page.locator('.msgbar')).toContainText('Imported');
}
export const isPhone = page => page.viewportSize().width <= 640;

// Layout faults on the page as it stands. Runs inside the browser.
export const faults = page => page.evaluate(phone => {
  const vw = document.documentElement.clientWidth, out = new Set();
  const name = e => `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}.${String(e.className.baseVal ?? e.className).trim().split(/\s+/).slice(0, 2).join('.')} "${(e.textContent || e.placeholder || '').trim().replace(/\s+/g, ' ').slice(0, 30)}"`;
  const scrolls = e => { for (let p = e.parentElement; p; p = p.parentElement) if (['auto', 'scroll'].includes(getComputedStyle(p).overflowX)) return true; return false; };
  if (document.documentElement.scrollWidth > vw + 1) out.add(`the page scrolls sideways: ${document.documentElement.scrollWidth} > ${vw}`);
  for (const e of document.querySelectorAll('body *')) {
    const r = e.getBoundingClientRect(); if (!r.width || !r.height || e.closest('.sr,.imp-offscreen,#kb-hint')) continue;
    const cs = getComputedStyle(e); if (cs.visibility === 'hidden') continue;
    const own = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.data).join('');
    if (/[\u2648-\u2653](?!\uFE0E)/.test(own)) out.add(`zodiac sign without U+FE0E (drawn as an emoji): ${name(e)}`);
    if (e.closest('svg')) continue;
    if (!scrolls(e) && (r.right > vw + 1 || r.left < -1)) out.add(`off the screen (${Math.round(r.left)} to ${Math.round(r.right)}): ${name(e)}`);
    // links inside a line of text are exempt from the target size (WCAG 2.5.8)
    if (e.matches('button,select,input:not([type=checkbox]),a[href],[role=button]') && (r.height < 23.5 || r.width < 23.5) && cs.display !== 'inline') out.add(`target under 24px (${Math.round(r.width)}x${Math.round(r.height)}): ${name(e)}`);
    if (phone && own.trim() && parseFloat(cs.fontSize) < 11.9) out.add(`text under 12px (${cs.fontSize}): ${name(e)}`);
  }
  // Labels drawn over each other in the diagrams. The wheel itself has zoom, and Positions lists the same data.
  for (const sv of document.querySelectorAll('svg.jysvg,svg.acgmap')) {
    const T = [...sv.querySelectorAll('text')].map(t => [t.textContent, t.getBoundingClientRect()]).filter(t => t[1].width);
    if (phone && !sv.closest('.zoomwrap')) for (const t of sv.querySelectorAll('text')) { const f = parseFloat(getComputedStyle(t).fontSize) * sv.getBoundingClientRect().width / sv.viewBox.baseVal.width; if (f < 7) out.add(`diagram label too small (${f.toFixed(1)}px): ${name(t)}`); }
    for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) {
      const a = T[i][1], b = T[j][1], w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (w > 0 && h > 0 && w * h > 0.35 * Math.min(a.width * a.height, b.width * b.height)) out.add(`diagram labels overlap: "${T[i][0].slice(0, 16)}" and "${T[j][0].slice(0, 16)}"`);
    }
  }
  return [...out];
}, isPhone(page));

// Contrast of the controls' text (4.5:1) and of the edge or fill that shows a control's shape (3:1), on the page as it stands
export const lowContrast = (page, scope) => page.evaluate(scope => {
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgba = c => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  const ground = e => { const st = []; for (let p = e; p; p = p.parentElement) st.push(rgba(getComputedStyle(p).backgroundColor)); return st.reverse().reduce((b, c) => over(c, b), [255, 255, 255, 1]); };
  const lum = c => { const f = c.slice(0, 3).map(v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const out = new Set();
  for (const e of document.querySelectorAll(scope)) {
    const r = e.getBoundingClientRect(); if (!r.width || e.disabled) continue;
    const cs = getComputedStyle(e), bg = ground(e), outer = ground(e.parentElement), n = `"${e.textContent.trim().replace(/\s+/g, ' ').slice(0, 24)}"`;
    const t = ratio(over(rgba(cs.color), bg), bg); if (t < 4.5) out.add(`text ${t.toFixed(2)}:1 ${n}`);
    if (parseFloat(cs.borderTopWidth)) { const edge = Math.max(ratio(over(rgba(cs.borderTopColor), bg), outer), ratio(bg, outer)); if (edge < 3) out.add(`edge ${edge.toFixed(2)}:1 ${n}`); }
  }
  return [...out];
}, scope);

// The built page with one line added inside its script's closure, so a test can call the page's own functions as window.T.
// The names in window.T are the page's own: rename one in src/ and it must change here too, or the page stops with a ReferenceError.
export async function openInside(page) {
  const html = await readFile(FILE, 'utf8'), end = html.lastIndexOf('})();\n</script>');
  expect(end, 'the end of the page script').toBeGreaterThan(0);
  await serve(page, html.slice(0, end) + 'window.T = { S, CHARTS, LAYERS, layer, setNode, partnerBundle, ephSamples, flagScan, jySid, loadChart, buildChartStateFromDate, aiScrub, aiSourceText, chartToFile, chartReading, effTimeText, fdate, fdt, ftime, render, PRO, mayaDay, MAYA_SIGN, MAYA_HAAB, wsJDN, baziData, BZ_STEM, BZ_BRANCH, panchangaAt, tithiName, karanaName, KOTA_ZONE, specialNaks, varshaData, ord, aiBase, V5, E, get NAT() { return NAT; }, get CUR() { return CUR; }, get BIRTH() { return BIRTH; } };\n' + html.slice(end));
  await knownVisitor(page); await page.goto(PAGE); expect(await page.evaluate(() => typeof window.T.layer)).toBe('function');
}
