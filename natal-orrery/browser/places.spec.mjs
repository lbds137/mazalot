// The four places (TASK-68): everything the old row of tabs reaches is reached from a place, and the tabs can still be chosen.
import { test, expect, openChart, openInside, openCtl, faults, lowText, isPhone, PAGE, EXAMPLE } from './helpers.mjs';
import { readFile } from 'node:fs/promises';
test.use({ navMode: 'places' });
const place = (page, q) => page.locator(`[data-quarter=${q}]`).first().click();
const openList = async page => { const b = page.locator('[data-listfold]'); if (await b.isVisible() && await b.getAttribute('aria-expanded') !== 'true') await b.click(); };
// wait out every animation a fold started, however late the runner starts it: no fixed sleeps
const settle = page => page.evaluate(() => new Promise(r => requestAnimationFrame(() => Promise.all(document.querySelector('.places .grid').getAnimations({ subtree: true }).filter(a => a.effect && a.effect.getTiming().iterations !== Infinity).map(a => a.finished.catch(() => {}))).then(r))));
// two painted frames, so the layout after a programmatic scroll has settled: no fixed sleep
const raf2 = page => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));

test('every tab and every panel of the old tabs has a row in a place', async ({ page }) => {
  await openInside(page);
  const missing = await page.evaluate(() => {
    const T = window.T, rows = new Set(['chart', 'timing', 'together'].flatMap(q => T.quarterRows(q).map(r => r.base)));
    // taken from the old tabs' own lists, not from the lists of the places
    const panels = { jyotish: T.JY_SUBS, yours: T.YL_SUBS, world: T.WS_SUBS, pro: T.PRO_SUBS, western: T.WX_SUBS, timing: T.TIMING_GROUPS, alfonsine: [['hits'], ['parans'], ['stars'], ['consts']], reading: [['plain'], ['chart'], ['all']] };
    return T.TABS.map(t => t[0]).filter(t => t !== 'library') // the Library is a place itself
      .flatMap(t => panels[t] ? panels[t].map(([k]) => `${t}:${k}`) : [t]).filter(id => !rows.has(id));
  });
  expect(missing).toEqual([]);
});

