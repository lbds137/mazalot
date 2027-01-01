import { test, expect, PAGE, lowContrast, openChart, knownVisitor } from './helpers.mjs';

const madeUp = (name, birth) => ({ format: 'orrery-chart', version: 2, name, birth });
const importChart = async (page, chart, shown = chart.name || 'Unnamed') => {
  await page.locator('#impfile').setInputFiles({ name: 'made-up.orrery.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(chart)) });
  await expect(page.locator('.msgbar')).toContainText(`Imported "${shown}"`);
};
const openGana = async page => { await page.locator('.tabs [data-tab=yours]').click(); await page.locator('[data-ysub=gana]').click(); };
const LABEL = /^\w+ \d+ of \d+$/;
const segs = page => page.evaluate(() => [...document.querySelectorAll('.ganabar > div')].map(d => ({
  label: d.getAttribute('aria-label'),
  w: d.getBoundingClientRect().width, sw: d.scrollWidth,
  full: getComputedStyle(d.querySelector('.ganalab')).display !== 'none',
  num: getComputedStyle(d.querySelector('.ganacount')).display !== 'none',
  clip: d.scrollWidth > d.clientWidth + 1,
})));
// which form the CSS owes a slice: its own width picks it (the two container thresholds in app.css) — the count
// replaces a long name (Manushya, Rakshasa: .glong) by 84px, and every name by 52px; wider, the full name shows.
// w is the laid-out float width so the test and the container query see the same number.
const owed = (x, long) => x.w <= 52 ? [false, true] : x.w <= 84 ? [!long, long] : [true, false];
// made-up dates only (never a real person's chart), chosen so one gana holds one or two of the counted points:
// at a phone's width that slice is a sliver where "Rakshasa 2" cannot fit.
const HUNT_A = madeUp('Made-up hunt A', { date: '1988-04-11', time: '06:15', tz: 'UTC', lat: 40, lng: 20 }); // Rakshasa 2
const HUNT_C = madeUp('Made-up hunt C', { date: '2001-02-17', time: '21:05', tz: 'UTC', lat: 10, lng: 78 }); // Manushya 1

const expectReadable = async (page, want, long) => {
  const s = await segs(page);
  expect(s.length, 'the bar has its slices').toBeGreaterThanOrEqual(2);
  const slice = s.find(x => x.label.startsWith(want));
  expect(slice, `${want} slice present`).toBeTruthy();
  expect(slice.clip, `${want}'s text does not clip (${slice.sw}px of text in ${slice.w}px)`).toBe(false);
  expect([slice.full, slice.num], `${want} shows the form its ${slice.w}px slice carries`).toEqual(owed(slice, long));
  for (const x of s) {
    expect(x.clip, `${x.label} does not clip`).toBe(false);
    expect(x.full !== x.num, `${x.label} shows exactly one of name or count`).toBe(true);
    expect(x.label, 'every slice names its gana and count').toMatch(LABEL);
  }
  expect(await lowContrast(page, '.ganabar span'), 'slice text meets AA').toEqual([]);
};

test('a gana slice with one or two points keeps its count readable, dark theme', async ({ page }) => {
  await knownVisitor(page); // a fresh browser starts in Simple, where the yours tab does not exist
  await page.setViewportSize({ width: 360, height: 800 }); // the narrow path must run on every project, not only the phone ones
  for (const [chart, want] of [[HUNT_A, 'Rakshasa'], [HUNT_C, 'Manushya']]) {
    await page.goto(PAGE); await importChart(page, chart); await openGana(page);
    await expectReadable(page, want, true); // both hunt hosts carry long names (Rakshasa, Manushya)
  }
});

test('the same in the light theme', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('natal-orrery.theme', '"light"'); });
  await knownVisitor(page);
  await page.goto(PAGE); await importChart(page, HUNT_A); await openGana(page);
  await expectReadable(page, 'Rakshasa', true);
});

test('wide slices keep the full name, and nothing clips', async ({ page }) => {
  await openChart(page); await openGana(page); // the example chart: made-up data, its slices are wide
  const s = await segs(page);
  expect(s.length).toBeGreaterThanOrEqual(2);
  for (const x of s) {
    expect(x.clip, `${x.label} does not clip`).toBe(false);
    expect([x.full, x.num], `${x.label} shows the form its ${x.w}px slice carries`).toEqual(owed(x, !x.label.startsWith('Deva')));
    expect(x.label).toMatch(LABEL);
  }
  const wide = s.find(x => x.label.startsWith('Manushya'));
  expect(wide, 'the wide control has a Manushya slice').toBeTruthy();
  expect(wide.full, 'a wide slice keeps the full name').toBe(true);
});
