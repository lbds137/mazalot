import { test, expect, openChart, openInside, knownVisitor, isPhone, openCtl, setDate, PAGE, FILE, EXAMPLE, faults, otherTab, lowText } from './helpers.mjs';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const ASTEROIDS = fileURLToPath(new URL('../optional/Natal_Orrery-asteroids.js', import.meta.url));
const advancedOn = page => page.evaluate(() => JSON.parse(localStorage.getItem('natal-orrery.advanced')));
const madeUp = (name, birth) => ({ format: 'orrery-chart', version: 2, name, birth });
const importChart = async (page, chart, shown = chart.name || 'Unnamed') => { // in public mode a chart reads "Chart n"
  await page.locator('#impfile').setInputFiles({ name: 'made-up.orrery.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(chart)) });
  await expect(page.locator('.msgbar')).toContainText(`Imported "${shown}"`);
};

// phones pick the layer from a list, wider screens with buttons
const toTransits = async page => { await openCtl(page, 'layer'); await (isPhone(page) ? page.locator('#layersel').selectOption('transits') : page.locator('[data-layer=transits]').first().click()); };

test('a new visitor starts in Simple and stays there', async ({ page }) => {
  await page.goto(PAGE); expect(await advancedOn(page)).toBe(false); await page.reload(); expect(await advancedOn(page)).toBe(false);
  await page.locator('#impfile').setInputFiles(EXAMPLE); await expect(page.locator('.tabs [data-tab=guide]')).toBeVisible(); await openCtl(page, 'display'); await expect(page.locator('[data-ovtoggle]')).toHaveCount(0); await expect(page.locator('#allbtn')).toBeVisible();
});

test('a browser that has used the page before stays in Advanced', async ({ page }) => {
  await knownVisitor(page); await page.goto(PAGE); expect(await advancedOn(page)).toBe(true);
});

test('import from the foot of the birth form brings the message on screen', async ({ page }) => {
  await knownVisitor(page); await page.goto(PAGE); await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await page.locator('#impfile').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('not a chart') });
  await expect(page.locator('.msgbar')).toBeInViewport();
});

test('the chart picker shows the date after a long name', async ({ page }) => {
  await openChart(page); expect(await page.locator('#chartsel option:checked').textContent()).toMatch(/\d{4}-\d{2}-\d{2}$/);
  const [need, has] = await page.locator('#chartsel').evaluate(s => { const c = document.createElement('canvas').getContext('2d'); c.font = getComputedStyle(s).font; return [c.measureText(s.selectedOptions[0].textContent).width, s.clientWidth - 30]; });
  expect(need).toBeLessThanOrEqual(has);
});

test('charts with alike names and one date read differently in the picker', async ({ page }) => {
  await openChart(page); const birth = { date: '1999-09-09', time: '09:09', tz: 'UTC', lat: 10, lng: 10 };
  for (const name of ['Made-up Persephone of the long name, morning', 'Made-up Persephone of the long name, evening', '', '', 'Unnamed 1']) await importChart(page, madeUp(name, birth));
  const names = (await page.locator('#chartsel option').allTextContents()).filter(t => t.endsWith(' · 1999-09-09')); expect(names).toHaveLength(5); expect(new Set(names).size, names.join(' | ')).toBe(5);
  expect(names.filter(t => /…(.* )?(morning|evening) · /.test(t))).toHaveLength(2); expect(names.filter(t => /^Unnamed [123] · /.test(t))).toHaveLength(3);
  const [need, has] = await page.locator('#chartsel').evaluate(s => { const c = document.createElement('canvas').getContext('2d'); c.font = getComputedStyle(s).font; return [Math.max(...[...s.options].map(o => c.measureText(o.textContent).width)), s.clientWidth - 30]; });
  expect(need).toBeLessThanOrEqual(has);
});

test('delete asks in the page and can be declined', async ({ page }) => {
  let dialogs = 0; page.on('dialog', d => { dialogs++; d.dismiss().catch(() => {}); }); await openChart(page);
  await page.locator('#menubtn').click(); await page.locator('#menu [data-act=delete]').click();
  await expect(page.locator('#delno')).toBeFocused(); await page.locator('#delno').click(); await expect(page.locator('#chartsel option')).toHaveCount(1); expect(dialogs, 'native dialogs').toBe(0);
});

test('overlays switch on and off, count, and keep the panel open', async ({ page }) => {
  await openChart(page); const b = page.locator('[data-ovtoggle]'); await b.click(); await expect(b).toBeFocused();
  for (const id of ['allbtn', 'lotsbtn', 'decbtn', 'profbtn', 'antbtn', 'apobtn', 'alfbtn']) {
    const c = page.locator('#' + id); await expect(c).toHaveAttribute('aria-pressed', 'false'); await c.click();
    await expect(c).toHaveAttribute('aria-pressed', 'true'); await expect(b).toContainText('1 on'); await c.click(); await expect(b).toContainText('0 on');
  }
});

test('a divisional chart is picked from a list', async ({ page }) => {
  await openChart(page); await openCtl(page, 'layer'); const s = page.locator(isPhone(page) ? '#layersel' : '#varsel');
  await s.selectOption('D9'); await expect(s).toHaveValue('D9'); await expect(s).toBeFocused();
});

for (const advanced of [true, false]) test(`Find reaches folded controls from ${advanced ? 'Advanced' : 'Simple'}`, async ({ page }) => {
  await openChart(page, { advanced }); const find = page.locator('.findbar input');
  await find.fill('Decans'); await page.locator('.findopt', { hasText: 'Wheel control' }).first().click(); await expect(page.locator('#decbtn')).toBeInViewport();
  await find.fill('D9'); await page.locator('.findopt', { hasText: 'Divisional' }).first().click(); await expect(page.locator(isPhone(page) ? '#layersel' : '#varsel')).toHaveValue('D9');
});

test('the page has an icon that needs no second file', async ({ page }) => {
  await page.goto(PAGE); const href = await page.locator('link[rel=icon]').getAttribute('href'); expect(href).toMatch(/^data:image\/svg\+xml,/);
  expect(await page.evaluate(h => new Promise(r => { const i = new Image(); i.onload = () => r(true); i.onerror = () => r(false); i.src = h; }), href)).toBe(true);
});

test('the Summary follows an edited birth date', async ({ page }) => {
  await openChart(page); const tab = page.locator('.tabs [data-tab=summary]'), star = page.locator('.sumline', { hasText: 'Birth star' });
  await tab.click(); const before = await star.textContent();
  if (isPhone(page)) await page.locator('#menubtn').click();
  await page.locator('[data-act=edit]:visible').click(); await page.locator('#f-date').fill('1970-03-03'); await page.locator('#chartform [type=submit]').click();
  await tab.click(); await expect(star).toBeVisible(); expect(await star.textContent()).not.toBe(before);
});

test('the Shakta switch names its note only while the note is shown', async ({ page }) => {
  await openChart(page); const b = page.locator('#shaktabtn'), ov = page.locator('[data-ovtoggle]'); if (await ov.count()) await ov.click(); await expect(b).not.toHaveAttribute('aria-describedby', /./);
  await b.click(); await expect(b).toHaveAttribute('aria-describedby', 'shaktanote'); await expect(page.locator('#shaktanote')).toHaveCount(1);
});

test('confirming delete removes only that chart and returns to the menu button', async ({ page }) => {
  await openChart(page); await importChart(page, madeUp('Made-up second', { date: '1999-09-09', time: '09:09', tz: 'UTC', lat: 10, lng: 10 })); await expect(page.locator('#chartsel option')).toHaveCount(2);
  await page.locator('#menubtn').click(); await page.locator('#menu [data-act=delete]').click(); await page.locator('[data-act=delete-yes]').click();
  await expect(page.locator('.msgbar')).toContainText('Chart removed.'); await expect(page.locator('#chartsel option')).toHaveCount(1);
  await expect(page.locator('#chartsel')).not.toContainText('Made-up second'); await expect(page.locator('#menubtn')).toBeFocused();
});

test('a switch between Simple and Advanced survives a reload', async ({ page }) => {
  await openChart(page); expect(await advancedOn(page)).toBe(true);
  for (const on of [false, true]) {
    await page.locator('#menubtn').click(); await page.locator(`[data-adv="${on ? 1 : 0}"]:visible`).first().click();
    await page.reload(); expect(await advancedOn(page)).toBe(on); await expect(page.locator('[data-ovtoggle]')).toHaveCount(on ? 1 : 0);
  }
});

test('each export button and its message say what the file holds', async ({ page }) => {
  await openChart(page); const menu = page.locator('#menubtn'), msg = page.locator('.msgbar');
  const save = async b => { const [d] = await Promise.all([page.waitForEvent('download'), b.click()]); return JSON.parse(await readFile(await d.path(), 'utf8')); };
  if (isPhone(page)) await menu.click();
  await expect(page.locator('[data-act=export]:visible')).toHaveAttribute('title', /^The file holds everything saved with the chart/);
  const full = await save(page.getByRole('button', { name: 'Export Full', exact: true })); expect(full.name).not.toBe(''); expect(full.redact).toBeFalsy();
  await expect(msg).toContainText('Exported Full. The file holds everything saved with the chart');
  await menu.click(); await expect(page.locator('#menu [data-act=export-public]')).toHaveAttribute('title', /^The file has no name, place or notes/); const pub = await save(page.locator('#menu').getByRole('button', { name: 'Export Public', exact: true })); expect(pub.name).toBe(''); expect(pub.redact).toBe(true);
  await expect(msg).toContainText('Exported Public. The file has no name, place or notes');
  await menu.click(); await page.locator('#menu [data-act=redact]').click(); if (isPhone(page)) await menu.click();
  await expect(page.getByRole('button', { name: 'Export Public', exact: true }), 'one public export, not two').toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Export Full', exact: true })).toHaveCount(0);
  expect((await save(page.locator('[data-act=export]:visible, #menu [data-act=export-public]:visible').first())).redact).toBe(true);
});

const publicFile = async page => {
  await page.locator('#menubtn').click(); const [d] = await Promise.all([page.waitForEvent('download'), page.locator('#menu [data-act=export-public]').click()]);
  expect(d.suggestedFilename()).toBe('chart-public.orrery.json'); return JSON.parse(await readFile(await d.path(), 'utf8'));
};
// zones far from UTC, one on each side of it
for (const [tz, lat, lng] of [['Pacific/Auckland', -36.9, 174.8], ['America/Los_Angeles', 34.1, -118.2]]) test(`a public export without a birth time keeps its positions: ${tz}`, async ({ page }) => {
  await knownVisitor(page); await page.goto(PAGE); await importChart(page, madeUp('Made-up untimed', { date: '2001-07-15', time: null, tz, lat, lng, place: 'Made-up place' }));
  const table = async () => { await page.locator('.tabs [data-tab=positions]').click(); return page.locator('.pane table').first().innerText(); };
  const before = await table(); expect(before).toContain('Moon');
  const file = await publicFile(page); expect(file.birth).toEqual({ date: '2001-07-15', time: null, tz, lat: Math.round(lat * 2) / 2, lng: Math.round(lng * 2) / 2 });
  expect(file.name).toBe(''); expect(file.redact).toBe(true); expect(JSON.stringify(file)).not.toContain('Made-up');
  // opening a public file switches Public mode on, so this also shows that the positions read the same in it
  await importChart(page, file, 'Chart 2'); await expect(page.locator('#chartsel option')).toHaveCount(2); expect(await page.evaluate(() => localStorage.getItem('natal-orrery.redact'))).toBe('true'); expect(await table()).toBe(before);
});

test('a public export with a birth time is written in UTC, to the second where a legal time needs it, to the minute where the seconds would tell the longitude', async ({ page }) => {
  await knownVisitor(page); await page.goto(PAGE);
  for (const [birth, want] of [
    [{ date: '2001-07-15', time: '20:30', tz: 'America/Chicago' }, ['2001-07-16', '01:30']],
    [{ date: '1900-06-01', time: '12:00', tz: 'Europe/Paris' }, ['1900-06-01', '11:50:39']], // the legal time of France, 0:09:21
    [{ date: '1850-06-01', time: '12:00:10', tz: 'Europe/Paris' }, ['1850-06-01', '12:18']] // 4.49 W is 0:17:57.6, so 12:18:08
  ]) {
    await importChart(page, madeUp(`Made-up ${birth.tz} ${birth.date}`, { ...birth, lat: 45, lng: -4.49 })); const b = (await publicFile(page)).birth; expect([b.date, b.time, b.tz]).toEqual([...want, 'UTC']);
  }
});

test('a birth before standard time says that it is read in the mean time of the birthplace', async ({ page }) => {
  await knownVisitor(page); await page.goto(PAGE); await importChart(page, madeUp('Made-up 1870', { date: '1870-06-01', time: '12:00', tz: 'America/Chicago', lat: 41.26, lng: -95.94 }));
  await expect(page.locator('body')).toContainText('mean time of the birthplace (America/Chicago)'); await expect(page.locator('body')).toContainText('18:23'); // 6:23:46 behind Greenwich
  await expect(page.locator('[data-act=clock-ok]')).toHaveCount(0); // a new chart has not changed
  await page.evaluate(() => localStorage.setItem('natal-orrery.redact', 'true')); await page.reload();
  await expect(page.locator('body')).toContainText('location hidden'); await expect(page.locator('body')).not.toContainText('mean time of the birthplace (America/Chicago)');
});

test('the 3D views leave the universal and sidereal time of the birth out in public mode', async ({ page }) => {
  await page.addInitScript(() => { window.drawn = []; const f = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (t, ...a) { window.drawn.push(String(t)); return f.call(this, t, ...a); }; });
  await openChart(page); const times = () => page.evaluate(() => window.drawn.filter(t => /\bLST\b|\bUT\b/.test(t)).length), any = () => page.evaluate(() => window.drawn.length);
  for (const redact of [false, true]) {
    await page.evaluate(r => localStorage.setItem('natal-orrery.redact', JSON.stringify(r)), redact); await page.reload();
    for (const v of ['orrery3d', 'zenith3d']) {
      await page.locator(`[data-view=${v}]`).click(); await page.evaluate(() => { window.drawn = []; }); await page.locator(`[data-view=${v}]`).click();
      await expect.poll(any, v).toBeGreaterThan(0); if (redact) expect(await times(), v).toBe(0); else await expect.poll(times, v).toBeGreaterThan(0);
    }
  }
});

test('the paran latitudes do not tell the birth latitude in public mode', async ({ page }) => {
  await openChart(page); const box = page.locator('.pane'), open = async () => { await page.locator('.tabs [data-tab=pro]').click(); await page.locator('[data-pro="sub:parans"]').click(); await expect(page.locator('#proparstar')).toBeVisible(); };
  await open(); await expect(box).toContainText('Nearest to the birth latitude first'); await expect(box.locator('th', { hasText: 'From the birth latitude' })).toHaveCount(1);
  await page.evaluate(() => localStorage.setItem('natal-orrery.redact', 'true')); await page.reload(); await open();
  await expect(box.locator('th', { hasText: 'From the birth latitude' })).toHaveCount(0); await expect(box.locator('tr.cur')).toHaveCount(0);
  const lats = await box.locator('table').last().locator('tr td:nth-child(3)').allInnerTexts(), deg = lats.map(t => { const [, d, m, h] = /(\d+)°(\d+)′ ([NS])/.exec(t); return (+d + m / 60) * (h === 'N' ? 1 : -1); });
  expect(deg.length).toBeGreaterThan(3); expect(deg).toEqual([...deg].sort((a, b) => b - a));
});

test('sunrise, sunset and the times that follow from them are left out in public mode', async ({ page }) => {
  await openChart(page); const pane = page.locator('.pane'), box = t => page.locator('section.box', { has: page.locator('h3', { hasText: t }) }), CLOCK = /\d:\d\d/;
  const jy = async sub => { await page.locator('.tabs [data-tab=jyotish]').click(); await openPanel(page, sub); }, timing = async g => { await page.locator('.tabs [data-tab=timing]').click(); await page.locator(`[data-tgroup=${g}]`).click(); };
  const dome = () => page.locator('[data-view=zenith3d]').click(), sky = box('The sky').locator('.kv > div', { hasText: 'Sunrise' });
  // each one is on the page in the ordinary mode, so that its absence below means something
  await jy('panchanga'); const line = await pane.getByText(/^Sunrise .*, sunset .*, next sunrise /).innerText(), suns = line.match(/\d\d?:\d\d(?: [AP]M)?/g); expect(suns).toHaveLength(3); await expect(pane.locator('tr', { hasText: 'Vara' })).toContainText(suns[0]);
  await jy('arudha'); await expect(pane).toContainText(/\d+ minutes after sunrise/);
  await timing('now'); await expect(sky).toContainText(CLOCK);
  await timing('moon'); for (const t of ['Planetary hours', 'Muhurta']) { await expect(box(t).locator('th', { hasText: /^From$/ })).toHaveCount(1); await expect(box(t).locator('table').last()).toContainText(CLOCK); }
  await dome(); await expect(page.locator('#palog tr', { hasText: 'Sun' }).first()).toBeVisible();
  await page.evaluate(() => localStorage.setItem('natal-orrery.redact', 'true')); await page.reload();
  await jy('panchanga'); await expect(pane).toContainText('are hidden in public mode'); await expect(pane.locator('tr', { hasText: 'Vara' })).not.toContainText(CLOCK); const text = await pane.innerText(); for (const s of suns) expect(text).not.toContain(s);
  await jy('arudha'); await expect(pane).toContainText('from the Sun at sunrise'); await expect(pane).not.toContainText('minutes after sunrise');
  await timing('now'); await expect(sky).toContainText('hidden in public mode'); await expect(sky).not.toContainText(CLOCK);
  await timing('moon'); for (const t of ['Planetary hours', 'Muhurta']) { await expect(box(t)).toContainText('are hidden in public mode'); await expect(box(t)).toContainText('Mars'); await expect(box(t)).not.toContainText(CLOCK); }
  await dome(); await expect(page.locator('.c3dwrap')).toContainText('hidden in public mode'); await expect(page.locator('#palog')).toHaveCount(0);
});

test('a point counted from sunrise shows only its sign in public mode, because its degree gives the time of sunrise back', async ({ page }) => {
  await openChart(page); const DEG = /\d+°/, FROM_RISE = { arudha: ['Bhava lagna', 'Hora lagna', 'Ghatika lagna'], points: ['Kala', 'Mrityu', 'Ardhaprahara', 'Yamaghantaka', 'Gulika', 'Mandi', 'Pranapada lagna'], sahams: ['Trisphuta', 'Chatusphuta', 'Panchasphuta', 'Prana sphuta', 'Deha sphuta', 'Mrityu sphuta'] }, OTHER = { arudha: 'Shri lagna', points: 'Dhuma', sahams: 'Yogi point' };
  const open = async sub => { await page.locator('.tabs [data-tab=jyotish]').click(); await openPanel(page, sub); }, row = name => page.locator('.pane tr', { has: page.locator('td:first-child strong').getByText(name, { exact: true }) }), place = name => row(name).locator('td').nth(1), signs = {};
  for (const sub in FROM_RISE) { await open(sub); for (const n of FROM_RISE[sub]) { await expect(place(n)).toContainText(DEG); signs[n] = await row(n).locator('td').nth(2).innerText(); } }
  await page.evaluate(() => localStorage.setItem('natal-orrery.redact', 'true')); await page.reload();
  for (const sub in FROM_RISE) {
    await open(sub); await expect(page.locator('.pane')).toContainText('shows only its sign in public mode'); await expect(place(OTHER[sub])).toContainText(DEG);
    for (const n of FROM_RISE[sub]) { await expect(place(n)).toHaveText(/^[A-Z][a-z]+$/); await expect(row(n).locator('td').nth(2)).toHaveText(signs[n]); await expect(row(n).locator('td').last()).not.toContainText(DEG); }
  }
});

test('in public mode the Sudarsana chart shows points counted from sunrise in the Rasi only, and the note stands only beside such points', async ({ page }) => {
  await openChart(page); const pane = page.locator('.pane'), NOTE = 'shows only its sign in public mode', D1 = 'are shown in D1 only', open = async sub => { await page.locator('.tabs [data-tab=jyotish]').click(); await openPanel(page, sub); }, charts = () => pane.locator('#sudv option').allInnerTexts();
  const show = async v => { await pane.locator(`[data-v5="sudPts:${v}"]`).click(); };
  await open('sudarsana'); const all = await charts(); expect(all.length).toBeGreaterThan(5);
  for (const v of ['upagrahas', 'lagnas']) { await show(v); expect(await charts()).toEqual(all); }
  await pane.locator('#sudv').selectOption('9'); // chosen before public mode, and then not kept
  await page.evaluate(() => localStorage.setItem('natal-orrery.redact', 'true')); await page.reload(); await open('sudarsana');
  for (const v of ['upagrahas', 'lagnas']) { await show(v); expect(await charts(), v).toEqual(['D1']); await expect(pane).toContainText(D1); }
  await show('grahas'); expect(await charts()).toEqual(all); await expect(pane).not.toContainText(D1);
  await open('points'); await expect(pane).toContainText(NOTE);
  // no sunrise on the birth day, or no birth time: nothing is counted from sunrise, and nothing is said of it
  for (const [name, birth] of [['Made-up no sunrise', { date: '1985-12-20', time: '12:30', tz: 'UTC', lat: 75, lng: 20 }], ['Made-up untimed', { date: '1985-06-20', time: null, tz: 'UTC', lat: 40, lng: 20 }]]) {
    await importChart(page, madeUp(name, birth), name === 'Made-up no sunrise' ? 'Chart 2' : 'Chart 3'); await open('points'); await expect(pane, name).toContainText('Upagrahas'); await expect(pane, name).not.toContainText(NOTE);
  }
});

test('beyond the polar circle, with the Midheaven below the horizon, a birth under the Sun is still a day birth and the page explains the Midheaven', async ({ page }) => {
  await openChart(page); const box = page.locator('section.box', { has: page.locator('h3', { hasText: 'Natal chart' }) }), LOW = 'the Midheaven can be below the horizon';
  await page.locator('.tabs [data-tab=inspect]').click(); await expect(box).toBeVisible(); await expect(box).not.toContainText(LOW);
  await importChart(page, madeUp('Made-up polar', { date: '1985-06-20', time: '23:30', tz: 'UTC', lat: 75, lng: 20 }));
  await page.locator('.tabs [data-tab=inspect]').click(); await expect(box).toContainText(LOW); await expect(box).toContainText('whole-sign houses'); expect(await faults(page)).toEqual([]);
  await page.locator('.tabs [data-tab=timing]').click(); await page.locator('[data-tgroup=wperiods]').click(); await expect(page.locator('section.box', { has: page.locator('h3', { hasText: 'Firdaria' }) })).toContainText('Diurnal');
});

test('a birth date from before a country left the Old Style calendar brings up the date to enter instead', async ({ page }) => {
  await openChart(page); if (isPhone(page)) await page.locator('#menubtn').click(); await page.locator('[data-act=edit]:visible').click();
  const note = page.locator('#oldstyle'), fill = async (tz, date) => { if (!await page.locator('#f-tz').isVisible()) await page.locator('#tzchange').click(); await page.locator('#f-tz').fill(tz); await page.locator('#f-date').fill(date); };
  // Old Style dates and their New Style days as history books give them: Tchaikovsky's death, the October Revolution, the last Greek day
  for (const [tz, date, want, days] of [['Europe/Moscow', '1893-10-25', 'Nov 6, 1893', 12], ['Europe/Moscow', '1917-10-25', 'Nov 7, 1917', 13], ['Europe/Athens', '1923-02-15', 'Feb 28, 1923', 13], ['Europe/Moscow', '1800-02-01', 'Feb 12, 1800', 11]]) {
    await fill(tz, date); await expect(note, `${tz} ${date}`).toContainText(`enter ${want} instead: ${days} days later`);
  }
  for (const [tz, date] of [['Europe/Moscow', '1918-02-14'], ['Europe/Athens', '1923-03-01'], ['Europe/Paris', '1893-10-25'], ['Europe/Moscow', '1990-01-01']]) { await fill(tz, date); await expect(note, `${tz} ${date}`).toHaveText(''); }
  await fill('Europe/Moscow', '1893-10-25'); expect(await faults(page)).toEqual([]);
});

// charts as an older version of the page saved them, with no clockOk
const savedBefore = (page, people) => page.evaluate(p => { localStorage.setItem('natal-orrery.charts', JSON.stringify(p)); localStorage.setItem('natal-orrery.last', JSON.stringify(p[0].id)); }, people);
const old = (id, date, time, tz, lng) => ({ id, name: 'Made-up ' + id, date, time, tz, lat: 45, lng, place: 'Made-up place' });
test('a saved chart that the old clocks have moved says so once', async ({ page }) => {
  await knownVisitor(page); await page.goto(PAGE); const ok = page.locator('[data-act=clock-ok]'), note = page.locator('.asknote');
  await savedBefore(page, [old('mean', '1870-06-01', '12:00', 'America/Chicago', -95.94), old('later', '1990-06-01', '12:00', 'America/Chicago', -95.94), old('untimed', '1870-06-01', null, 'America/Chicago', -95.94)]);
  await page.reload(); await expect(note).toContainText('33 minutes later'); await expect(note).toContainText('mean time of the birthplace'); expect(await faults(page)).toEqual([]); // 6:23:46 less Chicago's 5:50:36
  await page.evaluate(() => { localStorage.setItem('natal-orrery.redact', 'true'); }); await page.reload(); await expect(page.locator('#chartsel')).toBeVisible(); await expect(ok).toHaveCount(0); // public mode
  await page.evaluate(() => { localStorage.setItem('natal-orrery.redact', 'false'); }); await page.reload();
  await ok.click(); await expect(ok).toHaveCount(0); await expect(page.locator('#menubtn')).toBeFocused(); await page.reload(); await expect(page.locator('#chartsel')).toBeVisible(); await expect(ok).toHaveCount(0);
  await page.locator('#chartsel').selectOption('later'); await expect(page.locator('#chartsel')).toHaveValue('later'); await expect(ok).toHaveCount(0);
  await page.locator('#chartsel').selectOption('untimed'); await expect(note).toContainText('It is still drawn for noon');
});

