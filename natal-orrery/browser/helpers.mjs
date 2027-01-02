import { test as base, expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const here = p => fileURLToPath(new URL(p, import.meta.url));
export const FILE = process.env.ORRERY_PAGE || here('../dist/Natal_Orrery.html'); // ORRERY_PAGE: run the same tests on another build
// Served to the browser from FILE, with no network, at a web address as on GitHub Pages. Opened as file://, Chromium's throwaway
// test profile now and then loses localStorage on a reload (a saved profile does not), which failed the reload tests at random.
export const PAGE = 'https://orrery.test/';
const serve = (page, html) => page.route(PAGE + '**', r => new URL(r.request().url()).pathname === '/' ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: html }) : r.fulfill({ status: 404, body: '' }));
export const EXAMPLE = here('../example-chart.json'); // the made-up example; never test with a real person's chart
export { expect };
// what the browser logs when the page's own content security policy stops something
const watchPolicy = (page, errs) => page.on('console', m => { if (m.text().includes('Content Security Policy')) errs.push(m.text()); });
// every test also fails on an uncaught script error or a policy refusal, and has no network: any web request but the page's own is refused
// navMode: the four places or the old row of tabs. The specs written for the tabs keep them; places.spec takes the places.
export const test = base.extend({ navMode: ['tabs', { option: true }], page: async ({ page, navMode }, use) => { const errs = []; page.on('pageerror', e => errs.push(e.message)); watchPolicy(page, errs); await page.addInitScript(mode => { if (localStorage.getItem('natal-orrery.nav') === null) localStorage.setItem('natal-orrery.nav', JSON.stringify(mode)); }, navMode); await page.route(/^https?:/, r => r.abort()); await serve(page, await readFile(FILE, 'utf8')); await use(page); expect(errs, 'uncaught script errors and policy refusals').toEqual([]); } });
// A second tab of the same browser, open on the page: it shares the first tab's saved charts. Its uncaught script errors and policy refusals are in tab.errs.
export async function otherTab(page) {
  const tab = await page.context().newPage(); tab.errs = []; tab.on('pageerror', e => tab.errs.push(e.message)); watchPolicy(tab, tab.errs);
  await tab.route(/^https?:/, r => r.abort()); await serve(tab, await readFile(FILE, 'utf8')); await tab.goto(PAGE); return tab;
}
// a browser that has used the page before (any saved natal-orrery.* key) starts in Advanced
export const knownVisitor = page => page.addInitScript(() => { if (localStorage.getItem('natal-orrery.theme') === null) localStorage.setItem('natal-orrery.theme', '"dark"'); });
// controls: one of the three buttons over the wheel has its panel open. The tests start with Display open; a new visitor finds all three closed.
export const controlsOpen = page => page.addInitScript(() => { if (localStorage.getItem('natal-orrery.controls') === null) localStorage.setItem('natal-orrery.controls', '"display"'); });
export async function openChart(page, { advanced = true, controls = true } = {}) {
  if (advanced) await knownVisitor(page); if (controls && advanced) await controlsOpen(page);
  await page.goto(PAGE); await page.locator('#impfile').setInputFiles(EXAMPLE);
  await expect(page.locator('.msgbar')).toContainText('Imported');
}
export const isPhone = page => page.viewportSize().width <= 640;
// opens the panel of one of the buttons over the wheel: layer, date or display
export const openCtl = async (page, name) => { const b = page.locator(`[data-ctltoggle=${name}]`); if (await b.getAttribute('aria-expanded') !== 'true') await b.click(); await expect(b).toHaveAttribute('aria-expanded', 'true'); };
export const setDate = async (page, day) => { await openCtl(page, 'date'); await page.locator('#dt').fill(day); await page.locator('#dt').dispatchEvent('change'); };

