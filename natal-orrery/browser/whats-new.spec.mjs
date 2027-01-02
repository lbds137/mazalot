// The curated "What's new" view: entry points, keyboard access, content rules, layout and contrast in both themes.
import { test, expect, openChart, knownVisitor, faults, lowContrast, lowText, isPhone, PAGE } from './helpers.mjs';

test('header version button opens and closes What\'s new on the start screen', async ({ page }) => {
  await page.goto(PAGE);
  const vtag = page.locator('.vtag');
  await expect(vtag).toHaveJSProperty('tagName', 'BUTTON');
  await expect(vtag).toHaveAttribute('aria-expanded', 'false');
  await expect(vtag).toHaveAttribute('aria-label', /^What's new, version \d+\.\d+\.\d+$/);
  const box = await vtag.boundingBox();
  expect(box.width).toBeGreaterThanOrEqual(24);
  expect(box.height).toBeGreaterThanOrEqual(24);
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
});

test('content lists months newest first, marks Advanced items, and omits small fixes', async ({ page }) => {
  await knownVisitor(page);
  await openChart(page);
  await page.locator('.vtag').click();
  const wn = page.locator('#whatsnew');
  await expect(wn).toBeVisible();
  const months = await wn.locator('.wnmonth h3').allTextContents();
  expect(months.length).toBeGreaterThanOrEqual(2);
  expect(months[0]).toBe('January 2027');
  expect(months[1]).toBe('December 2026');
  const leads = await wn.locator('.wnlist li b').allTextContents();
  expect(leads.length).toBeGreaterThan(10);
  expect(leads[0]).toBe("What's new:");
  const horary = wn.locator('.wnlist li', { hasText: 'Horary:' });
  await expect(horary).toContainText('Advanced');
  await expect(wn.locator('.wnlist li', { hasText: 'Corrected Vedic results:' })).toBeVisible();
  const hyleg = wn.locator('.wnlist li', { hasText: 'Hyleg & kadkhuda:' });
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