test('a row for a part of a long panel leads to that part’s heading', async ({ page }) => {
  await openInside(page);
  await page.locator('#impfile').setInputFiles(EXAMPLE);
  // the row check below takes the panel for the part, so these are followed to the part itself
  for (const id of ['positions#True or mean node', 'positions#Zodiac and houses', 'reading:chart#AI reading', 'positions#Before birth']) {
    const q = await page.evaluate(id => ['chart', 'timing', 'together'].find(q => window.T.quarterRows(q).some(r => r.id === id)), id);
    expect(q, id).toBeTruthy();
    await place(page, q); await openList(page);
    const row = page.locator(`[data-row="${id}"]`);
    if (!await row.isVisible()) await page.locator('details.qgroup', { has: row }).locator('summary').click();
    await row.click();
    await expect.poll(() => page.evaluate(() => (document.activeElement.textContent || '').slice(0, 80)), id).toContain(id.split('#')[1]);
  }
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

test('at the head of a list, no switch of a system covers its name or its line, and choosing a level keeps the focus', async ({ page }) => {
  await openChart(page, { controls: false }); await place(page, 'chart'); await openList(page); await expect(page.locator('#menu [data-sysopen]')).toHaveCount(0); await page.locator('.qlist [data-sysopen]').click(); await expect(page.locator('.qlist [data-sysopen]')).toBeFocused();
  const rows = page.locator('.qlist .sysrow'); await expect(rows).toHaveCount(4);
  const covered = await rows.evaluateAll(l => l.filter(r => {
    const g = document.createRange(); g.selectNodeContents(r.querySelector('.syslab')); const t = g.getBoundingClientRect(), s = r.querySelector('.seg').getBoundingClientRect();
    return Math.min(t.right, s.right) - Math.max(t.left, s.left) > 1 && Math.min(t.bottom, s.bottom) - Math.max(t.top, s.top) > 1;
  }).map(r => r.textContent));
  expect(covered).toEqual([]); expect(await faults(page)).toEqual([]);
  for (const b of ['[data-sys="world:off"]', '[data-sys="yours:adv"]', '[data-adv="0"]', '[data-adv="1"]']) { await page.locator('.qlist ' + b).click(); await expect(page.locator('.qlist ' + b)).toBeFocused(); await expect(page.locator('.qlist ' + b)).toHaveAttribute('aria-pressed', 'true'); }
});

test('on a computer the list stands left of the wheel, which touches the panel, and folds to a strip that is remembered', async ({ page }, ti) => {
  test.skip(ti.project.name !== 'desktop', 'one column on the smaller screens'); await openChart(page, { controls: false }); await place(page, 'chart');
  const x = () => page.evaluate(() => Object.fromEntries([['list', '.qside'], ['wheel', '.wheelwrap'], ['panel', '.panel']].map(([k, s]) => { const r = document.querySelector(s).getBoundingClientRect(); return [k, [Math.round(r.left), Math.round(r.right), Math.round(r.top)]]; })));
  const open = await x(); expect(open.list[1]).toBeLessThan(open.wheel[0]); expect(open.wheel[1]).toBeLessThan(open.panel[0]); expect(open.panel[0] - open.wheel[1]).toBeLessThan(20); expect(new Set([open.list[2], open.wheel[2], open.panel[2]]).size).toBe(1);
  const fold = page.locator('[data-listfold]'); await expect(fold).toHaveAttribute('aria-expanded', 'true'); await fold.click();
  await expect(fold).toBeFocused(); await expect(fold).toHaveAttribute('aria-expanded', 'false'); await expect(fold).toHaveAccessibleName('Tools in Chart'); await expect(page.locator('#qlist')).toBeHidden();
  await settle(page); // the fold now animates: measure the strip once it has settled
  await expect(fold).toContainText('▸'); // the strip shows its arrow once the label has faded out
  const shut = await x(); expect(shut.list[1] - shut.list[0]).toBeLessThan(50); expect(shut.wheel[1] - shut.wheel[0]).toBeGreaterThan(open.wheel[1] - open.wheel[0]);
  await page.reload(); await expect(page.locator('#qlist')).toBeHidden(); await fold.click(); await expect(page.locator('#qlist')).toBeVisible();
  // below 1000 px it is the button over the panel again; and the head keeps its shape in a window between the two
  await page.setViewportSize({ width: 900, height: 900 }); await expect(page.locator('.qside')).toHaveCount(0); await expect(page.locator('.qmain > [data-listfold]')).toBeVisible();
  for (const width of [1000, 1100, 1200, 1300]) { await page.setViewportSize({ width, height: 900 }); await expect(page.locator('.qside')).toHaveCount(1); expect((await page.locator('header.top').boundingBox()).height, `${width}`).toBeLessThan(170); }
});

test('folding the side list moves nothing the reader sees, at the top and scrolled, in every place; reduced motion folds at once', async ({ page }, ti) => {
  test.skip(ti.project.name !== 'desktop', 'the folding side list is a computer layout'); await openInside(page); await page.locator('#impfile').setInputFiles(EXAMPLE); await expect(page.locator('.msgbar')).toContainText('Imported');
  // openInside, not openChart: the in-place fold is compared against a full render below, and that needs the page's T
  // what the reader sees: the wheel and the fold button her pointer is on. The panel's own text rewraps
  // with the wider column — that rewrap is the fold's purpose — so it is not pinned here.
  const mark = () => page.evaluate(() => {
    const r = document.querySelector('[data-listfold]').getBoundingClientRect();
    const wheel = document.querySelector('.wheelwrap').getBoundingClientRect().top;
    const grid = document.querySelector('.places .grid').getBoundingClientRect().top;
    return { y: Math.round(scrollY), wheel: Math.round(wheel), gridDoc: Math.round(grid + scrollY), btn: [Math.round(r.left), Math.round(r.top)] };
  });
  const held = (where, step, a, b, vp) => {
    if (vp) expect(Math.abs(b.wheel - a.wheel), `${where}: the wheel on the screen, ${step}`).toBeLessThanOrEqual(1);
    // the two forms of the button sit 10 px apart by design; the drift animates and no press loses it
    expect(Math.abs(b.btn[0] - a.btn[0]), `${where}: the button, ${step}`).toBeLessThanOrEqual(11);
    expect(Math.abs(b.btn[1] - a.btn[1]), `${where}: the button, ${step}`).toBeLessThanOrEqual(11);
  };
  // wait out every animation the fold started, however late the runner starts it: no fixed sleeps
  const press = async (where, vp) => {
    const a = await mark(); await page.evaluate(() => { window.__grid = document.querySelector('.places .grid'); });
    await page.locator('[data-listfold]').click(); await settle(page); const b = await mark();
    held(where, 'folded', a, b, vp);
    const c = await mark(); await page.locator('[data-listfold]').click(); await settle(page); const d2 = await mark();
    held(where, 'unfolded', c, d2, vp);
    // a full round trip brings the button back to where it started
    expect(Math.abs(d2.btn[0] - a.btn[0]), `${where}: the button comes back`).toBeLessThanOrEqual(1);
    expect(Math.abs(d2.btn[1] - a.btn[1]), `${where}: the button comes back`).toBeLessThanOrEqual(1);
    return [a, b, d2];
  };
  // the list is exactly its design width wide (the card's inner box): a classic scrollbar on a real desktop
  // eats the list's own scroll box, not the card's, so nothing the reader needs is clipped away
  expect(await page.evaluate(() => Math.round(document.getElementById('qlist').getBoundingClientRect().width)), 'the open list is exactly its design width').toBe(234);
  for (const q of ['chart', 'timing', 'together']) {
    await place(page, q); await page.evaluate(() => window.scrollTo(0, 0)); await raf2(page);
    const [a, b, d2] = await press(`${q} at the top`, true);
    expect(b.y, `${q}: the scroll stays at the top`).toBe(a.y); expect(d2.y, `${q}: the scroll stays at the top`).toBe(a.y);
    // no press ever rebuilt the DOM: the fold toggles classes in place, render() would throw the nodes away
    expect(await page.evaluate(() => document.querySelector('.places .grid') === window.__grid), `${q}: no rebuild`).toBe(true);
    await page.evaluate(() => window.scrollTo(0, 300)); await raf2(page);
    const [s0, s1, s2] = await press(`${q} scrolled`, false);
    // scrolled, the browser may shift the scroll a little to hold the text being read; the page's own
    // layout (the grid) stands still, and no fold runs the scroll away
    expect(Math.abs(s1.gridDoc - s0.gridDoc), `${q}: the page holds its place, folded`).toBeLessThanOrEqual(1);
    expect(Math.abs(s2.gridDoc - s0.gridDoc), `${q}: the page holds its place, unfolded`).toBeLessThanOrEqual(1);
    expect(Math.abs(s1.y - s0.y), `${q}: the page scroll, scrolled fold`).toBeLessThan(100); expect(Math.abs(s2.y - s1.y), `${q}: the page scroll, scrolled unfold`).toBeLessThan(100);
    expect(await page.evaluate(() => document.querySelector('.places .grid') === window.__grid), `${q}: no rebuild`).toBe(true);
  }
  // the in-place fold leaves exactly the button a full render would build
  const attrs = () => page.evaluate(() => { const b = document.querySelector('[data-listfold]'); return [b.getAttribute('aria-expanded'), b.getAttribute('aria-label') || '', b.title || '', b.textContent]; });
  await page.locator('[data-listfold]').click(); await settle(page);
  const inPlace = await attrs();
  await page.evaluate(() => T.render());
  expect(await attrs(), 'foldWide and render build the same button').toEqual(inPlace);
  await page.locator('[data-listfold]').click(); await settle(page); // open again for the reduced-motion leg
  // the fold animates by moving the grid column; with reduced motion set, nothing transitions
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('.places .grid')).transitionProperty)).toContain('grid-template-columns');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const sel of ['.places .grid', '.qside .listfold', '.qside .qlist']) {
    expect(await page.evaluate(s => getComputedStyle(document.querySelector(s)).transitionDuration.split(',').map(parseFloat).every(d => d === 0), sel), `no transition on ${sel}`).toBe(true);
  }
  await page.locator('[data-listfold]').click();
  await expect.poll(() => page.evaluate(() => document.querySelector('.qside').getBoundingClientRect().width), 'folded at once').toBeLessThan(50);
  await page.emulateMedia({ reducedMotion: null });
});

