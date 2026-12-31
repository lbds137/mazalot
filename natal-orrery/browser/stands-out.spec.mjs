// The What stands out box at the top of Summary. Made-up charts only.
import { test, expect, openChart, openInside, faults, lowContrast } from './helpers.mjs';
const lines = page => page.locator('.outlist [data-outrule]'), kinds = page => lines(page).evaluateAll(l => l.map(x => x.dataset.outrule));
const open = page => page.locator('.tabs [data-tab=summary]').click();

test('What stands out is the first box of Summary, holds at most five lines and prints its rules', async ({ page }) => {
  await openChart(page); await open(page);
  await expect(page.locator('.pane .box').first()).toHaveClass(/outbox/); await expect(page.locator('.pane .box').first()).toContainText("this tool's selection");
  const k = await kinds(page); expect(k.length).toBeGreaterThan(0); expect(k.length).toBeLessThanOrEqual(5); expect(k).toEqual(['angle', 'aspect', 'dignity', 'gathered', 'period'].filter(x => k.includes(x)));
  const rules = page.locator('.outrules'); await expect(rules.locator('ul')).toBeHidden(); await rules.locator('summary').click(); await expect(rules.locator('li')).toHaveCount(5); await expect(rules).toContainText('it does not say which matters most');
  await expect(page.locator('.pane .box', { hasText: 'One line from each of a few panels' })).toContainText('not counted, weighed or ranked');
  expect(await faults(page)).toEqual([]); expect(await lowContrast(page, '.outbox button,.outbox summary,.outbox li,.outbox p')).toEqual([]);
});

test('each line of What stands out opens its panel', async ({ page }) => {
  await openChart(page); await open(page);
  for (const k of await kinds(page)) {
    await open(page); await page.locator(`[data-outgo=${k}]`).click();
    const [tab, head] = { angle: ['positions', /Position/], aspect: ['aspects', /Aspect/], dignity: ['western', /Dignities/], gathered: ['positions', /Position/], period: ['timing', /dasha/i] }[k];
    await expect(page.locator(`.tabs [data-tab=${tab}]`)).toHaveAttribute('aria-selected', 'true'); await expect(page.locator('.pane')).toContainText(head);
  }
});

test('the box shows in Simple mode, and a system that is off takes its line with it', async ({ page }) => {
  await openChart(page, { advanced: false });
  if (await page.locator('.tabs [data-tab=summary]').count()) { await open(page); }
  await expect(page.locator('.outbox')).toBeVisible(); await expect.poll(() => kinds(page)).toContain('period');
  await page.locator('[data-sysopen]').first().click(); await page.locator('[data-sys="vedic:off"]').first().click();
  await expect.poll(() => kinds(page)).not.toContain('period');
  await page.locator('[data-sys="west:off"]').first().click(); await expect.poll(() => kinds(page)).not.toContain('dignity');
  await expect.poll(() => kinds(page), 'the degree aspect is Western, also with Vedic off').not.toContain('aspect'); await expect(page.locator('.outrules')).toContainText('No closest aspect while Western is off');
});

test('the five rules, each against a chart set by hand', async ({ page }) => {
  await openInside(page);
  const got = await page.evaluate(() => {
    const T = window.T; T.loadChart({ id: 'z', name: 'Made-up', date: '1991-01-01', time: '05:07', tz: 'UTC', lat: 0, lng: 0 });
    const by = f => Object.fromEntries(T.standsOut(f).map(x => [x.k, x])), N = T.NAT, put = (id, l) => { N[id].trop = l; N[id].sid = (l + 336) % 360; };
    const set = v => { Object.entries(v).forEach(([id, l]) => put(id, l)); T.setNatal(T.buildAspects()); };
    const base = { sun: 125, moon: 33.5, mercury: 171, venus: 183, mars: 95, jupiter: 215, saturn: 5, uranus: 260, neptune: 274, pluto: 214.5, asc: 71.3, mc: 340.2 }, out = {};
    ['west', 'vedic'].forEach(k => T.sysSet(k, 'adv')); set(base); out.none = by('trop');
    set({ ...base, venus: 340.9, mars: 72 }); out.angle = by('trop').angle; set({ ...base, venus: 251 }); out.desc = by('trop').angle; set({ ...base, venus: 72.4 }); out.off = by('trop').angle;
    set({ ...base, neptune: 260.01, uranus: 260, sun: 125, saturn: 5.5 }); out.slow = by('trop').aspect;
    set({ ...base, sun: 212, mercury: 214 }); out.four = by('trop').gathered; set({ ...base, uranus: 270.5, neptune: 274, saturn: 290 }); out.age = by('trop').gathered;
    set({ ...base, venus: 15 }); out.det = by('trop').dignity; set({ ...base, venus: 160.5 }); out.ic = by('trop').angle;
    set(base); out.sid = by('sid').dignity; return out;
  });
  expect(got.det.head).toContain('Venus in Aries, in detriment'); expect(got.det.says).toContain('across from its own sign');
  expect(got.ic.head).toMatch(/^Venus on the IC, the lowest point, 0°18/);
  expect(got.slow.head, 'the closest pair with a quicker planet in it').toBe('Sun square Jupiter, 0°00′ from exact');
  expect(got.none.angle).toBeUndefined(); expect(got.none.dignity.head).toBe('Sun in Leo and Venus in Libra, each in its own sign; Mercury in Virgo, exalted, and its own sign; Moon in Taurus, exalted; Mars in Cancer and Saturn in Aries, each in fall (tropical signs)');
  expect(got.angle.head).toMatch(/^Venus on the Midheaven, 0°42/); expect(got.angle.says).toContain('Mars on the Ascendant'); expect(got.desc.head).toMatch(/^Venus on the Descendant/); expect(got.off).toBeUndefined();
  expect(got.slow.head).not.toMatch(/Uranus.*Neptune|Neptune.*Uranus/);
  expect(got.four.head).toBe('Sun, Mercury, Jupiter and Pluto in Scorpio (tropical signs)'); expect(got.age, 'three slow planets alone are an age group').toBeUndefined();
  expect(got.sid.head).not.toContain('detriment');
});

