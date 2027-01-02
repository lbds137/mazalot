// The 108 Karma Vipaka Samhita stories: warning above, closed by default, keyboard + click toggle, AA contrast in dark/light themes, public mode, unknown birth time, and all 108 chapters via openInside.
import { test, expect, openChart, openInside, faults, lowContrast, lowText } from './helpers.mjs';

const ANN = { id: 'a', name: 'Ann', date: '1991-01-01', time: '05:07', tz: 'Pacific/Auckland', place: 'Testville, Nowhere', lat: -36.9, lng: 174.8 };
const ZEB = { id: 'b', name: 'Zebulon', date: '1988-03-03', time: '16:41', tz: 'Asia/Tokyo', place: 'Mockton', lat: 35, lng: 139 };
const load = (page, rec) => page.evaluate(p => { T.CHARTS.splice(0, Infinity, p); T.loadChart(p); T.S.advanced = true; T.S.date = new Date(Date.UTC(2026, 11, 28, 17)); }, rec);
const openKarma = async page => {
  await page.locator('.tabs [data-tab=jyotish]').click();
  const b = page.locator('.pane [data-jsub=karma]');
  const g = page.locator('.pane [data-jgroup]');
  for (let i = 0; !await b.count() && i < await g.count(); i++) await g.nth(i).click();
  await b.click();
  await expect(page.locator('.pane .kvstory')).toBeVisible();
};
const WANT_LABELS = [
  'Who the book says they were',
  'What the book says they did',
  'Where the book says they went',
  'What the book says follows here',
  'The price the book says it takes'
];

for (const theme of ['dark', 'light']) {
  test(`Past-life chapter frames the warning above a closed disclosure and passes layout and contrast in ${theme} theme`, async ({ page }) => {
    await page.addInitScript(t => localStorage.setItem('natal-orrery.theme', JSON.stringify(t)), theme);
    await openChart(page);
    await openKarma(page);

    const warn = page.locator('.pane p[role="note"]');
    const det = page.locator('.pane details.kvstory');
    const sum = det.locator('> summary');
    const body = det.locator('.kvbody');

    await expect(warn).toBeVisible();
    await expect(warn).toContainText('Warning — an old belief, not a finding.');
    await expect(warn).toContainText('stays closed until you open it');

    // Warning sits strictly above the story disclosure
    const warnBox = await warn.boundingBox();
    const detBox = await det.boundingBox();
    expect(warnBox.y + warnBox.height).toBeLessThanOrEqual(detBox.y + 1);

    // Closed by default
    await expect(det).not.toHaveAttribute('open', '');
    await expect(body).toBeHidden();

    // Tap target >= 44px
    const sumBox = await sum.boundingBox();
    expect(sumBox.height).toBeGreaterThanOrEqual(44);
    await expect(sum).toContainText('Read what the book says');

    expect(await faults(page)).toEqual([]);
    expect(await lowContrast(page, '.kvstory > summary')).toEqual([]);
    expect((await lowText(page)).low).toEqual([]);

    // Click opens the disclosure
    await sum.click();
    await expect(det).toHaveAttribute('open', '');
    await expect(body).toBeVisible();
    await expect(body.locator('dt')).toHaveText(WANT_LABELS);
    const dds = await body.locator('dd').allTextContents();
    expect(dds).toHaveLength(5);
    for (const d of dds) expect(d.trim().length).toBeGreaterThanOrEqual(20);

    expect(await faults(page)).toEqual([]);
    expect(await lowContrast(page, '.kvstory > summary')).toEqual([]);
    expect((await lowText(page)).low).toEqual([]);

    // Keyboard Enter closes and Space re-opens
    await sum.focus();
    await page.keyboard.press('Enter');
    await expect(det).not.toHaveAttribute('open', '');
    await expect(body).toBeHidden();
    await page.keyboard.press('Space');
    await expect(det).toHaveAttribute('open', '');
    await expect(body).toBeVisible();
  });
}

