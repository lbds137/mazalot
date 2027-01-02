// The divisional charts that are not among Parashara's sixteen, and D32, which this page made. Made-up charts only.
import { readFile } from 'node:fs/promises';
import { test, expect, openChart, openInside, openCtl, isPhone, faults, lowContrast, EXAMPLE } from './helpers.mjs';
const pick = async (page, k) => { await openCtl(page, 'layer'); await page.locator(isPhone(page) ? '#layersel' : '#varsel').selectOption(k); };
const LATER = ['D5', 'D6', 'D8', 'D11', 'D81', 'D108', 'D144', 'D150'];

test('the Divisional list keeps the sixteen, the later charts and the one made here apart', async ({ page }) => {
  await openChart(page); await openCtl(page, 'layer');
  const groups = await page.locator(`${isPhone(page) ? '#layersel' : '#varsel'} optgroup[label^=Divisional]`).evaluateAll(l => l.map(g => [g.label, [...g.children].map(o => o.value)]));
  expect(groups.map(g => g[0])).toEqual(['Divisional', 'Divisional: other sources', 'Divisional: made for this page']);
  expect(groups[0][1]).toEqual(['D2', 'D3', 'D4', 'D7', 'D9', 'D10', 'D12', 'D16', 'D20', 'D24', 'D27', 'D30', 'D40', 'D45', 'D60']);
  expect(groups[1][1]).toEqual(LATER); expect(groups[2][1]).toEqual(['D32']);
});

test('every chart outside the sixteen carries its caution, and the sixteen carry none', async ({ page }) => {
  test.setTimeout(90000); await openChart(page); const cap = page.locator('.caption');
  for (const k of LATER) { await pick(page, k); await expect(cap).toContainText('not one of the sixteen'); await expect(cap).not.toContainText('made for this page'); }
  await pick(page, 'D32'); await expect(cap).toContainText('made for this page'); await expect(cap).toContainText('no classical text or tradition holds it');
  await page.locator('.tabs [data-tab=positions]').click(); await expect(page.locator('.pane .vargacaution')).toContainText('made for this page'); await expect(page.locator('.pane')).toContainText(/Brahmi|Maheshvari|Kaumari|Vaishnavi|Varahi|Indrani|Chamunda|Mahalakshmi/);
  expect(await faults(page)).toEqual([]); expect(await lowContrast(page, '.vargacaution')).toEqual([]);
  await pick(page, 'D20'); await expect(cap).not.toContainText('Caution'); await expect(page.locator('.pane .vargacaution')).toHaveCount(0);
});

test('D32 is cast by its rules, and the co-occupancy counts leave it out', async ({ page }) => {
  await openChart(page);
  // [sidereal longitude, sign, Matrika]: the first and last part of a movable odd, a fixed even, a dual odd and a movable even sign, and one in the middle
  const want = [[0.1, 3, 'Brahmi'], [29.9, 10, 'Mahalakshmi'], [30.1, 11, 'Mahalakshmi'], [59.9, 4, 'Brahmi'], [60.1, 7, 'Brahmi'], [90.1, 3, 'Mahalakshmi'], [92, 1, 'Indrani']];
  expect(await page.evaluate(w => w.map(([x]) => { const v = Chart.varga(x, 32); return [x, v.sign, v.deity]; }), want)).toEqual(want);
  await openInside(page); const html = await page.evaluate(() => window.T.JY_EXTRA.cooc());
  expect(html).toMatch(/of 24<\/b> vargas/); expect(html).toContain('<td>D30</td>'); expect(html).not.toContain('<td>D32</td>'); expect(html).toContain('D32 is left out of the count');
  expect(html).toContain('role="note">Caution: D5, D6, D8, D11, D81, D108, D144 and D150 are not among'); expect(html).not.toContain('D32 was made for this page');
});

