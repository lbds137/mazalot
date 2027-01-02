import { test, expect, PAGE, openChart, faults, isPhone } from './helpers.mjs';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const ASTEROIDS = fileURLToPath(new URL('../optional/Natal_Orrery-asteroids.js', import.meta.url));
const AST_KEY = 'natal-orrery.astdata';

const openDisplay = async page => {
  const btn = page.locator('[data-ctltoggle="display"]');
  if (await btn.getAttribute('aria-expanded') !== 'true') await btn.click();
};
const openOverlays = async page => {
  await openDisplay(page);
  const ov = page.locator('[data-ovtoggle]');
  if (await ov.getAttribute('aria-expanded') !== 'true') await ov.click();
};
const openAstPane = async page => {
  await page.locator('.tabs [data-tab=pro]').click();
  await page.locator('[data-pro="sub:ast"]').click();
};

test('Selena and Waldemath Dark Moon toggle independently under Advanced and stay separate from Black Moon Lilith', async ({ page }) => {
  await openChart(page, { advanced: false });
  await openDisplay(page);
  await expect(page.locator('[data-dsky="selena"]')).toHaveCount(0);
  await expect(page.locator('[data-dsky="waldemath"]')).toHaveCount(0);

  const adv = page.locator('[data-adv="1"]').first();
  if (!await adv.isVisible()) await page.locator('#menubtn').click();
  await page.locator('[data-adv="1"]').first().click();
  await openOverlays(page);
  const selBtn = page.locator('[data-dsky="selena"]');
  const walBtn = page.locator('[data-dsky="waldemath"]');
  await expect(selBtn).toBeVisible();
  await expect(walBtn).toBeVisible();

  await selBtn.click();
  await expect(selBtn).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.wheelwrap svg [data-id="selena"]')).toHaveCount(1);
  await expect(page.locator('.wheelwrap svg [data-id="waldemath"]')).toHaveCount(0);

  await walBtn.click();
  await expect(walBtn).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.wheelwrap svg [data-id="waldemath"]')).toHaveCount(1);
  await expect(page.locator('[data-ovtoggle]')).toContainText('Overlays: 2 on');

  const titles = await page.evaluate(() => ({
    sel: document.querySelector('.wheelwrap svg [data-id="selena"] title')?.textContent || '',
    wal: document.querySelector('.wheelwrap svg [data-id="waldemath"] title')?.textContent || '',
    lil: document.querySelector('.wheelwrap svg [data-id="lilith_mean"] title')?.textContent || ''
  }));
  expect(titles.sel).toContain('Selena');
  expect(titles.wal).toContain('Waldemath');
  expect(titles.wal).not.toBe(titles.lil);

  await page.locator('.tabs [data-tab=positions]').click();
  await expect(page.locator('.pane')).toContainText('Hypothetical moons (Selena & Waldemath)');
  await expect(page.locator('.pane')).toContainText('From Black Moon Lilith');

  await page.locator('.pane tr[data-id="waldemath"]').first().click();
  await expect(page.locator('.pane')).toContainText('Dark Moon (Waldemath)');
  await expect(page.locator('.pane')).toContainText('separate from Black Moon Lilith');

  await page.reload();
  await expect(page.locator('.wheelwrap svg [data-id="selena"]')).toHaveCount(1);
  await expect(page.locator('.wheelwrap svg [data-id="waldemath"]')).toHaveCount(1);

  // Outer ring (Transits): Selena and Waldemath draw on the outer ring when on
  await page.locator('[data-ctltoggle="layer"]').click();
  const layerSel = page.locator('#layersel');
  if (await layerSel.isVisible()) await layerSel.selectOption('transits');
  else await page.locator('[data-layer="transits"]').click();
  await expect(page.locator('.wheelwrap svg [data-id="selena"]')).toHaveCount(2);
  await expect(page.locator('.wheelwrap svg [data-id="waldemath"]')).toHaveCount(2);

  // Simple mode reads Selena and Waldemath as off while keeping their saved settings
  const advOff = page.locator('[data-adv="0"]').first();
  if (!await advOff.isVisible()) await page.locator('#menubtn').click();
  await page.locator('[data-adv="0"]').first().click();
  await expect(page.locator('.wheelwrap svg [data-id="selena"]')).toHaveCount(0);
  await expect(page.locator('.wheelwrap svg [data-id="waldemath"]')).toHaveCount(0);
  const advBack = page.locator('[data-adv="1"]').first();
  if (!await advBack.isVisible()) await page.locator('#menubtn').click();
  await page.locator('[data-adv="1"]').first().click();
  await expect(page.locator('.wheelwrap svg [data-id="selena"]')).toHaveCount(2);
  await expect(page.locator('.wheelwrap svg [data-id="waldemath"]')).toHaveCount(2);
  expect(await faults(page, isPhone(page))).toEqual([]);
});

