// Saved charts: nothing is lost quietly. Every chart here is made up.
import { readFile } from 'node:fs/promises';
import { test, expect, openChart, openCtl, otherTab, knownVisitor, PAGE, faults, lowContrast, isPhone, EXAMPLE } from './helpers.mjs';
const once = ti => test.skip(ti.project.name !== 'desktop', 'no layout here: one size is enough');
const EX = 'Example (made-up data)';
const madeUp = (name, more) => ({ format: 'orrery-chart', version: 2, name, birth: { date: '1999-09-09', time: '09:09', tz: 'UTC', lat: 10, lng: 10 }, ...more });
const fileOf = chart => ({ name: 'made-up.orrery.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(chart)) });
const importChart = async (page, chart) => { await page.locator('#impfile').setInputFiles(fileOf(chart)); await expect(page.locator('.msgbar')).toContainText(`Imported "${chart.name}"`); };
const stored = page => page.evaluate(() => JSON.parse(localStorage.getItem('natal-orrery.charts') || '[]'));
const names = async page => (await stored(page)).map(c => c.name);
const notesOf = async (page, name) => (await stored(page)).find(c => c.name === name).notes;
// what another tab would have written, done from this tab: the browser tells a tab only about the writes of other tabs, so this tab's list stays as it was
const elsewhere = (page, edit) => page.evaluate(src => { const list = JSON.parse(localStorage.getItem('natal-orrery.charts')); localStorage.setItem('natal-orrery.charts', JSON.stringify(new Function('list', 'return (' + src + ')(list)')(list) || list)); }, edit.toString());
const options = page => page.locator('#chartsel option');
const pick = async (page, name) => page.locator('#chartsel').selectOption((await stored(page)).find(c => c.name === name).id);
const openNotes = async page => { await page.locator('#menubtn').click(); await page.locator('#menu [data-act=notes]').click(); await expect(page.locator('#nt-overview')).toBeVisible(); };
const saveNotes = async page => { await page.locator('[data-act=notes-save]').click(); await expect(page.locator('.msgbar')).toContainText('Saved notes'); };
const remove = async page => { await page.locator('#menubtn').click(); await page.locator('#menu [data-act=delete]').click(); await page.locator('[data-act=delete-yes]').click(); };

test('a save makes only its own change: a chart, a note and a removal saved elsewhere since are kept', async ({ page }, ti) => {
  once(ti); await openChart(page); await importChart(page, madeUp('Made-up second'));
  await elsewhere(page, list => { list.push({ id: 'third', name: 'Made-up third', date: '1999-09-09', time: '09:09', tz: 'UTC', lat: 10, lng: 10 }); list[0].notes = { overview: 'Made-up note from the other tab' }; });
  await openNotes(page); await page.locator('#nt-sealed').fill('A made-up sealed line'); await saveNotes(page);
  expect(await names(page), 'a note saved here keeps the chart added elsewhere').toEqual([EX, 'Made-up second', 'Made-up third']);
  expect(await notesOf(page, EX)).toEqual({ overview: 'Made-up note from the other tab' }); expect(await notesOf(page, 'Made-up second')).toEqual({ sealed: 'A made-up sealed line' });
  await expect(options(page), 'the list on screen has it too').toHaveCount(3);
  await elsewhere(page, list => { list.push({ id: 'fourth', name: 'Made-up fourth', date: '1999-09-09', time: '09:09', tz: 'UTC', lat: 10, lng: 10 }); });
  await pick(page, 'Made-up third'); await expect(page.locator('#chartsel')).toHaveValue('third');
  expect(await names(page), 'picking a chart writes no list').toEqual([EX, 'Made-up second', 'Made-up third', 'Made-up fourth']);
  // removed elsewhere, and this tab saves a note on another chart: the removed chart stays removed
  await pick(page, EX); await elsewhere(page, list => list.filter(c => c.id !== 'third'));
  await openNotes(page); await page.locator('#nt-layer').fill('A made-up layer note');
  await elsewhere(page, list => { list[0].notes.sealed = 'Sealed in the other tab'; }); // the same chart, another note, while this editor is open
  await saveNotes(page);
  expect(await names(page), 'a chart removed elsewhere is not brought back').toEqual([EX, 'Made-up second', 'Made-up fourth']);
  expect(await notesOf(page, EX), 'each note is saved on its own').toEqual({ overview: 'Made-up note from the other tab', tropical: 'A made-up layer note', sealed: 'Sealed in the other tab' });
  await page.reload(); await expect(options(page)).toHaveCount(3); await expect(page.locator('#chartsel')).toHaveValue((await stored(page))[0].id);
});

test('a second tab shows what the first saves, without throwing away a note or a form being typed', async ({ page }, ti) => {
  once(ti); await openChart(page); const b = await otherTab(page); await expect(options(b)).toHaveCount(1);
  await openNotes(b); await b.locator('#nt-overview').fill('A half-typed made-up note');
  await importChart(page, madeUp('Made-up second')); await expect.poll(() => names(b)).toHaveLength(2);
  await expect(b.locator('#nt-overview'), 'the note being typed is still there').toHaveValue('A half-typed made-up note');
  await saveNotes(b); await expect(options(b)).toHaveCount(2); expect(await notesOf(b, EX)).toMatchObject({ overview: 'A half-typed made-up note', sun: /point id/ }); expect(await names(b)).toEqual([EX, 'Made-up second']);
  await importChart(page, madeUp('Made-up third')); await expect(options(b), 'a tab where nobody is typing shows the new chart at once').toHaveCount(3);
  await b.locator('[data-act=new]').click(); await b.locator('#f-name').fill('Made-up typed name');
  await remove(page); await expect(options(page)).toHaveCount(2); // the third chart, open in the first tab
  await expect(b.locator('#f-name'), 'the form being typed is still there').toHaveValue('Made-up typed name');
  await b.locator('[data-act=cancel]').click(); await expect(options(b)).toHaveCount(2);
  // the chart open in the second tab is removed in the first
  await pick(b, 'Made-up second'); await pick(page, 'Made-up second'); await remove(page);
  await expect(b.locator('.msgbar')).toContainText('was removed in another tab'); await expect(options(b)).toHaveCount(1); await expect(b.locator('.brand p')).toContainText(EX);
  // ...and removed while its note is being typed: saving the note puts the chart back, and says so
  await openNotes(b); await b.locator('#nt-sealed').fill('A made-up line typed during the removal');
  await remove(page); await expect(page.locator('#chartform')).toBeVisible(); expect(await names(b)).toEqual([]);
  await b.locator('[data-act=notes-save]').click(); await expect(b.locator('.msgbar')).toContainText('saving here put it back');
  expect(await notesOf(b, EX)).toMatchObject({ overview: 'A half-typed made-up note', sealed: 'A made-up line typed during the removal', sun: /point id/ });
  await expect(options(page), 'the first tab, at its empty form, opens the chart').toHaveCount(1); expect(b.errs, 'uncaught script errors in the second tab').toEqual([]);
});

// The browser refuses every write to a key that `keys` matches, as it does when its storage is full or blocked. null: it takes them all again.
const refuse = (page, keys) => page.evaluate(src => {
  if (!window.realSet) { window.realSet = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (window.refused && window.refused.test(k)) throw new DOMException('The quota has been exceeded.', 'QuotaExceededError'); return window.realSet.call(this, k, v); }; }
  window.refused = src && new RegExp(src);
}, keys && keys.source);
const fail = page => page.locator('.savefail');
const bothThemes = async (page, scope) => { for (const theme of ['light', 'dark']) { await page.evaluate(t => { document.documentElement.dataset.theme = t; }, theme); expect(await lowContrast(page, scope), theme).toEqual([]); } };

test('a save the browser refuses says so in words, and goes on saying so until a save works', async ({ page }) => {
  await openChart(page); await refuse(page, /charts$/);
  await openNotes(page); await page.locator('#nt-overview').fill('A made-up note the browser will not take'); await page.locator('[data-act=notes-save]').click();
  await expect(fail(page)).toContainText(`Your notes on "${EX}" were NOT saved in this browser.`); await expect(fail(page)).toContainText('Export the chart now'); await expect(fail(page)).toHaveAttribute('role', 'alert');
  await expect(page.locator('.msgbar'), 'no "Saved" after a refused save').toHaveCount(0); expect((await notesOf(page, EX)).overview).not.toContain('will not take');
  expect(await faults(page)).toEqual([]); await bothThemes(page, '.savefail, .savefail b, .savefail button');
  await page.locator('.tabs [data-tab=positions]').click(); await expect(fail(page), 'it stays through other clicks').toBeVisible(); await expect(fail(page), 'and is not read out again').toHaveAttribute('role', 'group');
  await page.locator('#impfile').setInputFiles(fileOf(madeUp('Made-up refused'))); await expect(fail(page)).toContainText('Your last 2 changes were NOT saved in this browser.'); await expect(fail(page)).toHaveAttribute('role', 'alert');
  await expect(page.locator('.msgbar'), 'no "Imported" after a refused save').toHaveCount(0); await expect(options(page), 'the chart stays on screen, to be exported').toHaveCount(2); expect(await names(page)).toEqual([EX]);
  const [file] = await Promise.all([page.waitForEvent('download'), fail(page).locator('[data-act=export-full]').click()]); expect(file.suggestedFilename()).toBe('made-up-refused.orrery.json'); await expect(fail(page)).toBeVisible();
  await fail(page).locator('[data-act=save-again]').click(); await expect(fail(page), 'a second refusal is read out again').toHaveAttribute('role', 'alert'); await expect(page.locator('#saveagain')).toBeFocused();
  await refuse(page, null); await fail(page).locator('[data-act=save-again]').click(); await expect(fail(page)).toHaveCount(0); await expect(page.locator('.msgbar')).toContainText('Saved. Everything you see here is now kept in this browser.');
  expect(await names(page)).toEqual([EX, 'Made-up refused']); expect((await notesOf(page, EX)).overview).toBe('A made-up note the browser will not take');
  await page.reload(); await expect(options(page)).toHaveCount(2);
});

test('a chart with long notes and many notes comes back from its own export', async ({ page }, ti) => {
  once(ti); await openChart(page);
  // past the old limits: a note over 20,000 characters, over 500 notes, and over 1 MB of file, in letters of more than one byte
  await elsewhere(page, list => { const n = { overview: 'אבג '.repeat(8000) }; for (let i = 0; i < 600; i++) n['madeup' + i] = 'אבג '.repeat(300); list[0].notes = n; });
  await page.reload(); const was = await notesOf(page, EX);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export Full', exact: true }).click()]);
  const buffer = await readFile(await dl.path()); expect(buffer.length).toBeGreaterThan(1024 * 1024);
  await remove(page); await page.locator('#impfile').setInputFiles({ name: 'made-up.orrery.json', mimeType: 'application/json', buffer });
  await expect(page.locator('.msgbar')).toContainText('Imported'); expect(await notesOf(page, EX)).toEqual(was);
});

test('pasted JSON over 20 MB is refused, as a file of that size is', async ({ page }, ti) => {
  once(ti); await knownVisitor(page); await page.goto(PAGE);
  await page.locator('#chartform [data-act=paste]').click();
  // the text is made and put in the box inside the page: typing 20 MB into it from here is slow
  await page.locator('#pastetxt').evaluate((box, chart) => { chart.notes = { overview: 'x'.repeat(20 * 1024 * 1024) }; box.value = JSON.stringify(chart); }, madeUp('Made-up and far too long'));
  await page.locator('[data-act=paste-go]').click();
  await expect(page.locator('.msgbar')).toContainText('Import failed: the text is larger than 20 MB'); expect(await names(page)).toEqual([]);
});

test('a new visitor\'s refused chart, a refused setting from a file and a refused removal each say so', async ({ page }, ti) => {
  once(ti); await knownVisitor(page); await page.goto(PAGE); await refuse(page, /./);
  await page.locator('#impfile').setInputFiles(fileOf(madeUp('Made-up first', { chakramap: { saturn: 3 } })));
  await expect(fail(page)).toContainText('The chart "Made-up first" was NOT saved in this browser.'); await expect(page.locator('.msgbar')).toHaveCount(0); await expect(options(page)).toHaveCount(1);
  await refuse(page, /chakramap$/); await fail(page).locator('[data-act=save-again]').click();
  await expect(fail(page)).toContainText('The settings from the file for "Made-up first" were NOT saved in this browser.'); await expect(page.locator('.msgbar')).toHaveCount(0); expect(await names(page)).toEqual(['Made-up first']);
  await refuse(page, null); await fail(page).locator('[data-act=save-again]').click(); await expect(fail(page)).toHaveCount(0);
  await refuse(page, /charts$/); await remove(page);
  await expect(fail(page)).toContainText('The removal of "Made-up first" was NOT saved in this browser. The browser\'s storage for this page is full or blocked. The chart will be back when the page reloads.'); await expect(page.locator('#chartform')).toBeVisible();
  await page.reload(); await expect(options(page)).toHaveCount(1);
});

const ask = page => page.locator('.nameask');
const twin = more => madeUp(EX, more);
test('a new chart with a saved chart\'s name asks first: both are kept unless you choose to replace, and replacing says what goes', async ({ page }) => {
  await openChart(page); await page.evaluate(() => { const id = JSON.parse(localStorage.getItem('natal-orrery.charts'))[0].id; localStorage.setItem('natal-orrery.chakramap', JSON.stringify({ [id]: { saturn: 3 } })); });
  const first = (await stored(page))[0];
  await page.locator('#impfile').setInputFiles(fileOf(twin()));
  await expect(ask(page)).toContainText(`A saved chart is already named "${EX}".`); await expect(ask(page)).toContainText('Replacing removes the old chart, its notes and its settings from this browser');
  await expect(ask(page)).toHaveAttribute('role', 'alertdialog'); await expect(page.locator('#nameboth'), 'keeping both is the default').toBeFocused(); await expect(ask(page).locator('button')).toHaveText(['Keep both', 'Replace the old chart', 'Cancel import']);
  expect(await stored(page), 'nothing is changed before the answer').toEqual([first]); await expect(page.locator('.msgbar')).toHaveCount(0);
  expect(await faults(page)).toEqual([]); await bothThemes(page, '.nameask, .nameask b, .nameask span, .nameask button');
  await page.locator('#nameboth').click(); await expect(ask(page)).toHaveCount(0); await expect(page.locator('.msgbar')).toContainText(`Kept both: two charts are now named "${EX}".`);
  let list = await stored(page); expect(list.map(c => c.name)).toEqual([EX, EX]); expect(list[0], 'the old chart is as it was').toEqual(first); expect(list[1].notes).toBeUndefined(); expect(list[1].id).not.toBe(first.id);
  await remove(page); await expect(options(page)).toHaveCount(1);
  // the birth form asks too, and keeps what was typed while it asks
  if (isPhone(page)) await page.locator('#menubtn').click(); await page.locator('[data-act="new"]:visible').first().click();
  await page.locator('#f-name').fill(EX); await page.locator('#f-date').fill('1999-09-09'); await page.locator('#f-time').fill('09:09'); await page.locator('#f-q').fill('london'); await page.locator('#res .opt').first().click();
  await page.locator('#chartform [type=submit]').click(); await expect(ask(page)).toBeVisible(); await expect(page.locator('#nameboth')).toBeFocused(); await expect(page.locator('#f-name')).toHaveValue(EX); await expect(page.locator('#f-date')).toHaveValue('1999-09-09');
  expect(await stored(page)).toEqual([first]); expect(await faults(page)).toEqual([]);
  await page.locator('#f-q').focus(); await page.keyboard.press('Escape'); await expect(ask(page), 'Escape in the form is not an answer').toBeVisible(); expect(await stored(page)).toEqual([first]);
  await page.locator('[data-act=name-replace]').click(); await expect(ask(page)).toHaveCount(0); await expect(page.locator('#chartform')).toHaveCount(0);
  await expect(page.locator('.msgbar')).toContainText(`Replaced the chart named "${EX}". The old chart, its notes and its settings are gone.`);
  list = await stored(page); expect(list.map(c => c.name)).toEqual([EX]); expect(list[0].id).not.toBe(first.id); expect(list[0].notes, 'the new chart takes no notes over').toBeUndefined(); expect(list[0].lat).toBe(51.51);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('natal-orrery.chakramap'))), 'nor the old chart\'s settings').toEqual({});
});

