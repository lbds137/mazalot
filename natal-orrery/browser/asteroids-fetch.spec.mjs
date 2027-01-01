import { test, expect, PAGE, openChart } from './helpers.mjs';
import { fileURLToPath } from 'node:url';
const ASTEROIDS = fileURLToPath(new URL('../optional/Natal_Orrery-asteroids.js', import.meta.url));
const KEY = 'natal-orrery.astdata';
const openAstPane = async page => { await page.locator('.tabs [data-tab=pro]').click(); await page.locator('[data-pro="sub:ast"]').click(); };
// the file the route serves is the committed optional file itself: the same bytes the project site serves
const serveAsteroids = (page, hit) => page.route('**/Natal_Orrery-asteroids.js', r => { hit.n++; r.fulfill({ path: ASTEROIDS, contentType: 'text/javascript' }); });

test('the pane button fetches the file, keeps it, and nothing is fetched before the press', async ({ page }) => {
  const hit = { n: 0 }; await serveAsteroids(page, hit);
  await openChart(page); await openAstPane(page);
  await expect(page.locator('.pane')).toContainText('No asteroid file is loaded');
  await expect(page.locator('.pane .astrow')).toHaveCSS('column-gap', '8px'); // the Load and Get buttons keep a normal gap
  expect(hit.n, 'nothing is fetched before the press').toBe(0);
  await page.locator('.pane [data-astfetch]').click();
  await expect(page.locator('.msgbar')).toContainText('Asteroid file fetched and kept');
  await expect(page.locator('.pane')).toContainText('1181 Lilith');
  await expect(page.locator('.pane table').first()).toContainText('Chiron');
  await expect(page.locator('.pane')).toContainText('Swiss Ephemeris', { ignoreCase: true }); // the licence note stays
  await expect(page.locator('.pane [data-astfetch]')).toHaveCount(0); // stored: the offer goes
  expect(hit.n).toBe(1);
  expect(await page.evaluate(k => localStorage.getItem(k) !== null, KEY)).toBe(true);
  await page.reload(); await openAstPane(page);
  await expect(page.locator('.pane table').first()).toContainText('Chiron');
});

test('a saved copy of the page falls back to the site the page names', async ({ page }) => {
  const hit = { n: 0 };
  await page.route('https://lbds137.github.io/mazalot/Natal_Orrery-asteroids.js', r => { hit.n++; r.fulfill({ path: ASTEROIDS, contentType: 'text/javascript' }); });
  await openChart(page); await openAstPane(page);
  await page.locator('.pane [data-astfetch]').click();
  await expect(page.locator('.msgbar')).toContainText('Asteroid file fetched');
  expect(hit.n, 'the fallback reached the site the page names').toBe(1);
});

test('the first-visit guide offers the same button, and it fetches on press', async ({ page }) => {
  const hit = { n: 0 }; await serveAsteroids(page, hit);
  await page.goto(PAGE); // a fresh browser lands on the birth form; the guide follows the first chart
  await page.locator('button:has-text("See an example chart")').click(); // the made-up example opens the onboarding
  const btn = page.locator('[data-astfetch]');
  await expect(btn).toBeVisible();
  expect(hit.n, 'nothing is fetched before the press').toBe(0);
  await btn.click();
  await expect(page.locator('.msgbar')).toContainText('Asteroid file fetched and kept');
  expect(hit.n).toBe(1);
});

test('a fetch that cannot reach the site says so, and the Load button still works', async ({ page }) => {
  await page.route('**/Natal_Orrery-asteroids.js', r => r.abort());
  await openChart(page); await openAstPane(page);
  await page.locator('.pane [data-astfetch]').click();
  await expect(page.locator('.pane')).toContainText('could not be fetched');
  expect(await page.evaluate(k => localStorage.getItem(k), KEY)).toBe(null);
  await page.locator('input[data-astfile]').setInputFiles(ASTEROIDS);
  await expect(page.locator('.pane')).toContainText('1181 Lilith');
});

