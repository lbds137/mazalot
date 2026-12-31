// The almanac (Timing, Moon and hours): known events of known months, the calendar file, and the date it moves to.
import { test, expect, openChart, openCtl, setDate, faults, lowText } from './helpers.mjs';
import { readFile } from 'node:fs/promises';
test.use({ navMode: 'places' });
const show = async (page, day) => {
  await setDate(page, day);
  await page.evaluate(() => document.querySelector('[data-quarter=timing]').click());
  await page.evaluate(() => { const r = document.querySelector('[data-row="timing:moon#Almanac"]'); r.click(); });
};
const open = async (page, day) => { await openChart(page); await show(page, day); };
const box = page => page.locator('section.box', { has: page.locator('h3', { hasText: 'Almanac' }) });
const press = (page, k) => box(page).locator(`[data-v5="${k}"]`).click();
const row = (page, text) => box(page).locator('tr', { hasText: text });
// the calendar file of the period on show, as events
const ics = async page => {
  const [dl] = await Promise.all([page.waitForEvent('download'), box(page).locator('[data-almics]').click()]);
  return (await readFile(await dl.path(), 'utf8')).replace(/\r\n /g, '').split('BEGIN:VEVENT').slice(1).map(e => ({ uid: e.match(/^UID:(.*)$/m)[1].trim(), what: e.match(/^SUMMARY:(.*)$/m)[1].trim(), t: Date.parse(e.match(/^DTSTART:(.*)$/m)[1].trim().replace(/(....)(..)(..T..)(..)/, '$1-$2-$3:$4:')), note: e.match(/^DESCRIPTION:(.*)$/m)?.[1].trim() }));
};

test('the calendar file says when a tithi ends, in UT', async ({ page }) => {
  await open(page, '2026-08-15T12:00');
  const events = await ics(page), tithis = events.filter(e => /^Tithi /.test(e.what));
  expect(tithis.length).toBeGreaterThan(0);
  for (const e of tithis) { expect(e.note, e.what).toMatch(/^Ends \d{4}-\d\d-\d\d \d\d:\d\d UT$/); expect(Date.parse(e.note.slice(5, -3).replace(' ', 'T') + 'Z')).toBeGreaterThan(e.t); }
  expect(events.filter(e => !/^Tithi /.test(e.what) && e.note)).toEqual([]);
});

test('August 2026 holds its two eclipses, and a year its four seasons', async ({ page }) => {
  await open(page, '2026-08-15T12:00');
  const b = box(page);
  await expect(b.locator('h4')).toHaveText('The sky in August 2026');
  await expect(b).toContainText('with a total solar eclipse');
  await expect(b).toContainText('with a partial lunar eclipse');
  await expect(b).toContainText('Sun enters Virgo');
  expect(await faults(page)).toEqual([]); expect((await lowText(page)).low).toEqual([]);
  await press(page, 'almSpan:y');
  await expect(box(page).locator('h4')).toHaveText('The sky in 2026');
  for (const s of ['the March equinox', 'the June solstice', 'the September equinox', 'the December solstice', 'Saturn conjunction Neptune']) await expect(box(page)).toContainText(s);
  expect(await faults(page)).toEqual([]);
  await box(page).locator('#almnext').click();
  await expect(box(page).locator('h4')).toHaveText('The sky in 2027');
});

test('the calendar file holds every event listed and nothing of the chart', async ({ page }) => {
  await open(page, '2026-08-15T12:00');
  const n = await box(page).locator('[data-almt]').count();
  const [dl] = await Promise.all([page.waitForEvent('download'), box(page).locator('[data-almics]').click()]);
  expect(dl.suggestedFilename()).toBe('almanac-august-2026.ics');
  const t = await readFile(await dl.path(), 'utf8');
  expect(t.match(/BEGIN:VEVENT/g).length).toBe(n);
  expect(new Set(t.replace(/\r\n /g, '').match(/^UID:.*$/gm)).size).toBe(n);
  expect(t.split('\r\n').filter(l => Buffer.byteLength(l) > 75)).toEqual([]);
  expect(t).not.toMatch(/birth|example/i);
});

test('a time pressed moves the date there', async ({ page }) => {
  await open(page, '2026-08-15T12:00');
  const t = box(page).locator('[data-almt]').first(), at = await t.getAttribute('data-almt'); await t.click(); await page.locator('[data-quarter=chart]').first().click(); await openCtl(page, 'date');
  await expect(page.locator('#dt')).toHaveValue(await page.evaluate(t => { const d = new Date(+t), p = n => String(n).padStart(2, '0'), z = new Date(d.toLocaleString('en-US', { timeZone: 'America/Chicago' })); return `${z.getFullYear()}-${p(z.getMonth() + 1)}-${p(z.getDate())}T${p(z.getHours())}:${p(z.getMinutes())}`; }, at));
});

