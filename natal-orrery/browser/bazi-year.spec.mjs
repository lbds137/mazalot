// TASK-124: The year and your pillars (BaZi annual & monthly interactions, World · Advanced).
// Made-up charts only — never any real person's birth data.
import { test, expect, openChart, openInside, openCtl, faults, lowText, isPhone, EXAMPLE } from './helpers.mjs';

const once = ti => test.skip(ti.project.name !== 'desktop', 'no layout here: one size is enough');
// Made-up Ox-year chart (1997-02-12, Ding-Chou year, Ren-Yin month) — clashes with 2027 Goat
const OX_CHART = { id: 'ox-made-up', name: 'Made-up Ox chart', place: 'Nowhere', date: '1997-02-12', time: '10:30', tz: 'UTC', lat: 40, lng: 116 };
// Made-up Horse-year chart (2002-06-15) — harmonises with 2027 Goat (Six Harmony)
const HORSE_CHART = { id: 'horse-made-up', name: 'Made-up Horse chart', place: 'Nowhere', date: '2002-06-15', time: '14:00', tz: 'UTC', lat: 35, lng: 120 };
const UNTIMED_OX = { id: 'ox-untimed', name: 'Made-up untimed chart', place: 'Nowhere', date: '1997-02-12', time: null, tz: 'UTC', lat: 40, lng: 116 };

const loadAndOpen = async (page, chart, isoDate) => {
  await page.evaluate(([c, iso]) => {
    T.CHARTS.splice(0, Infinity, c);
    T.loadChart(T.CHARTS[0]);
    T.sysSet('world', 'adv');
    T.S.advanced = true;
    T.S.date = new Date(iso);
    T.clearCache();
    T.pinOpen('world:baziyear');
    T.render();
  }, [chart, isoDate]);
};

test('hidden in World Simple, visible in Advanced, reachable from Find, Library and Places', async ({ page }, ti) => {
  once(ti);
  await openChart(page, { advanced: false });
  // Under World Simple, The year and your pillars must not appear in the world subnav
  await page.evaluate(() => { localStorage.setItem('natal-orrery.systems', JSON.stringify({ world: 'simple' })); });
  await page.reload();
  await page.locator('.tabs [data-tab=world]').click();
  await expect(page.locator('.pane [data-wsub="bazi"]')).toBeVisible();
  await expect(page.locator('.pane [data-wsub="baziyear"]')).toHaveCount(0);

  // Switch to Advanced via Find
  await page.locator('#findq').fill('tai sui');
  await expect(page.locator('#findres [role=option]', { hasText: 'The year and your pillars' })).toBeVisible();
  await page.locator('#findres [role=option]', { hasText: 'The year and your pillars' }).click();
  await expect(page.locator('.pane h3').first()).toContainText('The year and your pillars');
  await expect(page.locator('.pane [data-wsub="baziyear"]')).toHaveClass(/\bon\b/);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('natal-orrery.systems')).world)).toBe('adv');

  // Reachable in Library
  await page.locator('.tabs [data-tab=library]').click();
  await page.locator('#libq').fill('bazi year');
  await expect(page.locator('[data-lib="world:baziyear"]')).toBeVisible();
});

