// TASK-128: What holds without a birth time — a Simple panel listing what holds all day, what
// shifted during the birth day, and what is always a noon guess, covering all ten claim families.
// All charts here are made-up data.
import { test, expect, PAGE, EXAMPLE, openChart, openInside, faults, lowText } from './helpers.mjs';

const MOVING = {
  format: 'orrery-chart', version: 2,
  name: 'Made-up moving day',
  birth: { date: '2003-04-05', time: null, tz: 'UTC', lat: 40, lng: 0, place: 'Example town' }
};
const STEADY = {
  format: 'orrery-chart', version: 2,
  name: 'Made-up steady day',
  birth: { date: '2001-05-16', time: null, tz: 'UTC', lat: 40, lng: 0, place: 'Example town' }
};
const FAMILIES = ['signs', 'star', 'angles', 'aspects', 'vargas', 'vedic', 'timing', 'reading', 'world', 'together'];

const importJson = async (page, obj, fileName = 'made-up.orrery.json') => {
  await page.locator('#impfile').setInputFiles({ name: fileName, mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(obj)) });
  await expect(page.locator('.msgbar')).toContainText('Imported');
};
const boxOf = (page, title) => page.locator('.pane .box', { has: page.locator('h3', { hasText: title }) });

test('Simple at 360px on a moving-Moon untimed day: banner opens panel, all 10 families present, AA contrast in both themes', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(PAGE);
  await importJson(page, MOVING, 'moving.orrery.json');
  const openBtn = page.locator('.tunote [data-notimeopen]');
  await expect(openBtn).toBeVisible();
  await openBtn.click();
  await expect(page.locator('.tunote [data-notimeopen]')).toHaveCount(0); // hidden while already on the panel

  const pane = page.locator('.pane');
  await expect(boxOf(page, 'What holds without a birth time')).toContainText('has no birth time');
  const hold = boxOf(page, 'Holds all day on this birth date');
  await expect(hold).toContainText('Sun');
  const holdBodies = await hold.locator('table tbody tr td:first-child').allTextContents();
  expect(holdBodies.some(t => /^☽\s*Moon$/.test(t.trim())), `Moon should be omitted when changing in both zodiacs: ${holdBodies.join(', ')}`).toBe(false); // Moon changed in both zodiacs on 2003-04-05

  const shifted = boxOf(page, 'Depends on the birth hour — noon guess only');
  await expect(shifted).toContainText(/Moon:.*Taurus or Gemini.*Aries or Taurus/s);
  await expect(shifted).toContainText(/Bharani or Krittika/);
  await expect(shifted).toContainText('Always a noon guess without a birth time');
  await expect(shifted).toContainText('D10 through D150');

  // All ten claim families present, none silent.
  const fams = await pane.locator('tr[data-family]').evaluateAll(els => els.map(e => e.dataset.family));
  expect(fams).toEqual(FAMILIES);

  expect(await faults(page), 'layout faults at 360px (dark)').toEqual([]);
  await page.evaluate(() => document.querySelectorAll('details.jyguess').forEach(d => { d.open = true; }));
  expect((await lowText(page)).low, 'dark theme AA contrast').toEqual([]);

  await page.locator('#menubtn').click();
  await page.locator('#menu [data-theme-set="light"]').click();
  await page.evaluate(() => document.querySelectorAll('details.jyguess').forEach(d => { d.open = true; }));
  expect((await lowText(page)).low, 'light theme AA contrast').toEqual([]);
});

