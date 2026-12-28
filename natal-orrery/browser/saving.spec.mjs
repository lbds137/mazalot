// Saved charts: nothing is lost quietly. Every chart here is made up.
import { test, expect, openChart, otherTab } from './helpers.mjs';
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
