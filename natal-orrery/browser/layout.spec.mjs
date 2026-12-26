import { test, expect, openChart, knownVisitor, faults, lowContrast, isPhone, PAGE } from './helpers.mjs';

test('the empty page and its open menu fit the screen', async ({ page }) => {
  await page.goto(PAGE); expect(await faults(page)).toEqual([]);
  await page.locator('#menubtn').click(); await expect(page.locator('#menu')).toBeVisible();
  expect(await faults(page)).toEqual([]);
});

test('header, menu, panels and forms fit the screen with a chart loaded', async ({ page }) => {
  await openChart(page); expect(await faults(page), 'loaded').toEqual([]);
  await page.locator('#menubtn').click(); expect(await faults(page), 'menu').toEqual([]); await page.keyboard.press('Escape');
  for (const s of ['[data-ovtoggle]', '[data-legend]']) { await page.locator(s).click(); expect(await faults(page), s).toEqual([]); await page.locator(s).click(); }
  for (const act of ['notes', 'paste']) { await page.locator('#menubtn').click(); await page.locator(`#menu [data-act=${act}]`).click(); expect(await faults(page), act).toEqual([]); await page.locator('#menubtn').click(); await page.locator(`#menu [data-act=${act}]`).click(); }
  if (isPhone(page)) await page.locator('#menubtn').click();
  await page.locator('[data-act=new]').first().click(); expect(await faults(page), 'birth form').toEqual([]);
});

// one test per tab, so a slow or broken tab is named by the report
const TABS = ['summary', 'inspect', 'positions', 'aspects', 'synastry', 'threads', 'alfonsine', 'timing', 'western', 'jyotish', 'yours', 'pro', 'world', 'reading'];
test('the tab list here is the tab list on the page', async ({ page }) => {
  await openChart(page); expect(await page.locator('.tabs [data-tab]').evaluateAll(b => b.map(e => e.dataset.tab).sort())).toEqual([...TABS].sort());
});
for (const tab of TABS) test(`tab ${tab}: every view fits the screen`, async ({ page }) => {
  await openChart(page); await page.locator(`.tabs [data-tab="${tab}"]`).click(); expect.soft(await faults(page), tab).toEqual([]);
  // the first subnav row switches the views inside the tab; click by position, because every click redraws the page
  // on Jyotish that row is a list of groups, each with a row of its own
  const walk = async rowSel => {
  const row = page.locator(rowSel).first(), n = await row.count() ? await row.locator('button').count() : 0;
  for (let i = 0; i < n; i++) { const b = row.locator('button').nth(i); if (!await b.count()) break; const label = (await b.textContent()).trim(); if (/^(copy|download|save|print)/i.test(label)) continue; await b.click(); expect.soft(await faults(page), `${tab} > ${label}`).toEqual([]); }
  };
  const groups = page.locator('.pane [data-jgroup]'), g = await groups.count(); if (!g) return walk('.pane .subnav');
  for (let i = 0; i < g; i++) { await groups.nth(i).click(); await walk('.pane .jypanels'); }
});

test('every tab can be seen without scrolling sideways', async ({ page }) => {
  await openChart(page); const vw = page.viewportSize().width;
  for (const r of await page.locator('.tabs [data-tab]').evaluateAll(b => b.map(e => { const r = e.getBoundingClientRect(), s = e.parentElement.getBoundingClientRect(); return [e.dataset.tab, r.left >= s.left - 1 && r.right <= s.right + 1, r.right]; }))) { expect(r[1], `${r[0]} inside the strip`).toBe(true); expect(r[2]).toBeLessThanOrEqual(vw); }
});

for (const advanced of [true, false]) test(`the Threads row lines up with the layers in ${advanced ? 'Advanced' : 'Simple'}`, async ({ page }) => {
  // measure Threads itself: when the row wrapped, another control on the second line sat at the left and hid the fault
  await openChart(page, { advanced }); const x = l => l.evaluate(e => e.getBoundingClientRect().left);
  if (isPhone(page) && !advanced) await page.locator('[data-ctltoggle]').click();
  const threads = isPhone(page) ? page.locator('[data-thrtoggle]') : page.locator('.controls .lab', { hasText: 'Threads' }).first();
  expect(Math.abs(await x(threads) - await x(page.locator('.layers,.layerbar').first()))).toBeLessThanOrEqual(2);
});