test('with only Western on, the period line is the firdar, and it opens the Western periods', async ({ page }) => {
  await openChart(page); await open(page);
  await page.locator('[data-sysopen]').first().click(); await page.locator('[data-sys="vedic:off"]').first().click(); await open(page);
  const line = page.locator('.outlist [data-outrule=period]');
  await expect(line).toContainText(/Firdar of .+ \(main period\), until /);
  await line.locator('[data-outgo=period]').click();
  await expect(page.locator('.tabs [data-tab=timing]')).toHaveAttribute('aria-selected', 'true'); await expect(page.locator('.pane')).toContainText(/Firdaria/i);
});

test('without a birth time the box leaves out what would change with the hour, and says so', async ({ page }) => {
  await openInside(page);
  const got = await page.evaluate(() => { const T = window.T, out = [];
    for (let d = 1; d < 29; d++) { const c = { id: 'z' + d, name: 'Made-up', date: `1991-01-${String(d).padStart(2, '0')}`, time: null, tz: 'UTC', lat: 0, lng: 0 }; T.loadChart(c); T.S.tab = 'summary';
      const L = T.standsOut('trop'), ends = [0, 24].map(h => T.lonAt('Moon', new Date(Date.UTC(1991, 0, d, h)))), sure = Math.floor(ends[0] / 30) === Math.floor(ends[1] / 30);
      out.push({ kinds: L.map(x => x.k), period: (L.find(x => x.k === 'period') || {}).head, moonAspect: /Moon/.test((L.find(x => x.k === 'aspect') || {}).head), moonSign: /Moon/.test(L.filter(x => ['dignity', 'gathered'].includes(x.k)).map(x => x.head).join()), sure, note: /changed sign/.test(T.standsOutBox()) }); }
    return out; });
  for (const g of got) { expect(g.kinds).not.toContain('angle'); expect(g.moonAspect).toBe(false); if (!g.sure) expect(g.moonSign).toBe(false); if (!g.sure) expect(g.note).toBe(true); }
  for (const g of got) if (g.period) expect(g.period, 'the end date depends on the hour').not.toMatch(/until|\d{4}/);
  expect(new Set(got.map(g => g.sure)).size, 'both kinds of day are in the month').toBe(2); expect(new Set(got.map(g => g.kinds.includes('period'))).size, 'so are days with and without a sure period').toBe(2);
  const sun = await page.evaluate(() => { const T = window.T; T.loadChart({ id: 'y', name: 'Made-up', date: '1960-02-19', time: null, tz: 'UTC', lat: 0, lng: 0 }); return { signs: T.standsOut('trop').filter(x => ['dignity', 'gathered'].includes(x.k)).map(x => x.head).join(), box: T.standsOutBox() }; });
  expect(sun.signs, 'the Sun left Aquarius that day').not.toMatch(/\bSun\b/); expect(sun.box).toMatch(/Sun[^.]*changed sign that day/);
});