test('the pins and recent tools at the head of a list wrap inside it, however long their names', async ({ page }) => {
  await openInside(page); await page.locator('#impfile').setInputFiles(EXAMPLE); await expect(page.locator('.msgbar')).toContainText('Imported');
  const ids = await page.evaluate(() => window.T.findIndex().filter(e => e.id && e.label).sort((a, b) => b.label.length - a.label.length).map(e => e.id));
  await page.evaluate(ids => { localStorage.setItem('natal-orrery.pins', JSON.stringify(ids.slice(0, 6))); localStorage.setItem('natal-orrery.recent', JSON.stringify(ids.slice(6, 12))); }, ids); await page.reload();
  const wide = isPhone(page) ? [page.viewportSize().width] : [820, 1000, 1200, 1440];
  for (const width of wide) for (const q of ['chart', 'timing', 'together']) {
    await page.setViewportSize({ width, height: 900 }); await place(page, q); await openList(page);
    expect(await page.locator('.qlist .pinrow .chip').count(), `${q} at ${width}`).toBeGreaterThan(6);
    expect(await page.evaluate(() => {
      const list = document.querySelector('.qlist'), box = list.closest('.qside') || list, b = list.getBoundingClientRect();
      return [...(box.scrollWidth > box.clientWidth ? ['the list scrolls sideways'] : []), ...[...list.querySelectorAll('.pinrow .chip')].filter(c => c.getBoundingClientRect().right > b.right - 8 || c.scrollWidth > c.clientWidth + 1).map(c => c.textContent)];
    }), `${q} at ${width}`).toEqual([]);
  }
});

// one test for each place: all three in one outran its time limit on a busy machine, and the report showed only the row it had reached
for (const q of ['chart', 'timing', 'together']) test(`in ${q}, a press on a tool lights it where it stands: a new one joins the recent tools at the end and the others keep their order, no row moves and the list keeps its scroll`, async ({ page }) => {
  test.setTimeout(120000); if (isPhone(page) || page.viewportSize().width < 1000) await page.setViewportSize({ width: 1000, height: 800 });
  await openInside(page); await page.locator('#impfile').setInputFiles(EXAMPLE); await expect(page.locator('.msgbar')).toContainText('Imported');
  await page.evaluate(() => localStorage.setItem('natal-orrery.recent', JSON.stringify(['synastry#Black Moon', 'positions', 'aspects', 'synastry#Soul, Karaka']))); await page.reload();
  await page.emulateMedia({ reducedMotion: 'reduce' }); // no smooth scroll that runs on into the next press
  const moved = [];
  await place(page, q); const chips = () => page.locator('.qlist .pinrow [data-pin]').evaluateAll(l => l.map(e => e.dataset.pin)), order = await chips(); expect(order.length, q).toBeGreaterThan(1); let was = order;
  const kept = async id => { const now = await chips(), old = was.filter(x => now.includes(x)); expect(now, id).toEqual(was.includes(id) ? was : [...old, ...now.filter(x => !was.includes(x))]); expect(was.length - old.length, id).toBeLessThan(2); expect(now.length).toBeLessThan(5); was = now; };
  // the page is not scrolled past the head: its foot pushes the list up, and a longer panel then lets it down again
  const press = async (sel, id) => {
    const e = page.locator(sel); await page.evaluate(() => window.scrollTo(0, Math.min(scrollY, document.querySelector('.places .grid').getBoundingClientRect().top + scrollY))); await e.scrollIntoViewIfNeeded(); const y = (await e.boundingBox()).y; await e.click(); await expect(e).toHaveAttribute('aria-current', /.+/);
    await kept(id); if (/^(reading:chart|timing:w?periods|positions)#/.test(id)) return; // a box further down a longer panel: the page scrolls to it
    const by = Math.round((await e.boundingBox()).y - y); if (Math.abs(by) > 4) moved.push(`${q} ${id}: ${by}px`);
  };
  for (const id of await page.evaluate(q => window.T.quarterRows(q).map(r => r.id), q)) {
    const sel = `.qrow[data-row="${id}"]`; if (!await page.locator(sel).isVisible()) await page.locator('details.qgroup', { has: page.locator(sel) }).locator('summary').click(); await press(sel, id);
  }
  for (const id of await chips()) if (await page.locator(`.qlist .pinrow [data-pin="${id}"]`).count() && await page.evaluate(([q, id]) => window.T.quarterRows(q).some(r => r.id === id), [q, id])) { await page.locator(`.qlist .pinrow [data-pin="${id}"]`).click(); expect(await chips(), id).toEqual(was); }
  expect(moved).toEqual([]);
});

test('in a narrow window every chart style is inside the wheel card', async ({ page }) => {
  await openChart(page); for (const width of isPhone(page) ? [page.viewportSize().width] : [820, 1000, 1100, 1200, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => { const r = document.querySelector('.wheelwrap').getBoundingClientRect().right, s = document.querySelector('.wtools .seg.sm'); return [...s.querySelectorAll('button')].filter(b => b.getBoundingClientRect().right > Math.min(r, s.getBoundingClientRect().right) + 1).map(b => b.textContent); }), `${width}`).toEqual([]);
  }
});