test('the ask about a name goes with the form it belongs to, and a new name saves without one', async ({ page }, ti) => {
  once(ti); await openChart(page); const first = (await stored(page))[0];
  await page.locator('[data-act="new"]:visible').first().click();
  await page.locator('#f-name').fill(EX); await page.locator('#f-date').fill('1999-09-09'); await page.locator('#f-time').fill('09:09'); await page.locator('#f-q').fill('london'); await page.locator('#res .opt').first().click();
  await page.locator('#chartform [type=submit]').click(); await expect(ask(page)).toBeVisible();
  await page.locator('#f-name').fill('Made-up renamed'); await page.locator('#chartform [type=submit]').click(); await expect(ask(page)).toHaveCount(0); expect(await names(page)).toEqual([EX, 'Made-up renamed']);
  await page.locator('[data-act="new"]:visible').first().click();
  await page.locator('#f-name').fill(EX); await page.locator('#f-date').fill('1999-09-09'); await page.locator('#f-time').fill('09:09'); await page.locator('#f-q').fill('london'); await page.locator('#res .opt').first().click();
  await page.locator('#chartform [type=submit]').click(); await expect(ask(page)).toBeVisible();
  await page.locator('#chartform [data-act=cancel]').click(); await expect(ask(page)).toHaveCount(0); expect((await stored(page))[0]).toEqual(first); expect(await names(page)).toEqual([EX, 'Made-up renamed']);
  await page.locator('#impfile').setInputFiles(fileOf(madeUp(''))); await expect(options(page)).toHaveCount(3); await page.locator('#impfile').setInputFiles(fileOf(madeUp('')));
  await expect(ask(page), 'charts without a name never ask').toHaveCount(0); await expect(options(page)).toHaveCount(4);
});

