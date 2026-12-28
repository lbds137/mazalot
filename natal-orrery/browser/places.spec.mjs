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
      // a tool of a split panel is opened by its own id, any other row by its panel
      if (!(here === id || here === base || (base === 'jyotish:dashas' && here.startsWith('dasha:')))) bad.push(`${q} ${id}: opened ${here}`);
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
    small.push(...await page.evaluate(w => [...document.querySelectorAll('.quarters button, .qlist button, .qlist summary, .panelhead button, .wheelline button, [data-findfold], [data-listfold], .pane .jumpbar button, #dxq, .pane [data-v5="dxSel:now"], .pane [data-cutall], .pane [data-cutq], .pane [data-alfzone]')]
      .filter(e => { const r = e.getBoundingClientRect(); return r.width && r.height && (r.width < 24 || r.height < 24); }).map(e => `${w}: ${e.textContent.trim() || e.className}`), where));
  };
  for (const q of ['chart', 'timing', 'together', 'library']) {
    await place(page, q); await look(q);
    await openList(page); await page.evaluate(() => document.querySelectorAll('.qgroup').forEach(d => { d.open = true; })); await look(`${q}, list open`);
  }
  await openRowOf(page, 'timing', 'jyotish:dashas'); await look('all dashas');
  await page.locator('[data-v5="dxSel:shoola"]').click(); await look('one dasha');
  await openRowOf(page, 'chart', 'world:manazil'); await look('manazil');
  await openRowOf(page, 'chart', 'alfonsine:stars'); await look('stars');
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