test('the caution follows a chart into the panels, the AI text and the arrows', async ({ page }) => {
  test.setTimeout(90000); await openChart(page); await pick(page, 'D32');
  const tab = k => page.locator(`.tabs [data-tab=${k}]`).click(), caution = page.locator('.pane .vargacaution');
  await tab('inspect'); await expect(caution).toHaveCount(1); await expect(caution).toContainText('made for this page');
  await tab('positions'); await expect(page.locator('.pane')).toContainText('In this chart the choice changes the sign');
  expect(await page.locator('.pane').innerText()).not.toMatch(/changes the sign of Rahu or Ketu in [^.]*D32/);
  await expect(page.locator('.pane')).toContainText('D32, made for this page, is left out of this list');
  await page.locator('.pane tr.click[data-id=moon]').click(); await tab('inspect'); await expect(caution).toHaveCount(1);
  await tab('reading'); await expect(page.locator('pre.aisrc')).toContainText('made for this page');
  await pick(page, 'D5'); await expect(page.locator('pre.aisrc')).toContainText('not one of the sixteen');
  await openCtl(page, 'layer'); const sel = page.locator(isPhone(page) ? '#layersel' : '#varsel');
  await page.locator('#findq').fill('D32'); await expect(page.locator('#findres [role=option]').first()).toContainText('Layer · Divisional: made for this page'); await page.locator('#findq').fill('');
  if (isPhone(page)) { // the arrows are the phone's
    await pick(page, 'D4'); await page.locator('[data-layerstep="1"]').click(); await expect(sel).toHaveValue('D7');
    await pick(page, 'D60'); await page.locator('[data-layerstep="1"]').click(); await expect(sel).toHaveValue('D5');
  }
});

test('the Layer button, the pins, Aspects, Threads and the birth-time check name the source too', async ({ page }) => {
  test.setTimeout(90000); await openChart(page); await pick(page, 'D32');
  const tab = k => page.locator(`.tabs [data-tab=${k}]`).click(), caution = page.locator('.pane .vargacaution'), button = page.locator('[data-ctltoggle=layer]');
  await expect(button).toContainText('Divisional: made for this page · D32');
  await expect(page.locator('#ctlpanel .vargacaution')).toContainText('made for this page');
  await page.locator('#ctlpanel .pinlayer [data-pinset]').click();
  await expect(page.locator('[data-pin="layer:D32"]')).toContainText('D32 layer (made for this page)');
  // the longer button and chip still fit, the small phone included
  expect(await faults(page)).toEqual([]); expect(await lowContrast(page, '.vargacaution')).toEqual([]);
  for (const k of ['aspects', 'threads']) { await tab(k); await expect(caution).toHaveCount(1); await expect(caution).toContainText('made for this page'); }
  await tab('inspect'); await expect(page.locator('.pane')).toContainText('Divisional: made for this page · D32');
  await pick(page, 'D5'); await expect(button).toContainText('Divisional: other sources · D5'); await expect(caution).toContainText('not one of the sixteen');
  await pick(page, 'D9'); await expect(button).toContainText('Divisional · D9'); await expect(page.locator('.vargacaution')).toHaveCount(0);
});