const WHOLE = { id: 'whole', name: 'Made-up whole', date: '1999-09-09', time: '09:09', tz: 'UTC', lat: 10, lng: 10 };
const BROKEN = { id: 'broken', name: 'Made-up broken', date: '1999-99-99', time: '09:09', tz: 'UTC', lat: 10, lng: 10, notes: { overview: 'A made-up note worth keeping' } };
// the page starts with this text as its saved list
const startWith = async (page, text) => { await knownVisitor(page); await page.goto(PAGE); await page.evaluate(t => localStorage.setItem('natal-orrery.charts', t), text); await page.reload(); };
const rej = page => page.locator('.rejects');
const unread = page => page.evaluate(() => JSON.parse(localStorage.getItem('natal-orrery.charts-unread') || '[]').map(s => { try { return JSON.parse(s); } catch (e) { return s; } }));
const fileItems = async (page, button) => { const [file] = await Promise.all([page.waitForEvent('download'), button.click()]); expect(file.suggestedFilename()).toBe('orrery-unreadable-charts.json'); return JSON.parse(await readFile(await file.path(), 'utf8')).items; };

test('saved records the page cannot read are set aside, counted and handed out as a file, and no save erases them', async ({ page }) => {
  await startWith(page, JSON.stringify([WHOLE, BROKEN, 'not a chart at all']));
  await expect(rej(page)).toContainText('2 saved records could not be read as charts. They are not in your list, and nothing was deleted: the page keeps them apart in this browser. Download them to see what they hold.');
  await expect(rej(page).locator('[role=status]'), 'it is read out').toHaveCount(1); await expect(options(page)).toHaveCount(1);
  expect(await faults(page)).toEqual([]); await bothThemes(page, '.rejects, .rejects b, .rejects span, .rejects button');
  await openNotes(page); await page.locator('#nt-overview').fill('A made-up note'); await saveNotes(page);
  expect(await stored(page), 'the save wrote the charts it can read').toEqual([{ ...WHOLE, notes: { overview: 'A made-up note' } }]); expect(await unread(page), 'and the others are kept, notes and all').toEqual([BROKEN, 'not a chart at all']);
  await expect(rej(page)).toBeVisible(); await expect(rej(page).locator('[role=status]'), 'it is not read out at every redraw').toHaveCount(0);
  expect(await fileItems(page, rej(page).locator('[data-act=rejects-get]'))).toEqual([BROKEN, 'not a chart at all']);
  await page.reload(); await expect(rej(page)).toContainText('2 saved records'); expect(await unread(page)).toHaveLength(2);
  await rej(page).locator('[data-act=rejects-ask]').click(); await expect(rej(page)).toHaveAttribute('role', 'alertdialog'); await expect(page.locator('#rejno'), 'keeping them is the default').toBeFocused();
  await expect(rej(page)).toContainText('Remove the 2 unreadable records from this browser? This cannot be undone. Download them first if you want to keep them.'); expect(await faults(page)).toEqual([]);
  await page.keyboard.press('Escape'); await expect(rej(page)).toContainText('2 saved records'); expect(await unread(page)).toHaveLength(2);
  await rej(page).locator('[data-act=rejects-ask]').click(); await rej(page).locator('[data-act=rejects-remove]').click();
  await expect(rej(page)).toHaveCount(0); await expect(page.locator('.msgbar')).toContainText('The unreadable records were removed from this browser.'); expect(await unread(page)).toEqual([]); expect(await names(page)).toEqual(['Made-up whole']);
  await page.reload(); await expect(options(page)).toHaveCount(1); await expect(rej(page)).toHaveCount(0);
});

