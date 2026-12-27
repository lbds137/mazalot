// Every tool of the page has one row (src/app/tools.js): Find leads to it, and the Library lists it.
import { test, expect, openChart, openInside } from './helpers.mjs';
const once = ti => test.skip(ti.project.name !== 'desktop', 'no layout here: one size is enough');
const PAIR = [{ id: 'a', name: 'Made-up one', date: '1990-05-14', time: '08:20', tz: 'UTC', lat: 40, lng: 20 }, { id: 'b', name: 'Made-up two', date: '1985-06-20', time: '12:00', tz: 'UTC', lat: 40, lng: 20 }];
const pair = page => page.evaluate(p => { T.CHARTS.splice(0, Infinity, ...p); T.loadChart(T.CHARTS[0]); T.S.partnerId = 'b'; T.render(); }, PAIR);
const allOn = page => page.evaluate(() => { for (const b of ['vedic:adv', 'west:adv', 'world:adv']) { let e = document.querySelector(`[data-sys="${b}"]`); if (!e) { document.querySelector('[data-sysopen]').click(); e = document.querySelector(`[data-sys="${b}"]`); } e.click(); } T.S.advanced = true; T.render(); });

test('every panel and every dasha has a row, with a line in plain words and an id of its own', async ({ page }, ti) => {
  once(ti); await openInside(page);
  const r = await page.evaluate(() => {
    const rows = T.toolList(), ids = rows.map(e => e.id), all = ids.concat(T.dashaList().map(e => e.id)), has = k => ids.some(i => i.split('#')[0] === k);
    const subs = [['jyotish', T.JY_SUBS], ['yours', T.YL_SUBS], ['world', T.WS_SUBS], ['western', T.WX_SUBS], ['pro', T.PRO_SUBS]].flatMap(([t, L]) => L.map(x => `${t}:${x[0]}`));
    return { subs: subs.length, missing: subs.filter(k => !has(k)), twice: all.filter((x, i) => all.indexOf(x) !== i), bare: rows.concat(T.dashaList()).filter(e => !e.line || !e.label || /undefined/.test(e.line + e.label + e.kw)).map(e => e.id), dashas: T.dashaList().length };
  });
  expect(r.subs).toBeGreaterThan(50); expect(r).toMatchObject({ missing: [], twice: [], bare: [], dashas: 49 });
});

test('every row opens its own tool', async ({ page }, ti) => {
  once(ti); test.setTimeout(180000); await openInside(page); await pair(page); await allOn(page);
  const bad = await page.evaluate(() => T.toolList().concat(T.dashaList()).flatMap(e => {
    T.findGo(e); const pane = document.querySelector('.pane'), [, tab] = e.go[0], [a, v] = e.go[e.go.length - 1], at = document.activeElement, no = [];
    if (T.S.tab !== tab) no.push('tab ' + T.S.tab);
    if (a === 'part' && !(/^H[34]$/.test(at.tagName) && at.textContent.trim().replace(/^\d+ · /, '').startsWith(v))) no.push('heading not found');
    if (a === 'dasha' && document.querySelector('#dxsel')?.value !== v) no.push('dasha not chosen');
    const b = e.go.find(g => /^data-(?!tab)/.test(g[0])); if (b) { const el = pane.querySelector(`[${b[0]}="${b[1]}"]`); if (!el || !(el.classList.contains('on') || el.getAttribute('aria-pressed') === 'true')) no.push('panel not open'); }
    if (/Something went wrong/.test(pane.textContent)) no.push('error');
    return no.length ? [e.id + ': ' + no.join(', ')] : [];
  }));
  // the panels whose names are written in the tab itself
  const own = await page.evaluate(() => [['alfonsine', 'alfsub'], ['reading', 'rsub'], ['timing', 'tgroup']].flatMap(([t, a]) => { document.querySelector(`.tabs [data-tab=${t}]`).click(); return [...new Set([...document.querySelectorAll(`.pane [data-${a}]`)].map(b => t + ':' + b.dataset[a]))]; }).map(k => [k, T.toolList().some(e => e.id.split('#')[0] === k)]));
  expect(own.length).toBeGreaterThanOrEqual(11); expect(own.filter(x => !x[1])).toEqual([]);
  // this pair has no Black Moon or node locks, so that part has nothing to show and its row opens Synastry itself
  const locks = await page.evaluate(() => { document.querySelector('.tabs [data-tab=synastry]').click(); return /Black Moon Lilith/.test(document.querySelector('.pane').textContent); });
  expect(bad).toEqual(locks ? [] : ['synastry#Black Moon: heading not found']);
});

