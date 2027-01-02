import { test, expect, PAGE, EXAMPLE, openChart, openInside, faults, lowText } from './helpers.mjs';
import { readFile } from 'node:fs/promises';

// TASK-127: the plain-words whole-chart reading. The example chart is made-up data (its label is pinned
// elsewhere); July 15 puts the Sun in Cancer in the tropical chart whatever the clock, so that one value
// is pinned here and the rest is pinned by shape.
const importExample = async page => { await page.locator('#impfile').setInputFiles(EXAMPLE); await expect(page.locator('.msgbar')).toContainText('Imported'); };
const PW_BOXES = ['Your chart, in plain words', 'Sun, Moon and rising', 'The other planets', 'Your strongest links', 'What pulls against what'];
const LAYER_HINT = 'Every layer above has its own reading: choose a layer to read it.';

test('Simple: the Reading tab opens on plain words, checks pulls, repeats, layout and contrast in both themes', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 }); // the narrow path must run on more than the phone projects
  await page.goto(PAGE); await importExample(page);
  await page.locator('.tabs [data-tab=reading]').click();
  const pane = page.locator('.pane');
  const chips = pane.locator('.picker [data-rsub]');
  await expect(chips).toHaveCount(2);
  await expect(chips.nth(0)).toHaveText('In plain words');
  await expect(chips.nth(0)).toHaveClass(/\bon\b/);
  await expect(chips.nth(1)).toContainText('This chart:');
  await expect(pane).not.toContainText(LAYER_HINT);
  await expect(pane).not.toContainText('Every element in this chart');
  for (const t of PW_BOXES) await expect(pane.locator('.box', { has: page.locator('h3', { hasText: t }) })).toHaveCount(1);
  // every part has its own why-note
  expect(await pane.locator('details.jyguess[data-method=plainwords]').count(), 'five parts, each with its own why-note').toBeGreaterThanOrEqual(5);
  await expect(pane).toContainText(/Sun in Cancer, \d+(st|nd|rd|th) house/);
  await expect(pane).toContainText(/Rising sign: \w+/);
  // natural summary phrasing, no repeated long sentences, and clean link grammar
  await expect(pane).toContainText(/People first meet you as /);
  const txt = await pane.textContent();
  expect(txt, 'no awkward "as/is a ... one" phrasing').not.toMatch(/\b(as|is) an? \w+ one\b/);
  const sents = await pane.evaluate(p => [...p.querySelectorAll('.box p:not(.plainline):not(.lead):not(.muted)')]
    .filter(el => !el.closest('details'))
    .flatMap(el => el.textContent.trim().split(/(?<=[.!?])\s+/))
    .filter(s => s.length >= 40));
  const dupes = sents.filter((s, i) => sents.indexOf(s) !== i);
  expect(dupes, 'no repeated whole sentences').toEqual([]);
  const linkParas = await pane.evaluate(p => [...p.querySelectorAll('.box')]
    .filter(b => ['Your strongest links', 'What pulls against what'].includes(b.querySelector('h3')?.textContent))
    .flatMap(b => [...b.querySelectorAll('p:not(.muted)')].filter(el => !el.closest('details')).map(el => el.textContent.trim())));
  for (const lp of linkParas) {
    const subj = lp.split(/\s+(rides with|are on the same side|get along|grind against|stand across)/)[0];
    expect(subj, `link subject has no double "and": ${lp}`).not.toMatch(/\band\b.*\band\b/);
    expect(lp, `no plural noun before "rides with": ${lp}`).not.toMatch(/\band\b[^:.]* rides with/);
  }
  // every heading in "What pulls against what" is a hard aspect only
  const pullBox = pane.locator('.box', { has: page.locator('h3', { hasText: 'What pulls against what' }) });
  const pullHeads = await pullBox.locator('h5').allTextContents();
  for (const hd of pullHeads) expect(hd, 'only hard aspects pull').toMatch(/pulls against .+\((tension|a pull)\)$/);
  expect(await faults(page), 'layout faults in Simple at a phone width').toEqual([]);
  await page.evaluate(() => document.querySelectorAll('details.jyguess').forEach(d => { d.open = true; }));
  expect((await lowText(page)).low, 'dark theme AA contrast').toEqual([]);
  // check light theme contrast too
  await page.locator('#menubtn').click();
  await page.locator('#menu [data-theme-set="light"]').click();
  await page.evaluate(() => document.querySelectorAll('details.jyguess').forEach(d => { d.open = true; }));
  expect((await lowText(page)).low, 'light theme AA contrast').toEqual([]);
  // switching to "This chart:" shows the written reading and layer hint
  await chips.nth(1).click();
  await expect(pane).toContainText('Every element in this chart');
  await expect(pane).toContainText(LAYER_HINT);
});