test('a saved list that cannot be read at all is kept too, and the next chart does not write over it', async ({ page }, ti) => {
  once(ti); const cut = '[{"id":"cut","name":"Made-up and cut sh';
  await startWith(page, cut);
  await expect(rej(page)).toContainText('1 saved record could not be read as a chart. It is not in your list, and nothing was deleted: the page keeps it apart in this browser. Download it to see what it holds.'); await expect(page.locator('#chartform')).toBeVisible();
  await page.locator('#impfile').setInputFiles(fileOf(madeUp('Made-up after'))); await expect(page.locator('.msgbar')).toContainText('Imported "Made-up after"');
  expect(await names(page)).toEqual(['Made-up after']); expect(await unread(page)).toEqual([cut]); await expect(rej(page)).toContainText('1 saved record');
});

test('when the browser refuses to set a record aside, a save leaves it where it is', async ({ page }, ti) => {
  once(ti); await page.addInitScript(() => { const set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (/charts-unread$/.test(k)) throw new DOMException('The quota has been exceeded.', 'QuotaExceededError'); return set.call(this, k, v); }; });
  await startWith(page, JSON.stringify([WHOLE, BROKEN]));
  await expect(rej(page)).toContainText('1 saved record could not be read as a chart.'); expect(await unread(page)).toEqual([]);
  await openNotes(page); await page.locator('#nt-overview').fill('A made-up note'); await saveNotes(page);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('natal-orrery.charts'))), 'the record is still in the list').toEqual([{ ...WHOLE, notes: { overview: 'A made-up note' } }, BROKEN]); await expect(options(page)).toHaveCount(1);
  expect(await fileItems(page, rej(page).locator('[data-act=rejects-get]'))).toEqual([BROKEN]);
  await rej(page).locator('[data-act=rejects-ask]').click(); await rej(page).locator('[data-act=rejects-remove]').click(); await expect(rej(page)).toHaveCount(0);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('natal-orrery.charts')))).toEqual([{ ...WHOLE, notes: { overview: 'A made-up note' } }]);
});