test('rebuilt asteroid file loads 15 bodies and individual asteroids are selectable on the wheel', async ({ page }) => {
  await page.route('**/Natal_Orrery-asteroids.js', r => r.fulfill({ path: ASTEROIDS, contentType: 'text/javascript' }));
  await openChart(page, { advanced: true });
  await openAstPane(page);
  await page.locator('.pane [data-astfetch]').click();
  await expect(page.locator('.msgbar')).toContainText('Asteroid file fetched and kept');
  for (const name of ['Chiron', 'Ceres', 'Pallas', 'Juno', 'Vesta', 'Pholus', 'Lilith (1181)', 'Kaali', 'Hekate', 'Eris', 'Sedna', 'Haumea', 'Makemake', 'Orcus', 'Quaoar']) {
    await expect(page.locator('.pane table').first()).toContainText(name);
  }

  await openOverlays(page);
  await page.locator('#astbtn').click();
  await expect(page.locator('#ovpanel [data-astpick]')).toHaveCount(15);
  await expect(page.locator('.wheelwrap svg [data-id="ceres"]')).toHaveCount(1);
  await expect(page.locator('.wheelwrap svg [data-id="pholus"]')).toHaveCount(1);
  await expect(page.locator('.wheelwrap svg [data-id="juno"]')).toHaveCount(1);
  await expect(page.locator('.wheelwrap svg [data-id="orcus"]')).toHaveCount(0);
  await expect(page.locator('.wheelwrap svg [data-id="quaoar"]')).toHaveCount(0);

  // Toggle Juno off and Orcus on; Quaoar must stay off independently
  await page.locator('[data-astpick="juno"]').click();
  await page.locator('[data-astpick="orcus"]').click();
  await expect(page.locator('.wheelwrap svg [data-id="juno"]')).toHaveCount(0);
  await expect(page.locator('.wheelwrap svg [data-id="orcus"]')).toHaveCount(1);
  await expect(page.locator('.wheelwrap svg [data-id="quaoar"]')).toHaveCount(0);
  await expect(page.locator('[data-astpick="quaoar"]')).toHaveAttribute('aria-pressed', 'false');

  // Click Ceres in Positions / Wheel and verify house shows in both
  await page.locator('.tabs [data-tab=positions]').click();
  const ceresHouse = await page.locator('.pane tr[data-id="ceres"] td').nth(2).textContent();
  const pholusHouse = await page.locator('.pane tr[data-id="pholus"] td').nth(2).textContent();
  expect(ceresHouse.trim()).toMatch(/^\d+/);
  expect(pholusHouse.trim()).toMatch(/^\d+/);

  await page.locator('.pane tr[data-id="ceres"]').click();
  await expect(page.locator('.pane')).toContainText('Ceres (1)');
  await expect(page.locator('.pane')).toContainText('House');
  await expect(page.locator('.pane')).toContainText('Nakshatra');
  await expect(page.locator('.pane')).toContainText('Navamsha');

  await page.reload();
  await expect(page.locator('.wheelwrap svg [data-id="ceres"]')).toHaveCount(1);
  await expect(page.locator('.wheelwrap svg [data-id="juno"]')).toHaveCount(0);
  await expect(page.locator('.wheelwrap svg [data-id="orcus"]')).toHaveCount(1);
  await expect(page.locator('.wheelwrap svg [data-id="quaoar"]')).toHaveCount(0);
  expect(await faults(page, isPhone(page))).toEqual([]);
});