test('a tool inside a long panel comes into view, clear of what stays at the top', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await openInside(page); await pair(page); await allOn(page);
  for (const id of ['timing:moon#Muhurta', 'timing:periods#Jaimini Chara', 'dasha:shoola', 'synastry#Exact Cross-Aspects', 'synastry#Kuja', 'positions#Before birth']) {
    await page.evaluate(id => T.findGo(T.toolList().concat(T.dashaList()).find(e => e.id === id)), id); await expect.poll(async () => { const y = () => page.evaluate(() => scrollY), a = await y(); await page.waitForTimeout(100); return await y() - a; }).toBe(0);
    const seen = await page.evaluate(id => { const h = id.startsWith('dasha:') ? document.querySelector('#dxsel') : document.activeElement, r = h.getBoundingClientRect(), hit = document.elementFromPoint(r.left + Math.min(r.width / 2, 40), r.top + r.height / 2); return { id, inside: r.top >= 0 && r.bottom <= innerHeight, clear: !!hit && (hit === h || h.contains(hit)) }; }, id);
    expect.soft(seen).toEqual({ id, inside: true, clear: true });
  }
});

test('Find finds single dashas and the tools inside long panels, main ones first', async ({ page }, ti) => {
  once(ti); await openInside(page); const find = q => page.evaluate(q => T.findSearch(q).map(e => e.label), q);
  for (const q of ['void of course', 'length of life', 'crossings', 'chart hits', 'day ruler', 'luck pillars']) expect(await find(q), q).not.toEqual([]);
  const d = await find('dasha'); expect(d).toContain('Vimshottari dasha'); expect(d.indexOf('Vimshottari dasha')).toBeLessThan(5);
  expect((await find('muhurta'))[0]).toMatch(/^Muhurta/); expect((await find('shoola')).some(x => /Shoola/.test(x))).toBe(true); expect((await find('kuja')).join()).toContain('Kuja'); expect((await find('orbs'))[0]).toBe('Orbs');
});

test('the Library sorts by tradition or by purpose, filters as you type, and opens what you press', async ({ page }) => {
  await openChart(page); await page.locator('.tabs [data-tab=library]').click(); const pane = page.locator('.pane'), groups = pane.locator('#liblists > .libgroup');
  await expect(pane.locator('[data-libby=tradition]')).toHaveAttribute('aria-pressed', 'true'); await expect(groups).toHaveCount(5);
  await expect(groups.first()).toHaveJSProperty('open', true); await expect(groups.nth(1)).toHaveJSProperty('open', false);
  await pane.locator('[data-libby=purpose]').click(); await expect(pane.locator('[data-libby=purpose]')).toBeFocused(); expect(await groups.count()).toBeGreaterThan(12); await expect(groups.first()).toContainText('Chart: Basics');
  await pane.locator('#libq').fill('muhurta'); await expect(pane.locator('#libq')).toBeFocused(); await expect(pane.locator('[data-lib="timing:moon#Muhurta"]')).toBeVisible(); await expect(pane.locator('[data-lib="positions"]')).toHaveCount(0);
  await pane.locator('#libq').fill('shoola'); await pane.locator('[data-lib="dasha:shoola"]').click(); await expect(page.locator('#dxsel')).toHaveValue('shoola');
  // the choices are kept, and a damaged one falls back
  await page.reload(); await page.locator('.tabs [data-tab=library]').click(); await expect(page.locator('[data-libby=purpose]')).toHaveAttribute('aria-pressed', 'true');
  await page.evaluate(() => localStorage.setItem('natal-orrery.library', '{"by":"x","open":7}')); await page.reload(); await page.locator('.tabs [data-tab=library]').click(); await expect(page.locator('[data-libby=tradition]')).toHaveAttribute('aria-pressed', 'true');
});