test('the chart starts high on the page', async ({ page }) => {
  await openChart(page, { controls: false }); const top = await page.locator('.wheelwrap').evaluate(e => e.getBoundingClientRect().top + scrollY);
  // with the import message and a flag bar showing, and on a phone the controls folded as a new visitor finds them: 484 phone, 388 desktop, 319 tablet
  expect(top).toBeLessThan(isPhone(page) ? 500 : 390);
});

test('Sudarsana: planets in one sign stay apart in every house', async ({ page }) => {
  // made-up births on 4 May 2000, when seven planets stood within two signs; the twelve hours bring each sign to the Ascendant in turn
  test.setTimeout(90000); await knownVisitor(page); await page.goto(PAGE);
  for (let h = 0; h < 24; h += 2) {
    const chart = { format: 'orrery-chart', version: 1, name: `Made-up ${h}`, birth: { date: '2000-05-04', time: `${String(h).padStart(2, '0')}:00`, tz: 'UTC', lat: 10, lng: 0, place: 'Made-up place' } };
    await page.locator('#impfile').setInputFiles({ name: 'made-up.orrery.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(chart)) });
    await expect(page.locator('.msgbar')).toContainText(`Made-up ${h}`);
    await page.locator('.tabs [data-tab="jyotish"]').click(); await page.locator('.pane .subnav button', { hasText: 'Sudarsana' }).first().click();
    await expect(page.locator('svg[aria-label^="Sudarsana"]')).toBeVisible(); expect.soft(await faults(page), `${h}:00`).toEqual([]);
  }
});

for (const theme of ['dark', 'light']) test(`the controls meet AA contrast in the ${theme} theme`, async ({ page }) => {
  await openChart(page); await page.locator('#menubtn').click(); await page.locator(`#menu [data-theme-set="${theme}"]`).click();
  if (!await page.locator('#menu').isVisible()) await page.locator('#menubtn').click();
  expect.soft(await lowContrast(page, '#menu button'), 'menu').toEqual([]); await page.keyboard.press('Escape');
  await page.locator('[data-ovtoggle]').click(); await page.locator('#lotsbtn').click(); // one toggle on, the rest off
  expect.soft(await lowContrast(page, '.chartbar button, .chartbar select, .layers button, .layers select, .controls button, .controls select, .tabs button, .msgbar'), 'controls').toEqual([]);
});

const shortFooter = async page => {
  const f = page.locator('footer'); expect(await f.evaluate(e => parseFloat(getComputedStyle(e).fontSize))).toBeGreaterThanOrEqual(isPhone(page) ? 15 : 13);
  const lines = await f.locator('p').evaluateAll(ps => ps.map(p => Math.round(p.getBoundingClientRect().height / parseFloat(getComputedStyle(p).lineHeight))));
  expect(lines.length).toBeGreaterThan(0); expect(Math.max(...lines)).toBeLessThanOrEqual(3);
};
for (const theme of ['dark', 'light']) test(`the footer is short, readable and keeps its fold open in the ${theme} theme`, async ({ page }) => {
  await openChart(page); await page.locator('#menubtn').click(); await page.locator(`#menu [data-theme-set="${theme}"]`).click(); await page.keyboard.press('Escape');
  await shortFooter(page); const fold = page.locator('footer details');
  await expect(fold.locator('dl')).toBeHidden(); await fold.locator('summary').click(); await expect(fold.locator('dl')).toBeVisible();
  expect((await fold.locator('summary').boundingBox()).height).toBeGreaterThanOrEqual(24); expect(await faults(page)).toEqual([]); expect(await lowContrast(page, 'footer p,footer a,footer summary,footer dt,footer dd')).toEqual([]);
  await page.locator('.tabs [data-tab=positions]').click(); await expect(fold.locator('dl')).toBeVisible();
});

test('the birth form has the same short footer', async ({ page }) => {
  await page.goto(PAGE); await expect(page.locator('#chartform')).toBeVisible(); await shortFooter(page);
});