const settings = page => page.evaluate(() => Object.fromEntries(['devmap', 'chakramap', 'bzsex'].map(k => [k, Object.keys(JSON.parse(localStorage.getItem('natal-orrery.' + k) || '{}')).length])));
const editAndSave = async (page, field, value) => { await page.getByRole('button', { name: 'Edit', exact: true }).click(); await page.locator(field).fill(value); await page.locator('#chartform [type=submit]').click(); await expect(page.locator('#chartform')).toHaveCount(0); };

test('removing a chart removes its own settings, and a removal the browser refuses keeps them', async ({ page }, ti) => {
  once(ti); await openChart(page); await importChart(page, madeUp('Made-up with settings', { devmap: { sun: 'Surya' }, chakramap: { saturn: 3 } }));
  await page.evaluate(() => localStorage.setItem('natal-orrery.bzsex', JSON.stringify({ [JSON.parse(localStorage.getItem('natal-orrery.charts'))[1].id]: { g: 'other' } })));
  const all = await settings(page);
  await refuse(page, /charts$/); await remove(page); await expect(fail(page)).toBeVisible(); expect(await settings(page)).toEqual(all);
  await refuse(page, null); await fail(page).locator('[data-act=save-again]').click(); await expect(fail(page)).toHaveCount(0);
  expect(await settings(page)).toEqual({ ...all, devmap: all.devmap - 1, chakramap: all.chakramap - 1, bzsex: 0 });
});

test('editing a chart that came from a public file keeps it marked as one', async ({ page }, ti) => {
  once(ti); await knownVisitor(page); await page.goto(PAGE); await page.locator('#impfile').setInputFiles(fileOf(madeUp('Made-up public', { redact: true })));
  await expect(page.locator('.msgbar')).toContainText('Imported'); await page.getByRole('button', { name: 'Exit Public mode' }).first().click();
  await editAndSave(page, '#f-name', 'Made-up renamed');
  expect((await stored(page))[0]).toMatchObject({ name: 'Made-up renamed', redact: true });
});

test('two charts kept under one name read differently in the picker', async ({ page }, ti) => {
  once(ti); await openChart(page); await page.locator('#impfile').setInputFiles(EXAMPLE); await page.locator('#nameboth').click(); await expect(options(page)).toHaveCount(2);
  const read = await options(page).allTextContents(); expect(new Set(read).size, read.join(' | ')).toBe(2);
});

test('the name question can be cancelled, by its button and by Escape, and nothing is saved', async ({ page }, ti) => {
  once(ti); await openChart(page); const was = await stored(page), ask = page.locator('.nameask');
  await page.locator('#impfile').setInputFiles(EXAMPLE); await ask.getByRole('button', { name: 'Cancel import' }).click();
  await expect(ask).toHaveCount(0); await expect(page.locator('#menubtn')).toBeFocused(); expect(await stored(page)).toEqual(was);
  await page.locator('#impfile').setInputFiles(EXAMPLE); await expect(page.locator('#nameboth')).toBeFocused(); await page.keyboard.press('Escape');
  await expect(ask).toHaveCount(0); expect(await stored(page)).toEqual(was); await expect(page.locator('.msgbar')).toHaveCount(0);
});

const PUT = `Another tab had removed "${EX}", and saving here put it back, without any devata, chakra or BaZi settings it had.`;
test('a put-back that waited for a later save names its chart', async ({ page }, ti) => {
  once(ti); await openChart(page); await importChart(page, madeUp('Made-up second')); await pick(page, EX);
  await openNotes(page); await page.locator('#nt-overview').fill('A made-up note');
  await elsewhere(page, list => list.slice(1)); await refuse(page, /charts$/); await page.locator('[data-act=notes-save]').click(); await expect(fail(page)).toBeVisible();
  await refuse(page, null); await pick(page, 'Made-up second'); await openNotes(page); await page.locator('#nt-overview').fill('Another made-up note'); await saveNotes(page);
  await expect(page.locator('.msgbar')).toHaveText(`Saved notes and sealed commentary. ${PUT}`);
  await openNotes(page); await page.locator('#nt-overview').fill('A third made-up note'); await saveNotes(page); await expect(page.locator('.msgbar'), 'and only for the save that wrote it').toHaveText('Saved notes and sealed commentary.');
});

test('"Try saving again" says which chart it put back', async ({ page }, ti) => {
  once(ti); await openChart(page); await importChart(page, madeUp('Made-up second')); await pick(page, EX);
  await openNotes(page); await page.locator('#nt-overview').fill('A made-up note');
  await elsewhere(page, list => list.slice(1)); await refuse(page, /charts$/); await page.locator('[data-act=notes-save]').click(); await expect(fail(page)).toBeVisible();
  await refuse(page, null); await pick(page, 'Made-up second'); await fail(page).locator('[data-act=save-again]').click();
  await expect(page.locator('.msgbar')).toHaveText(`Saved. Everything you see here is now kept in this browser. ${PUT}`);
});

test('"Try saving again" says which chart it put back even while a setting is still refused', async ({ page }, ti) => {
  once(ti); await openChart(page); await importChart(page, madeUp('Made-up second')); await pick(page, EX);
  await openNotes(page); await page.locator('#nt-overview').fill('A made-up note');
  await elsewhere(page, list => list.slice(1)); await refuse(page, /(charts|chakramap)$/); await page.locator('[data-act=notes-save]').click(); await expect(fail(page)).toBeVisible();
  // the page's own change listener, reached without walking to the chakra panel
  await page.evaluate(() => { const s = document.createElement('select'); s.dataset.chakramap = 'saturn'; s.add(new Option('3', '3')); document.getElementById('app').appendChild(s); s.dispatchEvent(new Event('change', { bubbles: true })); });
  await refuse(page, /chakramap$/); await fail(page).locator('[data-act=save-again]').click();
  await expect(page.locator('.msgbar')).toContainText(PUT); await expect(fail(page), 'the setting is still refused').toBeVisible();
});