test('a chart of 1943 in Stockholm says that it is now read on the clock Sweden kept', async ({ page }) => {
  await knownVisitor(page); await page.goto(PAGE);
  // the note is there only because the browser's own data gives Stockholm the summer time of Berlin, which Sweden did not keep
  expect(await page.evaluate(() => new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Stockholm', hour: '2-digit', hourCycle: 'h23' }).format(Date.UTC(1943, 6, 1, 10))), 'the browser alone reads Stockholm as UTC+2').toBe('12');
  await savedBefore(page, [old('sweden', '1943-07-01', '12:00', 'Europe/Stockholm', 18.07)]); await page.reload();
  const note = page.locator('.asknote'); await expect(note).toContainText('on the clock its own country kept then'); await expect(note).toContainText('That is 1 hour later than before');
});

test('the clock note leaves out a shift smaller than the birth time is given to', async ({ page }, ti) => {
  test.skip(ti.project.name !== 'desktop', 'no layout here: one size is enough');
  await knownVisitor(page); await page.goto(PAGE); const note = page.locator('.asknote'), shown = page.locator('[data-act=clock-ok]'), pick = id => page.locator('#chartsel').selectOption(id);
  // Chicago's own mean time is 5:50:36 behind Greenwich, 21036 seconds. At 87.654° west the mean time is 87.654 × 240 = 21036.96,
  // 21037 seconds behind: one second more. At 87.65° west it is 21036: none.
  await savedBefore(page, [old('second', '1870-06-01', '12:00:00', 'America/Chicago', -87.654), old('none', '1870-06-01', '12:00:00', 'America/Chicago', -87.65), old('minutes', '1870-06-01', '12:00', 'America/Chicago', -87.654)]);
  await page.reload(); await expect(note).toContainText('That is 1 second later than before');
  for (const id of ['none', 'minutes']) {
    await page.locator('#chartsel').evaluate(e => { e.dataset.stale = '1'; }); await pick(id);
    await expect(page.locator('#chartsel:not([data-stale])')).toHaveValue(id); await expect(shown, id).toHaveCount(0); // the header is drawn anew
  }
});

test.describe('at "My location"', () => {
  test.use({ timezoneId: 'America/Chicago', geolocation: { latitude: 41.26, longitude: -95.94 }, permissions: ['geolocation'] });
  test('a date before standard time is shown in the mean time of that spot, not of the zone\'s city', async ({ page }, ti) => {
    test.skip(ti.project.name !== 'desktop', 'no layout here: one size is enough');
    await openChart(page); await importChart(page, madeUp('Made-up in universal time', { date: '2001-01-01', time: '12:00', tz: 'UTC', lat: 10, lng: 10 }));
    await setDate(page, '1870-06-01T12:00'); await page.locator('#place').selectOption('here');
    // noon universal time, less 95.94 × 4 minutes = 6:23:46. Chicago's own 5:50:36 would give 06:09.
    await expect(page.locator('#dt')).toHaveValue('1870-06-01T05:36');
  });
});

test('an untimed public file in UTC says it may need exporting again', async ({ page }) => {
  await knownVisitor(page); await page.goto(PAGE); const msg = page.locator('.msgbar'), birth = { date: '2001-07-15', time: null, tz: 'UTC', lat: 34, lng: -118 };
  await importChart(page, madeUp('Made-up private', birth)); await expect(msg).not.toContainText('zone');
  await importChart(page, { ...madeUp('', { ...birth, tz: 'America/Los_Angeles' }), redact: true }, 'Chart 2'); await expect(msg).not.toContainText('zone');
  await importChart(page, { ...madeUp('', birth), redact: true }, 'Chart 3'); await expect(msg).toContainText('gives its zone as UTC');
});

test('the sealed commentary heading says it is not in the AI reading', async ({ page }) => {
  await knownVisitor(page); await page.goto(PAGE); const seal = page.locator('.sealedbox');
  await importChart(page, { ...madeUp('Made-up sealed', { date: '2001-07-15', time: '20:30', tz: 'America/Chicago', lat: 45, lng: 0 }), notes: { sealed: 'A made-up line' } });
  await expect(seal.locator('h3').first()).toContainText('Sealed commentary (not in the AI reading)'); await expect(seal.first()).toContainText('A made-up line');
});

test('saved settings this version does not know fall back to the defaults', async ({ page }) => {
  await openChart(page);
  await page.evaluate(() => { const put = (k, v) => localStorage.setItem('natal-orrery.' + k, JSON.stringify(v)); put('layer', 'no-such-layer'); put('tab', 'pro'); put('pro', { sub: 'dial', ptr: '<b id="planted">', horb: 0, mod: 0, harm: '7' }); put('cring', 'no-such-ring'); put('alfSub', 'no-such-tab'); put('view', 'no-such-view'); put('threads', { stars: true, lilith: 'yes', nobody: true }); });
  await page.reload(); await expect(page.locator('.wheelwrap svg').first()).toBeVisible(); await expect(page.locator('#planted')).toHaveCount(0);
  expect(await page.evaluate(() => { document.querySelector('.tabs [data-tab=inspect]').click(); return JSON.parse(localStorage.getItem('natal-orrery.layer')); })).toBe('tropical');
  await page.locator('.tabs [data-tab=pro]').click(); await page.locator('[data-pro="sub:harm"]').click(); await expect(page.locator('#proharm')).toHaveValue('7'); await expect(page.locator('.pane')).toContainText('A 6° conjunction here');
  await page.locator('.tabs [data-tab=alfonsine]').click(); await expect(page.locator('[data-alfsub].on')).toHaveAttribute('data-alfsub', 'hits');
  await expect(page.locator('[data-view].on')).toHaveAttribute('data-view', 'wheel');
  const kept = await page.evaluate(() => Object.fromEntries(['view', 'threads'].map(k => [k, JSON.parse(localStorage.getItem('natal-orrery.' + k))])));
  expect(kept).toEqual({ view: 'wheel', threads: { lilith: false, serpent: false, mother: false, stars: true } });
  await page.locator('[data-ovtoggle]').click(); await expect(page.locator('#cringsel')).toHaveValue('');
});

test('a chart file keeps only the chakra placements of points the page knows', async ({ page }) => {
  await knownVisitor(page); await page.goto(PAGE);
  await importChart(page, { ...madeUp('Made-up map', { date: '2001-07-15', time: '20:30', tz: 'UTC', lat: 45, lng: 0 }), chakramap: { saturn: 3, constructor: 2, nobody: 1, pluto: 9 } });
  expect(await page.evaluate(() => Object.values(JSON.parse(localStorage.getItem('natal-orrery.chakramap'))))).toEqual([{ saturn: 3 }]);
  // an older version could leave other names in the browser: they stay out of the file
  await page.evaluate(() => { const m = JSON.parse(localStorage.getItem('natal-orrery.chakramap')); Object.values(m)[0].nobody = 1; localStorage.setItem('natal-orrery.chakramap', JSON.stringify(m)); });
  await page.evaluate(() => { window.saved = null; const real = URL.createObjectURL; URL.createObjectURL = b => { window.saved = b.text(); return real(b); }; }); if (isPhone(page)) await page.locator('#menubtn').click();
  await page.locator('[data-act=export]:visible').click(); expect(JSON.parse(await page.evaluate(() => window.saved)).chakramap).toEqual({ saturn: 3 });
});

// Every ring of the chart: how many Tab stops it has and how many marks it holds.
const rings = page => page.evaluate(() => {
  const out = {};
  for (const e of document.querySelectorAll('.wheelwrap .wzoom svg [tabindex]')) {
    const d = e.dataset, k = d.key ? 'pt-' + d.key.split(':')[0] : d.ring ? d.ring.split(':')[0] : d.house ? 'house' : 'lock';
    (out[k] = out[k] || [0, 0])[0] += e.getAttribute('tabindex') === '0' ? 1 : 0; out[k][1]++;
  }
  return out;
});

test('the chart has one Tab stop per ring, in every chart style', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('natal-orrery.all', 'true')); await openChart(page); await page.locator('[data-thread=stars]').first().evaluate(e => e.click());
  for (const view of ['wheel', 'diamond', 'south', 'east']) {
    await page.locator(`[data-view=${view}]`).click(); const got = await rings(page);
    expect(Object.keys(got), view).toContain('pt-n'); if (view === 'wheel') expect(Object.keys(got)).toEqual(expect.arrayContaining(['house', 'nak', 'mans', 'star']));
    for (const [ring, [stops, marks]] of Object.entries(got)) { expect(stops, `${view}: ${ring}`).toBe(1); expect(marks, `${view}: ${ring}`).toBeGreaterThan(0); }
  }
});

test('the arrow keys, Home and End move inside a ring, the Tab stop goes with them, and it stays after a card is opened', async ({ page }) => {
  await openChart(page); const marks = page.locator('.wheelwrap .wzoom svg [data-house]'), stop = page.locator('.wheelwrap .wzoom svg [data-house][tabindex="0"]');
  await marks.first().focus(); await expect(marks.first()).toHaveAccessibleDescription(/arrow keys, Home and End move around this ring/); await expect(page.locator('.ringhint')).toBeVisible();
  const at = await page.evaluate(() => scrollY);
  await page.keyboard.press('ArrowRight'); await expect(stop).toHaveAttribute('data-house', '2'); await expect(stop).toBeFocused();
  await page.keyboard.press('ArrowDown'); await expect(stop).toHaveAttribute('data-house', '3');
  await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft'); await expect(stop, 'the arrows wrap').toHaveAttribute('data-house', '12');
  await page.keyboard.press('Home'); await expect(stop).toHaveAttribute('data-house', '1'); await page.keyboard.press('End'); await expect(stop).toHaveAttribute('data-house', '12');
  expect(await page.evaluate(() => scrollY), 'the arrows do not scroll the page').toBe(at);
  await page.keyboard.press('Enter'); await expect(page.locator('.pane [data-selclose]')).toHaveCount(1); await expect(stop).toHaveAttribute('data-house', '12'); await expect(stop).toBeFocused();
  await page.keyboard.press('Tab'); expect(await page.evaluate(() => !!document.activeElement.dataset.house), 'Tab leaves the ring').toBe(false);
});

test('a ring of one mark names no arrow keys, in words read out or on the screen', async ({ page }) => {
  await openInside(page); await page.locator('#impfile').setInputFiles(EXAMPLE); await expect(page.locator('.msgbar')).toContainText('Imported'); await page.evaluate(() => { window.T.S.profRing = true; window.T.render(); });
  const mark = page.locator('.wheelwrap .wzoom svg [data-ring^="prof:"]'); await expect(mark).toHaveCount(1);
  await mark.focus(); await expect(mark).toHaveAccessibleDescription('Press Enter or Space to select'); await expect(page.locator('.ringhint')).toBeHidden();
  await page.locator('.wheelwrap .wzoom svg [data-house][tabindex="0"]').focus(); await expect(page.locator('.ringhint')).toBeVisible();
});

test('a card opened from elsewhere takes its ring\'s Tab stop from the mark last focused', async ({ page }) => {
  await openInside(page); await page.locator('#impfile').setInputFiles(EXAMPLE); await expect(page.locator('.msgbar')).toContainText('Imported'); const stop = page.locator('.wheelwrap .wzoom svg [data-house][tabindex="0"]');
  await page.locator('.wheelwrap .wzoom svg [data-house="2"]').focus(); await expect(stop).toHaveAttribute('data-house', '2');
  await page.evaluate(() => { window.T.S.sel = { kind: 'house', n: 5 }; window.T.render(); }); await expect(stop).toHaveAttribute('data-house', '5');
});

test('a lone angle lock is a ring of one, so no hint about the arrow keys shows', async ({ page }) => {
  await openInside(page); await page.locator('#impfile').setInputFiles(EXAMPLE); await expect(page.locator('.msgbar')).toContainText('Imported');
  const locks = page.locator('.wheelwrap .wzoom svg .locks [tabindex]');
  await page.evaluate(() => { const T = window.T; T.S.layer = 'transits'; T.S.all = true; /* the transit ring has its angles only with every body shown */ for (let i = 0; i < 720; i++) { T.S.date = new Date(Date.UTC(2026, 0, 1) + i * 24e4); T.clearCache(); T.render(); if (document.querySelectorAll('.wheelwrap .wzoom svg .locks [tabindex]').length === 1) break; } });
  await expect(locks).toHaveCount(1);
  await page.locator('.wheelwrap .wzoom svg [data-house][tabindex="0"]').focus(); await expect(page.locator('.ringhint')).toBeVisible();
  await locks.focus(); await expect(page.locator('.ringhint')).toBeHidden();
});

test.describe('with the wheel put away', () => {
  test.use({ navMode: 'places' });
  test('a ring’s Tab stop waits for the wheel to come back', async ({ page }, ti) => {
    test.skip(ti.project.name !== 'desktop', 'the wheel is put away this way on a computer only');
    await openInside(page); await page.locator('#impfile').setInputFiles(EXAMPLE); await expect(page.locator('.msgbar')).toContainText('Imported');
    const stop = page.locator('.wheelwrap .wzoom svg [data-house][tabindex="0"]');
    await page.locator('.wheelwrap .wzoom svg [data-house="2"]').focus(); await expect(stop).toHaveAttribute('data-house', '2');
    await page.locator('[data-wheelaway]').click(); await expect(stop).toHaveCount(0);
    await page.evaluate(() => { window.T.S.sel = { kind: 'house', n: 5 }; window.T.render(); });
    await page.locator('[data-wheelfold]').click(); await expect(stop).toHaveAttribute('data-house', '5');
  });
});

test('the Alfonsine stars are one ring, taken in order round the wheel, and the bright star list goes with the bright stars', async ({ page }) => {
  await openInside(page); await page.locator('#impfile').setInputFiles(EXAMPLE); await expect(page.locator('.msgbar')).toContainText('Imported');
  const set = alf => page.evaluate(a => { window.T.S.threads.stars = true; window.T.S.alfonsine = a; window.T.render(); }, alf), list = page.locator('details.starlist');
  await set(false); await expect(list).toHaveCount(1); await page.locator('[data-view=diamond]').click(); await expect(list, 'the diamond draws no stars').toHaveCount(0); await page.locator('[data-view=wheel]').click();
  await set(true); await expect(list).toHaveCount(0);
  const marks = page.locator('.wheelwrap .wzoom svg [data-ring^="alf:"]'), stop = page.locator('.wheelwrap .wzoom svg [data-ring^="alf:"][tabindex="0"]'); await expect(stop).toHaveCount(1);
  const round = await marks.evaluateAll(l => l.map(e => [+e.dataset.at, e.dataset.ring]).sort((a, b) => a[0] - b[0]).map(x => x[1])); expect(round.length).toBeGreaterThan(10);
  await stop.focus(); await page.keyboard.press('Home'); await expect(stop).toHaveAttribute('data-ring', round[0]); await page.keyboard.press('ArrowRight'); await expect(stop).toHaveAttribute('data-ring', round[1]);
});

test('the bright stars on the wheel have a list of rows that open the same cards', async ({ page }) => {
  await openChart(page); const list = page.locator('details.starlist'); await expect(list).toHaveCount(0);
  await page.locator('[data-thread=stars]').first().evaluate(e => e.click()); await expect(list).toHaveCount(1); await expect(list).not.toHaveAttribute('open', '');
  await list.locator('summary').click(); const rows = list.locator('tr[data-ring]'); await expect(rows).toHaveCount(15);
  const ids = l => l.map(e => e.getAttribute('data-ring')).sort(); expect(await rows.evaluateAll(ids), 'the same stars as the wheel').toEqual(await page.locator('.wheelwrap .wzoom [data-ring^="star:"]').evaluateAll(ids));
  expect(Math.min(...await rows.evaluateAll(l => l.map(e => e.getBoundingClientRect().height)))).toBeGreaterThanOrEqual(24);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const row = rows.nth(3), ring = await row.getAttribute('data-ring'), name = (await row.locator('td').first().textContent()).replace('✶ ', '');
  await row.focus(); await page.keyboard.press('Enter');
  expect(await list.locator(`tr[data-ring="${ring}"] td`).first().evaluate(e => getComputedStyle(e).boxShadow), 'the open star has a bar, not a tint alone').toContain('inset');
  await expect(page.locator('.pane h3').filter({ hasText: name })).toHaveCount(1); await expect(list, 'the list stays open').toHaveAttribute('open', '');
  await expect(list.locator(`tr[data-ring="${ring}"]`)).toHaveAttribute('aria-current', 'true'); await expect(list.locator(`tr[data-ring="${ring}"]`)).toBeFocused();
});

test('a merged glyph on the wheel is one button, and no mark holds another', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('natal-orrery.all', 'true')); await openChart(page); const merged = page.locator('.wheelwrap .convg').first(); await expect(merged).toBeAttached(); // all points on: the true and mean nodes always merge
  await expect(page.locator('.wheelwrap [tabindex] [tabindex]')).toHaveCount(0); await expect(merged.locator('.convx')).toBeHidden();
  await merged.locator('[role=button]').focus(); await expect(merged.locator('.convx')).toBeVisible();
  expect(await merged.locator('[role=button]').getAttribute('aria-label'), 'the button names every point in it, and the deity lines its hover text has').toMatch(/2 points within 3 degrees: .+; .+\. \S+: \S+/);
});

test('the keyboard hint describes the table rows and stays out of the reading order', async ({ page }) => {
  await openChart(page); await page.locator('.tabs [data-tab=positions]').click();
  await expect(page.locator('.pane tr[aria-describedby="kb-hint"]').first()).toHaveAccessibleDescription(/^Press Enter or Space to select/); await expect(page.locator('#kb-hint')).toBeHidden();
});

test('names of planets that stand together at a gandanta knot do not lie on each other', async ({ page }) => {
  await openChart(page); await page.locator('.tabs [data-tab=yours]').click(); await page.locator('[data-ysub=knots]').click();
  await setDate(page, '2026-12-27T02:00'); // the Moon passes Ketu
  const names = page.locator('.pane svg[aria-label="The three gandanta knots"] .trc'); await expect(names.filter({ hasText: 'Mo' })).toHaveCount(1); await expect(names.filter({ hasText: 'Ke' })).toHaveCount(1);
  expect(await faults(page)).toEqual([]);
});

test('Space on a chart target acts when it is let go, and moving focus away first cancels it', async ({ page }) => {
  await openChart(page); const card = page.locator('.pane [data-selclose]'), glyph = page.locator('.wheelwrap g.pt[tabindex="0"]').first();
  await glyph.focus(); await page.keyboard.down(' '); await expect(card).toHaveCount(0); await page.keyboard.press('Tab'); await page.keyboard.up(' '); await expect(card).toHaveCount(0);
  await glyph.focus(); await page.keyboard.press(' '); await expect(card).toHaveCount(1); await expect(glyph).toBeFocused();
});

test('Enter on a chart target opens its card and keeps focus', async ({ page }) => {
  await openChart(page); const card = page.locator('.pane [data-selclose]'), glyph = page.locator('.wheelwrap g.pt[tabindex="0"]').first();
  await glyph.focus(); await page.keyboard.press('Enter'); await expect(card).toHaveCount(1); await expect(glyph).toBeFocused();
});

test('holding Space on a chart target does not scroll the page', async ({ page }) => {
  await openChart(page); const y = () => page.evaluate(() => scrollY);
  await page.locator('.wheelwrap g.pt[tabindex="0"]').first().focus(); const at = await y();
  // every keydown after the first is a repeat, as when the key is held
  for (let i = 0; i < 4; i++) await page.keyboard.down(' ');
  await page.waitForTimeout(400); expect(await y()).toBe(at); await page.keyboard.up(' ');
});

test('arrow keys on a single-row clickable table leave focus and tabindex on that row', async ({ page }) => {
  await openChart(page);
  await page.evaluate(() => {
    const el = document.createElement('div');
    el.id = 'row-nav';
    el.innerHTML = '<table id="one-row"><tbody><tr class="click" tabindex="0" data-key="made-up"><td>only row</td></tr></tbody></table>'
      + '<table id="two-rows"><tbody><tr class="click" tabindex="0" data-key="made-up-1"><td>row 1</td></tr><tr class="click" tabindex="-1" data-key="made-up-2"><td>row 2</td></tr></tbody></table>';
    document.querySelector('.pane').append(el);
  });
  // positive control: confirm the delegated arrow handler reaches this fixture
  const two = page.locator('#two-rows tr.click');
  await two.first().focus(); await page.keyboard.press('ArrowDown');
  await expect(two.nth(1)).toBeFocused(); await expect(two.nth(1)).toHaveAttribute('tabindex', '0');
  const row = page.locator('#one-row tr.click'); await row.focus();
  for (const key of ['ArrowDown', 'ArrowUp', 'Home', 'End']) {
    await page.keyboard.press(key);
    await expect(row).toBeFocused();
    await expect(row).toHaveAttribute('tabindex', '0');
  }
});

test('focus stays in the same table when a render adds an earlier table with the same row', async ({ page }) => {
  await openChart(page);
  // two made-up sections that redraw themselves on a click, the second time with a copy of the row above
  await page.evaluate(() => {
    const row = '<table><tbody><tr class="click" tabindex="0" data-key="made-up"><td>row</td></tr></tbody></table>', el = document.createElement('div');
    el.id = 'two'; el.innerHTML = '<h3>Second</h3>' + row; document.querySelector('.pane').append(el);
    el.addEventListener('click', ev => { ev.stopPropagation(); el.innerHTML = '<h3>First</h3>' + row + '<h3>Second</h3>' + row; });
  });
  await page.locator('#two tr').focus(); await page.keyboard.press('Enter'); await expect(page.locator('#two tr')).toHaveCount(2); await expect(page.locator('#two tr').nth(1)).toBeFocused();
});

test('the marks on the graphical ephemeris are one Tab stop, and the arrow keys move between them', async ({ page }) => {
  await openChart(page); await page.locator('.tabs [data-tab=timing]').click(); await page.locator('[data-tgroup=slow]').click(); await openCtl(page, 'date'); const marks = page.locator('.ephmark'), stop = page.locator('.ephmark[tabindex="0"]');
  await expect(stop).toHaveCount(1); const n = await marks.count(); expect(n).toBeGreaterThan(10);
  // Tab lands on the mark nearest the date in the controls, here a day in the middle of the span
  const days = await marks.evaluateAll(l => l.map(m => +m.dataset.ephdate)), mid = days[Math.floor(n / 2)]; await marks.nth(Math.floor(n / 2)).click(); if (isPhone(page)) await page.locator('[data-stepsmore]').click(); await page.locator('[data-tstep="1"]').first().click();
  const near = Math.min(...days.map(d => Math.abs(d - (mid + 864e5)))); expect(Math.abs(+(await stop.getAttribute('data-ephdate')) - (mid + 864e5))).toBe(near);
  await stop.focus(); await page.keyboard.press('Home'); await expect(marks.first()).toBeFocused(); await page.keyboard.press('ArrowRight'); await expect(marks.nth(1)).toBeFocused();
  await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft'); await expect(marks.nth(n - 1)).toBeFocused(); await expect(stop).toHaveCount(1);
  const day = await marks.nth(n - 1).getAttribute('data-ephdate'); await page.keyboard.press('Enter'); await expect(page.locator(`.ephmark[data-ephdate="${day}"][tabindex="0"]`), 'the opened mark keeps the Tab stop').toBeFocused();
  // Space opens a mark too, when it is let go
  const first = await marks.first().getAttribute('data-ephdate'), opened = page.locator(`.ephmark[data-ephdate="${first}"][tabindex="0"]`), shown = () => page.locator('#dt').inputValue();
  await page.keyboard.press('Home'); await expect(opened).toBeFocused(); const before = await shown(); await page.keyboard.down(' '); expect(await shown()).toBe(before);
  await page.keyboard.up(' '); await expect.poll(shown).not.toBe(before); await expect(opened).toBeFocused();
});