test('the wheel can be put away: one line stays in its place, in every place and over a reload, and brings it back, as Find does', async ({ page }, ti) => {
  await openChart(page, { controls: false }); await place(page, 'chart');
  if (isPhone(page)) { await expect(page.locator('[data-wheelaway]')).toHaveCount(0); return; } // a phone folds the wheel to a line already
  const hide = page.locator('[data-wheelaway]'), line = page.locator('.wheelstrip [data-wheelfold]'), wheel = page.locator('.wheelwrap'), wide = async () => (await page.locator('.panel').boundingBox()).width, w0 = await wide();
  await hide.click(); await expect(line).toBeFocused(); await expect(line).toBeInViewport(); await expect(line).toContainText('Tropical'); await expect(wheel).toHaveCount(0); await expect(hide).toHaveCount(0);
  if (ti.project.name === 'desktop') expect(await wide()).toBeGreaterThan(w0 * 1.6);
  for (const q of ['timing', 'together', 'library', 'chart']) { await place(page, q); await expect(line, q).toBeVisible(); expect(await faults(page), q).toEqual([]); }
  await page.reload(); await expect(wheel).toHaveCount(0); await place(page, 'library'); await line.click(); await expect(wheel).toBeVisible(); await expect(page.locator('[data-ctltoggle=layer]')).toBeFocused();
  await place(page, 'chart'); await hide.click(); await page.locator('#findq').fill('draconic'); await page.locator('.findopt', { hasText: 'Draconic' }).first().click(); await expect(page.locator('.wheelwrap svg[role=group]')).toBeVisible();
});

test('every button of a panel that draws on the wheel brings back one that was put away, and text beside no wheel keeps a readable width', async ({ page }) => {
  test.skip(isPhone(page), 'a phone has no such button'); await openInside(page); await page.locator('#impfile').setInputFiles(EXAMPLE); await expect(page.locator('.msgbar')).toContainText('Imported');
  for (const [id, sel] of [['threads', '[data-thread]'], ['alfonsine:hits', '[data-act=toggle-alf]'], ['world:manazil', '[data-mansring]'], ['world:manazil', '[data-mansag]'], ['world:xiu', '[data-cringset]'], ['timing:slow', '[data-ephdate]'], ['western:wxdates', '[data-when]'], ['timing:now', '#tlhalo'], ['alfonsine:parans', '[data-paranjump]']]) {
    await page.evaluate(id => { const T = window.T; for (const k in T.S.threads) T.S.threads[k] = false; T.S.alfonsine = false; T.pinOpen(id); T.render(); }, id);
    await page.locator('[data-wheelaway]').click(); await expect(page.locator('.wheelwrap')).toHaveCount(0);
    await page.locator('.pane ' + sel).first().dispatchEvent('click'); await expect(page.locator('.wheelwrap'), `${id} ${sel}`).toBeVisible(); await expect(page.locator('.wheelwrap'), `${id} ${sel}`).toBeInViewport();
  }
  await page.setViewportSize({ width: 1440, height: 900 }); await page.locator('[data-wheelaway]').click();
  for (const id of ['world:manazil', 'synastry', 'jyotish:yogas']) { await page.evaluate(id => { window.T.pinOpen(id); window.T.render(); }, id); expect(await page.locator('.pane p').evaluateAll(l => Math.max(...l.map(e => e.getBoundingClientRect().width / parseFloat(getComputedStyle(e).fontSize)))), id).toBeLessThan(50); }
});