test('a count over many charts says which of them are outside the sixteen, and D32 earns no star', async ({ page }) => {
  await openInside(page); await page.locator('#impfile').setInputFiles(EXAMPLE); await expect(page.locator('.msgbar')).toContainText('Imported');
  const set = o => page.evaluate(o => { Object.assign(window.T.S, o); window.T.render(); }, o), note = page.locator('.pane .vargacaution');
  await set({ tab: 'reading', rsub: 'all', advanced: true, vargaAll: true });
  await expect(note).toContainText('D5, D6, D8, D11, D81, D108, D144 and D150 are not among the sixteen'); await expect(note).toContainText('D32 was made for this page');
  await expect(note).toHaveAttribute('role', 'note');
  await expect(page.locator('[data-act=toggle-vargaall]')).toHaveText('Showing all 23 vargas and D32 (D2–D150)');
  // the charts whose parts have deities: the columns with a name under the sign
  const named = await page.locator('.pane table').filter({ has: page.locator('th', { hasText: 'Draconic' }) }).evaluate(t => [...t.querySelectorAll('th')].filter((h, i) => t.querySelector('tbody tr').cells[i].querySelector('.tiny.muted')).map(h => h.textContent));
  expect(named).toEqual([3, 10, 12, 16, 20, 24, 30, 32, 40, 45, 60].map(n => 'D' + n));
  // the D32 column, found by its heading
  const d32 = await page.locator('.pane table').filter({ has: page.locator('th', { hasText: 'Draconic' }) }).evaluate(t => { const i = [...t.querySelectorAll('th')].findIndex(h => h.textContent === 'D32'); return [i > 0, [...t.querySelectorAll('tbody tr')].map(r => r.cells[i].querySelectorAll('.gold').length).reduce((a, b) => a + b, 0)]; });
  expect(d32).toEqual([true, 0]);
  await set({ tab: 'inspect', layer: 'tropical', sel: null, apsides: true });
  await expect(note).toContainText('D144 and D150 are not among the sixteen'); await expect(note).not.toContainText('D32');
});

test('D32 degrees move smoothly from part to part in an even sign', async ({ page }) => {
  await openInside(page);
  const jumps = await page.evaluate(() => Array.from({ length: 31 }, (_, i) => { const b = 30 + 30 * (i + 1) / 32, d = Math.abs(window.T.vargaLon(b - 0.001, 32) - window.T.vargaLon(b + 0.001, 32)); return Math.min(d, 360 - d); }).filter(d => d > 0.1));
  expect(jumps).toEqual([]);
});

test('an exported D32 picture says who made it', async ({ page }) => {
  await openChart(page);
  const save = async () => { const [d] = await Promise.all([page.waitForEvent('download'), page.locator('[data-export=svg]').click()]); return { name: d.suggestedFilename(), svg: await readFile(await d.path(), 'utf8') }; };
  await pick(page, 'D32'); const own = await save();
  expect(own.svg).toContain('D32: a chart made for this page, not from a classical text'); expect(own.name).toContain('made-for-this-page');
  await pick(page, 'D20'); expect((await save()).svg).not.toContain('made for this page');
});