test('a fetch that fails from the guide says so where the guide button sits', async ({ page }) => {
  await page.route('**/Natal_Orrery-asteroids.js', r => r.abort());
  await page.goto(PAGE); // a fresh browser lands on the birth form; the guide follows the first chart
  await page.locator('button:has-text("See an example chart")').click();
  const btn = page.locator('[data-astfetch]');
  await expect(btn).toBeVisible();
  await btn.click();
  const err = page.locator('p.small.rose', { hasText: 'could not be fetched' }); // scoped: the page may one day hold other rose paragraphs
  await expect(err).toBeVisible(); // the guide shows the error, not only the pane
  await expect(btn).toBeEnabled(); // a re-render during the fetch must not leave the button stuck disabled
  expect(await page.evaluate(k => localStorage.getItem(k), KEY)).toBe(null);
});

test('a fetched file that cannot be read is named as such, not as a fetch failure', async ({ page }) => {
  await page.route('**/Natal_Orrery-asteroids.js', r => r.fulfill({ body: 'this is not the asteroid file', contentType: 'text/javascript' }));
  await openChart(page); await openAstPane(page);
  await page.locator('.pane [data-astfetch]').click();
  await expect(page.locator('.pane')).toContainText('fetched but could not be read');
  expect(await page.evaluate(k => localStorage.getItem(k), KEY)).toBe(null);
});

// the default layout: the guide never opens here, so the Overview carries the offer where a first visit lands
test.describe('the places layout offers the same button on the Overview', () => {
  test.use({ navMode: 'places' });

  test('the Overview offer fetches on press, then goes', async ({ page }) => {
    const hit = { n: 0 }; await serveAsteroids(page, hit);
    await page.goto(PAGE); // a fresh browser lands on the birth form
    await page.locator('button:has-text("See an example chart")').click();
    const btn = page.locator('[data-astfetch]');
    await expect(btn).toBeVisible();
    await expect(page.locator('h3', { hasText: 'Chiron and the asteroids' })).toBeVisible();
    expect(hit.n, 'nothing is fetched before the press').toBe(0);
    await btn.click();
    await expect(page.locator('.msgbar')).toContainText('Asteroid file fetched and kept');
    await expect(btn).toHaveCount(0); // stored: the offer goes
    expect(hit.n).toBe(1);
    expect(await page.evaluate(k => localStorage.getItem(k) !== null, KEY)).toBe(true);
  });

  test('a fetch that fails from the Overview says so where the button sits', async ({ page }) => {
    await page.route('**/Natal_Orrery-asteroids.js', r => r.abort());
    await page.goto(PAGE);
    await page.locator('button:has-text("See an example chart")').click();
    const btn = page.locator('[data-astfetch]');
    await expect(btn).toBeVisible();
    await btn.click();
    await expect(page.locator('p.small.rose', { hasText: 'could not be fetched' })).toBeVisible(); // the Overview shows the error, not only the pane
    await expect(btn).toBeEnabled();
    expect(await page.evaluate(k => localStorage.getItem(k), KEY)).toBe(null);
  });

  test('Not now parks the Overview offer, and it stays parked', async ({ page }) => {
    await page.goto(PAGE);
    await page.locator('button:has-text("See an example chart")').click();
    const btn = page.locator('[data-astfetch]');
    await expect(btn).toBeVisible();
    await page.locator('[data-astoff]').click();
    await expect(page.locator('h3', { hasText: 'Chiron and the asteroids' })).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem('natal-orrery.astOfferOff'))).toBe('true');
    await page.reload(); // the dismissal survives it
    const fold = page.locator('[data-listfold]'); // on a phone the tool list starts folded: open it to reach the Overview row
    if (await fold.isVisible() && await fold.getAttribute('aria-expanded') !== 'true') await fold.click();
    await page.locator('[data-row="summary"]').click(); // back to the Overview: the offer must not return
    await expect(page.locator('h3', { hasText: 'Chiron and the asteroids' })).toHaveCount(0);
    await expect(page.locator('[data-astfetch]')).toHaveCount(0);
  });
});