test('2027 Lichun (Feb 4) vs lunar New Year (Feb 6) callout across all three periods', async ({ page }, ti) => {
  once(ti);
  await openInside(page);

  // Before Lichun: Jan 2027 -> still 2026 Bing-Wu Fire Horse
  await loadAndOpen(page, OX_CHART, '2027-01-15T12:00:00Z');
  const pre = await page.locator('.pane').innerText();
  expect(pre).toContain('Feb 4, 2027');
  expect(pre).toContain('Feb 6, 2027');
  expect(pre).toContain('running BaZi year is 2026 丙午');
  expect(pre).toContain('before Lichun');

  // Gap between Lichun (Feb 4) and lunar New Year (Feb 6) -> already 2027 Ding-Wei Fire Goat
  await loadAndOpen(page, OX_CHART, '2027-02-05T04:00:00Z');
  const gap = await page.locator('.pane').innerText();
  expect(gap).toContain('running BaZi year is 2027 丁未');
  expect(gap).toContain('sits between the two');

  // Mid-year 2027 -> 2027 Ding-Wei Fire Goat
  await loadAndOpen(page, OX_CHART, '2027-06-15T04:00:00Z');
  const mid = await page.locator('.pane').innerText();
  expect(mid).toContain('running BaZi year is 2027 丁未');

  // 2027 lunar New Year day itself (12:00 Beijing time = 04:00 UTC) -> festival has arrived
  await loadAndOpen(page, OX_CHART, '2027-02-06T04:00:00Z');
  const cnyDay = await page.locator('.pane').innerText();
  expect(cnyDay).toContain('running BaZi year is 2027 丁未');
  expect(cnyDay).not.toContain('sits between the two');
  expect(cnyDay).not.toContain('has not yet arrived');

  // 2028 festival-before-Lichun: Jan 28 (between Jan 26 CNY and Feb 4 Lichun) -> still 2027 Ding-Wei
  await loadAndOpen(page, OX_CHART, '2028-01-28T04:00:00Z');
  const y28Gap = await page.locator('.pane').innerText();
  expect(y28Gap).toContain('Jan 26, 2028');
  expect(y28Gap).toContain('Feb 4, 2028');
  expect(y28Gap).toContain('running BaZi year is 2027 丁未');
  expect(y28Gap).toContain('sits between the two');
  expect(y28Gap).toContain('lunar festival has begun');

  // 2028 after Lichun -> 2028 Wu-Shen Earth Monkey
  await loadAndOpen(page, OX_CHART, '2028-02-05T04:00:00Z');
  const y28Post = await page.locator('.pane').innerText();
  expect(y28Post).toContain('running BaZi year is 2028 戊申');
  expect(y28Post).not.toContain('sits between the two');
});

test('Tai Sui warning for Ox year in 2027 vs Six Harmony for Horse year in 2027', async ({ page }, ti) => {
  once(ti);
  await openInside(page);

  await loadAndOpen(page, OX_CHART, '2027-06-15T04:00:00Z');
  const warn = page.locator('.pane .bzy-warn').first();
  await expect(warn).toBeVisible();
  await expect(warn).toContainText('Tai Sui warning');
  await expect(warn).toContainText('Chong Tai Sui');
  await expect(warn).toContainText('Xing Tai Sui');

  await loadAndOpen(page, HORSE_CHART, '2027-06-15T04:00:00Z');
  const text = await page.locator('.pane').innerText();
  expect(text).toContain('does not offend 2027 Tai Sui');
  expect(text).toContain('Six Harmony');
});

test('Ten Gods, hidden stems, empty branches, alliance completion dates, and Show on wheel', async ({ page }, ti) => {
  once(ti);
  await openInside(page);
  await loadAndOpen(page, OX_CHART, '2027-06-15T04:00:00Z');
  const txt = await page.locator('.pane').innerText();
  expect(txt).toContain('Day Master');
  expect(txt).toContain('Hidden:');
  expect(txt).toContain('Empty branches (Kong Wang 空亡)');
  expect(txt).toContain('Alliances and completion dates');
  // Show on wheel button inside alliance table switches to transits on that date
  const btns = page.locator('.pane [data-wheel="transits"]');
  expect(await btns.count()).toBeGreaterThan(0);
  await expect(btns.first()).toHaveText('Show on wheel');
  await btns.first().click();
  expect(await page.evaluate(() => T.S.layer)).toBe('transits');
});

test('untimed chart omits Hour pillar cleanly and Public mode hides Show on wheel date buttons', async ({ page }, ti) => {
  once(ti);
  await openInside(page);
  await loadAndOpen(page, UNTIMED_OX, '2027-06-15T04:00:00Z');
  const txt = await page.locator('.pane').innerText();
  expect(txt).toContain('hour pillar is left out');
  await expect(page.locator('.pane table td strong', { hasText: /^Hour$/ })).toHaveCount(0);
  expect(await page.locator('.pane [data-wheel="transits"]').count()).toBeGreaterThan(0);

  await page.evaluate(() => { T.S.redact = true; T.render(); });
  // Show on wheel buttons for exact dates are hidden in Public mode
  await expect(page.locator('.pane [data-wheel="transits"]')).toHaveCount(0);
});

