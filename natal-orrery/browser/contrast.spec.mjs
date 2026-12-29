// The text of every tab, section, chart style and layer against what it is drawn on, from the colours the browser computes (WCAG AA).
import { test, expect, openChart, openCtl, lowText } from './helpers.mjs';
test.beforeEach(({}, ti) => test.skip(ti.project.name !== 'desktop', 'the colours are the same at every size'));
for (const theme of ['dark', 'light']) test(`all text meets AA contrast in the ${theme} theme, in every section`, async ({ page }) => {
  test.setTimeout(180000);
  await page.addInitScript(t => localStorage.setItem('natal-orrery.theme', JSON.stringify(t)), theme); await openChart(page);
  const low = {}, seen = { views: 0, texts: 0 };
  const look = async where => { const { n, low: l } = await page.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; })).then(() => lowText(page)); seen.views++; seen.texts += n; for (const x of l) (low[x] ??= []).push(where); };
  const press = sel => page.evaluate(s => document.querySelector(s).click(), sel);
  const all = (sel, attr) => page.locator(sel).evaluateAll((l, a) => [...new Set(l.map(e => a ? e.getAttribute(a) : e.value))], attr);
  await look('start'); const tabs = await all('.tabs [data-tab]', 'data-tab'); expect(tabs.length).toBeGreaterThan(8);
  await openCtl(page, 'display'); await press('[data-thread="stars"]'); await expect(page.locator('details.starlist')).toHaveCount(1); await press('details.starlist tr[data-ring="star:2"]');
  await page.locator('.wheelwrap [data-house="1"]').focus(); await page.keyboard.press('ArrowRight'); await expect(page.locator('.ringhint')).toBeVisible(); await look('the star list with a star open, and the ring hint');
  await press('[data-thread="stars"]');
  for (const t of tabs) {
    await press(`.tabs [data-tab="${t}"]`); await look(t);
    const groups = page.locator('.pane [data-jgroup]'); // Jyotish: open each group in turn
    for (let g = 0; g < Math.max(1, await groups.count()); g++) {
    if (await groups.count()) { await groups.nth(g).click(); await look(`${t} group ${g}`); }
    const subs = await page.locator('.pane .subnav button').evaluateAll(l => l.map(e => [...e.attributes].filter(a => a.name.startsWith('data-')).map(a => `[${a.name}="${a.value}"]`).join('')));
    // a switch inside one section is gone when the next section is open
    for (const s of subs.filter(Boolean)) if (await page.locator('.pane .subnav button' + s).count()) { await press('.pane .subnav button' + s); await look(`${t} ${s}`); }
    }
  }
  await press(`.tabs [data-tab="${tabs[0]}"]`);
  const views = await all('[data-view]', 'data-view'); expect(views.length).toBeGreaterThan(2);
  for (const v of views) { await press(`[data-view="${v}"]`); await look(`view ${v}`); }
  await press('[data-view="wheel"]');
  await openCtl(page, 'date'); await look('the Date panel');
  await openCtl(page, 'layer');
  const layers = await all('[data-layer]', 'data-layer'); expect(layers.length).toBeGreaterThan(7);
  for (const l of layers) { await press(`[data-layer="${l}"]`); await look(`layer ${l}`); }
  await press('[data-layer="tropical"]'); // the cards of a planet, a house, a nakshatra and a mansion
  for (const c of ['.pt[data-id="moon"]', '[data-house="7"]', '[data-ring="nak:3"]', '[data-ring="mans:3"]']) { await page.locator(c).first().press('Enter'); await look(`card ${c}`); }
  expect(seen.views).toBeGreaterThan(80); expect(seen.texts).toBeGreaterThan(20000);
  expect(Object.entries(low).map(([x, w]) => `${x} in ${w.length} view(s), first: ${w[0]}`)).toEqual([]);
});
