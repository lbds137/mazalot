// The row of pins: on every tab, with panels, dashas and layers in it, and the last few tools opened.
import { test, expect, EXAMPLE, openChart, openInside, openCtl, faults, lowText, isPhone } from './helpers.mjs';
const once = ti => test.skip(ti.project.name !== 'desktop', 'no layout here: one size is enough');
const row = page => page.locator('.pane .pinrow'), pin = (page, id) => row(page).locator(`[data-pin="${id}"]`), tab = (page, t) => page.locator(`.tabs [data-tab=${t}]`).click();
const kept = (page, key) => page.evaluate(k => JSON.parse(localStorage.getItem('natal-orrery.' + k)), key), keep = (page, key, v) => page.evaluate(([k, v]) => localStorage.setItem('natal-orrery.' + k, v), [key, JSON.stringify(v)]);
const findOpen = async (page, q) => { await page.locator('#findq').fill(q); await page.locator('#findres [role=option]').first().click(); };
const ids = page => row(page).locator('[data-pin]').evaluateAll(L => L.map(b => b.dataset.pin));

for (const advanced of [false, true]) test(`the row is on every tab in ${advanced ? 'Advanced' : 'Simple'}, with a star on each that holds a tool`, async ({ page }) => {
  await openChart(page, { advanced }); await keep(page, 'pins', ['aspects']); await page.reload();
  const tabs = await page.locator('.tabs [data-tab]').evaluateAll(L => L.map(b => b.dataset.tab)); expect(tabs).toContain('library'); expect(tabs.includes('guide')).toBe(!advanced);
  for (const t of tabs) { await tab(page, t); await expect.soft(pin(page, 'aspects'), t).toHaveText('★ Aspects'); await expect.soft(row(page).locator('[data-pinset]'), t).toHaveCount(['guide', 'library'].includes(t) ? 0 : 1); }
});