// Layout faults on the page as it stands. Runs inside the browser.
export const faults = page => page.evaluate(phone => {
  const vw = document.documentElement.clientWidth, out = new Set();
  const name = e => `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}.${String(e.className.baseVal ?? e.className).trim().split(/\s+/).slice(0, 2).join('.')} "${(e.textContent || e.placeholder || '').trim().replace(/\s+/g, ' ').slice(0, 30)}"`;
  const scrolls = e => { for (let p = e.parentElement; p; p = p.parentElement) if (['auto', 'scroll'].includes(getComputedStyle(p).overflowX)) return true; return false; };
  if (document.documentElement.scrollWidth > vw + 1) out.add(`the page scrolls sideways: ${document.documentElement.scrollWidth} > ${vw}`);
  for (const e of document.querySelectorAll('body *')) {
    const r = e.getBoundingClientRect(); if (!r.width || !r.height || e.closest('.sr,.imp-offscreen')) continue;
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
  const inside = html.slice(0, end) + 'window.T = { groupRecs, circleMean, compositeOverview, compositeCard, S, V5, outDay, standsOut, standsOutBox, starsNow, lonAt, returnsPane, sysSet, buildAspects, setNatal: v => { NATAL_ASPECTS = v; }, breakNoonNotes: () => { noonNotes = () => { throw new Error("made-up fault"); }; }, XC, treeShut, WX_PANE, WS_PANE, bmClockPane, mpIds, mpSun, WC, WX_SUBS, wxSubs, westernPane, wxDates, wxElect, davisonOf, synastryPane, inspectSel, cringSVG, mulEdges, starsRing, starsFrame, sidFrame, KC, JY_EXTRA, findSearch, findGo, findIndex, pinOpen, pinHere, toolList, dashaList, JY_SUBS, YL_SUBS, WS_SUBS, PRO_SUBS, LAYERS, charaYears, hebrewBirth, hebrewPane, dxRun, dxPart, DX_STAR, DX_SIGN, DX_YEAR, dashasPane, CHARTS, layer, setNode, partnerBundle, ephSamples, flagScan, currentFlags, flagKey, clearCache: () => { CACHE = {}; }, jySid, loadChart, buildChartStateFromDate, aiScrub, aiSourceText, chartToFile, chartReading, effTimeText, fdate, fdt, ftime, render, PRO, mayaDay, MAYA_SIGN, MAYA_HAAB, wsJDN, baziData, BZ_STEM, BZ_BRANCH, panchangaAt, tithiName, karanaName, KOTA_ZONE, specialNaks, varshaData, pvBala, TM, zrPane, timeLordRows, aspectsPane, timingPane, saturnPane, ord, aiBase, E, ASP_ALL, aspectSentence, THREADS, computeThreads, atmaOf, almuten, EGYPT_TERMS, TJ_HADDA, sudarsanaData, SB_G, yogaMore, hebFromJDN, hebMolad, zorDates, zorTxt, natalAspect, moonVoids, lunarReturnDate, natalSahams, shadbala, holdRead, holdPhala, SB_ML, currentDasha, lordId, hylegCalc, hylegPane, hyYr, hySpan, hyPlace, doRisen, HY_LILLY, diamondSVG, JY_CACHE, get NAT() { return NAT; }, get CUR() { return CUR; }, PLACE_LISTS, quarterRows, TABS, TIMING_GROUPS, get BIRTH() { return BIRTH; }, get BEHEN_NOW() { return BEHEN_NOW; }, get ALF_NOW() { return ALF_NOW; }, vargaLon, vargaOpen, karakaSlots, ishtaSeat, yogaList, atmaUnsure, jointMoon, moonHalf, ishtaPane, almanacBox, doshaList, eclipsePane, notimeData, KARMA_VIPAKA, STAR_STORIES, BZ };\n' + html.slice(end);
  // the page's policy lists each script by hash, so the script with the added line needs its own
  const hash = h => createHash('sha256').update(h.slice(h.lastIndexOf('<script>') + 8, h.lastIndexOf('</script>'))).digest('base64');
  expect(html, 'the hash of the page script').toContain(hash(html));
  await serve(page, inside.replace(hash(html), hash(inside)));
  await knownVisitor(page); await page.goto(PAGE); expect(await page.evaluate(() => typeof window.T.layer)).toBe('function');
}

// Every piece of text on the page as it stands that is under AA: 4.5:1, or 3:1 for large text and for the ■ and ━ of a colour key.
// A diagram's text is measured on the shapes painted under its middle, with every opacity counted. Left out: the wheel points that a
// thread filter dims on purpose (Positions lists them at full strength), disabled controls, and the map's labels (map.spec.mjs has them).
export const lowText = page => page.evaluate(() => {
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), known = {};
  const rgba = c => known[c] ??= (cv.clearRect(0, 0, 1, 1), cv.fillStyle = c, cv.fillRect(0, 0, 1, 1), (d => [d[0], d[1], d[2], d[3] / 255])(cv.getImageData(0, 0, 1, 1).data));
  const over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1), faded = (c, o) => [c[0], c[1], c[2], c[3] * o];
  const lum = c => { const f = c.slice(0, 3).map(v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const ground = e => { const st = []; for (let p = e; p; p = p.parentElement) st.push(rgba(getComputedStyle(p).backgroundColor)); return st.reverse().reduce((b, c) => over(c, b), [255, 255, 255, 1]); };
  const opacity = (e, end) => { let o = 1; for (let p = e; p && p !== end; p = p.parentElement) o *= +getComputedStyle(p).opacity; return o; };
  const shapes = new Map(), low = new Set(); let n = 0;
  for (const e of document.querySelectorAll('body *')) {
    const own = [...e.childNodes].filter(c => c.nodeType === 3).map(c => c.data).join('').trim(), r = e.getBoundingClientRect(), cs = getComputedStyle(e);
    if (!own || !r.width || !r.height || cs.visibility === 'hidden' || e.closest('script,style,title,defs,option,.sr,.imp-offscreen,:disabled,.acgmap,.pt[opacity="0.3"]')) continue;
    const svg = e.closest('svg'); let bg = ground(svg || e), fg = rgba(svg ? cs.fill : cs.color), size = parseFloat(cs.fontSize);
    if (svg) {
      if (cs.fill === 'none' || !fg[3]) continue; fg = faded(fg, +cs.fillOpacity);
      if (svg.viewBox.baseVal?.width) size *= svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
      if (!shapes.has(svg)) shapes.set(svg, [...svg.querySelectorAll('path,circle,rect,ellipse,polygon')].filter(s => !s.closest('defs,clipPath,mask')));
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      for (const s of shapes.get(svg)) {
        if (!(s.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING)) break;
        const b = s.getBoundingClientRect(); if (x < b.left || x > b.right || y < b.top || y > b.bottom) continue;
        const c = getComputedStyle(s); if (c.fill === 'none' || c.fill.startsWith('url') || c.visibility === 'hidden' || !s.isPointInFill(new DOMPoint(x, y).matrixTransform(s.getScreenCTM().inverse()))) continue;
        bg = over(faded(rgba(c.fill), +c.fillOpacity * opacity(s, svg)), bg);
      }
    }
    n++; const t = ratio(over(faded(fg, opacity(e)), bg), bg), key = /^[■━]+$/.test(own);
    if (t < (key || size >= 24 || (size >= 18.66 && +cs.fontWeight >= 700) ? 3 : 4.5)) low.add(`${t.toFixed(2)}:1 ${e.tagName.toLowerCase()}.${e.getAttribute('class') || ''} "${own.slice(0, 24)}"`);
  }
  return { n, low: [...low] };
});