test('a list that fits the screen has every heading open; in a longer one a heading pressed stays where it is, and the others close where that lets it', async ({ page }) => {
  await openChart(page, { controls: false }); await place(page, 'chart'); await openList(page);
  const open = () => page.locator('.qgroup[open]').evaluateAll(l => l.map(x => x.dataset.qgroup)), head = n => page.locator(`.qgroup[data-qgroup="${n}"] > summary`);
  const press = async n => { await head(n).scrollIntoViewIfNeeded(); const y = (await head(n).boundingBox()).y; await head(n).click(); expect(Math.abs((await head(n).boundingBox()).y - y), n).toBeLessThan(2); };
  expect(await open()).toEqual(['Basics']);
  await press('Vedic'); expect(await open()).toContain('Vedic'); await press('Western'); expect(await open()).not.toContain('Vedic'); await press('Your layer'); expect(await open()).toContain('Your layer');
  await press('Vedic'); expect(await open()).not.toContain('Your layer');
  await page.locator('.qgroup[data-qgroup="Vedic"] .qrow').first().click(); await openList(page); expect(await open()).toContain('Vedic');
  await press('Vedic'); await expect(page.locator('.qgroup.holds .holdtag')).toBeVisible(); await expect(page.locator('.qgroup.holds')).toHaveAttribute('data-qgroup', 'Vedic');
  // a short list, as a new visitor has it on a screen it fits
  await page.setViewportSize({ width: Math.max(page.viewportSize().width, 390), height: 1180 }); await page.evaluate(() => localStorage.setItem('natal-orrery.advanced', 'false')); await page.reload(); await place(page, 'timing'); await openList(page);
  expect(await page.locator('.qgroup:not([open])').count()).toBe(0); expect(await page.locator('.qgroup').count()).toBeGreaterThan(0);
  expect(await page.locator('.qgroup').evaluateAll(l => l.filter(g => g.querySelectorAll('.qrow').length < 2).length)).toBe(0);
  // the narrow list has no scroller of its own: the page itself must hold a heading while the groups above it close
  await page.setViewportSize({ width: 820, height: 600 }); await page.evaluate(() => localStorage.removeItem('natal-orrery.advanced')); await page.reload(); await place(page, 'chart'); await openList(page);
  await press('Vedic'); expect(await open()).toContain('Vedic');
  await press('Western'); expect(await open()).not.toContain('Vedic');
});

test('a tool chosen with the keyboard takes the focus to the heading of its panel', async ({ page }) => {
  await openChart(page, { controls: false }); await place(page, 'chart'); await openList(page);
  await page.locator('[data-row=positions]').focus(); await page.keyboard.press('Enter'); await expect(page.locator('.panelhead h2')).toBeFocused(); await expect(page.locator('.panelhead h2')).toHaveText('Positions'); await expect(page.locator('.panelhead h2')).toBeInViewport();
});

test('what is typed stays, with the cursor, when the window crosses 640 or 1000 px', async ({ page }) => {
  await openChart(page, { controls: false }); const act = async a => { await page.locator('#menubtn').click(); await page.locator(`#menu [data-act=${a}]`).click(); }, size = page.viewportSize();
  for (const [a, id, text] of [['paste', '#pastetxt', '{"typed":1}'], ['notes', '#nt-overview', 'a note'], ['edit', '#f-name', 'A new name']]) {
    await page.setViewportSize(size); await act(a); await page.locator(id).fill(text); await page.locator(id).evaluate(e => e.setSelectionRange(2, 4));
    for (const width of [390, 820, 1180, 820, 390]) { await page.setViewportSize({ width, height: 844 }); await page.waitForTimeout(60); await expect(page.locator(id), `${id} at ${width}`).toHaveValue(text); await expect(page.locator(id)).toBeFocused(); expect(await page.locator(id).evaluate(e => [e.selectionStart, e.selectionEnd])).toEqual([2, 4]); }
    await page.locator(a === 'paste' ? '[data-act=paste-cancel]' : a === 'notes' ? '[data-act=notes-close]' : '[data-act=cancel]').click();
  }
});

test('the other fields keep what is typed too, with the focus, and it is saved when they are left', async ({ page }) => {
  await openInside(page); await page.locator('#impfile').setInputFiles(EXAMPLE); await expect(page.locator('.msgbar')).toContainText('Imported'); const h = 844;
  const turn = async (sel, text) => { for (const width of [1180, 820, 390, 820, 1180]) { await page.setViewportSize({ width, height: h }); await page.waitForTimeout(60); await expect(page.locator(sel), `${sel} at ${width}`).toHaveValue(text); await expect(page.locator(sel), `${sel} at ${width}`).toBeFocused(); } };
  const show = async id => { await page.setViewportSize({ width: 820, height: h }); await page.evaluate(id => { window.T.pinOpen(id); window.T.render(); }, id); };
  await show('positions'); await page.locator('#findq').fill('dasha'); await turn('#findq', 'dasha'); await expect(page.locator('#findres [role=option]').first()).toBeVisible(); await page.locator('#findq').fill('');
  await show('pro:harm'); await page.locator('#proharm').fill('17'); await turn('#proharm', '17'); await page.keyboard.press('Tab'); await expect.poll(() => page.locator('#proharm').evaluate(e => e.defaultValue)).toBe('17');
  await page.evaluate(() => { window.T.S.shakta = true; window.T.S.yLilith = true; }); await show('yours:ishta'); const dev = page.locator('[data-devmap]').first(), key = await dev.getAttribute('data-devmap'); await dev.fill('Matangi'); await turn(`[data-devmap="${key}"]`, 'Matangi'); await page.keyboard.press('Tab');
  await expect.poll(() => page.evaluate(k => Object.values(JSON.parse(localStorage.getItem('natal-orrery.devmap') || '{}')).map(m => m[k]), key)).toEqual(['Matangi']);
  await show('reading:chart'); for (const [sel, text] of [['#aikey', 'made-up-key'], ['#aimodel', 'made-up-model']]) { await page.locator(sel).fill(text); await turn(sel, text); await page.locator(sel).evaluate(e => { e.value = e.defaultValue; }); }
});

test('the question before a chart is removed keeps the focus over 1000 px, and any other control does too', async ({ page }) => {
  await openChart(page, { controls: false }); await page.setViewportSize({ width: 820, height: 900 }); await page.locator('#menubtn').click(); await page.locator('#menu [data-act=delete]').click(); await expect(page.locator('#delno')).toBeFocused();
  for (const width of [1180, 820]) { await page.setViewportSize({ width, height: 900 }); await page.waitForTimeout(60); await expect(page.locator('#delno'), `${width}`).toBeFocused(); }
  await page.locator('#delno').click(); await page.locator('[data-quarter=timing]').focus(); await page.setViewportSize({ width: 1180, height: 900 }); await page.waitForTimeout(60); await expect(page.locator('[data-quarter=timing]')).toBeFocused();
});

