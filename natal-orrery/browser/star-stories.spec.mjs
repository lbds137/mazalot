// The 27 Devi star (nakshatra) stories: labels (11 Traditional story / 16 Our own telling), filter chips, wheel card compact disclosure, Classical Vedic lens, public mode, unknown birth time, layout & AA contrast in dark and light themes.
import { test, expect, openChart, openInside, openCtl, faults, lowContrast, lowText } from './helpers.mjs';

const ANN = { id: 'a', name: 'Ann', date: '1991-01-01', time: '05:07', tz: 'Pacific/Auckland', place: 'Testville, Nowhere', lat: -36.9, lng: 174.8 };
const load = (page, rec) => page.evaluate(p => { T.CHARTS.splice(0, Infinity, p); T.loadChart(p); T.S.advanced = true; T.S.date = new Date(Date.UTC(2026, 11, 28, 17)); }, rec);

const openStarStories = async page => {
  await page.locator('.tabs [data-tab=jyotish]').click();
  const b = page.locator('.pane [data-jsub=starmyths]');
  const g = page.locator('.pane [data-jgroup]');
  for (let i = 0; !await b.count() && i < await g.count(); i++) await g.nth(i).click();
  await b.click();
  await expect(page.locator('.pane .sstory').first()).toBeVisible();
};

for (const theme of ['dark', 'light']) {
  test(`Star stories panel renders filters, provenance labels, and passes layout and contrast in ${theme} theme`, async ({ page }) => {
    await page.addInitScript(t => localStorage.setItem('natal-orrery.theme', JSON.stringify(t)), theme);
    await openChart(page);
    await openStarStories(page);

    await expect(page.locator('.pane h3').first()).toContainText('Star stories');
    await expect(page.locator('.pane .lead')).toContainText('Traditional story');
    await expect(page.locator('.pane .lead')).toContainText('Our own telling');
    await expect(page.locator('.pane [data-v5^="smView:"]')).toHaveCount(4);

    // Default "In this chart" view shows at least one card including Birth star pill
    const chartCount = await page.locator('.pane .sstory').count();
    expect(chartCount).toBeGreaterThanOrEqual(1);
    await expect(page.locator('.pane .sstory .pill.c')).toContainText(['Birth star']);

    expect(await faults(page)).toEqual([]);
    expect(await lowContrast(page, '.pane .chip')).toEqual([]);
    expect((await lowText(page)).low).toEqual([]);

    // Switch to All 27 stars
    await page.locator('.pane [data-v5="smView:all"]').click();
    await expect(page.locator('.pane .sstory')).toHaveCount(27);
    expect(await page.locator('.pane .sstory .pill.m', { hasText: 'Traditional story' }).count()).toBe(11);
    expect(await page.locator('.pane .sstory .pill.s.ssown', { hasText: 'Our own telling' }).count()).toBe(16);
    expect(await faults(page)).toEqual([]);
    expect((await lowText(page)).low).toEqual([]);

    // Switch to Traditional (11)
    await page.locator('.pane [data-v5="smView:trad"]').click();
    await expect(page.locator('.pane .sstory')).toHaveCount(11);
    expect(await page.locator('.pane .sstory .pill.m', { hasText: 'Traditional story' }).count()).toBe(11);
    expect(await page.locator('.pane .sstory .pill.ssown').count()).toBe(0);

    // Switch to Our own telling (16)
    await page.locator('.pane [data-v5="smView:own"]').click();
    await expect(page.locator('.pane .sstory')).toHaveCount(16);
    expect(await page.locator('.pane .sstory .pill.ssown', { hasText: 'Our own telling' }).count()).toBe(16);
    expect(await page.locator('.pane .sstory .pill.m').count()).toBe(0);
  });
}

test('wheel nakshatra ring card carries closed story disclosure that navigates to Star stories', async ({ page }) => {
  await openChart(page);
  await openCtl(page, 'display');
  await page.locator('[data-thread="stars"]').click();
  await page.locator('[data-ring="nak:3"]').first().press('Enter');
  const det = page.locator('.pane details.ssfold');
  await expect(det).toBeVisible();
  await expect(det).not.toHaveAttribute('open', '');
  const sum = det.locator('> summary');
  const box = await sum.boundingBox();
  expect(box.height).toBeGreaterThanOrEqual(44);
  await expect(sum).toContainText('Brahmani');
  await expect(sum).toContainText('Traditional story');

  await sum.click();
  await expect(det).toHaveAttribute('open', '');
  await expect(det.locator('.ssbody').first()).toBeVisible();
  await expect(det.locator('.sssrc')).toContainText('Matsya Purana');
  expect(await faults(page)).toEqual([]);
  expect((await lowText(page)).low).toEqual([]);

  await det.locator('[data-openstarmyths]').click();
  await expect(page.locator('.pane h3').first()).toContainText('Star stories');
  await expect(page.locator('.pane .sstory').first()).toBeVisible();

  // Ashwini (nak:0) wheel card shows exact 13°20′ span, not truncated 13°19′
  await page.locator('[data-ring="nak:0"]').first().press('Enter');
  const card = page.locator('.pane .box').first();
  await expect(card).toContainText('00°00′ Ari to 13°20′ Ari');
  await expect(card).not.toContainText('13°19′');
});