test('Sun, Moon and eclipses holds the seasons', async ({ page }) => {
  await open(page, '2026-08-15T12:00');
  await press(page, 'almSpan:y'); await press(page, 'almShow:sky');
  for (const s of ['the March equinox', 'the June solstice', 'the September equinox', 'the December solstice']) await expect(box(page)).toContainText(`: ${s}`);
});

test('a month file and a year file give one event one UID', async ({ page }) => {
  await open(page, '2026-01-15T12:00');
  const months = [];
  for (let m = 0; m < 12; m++) { const L = await ics(page); expect(new Set(L.map(x => x.uid)).size).toBe(L.length); months.push(...L); await box(page).locator('#almnext').click(); }
  await box(page).locator('#almnow').click(); await press(page, 'almSpan:y');
  const year = await ics(page); expect(new Set(year.map(x => x.uid)).size).toBe(year.length);
  let shared = 0; const off = [];
  for (const a of year) { const b = months.find(q => q.what === a.what && Math.abs(q.t - a.t) < 36e5); if (b) { shared++; if (a.uid !== b.uid) off.push(a.what); } }
  expect(shared).toBeGreaterThan(80); expect(off).toEqual([]);
});

test('changing between a month and a year keeps the period', async ({ page }) => {
  await open(page, '2026-03-15T12:00');
  for (let i = 0; i < 3; i++) await box(page).locator('#almnext').click();
  await press(page, 'almSpan:y'); await expect(box(page).locator('h4')).toHaveText('The sky in 2026');
  await press(page, 'almSpan:m'); await expect(box(page).locator('h4')).toHaveText('The sky in June 2026');
  await press(page, 'almSpan:y'); await box(page).locator('#almnext').click(); await expect(box(page).locator('h4')).toHaveText('The sky in 2027');
  await box(page).locator('#almnow').click(); await expect(box(page).locator('h4')).toHaveText('The sky in 2026');
});

// made-up births at the moment the Sun stood at 0° Aries, and at 15° Leo
const born = async (page, date, time) => {
  await page.locator('#impfile').setInputFiles({ name: 'made-up.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ format: 'orrery-chart', version: 1, name: `Made up ${date}`, birth: { date, time, tz: 'UTC', lat: 40, lng: -90, place: 'Nowhere' } })) });
  await expect(page.locator('.msgbar')).toContainText(`Made up ${date}`);
};
for (const [date, time, what, says] of [['1990-03-20', '21:19', 'Sun enters Aries', 'on the birth Sun'], ['1990-03-20', '21:19', 'Sun enters Libra', 'opposite the birth Sun'], ['1990-08-07', '18:46', 'Sun halfway from the June solstice', 'on the birth Sun']]) {
  test(`${what} meets the chart`, async ({ page }) => {
    await openChart(page); await born(page, date, time); await show(page, '2026-08-15T12:00');
    await press(page, 'almSpan:y');
    await expect(row(page, what)).toContainText(says);
  });
}

test('a gold line on an aspect says which planet', async ({ page }) => {
  await open(page, '2026-08-15T12:00');
  await expect(row(page, 'Mars square Neptune')).toContainText('Mars on the birth Mercury');
});

// times from Swiss Ephemeris 2.10.03 (pyswisseph), not from this page
test('the times stand beside Swiss Ephemeris as the note says', async ({ page }) => {
  await open(page, '2026-08-15T12:00'); await press(page, 'almSpan:y');
  const L = await ics(page), swe = [['Last quarter', '08-06T02:21'], ['New Moon', '08-12T17:36'], ['Sun enters Virgo', '08-23T02:19'], ['Sun enters Libra', '09-23T00:05'], ['Neptune sextile Pluto', '07-25T05:28', 390], ['Saturn conjunction Neptune', '02-20T16:53', 390]];
  expect(swe.filter(([n, at, within = 2]) => !L.some(x => x.what.startsWith(n) && Math.abs(x.t - Date.parse(`2026-${at}Z`)) <= within * 6e4))).toEqual([]);
  await expect(box(page)).toContainText('6½ hours');
});

test('a tithi under way as the month begins is listed', async ({ page }) => {
  await open(page, '2026-04-15T12:00');
  await press(page, 'almShow:tithi');
  await expect(row(page, 'under way')).toContainText(/Purnima, begins .*until Apr 1/);
});

test('the pressed choice, the button names and the day headings are there to hear', async ({ page }) => {
  await open(page, '2026-04-15T12:00');
  await expect(box(page).locator('th[scope="rowgroup"]').first()).toContainText('March');
  await press(page, 'almShow:tithi'); await press(page, 'almSpan:y');
  await expect(box(page).locator('[data-v5="almShow:all"]')).toHaveAttribute('aria-pressed', 'true');
  const b = box(page).locator('[data-almt]').first();
  expect(await b.getAttribute('aria-label')).toBe(`Go to ${await b.textContent()}`);
});
