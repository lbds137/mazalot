// The three buttons over the wheel (Layer, Date, Display) and the place of the wheel on the page.
import { test, expect, openChart, openCtl, openInside, isPhone, faults } from './helpers.mjs';

const but = (page, k) => page.locator(`[data-ctltoggle=${k}]`);
const pickLayer = async (page, name) => { await openCtl(page, 'layer'); await (isPhone(page) ? page.locator('#layersel').selectOption(name) : page.locator(`[data-layer=${name}]`).click()); };

test('Layer, Date and Display say what they are set to and open one at a time', async ({ page }) => {
  await openChart(page, { controls: false }); const panel = page.locator('#ctlpanel');
  await expect(page.locator('[data-ctltoggle]')).toHaveCount(3); await expect(panel).toHaveCount(0);
  await expect(but(page, 'layer')).toContainText('Layer: Natal · Tropical'); await expect(but(page, 'date')).toContainText('Date: now · birthplace'); await expect(but(page, 'display')).toContainText('Display: 0 on');
  expect(await faults(page)).toEqual([]);
  for (const [k, inside] of [['layer', isPhone(page) ? '#layersel' : '.layers [data-layer=tropical]'], ['date', '#dt'], ['display', '[data-legend]']]) {
    const b = but(page, k); await b.click(); await expect(b).toBeFocused(); await expect(page.locator(inside)).toBeVisible(); await expect(panel).toHaveCount(1);
    await expect(page.locator('[data-ctltoggle][aria-expanded=true]')).toHaveCount(1); await expect(b).toHaveAttribute('aria-expanded', 'true'); await expect(b).toHaveAttribute('aria-controls', 'ctlpanel');
  }
  const serpent = page.locator('#ctlpanel [data-thread=serpent]'); await serpent.click(); await expect(but(page, 'display')).toContainText('1 on'); await serpent.click(); await expect(but(page, 'display')).toContainText('0 on');
  await but(page, 'display').click(); await expect(panel).toHaveCount(0); await expect(but(page, 'display')).toBeFocused();
});

test('the Date button follows the steps under Timing', async ({ page }) => {
  await openChart(page, { controls: false }); await page.locator('.tabs [data-tab=timing]').click(); const steps = page.locator('[data-tstep]'), more = page.locator('[data-stepsmore]'), b = but(page, 'date');
  await expect(steps).toHaveCount(isPhone(page) ? 5 : 10); await page.locator('[data-tstep="365.24"]').click(); await expect(b).not.toContainText('now');
  expect(+(await b.textContent()).match(/\d{4}/)[0]).toBe(new Date(Date.now() + 365.24 * 864e5).getFullYear());
  if (isPhone(page)) { await more.click(); await expect(more).toBeFocused(); await expect(steps).toHaveCount(10); } else await expect(more).toHaveCount(0);
  await page.locator('[data-tstep="now"]').click(); await expect(b).toContainText('now');
});

test('a year that the layer needs stays in sight with every panel closed; Find opens the right panel, and a reload keeps it', async ({ page }) => {
  await openChart(page, { controls: false }); await pickLayer(page, 'return'); await expect(but(page, 'layer')).toContainText('Solar return');
  await but(page, 'layer').click(); await expect(page.locator('#ctlpanel')).toHaveCount(0); await expect(page.locator('#sry')).toBeVisible();
  await page.locator('#findq').fill('all points'); await page.locator('.findopt').first().click(); await expect(page.locator('#allbtn')).toBeVisible(); await expect(but(page, 'display')).toHaveAttribute('aria-expanded', 'true');
  await page.reload(); await expect(page.locator('[data-legend]')).toBeVisible();
});

test('a trial birth time shows on the Layer button while its panel is closed', async ({ page }) => {
  await openChart(page, { controls: false }); await pickLayer(page, 'sidereal'); const b = but(page, 'layer'), slider = page.locator('#rectrng'); await expect(b).not.toContainText('birth time');
  await slider.fill('60'); await slider.dispatchEvent('change'); await b.click(); await expect(slider).toHaveCount(0); await expect(b).toContainText('birth time +60s');
});

test('while the 3D view plays, the Date button follows the motion', async ({ page }) => {
  await openChart(page, { controls: false }); await pickLayer(page, 'transits'); await but(page, 'layer').click(); await page.locator('[data-view=orrery3d]').click();
  const b = but(page, 'date'), play = page.locator('[data-act=play3d]'); await expect(b).toContainText('now');
  await play.click(); await expect(b).not.toContainText('now', { timeout: 10000 }); await play.click();
});

