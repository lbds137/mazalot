// The four places (TASK-68): everything the old row of tabs reaches is reached from a place, and the tabs can still be chosen.
import { test, expect, openChart, openInside, openCtl, faults, lowText, isPhone, PAGE, EXAMPLE } from './helpers.mjs';
import { readFile } from 'node:fs/promises';
test.use({ navMode: 'places' });
const place = (page, q) => page.locator(`[data-quarter=${q}]`).first().click();
const openList = async page => { const b = page.locator('[data-listfold]'); if (await b.isVisible() && await b.getAttribute('aria-expanded') !== 'true') await b.click(); };

test('every tab and every panel of the old tabs has a row in a place', async ({ page }) => {
  await openInside(page);
  const missing = await page.evaluate(() => {
    const T = window.T, rows = new Set(['chart', 'timing', 'together'].flatMap(q => T.quarterRows(q).map(r => r.base)));
    // taken from the old tabs' own lists, not from the lists of the places
    const panels = { jyotish: T.JY_SUBS, yours: T.YL_SUBS, world: T.WS_SUBS, pro: T.PRO_SUBS, western: T.WX_SUBS, timing: T.TIMING_GROUPS, alfonsine: [['hits'], ['parans'], ['stars'], ['consts']], reading: [['chart'], ['all']] };
    return T.TABS.map(t => t[0]).filter(t => t !== 'library') // the Library is a place itself
      .flatMap(t => panels[t] ? panels[t].map(([k]) => `${t}:${k}`) : [t]).filter(id => !rows.has(id));
  });
  expect(missing).toEqual([]);
});

test('every row of every place opens its panel, named at its head, with no layout fault', async ({ page }) => {
  test.setTimeout(240000);
  await openInside(page);
  await page.locator('#impfile').setInputFiles(EXAMPLE);
  const bad = [];
  for (const q of ['chart', 'timing', 'together']) {
    await place(page, q);
    const ids = await page.evaluate(q => window.T.quarterRows(q).map(r => r.id), q);
    for (const id of ids) {
      await place(page, q); await openList(page);
      const row = page.locator(`[data-row="${id}"]`);
      if (await row.count() !== 1) { bad.push(`${q} ${id}: no row`); continue; }
      if (!await row.isVisible()) await page.locator('details.qgroup', { has: row }).locator('summary').click();
      await row.click();
      const here = await page.evaluate(() => window.T.pinHere() || '');
      const base = id.split('#')[0];
      if (!(here === base || (base === 'jyotish:dashas' && here.startsWith('dasha:')))) bad.push(`${q} ${id}: opened ${here}`);
      await expect(page.locator(`[data-quarter=${q}][aria-current=page]`)).toBeVisible();
      const name = await page.locator('.panelhead h2').textContent();
      if (!name) bad.push(`${q} ${id}: no name at the head`);
      const tabWord = (await page.locator('.pane').innerText()).match(/.{0,30}(?<![.\w])tabs?\b.{0,30}/i);
      if (tabWord) bad.push(`${q} ${id}: speaks of a tab: ${tabWord[0]}`);
      // a hidden picker may hold the choice of panel only: the list does that job, and nothing else
      const lost = await page.locator('.pane :is(.picker, .jygroups, .jypanels) button:not([data-jsub], [data-jgroup], [data-ysub], [data-wsub], [data-tgroup], [data-pro^="sub:"], [data-rsub], [data-v5^="wxSub:"])').allTextContents();
      if (lost.length) bad.push(`${q} ${id}: hidden with the picker: ${lost.join(', ')}`);
      await page.mouse.move(0, 0); // a pointer left over the wheel dims the other points on purpose
      bad.push(...(await faults(page)).map(f => `${q} ${id}: ${f}`), ...(await lowText(page)).low.map(f => `${q} ${id}: ${f}`));
    }
  }
  expect(bad).toEqual([]);
});