test('the 3D motion runs at the chosen speed, and the date under the chart follows it', async ({ page }) => {
  await openChart(page); await page.locator('.tabs [data-tab=timing]').click(); await toTransits(page); await openCtl(page, 'date'); await page.locator('[data-view=orrery3d]').click();
  const speed = page.locator('#speed3d'), play = page.locator('[data-act=play3d]'), cap = page.locator('#layercap');
  const sample = () => page.evaluate(() => [Date.parse(document.getElementById('dt').value) / 864e5, performance.now()]);
  // sync on the first #dt update after starting motion, then measure days per real second before pausing
  const run = async (i, minDays) => {
    await speed.selectOption(String(i)); const [start] = await sample();
    await play.click();
    let a = start, t0 = 0, b = start, t1 = 0;
    await expect.poll(async () => { [a, t0] = await sample(); return a - start; }, { timeout: 10000, intervals: [16] }).toBeGreaterThan(0);
    await expect.poll(async () => { [b, t1] = await sample(); return b - a; }, { timeout: 10000, intervals: [16] }).toBeGreaterThanOrEqual(minDays);
    await play.click();
    return (b - a) / ((t1 - t0) / 1000);
  };
  await expect(speed.locator('option:checked')).toHaveText('1 week/s');
  const day = await run(0, 0.5), months = await run(3, 40); expect(day).toBeGreaterThan(0.3); expect(day).toBeLessThan(4); expect(months).toBeGreaterThan(day * 8);
  const was = await cap.textContent(); await play.click(); await expect.poll(() => cap.textContent(), 'while it still runs').not.toBe(was); await expect(play).toContainText('Pause'); await play.click();
  await page.reload(); await expect(page.locator('#speed3d option:checked'), 'the choice is kept').toHaveText('4 months/s');
});

// the 3D canvas: remembers where each text was last drawn; topDown3d opens the geocentric view looking straight down on the plane,
// so that the distance on screen is the distance from the Earth
const watchCanvas = page => page.addInitScript(() => {
  window.drawn = {}; const own = CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText = function (t, x, y) { window.drawn[t] = [x, y, this.measureText(t).width]; return own.apply(this, arguments); };
});

test('in the geocentric 3D view the asteroids sit between Mars and Jupiter, and Chiron between Saturn and Uranus', async ({ page }) => {
  // the file as the page keeps it once it has been loaded
  const file = await readFile(ASTEROIDS, 'utf8');
  await page.addInitScript(data => { localStorage.setItem('natal-orrery.astdata', data); localStorage.setItem('natal-orrery.astWheel', 'true'); }, file.slice(file.indexOf('{'), file.lastIndexOf('}') + 1));
  await watchCanvas(page); await topDown3d(page);
  // Chiron, 1181 Lilith and 100 Hekate at their farthest from the plane (7.6 degrees south, 9.7 and 9.6 north)
  for (const day of ['1992-01-15T12:00', '2047-09-23T12:00', '1976-05-08T12:00']) {
    await setDate(page, day);
    const [mars, jupiter, saturn, uranus, chiron, ...belt] = await fromEarth(page, ['♂', '♃', '♄', '♅', '⚷', 'Li', 'Ka', 'He']);
    for (const d of belt) { expect(d, `${day}: outside Mars`).toBeGreaterThan(mars); expect(d, `${day}: inside Jupiter`).toBeLessThan(jupiter); }
    expect(chiron, `${day}: outside Saturn`).toBeGreaterThan(saturn); expect(chiron, `${day}: inside Uranus`).toBeLessThan(uranus);
  }
});
const topDown3d = async page => {
  await openChart(page); await page.locator('.tabs [data-tab=timing]').click(); await toTransits(page); await page.locator('[data-view=orrery3d]').click();
  const helio = page.locator('[data-act=helio3d]'); if (await helio.textContent() === 'Heliocentric') await helio.click();
  const sky = page.locator('#sky3d'); await sky.evaluate(e => e.scrollIntoView({ block: 'center' })); // the mouse only reaches what is on the screen
  const box = await sky.boundingBox(), x = box.x + box.width / 2, y = box.y + 20; await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x, y + box.height - 40, { steps: 6 }); await page.mouse.up();
};
const fromEarth = (page, glyphs) => page.evaluate(glyphs => { const c = document.getElementById('sky3d'), cx = c.clientWidth / 2, cy = c.clientHeight * 0.51; return glyphs.map(g => Math.hypot(window.drawn[g][0] - cx, window.drawn[g][1] - cy)); }, glyphs);

test('in the geocentric 3D view every planet sits on its own ring, in order from the Earth', async ({ page }) => {
  await watchCanvas(page); await topDown3d(page);
  // Pluto far north, on the plane, and far south of it
  for (const day of ['1987-01-01T12:00', '2018-10-01T12:00', '2080-09-13T12:00']) {
    await setDate(page, day);
    const far = await fromEarth(page, [...'☽☿♀☉♂♃♄♅♆♇']);
    for (let i = 1; i < far.length; i++) expect(far[i], `${day}: planet ${i} is outside planet ${i - 1} (${far.map(Math.round)})`).toBeGreaterThan(far[i - 1]);
  }
  // every row of the caption (drawn 12 px in) fits the width of the picture, including on a narrow canvas where one part exceeds it
  const fitCheck = () => page.evaluate(() => { const w = document.getElementById('sky3d').clientWidth, l = Object.entries(window.drawn).filter(([, [x]]) => x === 12); return { lines: l.length, texts: l.map(([t]) => t), over: l.filter(([, [x, , wide]]) => x + wide > w).map(([t]) => t) }; });
  const normal = await fitCheck(); expect(normal.lines).toBeGreaterThan(0); expect(normal.over).toEqual([]);
  await page.addStyleTag({ content: '#sky3d{width:120px!important}' });
  await page.evaluate(() => { window.drawn = {}; });
  await setDate(page, '2080-09-14T12:00');
  const narrow = await fitCheck();
  expect(narrow.texts).not.toContain('2080-09-14 12:00:00 UT');
  expect(narrow.texts.some(t => t.startsWith('2080-09-14') && t !== '2080-09-14 12:00:00 UT'), `split date fragment in ${JSON.stringify(narrow.texts)}`).toBe(true);
  expect(narrow.over).toEqual([]);
});

test('the nakshatra sphere in Orrery 3D shows each gana by a letter, clear of planets, text and other letters', async ({ page }) => {
  test.setTimeout(90000);
  await page.addInitScript(() => {
    window.text3d = []; window.discs3d = []; window.paths3d = []; let path = []; const p = CanvasRenderingContext2D.prototype, { clearRect, fillText, arc, beginPath, moveTo, lineTo, stroke } = p, sky = c => c.canvas.id === 'sky3d';
    p.clearRect = function () { if (sky(this)) { window.text3d = []; window.discs3d = []; window.paths3d = []; } return clearRect.apply(this, arguments); };
    p.fillText = function (t, x, y) { if (sky(this)) window.text3d.push({ t, x, y, w: this.measureText(t).width }); return fillText.apply(this, arguments); };
    p.arc = function (x, y, r) { if (sky(this)) window.discs3d.push({ x, y, r }); return arc.apply(this, arguments); };
    p.beginPath = function () { path = []; return beginPath.apply(this, arguments); };
    p.moveTo = function (x, y) { path.push({ x, y }); return moveTo.apply(this, arguments); }; p.lineTo = function (x, y) { path.push({ x, y }); return lineTo.apply(this, arguments); };
    p.stroke = function () { if (sky(this)) window.paths3d.push(path); return stroke.apply(this, arguments); };
  });
  await openChart(page); await page.locator('[data-view=orrery3d]').click(); const cv = page.locator('#sky3d');
  const ORDER = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'];
  const DEVA = 'Ashw Mrig Puna Push Hast Swat Anur Shra Reva'.split(' '), RAK = 'Krit Ashl Magh Chit Vish Jyes Mula Dhan Shat'.split(' '), ganaLetter = name => DEVA.includes(name.slice(0, 4)) ? 'D' : RAK.includes(name.slice(0, 4)) ? 'R' : 'M';
  // what is drawn, with everything that is wrong about it; the page's own hover text says which nakshatra is at a place
  const look = async () => {
    const s = await page.evaluate(() => {
      const cv = document.getElementById('sky3d'), box = cv.getBoundingClientRect(), all = window.text3d, letters = all.filter(d => /^[DMR]$/.test(d.t)), names = all.filter(d => /^[A-Z][a-z]{3}$/.test(d.t)), rows = all.filter(d => d.t.length > 12);
      const tipAt = d => { document.getElementById('c3dtip').hidden = true; cv.dispatchEvent(new PointerEvent('pointermove', { clientX: box.left + d.x, clientY: box.top + d.y })); const t = document.getElementById('c3dtip'); return t.hidden ? '' : t.textContent; };
      const wrong = [], near = (a, b, w, h) => Math.abs(a.x - b.x) < w && Math.abs(a.y - b.y) < h, off = (a, b, size) => Math.max(0, Math.abs(a - b) - size / 2);
      letters.forEach((a, i) => letters.forEach((b, j) => { if (j > i && near(a, b, 7, 9)) wrong.push(`${a.t} on ${b.t}`); }));
      for (const [list, w, h] of [[letters, 7, 8], [names, 22, 7]]) for (const a of list) {
        if (a.x < w / 2 || a.x > cv.clientWidth - w / 2 || a.y < h / 2 || a.y > cv.clientHeight - h / 2) wrong.push(`${a.t} over the edge`);
        for (const d of window.discs3d) if (d.r > 4 && Math.hypot(off(d.x, a.x, w), off(d.y, a.y, h)) < d.r) wrong.push(`${a.t} on a disc`);
        for (const r of rows) if (a.x + w / 2 > r.x && a.x - w / 2 < r.x + r.w && Math.abs(a.y - r.y) < 5 + h / 2) wrong.push(`${a.t} on the text ${r.t}`);
      }
      const half = d => d.w / 2 - 1; names.forEach((a, i) => { for (const b of [...names.slice(i + 1), ...letters]) if (near(a, b, half(a) + half(b), 7)) wrong.push(`${a.t} on ${b.t}`); });
      return { wrong, letters: letters.map(d => ({ ...d, tip: tipAt(d) })), names: names.map(n => ({ ...n, by: letters.filter(l => near(l, n, 17.5, 11.5)).map(l => tipAt(l).slice(0, 4)) })), arcs: window.paths3d.slice(0, 27), key: rows.filter(d => d.t === 'Gana: D Deva, M Manushya, R Rakshasa' && d.x + d.w <= cv.clientWidth).length, mid: cv.clientHeight * .51 };
    });
    for (const l of s.letters) if (!l.tip || ganaLetter(l.tip) !== l.t) s.wrong.push(`${l.t} at ${l.tip || 'nothing'}`);
    // the 27 arcs are the first lines drawn: each letter is on the arc of the nakshatra that its hover text names, or close beside it
    const toLine = (l, [a, b]) => { const dx = b.x - a.x, dy = b.y - a.y, k = Math.max(0, Math.min(1, ((l.x - a.x) * dx + (l.y - a.y) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(l.x - a.x - k * dx, l.y - a.y - k * dy); };
    if (s.letters.length) expect(s.arcs.map(a => a.length), 'the first 27 lines are the arcs').toEqual(Array(27).fill(9));
    for (const l of s.letters) { const far = Math.min(...s.arcs.filter((_, i) => l.tip.startsWith(ORDER[i] + ' (')).flatMap(arc => arc.slice(1).map((b, i) => toLine(l, [arc[i], b])))); if (!(far < 22.5)) s.wrong.push(`${l.t} is ${Math.round(far)} px from the arc of ${l.tip}`); }
    for (const n of s.names) if (!n.by.includes(n.t)) s.wrong.push(`${n.t} without its letter`);
    return s;
  };
  const drag = async (dx, dy) => { await cv.scrollIntoViewIfNeeded(); const b = await cv.boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2; await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx, y + dy, { steps: 4 }); await page.mouse.up(); };
  const good = async (what, least, most = 27) => { const s = await look(); expect(s.wrong, what).toEqual([]); expect(s.key, what).toBe(1); expect(s.letters.length, what).toBeGreaterThanOrEqual(least); expect(s.letters.length, what).toBeLessThanOrEqual(most); expect(new Set(s.letters.map(l => l.tip)).size, what).toBe(s.letters.length); return s; };
  for (const mode of ['one centre', 'the other']) {
    const s = await good(mode, 27); expect(s.names.length, mode).toBeGreaterThan(9); // the tilt the view opens with, then turned to several sides
    for (let i = 1; i < 5; i++) { await drag(70, 0); await good(`${mode}, turned ${i} times`, 27); }
    await drag(0, -55); await good(`${mode}, nearly edge-on`, 8);
    await drag(125, -10); await drag(105, 0); for (let i = 0; i < 6; i++) { await good(`${mode}, exactly edge-on, turned ${i} times`, 5); await drag(20, 0); } await drag(-125, 10); await drag(-105, 0); await drag(-120, 0); // the ring crosses the Sun or the Earth in the centre
    for (let i = 0; i < 7; i++) await cv.dispatchEvent('wheel', { deltaY: 1 });
    const low = await good(`${mode}, nearly edge-on and zoomed out`, 5, isPhone(page) ? 24 : 27), nearer = low.letters.filter(l => l.y > low.mid).length; if (isPhone(page)) expect(nearer, 'the nearer half keeps its letters').toBeGreaterThan(low.letters.length / 2);
    for (let i = 0; i < 7; i++) await cv.dispatchEvent('wheel', { deltaY: -1 });
    await drag(0, 145); await good(`${mode}, from high above`, 18);
    await page.locator('[data-act=cam-reset]').click(); await cv.dispatchEvent('wheel', { deltaY: 1 }); for (let i = 0; i < 7; i++) await cv.dispatchEvent('wheel', { deltaY: 1 });
    await good(`${mode}, zoomed out`, 10); await page.locator('[data-act=cam-reset]').click();
    await page.locator('[data-act=helio3d]').click();
  }
  // the inner orbits: round the Earth they keep the sphere, round the Sun they have none, so no letters and no key
  await page.locator('[data-act=inner3d]').click(); const inner = [await look()]; await page.locator('[data-act=helio3d]').click(); inner.push(await look());
  expect(inner.map(s => [s.letters.length, s.key]).sort((a, b) => a[0] - b[0])).toEqual([[0, 0], [27, 1]]); expect(inner.flatMap(s => s.wrong)).toEqual([]);
});

test('a nakshatra and its lunar mansion light up together, and their cards link to each other', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('natal-orrery.threads', '{"stars":true}')); await openChart(page);
  const lit = async sel => { await page.locator(sel).first().focus(); return page.evaluate(() => [[...document.querySelectorAll('.mhl')].map(e => e.dataset.ring).sort(), document.querySelectorAll('.mconn:not(.under)').length]); };
  // Abhijit is the 22nd of the 28, so the pairs move by one after Uttara Ashadha
  expect(await lit('[data-ring="nak:0"]')).toEqual([['mans:0', 'nak:0'], 1]); expect(await lit('[data-ring="nak:20"]')).toEqual([['mans:20', 'nak:20'], 1]);
  expect(await lit('[data-ring="nak:21"]')).toEqual([['mans:22', 'nak:21'], 1]); expect(await lit('[data-ring="mans:27"]')).toEqual([['mans:27', 'nak:26'], 1]);
  expect(await lit('[data-ring="mans:21"]'), 'Abhijit has no slice to link to, but the focus shows').toEqual([['mans:21'], 0]);
  // the spoken names carry what the tooltips show
  await expect(page.locator('[data-ring="nak:0"]').first()).toHaveAttribute('aria-label', /^Nakshatra 1, Ashwini, The Horse Twins, gana Deva, yoni \S/); await expect(page.locator('[data-ring="mans:21"]').first()).toHaveAttribute('aria-label', /^Lunar mansion 22, Sadahacha, Arabic Sa'd al-Dhabih, Slayer's Luck, Vedic star Abhijit/);
  const holds = await page.locator('[data-ring^="mans:"]').evaluateAll(els => els.map(e => e.getAttribute('aria-label')).filter(a => /, holds (.+, )?Moon(,|$)/.test(a))); expect(holds, 'one mansion says that it holds the Moon').toHaveLength(1);
  await page.locator('[data-ring="mans:21"]').first().press('Enter'); await expect(page.locator('.pane')).toContainText('Abhijit, the star that the list of 28 adds');
  await page.locator('[data-ring="nak:21"]').first().press('Enter'); await expect(page.locator('.pane')).toContainText('23 of 28');
  await page.locator('.pane [data-mansag="22"]').click(); await expect(page.locator('.pane')).toContainText('Mansion 23'); await page.locator('.pane [data-naksel="21"]').click(); await expect(page.locator('.pane')).toContainText('22 of 27');
});

test('the 28 mansions are counted in the tropical or the sidereal zodiac, and the ring, the card and the World table agree', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('natal-orrery.threads', '{"stars":true}')); await openChart(page);
  const moon = () => page.locator('[data-ring^="mans:"]').evaluateAll(els => els.filter(e => /, holds (.+, )?Moon(,|$)/.test(e.getAttribute('aria-label'))).map(e => +e.dataset.ring.split(':')[1] + 1));
  const at = () => page.evaluate(() => document.querySelector('[data-ring="mans:0"]').getAttribute('d'));
  const world = async () => { await page.locator('.pane [data-mansrow]').click(); return page.locator('.pane tr.cur[id^="mans-row-"]').evaluateAll(r => r.map(x => +x.id.slice(9))); };
  const trop = await moon(), edge = await at(); expect(trop).toHaveLength(1);
  await page.locator(`[data-ring="mans:${trop[0] - 1}"]`).press('Enter'); await expect(page.locator('.pane')).toContainText('(tropical)'); await expect(page.locator('.pane')).not.toContainText('(Lahiri sidereal)'); expect(await world()).toEqual(trop);
  const sid = page.locator('.mansnote [data-v5="mansFrame:sid"]'); await sid.click(); await expect(sid).toHaveAttribute('aria-pressed', 'true'); await expect(sid).toBeFocused();
  const moved = await moon(); expect(moved).toHaveLength(1); expect(await at(), 'the sections move by the ayanamsa').not.toBe(edge);
  await page.locator(`[data-ring="mans:${moved[0] - 1}"]`).press('Enter'); await expect(page.locator('.pane')).toContainText('(Lahiri sidereal)'); expect(await world()).toEqual(moved);
  const inPane = page.locator('.pane [data-v5="mansFrame:trop"]'); await inPane.click(); await expect(inPane).toHaveAttribute('aria-pressed', 'true'); await expect(inPane, 'the copy in the pane keeps the focus, not the one by the wheel').toBeFocused();
});

test('a browser that had the separate manazil ring on gets the named ring, in the zodiac it had chosen', async ({ page }) => {
  await openChart(page);
  for (const frame of ['sid', 'trop']) {
    await page.evaluate(f => { const put = (k, v) => localStorage.setItem('natal-orrery.' + k, JSON.stringify(v)); put('advanced', true); put('cring', 'manazil'); put('threads', {}); put('v5', { ringFrame: f }); }, frame);
    await page.reload(); await expect(page.locator('[data-ring^="mans:"]')).toHaveCount(28); await expect(page.locator(`.mansnote [data-v5="mansFrame:${frame}"]`)).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('natal-orrery.cring')))).toBe('');
  }
});

for (const [sharp, kind] of [[2.25, 'rm'], [1, 'rn']]) test.describe(`a 1707x833 window at ${sharp} dots to a pixel`, () => {
  test.use({ viewport: { width: 1707, height: 833 }, deviceScaleFactor: sharp, isMobile: false });
  test(`the mansion rings show ${kind === 'rm' ? 'names' : 'numbers'}`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('natal-orrery.threads', '{"stars":true}')); await openChart(page, { controls: false });
    const got = await page.evaluate(() => ({ w: document.querySelector('.wzoom').clientWidth, kinds: [...new Set([...document.querySelectorAll('.rlab > g')].filter(g => g.getClientRects().length).map(g => g.getAttribute('class')))] }));
    expect(got.w).toBeGreaterThanOrEqual(540); expect(got.w).toBeLessThan(620); expect(got.kinds).toEqual([kind]);
  });
});

test('the mansion rings show what fits: numbers on a small wheel, names on a larger one, and always the names in a saved picture', async ({ page }, info) => {
  const latin = info.project.name === 'Latin fonts only'; test.skip(latin && process.platform !== 'linux', 'only Linux browsers read latin-fonts.conf');
  await page.addInitScript(() => localStorage.setItem('natal-orrery.threads', '{"stars":true}')); await openChart(page);
  // without a Devanagari font every letter is the same box: check that the fonts really are hidden
  const boxes = await page.evaluate(() => { const [a, b] = ['\u0915', '\u092e'].map(ch => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 60; x.font = '40px sans-serif'; x.fillText(ch, 5, 45); return c.toDataURL(); }); return a === b; });
  if (latin) expect(boxes, 'latin-fonts.conf hides the Devanagari fonts').toBe(true);
  // the labels that are drawn: their kind, the size of the smallest as seen on the screen, and whether each stays inside its slice
  const seen = () => page.evaluate(() => {
    const svg = document.querySelector('.wzoom svg'), k = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width, kinds = new Set(), long = [], gana = []; let px = 99;
    // the gana letter that is drawn on each nakshatra, beside the gana its spoken name gives
    document.querySelectorAll('[data-ring^="nak:"]').forEach(p => gana.push([...p.nextElementSibling.querySelectorAll('.rg')].filter(t => t.getClientRects().length).map(t => t.textContent).join() + ' ' + (p.getAttribute('aria-label').match(/gana (\w+)/) || [])[1]));
    document.querySelectorAll('.rlab').forEach((g, i) => { for (const t of g.querySelectorAll('text')) { if (!t.getClientRects().length) continue; kinds.add(t.parentNode.getAttribute('class')); px = Math.min(px, k * t.getAttribute('font-size')); const [x, y] = t.getAttribute('transform').match(/-?[\d.]+/g).map(Number), slice = 2 * Math.PI * Math.hypot(x - 360, y - 360) / (i < 27 ? 27 : 28); const p = t.getStartPositionOfChar(0), q = t.getEndPositionOfChar(t.getNumberOfChars() - 1); if (Math.max(t.getComputedTextLength(), Math.abs(q.x - p.x)) > slice - 8.9) long.push(t.textContent); } });
    return { slices: document.querySelectorAll('.rlab').length, kinds: [...kinds], px, long, gana };
  });
  const lettered = s => { expect(s.gana).toHaveLength(27); for (const w of ['D Deva', 'M Manushya', 'R Rakshasa']) expect(s.gana.filter(g => g === w), w).toHaveLength(9); };
  const fit = await seen(); lettered(fit); await expect(page.locator('.mansnote')).toContainText('D Deva, the gods; M Manushya, humankind; R Rakshasa'); expect(fit.slices).toBe(55); expect(fit.long).toEqual([]); expect(fit.kinds).toEqual([isPhone(page) ? 'rn' : 'rm']); if (isPhone(page)) expect(fit.px, 'little to spare: 10.3 at 360 px wide').toBeGreaterThan(10);
  for (let i = 0; i < 6; i++) { await page.locator('[data-zoom="1"]').click(); const s = await seen(); lettered(s); expect(s.long, `zoom step ${i + 1}`).toEqual([]); }
  const big = await seen(); expect(big.kinds).toEqual(['rl']); expect(big.long).toEqual([]); expect(big.px).toBeGreaterThan(8);
  // the frame round a chosen slice reaches 4.5 into it (.mhlo in app.css): no line of the names' font lies under it
  const framed = await page.evaluate(() => {
    const cv = document.createElement('canvas').getContext('2d'), sans = getComputedStyle(document.documentElement).getPropertyValue('--sans') || 'sans-serif', out = [];
    document.querySelectorAll('[data-ring^="nak:"]').forEach(p => {
      const radii = p.getAttribute('d').match(/A\s*[\d.]+/g).map(a => +a.slice(1)), r0 = Math.min(...radii) + 4.5, r1 = Math.max(...radii) - 4.5;
      for (const t of p.nextElementSibling.querySelectorAll('.rl text')) {
        if (t.matches('[lang]') || t.querySelector('[lang]')) continue; // the Devanagari font is the reader's own
        const [x, y] = t.getAttribute('transform').match(/-?[\d.]+/g).map(Number), r = Math.hypot(x - 360, y - 360), out1 = y < 360 ? 1 : -1; cv.font = `600 ${t.getAttribute('font-size') * 10}px ${sans}`;
        const m = cv.measureText(t.textContent), mid = (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2, top = r + out1 * (m.actualBoundingBoxAscent - mid) / 10, foot = r - out1 * (m.actualBoundingBoxDescent + mid) / 10;
        if (Math.min(top, foot) < r0 || Math.max(top, foot) > r1) out.push(`${t.textContent}: ${foot.toFixed(1)} to ${top.toFixed(1)}, free ${r0.toFixed(1)} to ${r1.toFixed(1)}`);
      }
    }); return out;
  }); expect(framed).toEqual([]);
  const mid = await page.evaluate(() => { const w = document.querySelector('.wscroll'); return (w.scrollLeft + w.clientWidth / 2) / w.scrollWidth; }); expect(mid, 'zooming keeps the middle').toBeCloseTo(.5, 1);
  // a tap on a slice draws the page again; the part in view stays, down as well as across
  const place = () => page.evaluate(() => { const w = document.querySelector('.wscroll'); return [w.scrollLeft, w.scrollTop]; });
  await page.evaluate(() => { const w = document.querySelector('.wscroll'); w.scrollLeft = 90; w.scrollTop = 40; }); const was = await place(); expect(was).toEqual([90, 40]);
  await page.locator('[data-ring^="mans:"]').first().dispatchEvent('click'); await expect(page.locator('.pane [data-selclose]')).toHaveCount(1);
  const now = await place(); expect(Math.abs(now[0] - was[0]), 'a tap keeps the place across').toBeLessThan(3); expect(Math.abs(now[1] - was[1]), 'a tap keeps the place down').toBeLessThan(3);
  await page.locator('[data-zoom="0"]').click();
  const [d] = await Promise.all([page.waitForEvent('download'), page.locator('[data-export=svg]').click()]), svg = await readFile(await d.path(), 'utf8'); expect(svg).toContain('पूर्वाषाढा'); expect(svg).toContain('سعد السعود'); expect(svg, 'the numbers and the short names are left out').not.toMatch(/display:\s*none/);
  expect(await seen()).toEqual(fit);
  await page.locator('[data-legend]').click(); await expect(page.locator('#legendpanel')).toContainText('D Deva, M Manushya, R Rakshasa');
});