test('without a birth time the closest aspect shows only when one pair holds it all day, with no distance', async ({ page }) => {
  await openInside(page);
  const got = await page.evaluate(() => { const T = window.T, heads = [], ids = ['Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'], deg = [0, 60, 90, 120, 180];
    const sep = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
    for (let d = 1; d < 29; d++) { T.loadChart({ id: 'w' + d, name: 'Made-up', date: `1991-01-${String(d).padStart(2, '0')}`, time: null, tz: 'UTC', lat: 0, lng: 0 });
      const x = T.standsOut('trop').find(r => r.k === 'aspect'), closest = new Set();
      for (let h = 0; h <= 24; h += 3) { const L = ids.map(n => T.lonAt(n, new Date(Date.UTC(1991, 0, d, h)))); let best = [99];
        ids.forEach((p, i) => ids.forEach((q, j) => { if (j > i && !(i > 5 && j > 5)) deg.forEach(a => { const o = Math.abs(sep(L[i], L[j]) - a); if (o < best[0]) best = [o, p + ' ' + q]; }); })); closest.add(best[1]); }
      heads.push({ head: x && x.head, pairs: [...closest] }); }
    return heads; });
  for (const g of got) if (g.head) { expect(g.head).not.toContain('exact'); expect(g.pairs, g.head).toHaveLength(1); for (const n of g.pairs[0].split(' ')) expect(g.head).toContain(n); }
  expect(new Set(got.map(g => !!g.head)).size, 'some days have a sure pair and some do not').toBe(2);
});

test('with only Vedic on, the box keeps to the seven planets, names no aspect and opens sidereal positions', async ({ page }) => {
  await openChart(page); await open(page);
  await page.locator('[data-sysopen]').first().click(); await page.locator('[data-sys="west:off"]').first().click(); await open(page);
  expect(await kinds(page)).not.toContain('aspect'); await expect(page.locator('.outlist')).not.toContainText(/Uranus|Neptune|Pluto/);
  await page.locator('[data-outgo=dignity]').click();
  await expect(page.locator('.tabs [data-tab=positions]')).toHaveAttribute('aria-selected', 'true'); await expect(page.locator('.pane')).toContainText('Sidereal positions'); await expect(page.locator('.pane')).not.toContainText('Tropical positions');
});

test('each line opens the table in its own zodiac, whatever was open before', async ({ page }) => {
  await openChart(page); await open(page);
  await page.locator('[data-sysopen]').first().click(); await page.locator('[data-sys="west:off"]').first().click(); await open(page);
  await expect(page.locator('.outlist')).toContainText('(sidereal signs)'); await expect(page.locator('.outlist')).toContainText('(main period)');
  await page.locator('[data-outgo=dignity]').click(); await expect(page.locator('.pane')).toContainText('Sidereal positions');
  await open(page); const adv = page.locator('[data-sys="west:adv"]').first(); if (!await adv.isVisible()) await page.locator('[data-sysopen]').first().click(); await adv.click(); await open(page);
  await page.locator('[data-outgo=gathered]').click(); await expect(page.locator('.pane')).toContainText('Tropical positions');
});

test('an untimed day runs from midnight to midnight, also when the clocks change', async ({ page }) => {
  await openInside(page);
  const hours = await page.evaluate(() => ['2024-11-03', '2024-03-10', '2024-06-10'].map(date => { const T = window.T; T.loadChart({ id: date, name: 'Made-up', date, time: null, tz: 'America/New_York', lat: 40, lng: -74 }); const [a, b] = T.outDay(); return (b - a) / 36e5; }));
  expect(hours).toEqual([25, 23, 24]);
});

test('without a birth time the closest aspect is within its orb all day', async ({ page }) => {
  const orbs = { lum: 3 }; for (const n of ['Conjunction', 'Sextile', 'Square', 'Trine', 'Opposition']) orbs[n] = { on: true, orb: 0.5 }; // lum is the Sun's extra allowance, for its pairs only
  await page.addInitScript(o => localStorage.setItem('natal-orrery.orbs', o), JSON.stringify(orbs));
  await openInside(page);
  const got = await page.evaluate(() => { const T = window.T, out = [], sep = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
    for (let n = 0; n < 336; n++) { const m = Math.floor(n / 28), d = n % 28 + 1; T.loadChart({ id: 'o' + n, name: 'Made-up', date: `1991-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`, time: null, tz: 'UTC', lat: 0, lng: 0 });
      const x = T.standsOut('trop').find(r => r.k === 'aspect'); if (!x) continue;
      const pair = ['Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'].filter(p => new RegExp('\\b' + p + '\\b').test(x.head)); let worst = 0;
      for (let h = 0; h <= 24; h++) { const [a, b] = pair.map(p => T.lonAt(p, new Date(Date.UTC(1991, m, d, h)))); worst = Math.max(worst, Math.min(...[0, 60, 90, 120, 180].map(g => Math.abs(sep(a, b) - g)))); }
      out.push({ head: x.head, pair: pair.length, worst }); }
    return out; });
  expect(got.length, 'some days still have one').toBeGreaterThan(0);
  for (const g of got) { expect(g.pair, g.head).toBe(2); expect(g.worst, g.head).toBeLessThanOrEqual(/\bSun\b/.test(g.head) ? 3.5 : 0.5); }
  expect(got.some(g => /\bSun\b/.test(g.head) && g.worst > 0.5), 'the allowance let a Sun pair in').toBe(true);
});