test('pulls filters to hard aspects, sorts by numeric orbVal, and picks the right empty text', async ({ page }, ti) => {
  test.skip(ti.project.name !== 'desktop', 'logic check: one size is enough');
  await openInside(page);
  await importExample(page);
  await page.evaluate(() => { T.S.tab = 'reading'; T.S.rsub = 'plain'; });

  // (a) 7 unsorted aspects with overflow Trine + overflow Square; orb strings disagree with orbVal order
  const overflow = await page.evaluate(() => {
    const mk = (id, p1, p2, type, orbVal, orb) => ({ id, p1, p2, type, glyph: '', deg: 0, orbVal, orb, desc: '' });
    T.setNatal([
      mk('a6', 'mercury', 'saturn', 'Square', 6.5, '0°30′00″'),
      mk('a5', 'venus', 'jupiter', 'Trine', 5.2, '0°20′00″'),
      mk('a4', 'sun', 'moon', 'Conjunction', 4.1, '9°00′00″'),
      mk('a3', 'mars', 'jupiter', 'Sextile', 3.3, '8°00′00″'),
      mk('a2', 'sun', 'venus', 'Trine', 2.4, '7°00′00″'),
      mk('a1', 'moon', 'mars', 'Opposition', 1.5, '6°00′00″'),
      mk('a0', 'mercury', 'jupiter', 'Sextile', 0.5, '10°00′00″')
    ]);
    T.render();
    const boxOf = t => [...document.querySelectorAll('.pane .box')].find(b => b.querySelector('h3')?.textContent === t);
    return {
      links: [...boxOf('Your strongest links').querySelectorAll('h5')].map(h => h.textContent.trim()),
      pulls: [...boxOf('What pulls against what').querySelectorAll('h5')].map(h => h.textContent.trim()),
      pullsText: boxOf('What pulls against what').textContent
    };
  });
  expect(overflow.links[0]).toMatch(/Mercury linked to Jupiter \(a nudge\)/); // smallest orbVal (0.5) first despite '10°00′00″'
  expect(overflow.links).toHaveLength(5);
  expect(overflow.pulls).toHaveLength(1);
  expect(overflow.pulls[0]).toMatch(/Mercury pulls against Saturn \(tension\)/);
  expect(overflow.pullsText).not.toContain('Venus linked to Jupiter');
  expect(overflow.pullsText).not.toContain('in flow');

  // (b) soft aspects only: no hard angles in chart
  const softOnly = await page.evaluate(() => {
    T.setNatal([
      { id: 'a0', p1: 'sun', p2: 'jupiter', type: 'Trine', glyph: '', deg: 120, orbVal: 1.0, orb: '1°00′00″', desc: '' },
      { id: 'a1', p1: 'venus', p2: 'moon', type: 'Sextile', glyph: '', deg: 60, orbVal: 2.0, orb: '2°00′00″', desc: '' }
    ]);
    T.render();
    const b = [...document.querySelectorAll('.pane .box')].find(x => x.querySelector('h3')?.textContent === 'What pulls against what');
    return b ? b.textContent : '';
  });
  expect(softOnly).not.toContain('all named above');
  expect(softOnly).toContain('None of your planets stand in a hard pull');

  // (c) 3 aspects including 1 Square: all hard angles fit in the strongest links
  const allNamed = await page.evaluate(() => {
    T.setNatal([
      { id: 'a0', p1: 'sun', p2: 'moon', type: 'Trine', glyph: '', deg: 120, orbVal: 1.0, orb: '1°00′00″', desc: '' },
      { id: 'a1', p1: 'sun', p2: 'mars', type: 'Square', glyph: '', deg: 90, orbVal: 2.0, orb: '2°00′00″', desc: '' },
      { id: 'a2', p1: 'venus', p2: 'jupiter', type: 'Sextile', glyph: '', deg: 60, orbVal: 3.0, orb: '3°00′00″', desc: '' }
    ]);
    T.render();
    const b = [...document.querySelectorAll('.pane .box')].find(x => x.querySelector('h3')?.textContent === 'What pulls against what');
    return b ? b.textContent : '';
  });
  expect(allNamed).toContain('The hard angles are all named above: nothing further pulls.');
});