test('planet nodes say when the birth is after the years their elements cover', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('natal-orrery.pnodes', 'true')); await knownVisitor(page); await page.goto(PAGE);
  for (const [date, shown] of [['2080-06-01', 1], ['1950-06-01', 0]]) { await importChart(page, madeUp(`Made-up ${date}`, { date, time: '12:00', tz: 'UTC', lat: 45, lng: 0 })); await page.locator('.tabs [data-tab=positions]').click(); await expect(page.locator('.pane')).toContainText('Planetary nodes (heliocentric)'); await expect(page.getByText('The birth is after 2050')).toHaveCount(shown); }
});

test('a card opened from another tab goes back to it, at the same scroll', async ({ page }) => {
  await openChart(page); const pos = page.locator('.tabs [data-tab=positions]'); await pos.click();
  const row = page.locator('.pane tr[data-key]').last(); await row.scrollIntoViewIfNeeded(); const y = await page.evaluate(() => scrollY); await row.click();
  const back = page.locator('.pane [data-selback]'); await expect(back).toHaveText('← Back to positions'); await back.click();
  await expect(pos).toHaveAttribute('aria-selected', 'true'); await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(y, -1);
  // Close leaves no way back; neither does opening another tab
  await row.click(); await page.locator('.pane [data-selclose]').click(); await expect(back).toHaveCount(0); await pos.click();
  await row.click(); await page.locator('.tabs [data-tab=aspects]').click(); await page.locator('.tabs [data-tab=inspect]').click(); await expect(back).toHaveCount(0);
});

test('the crossings under the Zenith dome can be jumped to by mouse and by keyboard', async ({ page }) => {
  await openChart(page); await page.locator('[data-view=zenith3d]').click();
  const log = page.locator('#palog'), rows = log.locator('tr'), scrub = page.locator('#paranrng'), at = () => page.evaluate(() => +document.getElementById('paranrng').value);
  const min = async row => +(await row.getAttribute('data-pam')), near = async row => expect(Math.abs(await at() - await min(row))).toBeLessThanOrEqual(.5);
  await expect(scrub).toHaveValue('0'); await expect(log.locator('tr[tabindex="0"]')).toHaveCount(1);
  expect(await min(log.locator('tr[tabindex="0"]')), 'Tab lands on the next crossing').toBeGreaterThanOrEqual(-6);
  expect(await rows.evaluateAll(l => Math.min(...l.map(r => r.getBoundingClientRect().height)))).toBeGreaterThanOrEqual(24);
  // the keyboard: walk two rows on, press Enter, and focus and place stay
  await log.locator('tr[tabindex="0"]').focus(); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown');
  const i = await rows.evaluateAll(l => l.indexOf(document.activeElement)), top = await log.evaluate(l => l.scrollTop);
  await page.keyboard.press('Enter'); await near(rows.nth(i)); await expect(rows.nth(i)).toBeFocused(); await expect(rows.nth(i)).toHaveAttribute('aria-current', 'time');
  await expect.poll(() => log.evaluate(l => l.scrollTop)).toBeCloseTo(top, -1);
  // the mouse, on the last crossing of the day
  await rows.last().click(); await near(rows.last()); await expect(rows.last()).toBeInViewport();
  // later than every crossing, Tab still lands on the last one
  await scrub.fill('720'); await scrub.dispatchEvent('change'); expect(await min(rows.last())).toBeLessThan(714); await expect(rows.last()).toHaveAttribute('tabindex', '0');
});

test('the true or mean node is one choice for the whole page', async ({ page }) => {
  await openChart(page); await page.locator('.tabs [data-tab=positions]').click();
  const row = id => page.locator(`.pane tr[data-key="n:${id}"]`), chip = v => page.locator(`.pane [data-node=${v}]`);
  await expect(chip('true')).toHaveAttribute('aria-pressed', 'true'); await expect(row('node_true')).toContainText('North Node (True)');
  const [a, b] = [await chip('true').boundingBox(), await chip('mean').boundingBox()]; expect(Math.abs(a.y - b.y), 'the two buttons share a row').toBeLessThan(2);
  const before = await row('node_true').innerText();
  await chip('mean').click(); await expect(chip('mean')).toHaveAttribute('aria-pressed', 'true'); await expect(chip('mean')).toBeFocused();
  await expect(row('node_true')).toContainText('North Node (Mean)'); await expect(row('snode_true')).toContainText('South Node (Mean)');
  expect((await row('node_true').innerText()).replace('(Mean)', '(True)')).not.toBe(before);
  // All points adds the version that is not chosen, under its own name
  await page.evaluate(() => localStorage.setItem('natal-orrery.all', 'true')); await page.reload(); await page.locator('.tabs [data-tab=positions]').click();
  await expect(chip('mean'), 'kept after a reload').toHaveAttribute('aria-pressed', 'true'); await expect(row('node_mean')).toContainText('North Node (True)');
  await row('node_mean').click(); await expect(page.locator('.pane')).toContainText('Rahu (true)'); await expect(page.locator('.pane')).not.toContainText('Rahu (mean)');
  await page.locator('.tabs [data-tab=positions]').click();
  await chip('true').click(); await expect(row('node_true')).toContainText('North Node (True)'); await expect(row('node_mean')).toContainText('North Node (Mean)');
  expect(await row('node_true').innerText()).toBe(before);
});

test('the page also works opened straight from disk', async ({ page }) => {
  await knownVisitor(page); await page.goto('file://' + FILE); await page.locator('#impfile').setInputFiles(EXAMPLE);
  await expect(page.locator('.msgbar')).toContainText('Imported'); await expect(page.locator('.wheelwrap svg').first()).toBeVisible();
});

test('on a short window the wheel starts at its top at Fit, also after zooming', async ({ page }) => {
  await page.setViewportSize({ width: page.viewportSize().width, height: 420 }); await openChart(page);
  const top = () => page.evaluate(() => { const w = document.querySelector('.wscroll'); return { cut: w.scrollHeight > w.clientHeight, y: w.scrollTop }; });
  const fit = await top(); if (!isPhone(page)) expect(fit.cut, 'the wheel is taller than its box').toBe(true); expect(fit.y).toBe(0);
  await page.locator('[data-zoom="1"]').click(); expect((await top()).y, 'zoomed, it starts near the middle').toBeGreaterThan(0);
  await page.locator('[data-zoom="0"]').click(); expect((await top()).y).toBe(0);
});

// Expected signs worked out by a separate count, not read off the page
// the Jyotish panels are in groups, and only the open group's buttons are on the page
const openPanel = async (page, sub) => { const b = page.locator(`.pane [data-jsub=${sub}]`), g = page.locator('.pane [data-jgroup]'); for (let i = 0; !await b.count() && i < await g.count(); i++) await g.nth(i).click(); await b.click(); };
const openJyotish = async (page, date, time, sub, at = { tz: 'UTC', lat: 10, lng: 0 }) => {
  await importChart(page, madeUp(`Made-up ${date} ${time || 'untimed'}`, { date, time, ...at, place: 'Made-up place' }));
  await page.locator('.tabs [data-tab=jyotish]').click(); await openPanel(page, sub); return page.locator('.pane');
};
test('the 12th from the arudha lagna: the exception, Ketu, and the two versions of the nodes', async ({ page }) => {
  await knownVisitor(page); await page.goto(PAGE);
  let p = await openJyotish(page, '1990-01-02', '17:12', 'arudha');
  await expect(p).toContainText('Cancer is 12th from the AL in Leo. In it: Ketu. Ketu is here'); await expect(p).toContainText('was not needed'); await expect(p).toContainText('the true and the mean node give the same answer');
  p = await openJyotish(page, '1990-01-01', '12:00', 'arudha');
  await expect(p).toContainText('Taurus is 12th from the AL in Gemini. In it: no planet.'); await expect(p).not.toContainText('Ketu is here'); await expect(p).toContainText('the 7th from the lagna (Virgo), so the usual exception moves it to the 10th from there, Gemini. Without the exception this sign would be Leo.');
  p = await openJyotish(page, '1992-10-11', '06:54', 'arudha');
  await expect(p).toContainText('Gemini is 12th from the AL in Cancer. In it: Mars.'); await expect(p).toContainText('the lagna itself (Libra)'); await expect(p).toContainText('only the mean node puts Ketu in the 12th from the AL');
  // the node can be the arudha lagna's own lord, and then the sign itself changes
  p = await openJyotish(page, '1992-10-14', '15:12', 'arudha');
  await expect(p).toContainText('Aries is 12th from the AL in Taurus. In it: no planet.'); await expect(p).toContainText('With the mean node it would be Scorpio, 12th from the AL in Sagittarius, with Venus in it.');
  await page.locator('.tabs [data-tab=positions]').click(); await page.locator('.pane [data-node=mean]').click(); await page.locator('.tabs [data-tab=jyotish]').click();
  await expect(p).toContainText('Scorpio is 12th from the AL in Sagittarius. In it: Venus.'); await expect(p).toContainText('With the true node it would be Aries');
});
test('the conception estimate keeps the Moon, reports both conditions and claims nothing for the Moon or the rising sign', async ({ page }) => {
  await knownVisitor(page); await page.goto(PAGE);
  const p = await openJyotish(page, '2001-07-15', '14:30', 'adhana', { tz: 'America/Chicago', lat: 41.8781, lng: -87.6298 });
  await expect(p).toContainText('Estimate'); await expect(p).toContainText(/about 2[5-9]\d days/); await expect(p).toContainText('0°00′00″ (this sets the date)'); await expect(p).toContainText(/\d+°\d\d′\d\d″ at that moment/);
  await expect(p).toContainText('Brihat Jataka'); await expect(p).toContainText('Hermetic');
  const graha = await p.locator('table').last().locator('tbody tr td:first-child').allInnerTexts(); expect(graha).toHaveLength(8); expect(graha.join(' ')).not.toMatch(/Moon|Ascendant|Lagna/);
  expect(await p.locator('table').last().locator('tbody tr').first().innerText()).toMatch(/Saturn[\s\S]*stays in/);
  const saturn = await p.locator('table').last().locator('tbody tr').first().locator('td').allInnerTexts(); expect(saturn[1]).toMatch(/^\d\d°\d\d′ [A-Z][a-z]{2}$/); expect(saturn[2], 'the place and the sign agree').toContain('stays in ' + saturn[1].slice(-3));
  await expect(p).toContainText('around Oct 14, 2000'); await openJyotish(page, '1990-01-02', '17:12', 'adhana'); await expect(p, 'another chart gets its own date').toContainText(/around \w+ \d+, 1989/);
  // no birth time: the note, and no date
  const q = await openJyotish(page, '2001-07-15', null, 'adhana'); await expect(q).toContainText('needs the birth time'); await expect(q).not.toContainText('Estimated date');
});

test('a zoom saved on a larger screen goes on in whole steps on a phone', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('natal-orrery.zoom', '1.5')); await openChart(page); await page.locator('[data-zoom="1"]').click();
  expect(await page.evaluate(() => +localStorage.getItem('natal-orrery.zoom'))).toBe(isPhone(page) ? 3 : 2);
});

test('the names round the wheel keep clear of each other and of their neighbours\' click targets', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('natal-orrery.threads', '{"stars":true}')); await openChart(page);
  for (const [ring, least] of [['star', 15], ['alf', 40]]) for (const hour of ['00', '05', '10', '14', '19']) { // each time of day turns the wheel another way
    if (ring === 'alf' && hour === '00') { await page.evaluate(() => localStorage.setItem('natal-orrery.alfonsine', 'true')); await page.reload(); }
    await importChart(page, madeUp(`Made-up ${ring} ${hour}`, { date: '1990-03-21', time: hour + ':00', tz: 'UTC', lat: 45, lng: 0 }));
    const s = await page.evaluate(ring => {
      // not getBBox: on a phone's small wheel its boxes are much taller than the letters
      const box = t => { const w = t.getComputedTextLength(), height = t.getAttribute('font-size') * 1; return { x: t.getAttribute('x') - w / 2, y: t.getAttribute('y') - height / 2, width: w, height }; };
      const T = [...document.querySelectorAll(`[data-ring^="${ring}:"] > text`)].map(t => ({ t: t.textContent, b: box(t), g: t.parentNode })), over = [], stolen = [];
      T.forEach((a, i) => T.forEach((c, j) => {
        if (j > i && Math.min(a.b.x + a.b.width, c.b.x + c.b.width) - Math.max(a.b.x, c.b.x) > 0 && Math.min(a.b.y + a.b.height, c.b.y + c.b.height) - Math.max(a.b.y, c.b.y) > 0) over.push(`${a.t} and ${c.t}`);
        if (j !== i) for (const k of a.g.querySelectorAll('circle[fill=transparent]')) { const x = +k.getAttribute('cx'), y = +k.getAttribute('cy'); if (Math.hypot(Math.max(0, c.b.x - x, x - c.b.x - c.b.width), Math.max(0, c.b.y - y, y - c.b.y - c.b.height)) < +k.getAttribute('r')) stolen.push(`${a.t} covers ${c.t}`); }
      }));
      return { n: T.length, over, stolen };
    }, ring);
    const at = `${ring} at ${hour}:00`; expect(s.n, at).toBeGreaterThanOrEqual(least); expect(s.over, at).toEqual([]); expect(s.stolen, at).toEqual([]);
  }
});

test('the button under the wheel opens the section on the station stars, from the Simple view too, and takes the keyboard there', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('natal-orrery.threads', '{"stars":true}'));
  const simple = async () => { if (isPhone(page)) await page.locator('#menubtn').click(); await page.locator('[data-adv="0"]').click(); };
  for (const view of ['Advanced', 'Simple']) {
    if (view === 'Advanced') await openChart(page); else await simple();
    const b = page.locator('[data-starstations]'); if (view === 'Simple') await expect(b).toContainText('sets World to Advanced'); else await expect(b).not.toContainText('Advanced');
    await b.press('Enter'); const head = page.locator('#starstations h3'); await expect(head).toBeFocused(); await expect(head).toBeInViewport();
  }
  // every row's own-station mark agrees with the count in the sentence above the table
  const own = await page.locator('#starstations tbody tr').evaluateAll(rows => [5, 3].map(c => rows.filter(r => r.cells[c].textContent.includes('its own')).length)), all = await page.locator('#starstations tbody tr').count();
  expect(all).toBe(36); await expect(page.locator('#starstations .lead')).toHaveText(`Of the ${all} station stars in this page's catalog, ${own[0]} stand in their own station by the sidereal count and ${own[1]} by the tropical one.`); expect(own).toEqual([25, 0]);
  // a mansion's card leads to its row in the table from Simple too
  await simple(); await page.locator('[data-ring="mans:3"]').press('Enter'); await page.locator('.pane [data-mansrow]').click(); await expect(page.locator('#mans-row-4 button')).toBeFocused();
});

test.describe('the mansions table in the four places', () => {
  test.use({ navMode: 'places' });
  test('a card leads to a row the filter had hidden, and a filter reads the same typed or redrawn, with a quote in it', async ({ page }) => {
    await openInside(page); await page.locator('#impfile').setInputFiles(EXAMPLE); await expect(page.locator('.msgbar')).toContainText('Imported');
    // the card's own link, without walking to the card
    const jump = n => page.evaluate(n => { const b = document.createElement('button'); b.dataset.mansrow = n; document.body.appendChild(b); b.click(); b.remove(); }, n);
    const box = page.locator('#cut-mans'), row = page.locator('#mans-row-4'), shown = () => page.locator('[data-cut="mans"]:visible').evaluateAll(rows => rows.map(r => r.id));
    await jump(0); await box.fill('zzzz'); await expect(row).toBeHidden(); await expect(page.locator('#cutnone-mans')).toBeVisible();
    await jump(3); await expect(row).toBeVisible(); await expect(row.locator('button').first()).toBeFocused(); await expect(page.locator('#cutnone-mans')).toBeHidden();
    await box.fill('Sa\'d'); const typed = await shown(); expect(typed.length).toBeGreaterThan(0);
    await page.evaluate(() => window.T.render()); await expect(box).toHaveValue('Sa\'d'); expect(await shown()).toEqual(typed);
  });
});

test('the trident is Adi Devi\'s under the Shakta lens and Shiva\'s under the classical one', async ({ page }) => {
  await openChart(page); const b = page.locator('#shaktabtn'), ov = page.locator('[data-ovtoggle]'), name = [];
  for (let i = 0; i < 2; i++) {
    await page.locator('.tabs [data-tab=jyotish]').click(); await openPanel(page, 'trident'); const chip = page.locator('.pane [data-jsub=trident]'); await chip.click(); name.push((await chip.innerText()).trim());
    await expect(page.locator('.pane h3').filter({ hasText: 'Shoola and Kalanala' })).toHaveText(`Shoola and Kalanala: ${name[i]}`);
    if (!i) { if (!await b.count()) await ov.click(); await b.click(); }
  }
  const both = ["Shiva's trident", "Adi Devi's trident"]; expect(name).toEqual(await b.getAttribute('aria-pressed') === 'true' ? both : both.reverse());
});

test('the Tree of Life starts with the common names, and the Hebrew ones reach every label and are remembered', async ({ page }) => {
  const open = async () => { await page.locator('.tabs [data-tab=yours]').click(); await page.locator('[data-ysub=qliph]').click(); };
  const press = v => page.locator(`[data-tmset="${v}"]`).click(), svg = page.locator('.pane svg[role=img]'), names = () => svg.locator('text.treename').allTextContents();
  const common = [['Kether', 'Chokmah', 'Binah', 'Daath', 'Chesed', 'Geburah', 'Tiphareth', 'Netzach', 'Hod', 'Yesod', 'Malkuth'], ['Thaumiel', 'Ghagiel', 'Satariel', 'Daath', "Gha'agsheblah", 'Golachab', 'Thagirion', "A'arab Zaraq", 'Samael', 'Gamaliel', 'Nahemoth']];
  const hebrew = [['Keter', 'Ḥokhmah', 'Binah', 'Daʿat', 'Ḥesed', 'Gevurah', 'Tifʾeret', 'Netzaḥ', 'Hod', 'Yesod', 'Malkhut'], ['Taʾumiel', 'ʿOgiel', 'Satriel', 'Daʿat', 'Gaʿashekhlah', 'Golahab', 'Tagiriron', 'ʿOrev Zaraq', 'Samael', 'Gamliel', 'Lilith']];
  await openChart(page); await open(); expect(await names()).toEqual(common[0]); await expect(svg.locator('.heb')).toHaveCount(0);
  await press('tree:qliph'); expect(await names()).toEqual(common[1]);
  await press('treeNames:hebrew'); expect(await names()).toEqual(hebrew[1]); await expect(svg.locator('.heb')).toHaveText(['תאומיאל', 'עוגיאל', 'סתריאל', 'דעת', 'געשכלה', 'גולהב', 'תגירירון', 'ערב זרק', 'סמאל', 'גמליאל', 'לילית']);
  // the Hebrew is drawn larger than the names under it, and the edge round a name has the colour of the box behind it
  const look = await svg.locator('.heb').first().evaluate(t => { let box = t.ownerSVGElement; while (getComputedStyle(box).backgroundColor === 'rgba(0, 0, 0, 0)') box = box.parentElement; return [getComputedStyle(t).fontSize, getComputedStyle(t.parentNode.querySelector('.treename')).fontSize, getComputedStyle(t).stroke === getComputedStyle(box).backgroundColor]; });
  expect(look).toEqual(['13px', '11px', true]);
  // a common name stays only where the table and the method note say what it is
  const old = common.flat().filter(n => !hebrew.flat().includes(n)), said = await page.locator('.pane').evaluate(p => { const c = p.cloneNode(true); c.querySelectorAll('td .tiny, .jyguess').forEach(e => e.remove()); return c.textContent; }); expect(old.filter(n => said.includes(n))).toEqual([]);
  await page.reload(); await open(); expect(await names()).toEqual(hebrew[1]); await press('tree:seph'); expect(await names()).toEqual(hebrew[0]);
  // the lines have the wheel's colours
  const lines = await svg.locator('line').evaluateAll(l => l.map(e => [/ (trine|sextile) /.exec(e.textContent)?.[1], e.getAttribute('stroke')]).filter(x => x[0])); expect(lines.length).toBeGreaterThan(0); for (const [asp, c] of lines) expect(c, asp).toBe(asp === 'trine' ? 'var(--teal)' : 'var(--blue)');
  await press('treeNames:common'); expect(await names()).toEqual(common[0]);
});

test('the paths of the Tree of Life are lit by aspects at first, and by signs in each layout of the letters', async ({ page }) => {
  await openChart(page); await page.locator('.tabs [data-tab=yours]').click(); await page.locator('[data-ysub=qliph]').click();
  const press = v => page.locator(`[data-tmset="${v}"]`).click(), pane = page.locator('.pane'), road = page.locator('#treeroad');
  for (const v of ['treeLight:aspect', 'treeLayout:golden']) await expect(page.locator(`[data-tmset="${v}"]`)).toHaveAttribute('aria-pressed', 'true');
  await expect(pane.locator('text.treeletter')).toHaveCount(0);
  for (const id of ['outer', 'lilith']) { const b = pane.locator(`[data-ytog=${id}]`); if (await b.getAttribute('aria-pressed') !== 'true') await b.click(); }
  await page.locator('#treepaths summary').click(); await page.locator('#treeletters').click();
  // [letter, path, lit by] of each row, and the sign every planet of the tree stands in, from the table of spheres
  const rows = () => page.locator('#treepaths tbody tr').evaluateAll(l => l.map(e => [0, 1, 4].map(i => e.cells[i].textContent)));
  const spots = await pane.locator('table').first().locator('tbody tr').evaluateAll(l => l.map(e => [e.cells[2].textContent, e.cells[3].textContent]));
  const signs = { Heh: 'Aries', Vav: 'Taurus', Zayin: 'Gemini', Cheth: 'Cancer', Teth: 'Leo', Yod: 'Virgo', Lamed: 'Libra', Nun: 'Scorpio', Samekh: 'Sagittarius', Ayin: 'Capricorn', Tzaddi: 'Aquarius', Qoph: 'Pisces' };
  // All 22 paths of each layout in the letters' order, by the numbers of the spheres (1 Kether to 10 Malkuth). Golden Dawn: Liber 777.
  // Lurianic: Kaplan's Sefer Yetzirah, figure 4, and the Work of the Chariot's drawing. Vilna Gaon: Kaplan, figure 5.
  const spheres = ['Kether', 'Chokmah', 'Binah', 'Chesed', 'Geburah', 'Tiphareth', 'Netzach', 'Hod', 'Yesod', 'Malkuth'];
  const all = {
    golden: '1-2 1-3 1-6 2-3 2-6 2-4 3-6 3-5 4-5 4-6 4-7 5-6 5-8 6-7 6-9 6-8 7-8 7-9 7-10 8-9 8-10 9-10',
    lurianic: '4-5 2-4 3-5 1-6 1-2 1-3 2-5 4-6 6-8 6-7 4-7 8-9 7-8 7-9 2-6 3-6 5-8 5-6 3-4 6-9 2-3 9-10',
    gaon: '4-5 1-6 2-4 3-5 1-2 1-3 2-6 3-6 4-6 5-6 4-7 4-9 7-8 5-9 7-9 8-9 5-8 7-10 8-10 6-9 2-3 9-10'
  };
  for (const layout of ['golden', 'gaon', 'lurianic']) {
    await press('treeLayout:' + layout); await press('treeLight:sign'); const got = await rows();
    expect(new Set(got.map(x => x[0])).size, layout).toBe(22); expect(new Set(got.map(x => x[1])).size, layout).toBe(22);
    expect(got.map(x => x[1]), layout).toEqual(all[layout].split(' ').map(p => p.split('-').map(n => spheres[n - 1]).join(' – ')));
    for (const [ch, , by] of got) { const sg = signs[ch.split(' ')[1]], held = sg ? spots.filter(x => x[1].includes(sg.slice(0, 3))).length : 0; expect(!!by, `${layout} ${ch}: ${by}`).toBe(held > 0); }
    await expect(road).toContainText(`${got.filter(x => x[2]).length} of the 22 paths`);
    // both counts a path that either of the two lights
    await press('treeLight:aspect'); const asp = await rows(); await press('treeLight:both'); const both = await rows();
    both.forEach((x, i) => expect(!!x[2], `${layout} ${x[0]}`).toBe(!!(asp[i][2] || got[i][2])));
    await expect(pane.locator('text.treeletter')).toHaveCount(22); expect(await faults(page), layout).toEqual([]);
  }
  await page.reload(); await expect(page.locator('[data-tmset="treeLayout:lurianic"]')).toHaveAttribute('aria-pressed', 'true');
});