test('untimed steady-Moon day: Moon sign, birth star and tithi hold all day while pada, angles and D10+ remain noon guesses', async ({ page }, ti) => {
  test.skip(ti.project.name !== 'desktop', 'logic check: one size is enough');
  await page.goto(PAGE);
  await importJson(page, STEADY, 'steady.orrery.json');
  await page.locator('.tunote [data-notimeopen]').click();

  const hold = boxOf(page, 'Holds all day on this birth date');
  await expect(hold).toContainText('Moon');
  await expect(hold).toContainText('Pisces');
  await expect(hold).toContainText('Aquarius');
  await expect(hold).toContainText('Shatabhisha');
  await expect(hold).toContainText('holds all day');
  await expect(hold).toContainText(/Lunar day \(tithi\):.*holds all day/);

  const shifted = boxOf(page, 'Depends on the birth hour — noon guess only');
  await expect(shifted).toContainText('pada');
  await expect(shifted).toContainText('Ascendant (Lagna)');
  await expect(shifted).toContainText('D10 through D150');
  await expect(shifted).toContainText('Reading: in plain words');
});

test('timed example chart renders with timed-chart lead copy and notimeData returns complete shape', async ({ page }, ti) => {
  test.skip(ti.project.name !== 'desktop', 'one size is enough');
  await openInside(page);
  await page.locator('#impfile').setInputFiles(EXAMPLE);
  await expect(page.locator('.msgbar')).toContainText('Imported');
  await page.locator('.tabs [data-tab=notime]').click();
  await expect(boxOf(page, 'What holds without a birth time')).toContainText('has a birth time entered');
  await expect(page.locator('.pane tr[data-family]')).toHaveCount(10);
  const d = await page.evaluate(() => T.notimeData());
  expect(d.bodies.length).toBe(12);
  expect(d.d9Shift).toContain('moon');
  expect(await faults(page), 'layout faults on timed chart').toEqual([]);
});

test('Four places (Simple): row sits under Chart -> Basics, opens cleanly, no "tab" wording, pinnable, searchable', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('natal-orrery.nav', '"places"'));
  await page.goto(PAGE);
  await importJson(page, MOVING, 'moving.orrery.json');
  const fold = page.locator('[data-listfold]');
  if (await fold.isVisible() && await fold.getAttribute('aria-expanded') !== 'true') await fold.click();
  await page.locator('[data-row="notime"]').click();
  await expect(page.locator('.panelhead h2')).toHaveText('What holds without a birth time');
  const txt = await page.locator('.pane').innerText();
  expect(txt.match(/.{0,25}(?<![.\w])tabs?\b.{0,25}/i), 'no "tab" wording in pane').toBeNull();
  expect(await faults(page), 'layout faults in Four places').toEqual([]);
  expect((await lowText(page)).low, 'contrast in Four places').toEqual([]);

  // Library and pin
  await page.locator('[data-quarter="library"]').first().click();
  await page.locator('#libq').fill('without a birth time');
  await page.locator('[data-lib="notime"]').click();
  await expect(page.locator('.panelhead h2')).toHaveText('What holds without a birth time');
  await page.locator('[data-pinset="notime"]').click();
  await expect(page.locator('[data-pinset="notime"]')).toContainText('★ Pinned');
});

test('Public mode on an untimed chart hides name, place, coordinates, zone and clock times while showing all 10 families', async ({ page }, ti) => {
  test.skip(ti.project.name !== 'desktop', 'privacy check: one size is enough');
  const pub = {
    format: 'orrery-chart', version: 2, redact: true,
    name: 'SECRET_NAME_CHECK',
    birth: { date: '2003-04-05', time: null, tz: 'America/Chicago', lat: 41.8781, lng: -87.6298, place: 'SECRET_PLACE_CHECK' }
  };
  await page.goto(PAGE);
  await importJson(page, pub, 'public-untimed.orrery.json');
  await page.locator('.tunote [data-notimeopen]').click();
  const pane = page.locator('.pane');
  const txt = await pane.innerText();
  for (const leak of ['SECRET_NAME_CHECK', 'SECRET_PLACE_CHECK', 'America/Chicago', '41.8781', '-87.6298']) {
    expect(txt, `public mode leak: ${leak}`).not.toContain(leak);
  }
  await expect(pane.locator('tr[data-family]')).toHaveCount(10);
});
