// TASK-132: Horary house-system buttons show what changed right beside the buttons
// (or plainly say nothing changed for this question) plus a one-line explanation of each system.
// All charts and moments here are made up.
import { test, expect, PAGE, openChart, openCtl, knownVisitor, faults, lowContrast, lowText } from './helpers.mjs';

const MADE_UP_UK = {
  format: 'orrery-chart', version: 2,
  name: 'Made-up horary chart (UK)',
  birth: { date: '2025-03-01', time: '12:00', tz: 'UTC', lat: 51.5, lng: -0.1, place: 'Example city' }
};
const MADE_UP_POLAR = {
  format: 'orrery-chart', version: 2,
  name: 'Made-up horary chart (polar)',
  birth: { date: '2025-06-21', time: '12:00', tz: 'UTC', lat: 74, lng: 15, place: 'Example polar station' }
};

const importAndOpenHorary = async (page, chart, dtLocal) => {
  await knownVisitor(page);
  await page.goto(PAGE);
  await page.locator('#impfile').setInputFiles({ name: 'made-up.orrery.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(chart)) });
  await expect(page.locator('.msgbar')).toContainText('Imported');
  if (dtLocal) {
    await openCtl(page, 'date');
    await page.locator('#dt').fill(dtLocal);
    await page.locator('#dt').dispatchEvent('change');
  }
  await page.locator('.tabs [data-tab=western]').click();
  await page.locator('[data-v5="wxSub:wxhor"]').click();
  await expect(page.locator('.pane h3').first()).toHaveText('Horary');
};

const housesFromTable = page => page.locator('.pane h4', { hasText: 'The whole chart' }).locator('xpath=following-sibling::div[1]//tbody/tr').evaluateAll(rows =>
  Object.fromEntries(rows.map(r => {
    const tds = [...r.querySelectorAll('td')];
    return [tds[0].textContent.replace(/\s*℞\s*/g, '').trim(), tds[2].textContent.trim()];
  }))
);

test('initial state lists one-line descriptions right beside the buttons with no change banner yet', async ({ page }) => {
  await openChart(page);
  await page.locator('.tabs [data-tab=western]').click();
  await page.locator('[data-v5="wxSub:wxhor"]').click();
  await expect(page.locator('.pane .wxhor-diff')).toHaveCount(0);
  const guide = page.locator('.pane .wxhor-guide');
  await expect(guide).toBeVisible();
  await expect(guide.locator('li')).toHaveCount(3);
  await expect(guide).toContainText('Regiomontanus:');
  await expect(guide).toContainText('Placidus:');
  await expect(guide).toContainText('Whole sign:');
  // Positioned immediately after the Houses chip group.
  const isAdjacent = await page.evaluate(() => {
    const grp = document.querySelector('.pane [role="group"][aria-label="Houses"]');
    return !!grp && grp.nextElementSibling?.classList.contains('wxhor-guide');
  });
  expect(isAdjacent).toBe(true);
});

test('switching Placidus → Whole sign shows moved planets matching the table and preserves focus', async ({ page }) => {
  await importAndOpenHorary(page, MADE_UP_UK, '2025-03-01T18:00');
  const plac = page.locator('.pane [data-v5="wxHorSys:placidus"]');
  await plac.click();
  await expect(plac).toBeFocused();
  await expect(plac).toHaveAttribute('aria-pressed', 'true');
  // Non-polar same-houses branch: Regiomontanus → Placidus agrees for this question.
  const diff = page.locator('.pane .wxhor-diff');
  await expect(diff).toHaveAttribute('role', 'status');
  await expect(diff).toContainText('Regiomontanus → Placidus:');
  await expect(diff).toContainText('nothing changed for this question');
  const before = await housesFromTable(page);

  const whole = page.locator('.pane [data-v5="wxHorSys:whole"]');
  await whole.click();
  await expect(whole).toBeFocused();
  await expect(whole).toHaveAttribute('aria-pressed', 'true');
  const after = await housesFromTable(page);

  const changed = Object.keys(before).filter(k => before[k] !== after[k]);
  expect(changed.length, 'expected at least one planet to change house').toBeGreaterThan(0);
  await expect(diff).toContainText('Placidus → Whole sign:');
  for (const name of changed) {
    await expect(diff).toContainText(`${name} moved from the ${before[name]} to the ${after[name]}`);
  }
  await expect(diff).toContainText('Mars moved from the 10th to the 11th');
  // Positioned immediately after the Houses chip group and before the guide list.
  const order = await page.evaluate(() => {
    const grp = document.querySelector('.pane [role="group"][aria-label="Houses"]');
    return [grp?.nextElementSibling?.className, grp?.nextElementSibling?.nextElementSibling?.className];
  });
  expect(order[0]).toContain('wxhor-diff');
  expect(order[1]).toContain('wxhor-guide');
});

test('matter-house sign change reports new ruler or same ruler accurately', async ({ page }) => {
  await importAndOpenHorary(page, MADE_UP_UK, '2025-03-01T12:00');
  // 2nd house: Regiomontanus Leo (Sun) → Placidus Cancer (Moon)
  await page.locator('#wxtopic').selectOption('2');
  await page.locator('.pane [data-v5="wxHorSys:placidus"]').click();
  const diff = page.locator('.pane .wxhor-diff');
  await expect(diff).toContainText('The 2nd house moved from Leo to Cancer, so Moon now rules the matter instead of Sun.');

  // Changing #wxtopic clears the diff cleanly.
  await page.locator('#wxtopic').selectOption('8');
  await expect(page.locator('.pane .wxhor-diff')).toHaveCount(0);

  // 8th house: Placidus Capricorn (Saturn) → Regiomontanus Aquarius (Saturn)
  await page.locator('.pane [data-v5="wxHorSys:regiomontanus"]').click();
  await expect(diff).toContainText('The 8th house moved from Capricorn to Aquarius (still ruled by Saturn).');
});

test('polar chart reports Saturn caution change and fallback nothing-changed message', async ({ page }) => {
  await importAndOpenHorary(page, MADE_UP_POLAR, '2025-06-21T12:00');
  const diff = page.locator('.pane .wxhor-diff');
  await page.locator('.pane [data-v5="wxHorSys:placidus"]').click();
  await expect(diff).toContainText('Regiomontanus → Placidus:');
  await expect(diff).toContainText('Saturn moved from the 6th to the 7th (adds a caution below)');

  await page.locator('.pane [data-v5="wxHorSys:whole"]').click();
  await expect(diff).toContainText('Placidus → Whole sign:');
  await expect(diff).toContainText('nothing changed — Placidus was already falling back to whole signs at this latitude.');
});

test('re-clicking active button and toggling colour theme preserve the diff (never X → X)', async ({ page }) => {
  await importAndOpenHorary(page, MADE_UP_UK, '2025-03-01T18:00');
  await page.locator('.pane [data-v5="wxHorSys:whole"]').click();
  const diff = page.locator('.pane .wxhor-diff');
  const text = await diff.innerText();
  expect(text).toContain('Regiomontanus → Whole sign:');
  // Re-click Whole sign
  await page.locator('.pane [data-v5="wxHorSys:whole"]').click();
  await expect(diff).toHaveText(text);
  expect(await diff.innerText()).not.toContain('Whole sign → Whole sign');
  // Toggle theme to light
  await page.locator('#menubtn').click();
  await page.locator('#menu [data-theme-set="light"]').click();
  await page.keyboard.press('Escape');
  await expect(diff).toHaveText(text);
});

test('phone 360px layout and AA contrast pass in dark and light themes', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await importAndOpenHorary(page, MADE_UP_UK, '2025-03-01T18:00');
  await page.locator('.pane [data-v5="wxHorSys:whole"]').click();
  await expect(page.locator('.pane .wxhor-diff')).toBeVisible();
  expect(await faults(page), 'layout faults at 360px (dark)').toEqual([]);
  expect(await lowContrast(page, '.pane .wxhor-diff, .pane .wxhor-guide, .pane [data-v5^="wxHorSys:"]'), 'controls contrast (dark)').toEqual([]);
  expect((await lowText(page)).low, 'page AA text contrast (dark)').toEqual([]);

  await page.locator('#menubtn').click();
  await page.locator('#menu [data-theme-set="light"]').click();
  await page.keyboard.press('Escape');
  expect(await faults(page), 'layout faults at 360px (light)').toEqual([]);
  expect(await lowContrast(page, '.pane .wxhor-diff, .pane .wxhor-guide, .pane [data-v5^="wxHorSys:"]'), 'controls contrast (light)').toEqual([]);
  expect((await lowText(page)).low, 'page AA text contrast (light)').toEqual([]);
});

test.describe('Four places layout', () => {
  test.use({ navMode: 'places' });
  test('Horary house buttons work in Four places with no "tab" wording', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('natal-orrery.theme', '"dark"'));
    await page.goto(PAGE);
    await page.locator('#impfile').setInputFiles({ name: 'made-up.orrery.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(MADE_UP_UK)) });
    await expect(page.locator('.msgbar')).toContainText('Imported');
    await openCtl(page, 'date');
    await page.locator('#dt').fill('2025-03-01T18:00');
    await page.locator('#dt').dispatchEvent('change');
    // Known visitor starts in Advanced; open Horary from Timing → Choose or ask.
    await page.locator('[data-quarter=timing]').first().click();
    const fold = page.locator('[data-listfold]');
    if (await fold.isVisible() && await fold.getAttribute('aria-expanded') !== 'true') await fold.click();
    const row = page.locator('[data-row="western:wxhor"]');
    if (!await row.isVisible()) await page.locator('details.qgroup', { has: row }).locator('summary').click();
    await row.click();
    await expect(page.locator('.pane h3').first()).toHaveText('Horary');
    await page.locator('.pane [data-v5="wxHorSys:whole"]').click();
    await expect(page.locator('.pane .wxhor-diff')).toContainText('Mars moved from the 10th to the 11th');
    expect(await page.locator('.pane').innerText()).not.toMatch(/(?<![.\w])tabs?\b/i);
  });
});
