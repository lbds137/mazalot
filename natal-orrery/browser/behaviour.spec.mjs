import { test, expect, openChart, knownVisitor, isPhone, PAGE, EXAMPLE } from './helpers.mjs';
const advancedOn = page => page.evaluate(() => JSON.parse(localStorage.getItem('natal-orrery.advanced')));

test('a new visitor starts in Simple and stays there', async ({ page }) => {
  await page.goto(PAGE); expect(await advancedOn(page)).toBe(false); await page.reload(); expect(await advancedOn(page)).toBe(false);
  await page.locator('#impfile').setInputFiles(EXAMPLE); await expect(page.locator('.tabs [data-tab=guide]')).toBeVisible(); await expect(page.locator('[data-ovtoggle]')).toHaveCount(0); await expect(page.locator('#allbtn')).toBeVisible();
});

test('a browser that has used the page before stays in Advanced', async ({ page }) => {
  await knownVisitor(page); await page.goto(PAGE); expect(await advancedOn(page)).toBe(true);
});

test('import from the foot of the birth form brings the message on screen', async ({ page }) => {
  await knownVisitor(page); await page.goto(PAGE); await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await page.locator('#impfile').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('not a chart') });
  await expect(page.locator('.msgbar')).toBeInViewport();
});

test('the chart picker shows the date after a long name', async ({ page }) => {
  await openChart(page); expect(await page.locator('#chartsel option:checked').textContent()).toMatch(/\d{4}-\d{2}-\d{2}$/);
  const [need, has] = await page.locator('#chartsel').evaluate(s => { const c = document.createElement('canvas').getContext('2d'); c.font = getComputedStyle(s).font; return [c.measureText(s.selectedOptions[0].textContent).width, s.clientWidth - 30]; });
  expect(need).toBeLessThanOrEqual(has);
});

test('delete asks in the page and can be declined', async ({ page }) => {
  await openChart(page); page.on('dialog', () => { throw new Error('native dialog opened'); });
  await page.locator('#menubtn').click(); await page.locator('#menu [data-act=delete]').click();
  await expect(page.locator('#delno')).toBeFocused(); await page.locator('#delno').click(); await expect(page.locator('#chartsel option')).toHaveCount(1);
});

test('overlays switch on and off, count, and keep the panel open', async ({ page }) => {
  await openChart(page); const b = page.locator('[data-ovtoggle]'); await b.click(); await expect(b).toBeFocused();
  for (const id of ['allbtn', 'lotsbtn', 'decbtn', 'profbtn', 'antbtn', 'apobtn', 'alfbtn']) {
    const c = page.locator('#' + id); await expect(c).toHaveAttribute('aria-pressed', 'false'); await c.click();
    await expect(c).toHaveAttribute('aria-pressed', 'true'); await expect(b).toContainText('1 on'); await c.click(); await expect(b).toContainText('0 on');
  }
});

test('a divisional chart is picked from a list', async ({ page }) => {
  await openChart(page); const s = page.locator(isPhone(page) ? '#layersel' : '#varsel');
  await s.selectOption('D9'); await expect(s).toHaveValue('D9'); await expect(s).toBeFocused();
});

for (const advanced of [true, false]) test(`Find reaches folded controls from ${advanced ? 'Advanced' : 'Simple'}`, async ({ page }) => {
  await openChart(page, { advanced }); const find = page.locator('.findbar input');
  await find.fill('Decans'); await page.locator('.findopt', { hasText: 'Wheel control' }).first().click(); await expect(page.locator('#decbtn')).toBeInViewport();
  await find.fill('D9'); await page.locator('.findopt', { hasText: 'Divisional' }).first().click(); await expect(page.locator(isPhone(page) ? '#layersel' : '#varsel')).toHaveValue('D9');
});

test('the page has an icon that needs no second file', async ({ page }) => {
  await page.goto(PAGE); const href = await page.locator('link[rel=icon]').getAttribute('href'); expect(href).toMatch(/^data:image\/svg\+xml,/);
  expect(await page.evaluate(h => new Promise(r => { const i = new Image(); i.onload = () => r(true); i.onerror = () => r(false); i.src = h; }), href)).toBe(true);
});

test('the Summary follows an edited birth date', async ({ page }) => {
  await openChart(page); const tab = page.locator('.tabs [data-tab=summary]'), star = page.locator('.sumline', { hasText: 'Birth star' });
  await tab.click(); const before = await star.textContent();
  if (isPhone(page)) await page.locator('#menubtn').click();
  await page.locator('[data-act=edit]:visible').click(); await page.locator('#f-date').fill('1970-03-03'); await page.locator('#chartform [type=submit]').click();
  await tab.click(); await expect(star).toBeVisible(); expect(await star.textContent()).not.toBe(before);
});

test('the Shakta switch names its note only while the note is shown', async ({ page }) => {
  await openChart(page); const b = page.locator('#shaktabtn'), ov = page.locator('[data-ovtoggle]'); if (await ov.count()) await ov.click(); await expect(b).not.toHaveAttribute('aria-describedby', /./);
  await b.click(); await expect(b).toHaveAttribute('aria-describedby', 'shaktanote'); await expect(page.locator('#shaktanote')).toHaveCount(1);
});