test('no birth time: keeps the birth-time note and does not run plainReading', async ({ page }) => {
  const untimed = JSON.parse(await readFile(EXAMPLE, 'utf8'));
  untimed.name = 'Made-up untimed';
  untimed.birth.time = null;
  await page.goto(PAGE);
  await page.locator('#impfile').setInputFiles({ name: 'untimed.orrery.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(untimed)) });
  await expect(page.locator('.msgbar')).toContainText('Imported');
  await page.locator('.tabs [data-tab=reading]').click();
  const pane = page.locator('.pane');
  await expect(pane).toContainText('need the birth time');
  await expect(pane).not.toContainText('Your chart, in plain words');
  // also reach reading:plain via the Library
  await page.locator('.tabs [data-tab=library]').click();
  await page.locator('[data-lib="reading:plain"]').click();
  await expect(pane).toContainText('need the birth time');
  await expect(pane).not.toContainText('Your chart, in plain words');
});

test('Advanced: picker, Library row and pinning reach plain words on its own', async ({ page }) => {
  await openChart(page); // the example chart, advanced mode
  await page.locator('.tabs [data-tab=reading]').click();
  const pane = page.locator('.pane');
  const chips = pane.locator('.picker [data-rsub]');
  await expect(chips).toHaveCount(3);
  await expect(chips.first()).toHaveText('In plain words'); // it leads, before "This chart" and "Across all charts"
  await expect(pane).toContainText(LAYER_HINT);
  await chips.first().click();
  await expect(pane).toContainText('Your chart, in plain words');
  for (const t of PW_BOXES.slice(1)) await expect(pane.locator('.box', { has: page.locator('h3', { hasText: t }) })).toHaveCount(1);
  await expect(pane).not.toContainText('Every element in this chart'); // the written reading stays behind its own chip
  await expect(pane).not.toContainText(LAYER_HINT);
  await expect(pane).toContainText(/Sun in Cancer, \d+(st|nd|rd|th) house/);
  expect(await faults(page), 'layout faults in Advanced').toEqual([]);
  // open through Library and pin it
  await page.locator('.tabs [data-tab=library]').click();
  await page.locator('[data-lib="reading:plain"]').click();
  await expect(pane).toContainText('Your chart, in plain words');
  const star = page.locator('[data-pinset="reading:plain"]');
  await star.click();
  await expect(star).toContainText('★ Pinned');
  await page.locator('.tabs [data-tab=aspects]').click();
  const pin = page.locator('[data-pin="reading:plain"]');
  await expect(pin).toBeVisible();
  await pin.click();
  await expect(pane).toContainText('Your chart, in plain words');
});

test('Four places (Simple): Reading: in plain words leads Chart -> Basics and opens cleanly', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('natal-orrery.nav', '"places"'));
  await page.goto(PAGE); await importExample(page);
  const fold = page.locator('[data-listfold]');
  if (await fold.isVisible() && await fold.getAttribute('aria-expanded') !== 'true') await fold.click();
  const order = await page.locator('#qlist [data-row]').evaluateAll(els => els.map(e => e.dataset.row));
  const plainIdx = order.indexOf('reading:plain'), chartIdx = order.indexOf('reading:chart');
  expect(plainIdx, 'reading:plain is in the list').toBeGreaterThanOrEqual(0);
  expect(plainIdx, 'reading:plain appears before reading:chart').toBeLessThan(chartIdx);
  await page.locator('[data-row="reading:plain"]').click();
  await expect(page.locator('.panelhead h2')).toHaveText('Reading: in plain words');
  const pane = page.locator('.pane');
  for (const t of PW_BOXES) await expect(pane.locator('.box', { has: page.locator('h3', { hasText: t }) })).toHaveCount(1);
  expect(await faults(page), 'layout faults in Four places').toEqual([]);
  expect((await lowText(page)).low, 'contrast in Four places').toEqual([]);
});