test('the Tree of Life says what a layout or a chart cannot light, marks a path lit by sign without colour, and keeps its table open', async ({ page }) => {
  await openChart(page); await page.locator('.tabs [data-tab=yours]').click(); await page.locator('[data-ysub=qliph]').click();
  const press = v => page.locator(`[data-tmset="${v}"]`).click(), pane = page.locator('.pane'), road = page.locator('#treeroad'), double = pane.locator('svg[role=img] line.treesign');
  const outer = async on => { const b = pane.locator('[data-ytog=outer]'); if ((await b.getAttribute('aria-pressed') === 'true') !== on) await b.click(); };
  await outer(true); await page.locator('#treepaths summary').click();
  // the sign-lit paths are the ones drawn double, and the table stays open through every choice
  const signLit = () => page.locator('#treepaths tbody tr').evaluateAll(l => l.filter(e => / in (Aries|Taurus|Gemini|Cancer|Leo|Virgo|Libra|Scorpio|Sagittarius|Capricorn|Aquarius|Pisces)/.test(e.cells[4].textContent)).length);
  await expect(double).toHaveCount(0);
  for (const light of ['sign', 'both']) { await press('treeLight:' + light); await expect(page.locator('#treepaths')).toHaveAttribute('open', ''); const n = await signLit(); expect(n).toBeGreaterThan(0); await expect(double).toHaveCount(n); await expect(pane.locator('[aria-label="Key to the lines"]')).toContainText('double line'); }
  await expect(road).not.toContainText(/never|cannot/);
  await press('treeLight:sign'); await press('treeLayout:lurianic'); await expect(road).toContainText("In this layout Malkuth's only path is Tav, which has no sign, so signs alone never light it.");
  await press('treeNames:hebrew'); await expect(road).toContainText("Malkhut's only path is Tav"); await press('treeNames:common');
  await press('treeLayout:golden'); await expect(road).toContainText("In this layout Kether's paths are Aleph, Beth and Gimel, none with a sign, so signs alone never light a path to it."); await expect(road).not.toContainText("Malkuth's only path");
  await press('treeLayout:gaon'); await expect(road).not.toContainText(/never|cannot/);
  await press('treeLayout:golden'); await press('treeLight:aspect'); await expect(road).not.toContainText(/never|cannot/);
  await outer(false); await expect(road).toContainText('Nothing stands in Kether while the outer planets are left out, so aspects cannot light a path to it.');
  // without a birth time nothing stands in Malkuth, and a noon Moon at the edge of a sign may be in the next one
  const day = d => importChart(page, madeUp('Made-up untimed ' + d, { date: d, time: null, tz: 'UTC', lat: 40, lng: 20 })), tree = async () => { await page.locator('.tabs [data-tab=yours]').click(); await page.locator('[data-ysub=qliph]').click(); };
  await day('1985-06-06'); await tree(); await expect(road).toContainText('Nothing stands in Malkuth without a birth time, so aspects cannot light a path out of it.'); await expect(road).not.toContainText("Moon's sign");
  await press('treeLight:sign'); await expect(road).toContainText("Without a birth time the Moon's sign is not certain: at noon it is near the edge of Aquarius. If it was in Capricorn, the paths lit by sign may differ."); await expect(road).not.toContainText('Nothing stands');
  await day('1985-06-05'); await tree(); await expect(road).toBeVisible(); await expect(road).not.toContainText("Moon's sign");
});

test('the letters on the Tree of Life stand clear of the Hebrew names, and the note names what they were checked against', async ({ page }) => {
  await openChart(page); await page.locator('.tabs [data-tab=yours]').click(); await page.locator('[data-ysub=qliph]').click();
  const press = v => page.locator(`[data-tmset="${v}"]`).click(), pane = page.locator('.pane');
  await press('treeNames:hebrew'); await page.locator('#treeletters').click();
  for (const tree of ['seph', 'qliph']) for (const layout of ['golden', 'lurianic', 'gaon']) { await press('tree:' + tree); await press('treeLayout:' + layout); await expect(pane.locator('text.treeletter')).toHaveCount(22); expect(await faults(page), `${tree} ${layout}`).toEqual([]); }
  const note = pane.locator('.jyguess'); await expect(note).toContainText('figure 4 (page 29)'); await expect(note).toContainText('figure 5 (page 30)'); await expect(note).toContainText('Signs light about as many paths as aspects do.');
  await expect(note).not.toContainText(/far more|not checked|J\. Smith/);
});

test('the ayanamsa and the house system are named wherever the page states them', async ({ page }) => {
  await openChart(page); await page.locator('.tabs [data-tab=positions]').click(); await page.locator('[data-frame="ay:raman"]').click(); await page.locator('[data-frame="houses:koch"]').click();
  await expect(page.locator('[data-frame="houses:koch"]')).toBeFocused(); await page.locator('#footmethod summary').click();
  await expect(page.locator('#footmethod')).toContainText('Raman ayanamsa'); await expect(page.locator('#footmethod')).toContainText('Koch, or whole sign'); await expect(page.locator('#footmethod')).not.toContainText(/Lahiri|Placidus/);
});

test('in Timing the keyboard stays on the button pressed, and the rings and the Moon say in words what they show', async ({ page }) => {
  await openChart(page); await page.locator('.tabs [data-tab=timing]').click(); await page.locator('[data-tgroup=now]').click();
  await page.locator('#tlhalo').click(); await expect(page.locator('#tlhalo')).toBeFocused(); await expect(page.locator('.pane ul.small').first()).toContainText('Vimshottari');
  await page.locator('[data-tgroup=moon]').click(); const month = page.locator('.pane h4', { hasText: /^[A-Z][a-z]+ \d{4}$/ }), was = await month.textContent();
  await page.locator('#mcnext').click(); await expect(page.locator('#mcnext')).toBeFocused(); await expect(month).not.toHaveText(was);
  const cells = await page.locator('td:has([data-mcday]),.mcday').allTextContents(); expect(cells.length).toBeGreaterThan(27); for (const c of cells) expect(c).toMatch(/(waxing|waning), \d+%/);
});

test('Find leads from Simple to the period systems and turns on the one system it needs', async ({ page }) => {
  await openChart(page, { advanced: false }); expect(await advancedOn(page)).toBe(false); const opts = page.locator('.findopt');
  for (const q of ['firdaria', 'yogini dasha', 'releasing', 'time lords']) { await page.locator('#findq').fill(q); await expect(opts.first(), q).toBeVisible(); for (const t of await opts.allTextContents()) expect(t, q).toMatch(/turns on (Western|Vedic) \(Advanced\)/); }
  await page.locator('#findq').fill('firdaria'); await page.keyboard.press('Enter'); await expect(page.locator('.pane')).toContainText('Persian Firdaria'); expect(await advancedOn(page)).toBe(false);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('natal-orrery.systems')))).toEqual({ west: 'adv' });
});

test('under a midnight sun the Persian and Babylonian panels count the birth as day and say what is missing', async ({ page }) => {
  await openChart(page); await importChart(page, madeUp('Made-up midnight sun', { date: '1985-06-20', time: '23:30', tz: 'UTC', lat: 75, lng: 20 }));
  await page.locator('.tabs [data-tab=world]').click(); await page.locator('[data-wsub=persia]').click(); await expect(page.locator('.pane')).toContainText('no lord of the day or the hour');
  await page.locator('[data-wsub=babylon]').click(); await expect(page.locator('.pane blockquote')).toContainText('was born'); await expect(page.locator('.pane blockquote')).not.toContainText('in the night');
});

test('without a birth time the Babylonian panel says its places are those of noon', async ({ page }) => {
  await openChart(page); await importChart(page, madeUp('Made-up untimed', { date: '1985-06-20', time: null, tz: 'UTC', lat: 40, lng: 20 }));
  await page.locator('.tabs [data-tab=world]').click(); await page.locator('[data-wsub=babylon]').click(); await expect(page.locator('.pane .note:not(.noonnote)').first()).toContainText('those of noon');
});

test('the Hebrew names mark uncertain vowels and the gap in the list, reach the Black Moon buttons, and the trees of two people keep the keyboard', async ({ page }) => {
  await openChart(page); await importChart(page, madeUp('Made-up partner', { date: '1985-06-20', time: '12:00', tz: 'UTC', lat: 40, lng: 20 }));
  await page.locator('.tabs [data-tab=yours]').click(); await page.locator('[data-ysub=qliph]').click(); const press = v => page.locator(`[data-tmset="${v}"]`).click(), pane = page.locator('.pane');
  await press('tree:qliph'); await press('treeNames:hebrew'); await expect(pane.locator('td', { hasText: '(vowels uncertain)' })).toHaveCount(7); await expect(pane.locator('td', { hasText: '(none in this list)' })).toHaveCount(1);
  await expect(page.locator('[data-tmset="bmSphere:malkuth"]')).toHaveText('Lilith (Malkhut)'); await press('treeNames:common'); await expect(page.locator('[data-tmset="bmSphere:malkuth"]')).toHaveText('Nahemoth');
  const pair = page.locator('#treepair'), trees = pane.locator('svg[role=img]'); await pair.click(); await expect(pair).toBeFocused(); await expect(pair).toHaveAttribute('aria-pressed', 'true'); await expect(trees).toHaveCount(2);
  await pair.press('Enter'); await expect(pair).toBeFocused(); await expect(pair).toHaveAttribute('aria-pressed', 'false'); await expect(trees).toHaveCount(1);
});

test('the hyleg box tests its candidates in order, names a kadkhuda, switches authors and computes no date', async ({ page }) => {
  await openChart(page); await page.locator('.tabs [data-tab=timing]').click(); await page.locator('[data-tgroup=wperiods]').click();
  const pane = page.locator('section.box:has(h3:text("Hyleg & kadkhuda"))');
  await expect(pane).toContainText('The candidates, in the order tested');
  await expect(pane).toContainText('The kadkhuda');
  await expect(pane).toContainText('The lesser governs');
  await expect(pane.locator('td', { hasText: 'passed:' }).first()).toBeVisible();
  await expect(pane, 'no death date is computed').not.toContainText(/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{1,2}, \d{4}/);
  await page.locator('[data-v5="hylegVar:dorotheus"]').click();
  await expect(page.locator('[data-v5="hylegVar:dorotheus"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(pane).toContainText(/witnessed by|no witnessing lord/);
  await expect(pane).toContainText('The lesser governs');
});

test('the hyleg box asks for a birth time, in public mode too', async ({ page }) => {
  await openChart(page); await importChart(page, madeUp('Made-up untimed', { date: '1985-06-20', time: null, tz: 'UTC', lat: 40, lng: 20 }));
  await page.locator('.tabs [data-tab=timing]').click(); await page.locator('[data-tgroup=wperiods]').click();
  const pane = page.locator('section.box:has(h3:text("Hyleg & kadkhuda"))');
  await expect(pane).toContainText('needs the birth time');
  await page.locator('#menubtn').click(); await page.locator('#menu [data-act=redact]').click();
  await expect(pane).toContainText('needs the birth time');
});

test('the Whose you are panel asks its six questions, shows the made-up-chart rates and adds nothing up', async ({ page }) => {
  await knownVisitor(page); await page.goto(PAGE);
  const p = await openJyotish(page, '1990-01-02', '17:12', 'hold');
  await expect(p).toContainText('Who claims this chart?');
  await expect(p).toContainText('The seat of the chosen deity is the 12th from there');
  for (const q of ['Does the soul planet touch this deity?', 'Is there a road between them?', "Does the deity stand in the soul's chart?", 'Does the deity give?', 'Is the deity active now?']) await expect(p).toContainText(q);
  await expect(p, 'the honesty notice').toContainText('This test is new');
  await expect(p).toContainText('The answers are not added up');
  await expect(p).toContainText('Gives '); await expect(p).toContainText('withholds ');
  for (const n of [38, 28, 26, 46, 20]) await expect(p).toContainText(`about ${n} in 100`);
  await expect(p, 'no date is computed').not.toContainText(/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{1,2}, \d{4}/);
});

test('the Include Lilith switch in Whose you are changes the rate beside question 4', async ({ page }) => {
  await knownVisitor(page); await page.goto(PAGE);
  const p = await openJyotish(page, '1990-01-02', '17:12', 'hold'), sw = p.locator('[data-ytog="lilith"]');
  await expect(sw).toHaveAttribute('aria-pressed', 'true'); await expect(p).toContainText('about 26 in 100');
  await sw.click();
  await expect(sw).toHaveAttribute('aria-pressed', 'false'); await expect(p).toContainText('about 12 in 100'); await expect(p).not.toContainText('about 26 in 100');
});

test('the Whose you are panel asks for a birth time', async ({ page }) => {
  await knownVisitor(page); await page.goto(PAGE);
  const p = await openJyotish(page, '1985-06-20', null, 'hold');
  await expect(p).toContainText('needs the birth time');
});

test('the Whose you are claimant follows the co-lords setting on an empty Scorpio seat', async ({ page }) => {
  await knownVisitor(page); await page.goto(PAGE);
  await importChart(page, madeUp('Made-up Scorpio seat', { date: '1980-05-03', time: '04:12', tz: 'UTC', lat: 10, lng: 0 }));
  const pane = page.locator('.pane');
  const toHold = async () => { await page.locator('.tabs [data-tab=jyotish]').click(); await openPanel(page, 'hold'); };
  const setCo = async k => { await page.locator('.tabs [data-tab=yours]').click(); await page.locator('[data-ysub=ishta]').click(); await page.locator(`[data-colords=${k}]`).click(); };
  await setCo('jaimini'); await toHold();
  await expect(pane).toContainText('It is empty, so its lord speaks for it');
  await expect(pane).toContainText('has two lords:'); await expect(pane).toContainText('is taken over');
  await setCo('classical'); await toHold();
  await expect(pane).toContainText('It is empty, so its lord speaks for it');
  await expect(pane, 'classical: the two-lords note is gone').not.toContainText('has two lords:');
});

test('the first screen says what the page is and loads the made-up example', async ({ page }) => {
  await page.goto(PAGE); // a fresh visit: no saved charts, no visitor marks
  await expect(page.locator('.formcard h2'), 'a fresh visit opens the birth-details form').toHaveText('Birth details');
  await expect(page.locator('.formcard .lead')).toContainText('This page draws a birth chart — the sky of one moment');
  await page.locator('[data-act="load-example"]').click();
  await expect(page.locator('.msgbar')).toContainText('Imported "Example (made-up data)"');
  await expect(page.locator('.wheelwrap svg')).toBeVisible();
  // the Edit form is not the first screen: it carries neither the sentence nor the button
  if (isPhone(page)) await page.locator('#menubtn').click(); // on phones Edit lives in the actions menu
  await page.locator('[data-act="edit"]').click();
  await expect(page.locator('.formcard h2')).toHaveText('Edit chart');
  await expect(page.locator('[data-act="load-example"]')).toHaveCount(0);
  await expect(page.locator('.formcard .lead')).toHaveCount(0);
  // nor does the New form bring them back once charts exist
  if (isPhone(page)) await page.locator('#menubtn').click();
  await page.locator('[data-act="new"]').click();
  await expect(page.locator('.formcard h2')).toHaveText('Birth details');
  await expect(page.locator('[data-act="load-example"]'), 'New with charts shows no example button').toHaveCount(0);
  await expect(page.locator('.formcard .lead'), 'New with charts shows no first-screen sentence').toHaveCount(0);
});

test('a composite with an untimed partner draws no lagna and says so in the caption', async ({ page }) => {
  await openInside(page);
  const timed = { id: 'a', name: 'Rowan', date: '1990-04-12', time: '08:16', tz: 'Europe/Paris', place: 'Made-up town', lat: 48.85, lng: 2.35 };
  const untimed = { id: 'b', name: 'Sage', date: '1988-09-03', time: null, tz: 'Europe/Paris', place: 'Made-up town', lat: 48.85, lng: 2.35 };
  const timed2 = { id: 'c', name: 'Aldous', date: '1992-01-20', time: '19:03', tz: 'Europe/Paris', place: 'Made-up town', lat: 48.85, lng: 2.35 };
  await page.evaluate(([a, b, c]) => { T.CHARTS.splice(0, Infinity, a, b, c); T.loadChart(T.CHARTS[0]); }, [timed, untimed, timed2]);
  await page.evaluate(() => { T.S.partnerId = T.CHARTS[1].id; T.S.layer = 'composite'; T.render(); });
  for (const view of ['south', 'east']) {
    await page.evaluate(v => { T.S.view = v; T.render(); }, view);
    await expect(page.locator('.wheelwrap svg'), `${view} draws no LAGNA mark`).not.toContainText('LAGNA');
    await expect(page.locator('.caption'), `${view} names no lagna in the sign clause`).not.toContainText('lagna in');
    await expect(page.locator('#layercap')).toContainText('no lagna: one of the two charts has no birth time');
  }
  await page.evaluate(() => { T.S.view = 'diamond'; T.render(); });
  await expect(page.locator('.wheelwrap'), 'the diamond explains itself instead of drawing a lagna').toContainText('this composite has none');
  // the same pair both timed: the lagna is back, mark and caption
  await page.evaluate(() => { T.S.partnerId = T.CHARTS[2].id; T.render(); });
  await expect(page.locator('.wheelwrap svg')).toContainText('LAGNA');
  await expect(page.locator('.caption')).toContainText('North Indian diamond · whole sign from');
});

test('the Inspector describes the composite itself, not the active chart', async ({ page }) => {
  await openInside(page);
  const a = { id: 'a', name: 'Rowan', date: '1990-04-12', time: '08:16', tz: 'Europe/Paris', place: 'Made-up town', lat: 48.85, lng: 2.35 };
  const b = { id: 'b', name: 'Aldous', date: '1992-01-20', time: '19:03', tz: 'Europe/Paris', place: 'Made-up town', lat: 48.85, lng: 2.35 };
  const c = { id: 'c', name: 'Sage', date: '1988-09-03', time: null, tz: 'Europe/Paris', place: 'Made-up town', lat: 48.85, lng: 2.35 };
  const r = await page.evaluate(([p, q, u]) => {
    T.CHARTS.splice(0, Infinity, p, q, u); T.loadChart(T.CHARTS[0]);
    Object.assign(T.S, { partnerId: 'b', layer: 'composite', tab: 'inspect', apsides: true, sel: null }); T.render();
    const read = () => document.querySelector('.pane').innerText, L = T.layer(), sign = id => T.E.SIGNS[Math.floor(L.inner.find(x => x.id === id).trop / 30)];
    const out = { over: read(), signs: `☉ ${sign('sun')} · ☽ ${sign('moon')} · AC ${sign('asc')}` };
    T.S.sel = { kind: 'point', id: 'sun', key: 'n:sun' }; T.render(); out.sun = read();
    T.S.sel = null; T.S.partnerId = 'c'; T.render(); out.untimed = read();
    return out;
  }, [a, b, c]);
  expect(r.over).toContain('Rowan + Aldous'); expect(r.over).toContain(r.signs);
  for (const t of ['1990-04-12', '08:16', 'Mandocca']) expect(r.over, `no ${t} from the active chart`).not.toContain(t);
  expect(r.sun).toContain('Composite Sun'); expect(r.sun, 'names both people').toMatch(/rowan[\s\S]*aldous/i); expect(r.sun, 'no natal card under it').not.toContain('D60');
  expect(r.untimed).toContain('needs both birth times'); expect(r.untimed).toContain('AC none');
});

test('composite cards keep to the composite: untimed partners, houses, aspects, sidereal and near-opposite points', async ({ page }) => {
  await openInside(page);
  const a = { id: 'a', name: 'Rowan', date: '1990-04-12', time: '08:16', tz: 'Europe/Paris', place: 'Made-up town', lat: 48.85, lng: 2.35 };
  const b = { id: 'b', name: 'Aldous', date: '1992-01-20', time: '19:03', tz: 'Europe/Paris', place: 'Made-up town', lat: 48.85, lng: 2.35 };
  const c = { id: 'c', name: 'Sage', date: '1988-09-03', time: null, tz: 'Europe/Paris', place: 'Made-up town', lat: 48.85, lng: 2.35 };
  const d = { id: 'd', name: 'Juniper', date: '1990-10-14', time: '08:16', tz: 'Europe/Paris', place: 'Made-up town', lat: 48.85, lng: 2.35 }; // the Sun nearly opposite Rowan's
  const r = await page.evaluate(charts => {
    T.CHARTS.splice(0, Infinity, ...charts); T.loadChart(T.CHARTS[0]);
    const show = (partnerId, sel, synSid = false) => { Object.assign(T.S, { partnerId, synSid, layer: 'composite', tab: 'inspect', sel }); T.render(); return document.querySelector('.pane').innerText; };
    const sun = { kind: 'point', id: 'sun', key: 'n:sun' }, house = { kind: 'house', n: 4 }, out = {};
    out.timed = show('b', sun); out.untimed = show('c', sun); out.sidereal = show('b', sun, true); out.opposite = show('d', sun);
    out.house = show('b', house); out.noHouse = show('c', house); out.absent = show('c', { kind: 'point', id: 'asc', key: 'n:asc' });
    show('b', null); const L = T.layer(); L.aspects = [{ a: 'mc', b: 'sun', type: 'Trine', glyph: '△', orb: 1, orbStr: '1°00′00″' }]; T.S.sel = { kind: 'aspect', a: ['mc', 'sun', 'Trine'] }; T.render(); out.aspect = document.querySelector('.pane').innerText;
    return out;
  }, [a, b, c, d]);
  for (const k of ['timed', 'untimed', 'sidereal', 'opposite']) { expect(r[k], k).toContain('Composite Sun'); expect(r[k], `${k}: no element text with the active chart's houses`).not.toContain('In this chart'); }
  expect(r.timed).toMatch(/composite house/i); expect(r.untimed).not.toMatch(/house/i);
  expect(r.timed).toMatch(/rowan, tropical/i); expect(r.sidereal).toMatch(/rowan, sidereal/i);
  expect(r.opposite).toContain('nearly opposite'); expect(r.timed).not.toContain('nearly opposite');
  expect(r.house).toContain('on the cusp'); expect(r.noHouse).toContain('This composite has no houses'); expect(r.noHouse).not.toContain('whole sign');
  expect(r.absent, 'a point the composite lacks falls back to the overview').toContain('Composite chart');
  expect(r.aspect).toContain('Midheaven (MC) Trine Sun'); expect(r.aspect).not.toContain('natal');
});

test('a dasha that needs a sunrise names the latitude, and not after public mode is turned on', async ({ page }) => {
  await openInside(page); await importChart(page, madeUp('Made-up no sunrise', { date: '1985-12-20', time: '12:30', tz: 'UTC', lat: 75, lng: 20 }));
  for (const sel of ['chakra', 'varnada']) {
    await page.evaluate(s => { T.S.tab = 'jyotish'; T.S.jsub = 'dashas'; T.V5.dxSel = s; T.render(); }, sel);
    await expect(page.locator('.pane'), sel).toContainText('on the birth day at this latitude');
    await page.locator('#menubtn').click(); await page.locator('#menu [data-act=redact]').click();
    await expect(page.locator('.pane'), sel).toContainText('on the birth day,');
    await expect(page.locator('.pane'), sel).not.toContainText('at this latitude');
    await page.locator('#menubtn').click(); await page.locator('#menu [data-act=redact]').click();
  }
});

test('More dashas: opening one from the table leaves the keyboard on the list of dashas', async ({ page }) => {
  await openInside(page); await page.locator('#impfile').setInputFiles(EXAMPLE); await expect(page.locator('.msgbar')).toContainText('Imported');
  await page.evaluate(() => { T.S.tab = 'jyotish'; T.S.jsub = 'dashas'; T.V5.dxSel = 'now'; T.render(); });
  await page.locator('[data-v5="dxSel:moola"]').click(); await expect(page.locator('#dxsel')).toHaveValue('moola'); await expect(page.locator('#dxsel')).toBeFocused();
});

test('Western: Simple mode opens four panels, Advanced all of them, and Find and a pin lead to one', async ({ page }) => {
  await openChart(page, { advanced: false }); await page.locator('.tabs [data-tab=western]').click(); const subs = page.locator('.pane [data-v5^="wxSub:"]'); await expect(subs).toHaveCount(4);
  await page.locator('#menubtn').click(); await page.locator('[data-adv="1"]:visible').first().click(); await page.keyboard.press('Escape'); await page.locator('.tabs [data-tab=western]').click(); await expect(subs).toHaveCount(24);
  await page.locator('[data-v5="wxSub:wxhor"]').click(); await page.locator('#wxtopic').selectOption('10'); await expect(page.locator('#wxtopic')).toBeFocused(); await expect(page.locator('.pane')).toContainText('10th house,');
  await page.locator('[data-pinset]').click(); await page.locator('.tabs [data-tab=aspects]').click(); await page.locator('[data-pin="western:wxhor"]').click(); await expect(page.locator('#wxtopic')).toHaveValue('10');
  await page.locator('#findq').fill('mutual reception'); await page.locator('#findres [role=option]').first().click(); await expect(page.locator('.pane h3').first()).toHaveText('Dignities');
});

test('the Inspector describes the Davison chart itself, not the active chart', async ({ page }) => {
  await openInside(page);
  const P = (id, name, date, time) => ({ id, name, date, time, tz: 'Europe/Paris', place: 'Made-up town', lat: 48.85, lng: 2.35 });
  const r = await page.evaluate(charts => {
    T.CHARTS.splice(0, Infinity, ...charts); T.loadChart(T.CHARTS[0]);
    const show = (partnerId, sel) => { Object.assign(T.S, { partnerId, layer: 'davison', tab: 'inspect', sel }); T.render(); return document.querySelector('.pane').innerText; }, house = { kind: 'house', n: 4 };
    const over = show('b', null), L = T.layer(), sign = id => T.E.SIGNS[Math.floor(L.inner.find(x => x.id === id).trop / 30)];
    return { over, signs: `☉ ${sign('sun')} · ☽ ${sign('moon')} · AC ${sign('asc')}`, sun: show('b', { kind: 'point', id: 'sun', key: 'n:sun' }), house: show('b', house), noHouse: show('c', house), untimed: show('c', null) };
  }, [P('a', 'Rowan', '1990-04-12', '08:16'), P('b', 'Aldous', '1992-01-20', '19:03'), P('c', 'Sage', '1988-09-03', null)]);
  expect(r.over).toContain('Davison chart'); expect(r.over).toContain('Rowan + Aldous'); expect(r.over).toContain(r.signs); for (const t of ['1990-04-12', '08:16', 'made of midpoints']) expect(r.over).not.toContain(t);
  expect(r.sun).toContain('Davison Sun'); expect(r.sun).not.toMatch(/composite|D60|In this chart/i); expect(r.house).toContain('on the cusp'); expect(r.noHouse).toContain('This Davison chart has no houses'); expect(r.untimed).toContain('AC none');
});

const setSystem = async (page, k, v) => { const o = page.locator('[data-sysopen]'), b = page.locator(`.sysbar [data-sys="${k}:${v}"]`); if (await o.getAttribute('aria-expanded') === 'false') { await o.click(); await expect(o).toBeFocused(); } await b.click(); await expect(b).toBeFocused(); };
const tabsOn = page => page.locator('.tabs [data-tab]').evaluateAll(b => b.map(e => e.dataset.tab));

test('Systems: a system that is off takes its tabs, periods and matching with it, and the shared tabs stay', async ({ page }) => {
  await openChart(page); const all = await tabsOn(page), gone = { west: ['western', 'pro', 'alfonsine'], vedic: ['jyotish'], world: ['world'], yours: ['yours'] };
  for (const k in gone) { await setSystem(page, k, 'off'); expect((await tabsOn(page)).sort(), k).toEqual(all.filter(t => !gone[k].includes(t)).sort()); await setSystem(page, k, 'adv'); expect(await tabsOn(page)).toEqual(all); }
  await openCtl(page, 'layer'); await expect(page.locator(isPhone(page) ? '#layersel option[value=D9]' : '#varsel')).toHaveCount(1); await setSystem(page, 'vedic', 'off'); await expect(page.locator('#varsel')).toHaveCount(0); await expect(page.locator('#layersel option[value=D9]')).toHaveCount(0);
  await page.locator('.tabs [data-tab=timing]').click(); await expect(page.locator('[data-tgroup=periods]')).toHaveCount(0); await page.locator('[data-tgroup=wperiods]').click(); await expect(page.locator('.pane h3').filter({ hasText: /^1 · Zodiacal Releasing/ })).toBeVisible();
  await expect(page.locator('.pane')).not.toContainText(/Vimshottari|Yogini|Chara dasha|Muhurta/);
  await page.locator('[data-tgroup=now]').click(); await expect(page.locator('.pane')).toContainText('Firdaria'); await expect(page.locator('.pane')).not.toContainText(/Vimshottari|Yogini|Chara dasha/);
  await page.locator('[data-tgroup=moon]').click(); await expect(page.locator('.pane')).not.toContainText('Muhurta');
  await importChart(page, madeUp('Made-up partner', { date: '1985-06-20', time: '12:00', tz: 'UTC', lat: 40, lng: 20 })); await page.locator('.tabs [data-tab=synastry]').click();
  await expect(page.locator('.pane')).toContainText('Made-up partner'); await expect(page.locator('.pane')).not.toContainText(/Kuta matching|Yoni koota/i);
  await setSystem(page, 'vedic', 'simple'); await expect(page.locator('.pane')).toContainText(/Kuta matching/i); await expect(page.locator('.pane')).toContainText(/Yoni koota/i);
  await setSystem(page, 'vedic', 'adv'); await setSystem(page, 'west', 'off'); await page.locator('.tabs [data-tab=timing]').click(); await expect(page.locator('[data-tgroup=wperiods]')).toHaveCount(0);
  await page.locator('[data-tgroup=now]').click(); await expect(page.locator('.pane')).toContainText('Yogini'); await expect(page.locator('.pane')).not.toContainText(/Firdaria|Profections|Zodiacal Releasing/);
});

test('Systems: Simple and Advanced move every system but one turned off by hand, and a reload keeps it', async ({ page }) => {
  await openChart(page); await setSystem(page, 'world', 'off'); await setSystem(page, 'vedic', 'simple');
  const master = async on => { if (isPhone(page)) await page.locator('#menubtn').click(); await page.locator(`[data-adv="${on}"]:visible`).first().click(); };
  await master(0); expect(await tabsOn(page)).toEqual(expect.arrayContaining(['guide', 'western', 'jyotish'])); await master(1);
  expect(await tabsOn(page)).toContain('yours'); expect(await tabsOn(page)).not.toContain('world'); await page.locator('.tabs [data-tab=jyotish]').click(); await expect(page.locator('.pane [data-jgroup]').first()).toBeVisible();
  await page.reload(); expect(await tabsOn(page)).not.toContain('world'); expect(await tabsOn(page)).toContain('yours');
});

test('Systems: the switches keep their own ids beside Start here, and Simple takes the time-lord rings off the wheel', async ({ page }) => {
  await openChart(page); await page.locator('.tabs [data-tab=timing]').click(); await page.locator('[data-tgroup=now]').click(); await page.locator('#tlhalo').click();
  const rings = page.locator('svg title', { hasText: 'rules now in:' }); expect(await rings.count()).toBeGreaterThan(0);
  if (isPhone(page)) await page.locator('#menubtn').click(); await page.locator('[data-adv="0"]:visible').first().click(); await expect(rings).toHaveCount(0);
  await page.locator('.tabs [data-tab=guide]').click(); if (await page.locator('[data-sysopen]').getAttribute('aria-expanded') === 'false') await page.locator('[data-sysopen]').click();
  await expect(page.locator('[data-sys="west:off"]')).toHaveCount(2); const twice = await page.evaluate(() => { const ids = [...document.querySelectorAll('[id]')].map(e => e.id); return ids.filter((x, i) => ids.indexOf(x) !== i); }); expect(twice).toEqual([]);
  await page.locator('.sysbar [data-sys="vedic:off"]').click(); await page.locator('#findq').fill('muhurta'); await page.locator('.findopt', { hasText: 'turns on Vedic' }).first().click(); await expect(page.locator('.pane')).toContainText('Muhurta');
});

test('Systems: Start here asks which astrology you use, and Find opens a panel of a system that is off', async ({ page }) => {
  await openChart(page, { advanced: false }); await page.locator('.tabs [data-tab=guide]').click(); await expect(page.locator('.pane')).toContainText('Which astrology do you use?');
  await expect(page.locator('.pane [data-sys="world:off"]')).toHaveAttribute('aria-pressed', 'true'); expect(await tabsOn(page)).not.toContain('world');
  await page.locator('.pane [data-sys="world:simple"]').click(); await expect(page.locator('.pane [data-sys="world:simple"]')).toBeFocused(); expect(await tabsOn(page)).toContain('world'); await page.locator('.tabs [data-tab=guide]').click();
  await page.locator('.pane [data-sys="vedic:off"]').click(); expect(await tabsOn(page)).not.toContain('jyotish');
  await page.locator('#findq').fill('yogas'); await expect(page.locator('.findopt').first()).toContainText('turns on Vedic'); await page.locator('.findopt').first().click(); await expect(page.locator('[data-jsub=yogas]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.tabs [data-tab=world]').click(); await expect(page.locator('.pane [data-wsub]')).toHaveCount(4);
});

test('Systems: every tab a new visitor sees in Simple fits the screen, with all systems at Simple', async ({ page }) => {
  await openChart(page, { advanced: false }); for (const k of ['world', 'yours']) await setSystem(page, k, 'simple');
  expect.soft(await faults(page), 'the switches').toEqual([]); await page.locator('[data-sysopen]').click(); await expect(page.locator('.sysbar')).toContainText('all systems');
  for (const t of await tabsOn(page)) { await page.locator(`.tabs [data-tab="${t}"]`).click(); expect.soft(await faults(page), t).toEqual([]); }
});

test('the birthplace search finds towns in the packed list, by plain and by accented spelling, and fills the place in', async ({ page }) => {
  await openChart(page); if (isPhone(page)) await page.locator('#menubtn').click(); await page.locator('[data-act="new"]:visible').first().click();
  const q = page.locator('#f-q'), first = page.locator('#res .opt').first(); await q.fill('sao paulo'); await expect(first).toContainText('São Paulo'); await expect(first).toContainText('Brazil');
  await q.fill('london'); await expect(first).toContainText('United Kingdom'); await first.click();
  await expect(page.locator('[name=lat]')).toHaveValue('51.51'); await expect(page.locator('[name=lng]')).toHaveValue('-0.13');
});


test('a birth before 1970 gets the clock of its own country', async ({ page }) => {
  await openChart(page); await importChart(page, { format: 'orrery-chart', version: 1, name: 'Made-up Stockholm', birth: { date: '1943-07-01', time: '12:00', tz: 'Europe/Stockholm', lat: 59.33, lng: 18.07 } });
  if (isPhone(page)) await page.locator('#menubtn').click();
  await page.locator('[data-act=edit]:visible').click();
  // Sweden had no summer time in 1943; the zone data in browsers has Germany's, UTC+2 (check/tz.js has more places)
  await expect(page.locator('#utcprev')).toHaveText('= 1943-07-01 11:00 universal time (UTC+1)'); await expect(page.locator('#tzshow')).toHaveText('Europe/Stockholm (UTC+1 on that date)');
  await page.locator('#chartform [type=submit]').click(); await expect(page.locator('#chartform')).toHaveCount(0);
});

test('the asteroid file is loaded with its button, and kept for the next visit', async ({ page }) => {
  await openChart(page);
  const open = async () => { await page.locator('.tabs [data-tab=pro]').click(); await page.locator('[data-pro="sub:ast"]').click(); };
  await open(); await expect(page.locator('.pane')).toContainText('No asteroid file is loaded');
  await page.locator('input[data-astfile]').setInputFiles(ASTEROIDS); await expect(page.locator('.pane')).toContainText('1181 Lilith');
  await expect(page.locator('.pane table').first()).toContainText('Chiron');
  await page.reload(); await open(); await expect(page.locator('.pane table').first()).toContainText('Chiron');
});

test('an asteroid file the browser cannot save is loaded, and the page says it was not saved', async ({ page }) => {
  await page.addInitScript(() => { const set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'natal-orrery.astdata') throw new Error('full'); return set.call(this, k, v); }; });
  await openChart(page);
  await page.locator('.tabs [data-tab=pro]').click(); await page.locator('[data-pro="sub:ast"]').click();
  await page.locator('input[data-astfile]').setInputFiles(ASTEROIDS);
  await expect(page.locator('body')).toContainText('this browser could not save it');
  await expect(page.locator('.pane')).toContainText('1181 Lilith');
  await expect(page.locator('[data-astforget]')).toHaveCount(0);
});

test('an asteroid file that cannot be saved over a stored one says the stored one comes back', async ({ page }) => {
  await openChart(page);
  await page.locator('.tabs [data-tab=pro]').click(); await page.locator('[data-pro="sub:ast"]').click();
  await page.locator('input[data-astfile]').setInputFiles(ASTEROIDS);
  await expect(page.locator('body')).toContainText('Asteroid file loaded.');
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('full'); }; });
  await page.locator('input[data-astfile]').setInputFiles(ASTEROIDS);
  await expect(page.locator('body')).toContainText('a reload will bring back the file stored before');
});