test('a window that grows or shrinks in height fits the headings again, and the folded strip keeps its button inside it', async ({ page }) => {
  test.skip(isPhone(page), 'for a computer'); await openChart(page, { controls: false }); await page.setViewportSize({ width: 1440, height: 600 }); await place(page, 'timing'); await openList(page);
  const shut = () => page.locator('.qgroup:not([open])').count(); await expect.poll(shut).toBeGreaterThan(0); await page.setViewportSize({ width: 1440, height: 2600 }); await expect.poll(shut).toBe(0); await page.setViewportSize({ width: 1440, height: 600 }); await expect.poll(shut).toBeGreaterThan(0);
  await page.locator('[data-listfold]').click(); await settle(page);
  // one box in both states: the folded button stays inside the strip, its arrow alone on the chip
  expect(await page.evaluate(() => { const k = document.querySelector('.qside.folded').getBoundingClientRect(), b = document.querySelector('.qside.folded .listfold').getBoundingClientRect();
    return [b.left >= k.left, b.right <= k.right, b.width < 46, b.width >= 24, b.height >= 24]; }), 'the folded strip keeps its button inside it, at or above the 24px target floor').toEqual([true, true, true, true, true]);
  await expect(page.locator('.qside.folded .listfold')).toContainText('▸');
});

test('through the whole slide the fading list and the wheel drawing hold their tops, both ways, at every wide width', async ({ page }, ti) => {
  test.skip(ti.project.name !== 'desktop', 'the folding side list is a computer layout'); test.setTimeout(300000);
  await openInside(page); await page.locator('#impfile').setInputFiles(EXAMPLE); await expect(page.locator('.msgbar')).toContainText('Imported'); await place(page, 'chart'); await settle(page);
  // one sampled rect pair per painted frame, from the press to the settle: nothing vertical may move
  // while the list fades (the button's box never changes) and nothing may move the wheel while the
  // column slides: the two toolbars over the wheel lay out against the open card's width, so their
  // rows are the same folded and open at any window width, with short or long chip texts. Once its
  // fade is done the list leaves the flow and rests out of sight a little higher; a hidden resting
  // spot is not pinned — only the frames the reader can see are.
  const take = async () => {
    await page.evaluate(() => { window.__f = []; window.__fstop = false; const rec = () => { const q = document.getElementById('qlist'), s = document.querySelector('.wheelwrap svg');
      window.__f.push([q.firstElementChild.getBoundingClientRect().top, s ? s.getBoundingClientRect().top : null, getComputedStyle(q).visibility]); if (!window.__fstop) requestAnimationFrame(rec); }; requestAnimationFrame(rec); });
    await page.locator('[data-listfold]').click(); await settle(page);
    await page.evaluate(() => { window.__fstop = true; });
    return page.evaluate(() => window.__f);
  };
  const sweep = async tag => {
    for (let width = 1000; width <= 1920; width += 40) {
      await page.setViewportSize({ width, height: 900 }); await settle(page);
      const fold = await take(), open = await take();
      for (const [dir, frames] of [['fold', fold], ['unfold', open]]) {
        const seen = frames.filter(f => f[2] === 'visible');
        expect(seen.length, `${tag} ${width} ${dir}: the list fades where it can be seen`).toBeGreaterThan(0);
        const r0 = seen[0][0], w0 = frames[0][1];
        expect(w0, `${tag} ${width}: the wheel is drawn`).not.toBeNull();
        for (const [i, [r, w, vis]] of frames.entries()) {
          if (vis === 'visible') expect(Math.abs(r - r0), `${tag} ${width} ${dir} frame ${i}: the fading list's first row holds its top`).toBeLessThanOrEqual(0.75);
          expect(Math.abs(w - w0), `${tag} ${width} ${dir} frame ${i}: the wheel drawing holds its top`).toBeLessThanOrEqual(0.75);
        }
      }
    }
  };
  await sweep('short');
  // long chip texts: a trial birth time on the layer chip, a dated moment on the date chip, every extra on the display chip
  const short = await page.evaluate(() => [...document.querySelectorAll('.ctlbar .chip')].map(b => b.textContent).join('|'));
  await page.evaluate(() => { const T = window.T; T.S.rectSec = 123; T.S.date = new Date('1799-06-15T12:00:00'); for (const k in T.S.threads) T.S.threads[k] = true; T.render(); });
  const long = await page.evaluate(() => [...document.querySelectorAll('.ctlbar .chip')].map(b => b.textContent).join('|'));
  expect(long.length, 'the long-text leg really lengthened the chips').toBeGreaterThan(short.length + 20);
  await sweep('long');
});

test('a removed chart leaves no read flag behind, and Got it in the Library moves the focus to the panel', async ({ page }) => {
  await openInside(page); await page.locator('#impfile').setInputFiles(EXAMPLE); await place(page, 'library');
  await page.evaluate(() => { const T = window.T; for (let i = 0; i < 400 && !T.currentFlags().length; i++) { T.S.date = new Date(+T.S.date + 30 * 864e5); T.clearCache(); } T.render(); });
  await page.locator('[data-flagok]').click(); await expect(page.locator('.pane h3').first()).toBeFocused();
  const seen = () => page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('natal-orrery.flagSeen') || '{}')).length); expect(await seen()).toBe(1);
  await page.locator('#menubtn').click(); await page.locator('#menu [data-act=delete]').click(); await page.locator('[data-act=delete-yes]').click(); expect(await seen()).toBe(0);
});