test('in public mode a refused removal says "a chart"', async ({ page }, ti) => {
  once(ti); await openChart(page); await importChart(page, madeUp('Made-up second'));
  await page.locator('#menubtn').click(); await page.locator('#menu [data-act=redact]').click();
  await refuse(page, /charts$/); await remove(page);
  await expect(fail(page)).toContainText('The removal of a chart was NOT saved'); await expect(fail(page)).not.toContainText('Made-up');
});

const chakras = page => page.evaluate(() => JSON.parse(localStorage.getItem('natal-orrery.chakramap') || '{}'));
const idOf = async (page, name) => (await stored(page)).find(c => c.name === name).id;
test('a removed chart\'s settings that the browser would not remove are said to be that chart\'s, and go on "Try saving again"', async ({ page }, ti) => {
  once(ti); await openChart(page); await importChart(page, madeUp('Made-up second', { chakramap: { saturn: 3 } })); const id = await idOf(page, 'Made-up second');
  await refuse(page, /chakramap$/); await remove(page);
  await expect(fail(page)).toContainText('The removal of the old settings of "Made-up second" was NOT saved in this browser.');
  await expect(fail(page).locator('[data-act=export-full]'), 'the open chart is another one: nothing to export').toHaveCount(0);
  await refuse(page, null); await fail(page).locator('[data-act=save-again]').click(); await expect(fail(page)).toHaveCount(0); expect((await chakras(page))[id]).toBeUndefined();
});

test('a chart put back while its settings still wait to be removed keeps them', async ({ page }, ti) => {
  once(ti); await openChart(page); await importChart(page, madeUp('Made-up second', { chakramap: { saturn: 3 } })); const rec = (await stored(page))[1];
  await refuse(page, /chakramap$/); await remove(page); await expect(fail(page)).toBeVisible();
  await page.evaluate(c => { const list = JSON.parse(localStorage.getItem('natal-orrery.charts')); localStorage.setItem('natal-orrery.charts', JSON.stringify(list.concat(c))); }, rec);
  await refuse(page, null); await fail(page).locator('[data-act=save-again]').click(); await expect(fail(page)).toHaveCount(0); expect((await chakras(page))[rec.id]).toEqual({ saturn: 3 });
});

test('"put it back" says nothing of settings lost when the chart still has them', async ({ page }, ti) => {
  once(ti); await openChart(page); await importChart(page, madeUp('Made-up second', { chakramap: { saturn: 3 } }));
  await openNotes(page); await page.locator('#nt-overview').fill('A made-up note'); await elsewhere(page, list => list.slice(0, 1)); await page.locator('[data-act=notes-save]').click();
  await expect(page.locator('.msgbar')).toHaveText('Saved notes and sealed commentary. Another tab had removed this chart, and saving here put it back.');
});

test('an import and a removal that write a waiting put-back say so too', async ({ page }, ti) => {
  once(ti); await openChart(page); await importChart(page, madeUp('Made-up second')); await pick(page, EX);
  const waiting = async () => { await openNotes(page); await page.locator('#nt-overview').fill('A made-up note ' + Math.random()); await elsewhere(page, list => list.filter(c => c.name !== 'Example (made-up data)')); await refuse(page, /charts$/); await page.locator('[data-act=notes-save]').click(); await expect(fail(page)).toBeVisible(); await refuse(page, null); };
  await waiting(); await page.locator('#impfile').setInputFiles(fileOf(madeUp('Made-up third')));
  await expect(page.locator('.msgbar')).toHaveText(`Imported "Made-up third". ${PUT}`);
  await pick(page, EX); await waiting(); await pick(page, 'Made-up third'); await remove(page);
  await expect(page.locator('.msgbar')).toHaveText(`Chart removed. ${PUT}`);
});

test('a file\'s settings still waiting when their chart is removed are written for no one', async ({ page }, ti) => {
  once(ti); await openChart(page); await refuse(page, /chakramap$/);
  await page.locator('#impfile').setInputFiles(fileOf(madeUp('Made-up second', { chakramap: { saturn: 3 } }))); await expect(fail(page)).toBeVisible();
  // a change by hand refused meanwhile is named too: the line about the file does not cover it
  await page.evaluate(() => { const s = document.createElement('select'); s.dataset.chakramap = 'saturn'; s.add(new Option('2', '2')); document.getElementById('app').appendChild(s); s.dispatchEvent(new Event('change', { bubbles: true })); });
  await expect(fail(page)).toContainText('A setting you changed was not kept either'); await expect(fail(page)).toHaveAttribute('role', 'alert');
  await remove(page); await refuse(page, null); await fail(page).locator('[data-act=save-again]').click(); await expect(fail(page)).toHaveCount(0); expect(await chakras(page)).toEqual({});
});

test('two writes that wait for one chart are counted as that one chart', async ({ page }, ti) => {
  once(ti); await openChart(page); await refuse(page, /chakramap$/);
  // the devata names are stored, the chakra notes are not; then the drop of the names is refused too
  await page.locator('#impfile').setInputFiles(fileOf(madeUp('Made-up second', { devmap: { sun: 'Surya' }, chakramap: { saturn: 3 } }))); await expect(fail(page)).toBeVisible();
  await refuse(page, /(devmap|chakramap)$/); await remove(page);
  await expect(fail(page)).toContainText('The removal of the old settings of "Made-up second" was NOT saved');
  await refuse(page, null); await fail(page).locator('[data-act=save-again]').click(); await expect(fail(page)).toHaveCount(0); expect(await chakras(page)).toEqual({});
});

test('in public mode a save that was refused names the chart by its number', async ({ page }, ti) => {
  once(ti); await openChart(page); await importChart(page, madeUp('Made-up second'));
  await page.locator('#menubtn').click(); await page.locator('#menu [data-act=redact]').click();
  await refuse(page, /charts$/); await page.locator('#impfile').setInputFiles(fileOf(madeUp('Made-up third')));
  await expect(fail(page)).toContainText('Chart 3 was NOT saved'); await expect(fail(page)).not.toContainText('Made-up');
});

