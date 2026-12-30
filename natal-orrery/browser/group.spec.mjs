// Composite and Davison charts for more than two people. Made-up charts only.
import { test, expect, openInside, isPhone, faults, lowContrast } from './helpers.mjs';
const made = (id, name, date, lng, time = '12:00') => ({ id, name, date, time, tz: 'UTC', lat: 40, lng });
const FOUR = [made('a', 'Made-up one', '1990-05-14', 170), made('b', 'Made-up two', '1985-06-20', -170), made('c', 'Made-up three', '1979-02-03', 180), made('d', 'Made-up four', '1982-11-09', 150, null)];
const start = (page, layer) => page.evaluate(([p, l]) => { T.CHARTS.splice(0, Infinity, ...p); T.loadChart(T.CHARTS[0]); T.S.partnerId = 'b'; T.S.group = []; T.S.layer = l; T.S.tab = 'inspect'; T.S.sel = null; T.render(); }, [FOUR, layer]);
const seen = page => page.evaluate(() => { const L = T.layer(); return { cap: L.caption, n: L.joint.length + 1, at: Object.fromEntries(L.inner.map(p => [p.id, [p.trop, p.agree]])), cusps: !!L.cusps }; });
const showPicker = async page => { if (!await page.locator('#groupadd').isVisible()) await page.evaluate(() => { T.pinOpen('synastry#Exact Cross-Aspects'); T.render(); }); };

test('people are added and taken out by name, and the choice is kept', async ({ page }) => {
  await openInside(page); await start(page, 'composite'); await showPicker(page);
  await page.locator('#groupadd').selectOption('c');
  expect((await seen(page)).cap).toContain('Made-up one + Made-up two + Made-up three');
  await expect(page.locator('#groupadd option[value=c]')).toHaveCount(0); await expect(page.locator('[data-groupdel=c]')).toBeVisible();
  expect(await page.evaluate(() => JSON.stringify(T.S.group))).toBe('["c"]');
  expect(await faults(page)).toEqual([]); expect(await lowContrast(page, '.groupsel')).toEqual([]);
  await page.locator('[data-groupdel=c]').click();
  expect((await seen(page)).n).toBe(2); await expect(page.locator('[data-groupdel]')).toHaveCount(0);
  await page.evaluate(() => { T.S.layer = 'synastry'; T.render(); }); await expect(page.locator('.groupsel')).toHaveCount(0); // a pair's comparison
});

test('a group composite is the mean direction, and a pair is the midpoint as before', async ({ page }) => {
  await openInside(page); await start(page, 'composite');
  const got = await page.evaluate(() => { const lon = b => b.nat.sun.trop, mine = T.NAT.sun.trop, two = T.layer().inner.find(p => p.id === 'sun').trop, B = lon(T.partnerBundle());
    T.S.group = ['c']; const p = T.layer().inner.find(p => p.id === 'sun'), C = lon(T.layer().joint[1]), r = Math.PI / 180, all = [mine, B, C], x = all.reduce((s, a) => s + Math.cos(a * r), 0) / 3, y = all.reduce((s, a) => s + Math.sin(a * r), 0) / 3;
    return { two, mid: Chart.midpoint(mine, B), three: p.trop, mean: (Math.atan2(y, x) / r + 360) % 360, agree: p.agree, R: Math.hypot(x, y) }; });
  expect(got.two).toBeCloseTo(got.mid, 8); expect(got.three).toBeCloseTo(got.mean, 8); expect(got.agree).toBeCloseTo(got.R, 8);
  // places a third of the wheel apart have no mean, and the page says so
  expect(await page.evaluate(() => T.circleMean([0, 120, 240]).agree)).toBeLessThan(1e-9);
  expect((await page.evaluate(() => T.circleMean([350, 10, 0]))).lon % 360).toBeCloseTo(0, 8);
});

test('a group Davison takes the average moment and place, across the date line', async ({ page }) => {
  await openInside(page); await start(page, 'davison');
  const got = await page.evaluate(() => { T.S.group = ['c']; const D = T.davisonOf(T.layer().joint); return [+D.date, D.lat, Math.abs(D.lng)]; });
  expect(got[0]).toBe(Math.round(['1990-05-14', '1985-06-20', '1979-02-03'].reduce((s, d) => s + Date.parse(d + 'T12:00Z'), 0) / 3)); expect(got[1]).toBeCloseTo(40, 8); expect(got[2]).toBeCloseTo(180, 6);
});

test('one untimed person takes the houses away, and every name stays out of the AI text', async ({ page }) => {
  await openInside(page); await start(page, 'davison');
  expect((await seen(page)).cusps).toBe(true);
  await page.evaluate(() => { T.S.group = ['c', 'd']; T.render(); }); const s = await seen(page);
  expect(s.cusps).toBe(false); expect(s.cap).toContain('one of the charts has no birth time'); expect(s.at.asc).toBeUndefined();
  expect(await page.evaluate(() => T.aiScrub('Made-up one, Made-up two, Made-up three and Made-up four'))).not.toContain('Made-up');
  // a chart that is gone, the active one and the partner are never counted twice
  expect(await page.evaluate(() => { T.S.group = ['a', 'b', 'gone', 'c', 'c']; return T.groupRecs().map(c => c.id); })).toEqual(['c']);
});