test('D32 counting presets and Custom switches update Matrikas, labels and experimental markers', async ({ page }) => {
  test.setTimeout(90000); await openChart(page); await pick(page, 'D32');
  const bar = page.locator('.d32bar'), cap = page.locator('.caption'), layerBtn = page.locator('[data-ctltoggle=layer]');
  // Default is Standard, not experimental
  await expect(bar).toBeVisible();
  await expect(bar).toContainText('Standard (fire and air forward, earth and water backward)');
  await expect(bar.locator('.d32stdpill')).toHaveText('Default');
  await expect(bar.locator('.d32exppill')).toHaveCount(0);
  await expect(cap).toContainText('Counting version on screen: Standard');
  await expect(layerBtn).not.toContainText('experimental');
  // Inverted marks experimental everywhere and reverses fire/earth signs and Matrikas
  await bar.locator('[data-d32=bfbf]').click();
  await expect(bar.locator('.d32exppill')).toHaveText('Experimental');
  await expect(bar).toContainText('Inverted (experimental: fire and air backward, earth and water forward)');
  await expect(layerBtn).toContainText('Inverted (experimental)');
  await expect(cap).toContainText('Inverted (experimental');
  await expect(cap).not.toContainText('even signs are counted backwards');
  await page.locator('.tabs [data-tab=positions]').click();
  await expect(page.locator('.pane .vargacaution')).toContainText('Inverted (experimental');
  await page.locator('.tabs [data-tab=reading]').click();
  await expect(page.locator('.pane .lead')).toContainText('Inverted count (experimental)');
  await expect(page.locator('.pane .lead')).not.toContainText('even signs are counted backwards');
  await page.locator('.tabs [data-tab=inspect]').click();
  await expect(page.locator('.pane')).toContainText('D32 · Inverted (experimental)');
  // Full Widdershins
  await bar.locator('[data-d32=bbbb]').click();
  await expect(bar).toContainText('Full Widdershins (experimental: all signs backward)');
  await expect(layerBtn).toContainText('Full Widdershins (experimental)');
  // Custom opens four switches and toggles individual elements
  await bar.locator('[data-d32custom]').click();
  const grid = bar.locator('.d32grid');
  await expect(grid).toBeVisible();
  await expect(grid.locator('[data-d32el]')).toHaveCount(8);
  await grid.locator('[data-d32el="0:f"]').click(); // Fire forward, others backward -> fbbb
  await expect(bar).toContainText('Custom (experimental: Fire fwd, Earth back, Air back, Water back)');
  await expect(layerBtn).toContainText('Custom (experimental)');
  const checkMatrikas = await page.evaluate(() => ({
    fire: Chart.varga(0.1, 32).deity,
    earth: Chart.varga(30.1, 32).deity,
    air: Chart.varga(60.1, 32).deity,
    water: Chart.varga(90.1, 32).deity
  }));
  expect(checkMatrikas).toEqual({ fire: 'Brahmi', earth: 'Mahalakshmi', air: 'Mahalakshmi', water: 'Mahalakshmi' });
  // Layout & contrast in both dark and light themes
  for (const theme of ['dark', 'light']) {
    await page.evaluate(t => document.documentElement.setAttribute('data-theme', t), theme);
    expect(await faults(page), `faults in ${theme}`).toEqual([]);
    expect(await lowContrast(page, '.d32bar'), `d32bar contrast in ${theme}`).toEqual([]);
    expect(await lowContrast(page, '.vargacaution'), `vargacaution contrast in ${theme}`).toEqual([]);
  }
  // Returning to D9 hides the D32 bar
  await pick(page, 'D9');
  await expect(page.locator('.d32bar')).toHaveCount(0);
});

test('D32 degrees move smoothly under Inverted and Full Widdershins', async ({ page }) => {
  await openInside(page);
  const jumps = await page.evaluate(() => {
    const out = [];
    for (const dir of ['bfbf', 'bbbb']) {
      Chart.setD32Dir(dir);
      for (const s0 of [0, 30, 60, 90]) {
        for (let i = 0; i < 31; i++) {
          const b = s0 + 30 * (i + 1) / 32;
          const d = Math.abs(window.T.vargaLon(b - 0.001, 32) - window.T.vargaLon(b + 0.001, 32));
          if (Math.min(d, 360 - d) > 0.1) out.push(`${dir}:${s0}:${i}`);
        }
      }
    }
    Chart.setD32Dir('fbfb');
    return out;
  });
  expect(jumps).toEqual([]);
});

