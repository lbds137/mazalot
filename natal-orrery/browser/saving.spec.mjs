// Saved charts: nothing is lost quietly. Every chart here is made up.
import { readFile } from 'node:fs/promises';
import { test, expect, openChart, otherTab, knownVisitor, PAGE, faults, lowContrast, isPhone } from './helpers.mjs';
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

test('pasted JSON over 1 MB is refused, as a file of that size is', async ({ page }, ti) => {
  once(ti); await knownVisitor(page); await page.goto(PAGE);
  const big = madeUp('Made-up and far too long', { notes: Object.fromEntries(Array.from({ length: 60 }, (_, i) => ['note' + i, 'x'.repeat(20000)])) });
  await page.locator('#chartform [data-act=paste]').click(); await page.locator('#pastetxt').fill(JSON.stringify(big)); await page.locator('[data-act=paste-go]').click();
  await expect(page.locator('.msgbar')).toContainText('Import failed: the text is larger than 1 MB'); expect(await names(page)).toEqual([]);
});

test('a new visitor\'s refused chart, a refused setting from a file and a refused removal each say so', async ({ page }, ti) => {
  once(ti); await knownVisitor(page); await page.goto(PAGE); await refuse(page, /./);
  await page.locator('#impfile').setInputFiles(fileOf(madeUp('Made-up first', { chakramap: { saturn: 3 } })));
  await expect(fail(page)).toContainText('The chart "Made-up first" was NOT saved in this browser.'); await expect(page.locator('.msgbar')).toHaveCount(0); await expect(options(page)).toHaveCount(1);
  await refuse(page, /chakramap$/); await fail(page).locator('[data-act=save-again]').click();
  await expect(fail(page)).toContainText('A setting of this chart was NOT saved in this browser.'); await expect(page.locator('.msgbar')).toHaveCount(0); expect(await names(page)).toEqual(['Made-up first']);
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
  await expect(ask(page)).toHaveAttribute('role', 'alertdialog'); await expect(page.locator('#nameboth'), 'keeping both is the default').toBeFocused(); await expect(ask(page).locator('button')).toHaveText(['Keep both', 'Replace the old chart']);
  expect(await stored(page), 'nothing is changed before the answer').toEqual([first]); await expect(page.locator('.msgbar')).toHaveCount(0);
  expect(await faults(page)).toEqual([]); await bothThemes(page, '.nameask, .nameask b, .nameask span, .nameask button');
  await page.keyboard.press('Escape'); await expect(ask(page)).toHaveCount(0); await expect(page.locator('.msgbar')).toContainText(`Kept both: two charts are now named "${EX}".`);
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
