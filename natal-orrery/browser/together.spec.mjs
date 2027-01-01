// The partner is picked in one place, and the dated rows of the period tables put their day on the wheel.
import { test, expect, openInside } from './helpers.mjs';
const made = (id, name, date) => ({ id, name, date, time: '12:00', tz: 'UTC', lat: 40, lng: 20 });
const THREE = [made('a', 'Made-up one', '1990-05-14'), made('b', 'Made-up two', '1985-06-20'), made('c', 'Made-up three', '1979-02-03')];
const three = page => page.evaluate(p => { T.CHARTS.splice(0, Infinity, ...p); T.loadChart(T.CHARTS[0]); T.S.partnerId = 'b'; T.render(); }, THREE);
const open = (page, id) => page.evaluate(id => { T.pinOpen(id); T.render(); }, id);

test.describe('in the four places', () => {
  test.use({ navMode: 'places' });

  test('two partners kept under one name read differently in the picker, the add list, the chip and the "With" line', async ({ page }) => {
    await openInside(page);
    const TWINS = [made('a', 'Made-up one', '1990-05-14'), made('b', 'Made-up twin', '1985-06-20'), made('c', 'Made-up twin', '1985-06-20')];
    await page.evaluate(p => { T.CHARTS.splice(0, Infinity, ...p); T.loadChart(T.CHARTS[0]); T.S.partnerId = 'b'; T.S.layer = 'composite'; T.render(); }, TWINS);
    await page.locator('[data-quarter=together]').first().click(); await open(page, 'synastry#Exact Cross-Aspects');
    const texts = sel => page.locator(sel).allTextContents();
    const partners = await texts('#partsel option'); expect(partners).toHaveLength(2); expect(new Set(partners).size, partners.join(' | ')).toBe(2);
    await expect(page.locator('#groupadd option[value=c]')).toHaveText(partners[1]);
    await page.locator('#groupadd').selectOption('c');
    await expect(page.locator('[data-groupdel=c]')).toHaveText(`${partners[1]} ×`);
    await page.locator('[data-quarter=chart]').first().click(); await page.evaluate(() => { T.S.layer = 'composite'; T.render(); });
    await expect(page.locator('.wheelwrap')).toContainText(`With ${partners[0]} + ${partners[1]}`);
  });

  test('the partner has one picker, at the top of a Together panel', async ({ page }) => {
    await openInside(page); await three(page);
    const picker = page.locator('#partsel'), all = page.locator('select[id^=partsel]');
    await page.locator('[data-quarter=together]').first().click();
    for (const id of ['synastry#Soul, Karaka', 'synastry#Black Moon', 'synastry#Exact Cross-Aspects', 'synastry#Kuta matching', 'synastry#Kuja', 'synastry#Yoni koota']) {
      await open(page, id); await expect(all, id).toHaveCount(1); await expect(picker, id).toBeVisible();
    }
    await picker.selectOption('c');
    await expect(picker).toHaveValue('c'); await expect(picker).toBeFocused();
    await open(page, 'reading:all'); await expect(all).toHaveCount(0); // every chart at once: nobody to pick
    // outside Together the wheel names the partner, and leads to the picker with the layer kept
    await page.locator('[data-quarter=chart]').first().click();
    await page.evaluate(() => { T.S.layer = 'composite'; T.render(); });
    await expect(all).toHaveCount(0);
    await expect(page.locator('.wheelwrap')).toContainText('With Made-up three');
    await page.getByRole('button', { name: 'Change partner' }).click();
    await expect(picker).toHaveValue('c'); await expect(picker).toBeFocused();
    expect(await page.evaluate(() => T.S.layer)).toBe('composite');
  });

  test('a period row puts its first day on the wheel, and keeps the focus', async ({ page }) => {
    await openInside(page); await three(page);
    const tables = [['timing:periods#Vimshottari', 'vad'], ['timing:periods#Yogini', 'yga'], ['timing:periods#Jaimini Chara', 'chm'], ['timing:wperiods#Persian Firdaria', 'fir'], ['timing:wperiods#Zodiacal Releasing', 'zr1'],
      ['jyotish:kalachakra', 'kcm'], ['dasha:moola', 'dxm'], ['jyotish:varsha#Mudda', 'mud'], ['jyotish:sudarsana', 'sudp'], ['jyotish:saturn', 'sade'], ['western:wxmoon', 'prph'], ['western:wxbound', 'bnd'], ['western:wxdec', 'dec1']];
    await page.evaluate(() => { for (const b of ['vedic:adv', 'west:adv']) { let e = document.querySelector(`[data-sys="${b}"]`); if (!e) { document.querySelector('[data-sysopen]')?.click(); e = document.querySelector(`[data-sys="${b}"]`); } e?.click(); } T.V5.kcDasha = true; }); // Kalachakra draws its dasha tables only when asked
    for (const [id, k] of tables) {
      await open(page, id);
      const buttons = page.locator(`.pane [data-k="${k}"]`);
      await expect(buttons.first(), id).toBeVisible();
      const when = await buttons.last().getAttribute('data-when');
      await buttons.last().click();
      const pressed = page.locator(`.pane [data-k="${k}"][data-when="${when}"]`);
      // the focus stays with the button, or goes with the page to a wheel that was off the screen
      await expect.poll(() => pressed.evaluate(e => document.activeElement === e || document.activeElement.classList.contains('wheelwrap')), id).toBe(true);
      expect(await page.evaluate(() => [T.S.layer, +T.S.date]), id).toEqual(['transits', +when]);
      expect(await pressed.evaluate(e => e.closest('tr').className), id).toContain('cur');
    }
    // Transit flags scans from the chosen date, and a press moves it: the pressed entry must come out the same again
    await open(page, 'yours:flags');
    const flag = page.locator('.pane [data-k="flag"]').last(), at = await flag.getAttribute('data-when');
    await flag.click();
    expect(await page.evaluate(() => [T.S.layer, +T.S.date])).toEqual(['transits', +at]);
    const same = page.locator(`.pane [data-k="flag"][data-when="${at}"]`);
    await expect.poll(() => same.evaluate(e => document.activeElement === e || document.activeElement.classList.contains('wheelwrap'))).toBe(true);
    // Next changes lists what is still to come: the list is held, so the pressed row does not drop out of it
    await open(page, 'timing:now#Time lords');
    const next = page.locator('.pane [data-k^="tl-"]'), rows = () => next.evaluateAll(l => l.map(e => `${e.dataset.k} ${e.dataset.when}`)), before = await rows(), first = next.first();
    const [k, w] = [await first.getAttribute('data-k'), await first.getAttribute('data-when')];
    await first.click();
    const held = page.locator(`.pane [data-k="${k}"][data-when="${w}"]`);
    await expect.poll(() => held.evaluate(e => document.activeElement === e || document.activeElement.classList.contains('wheelwrap'))).toBe(true);
    expect(await rows()).toEqual(before);
    // the last column counts from the date in the controls, which a press on a later row puts past the earlier ones
    const away = page.locator('.pane tr:has([data-k^="tl-"]) td:last-child');
    // the count is the one between the dates printed in the first column
    const begins = async i => Date.parse((await away.nth(i).locator('xpath=../td[1]').innerText()).split('\n')[0]);
    const count = d => `${d} day${d === 1 ? '' : 's'}`, last = await away.count() - 1;
    await expect(away.first()).toHaveText('the same day'); await expect(away.last()).toHaveText(`${count(Math.round((await begins(last) - await begins(0)) / 864e5))} after`);
    await next.last().click();
    await expect(away.first()).toHaveText(/^\d+ days? before$/);
    await expect(away.last()).toHaveText('the same day');
    // a period running at birth has no button, and a redacted page has none at all
    await open(page, 'timing:periods#Vimshottari');
    expect(await page.evaluate(() => [...document.querySelectorAll('.pane [data-k]')].every(e => +e.dataset.when > +T.BIRTH.date))).toBe(true);
    await page.evaluate(() => { T.S.redact = true; T.render(); });
    await expect(page.locator('.pane [data-k]')).toHaveCount(0);
  });

  test('the Synastry, Returns, eclipse and electional buttons draw on the wheel, and without a birth time the returns have none', async ({ page }) => {
    await openInside(page); await three(page);
    for (const [id, layer] of [['synastry#Exact Cross-Aspects', 'synastry'], ['pro:returns', 'return'], ['pro:returns', 'lunar']]) {
      await open(page, id); const chip = page.locator(`.pane [data-wheel="${layer}"]`).first(); await chip.click();
      expect(await page.evaluate(() => T.S.layer), layer).toBe(layer); await expect(chip, layer).toHaveAttribute('aria-pressed', 'true');
    }
    for (const id of ['yours:eclipses', 'western:wxelect']) {
      await open(page, id); const b = page.locator('.pane [data-wheel="transits"][data-when]').first(), when = await b.getAttribute('data-when');
      await b.click(); expect(await page.evaluate(() => [T.S.layer, +T.S.date]), id).toEqual(['transits', +when]);
    }
    await page.evaluate(p => { const c = { ...p, id: 'u', time: null }; T.CHARTS.splice(0, Infinity, c); T.loadChart(c); T.S.layer = 'tropical'; T.pinOpen('pro:returns'); T.render(); }, THREE[0]);
    await expect(page.locator('.pane .box').first()).toBeVisible();
    await expect(page.locator('.pane [data-wheel="return"], .pane [data-wheel="lunar"]')).toHaveCount(0);
  });

  test('the menu has no Settings rows while the birth form is open', async ({ page }) => {
    await openInside(page); await three(page);
    await page.locator('#menubtn').click(); await expect(page.locator('#menu [data-setting]')).not.toHaveCount(0);
    await page.locator('#menu [data-act=new]').click();
    await page.locator('#menubtn').click(); await expect(page.locator('#menu [data-setting]')).toHaveCount(0);
  });
});