test('in Simple the Library still lists everything, says what a press turns on, and a fold you open stays open', async ({ page }) => {
  await openChart(page, { advanced: false }); await page.locator('.tabs [data-tab=library]').click(); const west = page.locator('[data-libgroup="Western"]');
  await west.locator('summary').click(); await expect(west.locator('[data-lib="timing:wperiods#Persian Firdaria"]')).toBeVisible(); await expect(west).toContainText('Turns on Western (Advanced).');
  await page.locator('#libq').fill('graphical'); await expect(page.locator('.pane')).toContainText('Switches to Advanced.'); await page.locator('#libq').fill('');
  await page.locator('.tabs [data-tab=aspects]').click(); await page.locator('.tabs [data-tab=library]').click(); await expect(west).toHaveJSProperty('open', true);
  await west.locator('[data-lib="timing:wperiods#Persian Firdaria"]').click(); await expect(page.locator('.pane')).toContainText('Persian Firdaria'); expect(await page.evaluate(() => JSON.parse(localStorage.getItem('natal-orrery.systems')))).toEqual({ west: 'adv' });
});

test('Varshaphal and Tripataki agree on the year, in either order and on both sides of the birthday', async ({ page }, ti) => {
  once(ti); await openInside(page); await pair(page); await allOn(page);
  const r = await page.evaluate(() => {
    const at = (day, order) => { T.CUR.id += 'x'; /* the cache goes by chart: start with none */ return order.map(sub => { T.S.date = new Date(day + 'T12:00:00Z'); T.findGo(T.toolList().find(e => e.id === 'jyotish:' + sub)); return document.querySelector('.pane').innerText; }); };
    const [v1, t1] = at('2026-12-01', ['varsha', 'tripataki']), [t2, v2] = at('2026-12-01', ['tripataki', 'varsha']), [t3] = at('2026-02-01', ['tripataki']);
    T.S.date = new Date('2026-12-01T12:00:00Z'); T.render(); const year = t => (/(\d{4}) to \d{4}, running year/.exec(t) || [])[1];
    return { wrong: [v1, t1, t2, v2, t3].filter(t => /Something went wrong|Invalid/.test(t)).length, years: [t1, t2, t3, document.querySelector('.pane').innerText].map(year) };
  });
  expect(r).toEqual({ wrong: 0, years: ['2026', '2026', '2025', '2026'] });
});

test('a system that is off can be turned on from its group in the Library', async ({ page }) => {
  await openChart(page, { advanced: false }); await page.locator('.tabs [data-tab=library]').click(); const g = page.locator('[data-libgroup="World"]');
  await expect(g.locator('summary')).toContainText('off'); await g.locator('summary').click(); await g.getByRole('button', { name: 'Turn on World' }).click(); await expect(g.locator('summary')).toBeFocused();
  await expect(page.locator('.tabs [data-tab=world]')).toHaveCount(1); await expect(g.locator('summary')).not.toContainText('off'); await expect(g).toHaveJSProperty('open', true);
});

test('a group opened just before leaving the Library is still open on the way back', async ({ page }, ti) => {
  once(ti); await openChart(page); await page.locator('.tabs [data-tab=library]').click();
  expect(await page.evaluate(() => { const g = () => document.querySelector('[data-libgroup="World"]'), tab = t => document.querySelector(`.tabs [data-tab=${t}]`).click(), out = []; for (let i = 0; i < 2; i++) { g().querySelector('summary').click(); tab('aspects'); tab('library'); out.push(g().open); } return out; })).toEqual([true, false]);
});