test('a setting changed by hand and refused is said to be lost, not saved', async ({ page }, ti) => {
  once(ti); await openChart(page); await refuse(page, /chakramap$/);
  // the page's own change listener, reached without walking to the chakra panel
  await page.evaluate(() => { const s = document.createElement('select'); s.dataset.chakramap = 'saturn'; s.add(new Option('3', '3')); document.getElementById('app').appendChild(s); s.dispatchEvent(new Event('change', { bubbles: true })); });
  await expect(fail(page)).toContainText('A setting of this chart was NOT saved');
  await refuse(page, null); await fail(page).locator('[data-act=save-again]').click(); await expect(fail(page)).toHaveCount(0);
  await expect(page.locator('.msgbar')).toContainText('A setting change that was refused earlier was not kept');
});

test('a first chart typed and then emptied again gives way to one another tab saves', async ({ page }, ti) => {
  once(ti); await knownVisitor(page); await page.goto(PAGE); const b = await otherTab(page);
  // a redraw while something is typed is what keeps the form
  await b.locator('#f-name').fill('Made-up typed name'); await b.locator('#chartform [data-act=paste]').click(); await expect(b.locator('#pastetxt')).toBeVisible();
  await b.locator('#f-name').fill(''); await b.locator('#chartform [data-act=paste]').click(); await expect(b.locator('#pastetxt')).toHaveCount(0);
  await expect(b.locator('#f-name'), 'a redraw does not bring back what was emptied').toHaveValue('');
  await importChart(page, madeUp('Made-up from the first tab'));
  await expect(options(b)).toHaveCount(1); await expect(b.locator('#chartform')).toHaveCount(0); expect(b.errs).toEqual([]);
});

test('an edit that puts a removed chart back says so, with no stray space, and keeps notes another tab saved', async ({ page }, ti) => {
  once(ti); await openChart(page);
  await elsewhere(page, list => { list[0].notes = { overview: 'Made-up note from the other tab' }; });
  await editAndSave(page, '#f-name', 'Made-up renamed'); expect(await notesOf(page, 'Made-up renamed')).toEqual({ overview: 'Made-up note from the other tab' });
  await page.getByRole('button', { name: 'Edit', exact: true }).click(); await elsewhere(page, list => []);
  await page.locator('#chartform [type=submit]').click();
  // textContent, polled: toHaveText would fold a doubled space into one
  await expect.poll(() => page.locator('.msgbar').textContent()).toBe('Another tab had removed this chart, and saving here put it back, without any devata, chakra or BaZi settings it had.');
});

test('"Try saving again" writes the settings a file brought, and leaves a setting it cannot read alone', async ({ page }, ti) => {
  once(ti); await knownVisitor(page); await page.goto(PAGE); await refuse(page, /chakramap$/);
  await page.locator('#impfile').setInputFiles(fileOf(madeUp('Made-up first', { chakramap: { saturn: 3 } }))); await expect(fail(page)).toContainText('The settings from the file for "Made-up first" were NOT saved');
  await expect(fail(page)).toContainText('Keep the file you imported');
  await page.evaluate(() => window.realSet.call(localStorage, 'natal-orrery.devmap', '{unreadable'));
  await fail(page).locator('[data-act=save-again]').click(); await expect(fail(page), 'the failed key is still refused').toBeVisible();
  // a setting of the same chart made since the refusal stays
  await page.evaluate(() => { const id = JSON.parse(localStorage.getItem('natal-orrery.charts'))[0].id; window.realSet.call(localStorage, 'natal-orrery.chakramap', JSON.stringify({ [id]: { sun: 1 } })); });
  await refuse(page, null); await fail(page).locator('[data-act=save-again]').click(); await expect(fail(page)).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('natal-orrery.devmap'))).toBe('{unreadable');
  expect(Object.values(await chakras(page)), 'the value the file brought is written').toEqual([{ saturn: 3, sun: 1 }]);
});

test('a first chart being typed stays when another tab saves one', async ({ page }, ti) => {
  once(ti); await knownVisitor(page); await page.goto(PAGE); const b = await otherTab(page);
  await b.locator('#f-name').fill('Made-up typed name');
  await importChart(page, madeUp('Made-up from the first tab')); await expect.poll(() => names(b)).toHaveLength(1);
  await b.locator('#chartform [data-act=paste]').click(); await expect(b.locator('#pastetxt')).toBeVisible();
  await expect(b.locator('#f-name')).toHaveValue('Made-up typed name');
  await b.locator('#f-name').fill('Made-up typed again'); await b.locator('#chartform [data-act=paste]').click(); await expect(b.locator('#pastetxt')).toHaveCount(0);
  await expect(b.locator('#f-name'), 'and what is typed after that').toHaveValue('Made-up typed again'); expect(b.errs).toEqual([]);
});

test('an untouched first form still takes a chart from another tab after a turn of the screen', async ({ page }, ti) => {
  once(ti); await knownVisitor(page); await page.goto(PAGE); const b = await otherTab(page);
  for (const width of [390, 820, 1180]) { await b.setViewportSize({ width, height: 844 }); await b.waitForTimeout(60); }
  await importChart(page, madeUp('Made-up from the first tab')); await expect(b.locator('#chartform')).toHaveCount(0); await expect(b.locator('.brand p')).toContainText('Made-up from the first tab'); expect(b.errs).toEqual([]);
});

test('a rectified birth time is written to the chart', async ({ page }, ti) => {
  once(ti); await openChart(page); const was = (await stored(page))[0].time;
  await openCtl(page, 'layer'); await page.locator('[data-layer=sidereal]').first().click(); await page.locator('#rectrng').fill('90'); await page.locator('#rectrng').dispatchEvent('change');
  await page.locator('[data-act=rect-commit]').click(); await expect(page.locator('.msgbar')).toContainText('Committed rectified birth time');
  expect((await stored(page))[0].time).not.toBe(was);
});