test('layout and AA contrast pass in dark and light themes', async ({ page }) => {
  await openInside(page);
  await page.evaluate(() => {
    T.CHARTS.splice(0, Infinity, { id: 'ox-made-up', name: 'Made-up Ox chart', place: 'Nowhere', date: '1997-02-12', time: '10:30', tz: 'UTC', lat: 40, lng: 116 });
    T.loadChart(T.CHARTS[0]);
    T.sysSet('world', 'adv');
    T.S.advanced = true;
    T.S.date = new Date('2027-06-15T04:00:00Z');
    T.clearCache();
    T.pinOpen('world:baziyear');
    T.render();
  });
  for (const theme of ['dark', 'light']) {
    await page.evaluate(t => { document.documentElement.dataset.theme = t; }, theme);
    await expect(page.locator('.pane .bzy-grid')).toBeVisible();
    // Open Method note so its contrast is checked too
    await page.evaluate(() => document.querySelectorAll('.pane details.jyguess').forEach(d => { d.open = true; }));
    expect(await faults(page), `${theme} faults`).toEqual([]);
    const low = await lowText(page);
    expect(low.low, `${theme} contrast`).toEqual([]);
  }
});

test('phone 390px: all tables stack without sideways scrolling and Show on wheel stays inside screen', async ({ page }, ti) => {
  test.skip(ti.project.name !== 'desktop', 'explicit 390px viewport check');
  await page.setViewportSize({ width: 390, height: 844 });
  await openInside(page);
  await loadAndOpen(page, OX_CHART, '2027-06-15T04:00:00Z');
  for (const theme of ['dark', 'light']) {
    await page.evaluate(t => { document.documentElement.dataset.theme = t; }, theme);
    await expect(page.locator('.pane .bzy-stack')).toHaveCount(4);
    const check = await page.evaluate(() => {
      const vw = window.innerWidth;
      const tws = [...document.querySelectorAll('.pane .tw')].map(el => ({ sw: el.scrollWidth, cw: el.clientWidth }));
      const btns = [...document.querySelectorAll('.pane [data-wheel="transits"]')].map(el => {
        const r = el.getBoundingClientRect();
        return { text: el.textContent.trim(), left: r.left, right: r.right };
      });
      const cells = [...document.querySelectorAll('.pane table td')].map(el => {
        const r = el.getBoundingClientRect();
        return { left: r.left, right: r.right, text: el.textContent.trim().slice(0, 30) };
      });
      return {
        vw,
        overflowTws: tws.filter(x => x.sw > x.cw + 1),
        btnCount: btns.length,
        clippedBtns: btns.filter(b => b.left < 0 || b.right > vw + 1),
        clippedCells: cells.filter(c => c.left < 0 || c.right > vw + 1)
      };
    });
    expect(check.btnCount, `${theme} Show on wheel count`).toBeGreaterThan(0);
    expect(check.overflowTws, `${theme} overflowing tables`).toEqual([]);
    expect(check.clippedBtns, `${theme} clipped buttons`).toEqual([]);
    expect(check.clippedCells, `${theme} clipped table cells`).toEqual([]);
    expect(await faults(page), `${theme} 390px faults`).toEqual([]);
    const low = await lowText(page);
    expect(low.low, `${theme} 390px contrast`).toEqual([]);
  }
});

test('places layout lists world:baziyear under Timing -> Years and returns', async ({ page }, ti) => {
  once(ti);
  await page.addInitScript(() => { localStorage.setItem('natal-orrery.nav', JSON.stringify('places')); });
  await openChart(page, { advanced: true, controls: false });
  await page.locator('[data-quarter=timing]').first().click();
  const row = page.locator('[data-row="world:baziyear"]');
  if (!await row.isVisible()) await page.locator('details.qgroup', { has: row }).locator('summary').click();
  await row.click();
  await expect(page.locator('.panelhead h2')).toHaveText('The year and your pillars');
  await expect(page.locator('.pane .bzy-grid')).toBeVisible();
  expect(await faults(page)).toEqual([]);
});