test('asteroid fetch shows Fetching progress, Not now works in memory when storage refuses, and older files offer an update', async ({ page }) => {
  // 1. Fetching progress text
  let release;
  const gate = new Promise(r => { release = r; });
  await page.route('**/Natal_Orrery-asteroids.js', async r => { await gate; await r.fulfill({ path: ASTEROIDS, contentType: 'text/javascript' }); });
  await openChart(page, { advanced: true });
  await openAstPane(page);
  await page.locator('.pane [data-astfetch]').click();
  await expect(page.locator('.pane [data-astfetch]')).toHaveText('Fetching…');
  await expect(page.locator('.pane [data-astfetch]')).toBeDisabled();
  await expect(page.locator('.pane .astrow')).toContainText('Fetching asteroid data…');
  await expect(page.locator('.pane .astrow [role="status"]')).toHaveCount(0);
  await expect(page.locator('#ast-status')).toHaveText('Fetching asteroid data…');
  release();
  await expect(page.locator('.msgbar')).toContainText('Asteroid file fetched and kept');
  await expect(page.locator('#ast-status')).toHaveText('');

  // 2. Older 10-body file prompts to update
  const raw = await readFile(ASTEROIDS, 'utf8');
  const full = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1));
  for (const k of ['ceres', 'pallas', 'juno', 'vesta', 'pholus']) delete full.bodies[k];
  await page.evaluate(([key, val]) => localStorage.setItem(key, JSON.stringify(val)), [AST_KEY, full]);
  await page.reload();
  await openAstPane(page);
  await expect(page.locator('.pane')).toContainText('does not include Ceres');
  await expect(page.locator('.pane [data-astfetch]')).toBeVisible();
});

test.describe('Not now works in memory when storage refuses', () => {
  test.use({ navMode: 'places' });

  test('pressing Not now hides the Overview offer for the session even if localStorage rejects writes', async ({ page }) => {
    await page.addInitScript(() => {
      const orig = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k, v) {
        if (k === 'natal-orrery.astOfferOff') throw new Error('blocked');
        return orig.call(this, k, v);
      };
    });
    await page.goto(PAGE);
    await page.locator('button:has-text("See an example chart")').click();
    await expect(page.locator('h3', { hasText: 'Chiron and the asteroids' })).toBeVisible();
    await page.locator('[data-astoff]').click();
    await expect(page.locator('h3', { hasText: 'Chiron and the asteroids' })).toHaveCount(0);
    const fold = page.locator('[data-listfold]');
    if (await fold.isVisible() && await fold.getAttribute('aria-expanded') !== 'true') await fold.click();
    await page.locator('[data-row="summary"]').click();
    await expect(page.locator('h3', { hasText: 'Chiron and the asteroids' })).toHaveCount(0);
  });
});

for (const theme of ['dark', 'light']) {
  test(`${theme} theme has no faults with Selena, Dark Moon, and asteroids enabled`, async ({ page }) => {
    const file = await readFile(ASTEROIDS, 'utf8');
    const json = file.slice(file.indexOf('{'), file.lastIndexOf('}') + 1);
    await page.addInitScript(([data, t]) => {
      localStorage.setItem('natal-orrery.astdata', data);
      localStorage.setItem('natal-orrery.astWheel', 'true');
      localStorage.setItem('natal-orrery.selena', 'true');
      localStorage.setItem('natal-orrery.waldemath', 'true');
      localStorage.setItem('natal-orrery.theme', JSON.stringify(t));
    }, [json, theme]);
    await openChart(page, { advanced: true });
    await openOverlays(page);
    await expect(page.locator('.wheelwrap svg [data-id="selena"]')).toHaveCount(1);
    await expect(page.locator('.wheelwrap svg [data-id="waldemath"]')).toHaveCount(1);
    await expect(page.locator('.wheelwrap svg [data-id="ceres"]')).toHaveCount(1);
    expect(await faults(page, isPhone(page)), theme).toEqual([]);
  });
}