test('a place keeps the tool left in it, over a reload too', async ({ page }) => {
  await openChart(page, { controls: false });
  await place(page, 'chart'); await openList(page); await page.locator('[data-row=positions]').click();
  await place(page, 'timing');
  await expect(page.locator('.panelhead h2')).toHaveText('Now');
  await place(page, 'chart');
  await expect(page.locator('.panelhead h2')).toHaveText('Positions');
  await page.reload();
  await expect(page.locator('.panelhead h2')).toHaveText('Positions');
  await expect(page.locator('[data-quarter=chart][aria-current=page]')).toBeVisible();
});

test('the rows of a system that is off are counted, and Show them brings them back', async ({ page }) => {
  await openChart(page, { advanced: false });
  await place(page, 'chart'); await openList(page);
  await expect(page.locator('[data-row="world:bazi"]')).toHaveCount(0);
  await expect(page.locator('#qlist')).toContainText(/\d+ not shown/);
  await page.locator('[data-showhidden]').click();
  await expect(page.locator('[data-row="world:bazi"]')).toHaveCount(1);
  await expect(page.locator('#qlist details', { hasText: 'World' }).first()).toContainText('turns on World');
});

test('only Together changes the wheel, and hands it back', async ({ page }) => {
  await openChart(page, { controls: false });
  const second = JSON.parse(await readFile(EXAMPLE, 'utf8'));
  Object.assign(second.chart ?? second, { id: 'made-up-second', name: 'Second made-up chart', date: '1999-03-02' });
  await page.locator('#impfile').setInputFiles({ name: 'second.orrery.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(second)) });
  const layer = () => page.evaluate(() => JSON.parse(localStorage.getItem('natal-orrery.layer') || '"tropical"'));
  const before = await layer();
  await place(page, 'timing'); expect(await layer()).toBe(before);
  await place(page, 'together'); expect(await layer()).toBe('synastry');
  await place(page, 'chart'); expect(await layer()).toBe(before);
});

test('a new visitor lands on the Overview with the choice of systems', async ({ page }) => {
  await page.goto(PAGE); await page.locator('#impfile').setInputFiles(EXAMPLE);
  await expect(page.locator('.panelhead h2')).toHaveText('Overview');
  await expect(page.locator('.pane')).toContainText('Which astrology do you use?');
});

test('the Library holds Start here and About', async ({ page }) => {
  await openChart(page, { controls: false });
  await place(page, 'library');
  await page.locator('#qlist [data-tab=guide]').click();
  await expect(page.locator('.pane h3').first()).toHaveText('Start here');
  await expect(page.locator('[data-quarter=library][aria-current=page]')).toBeVisible();
  await page.locator('[data-about]').click();
  await expect(page.locator('footer')).toBeFocused();
});

test('on a phone the places are a bar at the foot, and the wheel folds to a line outside Chart', async ({ page }) => {
  test.skip(!isPhone(page), 'the phone layout');
  await openChart(page, { controls: false });
  const bar = page.locator('nav.quarters');
  expect((await bar.boundingBox()).y + (await bar.boundingBox()).height).toBeCloseTo(page.viewportSize().height, 0);
  await expect(page.locator('.wheelwrap svg').first()).toBeVisible();
  await place(page, 'timing');
  const line = page.locator('[data-wheelfold]');
  await expect(line).toHaveText(/^Wheel: .+ · show$/);
  await expect(page.locator('.wheelwrap svg')).toHaveCount(0);
  await line.click();
  await expect(page.locator('.wheelwrap svg').first()).toBeVisible();
  await page.locator('[data-findfold]').click();
  await expect(page.locator('#findq')).toBeFocused();
});

test('the old tabs can be chosen in the menu, and the choice stays', async ({ page }) => {
  await openChart(page, { controls: false });
  await page.locator('#menubtn').click(); await page.locator('[data-nav=tabs]').click();
  await expect(page.locator('.tabs [data-tab=positions]')).toBeVisible();
  await expect(page.locator('nav.quarters')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('.tabs [data-tab=positions]')).toBeVisible();
  await page.locator('#menubtn').click(); await page.locator('[data-nav=places]').click();
  await expect(page.locator('nav.quarters')).toBeVisible();
});

for (const theme of ['dark', 'light']) test(`the controls of the four places meet AA contrast and are 24px or more, ${theme} theme`, async ({ page }) => {
  await page.addInitScript(t => localStorage.setItem('natal-orrery.theme', JSON.stringify(t)), theme); await openChart(page);
  const low = [], small = [];
  const look = async where => {
    await page.mouse.move(0, 0);
    low.push(...(await lowText(page)).low.map(x => `${where}: ${x}`));
    small.push(...await page.evaluate(w => [...document.querySelectorAll('.quarters button, .qlist button, .qlist summary, .panelhead button, .wheelline button, [data-findfold], [data-listfold]')]
      .filter(e => { const r = e.getBoundingClientRect(); return r.width && r.height && (r.width < 24 || r.height < 24); }).map(e => `${w}: ${e.textContent.trim() || e.className}`), where));
  };
  for (const q of ['chart', 'timing', 'together', 'library']) {
    await place(page, q); await look(q);
    await openList(page); await page.evaluate(() => document.querySelectorAll('.qgroup').forEach(d => { d.open = true; })); await look(`${q}, list open`);
  }
  expect(low).toEqual([]); expect(small).toEqual([]);
});

test('a visitor of the old page comes back to the same panel, in its place', async ({ page }) => {
  await openChart(page, { controls: false });
  await page.evaluate(() => { for (const k of ['nav', 'quarter', 'quarterLast', 'quarterFolds']) localStorage.removeItem('natal-orrery.' + k); localStorage.setItem('natal-orrery.tab', '"jyotish"'); localStorage.setItem('natal-orrery.jsub', '"yogas"'); });
  await page.reload();
  await expect(page.locator('[data-quarter=chart][aria-current=page]')).toBeVisible();
  await openList(page);
  await expect(page.locator('[data-row="jyotish:yogas"]')).toHaveAttribute('aria-current', /.+/);
  await expect(page.locator('.pane')).not.toContainText('Something went wrong');
});

test('a panel keeps its Show on wheel button, and the legend reads as the layout does', async ({ page }) => {
  await openInside(page); await page.locator('#impfile').setInputFiles(EXAMPLE);
  await place(page, 'chart'); await openList(page);
  const row = page.locator('[data-row="alfonsine:hits"]');
  if (!await row.isVisible()) await page.locator('details.qgroup', { has: row }).locator('summary').click();
  await row.click();
  await expect(page.locator('.pane [data-act=toggle-alf]').first()).toBeVisible();
  await openCtl(page, 'display'); await page.locator('[data-legend]').click();
  await expect(page.locator('body')).toContainText("Off takes away that system's rows");
  await expect(page.locator('body')).not.toContainText("stay.', '");
});

test('choosing the old tabs from Together hands the wheel back', async ({ page }) => {
  await openChart(page, { controls: false });
  const second = JSON.parse(await readFile(EXAMPLE, 'utf8'));
  Object.assign(second.chart ?? second, { id: 'made-up-second', name: 'Second made-up chart', date: '1999-03-02' });
  await page.locator('#impfile').setInputFiles({ name: 'second.orrery.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(second)) });
  const kept = k => page.evaluate(k => JSON.parse(localStorage.getItem('natal-orrery.' + k)), k);
  await place(page, 'together'); expect(await kept('layer')).toBe('synastry');
  await page.locator('#menubtn').click(); await page.locator('[data-nav=tabs]').click();
  expect(await kept('layer')).not.toBe('synastry'); expect(await kept('wheelBefore')).toBe(null);
});