test('a full export of a chart marked as public brings its settings back', async ({ page }, ti) => {
  once(ti); await knownVisitor(page); await page.goto(PAGE); await page.locator('#impfile').setInputFiles(fileOf(madeUp('Made-up public', { redact: true })));
  await expect(page.locator('.msgbar')).toContainText('Imported'); await page.getByRole('button', { name: 'Exit Public mode' }).first().click();
  await page.evaluate(() => { const id = JSON.parse(localStorage.getItem('natal-orrery.charts'))[0].id; localStorage.setItem('natal-orrery.devmap', JSON.stringify({ [id]: { sun: 'Surya' } })); localStorage.setItem('natal-orrery.chakramap', JSON.stringify({ [id]: { saturn: 3 } })); });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export Full', exact: true }).click()]);
  const buffer = await readFile(await dl.path()); await remove(page); await page.locator('#impfile').setInputFiles({ name: 'made-up.orrery.json', mimeType: 'application/json', buffer });
  await expect(page.locator('.msgbar')).toContainText('Imported');
  expect(await page.evaluate(() => ['devmap', 'chakramap'].map(k => Object.values(JSON.parse(localStorage.getItem('natal-orrery.' + k) || '{}'))))).toEqual([[{ sun: 'Surya' }], [{ saturn: 3 }]]);
});

test('an import says so while another chart\'s settings still wait, or a change made by hand was refused', async ({ page }, ti) => {
  once(ti); await openChart(page); await refuse(page, /chakramap$/);
  await page.locator('#impfile').setInputFiles(fileOf(madeUp('Made-up waiting', { chakramap: { saturn: 3 } })));
  await expect(fail(page)).toContainText('The settings from the file for "Made-up waiting" were NOT saved'); await expect(page.locator('.msgbar')).toHaveCount(0);
  await importChart(page, madeUp('Made-up plain')); await expect(fail(page), 'the first one still waits').toContainText('"Made-up waiting"');
  await page.evaluate(() => { const s = document.createElement('select'); s.dataset.chakramap = 'saturn'; s.add(new Option('3', '3')); document.getElementById('app').appendChild(s); s.dispatchEvent(new Event('change', { bubbles: true })); });
  await importChart(page, madeUp('Made-up after a hand change'));
  await expect(fail(page), 'the hand change is still spoken of').toContainText('A setting you changed was not kept either');
});

test('a file\'s settings that wait are spoken of while a change to the charts waits too', async ({ page }, ti) => {
  once(ti); await openChart(page); await refuse(page, /chakramap$/);
  await page.locator('#impfile').setInputFiles(fileOf(madeUp('Made-up waiting', { chakramap: { saturn: 3 } }))); await expect(fail(page)).toBeVisible();
  await refuse(page, /(charts|chakramap)$/); await openNotes(page); await page.locator('#nt-overview').fill('A made-up note'); await page.locator('[data-act=notes-save]').click();
  await expect(fail(page)).toContainText('Your notes on "Made-up waiting" were NOT saved'); await expect(fail(page)).toContainText('Keep the file you imported');
  await refuse(page, null); await fail(page).locator('[data-act=save-again]').click(); await expect(fail(page)).toHaveCount(0);
  expect(Object.values(await chakras(page))).toEqual([{ saturn: 3 }]);
});

test('"Got it" on a corrected chart names a chart that the same save put back', async ({ page }, ti) => {
  once(ti); await knownVisitor(page); await page.goto(PAGE);
  const old = { id: 'old', name: 'Made-up old clock', date: '1870-06-01', time: '12:00', tz: 'America/Chicago', lat: 40, lng: -95.94 };
  await page.evaluate(list => localStorage.setItem('natal-orrery.charts', JSON.stringify(list)), [old, WHOLE]); await page.reload(); await pick(page, 'Made-up whole');
  await openNotes(page); await page.locator('#nt-overview').fill('A made-up note'); await refuse(page, /charts$/); await page.locator('[data-act=notes-save]').click(); await expect(fail(page)).toBeVisible();
  await pick(page, 'Made-up old clock'); await refuse(page, null); await elsewhere(page, list => list.filter(c => c.id !== 'whole')); await page.locator('[data-act=clock-ok]').click();
  await expect(page.locator('.msgbar')).toHaveText('Another tab had removed "Made-up whole", and saving here put it back, without any devata, chakra or BaZi settings it had.');
});

test('removing the unreadable records names a chart that the same save put back', async ({ page }, ti) => {
  once(ti); await startWith(page, JSON.stringify([WHOLE, BROKEN]));
  await openNotes(page); await page.locator('#nt-overview').fill('A made-up note'); await refuse(page, /charts$/); await page.locator('[data-act=notes-save]').click(); await expect(fail(page)).toBeVisible();
  await refuse(page, null); await elsewhere(page, list => list.filter(c => c.id !== 'whole'));
  await rej(page).locator('[data-act=rejects-ask]').click(); await rej(page).locator('[data-act=rejects-remove]').click();
  await expect(page.locator('.msgbar')).toContainText('The unreadable records were removed from this browser. Another tab had removed');
});

test('a replacement whose old settings the browser would not drop says so', async ({ page }, ti) => {
  once(ti); await openChart(page); await importChart(page, madeUp('Made-up second', { chakramap: { saturn: 3 } })); const old = await idOf(page, 'Made-up second');
  await refuse(page, /chakramap$/); await page.locator('#impfile').setInputFiles(fileOf(madeUp('Made-up second'))); await page.locator('[data-act=name-replace]').click();
  await expect(fail(page)).toContainText('The removal of the old settings of "Made-up second" was NOT saved'); await expect(page.locator('.msgbar')).toHaveCount(0);
  await refuse(page, null); await fail(page).locator('[data-act=save-again]').click(); await expect(fail(page)).toHaveCount(0); expect((await chakras(page))[old]).toBeUndefined();
});
