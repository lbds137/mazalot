import { test, expect, PAGE, EXAMPLE, openChart, faults } from './helpers.mjs';

// TASK-127: the plain-words whole-chart reading. The example chart is made-up data (its label is pinned
// elsewhere); July 15 puts the Sun in Cancer in the tropical chart whatever the clock, so that one value
// is pinned here and the rest is pinned by shape.
const importExample = async page => { await page.locator('#impfile').setInputFiles(EXAMPLE); await expect(page.locator('.msgbar')).toContainText('Imported'); };
const PW_BOXES = ['Your chart, in plain words', 'Sun, Moon and rising', 'The other planets', 'Your strongest links'];

test('Simple: the Reading tab opens with the plain-words reading above the written one', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 }); // the narrow path must run on more than the phone projects
  await page.goto(PAGE); await importExample(page);
  await page.locator('.tabs [data-tab=reading]').click();
  const pane = page.locator('.pane');
  for (const t of PW_BOXES) await expect(pane.locator('.box', { has: page.locator('h3', { hasText: t }) })).toHaveCount(1);
  // the reading stands above the existing written one, and every part names why it says what it says
  const plain = await pane.textContent();
  expect(plain.indexOf('Your chart, in plain words'), 'the plain reading opens the tab').toBeGreaterThanOrEqual(0);
  expect(plain.indexOf('Your chart, in plain words'), 'it stands above the written reading').toBeLessThan(plain.indexOf('Every element in this chart'));
  expect(await page.locator('.pane .box').filter({ hasText: 'Your chart, in plain words' }).locator('details.jyguess[data-method=plainwords]').count()).toBe(1);
  for (const t of PW_BOXES.slice(1)) await expect(page.locator('.pane .box').filter({ hasText: t }).locator('details.jyguess[data-method=plainwords]').first()).toBeAttached();
  expect(await page.locator('.pane').evaluate(p => p.querySelectorAll('details.jyguess[data-method=plainwords]').length), 'four parts, each with its own why-note').toBeGreaterThanOrEqual(4);
  await expect(pane).toContainText(/Sun in Cancer, \d+(st|nd|rd|th) house/);
  await expect(pane).toContainText(/Rising sign: \w+/);
  await expect(pane).toContainText(/\w+ (linked to|pulls against) \w+ \((together|in flow|a nudge|tension|a pull)\)/); // links carry their kind in the heading
  expect(await faults(page), 'layout faults in Simple at a phone width').toEqual([]);
});

test('Advanced: the picker reaches it on its own, without the written reading', async ({ page }) => {
  await openChart(page); // the example chart, advanced mode
  await page.locator('.tabs [data-tab=reading]').click();
  const chips = page.locator('.pane .picker [data-rsub]');
  await expect(chips).toHaveCount(3);
  await expect(chips.first()).toHaveText('In plain words'); // it leads, before "This chart" and "Across all charts"
  await chips.first().click();
  const pane = page.locator('.pane');
  await expect(pane).toContainText('Your chart, in plain words');
  for (const t of PW_BOXES.slice(1)) await expect(pane.locator('.box', { has: page.locator('h3', { hasText: t }) })).toHaveCount(1);
  await expect(pane).not.toContainText('Every element in this chart'); // the written reading stays behind its own chip
  await expect(pane).toContainText(/Sun in Cancer, \d+(st|nd|rd|th) house/);
  expect(await faults(page), 'layout faults in Advanced').toEqual([]);
});