const addSecond = async page => {
  const second = JSON.parse(await readFile(EXAMPLE, 'utf8'));
  Object.assign(second.chart ?? second, { id: 'made-up-second', name: 'Second made-up chart', date: '1999-03-02' });
  await page.locator('#impfile').setInputFiles({ name: 'second.orrery.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(second)) });
};
const openRowOf = async (page, q, id) => {
  await place(page, q); await openList(page);
  const row = page.locator(`[data-row="${id}"]`);
  if (!await row.isVisible()) await page.locator('details.qgroup', { has: row }).locator('summary').click();
  await row.click();
};
// the row of each tool that shares a long panel, and the titles the panel then holds
const ALONE = [['timing', 'timing:periods#Vimshottari', /^Vimshottari dasha \(/], ['timing', 'timing:periods#Yogini', /^Yogini dasha /], ['timing', 'timing:periods#Jaimini Chara', /^Jaimini Chara dasha$/],
  ['timing', 'timing:wperiods#Annual', /^Annual & Monthly Profections$/], ['timing', 'timing:wperiods#Zodiacal Releasing', /^Zodiacal Releasing$/], ['timing', 'timing:wperiods#Persian Firdaria', /^Persian Firdaria \(/], ['timing', 'timing:wperiods#Hyleg', /^Hyleg & kadkhuda/],
  ['timing', 'timing:moon#Planetary hours',/^Planetary hours · /], ['timing', 'timing:moon#A month of the Moon', /^A month of the Moon$/], ['timing', 'timing:moon#Almanac', /^Almanac$/], ['timing', 'timing:moon#Muhurta', /^Muhurta: choosing a night$/],
  ['timing', 'timing:slow#Graphical ephemeris', /^Graphical ephemeris/], ['together', 'synastry#Soul, Karaka', /^Soul, Karaka & Gana /], ['together', 'synastry#Black Moon', /^Black Moon Lilith /],
  ['together', 'synastry#Exact Cross-Aspects', /^Exact Cross-Aspects /], ['together', 'synastry#Kuta matching', /^Kuta matching$/], ['together', 'synastry#Kuja', /^Kuja \(Manglik\)$/], ['together', 'synastry#Yoni koota', /^Yoni koota /]];

test('each tool of a shared panel has a row, and opens alone', async ({ page }) => {
  await openInside(page); await page.locator('#impfile').setInputFiles(EXAMPLE); await addSecond(page);
  const without = await page.evaluate(() => { const T = window.T, rows = new Set(['chart', 'timing', 'together'].flatMap(q => T.quarterRows(q).map(r => r.id)));
    return T.toolList().map(e => e.id).filter(id => /^(timing:(periods|wperiods|moon)|synastry)#/.test(id) && !rows.has(id)); });
  expect(without).toEqual([]);
  for (const [q, id, title] of ALONE) {
    await openRowOf(page, q, id);
    await expect(page.locator(`[data-row="${id}"]`), id).toHaveAttribute('aria-current', 'page');
    const titles = await page.locator('.pane h3').allTextContents();
    expect(titles, id).toHaveLength(1); expect(titles[0], id).toMatch(title);
    await expect(page.locator('.pane .plainline'), id).toHaveCount(1);
  }
  await openRowOf(page, 'together', 'synastry#Kuta matching'); // the table's inputs are named above it
  await expect(page.locator('.pane .lead')).toContainText(/Moon is in .+, pada \d, \w+; .+ is in .+, pada \d, \w+\./);
  await openRowOf(page, 'together', 'synastry#Yoni koota');
  await page.reload(); // the last one stays
  await expect(page.locator('.pane h3')).toHaveText(/^Yoni koota /);
  // the old tabs keep the panel whole
  await page.locator('#menubtn').click(); await page.locator('[data-nav=tabs]').click();
  expect(await page.locator('.pane h3').count()).toBeGreaterThan(3);
});

test('a pin or a saved place from before the split still opens a tool', async ({ page }) => {
  await openChart(page, { controls: false });
  for (const [tab, group, title] of [['timing', 'periods', /^Vimshottari dasha /], ['timing', 'wperiods', /^Annual & Monthly Profections$/], ['timing', 'moon', /^Planetary hours · /], ['synastry', '', /./]]) {
    await page.evaluate(([tab, group]) => { localStorage.removeItem('natal-orrery.parts'); localStorage.setItem('natal-orrery.tab', JSON.stringify(tab));
      if (group) localStorage.setItem('natal-orrery.v5', JSON.stringify({ ...JSON.parse(localStorage.getItem('natal-orrery.v5') || '{}'), tgroup: group })); }, [tab, group]);
    await page.reload();
    await expect(page.locator('.pane h3')).toHaveCount(1);
    await expect(page.locator('.pane h3')).toHaveText(title);
    await expect(page.locator('.pane')).not.toContainText('Something went wrong');
  }
});

test('All dashas is filtered by name, opens a dasha in place, and leads back', async ({ page }) => {
  await openChart(page, { controls: false });
  await openRowOf(page, 'timing', 'jyotish:dashas');
  await expect(page.locator('.pane [data-dxsec]')).toHaveCount(5);
  await expect(page.locator('#dxsel')).toHaveCount(0);
  await page.locator('#dxq').fill('shool');
  await expect(page.locator('.pane [data-dxn]:visible')).toHaveCount(2);
  await expect(page.locator('.pane [data-dxsec]:visible')).toHaveCount(1);
  await expect(page.locator('#dxq')).toBeFocused();
  await page.locator('[data-v5="dxSel:shoola"]').click();
  await expect(page.locator('.panelhead h2')).toHaveText('Shoola dasha');
  await expect(page.locator('#dxhead')).toBeFocused();
  await page.locator('[data-v5="dxSel:now"]').click();
  await expect(page.locator('[data-v5="dxSel:shoola"]')).toBeFocused();
  await expect(page.locator('#dxq')).toHaveValue('shool');
  await page.locator('#dxq').fill('zzz');
  await expect(page.locator('#dxnone')).toBeVisible();
  await page.locator('#dxq').fill('');
  await expect(page.locator('#dxnone')).toBeHidden();
  await page.locator('.pane [data-tjump=dxs4]').click();
  await expect(page.locator('#dxs4')).toBeFocused();
  await expect(page.locator('#dxs4 h4')).toBeInViewport();
});

test('the long tables open on the rows of this chart, filter every row, and show all', async ({ page }) => {
  await openChart(page, { controls: false });
  await openRowOf(page, 'chart', 'world:manazil');
  const rows = page.locator('.pane [data-cut=mans]'), shown = page.locator('.pane [data-cut=mans]:visible');
  await expect(rows).toHaveCount(28);
  const mine = await shown.count();
  expect(mine).toBeGreaterThan(0); expect(mine).toBeLessThan(28);
  await page.locator('#cut-mans').fill('Dabar');
  await expect(shown).toHaveCount(1);
  await page.locator('#cut-mans').fill('');
  await page.locator('[data-cutall=mans]').click();
  await expect(shown).toHaveCount(28);
  await expect(page.locator('[data-cutall=mans]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.pane [data-tjump=starstations]').click();
  await expect(page.locator('#starstations')).toBeFocused();
  for (const [id, all] of [['alfonsine:stars', 127], ['alfonsine:consts', 48]]) {
    await openRowOf(page, 'chart', id);
    const body = page.locator('#alftbody tr');
    await expect(page.locator('[data-alfzone=mine]')).toHaveAttribute('aria-current', 'true');
    expect(await body.count(), id).toBeLessThan(all);
    await page.locator('[data-alfzone=all]').click();
    await expect(body, id).toHaveCount(all);
  }
});

test('with Vedic off, or nothing to lock, a tool of its own says so', async ({ page }) => {
  await openChart(page, { controls: false });
  await addSecond(page);
  await openRowOf(page, 'together', 'synastry#Black Moon');
  await expect(page.locator('.pane h3')).toHaveText(/^Black Moon /);
  await openRowOf(page, 'together', 'synastry#Kuja');
  await page.evaluate(() => localStorage.setItem('natal-orrery.systems', JSON.stringify({ vedic: 'off' })));
  await page.reload();
  await expect(page.locator('.pane h3')).toHaveText('Kuja (Manglik)');
  await expect(page.locator('.pane')).toContainText('belongs to Vedic astrology, which is off');
});

test('below Advanced Vedic, or with no birth time, a period system of its own says so', async ({ page }) => {
  await openChart(page, { controls: false });
  await openRowOf(page, 'timing', 'timing:periods#Yogini');
  await page.evaluate(() => localStorage.setItem('natal-orrery.systems', JSON.stringify({ vedic: 'simple' })));
  await page.reload();
  await expect(page.locator('.pane h3')).toHaveText('Yogini dasha');
  await expect(page.locator('.pane')).toContainText('Set Vedic to Advanced');
  const chart = JSON.parse(await readFile(EXAMPLE, 'utf8'));
  chart.birth.time = null;
  await page.locator('#impfile').setInputFiles({ name: 'untimed.orrery.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ ...chart, name: 'Untimed (made-up)' })) });
  for (const [id, title] of [['timing:wperiods#Annual', 'Annual & Monthly Profections'], ['timing:wperiods#Persian Firdaria', 'Persian Firdaria']]) {
    await openRowOf(page, 'timing', id);
    await expect(page.locator('.pane h3'), id).toHaveText(title);
    await expect(page.locator('.pane'), id).toContainText('needs the birth time');
  }
});

test('the progressed Moon panel gives the places the older box gave, and a reload keeps the catalog on this chart', async ({ page }) => {
  await openChart(page, { controls: false });
  await openRowOf(page, 'timing', 'western:wxmoon');
  await expect(page.locator('.pane')).toContainText(/Progressed Moon at .+; progressed Sun at /);
  await openRowOf(page, 'chart', 'alfonsine:stars');
  await page.reload();
  await expect(page.locator('[data-alfzone=mine]')).toHaveAttribute('aria-current', 'true');
});

test('the Vimshottari panel shows all periods on request, each unfolding', async ({ page }) => {
  await openChart(page, { controls: false });
  await openRowOf(page, 'timing', 'timing:periods#Vimshottari');
  const all = page.locator('.pane summary', { hasText: 'Show all periods' });
  await all.click();
  const each = all.locator('xpath=..').locator(':scope > details');
  expect(await each.count()).toBeGreaterThan(8);
  await expect(each.filter({ hasText: '(now)' })).toHaveCount(1);
  await each.first().locator('summary').click();
  await expect(each.first().locator('tbody tr, tr:has(td)')).toHaveCount(9);
  expect((await all.boundingBox()).height).toBeGreaterThanOrEqual(24);
});

test('a button on a panel and on a dated row puts it on the wheel', async ({ page }) => {
  await openInside(page);
  await page.locator('#impfile').setInputFiles(EXAMPLE);
  const kept = k => page.evaluate(k => JSON.parse(localStorage.getItem('natal-orrery.' + k) || 'null'), k);
  const wheelDate = () => page.evaluate(() => +window.T.S.date);
  await place(page, 'timing');
  await page.locator('.pane [data-wheel=progressed]').click();
  expect(await kept('layer')).toBe('progressed');
  await expect(page.locator('.wheelwrap #layercap')).toBeVisible(); // on a phone the folded wheel opens
  await expect(page.locator('.pane [data-wheel=progressed]')).toHaveAttribute('aria-pressed', 'true');
  await openRowOf(page, 'timing', 'western:wxdates');
  const day = page.locator('.pane [data-when]').first(), when = +await day.getAttribute('data-when');
  await day.click();
  expect(await kept('layer')).toBe('transits');
  expect(await wheelDate()).toBe(when);
});

test('a press on a dated row leaves its list in place, and a redacted muhurta has no such button', async ({ page }) => {
  await openInside(page);
  await page.locator('#impfile').setInputFiles(EXAMPLE);
  const times = () => page.locator('.pane [data-when]').evaluateAll(bs => bs.map(b => b.dataset.when));
  for (const id of ['western:wxdates', 'timing:moon#Muhurta']) {
    await openRowOf(page, 'timing', id);
    const before = await times();
    expect(before.length).toBeGreaterThan(2);
    await page.locator('.pane [data-when]').nth(2).click();
    expect(await times()).toEqual(before);
  }
  await page.evaluate(() => { window.T.S.redact = true; window.T.render(); });
  await expect(page.locator('.pane [data-tmset^=muSel]').first()).toBeVisible();
  await expect(page.locator('.pane [data-when]')).toHaveCount(0);
});
