// The Method notes: one closed line that opens on a tap, and no wall of text once open.
import { test, expect, openChart, openInside, faults, lowContrast, EXAMPLE } from './helpers.mjs';
const once = ti => test.skip(ti.project.name !== 'desktop', 'no layout here: one size is enough');
const tab = (page, t) => page.locator(`.tabs [data-tab=${t}]`).click();

test('a Method note is closed at first, opens from the keyboard and stays open when the page redraws', async ({ page }) => {
  await openChart(page); await tab(page, 'jyotish');
  const note = page.locator('.pane details.jyguess').first(), sum = note.locator('summary'), body = note.locator('[role=note]');
  await expect(sum).toContainText('Method'); await expect(body).toBeHidden();
  expect((await sum.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await sum.focus(); await page.keyboard.press('Enter'); await expect(body).toBeVisible();
  expect(await faults(page)).toEqual([]);
  for (const theme of ['light', 'dark']) { await page.evaluate(t => { document.documentElement.dataset.theme = t; }, theme); expect(await lowContrast(page, '.jyguess summary, .jyguess summary span, .jyguess div, .jyguess div h4, .jyguess div i'), theme).toEqual([]); }
  await tab(page, 'positions'); await tab(page, 'jyotish'); await expect(body).toBeVisible();
  await sum.click(); await expect(body).toBeHidden(); await tab(page, 'positions'); await tab(page, 'jyotish'); await expect(body).toBeHidden();
});

test('printing opens the Method notes, and closes them again after', async ({ page }, ti) => {
  once(ti); await openChart(page); await tab(page, 'jyotish');
  const notes = page.locator('.pane details.jyguess'), open = () => notes.evaluateAll(l => l.map(d => d.open));
  await notes.first().locator('summary').click(); const was = await open(); expect(was).toContain(true);
  await page.evaluate(() => dispatchEvent(new Event('beforeprint'))); expect(await open()).not.toContain(false);
  await page.evaluate(() => dispatchEvent(new Event('afterprint'))); expect(await open()).toEqual(was);
  await tab(page, 'positions'); await tab(page, 'jyotish'); expect(await open()).toEqual(was); // the printout is not remembered as opening them
});

test('a redraw while printing leaves no Method note open afterwards', async ({ page }, ti) => {
  once(ti); await openChart(page); await tab(page, 'jyotish');
  const notes = page.locator('.pane details.jyguess'), open = () => notes.evaluateAll(l => l.map(d => d.open));
  const was = await open(); expect(was).not.toContain(true);
  await page.evaluate(() => dispatchEvent(new Event('beforeprint'))); expect(await open()).not.toContain(false);
  await tab(page, 'positions'); await tab(page, 'jyotish');
  await page.evaluate(() => dispatchEvent(new Event('afterprint'))); expect(await open()).toEqual(was);
  await tab(page, 'positions'); await tab(page, 'jyotish'); expect(await open()).toEqual(was);
});

// Characters in one paragraph or list item with no break in it, in a Method note or elsewhere in a panel. The longest left had 447.
const BLOCK_LIMIT = 450;

test('no block of text on any panel or dasha is a wall', async ({ page }, ti) => {
  once(ti); await openInside(page); await page.locator('#impfile').setInputFiles(EXAMPLE); await expect(page.locator('.msgbar')).toContainText('Imported');
  const got = await page.evaluate(limit => {
    for (const k of ['west', 'vedic', 'world', 'yours']) { let b = document.querySelector(`[data-sys="${k}:adv"]`); if (!b) { document.querySelector('[data-sysopen]').click(); b = document.querySelector(`[data-sys="${k}:adv"]`); } b.click(); }
    T.S.advanced = true; const long = new Set(); let seen = 0;
    for (const e of T.findIndex().filter(x => x.id && !/#/.test(x.id) && !/^layer:/.test(x.id))) {
      T.pinOpen(e.id); T.render();
      for (const b of document.querySelectorAll('.pane p, .pane li, .pane .jyguess [role=note] div')) {
        const note = b.closest('.jyguess');
        if (b.closest('svg,table,pre,select,summary') || b.querySelector('div,p,ul,ol,li,table,select')) continue;
        const h = b.querySelector('.jyh'); if (h && (!h.textContent.trim() || h.textContent.length > 40 || !b.textContent.slice(h.textContent.length).trim())) long.add(`heading ${e.id}: ${h.textContent.slice(0, 60)}`);
        if (note) seen++; const n = b.textContent.length; if (n > limit) long.add(`${n} ${e.id}${note ? ' ' + note.dataset.method : ''}: ${b.textContent.slice(0, 60)}`);
      }
    }
    return { seen, long: [...long] };
  }, BLOCK_LIMIT);
  expect(got.seen).toBeGreaterThan(100); expect(got.long).toEqual([]);
});

test('the text an AI reading sends holds no Method note, summary line included', async ({ page }, ti) => {
  once(ti); await openInside(page); await page.locator('#impfile').setInputFiles(EXAMPLE); await expect(page.locator('.msgbar')).toContainText('Imported');
  const sent = await page.evaluate(() => { const L = T.layer(); return [T.aiSourceText(L), T.chartReading(L)]; });
  expect(sent[0].length).toBeGreaterThan(200); expect(sent[0]).not.toMatch(/Method and sources|Method:/);
  expect(sent[1], 'the written reading has a note to strip').toContain('jyguess');
});

test('the 90° list and the Alfonsine hits, one to a line, fit the screen', async ({ page }) => {
  await openInside(page); await page.locator('#impfile').setInputFiles(EXAMPLE); await expect(page.locator('.msgbar')).toContainText('Imported');
  await page.evaluate(() => { T.S.advanced = true; T.pinOpen('pro:mid'); T.render(); });
  await page.locator('.pane summary', { hasText: 'Sorted 90' }).click(); await expect(page.locator('.dial90 li').first()).toBeVisible();
  expect(await faults(page)).toEqual([]);
  await tab(page, 'threads'); expect(await faults(page)).toEqual([]);
});