test('every panel and every dasha can be pinned and opened again from its pin', async ({ page }, ti) => {
  once(ti); await openInside(page); await page.locator('#impfile').setInputFiles(EXAMPLE); await expect(page.locator('.msgbar')).toContainText('Imported');
  const bad = await page.evaluate(() => {
    for (const k of ['west', 'vedic', 'world', 'yours']) { let b = document.querySelector(`[data-sys="${k}:adv"]`); if (!b) { document.querySelector('[data-sysopen]').click(); b = document.querySelector(`[data-sys="${k}:adv"]`); } b.click(); }
    T.S.advanced = true; const L = T.findIndex().filter(e => e.id && !/#/.test(e.id) && !/^layer:/.test(e.id));
    return { n: L.length, bad: L.filter(e => { T.pinOpen(e.id); T.render(); return e.id !== 'library' && (T.pinHere() !== e.id || /Something went wrong/.test(document.querySelector('.pane').textContent)); }).map(e => e.id + ' gave ' + T.pinHere()) };
  });
  expect(bad.n).toBeGreaterThan(100); expect(bad.bad).toEqual([]);
});

test('a dasha and a layer can be pinned; the pins stay after a reload and open what they name', async ({ page }) => {
  await openChart(page); await findOpen(page, 'shoola'); await row(page).getByRole('button', { name: 'Pin this dasha' }).click(); await expect(row(page).locator('[data-pinset="dasha:shoola"]')).toBeFocused(); await expect(pin(page, 'dasha:shoola')).toHaveAttribute('aria-current', 'true');
  await openCtl(page, 'layer'); const sel = isPhone(page) ? '#layersel' : '#varsel'; await page.locator(sel).selectOption('D9'); const star = page.locator('#ctlpanel [data-pinset="layer:D9"]'); await star.click(); await expect(star).toHaveAttribute('aria-pressed', 'true'); await expect(star).toBeFocused();
  await page.locator(sel).selectOption('D10'); await openCtl(page, 'date'); await page.reload(); await tab(page, 'aspects'); expect(await kept(page, 'pins')).toEqual(['dasha:shoola', 'layer:D9']);
  await expect(pin(page, 'layer:D9')).not.toHaveAttribute('aria-current', 'true'); await pin(page, 'layer:D9').click(); await expect(pin(page, 'layer:D9')).toHaveAttribute('aria-current', 'true'); await expect(page.locator('[data-ctltoggle=layer]')).toContainText('D9');
  await expect(page.locator('[data-ctltoggle=date]')).toHaveAttribute('aria-expanded', 'true'); // the open panel stays as it was
  if (isPhone(page)) await expect(page.locator('.wheelwrap')).toBeInViewport();
  await pin(page, 'dasha:shoola').click(); await expect(page.locator('#dxsel')).toHaveValue('shoola'); await expect(pin(page, 'dasha:shoola')).toBeFocused();
  expect(await faults(page)).toEqual([]); expect((await lowText(page)).low).toEqual([]);
});

test('the last tools opened are listed, newest first, without the panels that Find passed on its way', async ({ page }) => {
  await openChart(page); await tab(page, 'positions'); await findOpen(page, 'shoola'); await findOpen(page, 'midpoints'); await tab(page, 'aspects');
  await expect(row(page)).toContainText('Recent'); expect(await ids(page)).toEqual(['aspects', 'pro:mid', 'dasha:shoola', 'positions']);
  // a press keeps the keyboard on the chip, in view, though it moves to the front
  await pin(page, 'positions').focus(); await page.keyboard.press('Enter'); await expect(pin(page, 'positions')).toBeFocused(); await expect(pin(page, 'positions')).toBeInViewport({ ratio: .9 }); expect(await ids(page)).toEqual(['positions', 'aspects', 'pro:mid', 'dasha:shoola']);
  // a pinned one leaves the list, the Inspector never joins it, and both last through a reload
  await row(page).locator('[data-pinset]').click(); await tab(page, 'inspect'); expect((await ids(page)).slice(0, 4)).toEqual(['positions', 'aspects', 'pro:mid', 'dasha:shoola']); await page.reload(); expect((await ids(page)).slice(0, 4)).toEqual(['positions', 'aspects', 'pro:mid', 'dasha:shoola']);
});

test('damaged or outdated pins do no harm, and one whose system is off waits', async ({ page }, ti) => {
  once(ti); await openChart(page); await keep(page, 'pins', [7, null, 'gone:x', 'layer:none', 'dasha:none', 'aspects', 'timing:now', 'layer:D9', 'dasha:shoola']); await keep(page, 'recent', { a: 1 }); await page.reload(); await tab(page, 'library');
  expect((await ids(page)).slice(0, 4)).toEqual(['aspects', 'timing:now', 'layer:D9', 'dasha:shoola']); await expect(pin(page, 'timing:now')).toHaveText('★ Timing: Now');
  await keep(page, 'systems', { vedic: 'off' }); await page.reload(); expect((await ids(page)).slice(0, 2)).toEqual(['aspects', 'timing:now']); await expect(pin(page, 'layer:D9')).toHaveCount(0); await expect(pin(page, 'dasha:shoola')).toHaveCount(0);
});

test('without a birth time a pinned layer that needs one says so and leaves the wheel alone', async ({ page }, ti) => {
  once(ti); await openInside(page);
  await page.evaluate(() => { localStorage.setItem('natal-orrery.pins', '["layer:D10","layer:sidereal"]'); localStorage.setItem('natal-orrery.charts', JSON.stringify([{ id: 'a', name: 'Made-up one', date: '1990-05-14', time: null, tz: 'UTC', lat: 40, lng: 20 }])); }); await page.reload();
  await expect(pin(page, 'layer:D10')).toContainText('(needs time)'); const was = await page.evaluate(() => T.S.layer); await pin(page, 'layer:D10').click({ force: true }); await expect(page.locator('.msgbar')).toContainText('needs the birth time'); expect(await page.evaluate(() => T.S.layer)).toBe(was);
  await pin(page, 'layer:sidereal').click(); expect(await page.evaluate(() => T.S.layer)).toBe('sidereal'); await expect(page.locator('.msgbar')).toHaveCount(0);
});

test('unpinning takes a pin away, and four of the twelve recent tools kept are shown', async ({ page }, ti) => {
  once(ti); await openChart(page); await tab(page, 'aspects');
  await row(page).locator('[data-pinset]').click(); expect(await kept(page, 'pins')).toEqual(['aspects']);
  await row(page).locator('[data-pinset]').click(); expect(await kept(page, 'pins')).toEqual([]); await expect(row(page).locator('[data-pinset]')).toHaveAttribute('aria-pressed', 'false');
  const many = ['positions', 'threads', 'synastry', 'pro:mid', 'pro:dial', 'pro:harm', 'pro:lots', 'pro:acg', 'pro:parans', 'world:hebrew', 'world:bazi', 'world:maya', 'world:tibet'];
  await keep(page, 'recent', many); await page.reload(); await tab(page, 'aspects');
  await expect.poll(async () => (await kept(page, 'recent')).length).toBe(12);
  expect(await ids(page)).toEqual(['aspects', 'positions', 'threads', 'synastry']);
});

test('on a phone a layer pin brings the wheel into view from far down the page', async ({ page }) => {
  test.skip(!isPhone(page), 'the phone layout');
  await openChart(page, { controls: false }); await keep(page, 'pins', ['layer:sidereal']); await page.reload(); await tab(page, 'positions');
  await pin(page, 'layer:sidereal').evaluate(e => e.scrollIntoView({ block: 'start' }));
  await expect(page.locator('.wheelwrap')).not.toBeInViewport();
  await pin(page, 'layer:sidereal').click(); await expect(page.locator('.wheelwrap')).toBeInViewport();
});
