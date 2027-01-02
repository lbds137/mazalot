// The curated "What's new" view: entry points, keyboard access, content rules, layout and contrast in both themes.
import { readFile } from 'node:fs/promises';
import { test, expect, openChart, knownVisitor, faults, lowContrast, lowText, isPhone, PAGE } from './helpers.mjs';

test('header version button opens and closes What\'s new on the start screen and keeps typed form text', async ({ page }) => {
  await page.goto(PAGE);
  await expect(page.locator('.brand h1')).toHaveAccessibleName('Mazalot Orrery');
  const vtag = page.locator('.vtag');
  await expect(vtag).toHaveJSProperty('tagName', 'BUTTON');
  await expect(vtag).toHaveAttribute('aria-expanded', 'false');
  await expect(vtag).toHaveAttribute('aria-label', /^What's new, version \d+\.\d+\.\d+$/);
  const box = await vtag.boundingBox();
  expect(box.width).toBeGreaterThanOrEqual(24);
  expect(box.height).toBeGreaterThanOrEqual(24);
  await page.locator('#f-name').fill('Draft Chart');
  await page.locator('#f-date').fill('1991-04-02');
  await vtag.focus();
  await page.keyboard.press('Enter');
  const wn = page.locator('#whatsnew');
  await expect(wn).toBeVisible();
  await expect(page.locator('#whatsnew-h')).toBeFocused();
  await expect(vtag).toHaveAttribute('aria-expanded', 'true');
  expect(await faults(page)).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(wn).toHaveCount(0);
  await expect(vtag).toBeFocused();
  await expect(page.locator('#f-name')).toHaveValue('Draft Chart');
  await expect(page.locator('#f-date')).toHaveValue('1991-04-02');
});

test.describe('Four places Library', () => {
  test.use({ navMode: 'places' });
  test('Library holds What\'s new beside About and credits in Simple and Advanced, and in Old tabs', async ({ page }) => {
    await openChart(page, { advanced: false, controls: false });
    await page.locator('[data-quarter=library]').click();
    const libBtn = page.locator('#qlist [data-whatsnew]');
    const aboutBtn = page.locator('#qlist [data-about]');
    await expect(libBtn).toBeVisible();
    await expect(aboutBtn).toBeVisible();
    await expect(page.locator('#qlist p').filter({ has: page.locator('[data-about]') }).locator('[data-whatsnew]')).toHaveCount(1);
    await libBtn.click();
    await expect(page.locator('#whatsnew')).toBeVisible();
    await expect(page.locator('#whatsnew-h')).toBeFocused();
    await page.locator('[data-wnclose]').click();
    await expect(page.locator('#whatsnew')).toHaveCount(0);
    await expect(libBtn).toBeFocused();

    // Switch to Old tabs, then to Advanced (on phones, Simple/Advanced lives in the menu)
    await page.locator('#menubtn').click();
    await page.locator('#menu [data-nav=tabs]').click();
    if (isPhone(page)) await page.locator('#menubtn').click();
    await page.locator('[data-adv="1"]').click();
    await page.locator('.tabs [data-tab=library]').click();
    const oldLibBtn = page.locator('.pane [data-whatsnew]');
    await expect(oldLibBtn).toBeVisible();
    await oldLibBtn.click();
    await expect(page.locator('#whatsnew')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(oldLibBtn).toBeFocused();

    // Back to Four places in Advanced
    await page.locator('#menubtn').click();
    await page.locator('#menu [data-nav=places]').click();
    await expect(page.locator('#qlist [data-whatsnew]')).toBeVisible();
  });

  test('opening What\'s new preserves unsent Find text on desktop and phone', async ({ page }) => {
    await openChart(page, { advanced: false, controls: false });
    if (isPhone(page)) await page.locator('[data-findfold]').click();
    await page.locator('#findq').fill('horary');
    await page.locator('.vtag').click();
    await expect(page.locator('#whatsnew')).toBeVisible();
    expect(await faults(page)).toEqual([]);
    await page.locator('[data-wnclose]').click();
    await expect(page.locator('#whatsnew')).toHaveCount(0);
    await expect(page.locator('#findq')).toBeVisible();
    await expect(page.locator('#findq')).toHaveValue('horary');
  });
});

test('content groups entries by year, month and day newest first, marks Advanced items, and omits small fixes', async ({ page }) => {
  await knownVisitor(page);
  await openChart(page);
  await page.locator('.vtag').click();
  const wn = page.locator('#whatsnew');
  await expect(wn).toBeVisible();
  expect(await wn.locator('.wnyear-label').allTextContents()).toEqual(['2027', '2026']);
  expect(await wn.locator('.wnmonth-label').allTextContents()).toEqual(['January', 'December']);
  const dayTimes = await wn.locator('.wnday-label time').evaluateAll(els => els.map(e => [e.getAttribute('datetime'), e.textContent.trim()]));
  expect(dayTimes[0]).toEqual(['2027-01-02', 'Saturday the 2nd']);
  expect(dayTimes[1]).toEqual(['2027-01-01', 'Friday the 1st']);
  expect(dayTimes[2]).toEqual(['2026-12-30', 'Wednesday the 30th']);
  expect(new Set(dayTimes.map(d => d[0])).size).toBe(dayTimes.length);
  const wnSrc = await readFile(new URL('../src/data/whats-new.js', import.meta.url), 'utf8');
  const wnData = new Function(`${wnSrc}\n;return WHATS_NEW;`)();
  const expectedTitles = wnData.entries.flatMap(e => e.items.map(([lead, , adv]) => adv === 'adv' ? `${lead} Advanced` : lead));
  const titles = await wn.locator('.wntitle').allTextContents();
  expect(titles.length).toBeGreaterThan(10);
  expect(titles.map(t => t.trim())).toEqual(expectedTitles);
  await expect(wn.locator('.wntitle', { hasText: /^What's new$/ })).toBeVisible();
  await expect(wn.locator('.wntitle', { hasText: /^Example chart on the first screen$/ })).toBeVisible();
  const horary = wn.locator('.wnitems li', { has: page.locator('.wntitle', { hasText: /^Horary\b/ }) });
  await expect(horary).toContainText('Advanced');
  await expect(wn.locator('.wntitle', { hasText: /^Corrected Vedic results$/ })).toBeVisible();
  const hyleg = wn.locator('.wnitems li', { has: page.locator('.wntitle', { hasText: /^Hyleg & kadkhuda\b/ }) });
  await expect(hyleg).toBeVisible();
  await expect(hyleg).toContainText('Advanced');
  const txt = await wn.innerText();
  expect(txt).not.toMatch(/Lila|Nevae|Lammy|PR #?\d+|TASK-\d+|check\/static|Playwright|CHANGELOG/i);
  expect(txt).not.toMatch(/\b1\.24\.1\b|\b1\.23\.1\b|\b1\.22\.4\b|\b1\.21\.11\b/);
  expect(await faults(page)).toEqual([]);
  // Clicking the version button a second time toggles What's new closed
  await page.locator('.vtag').click();
  await expect(wn).toHaveCount(0);
  await expect(page.locator('.vtag')).toBeFocused();
});

test('opening What\'s new preserves unsaved Notes and Paste JSON text, and Escape inside fields keeps it open', async ({ page }) => {
  await openChart(page);
  // Notes
  await page.locator('#menubtn').click();
  await page.locator('#menu [data-act=notes]').click();
  await page.locator('#nt-overview').fill('Draft overview note');
  await page.locator('.vtag').click();
  await expect(page.locator('#whatsnew')).toBeVisible();
  expect(await faults(page)).toEqual([]);
  await page.locator('#nt-overview').focus();
  await page.keyboard.press('Escape');
  await expect(page.locator('#whatsnew')).toBeVisible();
  await page.locator('[data-wnclose]').click();
  await expect(page.locator('#whatsnew')).toHaveCount(0);
  await expect(page.locator('#nt-overview')).toHaveValue('Draft overview note');
  await page.locator('[data-act=notes-save]').click();
  await page.locator('#menubtn').click();
  await page.locator('#menu [data-act=notes]').click();
  await expect(page.locator('#nt-overview')).toHaveValue('Draft overview note');
  await page.locator('[data-act=notes-close]').click();

  // Paste JSON
  await page.locator('#menubtn').click();
  await page.locator('#menu [data-act=paste]').click();
  await page.locator('#pastetxt').fill('{"format":"orrery-chart"');
  await page.locator('.vtag').click();
  await expect(page.locator('#whatsnew')).toBeVisible();
  expect(await faults(page)).toEqual([]);
  await page.locator('#pastetxt').focus();
  await page.keyboard.press('Escape');
  await expect(page.locator('#whatsnew')).toBeVisible();
  await page.locator('[data-wnclose]').click();
  await expect(page.locator('#whatsnew')).toHaveCount(0);
  await expect(page.locator('#pastetxt')).toHaveValue('{"format":"orrery-chart"');
});

for (const theme of ['dark', 'light']) {
  test(`What's new and the version button meet AA contrast in ${theme} theme`, async ({ page }) => {
    await page.addInitScript(t => localStorage.setItem('natal-orrery.theme', JSON.stringify(t)), theme);
    await openChart(page);
    expect(await lowContrast(page, '.vtag')).toEqual([]);
    await page.locator('.vtag').click();
    await expect(page.locator('#whatsnew')).toBeVisible();
    expect(await faults(page)).toEqual([]);
    expect(await lowContrast(page, '.vtag, #whatsnew button')).toEqual([]);
    const { low } = await lowText(page);
    expect(low).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}