test('the cards name everyone and say what the average is worth', async ({ page }) => {
  await openInside(page); await start(page, 'composite');
  await page.evaluate(() => { T.S.group = ['c']; T.render(); });
  const txt = await page.evaluate(() => { const L = T.layer(), t = h => new DOMParser().parseFromString(h, 'text/html').body.textContent; return [t(T.compositeOverview(L)), t(T.compositeCard(L.inner.find(p => p.id === 'sun'), L))]; });
  expect(txt[0]).toContain('Made-up one + Made-up two + Made-up three'); expect(txt[0]).toContain('It does not say how any two of the people get on');
  for (const n of ['one', 'two', 'three']) expect(txt[1]).toContain('Made-up ' + n + ', tropical'); expect(txt[1]).toContain('How closely their places agree');
});

test('an untimed person added to a group gets their own noon warning, on the joint layers only', async ({ page }) => {
  await openInside(page); await start(page, 'composite');
  const note = page.locator('.pane .noonnote'), layer = l => page.evaluate(l => { T.S.layer = l; T.render(); }, l);
  await expect(note).toHaveCount(0);
  await page.evaluate(() => { T.S.group = ['d']; T.render(); });
  await expect(note).toContainText('No birth time for Made-up four');
  await layer('davison'); await expect(note).toContainText('No birth time for Made-up four');
  await layer('synastry'); await expect(note).toHaveCount(0); // synastry is the pair's
});

const three = (dates, lngs) => dates.map((d, i) => made('abc'[i], 'Made-up ' + ['one', 'two', 'three'][i], d, lngs[i]));
const load = (page, charts, layer) => page.evaluate(([p, l]) => { T.CHARTS.splice(0, Infinity, ...p); T.loadChart(T.CHARTS[0]); T.S.partnerId = 'b'; T.S.group = ['c']; T.S.layer = l; T.S.tab = 'inspect'; T.S.sel = null; T.render(); }, [charts, layer]);
const BORN = ['1990-05-14', '1985-06-20', '1979-02-03'];

for (const theme of ['dark', 'light']) test(`a group Davison says when the birthplaces are too spread for their mean longitude (${theme})`, async ({ page }) => {
  await page.addInitScript(t => localStorage.setItem('natal-orrery.theme', JSON.stringify(t)), theme); await openInside(page); await load(page, three(BORN, [0, 120, -120]), 'davison');
  const note = page.locator('.pane .davnote');
  await expect(note).toContainText('too far apart round the globe');
  expect(await faults(page)).toEqual([]); expect(await lowContrast(page, '.davnote')).toEqual([]);
  await page.evaluate(() => { T.S.layer = 'composite'; T.render(); }); await expect(note).toHaveCount(0);
  await load(page, three(BORN, [170, -170, 180]), 'davison'); await expect(note).toHaveCount(0); // close together, across the date line
  const untimed = three(BORN, [0, 120, -120]); untimed[2].time = null;
  await load(page, untimed, 'davison'); await expect(note).toHaveCount(0); // no rising sign or houses to doubt
  await load(page, three(BORN, [0, 120, -120]), 'davison');
  await page.evaluate(() => { T.S.synSid = true; T.render(); }); await expect(note).toContainText('too far apart round the globe'); // the sidereal frame too
  // a pair takes the midpoint of the shorter way, which is only in doubt when neither way is shorter
  const pair = lngs => load(page, three(BORN, lngs), 'davison').then(() => page.evaluate(() => { T.S.group = []; T.render(); }));
  await pair([0, 150, 0]); await expect(note).toHaveCount(0);
  await pair([-2, 179, 0]); await expect(note).toContainText('nearly on opposite sides');
});

test('a group composite never headlines an aspect of a point too spread out to average', async ({ page }) => {
  await openInside(page); await load(page, three(['1990-01-10', '1985-05-12', '1979-09-14'], [0, 0, 0]), 'composite');
  const got = await page.evaluate(() => { const L = T.layer(), loose = L.inner.filter(p => p.agree < .5).map(p => p.id), by = [...L.aspects].sort((x, y) => x.orb - y.orb), tight = by.find(a => !loose.includes(a.a) && !loose.includes(a.b));
    const cells = new DOMParser().parseFromString(T.compositeOverview(L), 'text/html').querySelectorAll('.kv > div'), cell = [...cells].find(c => c.textContent.startsWith('Closest aspect'));
    return { first: by[0] && [by[0].a, by[0].b], loose, want: tight && tight.orbStr, shown: cell ? cell.textContent : null }; });
  expect(got.first.some(id => got.loose.includes(id)), 'the fixture puts a loose point in the tightest aspect').toBe(true);
  if (got.want) expect(got.shown).toContain('orb ' + got.want); else expect(got.shown).toBeNull();
});