test('Past-life chapter works in public mode and respects unknown birth times', async ({ page }) => {
  await openInside(page);
  await load(page, ANN);

  // Public mode still frames the story closed by default
  const pub = await page.evaluate(() => {
    T.S.redact = true;
    T.clearCache();
    const html = T.JY_EXTRA.karma();
    T.S.redact = false;
    T.clearCache();
    return html;
  });
  expect(pub).toContain('role="note"');
  expect(pub).toContain('Warning — an old belief, not a finding.');
  expect(pub).toContain('<details class="kvstory">');
  expect(pub).not.toMatch(/<details class="kvstory"[^>]*\bopen\b/);
  expect(pub).not.toMatch(/Testville|174\.8/);

  // Unknown birth time: the Moon always crosses several 3°20′ quarters in a day, so the panel asks for a birth time
  await load(page, { ...ANN, time: null });
  const untimed = await page.evaluate(() => {
    T.clearCache();
    return T.JY_EXTRA.karma();
  });
  expect(untimed).toContain('needs the birth time');
});

test('all 108 Karma Vipaka chapters are bundled and render framed retellings', async ({ page }) => {
  await openInside(page);
  await load(page, ANN);
  const res = await page.evaluate(() => {
    const keys = Object.keys(T.KARMA_VIPAKA).map(Number).sort((a, b) => a - b);
    const aside = new Set([3, 6, 13, 28]);
    const bad = keys.filter(n => !Array.isArray(T.KARMA_VIPAKA[n]) || T.KARMA_VIPAKA[n].length !== (aside.has(n) ? 6 : 5) || T.KARMA_VIPAKA[n].some(s => typeof s !== 'string' || s.trim().length < 20));
    return { count: keys.length, has7: keys.includes(7), first: keys[0], last: keys[keys.length - 1], bad };
  });
  expect(res).toEqual({ count: 108, has7: false, first: 3, last: 111, bad: [] });

  // Verify two different nakshatras produce distinct chapters, both closed with warning above
  const aHtml = await page.evaluate(() => { T.clearCache(); return T.JY_EXTRA.karma(); });
  await load(page, ZEB);
  const zHtml = await page.evaluate(() => { T.clearCache(); return T.JY_EXTRA.karma(); });
  expect(aHtml).toContain('chapter 26');
  expect(zHtml).toContain('chapter 44');
  expect(aHtml).toContain('<details class="kvstory">');
  expect(zHtml).toContain('<details class="kvstory">');
  expect(aHtml).not.toBe(zHtml);

  // Ashwini 1st quarter (made-up date): says "chapters 2 and 3", keeps general ch. 2 rules outside the 5 <dd> slots
  const ASH = { id: 'c', name: 'Sample', date: '1995-10-09', time: '12:00', tz: 'UTC', place: 'Testville, Nowhere', lat: 0, lng: 0 };
  await load(page, ASH);
  const ashHtml = await page.evaluate(() => { T.clearCache(); return T.JY_EXTRA.karma(); });
  expect(ashHtml).toContain('Ashwini, 1st quarter');
  expect(ashHtml).toContain('chapters 2 and 3');
  expect(ashHtml).not.toContain('from chapter 3');
  expect(ashHtml).not.toContain('(chapter 3,');
  expect(ashHtml).toContain('role="note"');
  expect(ashHtml).toContain('<details class="kvstory">');
  expect(ashHtml).not.toMatch(/<details class="kvstory"[^>]*\bopen\b/);
  const ashParts = await page.evaluate(html => {
    const el = document.createElement('div');
    el.innerHTML = html;
    const body = el.querySelector('.kvbody');
    const dl = body.querySelector('dl.kvparts');
    const beforeDl = [...body.querySelectorAll('p')].filter(p => (p.compareDocumentPosition(dl) & Node.DOCUMENT_POSITION_FOLLOWING)).map(p => p.textContent);
    const dds = [...dl.querySelectorAll('dd')].map(d => d.textContent);
    return { beforeDl, dds };
  }, ashHtml);
  expect(ashParts.beforeDl.join(' ')).toContain('Outside Narahari\'s story, chapter 2 also lists');
  expect(ashParts.dds).toHaveLength(5);
  for (const dd of ashParts.dds) expect(dd).not.toContain('Outside Narahari\'s story');
});