for (const advanced of [true, false]) test(`the open panels line up with the buttons and fit the screen in ${advanced ? 'Advanced' : 'Simple'}`, async ({ page }) => {
  await openChart(page, { advanced }); const left = sel => page.locator(sel).first().evaluate(e => e.getBoundingClientRect().left);
  for (const [k, first] of [['layer', '.layers,.layerbar'], ['date', '#ctlpanel label'], ['display', '#ctlpanel .lab']]) {
    await openCtl(page, k); expect(Math.abs(await left(first) - await left('[data-ctltoggle]')), k).toBeLessThanOrEqual(2); expect(await faults(page), k).toEqual([]);
  }
});

test('the wheel starts high, and wider than a phone all of it is on the first screen', async ({ page }) => {
  await openChart(page, { controls: false }); await page.reload();
  const box = () => page.locator('.wheelwrap .wscroll').evaluate(e => { const r = e.getBoundingClientRect(); return { top: r.top + scrollY, bottom: r.bottom + scrollY }; });
  // with a flag bar showing and the panels closed, as a new visitor finds them: 611 small phone, 592 phone, 303 tablet, 278 desktop; before the three buttons 633, 614, 423, 354
  expect((await box()).top).toBeLessThan(isPhone(page) ? 613 : 320); if (isPhone(page)) return;
  expect((await box()).bottom).toBeLessThanOrEqual(page.viewportSize().height);
  await page.setViewportSize({ width: 1366, height: 768 }); // a small laptop, in every drawing
  for (const v of await page.locator('[data-view]').evaluateAll(l => l.map(e => e.dataset.view))) {
    await page.locator(`[data-view="${v}"]`).click();
    const bottom = await page.locator('.wheelwrap').evaluate(e => Math.max(...[...e.querySelectorAll('.wscroll,canvas')].map(d => d.getBoundingClientRect().bottom + scrollY)));
    expect(bottom, v).toBeGreaterThan(300); expect(bottom, v).toBeLessThanOrEqual(768);
  }
});

for (const [saved, open] of [['true', 'display'], ['false', ''], ['"foo"', ''], ['"date"', 'date']]) test(`a saved ${saved} for the panels opens ${open || 'none'}`, async ({ page }) => {
  // before there were three buttons, true meant that the phone's one fold was open
  await page.addInitScript(v => localStorage.setItem('natal-orrery.controls', v), saved); await openChart(page, { controls: false });
  await expect(page.locator('[data-ctltoggle]')).toHaveCount(3); const on = page.locator('[data-ctltoggle][aria-expanded=true]'); await expect(on).toHaveCount(open ? 1 : 0); if (open) await expect(on).toHaveAttribute('data-ctltoggle', open);
});

test('without a birth time, and with its note above the wheel, the wheel is still all on the first screen', async ({ page }) => {
  test.skip(isPhone(page), 'on a phone the wheel is under the name and the buttons'); await openInside(page);
  await page.evaluate(() => { T.CHARTS.splice(0, Infinity, { id: 'a', name: 'Made-up one', date: '1990-05-14', time: null, tz: 'UTC', lat: 40, lng: 20 }); T.loadChart(T.CHARTS[0]); T.render(); });
  if (await page.locator('[data-ctltoggle][aria-expanded=true]').count()) await page.locator('[data-ctltoggle][aria-expanded=true]').click();
  await expect(page.locator('.note.tunote')).toBeVisible();
  for (const [width, height] of [[page.viewportSize().width, page.viewportSize().height], [1366, 768]]) {
    await page.setViewportSize({ width, height }); const bottom = await page.locator('.wheelwrap .wscroll').evaluate(e => e.getBoundingClientRect().bottom + scrollY);
    expect(bottom, `${width}`).toBeGreaterThan(300); expect(bottom, `${width}`).toBeLessThanOrEqual(height);
  }
});

test('on a computer the wheel stays in view while you read, and scrolls away while a panel is open', async ({ page }, ti) => {
  test.skip(ti.project.name !== 'desktop', 'one column on the smaller screens'); await openChart(page, { controls: false }); await page.locator('.tabs [data-tab=positions]').click();
  const top = () => page.locator('.wheelwrap').evaluate(e => e.getBoundingClientRect().top); await page.evaluate(() => scrollTo(0, 1200)); expect(await top()).toBeGreaterThanOrEqual(0);
  await page.evaluate(() => scrollTo(0, 0)); await openCtl(page, 'display'); await page.evaluate(() => scrollTo(0, 1200)); expect(await top()).toBeLessThan(0);
});