test('D32 counting direction persists per chart, survives edit/reload/export, and rejects invalid import', async ({ page }) => {
  test.setTimeout(90000);
  await openChart(page);
  await pick(page, 'D32');
  await page.locator('.d32bar [data-d32=bfbf]').click();
  await expect(page.locator('.d32bar')).toContainText('Inverted (experimental');
  // Exported SVG carries the version and filename slug
  const [svgDl] = await Promise.all([page.waitForEvent('download'), page.locator('[data-export=svg]').click()]);
  const svgText = await readFile(await svgDl.path(), 'utf8');
  expect(svgDl.suggestedFilename()).toContain('-inverted-experimental');
  expect(svgText).toContain('D32 count: Inverted (experimental');
  // Export Full JSON carries d32dir
  if (isPhone(page)) await page.locator('#menubtn').click();
  const exportBtn = isPhone(page) ? page.locator('#menu [data-act=export]') : page.getByRole('button', { name: 'Export Full', exact: true });
  const [jsonDl] = await Promise.all([page.waitForEvent('download'), exportBtn.click()]);
  const exported = JSON.parse(await readFile(await jsonDl.path(), 'utf8'));
  expect(exported.d32dir).toBe('bfbf');
  // Export Public JSON also carries d32dir (not identifying); lives in the ⋯ menu on all widths
  await page.locator('#menubtn').click();
  const [pubDl] = await Promise.all([page.waitForEvent('download'), page.locator('#menu [data-act=export-public]').click()]);
  const pubExported = JSON.parse(await readFile(await pubDl.path(), 'utf8'));
  expect(pubExported.d32dir).toBe('bfbf');
  // Explicit d32dir: "fbfb" imports as Standard and omits the field on export
  await page.locator('#impfile').setInputFiles({ name: 'std.orrery.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({
    format: 'orrery-chart', version: 2, name: 'Made-up Explicit Std', d32dir: 'fbfb',
    birth: { date: '1993-06-15', time: '12:00', tz: 'UTC', lat: 51.5, lng: -0.1 }
  })) });
  await expect(page.locator('.msgbar')).toContainText('Imported');
  await expect(page.locator('.d32bar')).toContainText('Standard');
  if (isPhone(page)) await page.locator('#menubtn').click();
  const [stdDl] = await Promise.all([page.waitForEvent('download'), exportBtn.click()]);
  expect(JSON.parse(await readFile(await stdDl.path(), 'utf8')).d32dir).toBeUndefined();
  // Second made-up chart stays on Standard while first keeps Inverted
  await page.locator('#impfile').setInputFiles({ name: 'second.orrery.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({
    format: 'orrery-chart', version: 2, name: 'Made-up Second',
    birth: { date: '1994-03-21', time: '08:15', tz: 'UTC', lat: 51.5, lng: -0.1 }
  })) });
  await expect(page.locator('.msgbar')).toContainText('Imported');
  await expect(page.locator('.d32bar')).toContainText('Standard');
  await page.locator('#chartsel').selectOption({ index: 0 });
  await expect(page.locator('.d32bar')).toContainText('Inverted (experimental');
  // Survives page reload
  await page.reload();
  await expect(page.locator('.d32bar')).toContainText('Inverted (experimental');
  // Survives birth-data edit
  if (isPhone(page)) {
    await page.locator('#menubtn').click();
    await page.locator('#menu [data-act=edit]').click();
  } else {
    await page.locator('[data-act=edit]:visible').click();
  }
  await page.locator('#chartform [name=name]').fill('Made-up Edited');
  await page.locator('#chartform button[type=submit]').click();
  await expect(page.locator('.d32bar')).toContainText('Inverted (experimental');
  // Invalid d32dir on import is rejected
  await page.locator('#impfile').setInputFiles({ name: 'bad.orrery.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({
    format: 'orrery-chart', version: 2, name: 'Made-up Bad', d32dir: 'xxxx',
    birth: { date: '1994-03-21', time: '08:15', tz: 'UTC', lat: 51.5, lng: -0.1 }
  })) });
  await expect(page.locator('.msgbar')).toContainText('"d32dir"');
  // Refused save still shows the chosen direction and reports save failure
  await page.locator('#chartsel').selectOption({ index: 0 });
  await page.evaluate(() => {
    const orig = Storage.prototype.setItem;
    window.__origSetItem = orig;
    Storage.prototype.setItem = function (k) { if (k === 'natal-orrery.charts') throw new Error('quota'); return orig.apply(this, arguments); };
  });
  await page.locator('.d32bar [data-d32=bbbb]').click();
  await expect(page.locator('.d32bar')).toContainText('Full Widdershins (experimental');
  await expect(page.locator('.savefail')).toBeVisible();
  await page.evaluate(() => { Storage.prototype.setItem = window.__origSetItem; });
});