test('in the old tabs the partner has one picker, over the wheel or in the panel', async ({ page }) => {
  await openInside(page); await three(page);
  await page.locator('[data-tab=synastry]').click();
  for (const layer of ['tropical', 'synastry', 'composite', 'davison']) {
    await page.evaluate(l => { T.S.layer = l; T.render(); }, layer);
    await expect(page.locator('select[id^=partsel]'), layer).toHaveCount(1);
  }
});

// #279: the tables here compare two birth charts, so on a joint layer the panel has to say why they do not move
for (const navMode of ['places', 'tabs']) test.describe(`on Composite and Davison, ${navMode}`, () => {
  test.use({ navMode });
  test('the panel says which two charts it compares, and leads to the joint aspects', async ({ page }) => {
    await openInside(page); await three(page);
    await page.evaluate(m => { if (m === 'places') T.pinOpen('synastry#Exact Cross-Aspects'); else T.S.tab = 'synastry'; T.render(); }, navMode);
    const note = page.locator('.pane .pairnote'), show = layer => page.evaluate(l => { T.S.layer = l; T.render(); }, layer);
    await show('synastry'); await expect(note).toHaveCount(0);
    for (const [layer, word, other] of [['composite', 'composite', 'Composite'], ['davison', 'Davison chart', 'Davison']]) {
      await page.evaluate(() => { T.S.group = []; T.render(); }); await show(layer);
      await expect(note).toContainText('Made-up one and Made-up two'); await expect(note).not.toContainText('added');
      await expect(note).toContainText(`do not change with the ${other} layer`);
      await page.evaluate(() => { T.S.group = ['c']; T.render(); });
      await expect(note).toContainText('The others added to the ' + word + ' are not in them.');
      await expect(page.locator('.pane')).toContainText('Exact Cross-Aspects');
      await note.getByRole('button', { name: 'Aspects' }).click();
      await expect(page.locator('.pane .box h3').filter({ hasText: other + ' aspects' })).toHaveCount(1);
      await page.evaluate(m => { if (m === 'places') T.pinOpen('synastry#Exact Cross-Aspects'); else T.S.tab = 'synastry'; T.render(); }, navMode);
    }
    await page.evaluate(() => { T.S.redact = true; T.render(); });
    await expect(note).not.toContainText('Made-up');
  });
});