test('in the bar of the great periods a name that does not fit is shortened, not cut or dropped', async ({ page }) => {
  await openInside(page); await page.locator('#impfile').setInputFiles(EXAMPLE); await expect(page.locator('.msgbar')).toContainText('Imported'); await page.evaluate(() => { window.T.pinOpen('timing:periods'); window.T.render(); });
  const bad = await page.locator('.pane .bar > div').evaluateAll(l => l.filter(d => d.getBoundingClientRect().width > 17).filter(d => { const on = [...d.children].filter(c => getComputedStyle(c).display !== 'none'), b = d.getBoundingClientRect(), r = on[0] && on[0].getBoundingClientRect(); return on.length !== 1 || r.left < b.left - .5 || r.right > b.right + .5; }).map(d => `${d.title} ${Math.round(d.getBoundingClientRect().width)}px`));
  expect(await page.locator('.pane .bar > div').count()).toBeGreaterThan(3); expect(bad).toEqual([]);
});

test('a flag line that was read marks Timing and its row, and comes back for another flag', async ({ page }) => {
  await openInside(page); await page.locator('#impfile').setInputFiles(EXAMPLE); await place(page, 'chart');
  const line = page.locator('.flagbar:not(.big)'), mark = page.locator('[data-quarter=timing] .flagmark').first();
  // the first date from today on with a flag, so the test does not rest on the day it runs
  await page.evaluate(() => { const T = window.T; for (let i = 0; i < 400 && !T.currentFlags().length; i++) { T.S.date = new Date(+T.S.date + 30 * 864e5); T.clearCache(); } T.render(); });
  await expect(line).toBeVisible(); await expect(mark).toHaveCount(0);
  await page.locator('[data-flagok]').click(); await expect(line).toHaveCount(0); await expect(mark).toBeVisible();
  await place(page, 'timing'); await openList(page); await expect(page.locator('[data-row="yours:flags"] .flagmark')).toHaveCount(1); expect(await faults(page)).toEqual([]);
  const was = await page.evaluate(() => window.T.flagKey());
  await page.evaluate(was => { const T = window.T; for (let i = 0; i < 900 && (T.flagKey() === was || !T.flagKey()); i++) { T.S.date = new Date(+T.S.date + 30 * 864e5); T.clearCache(); } T.render(); }, was);
  await expect(line).toBeVisible(); await expect(mark).toHaveCount(0);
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

test('the menu reaches every setting, and a long flag takes one line on a phone', async ({ page }) => {
  await openChart(page, { controls: false });
  const menu = async sel => { await page.locator('#menubtn').click(); await page.locator(sel).click(); };
  for (const [id, control] of [['positions#Zodiac and houses', '[data-frame="houses:koch"]'], ['positions#True or mean node', '[data-node="mean"]'], ['aspects#Orbs', '[data-orb="lum:+"]']]) {
    await menu('#menu [data-setting="' + id + '"]'); await expect(page.locator(control)).toBeVisible();
  }
  await page.locator('#menubtn').click(); await expect(page.locator('#menu [data-theme-set]')).toHaveCount(3); await page.locator('[data-nav=tabs]').click();
  await menu('#menu [data-setting="aspects#Orbs"]'); await expect(page.locator('[data-orb="lum:+"]')).toBeVisible();
  await menu('[data-nav=places]');
  await openInside(page); await page.locator('#impfile').setInputFiles(EXAMPLE); await place(page, 'chart');
  await page.evaluate(() => { const T = window.T; for (let i = 0; i < 400 && !T.currentFlags().length; i++) { T.S.date = new Date(+T.S.date + 30 * 864e5); T.clearCache(); } T.render(); });
  const line = page.locator('.flagbar:not(.big)'), words = line.locator('.flagwords');
  for (const width of [360, 390]) {
    await page.setViewportSize({ width, height: 780 });
    await expect(line).toBeVisible(); await expect.poll(async () => (await line.boundingBox())?.height ?? Infinity).toBeLessThanOrEqual(60); // the resize redraws the bar
    expect(await words.evaluate(e => e.scrollWidth > e.clientWidth && e.offsetHeight < 30)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    // under the wheel drawing, with room for the words and both buttons big enough to hit
    expect(await line.evaluate(e => !!e.closest('.wheelwrap') && e.getBoundingClientRect().top >= e.closest('.wheelwrap').querySelector('svg').getBoundingClientRect().bottom)).toBe(true);
    const wide = (await words.boundingBox()).width; expect(wide).toBeGreaterThanOrEqual(150);
    await expect(line.getByRole('button', { name: 'See all transit flags' })).toHaveText('See all');
    for (const b of await line.locator('button').all()) { const r = await b.boundingBox(); expect(Math.min(r.width, r.height)).toBeGreaterThanOrEqual(24); }
  }
  // two or three flags name the planets only, and every name is on the screen
  await page.setViewportSize({ width: 360, height: 780 });
  for (const n of [2, 3]) {
    const names = await page.evaluate(n => { const T = window.T; T.S.date = new Date(Date.UTC(2000, 0, 1)); for (let i = 0; i < 3000; i++) { T.S.date = new Date(+T.S.date + 10 * 864e5); T.clearCache(); const f = T.currentFlags(); if (f.length === n) { T.render(); return f.map(x => x.name); } } return []; }, n);
    expect(names, `a date with ${n} flags`).toHaveLength(n);
    await expect(words).toHaveText(`${n} flags: ${names.join(', ')}`);
    await expect.poll(async () => (await line.boundingBox())?.height ?? Infinity).toBeLessThanOrEqual(60);
    expect(await words.evaluate(e => e.scrollWidth <= e.clientWidth && e.offsetHeight < 30), `${n} flags fit`).toBe(true);
  }
  // with the wheel folded the line is still shown, at the top
  await place(page, 'timing'); await expect(line).toBeVisible(); expect(await line.evaluate(e => !e.closest('.wheelwrap'))).toBe(true);
  await page.setViewportSize({ width: 1200, height: 800 }); await place(page, 'chart');
  await expect(line.locator('[data-ysubgo=flags]')).toHaveText('See transit flags');
  expect(await words.getAttribute('title'), 'a cut line gives its full words to the pointer').toBe((await words.textContent()).split(/flags?: /)[1]);
  const full = (await words.textContent()).split(' is in ')[1].split(',')[0];
  await words.evaluate(e => { e.textContent = '1 flag: short'; window.dispatchEvent(new Event('resize')); }); await expect(words, 'a line that fits has no title to read twice').not.toHaveAttribute('title', /./);
  await line.locator('[data-ysubgo=flags]').click(); await expect(page.locator('.flagbar.big')).toContainText(full);
});

test('on a phone Save and open stays at the foot of the birth form and covers no field', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto(PAGE);
  const save = page.locator('#chartform [type=submit]');
  await expect(save).toBeInViewport({ ratio: 1 });
  await page.locator('#fallback summary').click();
  const clear = id => page.evaluate(id => { const e = document.getElementById(id).getBoundingClientRect(), s = document.querySelector('#chartform [type=submit]').getBoundingClientRect(); return e.bottom <= s.top || e.top >= s.bottom; }, id);
  // a field that lies where the button stands is brought clear of it when it takes the focus
  await page.evaluate(() => { const e = document.getElementById('f-lat'), s = document.querySelector('#chartform [type=submit]'); scrollBy(0, e.getBoundingClientRect().top - s.getBoundingClientRect().top); });
  await page.locator('#f-lat').evaluate(e => e.focus()); expect(await clear('f-lat')).toBe(true);
  await page.locator('#f-place').focus(); expect(await clear('f-place')).toBe(true);
  // so are the checkbox, the time zone button and each place result reached with the arrow keys
  for (const sel of ['#f-tu', '#tzchange']) {
    await page.evaluate(sel => { const e = document.querySelector(sel), s = document.querySelector('#chartform [type=submit]'); document.activeElement.blur(); scrollBy(0, e.getBoundingClientRect().top - s.getBoundingClientRect().top); }, sel);
    await page.locator(sel).evaluate(e => e.focus()); expect(await clear(sel.slice(1))).toBe(true);
  }
  await page.locator('#f-q').focus(); await page.keyboard.type('Par'); await expect(page.locator('#res .opt').first()).toBeVisible();
  for (let i = 0; i < 8; i++) { await page.keyboard.press('ArrowDown'); expect(await clear(await page.locator('#res .opt.act').getAttribute('id'))).toBe(true); }
  await expect(save).toBeInViewport({ ratio: 1 });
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
  ['timing', 'timing:moon#Planetary hours', /^Planetary hours · /], ['timing', 'timing:moon#A month of the Moon', /^A month of the Moon$/], ['timing', 'timing:moon#Almanac', /^Almanac$/], ['timing', 'timing:moon#Muhurta', /^Muhurta: choosing a night$/],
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

test('on a date no firdar covers, the Firdaria tool says so', async ({ page }) => {
  await openInside(page); await page.locator('#impfile').setInputFiles(EXAMPLE);
  await openRowOf(page, 'timing', 'timing:wperiods#Persian Firdaria');
  await page.evaluate(() => { const T = window.T; T.S.date = new Date('1900-01-01T12:00:00Z'); T.clearCache(); T.render(); }); // before the made-up birth
  await expect(page.locator('.pane h3')).toHaveText('Persian Firdaria');
  await expect(page.locator('.pane')).toContainText('No firdar covers the selected date.');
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

test('no label is cut at the side of the tridents and the Tripataki diagram, on any day of a year', async ({ page }) => {
  await openInside(page); await page.locator('#impfile').setInputFiles(EXAMPLE); await expect(page.locator('.msgbar')).toContainText('Imported');
  expect(await page.evaluate(() => {
    const T = window.T, cut = new Set(), t0 = +T.S.date; let n = 0;
    for (const id of ['jyotish:trident', 'jyotish:tripataki']) for (let i = 0; i < 12; i++) {
      T.S.date = new Date(t0 + i * (id.endsWith('trident') ? 31 : 366) * 864e5); T.clearCache(); T.pinOpen(id); T.render();
      for (const v of document.querySelectorAll('.pane svg.jytri, .pane svg.jytrip')) { const b = v.getBoundingClientRect(); for (const t of v.querySelectorAll('text')) { const r = t.getBoundingClientRect(); n++; if (r.left < b.left - 1 || r.right > b.right + 1) cut.add(`${id}: ${t.textContent}`); } }
    }
    return [n > 500, ...cut];
  })).toEqual([true]);
});

test('without a birth time the overview names nothing as running now', async ({ page }) => {
  await openInside(page);
  await page.evaluate(() => { const T = window.T; T.loadChart({ id: 'u', name: 'Made-up', date: '1985-06-20', time: null, tz: 'UTC', lat: 40, lng: 20 }); T.S.tab = 'summary'; T.render(); });
  await expect(page.locator('.pane')).toContainText('Which astrology do you use?');
  await expect(page.locator('.pane')).not.toContainText(/Running now|antardasha|house profection/);
});