test('Star stories supports Classical Vedic lens, public mode, and unknown birth times', async ({ page }) => {
  await openInside(page);
  await load(page, ANN);

  // Classical Vedic lens: still renders all 27 stories with classical-lens note
  const clsHtml = await page.evaluate(() => {
    T.S.shakta = false;
    T.V5.smView = 'all';
    T.clearCache();
    const html = T.JY_EXTRA.starmyths();
    T.S.shakta = true;
    T.V5.smView = 'chart';
    T.clearCache();
    return html;
  });
  expect(clsHtml).toContain('Classical Vedic lens is active');
  expect((clsHtml.match(/class="sstory"/g) || [])).toHaveLength(27);

  // Public mode: still renders chart stories and labels, and leaks no name, birthplace, or coordinates
  const pubHtml = await page.evaluate(() => {
    T.S.redact = true;
    T.V5.smView = 'chart';
    T.clearCache();
    const html = T.JY_EXTRA.starmyths();
    T.S.redact = false;
    T.clearCache();
    return html;
  });
  expect(pubHtml).toContain('class="sstory"');
  expect(pubHtml).toContain('Birth star');
  expect(pubHtml).toContain('Moon (birth star)');
  expect(pubHtml).toContain('In this chart:');
  expect(pubHtml).not.toMatch(/Testville|174\.8|\bAnn\b/);

  // Verify bundled table counts and key provenance updates
  const counts = await page.evaluate(() => ({
    n: T.STAR_STORIES.length,
    trad: T.STAR_STORIES.filter(s => s.kind === 'trad').length,
    own: T.STAR_STORIES.filter(s => s.kind === 'own').length,
    revati: T.STAR_STORIES[26].src,
    hasta: T.STAR_STORIES[12].src,
    pushyaKind: T.STAR_STORIES[7].kind
  }));
  expect(counts.n).toBe(27);
  expect(counts.trad).toBe(11);
  expect(counts.own).toBe(16);
  expect(counts.revati).toContain('Markandeya Purana 75');
  expect(counts.hasta).toContain('Kaushitaki Brahmana');
  expect(counts.pushyaKind).toBe('own');

  // Unknown birth time: steady star vs boundary-crossing day using starsNow()
  const pickDates = await page.evaluate(() => {
    let steady = null, cross = null;
    for (let d = 0; d < 60 && (!steady || !cross); d++) {
      const dt = new Date(Date.UTC(1995, 0, 1 + d, 12, 0, 0));
      const set = new Set(T.starsNow(dt, 'UTC').map(n => n.i));
      const iso = dt.toISOString().slice(0, 10);
      if (set.size === 1 && !steady) steady = iso;
      if (set.size > 1 && !cross) cross = iso;
    }
    return { steady, cross };
  });
  expect(pickDates.steady).toBeTruthy();
  expect(pickDates.cross).toBeTruthy();

  const UTC_REC = { ...ANN, tz: 'UTC', lat: 0, lng: 0 };
  await load(page, { ...UTC_REC, date: pickDates.steady, time: null });
  const steadyHtml = await page.evaluate(() => { T.V5.smView = 'chart'; T.clearCache(); return T.JY_EXTRA.starmyths(); });
  expect(steadyHtml).toContain('role="note"');
  expect(steadyHtml).toContain('stayed in');
  expect(steadyHtml).toContain('>Birth star<');
  expect(steadyHtml).not.toContain('Possible birth star');
  expect(steadyHtml).not.toContain('Lagna');

  await load(page, { ...UTC_REC, date: pickDates.cross, time: null });
  const crossHtml = await page.evaluate(() => { T.V5.smView = 'chart'; T.clearCache(); return T.JY_EXTRA.starmyths(); });
  expect(crossHtml).toContain('role="note"');
  expect(crossHtml).toContain('Moon crossed between');
  expect(crossHtml).toContain('>Possible birth star<');
  expect(crossHtml).toContain('possible birth star');
  expect(crossHtml).not.toContain('Lagna');
});