test('the Tree of Life sentence for several unlit Malkuth paths cannot be read as naming Malkuth', async ({ page }) => {
  await openInside(page);
  // no layout has two paths out of Malkuth without a sign, so the paths here are made up
  const said = await page.evaluate(() => T.treeShut([{ i: 10, j: 6, n: 0 }, { i: 10, j: 7, n: 1 }], () => 'Malkuth', false, true));
  expect(said.slice(0, 1)).toEqual(["In this layout Malkuth's paths are Aleph and Beth, none with a sign, so signs alone never light a path out of it."]);
});

test('the model list is asked for on a click, never by drawing the Reading panel', async ({ page }) => {
  const asked = [];
  await page.addInitScript(() => { localStorage.setItem('natal-orrery.aiprov', '"groq"'); localStorage.setItem('natal-orrery.aikey_groq', '"made-up-key"'); });
  await openChart(page);
  // routes added later are asked first, so these answer in place of the refusal of every web request
  for (const host of ['https://api.groq.com/**', 'https://oai.endpoints.kepler.ai.cloud.ovh.net/**']) await page.route(host, r => { asked.push([new URL(r.request().url()).host, r.request().headers().authorization]); return r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"data":[{"id":"made-up-model"}]}' }); });
  await page.locator('.tabs [data-tab=reading]').click();
  const load = page.locator('[data-ai=models]');
  // a request made by drawing the panel would have left before the button showed: the wait is only for it to reach the routes above
  await expect(load).toBeVisible(); await page.waitForTimeout(300); expect(asked).toEqual([]);
  await load.click(); await expect(page.locator('#aimodelsel option', { hasText: 'made-up-model' })).toHaveCount(1);
  expect(asked).toEqual([['api.groq.com', 'Bearer made-up-key']]);
  // a provider that needs no key is not asked by choosing it either
  await page.locator('[data-ai="prov:ovh"]').click(); await expect(load).toBeVisible(); await page.waitForTimeout(300); expect(asked.length).toBe(1);
});

test('the page runs no script and sends nothing that its policy does not allow', async ({ page }) => {
  await openChart(page); const tab = await otherTab(page);
  await tab.evaluate(() => document.body.append(Object.assign(document.createElement('script'), { textContent: 'window.injected = 1' })));
  expect(await tab.evaluate(() => window.injected)).toBeUndefined();
  expect(await tab.evaluate(() => fetch('http://example.com/').then(() => 'sent', () => 'refused'))).toBe('refused');
  // the browser logs both refusals, one of them in two lines
  await expect.poll(() => [/inline script/i, /example\.com/].map(re => tab.errs.some(m => re.test(m)))).toEqual([true, true]);
});

test('in public mode Hyleg shows, and leaves out what is made from a rising time', async ({ page }) => {
  await openChart(page); await page.locator('.tabs [data-tab=timing]').click(); await page.locator('[data-tgroup=wperiods]').click();
  const pane = page.locator('section.box:has(h3:text("Hyleg & kadkhuda"))'), RISING = ['Rising-time line', 'Vital sector', 'The lesser governs', /Total \d/];
  for (const text of RISING) await expect(pane).toContainText(text);
  await page.locator('#menubtn').click(); await page.locator('#menu [data-act=redact]').click();
  await expect(pane).toContainText('The candidates'); await expect(pane).toContainText('tell the latitude of the birthplace');
  for (const text of RISING) await expect(pane).not.toContainText(text);
  await expect(pane.locator('tr', { hasText: 'at this latitude' })).toContainText('hidden');
});

// From a noon guess a dasha can end years out, and there are no houses or angles to name
test('without a birth time no panel prints a dasha date, a house or an angle', async ({ page }) => {
  await openInside(page); await importChart(page, madeUp('Made-up untimed', { date: '1985-06-20', time: null, tz: 'UTC', lat: 40, lng: 20 }));
  const pane = page.locator('.pane'), box = title => pane.locator('section.box', { has: page.locator('h3', { hasText: title }) }), needs = 'needs the birth time';
  await page.locator('.tabs [data-tab=timing]').click(); await page.locator('[data-tgroup=periods]').click();
  for (const title of ['Vimshottari dasha', 'Yogini dasha']) { await expect.soft(box(title)).toContainText(needs); await expect.soft(box(title).locator('table')).toHaveCount(0); }
  await page.locator('[data-tgroup=now]').click();
  await expect.soft(box('Time lords on one line')).toContainText(needs);
  await expect.soft(pane.locator('.citem', { hasText: 'Vimshottari' })).toContainText('Needs birth time');
  await expect.soft(pane.locator('.citem', { hasText: 'Yogini' })).toContainText('Needs birth time');
  await page.locator('.tabs [data-tab=jyotish]').click(); await openPanel(page, 'kalachakra');
  await expect.soft(box('Kalachakra')).toContainText(needs);
  await page.locator('.tabs [data-tab=summary]').click();
  await expect.soft(pane).not.toContainText(/(mahadasha|antardasha)[^.]*until/);
  await page.locator('.tabs [data-tab=inspect]').click();
  await page.evaluate(() => { window.T.S.sel = null; window.T.render(); });
  await expect.soft(pane).toContainText(/Dasha now\s*needs the birth time/i);
  await page.evaluate(() => { window.T.S.sel = { kind: 'point', id: 'sun', key: 'n:sun' }; window.T.render(); });
  await expect(pane.locator('.kv').first()).toContainText('Sidereal'); await expect.soft(pane).not.toContainText(/· (Vedic )?H\d/);
  for (let i = 0; i < 27; i++) { // the Ascendant and the Midheaven stand in two of these stars
    await page.evaluate(n => { window.T.S.sel = { kind: 'nak', i: n }; window.T.render(); }, i);
    await expect(pane).toContainText('Span (sidereal)');
    await expect.soft(pane).not.toContainText(/(Ascendant \(Lagna\)|Midheaven \(MC\)) \(pada/);
  }
});

test('the period that holds the date on show is said as current', async ({ page }) => {
  await openChart(page); await page.locator('.tabs [data-tab=timing]').click(); await page.locator('[data-tgroup=periods]').click();
  await expect(page.locator('section.box:has(h3:has-text("Vimshottari dasha")) tr[aria-current=time]').first()).toBeVisible();
});

test('a star card and a constellation card open, and name no angle without a birth time', async ({ page }) => {
  await openInside(page);
  for (const chart of [madeUp('Made-up timed', { date: '1985-06-20', time: '08:30', tz: 'UTC', lat: 40, lng: 20 }), madeUp('Made-up untimed', { date: '1985-06-20', time: null, tz: 'UTC', lat: 40, lng: 20 })]) {
    await importChart(page, chart); await page.locator('.tabs [data-tab=inspect]').click();
    for (const [kind, label] of [['alf', 'Alfonsine title'], ['const', 'Ecliptic span']]) for (let i = 0; i < 12; i++) {
      await page.evaluate(([k, n]) => { window.T.S.sel = { kind: k, i: n }; window.T.render(); }, [kind, i]);
      await expect(page.locator('.pane')).toContainText(label);
      if (!chart.birth.time) await expect(page.locator('.pane')).not.toContainText(/Ascendant|Midheaven/);
    }
  }
  expect(await faults(page)).toEqual([]);
});

test('without a birth time every panel says what the noon guess may have wrong, and the headline lines name both', async ({ page }) => {
  await openChart(page); const pane = page.locator('.pane'), note = pane.locator('.noonnote'), tab = t => page.locator(`.tabs [data-tab=${t}]`).click();
  await tab('inspect'); await expect(note, 'a timed chart carries no warning').toHaveCount(0);
  // on this day the Moon goes from Aries into Taurus (sidereal Pisces into Aries), and from Revati into Ashwini
  await importChart(page, madeUp('Made-up untimed', { date: '1985-06-13', time: null, tz: 'UTC', lat: 40, lng: 20 }));
  await tab('inspect');
  for (const text of ['tropical sign Aries or Taurus', 'sidereal sign Pisces or Aries', 'star Revati or Ashwini', 'tithi 25 or 26']) await expect.soft(note).toContainText(text);
  await expect.soft(pane).toContainText('☽ Aries or Taurus'); await expect.soft(pane).toContainText('Annapurna or Ashwini');
  await tab('positions'); await expect.soft(pane.locator('tr', { hasText: 'Moon' }).first()).toContainText('Revati or Ashwini (pada unknown)'); await expect.soft(note).toHaveCount(1);
  await tab('jyotish'); await expect.soft(note).toHaveCount(1);
  // the partner's own warning, when the chart shown has a birth time
  await page.locator('#chartsel').selectOption({ index: 0 }); await tab('synastry'); await expect.soft(note).toContainText('No birth time for Made-up untimed');
});

test('the noon warning holds for a relationship layer, a saved picture, another ayanamsa and a day with no change', async ({ page }) => {
  await openInside(page); const pane = page.locator('.pane'), note = pane.locator('.noonnote');
  const day = date => importChart(page, madeUp('Made-up untimed ' + date, { date, time: null, tz: 'UTC', lat: 40, lng: 20 }));
  const set = o => page.evaluate(o => { Object.assign(window.T.S, o); window.T.render(); }, o);
  await day('1988-10-12');
  await set({ tab: 'inspect' }); await expect(note).toContainText("The Moon's signs, star and tithi did not change that day.");
  const [d] = await Promise.all([page.waitForEvent('download'), page.locator('[data-export=svg]').click()]);
  expect(await readFile(await d.path(), 'utf8')).toContain('Birth time unknown: drawn for noon');
  await day('1985-06-13'); await set({ ay: 'raman', tab: 'positions', layer: 'sidereal' });
  // the warning names its stars in the same zodiac as the table under it
  const named = /star (\S+) or (\S+?);/.exec(await note.textContent()), row = await pane.locator('tr', { hasText: 'Moon' }).first().textContent();
  expect(named, 'the Moon changed star that day').not.toBeNull(); for (const star of named.slice(1)) expect.soft(row).toContain(star);
  await page.locator('#chartsel').selectOption({ index: 0 }); await set({ tab: 'positions', layer: 'synastry' });
  await expect.soft(note.filter({ hasText: 'No birth time for Made-up untimed' })).toHaveCount(1);
});

// Each place is read on a timed chart first, so that a "not known" line cannot pass by the place being empty.
test('a Moon taken at noon is given no pada, divisional sign or return time', async ({ page }) => {
  await openInside(page); const pane = page.locator('.pane'), tab = t => page.locator(`.tabs [data-tab=${t}]`).click();
  const set = o => page.evaluate(o => { Object.assign(window.T.S, o); window.T.render(); }, o);
  const born = time => ({ date: '1985-06-13', time, tz: 'UTC', lat: 40, lng: 20 });
  const read = () => page.evaluate(() => {
    const T = window.T, L = T.layer(), moonStar = T.E.nak(T.NAT.moon.sid).i, text = h => new DOMParser().parseFromString(h, 'text/html').body.textContent;
    const d9 = Object.keys(T.LAYERS).find(k => T.LAYERS[k].n === 9);
    const kept = [T.S.layer, T.V5.ayDetail, T.V5.pWhen]; T.V5.ayDetail = 'stars'; T.V5.pWhen = 'birth';
    const ringCard = layer => { T.S.layer = layer; const L = T.layer(); return text(T.inspectSel({ kind: 'point', id: 'moon', key: layer === 'progressed' ? 'p:moon' : 'd:moon' }, L)); };
    const prog = ringCard('progressed'), arc = ringCard('solararc'); T.S.layer = 'tropical';
    const ayRows = [...new DOMParser().parseFromString(T.JY_EXTRA.ayanamsa(), 'text/html').querySelectorAll('tr')].map(r => r.cells[0].textContent.trim());
    const got = { prog, arc, d9, ayRows, card: text(T.inspectSel({ kind: 'point', id: 'moon', key: 'n:moon' }, L)), star: text(T.inspectSel({ kind: 'nak', i: moonStar }, L)), ay: text(T.JY_EXTRA.ayanamsa()), panchanga: text(T.JY_EXTRA.panchanga()) };
    [T.S.layer, T.V5.ayDetail, T.V5.pWhen] = kept; return got;
  });
  const moonRow = pane.locator('tr[data-id=moon]').first();
  for (const time of ['08:30', null]) {
    await importChart(page, madeUp(time ? 'Made-up timed' : 'Made-up untimed', born(time))); await set({ tab: 'inspect', layer: 'tropical', sel: null });
    const got = await read();
    await set({ tab: 'positions', layer: 'draconic' }); const draconic = await moonRow.textContent();
    await set({ layer: got.d9 }); const division = await moonRow.textContent();
    // the panels that compare or count divisional signs
    const jy = await page.evaluate(() => {
      const T = window.T, page = h => new DOMParser().parseFromString(h, 'text/html');
      const kept = [T.S.layer, T.V5.coA, T.V5.coB, T.V5.vpA, T.V5.vpB];
      T.S.layer = 'tropical'; T.V5.coA = 'sun'; T.V5.coB = 'moon'; T.V5.vpA = 9; T.V5.vpB = 1;
      const pair = page(T.JY_EXTRA.vpair()), moon = [...pair.querySelectorAll('tr')].find(r => r.cells[0].textContent.trim().startsWith('Moon'));
      const d = [...page(T.JY_EXTRA.cooc()).querySelectorAll('tr')], cell = k => d.find(r => r.cells[0].textContent.trim() === k).cells[3].textContent.trim();
      const got = { cooc: [cell('D1'), cell('D9')], vpair: [...moon.cells].map(c => c.textContent.trim()), tally: page(T.JY_EXTRA.tally()).body.textContent };
      [T.S.layer, T.V5.coA, T.V5.coB, T.V5.vpA, T.V5.vpB] = kept; return got;
    });
    await set({ tab: 'jyotish', jsub: 'sudarsana' }); await page.locator('#sudv').selectOption('9');
    const rings = (await pane.locator('svg.jysvg').first().getAttribute('aria-label'));
    await page.locator('#sudv').selectOption('1');
    if (time) {
      expect(jy.cooc).not.toContain('unknown'); expect(jy.vpair[1]).not.toBe('unknown'); expect(jy.tally).not.toContain('birth time is unknown'); expect(rings).toContain('Moon');
    } else {
      // the Moon keeps its birth-chart sign and loses the navamsha
      expect.soft(jy.cooc[0]).not.toBe('unknown'); expect.soft(jy.cooc[1]).toBe('unknown'); expect.soft(jy.vpair[1]).toBe('unknown'); expect.soft(jy.vpair[2]).not.toBe('unknown'); expect.soft(jy.tally).toContain('birth time is unknown'); expect.soft(rings).not.toContain('Moon');
    }
    await tab('pro'); await page.locator('[data-pro="sub:returns"]').click();
    if (time) {
      for (const t of [got.prog, got.arc, draconic]) expect(t).not.toContain('pada unknown');
      expect(got.card).toContain('D60'); expect(got.card).not.toContain('not known for the Moon');
      expect(got.star).toMatch(/Moon[^,]*\(pada [1-4]\)/); expect(got.ayRows).toContainEqual(expect.stringMatching(/^Moon/)); expect(got.panchanga).toMatch(/ pada [1-4]/);
      expect(division).not.toContain('unknown'); await expect(pane).toContainText('Angles and houses');
    } else {
      for (const t of [got.prog, got.arc, draconic]) expect.soft(t).toContain('(pada unknown)');
      expect.soft(got.card).toContain('not known for the Moon without a birth time'); expect.soft(got.card).not.toContain('D60');
      expect.soft(got.star).toMatch(/Moon[^,]*\(pada unknown\)/); expect.soft(got.ay).toContain('The Moon is left out'); expect.soft(got.ayRows).not.toContainEqual(expect.stringMatching(/^Moon/)); expect.soft(got.panchanga).toContain('(pada unknown)');
      expect.soft(division).toContain('unknown'); await expect.soft(pane).toContainText('a return could be half a day out'); await expect.soft(pane).not.toContainText('Angles and houses');
    }
  }
  // a joint chart and a saved picture, when only the partner is untimed
  await importChart(page, madeUp('Made-up other', { date: '1990-03-03', time: '14:00', tz: 'UTC', lat: 40, lng: 20 }));
  const id = await page.evaluate(() => window.T.CHARTS.find(c => c.name === 'Made-up untimed').id);
  await set({ tab: 'inspect', layer: 'composite', partnerId: id, sel: null });
  const card = await page.evaluate(() => window.T.inspectSel({ kind: 'point', id: 'moon', key: 'n:moon' }, window.T.layer()));
  expect.soft(card).toContain('(pada unknown)');
  await set({ tab: 'positions' }); await expect.soft(moonRow).toContainText('(pada unknown)'); await expect.soft(moonRow).not.toContainText('±6°');
  await set({ layer: 'synastry' }); await expect.soft(moonRow).toContainText('(pada unknown)');
  // the untimed partner's Moon changed star that day, so both are named; the composite's midpoint says how far out it may be
  await expect.soft(moonRow).toContainText('Revati or Ashwini'); await set({ layer: 'composite' }); await expect.soft(moonRow).toContainText(/about ±\d°/);
  await set({ tab: 'synastry' }); await expect.soft(pane).toContainText(/Left out of the D9 or D20 comparison[^.]*Moon/); await set({ tab: 'positions', layer: 'synastry' });
  // Kuta names the same two stars and signs as the warning over it
  await set({ tab: 'synastry' }); await expect.soft(pane).toContainText(/Revati[^.]* or Ashwini[^.]*, Pisces or Aries/); await set({ tab: 'positions' });
  expect.soft(await page.evaluate(() => window.T.inspectSel({ kind: 'point', id: 'moon', key: 'b:moon' }, window.T.layer()))).toContain('(pada unknown)');
  await set({ layer: 'transits' }); await expect.soft(moonRow).not.toContainText('pada unknown');
  // the same pair with both charts timed
  await set({ layer: 'composite', partnerId: await page.evaluate(() => window.T.CHARTS.find(c => c.name === 'Made-up timed').id) });
  await expect.soft(moonRow).not.toContainText('pada unknown'); await set({ layer: 'composite', partnerId: id });
  const [d] = await Promise.all([page.waitForEvent('download'), page.locator('[data-export=svg]').click()]);
  const svg = await readFile(await d.path(), 'utf8');
  expect.soft(svg).toContain('Another chart here has no birth time'); expect.soft(svg).not.toContain('Birth time unknown: drawn for noon');
  expect(await faults(page)).toEqual([]);
});

// Made-up dates, each picked for what changes during it: on 3 January 1993 only the Moon is in doubt, on the others the karakas, the Sun or a yoga are too
test('without a birth time a karaka, an ishta seat, a ring and a yoga that the hour decides are not stated', async ({ page }) => {
  await openInside(page);
  const day = date => importChart(page, madeUp('Made-up untimed ' + date, { date, time: null, tz: 'UTC', lat: 40, lng: 20 }));
  const read = () => page.evaluate(() => {
    const T = window.T, text = h => new DOMParser().parseFromString(h, 'text/html').body.textContent;
    return { points: text(T.JY_EXTRA.points()), ishta: text(T.ishtaPane()), tally: text(T.JY_EXTRA.tally()),
      yogas: T.yogaList().rows.filter(r => r.group === 'Neecha-bhanga').map(r => r.status) };
  });
  await day('1993-01-03'); const sure = await read();
  const was = await page.evaluate(() => ({ from: window.T.V5.sudFrom, date: window.T.S.date.getTime() }));
  expect.soft(sure.ishta).not.toContain('soul planet may be'); expect.soft(sure.tally).not.toContain('atmakaraka line');
  // one ring has nothing to agree with; and a year counted from the Moon's sign (Cancer) has no lord sign to start from
  await page.locator('.tabs [data-tab=jyotish]').click(); await openPanel(page, 'sudarsana'); await page.locator('#sudv').selectOption('9');
  const pane = page.locator('.pane'); await expect.soft(pane.locator('svg.jysvg')).toHaveCount(1); await expect.soft(pane).not.toContainText('in every ring');
  // count from the ring's sign to Cancer (index 3), the Moon's own sign, which has no other lord; + 24 keeps the date in adult years
  await page.evaluate(() => { const T = window.T, ring = T.sudarsanaData(9).refs[0][2], age = (3 - ring + 12) % 12 + 24; T.V5.sudFrom = 'lord'; T.S.date = new Date(T.BIRTH.date.getTime() + (age + 0.5) * 365.256 * 864e5); T.render(); });
  await expect.soft(pane.locator('tr', { hasText: 'unknown' })).toHaveCount(12);
  await page.evaluate(w => { window.T.V5.sudFrom = w.from; window.T.S.date = new Date(w.date); window.T.render(); }, was);
  await day('1993-01-14'); const three = await read();
  expect.soft(three.points).toContain('Saturn or Mercury or Moon'); expect.soft(three.ishta).toContain('soul planet may be Saturn or Mercury or Moon'); expect.soft(three.tally).toContain('atmakaraka line');
  // the soul planet leads no thread while the hour decides which it is, and synastry names the candidates without a lock
  expect.soft(await page.evaluate(() => window.T.THREADS.mother.ids.filter(id => ['sun', 'mercury', 'venus', 'mars', 'jupiter'].includes(id)))).toEqual([]);
  await page.locator('.tabs [data-tab=synastry]').click(); await expect.soft(page.locator('.pane')).toContainText('AK Saturn or Mercury or Moon'); await expect.soft(page.locator('.pane')).not.toContainText('Atmakaraka lock');
  // a Davison Moon is a real one, moved by half a day shared between two people: never the composite's far side
  await page.locator('.tabs [data-tab=positions]').click(); await page.evaluate(() => { window.T.S.layer = 'davison'; window.T.render(); });
  await expect.soft(page.locator('.pane')).toContainText(/davison\S* positions/i);
  const dm = page.locator('.pane tr[data-id=moon]').first(); await expect.soft(dm).toContainText(/about ±[1-7]°\)/); await expect.soft(dm).not.toContainText('far side');
  await page.evaluate(() => { window.T.S.layer = 'tropical'; window.T.render(); });
  await page.locator('.tabs [data-tab=jyotish]').click(); await openPanel(page, 'ayanamsa'); await page.evaluate(() => { window.T.V5.ayDetail = 'planets'; window.T.render(); }); await expect.soft(page.locator('.pane')).toContainText('Unknown without a birth time: D');
  await page.locator('.tabs [data-tab=inspect]').click(); await page.evaluate(() => { window.T.S.sel = null; window.T.render(); });
  await expect.soft(page.locator('.pane')).toContainText('The soul planet (atmakaraka) may be Saturn or Mercury or Moon'); await expect.soft(page.locator('.pane')).toContainText('(the birth time decides)');
  await day('1993-01-25'); expect.soft((await read()).ishta).toContain('Mercury may stand in it');
  await day('1993-02-14'); expect.soft((await read()).yogas).toContain('unsure');
  await page.locator('.tabs [data-tab=jyotish]').click(); await openPanel(page, 'yogas'); await expect.soft(page.locator('.pane')).toContainText('or not determined where the unknown birth time would decide'); await expect.soft(page.locator('.pane tr', { hasText: 'Neecha' }).filter({ hasText: 'not determined' }).first()).toBeVisible();
  // the Sun changes navamsha on 15 February, so neither luminary can head a ring there
  await day('1993-02-15'); await page.locator('.tabs [data-tab=jyotish]').click(); await openPanel(page, 'sudarsana'); await page.locator('#sudv').selectOption('9');
  await expect.soft(pane).toContainText('No ring can be drawn in D9'); await expect.soft(pane.locator('svg.jysvg')).toHaveCount(0);
  await importChart(page, madeUp('Made-up timed', { date: '1993-01-14', time: '12:00', tz: 'UTC', lat: 40, lng: 20 })); const timed = await read();
  expect.soft(timed.points).not.toMatch(/(Saturn|Mercury|Moon) or (Saturn|Mercury|Moon)/); expect.soft(timed.ishta).not.toContain('soul planet may be');
  await page.locator('.tabs [data-tab=jyotish]').click(); await openPanel(page, 'sudarsana'); await page.locator('#sudv').selectOption('9'); await expect.soft(pane).toContainText(/house is lit in every ring: \S/);
  expect(await faults(page)).toEqual([]);
});

test('without a birth time progressed and luck-pillar dates are by month, and the progressed Moon returns are not cast', async ({ page }) => {
  await openInside(page); const pane = page.locator('.pane'), tab = t => page.locator(`.tabs [data-tab=${t}]`).click();
  const read = () => page.evaluate(() => { const T = window.T, text = h => new DOMParser().parseFromString(h, 'text/html').body.textContent; return { moon: text(T.WX_PANE.wxmoon()), arc: text(T.WX_PANE.wxarc()), kin: text(T.WX_PANE.wxkin()) }; });
  for (const time of ['08:30', null]) {
    await importChart(page, madeUp(time ? 'Made-up timed' : 'Made-up untimed', { date: '1985-06-13', time, tz: 'UTC', lat: 40, lng: 20 }));
    const got = await read();
    // progressed rows of Transit dates, the progressions summary under Timing, and the return layers
    const dates = await page.evaluate(() => { const T = window.T; T.V5.wxHow = 'prog'; T.V5.wxSpan = '120'; const h = T.WX_PANE.wxdates(); T.V5.wxHow = 'all'; return new DOMParser().parseFromString(h, 'text/html').body.textContent; });
    await page.evaluate(() => { Object.assign(window.T.S, { tab: 'timing', advanced: true }); window.T.V5.tgroup = 'slow'; window.T.render(); });
    const next = page.locator('section.box:has(h3:has-text("Progressed Moon"))').first();
    if (time) { expect(dates).toContain('Exact dates'); expect(dates).not.toContain('by month only'); await expect(next).not.toContainText('by month'); }
    else { expect.soft(dates).not.toContain('Exact dates'); expect.soft(dates).toContain('by month only'); expect.soft(dates).toMatch(/about (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4}/); await expect.soft(next).toContainText('by month: the birth time is unknown'); }
    await tab('inspect'); await openCtl(page, 'layer');
    for (const k of ['return', 'lunar']) await expect.soft(page.locator(isPhone(page) ? `#layersel option[value=${k}]:disabled` : `[data-layer=${k}][aria-disabled=true]`).first()).toHaveCount(time ? 0 : 1);
    await tab('world'); await page.locator('[data-wsub=bazi]').click(); await page.locator('[data-bzset="g:woman"]').click();
    const luck = page.locator('section.box:has(h3:has-text("Da Yun"))');
    if (time) {
      for (const t of [got.moon, got.arc]) expect(t).not.toMatch(/about (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4}/);
      expect(got.kin).toContain('Angles, cast for'); await expect(luck).not.toContainText('about two months out'); await expect(luck).toContainText(/[A-Z][a-z]{2} \d{1,2}, \d{4}/);
    } else {
      for (const t of [got.moon, got.arc]) expect.soft(t).toMatch(/about (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4}/);
      expect.soft(got.moon).toContain('by month only'); expect.soft(got.kin).toContain('needs the birth time');
      await expect.soft(luck).toContainText('about two months out'); await expect.soft(luck).not.toContainText(/[A-Z][a-z]{2} \d{1,2}, \d{4}/);
    }
  }
  expect(await faults(page)).toEqual([]);
});

// Made-up date. Each absence has a positive control: the same date with a birth time draws the point.
test('without a birth time a divisional wheel leaves out, and names, every body whose sign the hour decides', async ({ page }) => {
  await openInside(page); const pane = page.locator('.pane');
  const read = () => page.evaluate(() => {
    const T = window.T; Object.assign(T.S, { layer: 'D9', tab: 'positions', sel: null, view: 'wheel' }); T.clearCache(); T.render();
    const L = T.layer(), ids = l => l.map(p => p.id), aria = document.querySelector('.wheelwrap .wzoom svg').getAttribute('aria-label');
    return { drawn: [...document.querySelectorAll('.wheelwrap .wzoom .pt[data-id]')].map(e => e.dataset.id), inner: ids(L.inner), aspected: L.aspects.flatMap(a => [a.a, a.b]), aria,
      rows: [...document.querySelectorAll('.pane tr[data-id]')].map(r => r.dataset.id), open: ['moon', 'sun', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'node_true'].filter(id => T.vargaOpen(id, 9)) };
  });
  await importChart(page, madeUp('Made-up timed', { date: '1993-02-15', time: '12:00', tz: 'UTC', lat: 40, lng: 20 })); const timed = await read();
  expect(timed.drawn).toContain('moon'); expect(timed.inner).toContain('moon'); await expect(page.locator('.leftoff')).toHaveCount(0);
  await importChart(page, madeUp('Made-up untimed', { date: '1993-02-15', time: null, tz: 'UTC', lat: 40, lng: 20 })); const got = await read();
  // the Moon and at least one other body are in doubt that day, and at least one body is not
  expect(got.open).toContain('moon'); expect(got.open.length).toBeGreaterThan(1); expect(got.inner.length).toBeGreaterThan(0);
  for (const id of got.open) { expect.soft(got.drawn).not.toContain(id); expect.soft(got.inner).not.toContain(id); expect.soft(got.aspected).not.toContain(id); expect.soft(got.rows).toContain(id); }
  expect.soft(got.rows).toEqual(timed.rows.filter(id => !['asc', 'mc'].includes(id)));
  expect.soft(got.aria).toMatch(/left off[^.]*Moon/i);
  await expect.soft(page.locator('.wheelwrap .leftoff')).toContainText(/Left off this divisional chart[^.]*Moon/);
  await page.locator('.tabs [data-tab=aspects]').click(); await expect.soft(pane.locator('.leftoff')).toContainText('Moon');
  // saved picture
  const [d] = await Promise.all([page.waitForEvent('download'), page.locator('[data-export=svg]').click()]);
  expect.soft(await readFile(await d.path(), 'utf8')).toContain('Bodies left off, their sign here depending on the hour:');
  // a body's own card says why it is missing, and a body that is drawn says nothing
  const card = id => page.evaluate(id => window.T.inspectSel({ kind: 'point', id, key: 'n:' + id }, window.T.layer()), id);
  expect.soft(await card('moon')).toContain('Left off this divisional chart, because its sign there depends on the hour of birth.');
  expect.soft(await card(got.inner.find(id => !got.open.includes(id)))).not.toContain('Left off this divisional chart');
  // the node list says what it cannot say, on a day when a node changes divisional sign
  await importChart(page, madeUp('Made-up untimed nodes', { date: '1988-10-12', time: null, tz: 'UTC', lat: 40, lng: 20 }));
  await page.locator('.tabs [data-tab=positions]').click();
  const nodes = await page.evaluate(() => {
    const T = window.T, ids = ['node_true', 'snode_true', 'node_mean', 'snode_mean'], open = [], sure = [];
    for (const k of Object.keys(T.LAYERS).filter(k => T.LAYERS[k].n && T.LAYERS[k].from !== 'own')) (ids.some(id => T.vargaOpen(id, T.LAYERS[k].n)) ? open : sure).push(k);
    return { open, sure };
  });
  expect(nodes.open.length).toBeGreaterThan(0);
  const box = pane.locator('section.box', { has: page.locator('h3:has-text("True or mean node")') });
  await page.evaluate(k => { window.T.S.layer = k; window.T.render(); }, nodes.open[0]);
  await expect.soft(box).toContainText(`the nodes' signs in the ${nodes.open[0]} are unknown`);
  const text = await box.textContent(), changed = /changes the sign of Rahu or Ketu in (.*?)\./.exec(text)[1];
  for (const k of nodes.open) expect.soft(changed).not.toMatch(new RegExp(`\\b${k}\\b`));
  expect.soft(text).toMatch(new RegExp(`Without a birth time it cannot be said for [^.]*\\b${nodes.open[0]}\\b`));
  expect(await faults(page)).toEqual([]);
});

// Made-up dates. Each place is read on a timed chart first, so that an untimed line cannot pass by the place being empty.
test('without a birth time the joint Moons, the Mandocca count and the pada readings state their limits', async ({ page }) => {
  await openInside(page); const pane = page.locator('.pane'), note = pane.locator('.noonnote'), moonRow = pane.locator('tr[data-id=moon]').first();
  const born = (name, date, time) => importChart(page, madeUp(name, { date, time, tz: 'UTC', lat: 40, lng: 20 }));
  const set = o => page.evaluate(o => { Object.assign(window.T.S, o); window.T.render(); }, o);
  const idOf = name => page.evaluate(n => window.T.CHARTS.find(c => c.name === n).id, name);
  const card = () => page.evaluate(() => new DOMParser().parseFromString(window.T.inspectSel({ kind: 'point', id: 'moon', key: 'n:moon' }, window.T.layer()), 'text/html').body.textContent);
  const jy = async sub => { await set({ tab: 'jyotish', sel: null, layer: 'tropical' }); await openPanel(page, sub); };
  const kv = title => pane.locator('.kv > div', { has: page.locator('b', { hasText: title }) });
  const ganda = pane.locator('tr', { hasText: 'Ganda Mula' }).first(), mandocca = pane.locator('section.box', { has: page.locator('h3', { hasText: 'Mandocca' }) });
  await born('Made-up other', '1990-03-03', '14:00'); await born('Made-up other untimed', '1991-04-04', null);
  const other = await idOf('Made-up other'), otherUntimed = await idOf('Made-up other untimed');

  await born('Made-up timed', '1985-06-13', '08:30');
  await set({ tab: 'positions', layer: 'davison', partnerId: other }); await expect(moonRow).toBeVisible(); await expect(moonRow).not.toContainText('about ±');
  await set({ layer: 'composite' }); await expect(moonRow).toBeVisible(); await expect(moonRow).not.toContainText('about ±');
  await set({ tab: 'inspect', layer: 'tropical', apsides: true }); await expect(mandocca).toContainText(/in \d+ of 23 divisional vargas \(/); await expect(mandocca).not.toContainText('where both signs are known');
  await jy('chakra'); await expect(pane).toContainText(/Moon: [^,]+ pada [1-4], syllable/); await expect(pane).not.toContainText('No syllable is matched');
  await jy('kota'); await expect(kv('Kota pala')).toContainText(/pada [1-4]: /);
  await jy('doshas'); await expect(ganda).toContainText(/The Moon is in [^.]+, pada [1-4]\./); await expect(ganda).not.toContainText('At noon');

  await born('Made-up untimed', '1985-06-13', null);
  // a Davison Moon: half a day of the Moon's motion, shared between two people, for each of them without a time
  await set({ tab: 'positions', layer: 'davison', partnerId: other }); await expect.soft(moonRow).toContainText('(about ±3°)');
  await set({ partnerId: otherUntimed }); await expect.soft(moonRow).toContainText('(about ±7°)');
  await set({ layer: 'composite', partnerId: other }); await expect.soft(moonRow).toContainText('(about ±3°)'); await expect.soft(moonRow).not.toContainText('far side');
  await set({ tab: 'inspect' }); expect.soft(await card()).not.toContain('close to opposite');
  // 23 divisional charts are counted; D150 is out, an apogee changing its sign there that day, and the two share a sign in none of the other 22
  await set({ tab: 'inspect', layer: 'tropical', sel: null }); await expect.soft(mandocca).toContainText('in 0 of 22 divisional vargas where both signs are known (none).');
  await jy('chakra'); await expect.soft(pane).toContainText("No syllable is matched: it goes by the star's pada, which needs the birth time."); await expect.soft(pane).not.toContainText(/Moon: [^,]+ pada [1-4], syllable/);
  await jy('kota'); await expect.soft(kv('Kota pala').locator('span')).toHaveText("not known: it goes by the star's pada");
  await jy('doshas'); await expect.soft(ganda).toContainText('Depending on the birth time, the Moon is in Revati or Ashwini. Among the six: all of them.'); await expect.soft(ganda).not.toContainText(/pada [1-4]/);

  // noon Moons 175° apart or less, which the unknown hour can carry past opposition
  await born('Made-up untimed opposite', '1984-10-26', null);
  await set({ tab: 'inspect', layer: 'composite', partnerId: other, sel: null });
  expect.soft(await card()).toContain('The two Moons were close to opposite that day, so without the birth time this midpoint could stand on the other side of the wheel.');
  await set({ tab: 'positions' }); await expect.soft(moonRow).toContainText(/\(about ±\d°, or the far side\)/);

  // no chart makes the warning fail by itself, so a fault is planted in a setting that it reads and Positions does not
  await set({ layer: 'tropical' }); await expect(note).toContainText('No birth time.');
  await page.evaluate(() => { const T = window.T, was = T.V5.karakas; Object.defineProperty(T.V5, 'karakas', { configurable: true, enumerable: true, get() { throw new Error('made-up fault'); } }); try { T.render(); } finally { Object.defineProperty(T.V5, 'karakas', { configurable: true, enumerable: true, writable: true, value: was }); } });
  await expect.soft(note).toHaveText('The note about missing birth times could not be worked out.'); await expect.soft(moonRow).toBeVisible();
  expect(await faults(page)).toEqual([]);
});

// Made-up dates, one for each thing an unknown birth time can do to the Ganda Mula row: the stars, and Jupiter's aspect over the day
test('without a birth time Ganda Mula gives only the verdict that holds all day', async ({ page }) => {
  await openInside(page); const row = page.locator('.pane tr', { hasText: 'Ganda Mula' }).first(), verdict = row.locator('td').first().locator('.pill').last(), why = row.locator('td').nth(2), met = row.locator('td').nth(3);
  const open = async (name, date) => { await importChart(page, madeUp(name, { date, time: null, tz: 'UTC', lat: 40, lng: 20 })); await page.evaluate(() => { Object.assign(window.T.S, { tab: 'jyotish', sel: null, layer: 'tropical' }); window.T.render(); }); await openPanel(page, 'doshas'); };
  const depends = 'Whether Jupiter aspects the Moon depends on the birth time.';

  await open('Made-up one star among the six', '1984-01-12');
  await expect.soft(verdict).toHaveText('not determined'); await expect.soft(why).toHaveText('Depending on the birth time, the Moon is in Ashwini or Bharani. Among the six: Ashwini.'); await expect.soft(met).toHaveText('—');

  await open('Made-up junction, aspect for part of the day', '1984-01-11');
  await expect.soft(verdict).toHaveText('present'); await expect.soft(why).toContainText('Among the six: all of them.'); await expect.soft(why).toContainText(depends); await expect.soft(met).toHaveText('—');

  await open('Made-up junction, no aspect', '1984-01-01');
  await expect.soft(verdict).toHaveText('present'); await expect.soft(why).not.toContainText(depends); await expect.soft(met).toHaveText('—');

  await open('Made-up aspect all day', '1984-02-08');
  await expect.soft(verdict).toHaveText('present, with an exception'); await expect.soft(why).toHaveText('At noon the Moon is in Ashwini.'); await expect.soft(met).toHaveText('Jupiter aspects the Moon.');

  await open('Made-up neither star', '1984-01-03');
  await expect.soft(verdict).toHaveText('not present'); await expect.soft(why).toContainText('Among the six: none.');

  // the South Node is with the Sun all day here, and Saturn for part of it: both are said
  await open('Made-up second joiner for part of the day', '1950-09-20');
  await expect.soft(page.locator('.pane tr', { hasText: 'Pitru' }).first().locator('td').nth(2)).toContainText('The Sun is with South Node (True), and depending on the birth time also with Saturn.');
  expect(await faults(page)).toEqual([]);
});

// Made-up date, with the date on show held still so that the same rows are current on every run
test('gold rows say current or next in words, legibly in both themes, and an untimed mahadasha line has no link', async ({ page }) => {
  await openInside(page); const showDate = day => page.evaluate(d => { window.T.S.date = new Date(d + 'T12:00:00Z'); window.T.render(); }, day); // held still, on any day this runs
  await importChart(page, madeUp('Made-up rows', { date: '1985-06-13', time: '08:30', tz: 'UTC', lat: 40, lng: 20 })); await showDate('2014-06-01');
  const bare = rows => rows.evaluateAll(all => all.filter(r => !/\b(current|next)\b/.test(r.cells[0].textContent)).map(r => r.textContent));
  const rows = page.locator('.pane tr.cur:not([aria-current])'); // left out: rows that say it with aria-current instead, as the lunar returns do
  const look = async (word, where) => {
    await expect(rows.first(), where).toContainText(word); expect(await bare(rows), where).toEqual([]);
    for (const theme of ['dark', 'light']) { await page.evaluate(t => document.documentElement.setAttribute('data-theme', t), theme); expect((await lowText(page)).low, `${where}, ${theme}`).toEqual([]); }
  };
  await page.locator('.tabs [data-tab=pro]').click();
  for (const [sub, word] of [['returns', 'current'], ['primary', 'next']]) { await page.locator(`[data-pro="sub:${sub}"]`).click(); await look(word, sub); }
  await page.evaluate(() => { Object.assign(window.T.S, { tab: 'western', sel: null }); window.T.V5.wxSub = 'wxhuber'; window.T.render(); }); await look('next', 'Age point');
  await page.evaluate(() => { Object.assign(window.T.S, { tab: 'yours', ysub: 'bmclock' }); window.T.render(); }); await look('next', 'Black Moon clock');

  await importChart(page, madeUp('Made-up rows untimed', { date: '1984-02-08', time: null, tz: 'UTC', lat: 40, lng: 20 })); await showDate('1998-06-01'); // Venus from either end of the day
  await page.locator('.tabs [data-tab=summary]').click();
  const line = page.locator('[data-outrule=period]'); await expect(line).toContainText('Venus mahadasha');
  await expect(line).toContainText('Its dates need the birth time.'); await expect(line.locator('button')).toHaveCount(0);
  expect(await faults(page)).toEqual([]);
});

// Made-up dates: one for each thing an unknown birth time does to the Kuja and Kala Sarpa rows
test('without a birth time Kuja and Kala Sarpa give only the verdict that holds all day', async ({ page }) => {
  await openInside(page); const pane = page.locator('.pane'), row = text => { const r = pane.locator('tr', { hasText: text }).first(); return { verdict: r.locator('td').first().locator('.pill').last(), why: r.locator('td').nth(2), met: r.locator('td').nth(3) }; };
  const open = async (date, time = null) => { await importChart(page, madeUp(`Made-up ${date} ${time || 'untimed'}`, { date, time, tz: 'UTC', lat: 40, lng: 20 })); await page.evaluate(() => { Object.assign(window.T.S, { tab: 'jyotish', sel: null, layer: 'tropical' }); window.T.render(); }); await openPanel(page, 'doshas'); };
  const moonKuja = row('from Moon'), kala = row('Kala Sarpa');

  await open('1980-01-03');
  await expect.soft(moonKuja.verdict).toHaveText('not determined'); await expect.soft(moonKuja.why).toHaveText('Depending on the birth time, Mars is in the 3rd or 2nd.'); await expect.soft(moonKuja.met).toHaveText('—');

  await open('1980-02-16'); // the Moon changes sign, and Mars counts from either
  await expect.soft(moonKuja.verdict).toContainText('present'); await expect.soft(moonKuja.why).toHaveText('Depending on the birth time, Mars is in the 8th or 7th.');

  await open('1980-01-06');
  await expect.soft(kala.verdict).toHaveText('not determined'); await expect.soft(kala.why).toHaveText('Whether all seven are on one side depends on the birth time.');

  await open('1980-01-03', '12:00');
  await expect.soft(moonKuja.verdict).not.toHaveText('not determined'); await expect.soft(moonKuja.why).toHaveText(/^Mars is in the \d+(st|nd|rd|th)\.$/);
  await expect.soft(kala.verdict).toHaveText('not present'); await expect.soft(kala.why).toHaveText(/ stands? on the other side\.$/);

  // made-up dates: the Sun joins Saturn on the first, and Saturn and Rahu share a sign for part of the second
  await open('1970-04-13'); await expect.soft(row('Pitru').verdict).toHaveText('not determined'); await expect.soft(row('Pitru').why).toHaveText('Whether the Sun is with one of the three depends on the birth time.');
  await open('1978-12-01'); await expect.soft(row('Shrapit').verdict).toHaveText('not determined'); await expect.soft(row('Shrapit').why).toHaveText('Whether Saturn and Rahu share a sign depends on the birth time.');
  await open('1970-04-13', '12:00'); await expect.soft(row('Pitru').verdict).not.toHaveText('not determined');
  const pitru = row('Pitru'), shrapit = row('Shrapit'), varies = 'Whether an exception applies depends on the birth time.';
  await open('1933-02-12'); await expect.soft(pitru.why).toHaveText(/^Depending on the birth time, the Sun is with [^,]+ or [^,]+\./); // one graha in the morning, another at night
  await open('1933-01-22'); await expect.soft(pitru.why).toContainText(varies); await expect.soft(pitru.met).toHaveText('—');
  await open('1946-04-08'); await expect.soft(shrapit.why).toContainText(varies); await expect.soft(shrapit.met).toHaveText('—');
  await open('1933-11-29'); await expect.soft(shrapit.met).toHaveText('Jupiter aspects them.');

  await open('1960-04-22'); // made-up date: the Moon crosses the line and the side most stand on changes, so no one graha is out all day
  await expect.soft(kala.verdict).toHaveText('not present'); await expect.soft(kala.why).toHaveText('At no hour are all seven on one side.');

  // made-up date: Venus keeps Mars in a Kuja house all day, and the exception holds for part of it only
  await open('1976-08-14'); const venus = row('from Venus');
  await expect.soft(venus.verdict).toHaveText('present'); await expect.soft(venus.why).toContainText('Whether an exception applies depends on the birth time.'); await expect.soft(venus.met).toHaveText('—');

  // the same rule where two charts are compared
  const idOf = tail => page.evaluate(t => window.T.CHARTS.find(c => c.name === `Made-up 1980-01-03 ${t}`).id, tail), id = await idOf('12:00');
  await page.locator('#chartsel').selectOption(await idOf('untimed'));
  await page.evaluate(id => { window.T.S.partnerId = id; window.T.pinOpen('synastry#Kuja'); window.T.render(); }, id);
  await expect.soft(pane).toContainText('Mars is 3rd or 2nd from Moon, 8th from Venus, depending on the birth time.'); await expect.soft(pane).toContainText('Both charts have it'); // Venus settles it
  await open('1980-02-07'); await page.evaluate(id => { window.T.S.partnerId = id; window.T.pinOpen('synastry#Kuja'); window.T.render(); }, id);
  await expect.soft(pane).toContainText('Whether a chart has it depends on the birth time.');
  expect(await faults(page)).toEqual([]);
});

// Made-up date: a progressed or directed contact of an untimed chart is dated by the month, in the row and on its button
test('without a birth time solar arc and progressed contacts are dated by month, on the buttons too', async ({ page }) => {
  await openInside(page);
  const read = how => page.evaluate(how => { const T = window.T; Object.assign(T.V5, { wxHow: how, wxSpan: '120', wxSky: false }); const doc = new DOMParser().parseFromString(T.WX_PANE.wxdates(), 'text/html'), rows = [...doc.querySelectorAll('button[data-when]')]; return { when: rows.map(b => b.closest('td').querySelector('.mono').textContent), label: rows.map(b => b.getAttribute('aria-label')), heads: [...doc.querySelectorAll('h4')].map(h => h.textContent).join(' | '), moon: [...doc.querySelectorAll('tr')].filter(r => /natal (the )?Moon|Solar arc (the )?Moon/.test(r.textContent)).length, note: /the natal Moon[^.]*left out/.test(doc.body.textContent) }; }, how);
  const born = time => importChart(page, madeUp(`Made-up dates ${time || 'untimed'}`, { date: '1985-06-13', time, tz: 'UTC', lat: 40, lng: 20 }));
  await born(null); await page.evaluate(() => { window.T.S.date = new Date('2014-06-01T12:00:00Z'); window.T.render(); });
  for (const how of ['arc', 'prog']) {
    const r = await read(how); expect(r.when.length, how).toBeGreaterThan(0);
    for (const t of r.when) expect.soft(t, how).toMatch(/^about [A-Z][a-z]{2} \d{4}$/);
    for (const t of r.label) expect.soft(t, how).toMatch(/^Show on wheel: about [A-Z][a-z]{2} \d{4}$/);
    expect.soft(r.heads, how).toMatch(/Dates, [A-Z][a-z]{2} \d+, \d{4} to /); expect.soft(r.heads, how).not.toContain('Exact dates'); expect.soft(r.moon, how).toBe(0); expect.soft(r.note, how).toBe(true);
  }
  const sky = await read('transit'); expect.soft(sky.label[0]).toMatch(/^Show on wheel: [A-Z][a-z]{2} \d+, \d{4}$/); expect.soft(sky.heads).toMatch(/Exact dates, [A-Z]/); expect.soft(sky.moon).toBe(0);
  await born('08:30');
  const timed = await read('arc'); expect.soft(timed.label[0]).toMatch(/^Show on wheel: [A-Z][a-z]{2} \d+, \d{4}$/); expect.soft(timed.heads).toContain('Exact dates');
  const all = await read('all'); expect.soft(all.moon).toBeGreaterThan(0); expect.soft(all.note).toBe(false); // with a birth time the Moon is back
});

// Made-up dates. The timed chart is the control: the same panels do find the natal Moon when the birth time is known.
const PANES = ['almanac', 'arc', 'converse', 'tertiary', 'blackMoon', 'portrait', 'eclipses', 'oneDegree'];
for (const time of ['12:00', null]) test(time ? 'with a birth time the clocks, the almanac and the one-degree list find the natal Moon' : 'without a birth time no clock, almanac line or one-degree row touches the natal Moon', async ({ page }) => {
  await openInside(page);
  const born = time => importChart(page, madeUp(`Made-up clocks ${time || 'untimed'}`, { date: '1985-06-13', time, tz: 'UTC', lat: 40, lng: 20 }));
  const count = () => page.evaluate(() => {
    const T = window.T, parse = h => new DOMParser().parseFromString(h, 'text/html'), cells = (d, i) => [...d.querySelectorAll('tbody tr')].map(r => r.cells[i] ? r.cells[i].textContent : ''), n = {}, note = {}, under = (d, title) => [...d.querySelectorAll('h4')].find(h => h.textContent.startsWith(title)).nextElementSibling;
    const add = (k, h, hits) => { const d = parse(h); n[k] = (n[k] || 0) + hits(d); note[k] = /Contacts with the natal Moon[^.]*left out/.test(d.body.textContent); };
    for (let y = 2000; y < 2024; y++) {
      T.S.date = new Date(Date.UTC(y, y % 12, 1, 12)); T.clearCache();
      Object.assign(T.V5, { almSpan: 'y', almShow: 'all', almOff: 0, wxHow: 'all', wxSpan: '1', wxSky: false, wxPort: 'sun' });
      add('almanac', T.almanacBox(), d => (d.body.textContent.match(/birth (the )?Moon/g) || []).length);
      // the lunar arc's natal targets: the last name of each row of the next twelve months, and the contacts column
      add('arc', T.WX_PANE.wxarc(), d => { const [points, year] = d.querySelectorAll('table'); return cells(points, 3).filter(t => /(?<!Black )Moon/.test(t)).length + [...year.querySelectorAll('tbody tr')].filter(r => { const s = r.cells[1].querySelectorAll('strong'); return s.length > 1 && /(?<!Black )Moon/.test(s[s.length - 1].textContent); }).length; });
      add('converse', T.WX_PANE.wxconv(), d => cells(d, 2).filter(t => /(?<!Black )Moon/.test(t)).length);
      add('tertiary', T.WX_PANE.wxprog(), d => cells(d, 2).filter(t => /(?<!Black )Moon/.test(t)).length);
      add('blackMoon', T.bmClockPane(), d => cells(under(d, 'The next one'), 2).filter(t => /(?<!Black )Moon/.test(t)).length);
      for (const id of ['venus', 'mars', 'jupiter', 'saturn']) { T.V5.wxPort = id; add('portrait', T.WX_PANE.wxport(), d => cells(d, 2).filter(t => /(?<!Black )Moon/.test(t)).length); }
      Object.assign(T.TM, { ecFrom: y, ecYears: 10, ecOrb: 5, ecPlanets: 1, ecAll: 0 }); add('eclipses', T.eclipsePane(), d => cells(d, 3).filter(t => /(?<!Black )Moon/.test(t)).length);
      const one = under(parse(T.WX_PANE.wxdates()), 'Within one degree'); n.oneDegree = (n.oneDegree || 0) + (one.textContent.match(/natal (the )?Moon/g) || []).length;
    }
    return { n, note };
  });
  await born(time); const { n, note } = await count();
  for (const k of PANES) expect.soft([k, n[k] > 0]).toEqual([k, !!time]);
  for (const k of PANES.filter(k => k !== 'oneDegree')) expect.soft([k, note[k]]).toEqual([k, !time]);
  expect(await faults(page)).toEqual([]);
});

test('without a birth time the Pro tools and the portrait leave the natal Moon out', async ({ page }) => {
  await openInside(page);
  const born = time => importChart(page, madeUp(`Made-up tools ${time || 'untimed'}`, { date: '1985-06-13', time, tz: 'UTC', lat: 40, lng: 20 }));
  await born(null);
  // the sorted midpoint list, the dial's chips and the harmonic wheel list every point: the natal Moon is one only with a birth time
  const pane = page.locator('.pane');
  const inTools = async () => {
    await page.locator('.tabs [data-tab=pro]').click(); const got = [];
    for (const [sub, sel] of [['mid', '.dial90 li'], ['dial', '[data-pro^="ptr:"]'], ['harm', 'svg.jysvg title']]) {
      await page.locator(`[data-pro="sub:${sub}"]`).click(); await expect(pane.locator(sel).first()).toBeAttached();
      const points = await pane.locator(sel).evaluateAll(a => a.map(e => e.getAttribute('title') || e.textContent));
      got.push([sub, points.some(t => /Moon|☽/.test(t)), (await pane.textContent()).includes('the Moon and the angles are left out')]);
    }
    return got;
  };
  expect.soft(await inTools(), 'untimed').toEqual([['mid', false, true], ['dial', false, true], ['harm', false, true]]);
  // the portrait opens on Mercury, and the Moon's is not cast
  const portrait = () => page.evaluate(() => [undefined, 'moon'].map(id => { window.T.V5.wxPort = id; const d = new DOMParser().parseFromString(window.T.WX_PANE.wxport(), 'text/html'); return [d.querySelector('[data-v5^="wxPort:"].on').dataset.v5, !!d.querySelector('table'), /Moon needs the birth time/.test(d.body.textContent)]; }));
  expect.soft(await portrait(), 'untimed portrait').toEqual([['wxPort:mercury', true, false], ['wxPort:moon', false, true]]);
  await born('12:01'); expect.soft(await inTools(), 'timed').toEqual([['mid', true, false], ['dial', true, false], ['harm', true, false]]);
  expect.soft(await portrait(), 'timed portrait').toEqual([['wxPort:moon', true, false], ['wxPort:moon', true, false]]);
  // 'moon' was once saved as the default, so a saved one is read back as no choice
  await page.evaluate(() => localStorage.setItem('natal-orrery.v5', JSON.stringify({ wxPort: 'moon', wxProg: 'minor' })));
  await page.reload();
  expect.soft(await page.evaluate(() => [window.T.V5.wxProg, window.T.V5.wxPort]), 'a saved moon default').toEqual(['minor', '']);
  expect(await faults(page)).toEqual([]);
});

// Made-up dates: an exception that holds all day, by one thing and by different things at different hours
test('without a birth time a Kuja exception that holds all day says when its reason depends on the hour', async ({ page }) => {
  await openInside(page);
  const venusOrMoon = async (date, where) => {
    await importChart(page, madeUp(`Made-up ${date} untimed`, { date, time: null, tz: 'UTC', lat: 40, lng: 20 }));
    return page.evaluate(w => window.T.doshaList().find(x => x.name.startsWith('Kuja') && x.where === w), where);
  };
  const one = await venusOrMoon('1971-05-14', 'from Moon');
  expect.soft(one.st).toBe('cancelled'); expect.soft(one.why).not.toContain('Which exception applies');
  const part = await venusOrMoon('1967-09-14', 'from Venus'); // one thing lifts it all day and another for part of it: only the first is named
  expect.soft(part.st).toBe('cancelled'); expect.soft(part.ex).toEqual(['Mars is in its own sign']); expect.soft(part.why).not.toContain('Which exception applies');
  const varies = await venusOrMoon('1960-02-14', 'from Venus');
  expect.soft(varies.st).toBe('cancelled'); expect.soft(varies.why).toContain('Which exception applies depends on the birth time.');
  expect(await faults(page)).toEqual([]);
});

// Made-up date: the natal Moon is left out of the Lunar arc's targets, and the Moon of the arc still comes to other points, by month
test('without a birth time the Lunar arc dates its own Moon by month and says how far out that can be', async ({ page }) => {
  await openInside(page);
  await importChart(page, madeUp('Made-up arc untimed', { date: '1985-06-13', time: null, tz: 'UTC', lat: 40, lng: 20 }));
  const r = await page.evaluate(() => {
    const T = window.T, moves = [];
    let text = '';
    for (let y = 2000; y < 2012; y++) {
      T.S.date = new Date(Date.UTC(y, 0, 1, 12)); T.clearCache();
      const d = new DOMParser().parseFromString(T.WX_PANE.wxarc(), 'text/html'); text = d.body.textContent;
      for (const tr of d.querySelectorAll('table')[1].querySelectorAll('tbody tr')) if (/^Moon/.test(tr.cells[1].querySelector('strong')?.textContent)) moves.push(tr.cells[0].textContent);
    }
    return { moves, text };
  });
  expect(r.moves.length).toBeGreaterThan(0);
  for (const when of r.moves) expect.soft(when).toMatch(/^about [A-Z][a-z]{2} \d{4}/);
  expect.soft(r.text).toContain('one where the Moon of the arc comes to a point by half a year');
  expect(await faults(page)).toEqual([]);
});

// Made-up date. Without a birth time a moving Moon is as far out as the natal one, so it gets no within-1° cell. The timed chart is the control.
test('without a birth time no within-one-degree cell is read from a moving Moon', async ({ page }) => {
  await openInside(page);
  const born = time => importChart(page, madeUp(`Made-up movers ${time || 'untimed'}`, { date: '1985-06-13', time, tz: 'UTC', lat: 40, lng: 20 }));
  const read = () => page.evaluate(() => {
    const T = window.T, parse = h => new DOMParser().parseFromString(h, 'text/html'), cells = {};
    const moonRow = (k, t, i) => { for (const r of t.querySelectorAll('tbody tr')) if (r.cells[0].textContent.replace(/℞/, '').trim() === 'Moon') { const s = r.cells[i].textContent.trim(), out = /left out/.test(s); (cells[k] ??= new Set()).add(out); if (!out && s !== 'none' && i > 1) contacts++; } };
    const under = (d, title) => [...d.querySelectorAll('h4')].find(h => h.textContent.startsWith(title)).nextElementSibling;
    let progressed = 0, contacts = 0;
    for (let y = 2000; y < 2024; y++) {
      T.S.date = new Date(Date.UTC(y, y % 12, 1, 12)); T.clearCache();
      Object.assign(T.V5, { wxHow: 'all', wxSpan: '1', wxSky: false, wxPort: 'venus' });
      moonRow('arc', parse(T.WX_PANE.wxarc()).querySelector('table'), 3);
      moonRow('converse', parse(T.WX_PANE.wxconv()).querySelector('table'), 2);
      moonRow('tertiary', parse(T.WX_PANE.wxprog()).querySelector('table'), 2);
      moonRow('blackMoon', under(parse(T.bmClockPane()), 'The next one'), 2);
      moonRow('portrait', parse(T.WX_PANE.wxport()).querySelector('table'), 2);
      moonRow('portraitPlace', parse(T.WX_PANE.wxport()).querySelector('table'), 1);
      progressed += (under(parse(T.WX_PANE.wxdates()), 'Within one degree').textContent.match(/Progressed (the )?Moon/g) || []).length;
    }
    return { cells: Object.fromEntries(Object.entries(cells).map(([k, v]) => [k, [...v]])), progressed, contacts };
  });
  const all = v => ({ arc: [v], converse: [v], tertiary: [v], blackMoon: [v], portrait: [v], portraitPlace: [v] });
  await born('12:00'); const timed = await read(); expect.soft(timed.cells).toEqual(all(false)); expect.soft(timed.progressed).toBeGreaterThan(0); expect.soft(timed.contacts).toBeGreaterThan(0);
  await born(null); const untimed = await read(); expect.soft(untimed.cells).toEqual(all(true)); expect.soft(untimed.progressed).toBe(0);
  expect(await faults(page)).toEqual([]);
});

// Made-up date: Kaali is the one body of the file whose navamsha changes during that day
test('without a birth time an asteroid near a navamsha edge names neither its pada nor its navamsha', async ({ page }) => {
  await openInside(page);
  const born = time => importChart(page, madeUp(`Made-up asteroid ${time || 'untimed'}`, { date: '2001-09-02', time, tz: 'UTC', lat: 40, lng: 20 }));
  const show = state => page.evaluate(s => { Object.assign(window.T.S, { sel: null, ...s }); window.T.render(); }, state), pane = page.locator('.pane');
  const table = async () => { await page.evaluate(() => { window.T.PRO.sub = 'ast'; }); await show({ tab: 'pro' }); };
  const cells = name => pane.locator('table').first().locator('tbody tr', { hasText: name }).locator('td');
  const card = name => pane.locator('.kv div', { has: page.locator('b', { hasText: name }) }).locator('span').first();
  await born(null); await table(); await page.locator('input[data-astfile]').setInputFiles(ASTEROIDS); await expect(pane).toContainText('1181 Lilith');
  await expect.soft(cells('Kaali').nth(3)).toContainText('(pada unknown)'); await expect.soft(cells('Kaali').nth(4)).toHaveText('unknown');
  await expect.soft(cells('Chiron').nth(3)).toHaveText(/ [1-4]$/); await expect.soft(cells('Chiron').nth(4)).not.toHaveText('unknown');
  await show({ tab: 'inspect', sel: { kind: 'point', id: 'kaali', key: 'n:kaali' } }); await expect.soft(card('Nakshatra')).toContainText('(pada unknown)'); await expect.soft(card('Navamsha')).toHaveText('unknown');
  await show({ tab: 'inspect', sel: { kind: 'point', id: 'chiron', key: 'n:chiron' } }); await expect.soft(card('Nakshatra')).toHaveText(/ [1-4]$/); await expect.soft(card('Navamsha')).not.toHaveText('unknown');
  await born('12:00'); await table(); await expect.soft(cells('Kaali').nth(3)).toHaveText(/ [1-4]$/); await expect.soft(cells('Kaali').nth(4)).not.toHaveText('unknown');
});

test('a fault in the note about missing birth times leaves the panel up and says so', async ({ page }) => {
  await openInside(page);
  await importChart(page, madeUp('Made-up broken note', { date: '1985-06-13', time: null, tz: 'UTC', lat: 40, lng: 20 }));
  await page.locator('.tabs [data-tab=positions]').click();
  await expect(page.locator('.pane .noonnote')).toContainText('No birth time.');
  const logged = []; page.on('console', m => { if (m.type() === 'error') logged.push(m.text()); });
  await page.evaluate(() => { window.T.breakNoonNotes(); window.T.render(); });
  await expect(page.locator('.pane .noonnote')).toHaveText('The note about missing birth times could not be worked out.');
  await expect(page.locator('.pane table').first()).toContainText('Moon');
  expect(logged.join(' ')).toContain('made-up fault');
});
