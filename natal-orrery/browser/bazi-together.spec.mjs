// TASK-130: Pillars together (BaZi year & cross-chart pillars for 2+ people, World · Advanced).
// Made-up charts only — never any real person's birth data.
import { test, expect, openChart, openInside, faults, lowText } from './helpers.mjs';

const once = ti => test.skip(ti.project.name !== 'desktop', 'no layout here: one size is enough');
// Made-up Ox-year chart (1997-02-12) — clashes with 2027 Goat Tai Sui
const OX = { id: 'ox-made-up', name: 'Made-up Ox', place: 'Nowhere', date: '1997-02-12', time: '10:30', tz: 'UTC', lat: 40, lng: 116 };
// Made-up Horse-year chart (2002-06-15) — harmonises with 2027 Goat Tai Sui (Six Harmony)
const HORSE = { id: 'horse-made-up', name: 'Made-up Horse', place: 'Nowhere', date: '2002-06-15', time: '14:00', tz: 'UTC', lat: 35, lng: 120 };
// Made-up Tiger-year chart (1998-05-20) — adds a third person to trigger 3-person group mode
const TIGER = { id: 'tiger-made-up', name: 'Made-up Tiger', place: 'Nowhere', date: '1998-05-20', time: '09:00', tz: 'UTC', lat: 31, lng: 121 };
// Made-up Monkey-year + Rat-year charts — guarantee a dated Water Three Harmony (Chen month, Apr 2027)
const MONKEY = { id: 'monkey-made-up', name: 'Made-up Monkey', place: 'Nowhere', date: '1992-05-15', time: '10:00', tz: 'UTC', lat: 30, lng: 115 };
const RAT = { id: 'rat-made-up', name: 'Made-up Rat', place: 'Nowhere', date: '1996-05-15', time: '10:00', tz: 'UTC', lat: 32, lng: 118 };
const UNTIMED_HORSE = { id: 'horse-untimed', name: 'Made-up untimed Horse', place: 'Nowhere', date: '2002-06-15', time: null, tz: 'UTC', lat: 35, lng: 120 };

const loadTogether = async (page, charts, groupIds = [], isoDate = '2027-06-15T04:00:00Z') => {
  await page.evaluate(([list, grp, iso]) => {
    T.CHARTS.splice(0, Infinity, ...list);
    T.loadChart(T.CHARTS[0]);
    T.S.partnerId = list.length > 1 ? list[1].id : '';
    T.S.group = grp;
    T.sysSet('world', 'adv');
    T.S.advanced = true;
    T.S.date = new Date(iso);
    T.clearCache();
    T.pinOpen('world:bazitogether');
    T.render();
  }, [charts, groupIds, isoDate]);
};

test('hidden in World Simple, visible in Advanced; reachable from Find, Library and Places', async ({ page }, ti) => {
  once(ti);
  await openChart(page, { advanced: false });
  await page.evaluate(() => { localStorage.setItem('natal-orrery.systems', JSON.stringify({ world: 'simple' })); });
  await page.reload();
  await page.locator('.tabs [data-tab=world]').click();
  await expect(page.locator('.pane [data-wsub="bazi"]')).toBeVisible();
  await expect(page.locator('.pane [data-wsub="bazitogether"]')).toHaveCount(0);

  // Switch to Advanced via Find
  await page.locator('#findq').fill('pillars together');
  await expect(page.locator('#findres [role=option]', { hasText: 'Pillars together' })).toBeVisible();
  await page.locator('#findres [role=option]', { hasText: 'Pillars together' }).click();
  await expect(page.locator('.pane h3').first()).toContainText('Pillars together');
  await expect(page.locator('.pane [data-wsub="bazitogether"]')).toHaveClass(/\bon\b/);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('natal-orrery.systems')).world)).toBe('adv');

  // Reachable in Library
  await page.locator('.tabs [data-tab=library]').click();
  await page.locator('#libq').fill('pillars together');
  await expect(page.locator('[data-lib="world:bazitogether"]')).toBeVisible();

  // Reachable in Places under Together -> Chinese pillars
  await page.evaluate(() => { localStorage.setItem('natal-orrery.nav', JSON.stringify('places')); });
  await page.reload();
  await page.locator('[data-quarter=together]').first().click();
  const row = page.locator('[data-row="world:bazitogether"]');
  if (!await row.isVisible()) await page.locator('details.qgroup', { has: row }).locator('summary').click();
  await row.click();
  await expect(page.locator('.panelhead h2')).toHaveText('Pillars together');
  await expect(page.locator('.pane h3').first()).toContainText('Pillars together');
});

test('single-chart empty state prompts to enter, import, or paste a second chart', async ({ page }, ti) => {
  once(ti);
  await openInside(page);
  await loadTogether(page, [OX], []);
  const txt = await page.locator('.pane').innerText();
  expect(txt).toContain('Only one chart');
  await expect(page.locator('.pane [data-act="new"]')).toBeVisible();
  await expect(page.locator('.pane [data-act="import"]')).toBeVisible();
  await expect(page.locator('.pane [data-act="paste"]')).toBeVisible();
});

test('pair view: Lichun/CNY note, Tai Sui warning + Harmony, Day Masters, single #partsel, and Show on wheel', async ({ page }, ti) => {
  once(ti);
  await openInside(page);
  await loadTogether(page, [OX, HORSE], [], '2027-02-05T04:00:00Z');
  const gapTxt = await page.locator('.pane').innerText();
  expect(gapTxt).toContain('Feb 4, 2027');
  expect(gapTxt).toContain('Feb 6, 2027');
  expect(gapTxt).toContain('running BaZi year is 2027 丁未');
  expect(gapTxt).toContain('sits between the two');

  await loadTogether(page, [OX, HORSE], [], '2027-06-15T04:00:00Z');
  const txt = await page.locator('.pane').innerText();
  expect(txt).toContain('Made-up Ox');
  expect(txt).toContain('Made-up Horse');
  expect(txt).toContain('Tai Sui warnings for 2027');
  expect(txt).toContain('Chong Tai Sui');
  expect(txt).toContain('Six Harmony');
  expect(txt).toContain('Day Masters');
  expect(txt).toContain('Day (spouse palace)');
  expect(txt).toContain('Joint alliances and completion dates');

  // Show on wheel switches to transits on a pair with a dated joint alliance (Shen + Zi -> Chen month 2027)
  await loadTogether(page, [MONKEY, RAT], [], '2027-06-15T04:00:00Z');
  const btns = page.locator('.pane [data-wheel="transits"]');
  expect(await btns.count()).toBeGreaterThan(0);
  await expect(btns.first()).toHaveText('Show on wheel');
  await btns.first().click();
  expect(await page.evaluate(() => T.S.layer)).toBe('transits');

  // Single #partsel across Old tabs on all 4 layers
  await page.evaluate(() => { localStorage.setItem('natal-orrery.nav', JSON.stringify('tabs')); });
  await page.reload();
  await loadTogether(page, [OX, HORSE], [], '2027-06-15T04:00:00Z');
  for (const layer of ['tropical', 'synastry', 'composite', 'davison']) {
    await page.evaluate(l => { T.S.layer = l; T.render(); }, layer);
    await expect(page.locator('select[id^=partsel]'), `old tabs ${layer}`).toHaveCount(1);
  }

  // Single #partsel in Places
  await page.evaluate(() => { localStorage.setItem('natal-orrery.nav', JSON.stringify('places')); });
  await page.reload();
  await loadTogether(page, [OX, HORSE], [], '2027-06-15T04:00:00Z');
  await expect(page.locator('select[id^=partsel]')).toHaveCount(1);
});

test('group of 3+: #groupadd works on synastry layer, pair overview + details render, removing returns to 2', async ({ page }, ti) => {
  once(ti);
  await openInside(page);
  await page.evaluate(() => { localStorage.setItem('natal-orrery.nav', JSON.stringify('places')); });
  await page.reload();
  await loadTogether(page, [OX, HORSE, TIGER], [], '2027-06-15T04:00:00Z');
  await page.evaluate(() => { T.S.layer = 'synastry'; T.render(); });
  // #groupadd must be visible on world:bazitogether even while S.layer is synastry
  const groupAdd = page.locator('#groupadd');
  await expect(groupAdd).toBeVisible();
  await groupAdd.selectOption('tiger-made-up');
  await expect(page.locator('[data-groupdel="tiger-made-up"]')).toBeVisible();
  await expect(page.locator('.pane .bzt-pair')).toHaveCount(3);
  const txt = await page.locator('.pane').innerText();
  expect(txt).toContain('Made-up Ox × Made-up Horse');
  expect(txt).toContain('Made-up Ox × Made-up Tiger');
  expect(txt).toContain('Made-up Horse × Made-up Tiger');
  await expect(page.locator('.pane .bzt-pair').first()).toHaveAttribute('open', '');
  await expect(page.locator('.pane .bzt-pair').nth(1)).not.toHaveAttribute('open', '');
  await page.locator('.pane .bzt-pair').nth(1).locator('summary').click();
  await expect(page.locator('.pane .bzt-pair').nth(1)).toHaveAttribute('open', '');

  // Removing 3rd chart returns to 2-person layout (no .bzt-pair details)
  await page.locator('[data-groupdel="tiger-made-up"]').click();
  await expect(page.locator('.pane .bzt-pair')).toHaveCount(0);
  await expect(page.locator('[data-groupdel="tiger-made-up"]')).toHaveCount(0);
});

test('untimed chart omits only that person\'s Hour pillar and Public mode hides names & Show on wheel', async ({ page }, ti) => {
  once(ti);
  await openInside(page);
  await loadTogether(page, [MONKEY, UNTIMED_HORSE, RAT], ['rat-made-up'], '2027-06-15T04:00:00Z');
  const txt = await page.locator('.pane').innerText();
  expect(txt).toContain('Without a birth time for Made-up untimed Horse');
  expect(txt).toContain('Hour: —');
  // Other two people still show their Hour pillars
  const hourMatches = (txt.match(/Hour: —/g) || []).length;
  expect(hourMatches).toBe(1);
  // Ensure Show on wheel buttons exist before redaction so the count=0 assertion is non-vacuous
  expect(await page.locator('.pane [data-wheel="transits"]').count()).toBeGreaterThan(0);

  await page.evaluate(() => { T.S.redact = true; T.render(); });
  const red = await page.locator('.pane').innerText();
  expect(red).not.toContain('Made-up Monkey');
  expect(red).not.toContain('Made-up untimed Horse');
  expect(red).not.toContain('Made-up Rat');
  expect(red).toContain('Chart 1');
  expect(red).toContain('Chart 2');
  expect(red).toContain('Chart 3');
  await expect(page.locator('.pane [data-wheel="transits"]')).toHaveCount(0);
});

test('desktop and 390px phone: dark & light themes pass layout, overflow, picker bounds, and AA contrast (2 and 3 people)', async ({ page }, ti) => {
  test.skip(ti.project.name !== 'desktop', 'explicit desktop + 390px checks');
  await openInside(page);
  await page.evaluate(() => { localStorage.setItem('natal-orrery.nav', JSON.stringify('places')); });
  await page.reload();

  for (const vp of [{ name: 'desktop', width: 1280, height: 900 }, { name: 'phone390', width: 390, height: 844 }]) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    for (const grp of [[], ['tiger-made-up']]) {
      await loadTogether(page, [OX, HORSE, TIGER], grp, '2027-06-15T04:00:00Z');
      await page.evaluate(() => { T.S.layer = 'synastry'; T.render(); });
      for (const theme of ['dark', 'light']) {
        await page.evaluate(t => { document.documentElement.dataset.theme = t; }, theme);
        const tag = `${vp.name} ${grp.length ? '3p' : '2p'} ${theme}`;
        const personDetails = page.locator('.pane details.bzt-person');
        const expectedPeople = grp.length ? 3 : 2;
        await expect(personDetails, `${tag} person details count`).toHaveCount(expectedPeople);
        if (theme === 'dark') {
          await expect(personDetails.nth(0), `${tag} first person open`).toHaveAttribute('open', '');
          for (let i = 1; i < expectedPeople; i++) {
            await expect(personDetails.nth(i), `${tag} person ${i + 1} collapsed`).not.toHaveAttribute('open', '');
            await expect(personDetails.nth(i).locator('summary'), `${tag} person ${i + 1} count`).toContainText(/contacts?$/);
          }
          await personDetails.nth(1).locator('summary').click();
          await expect(personDetails.nth(1), `${tag} person 2 toggles open`).toHaveAttribute('open', '');
        }
        await page.evaluate(() => document.querySelectorAll('.pane details.jyguess, .pane details.bzt-pair, .pane details.bzt-person').forEach(d => { d.open = true; }));
        await expect(page.locator('.pane'), `${tag} no error`).not.toContainText('Something went wrong');
        await expect(page.locator('.pane .bzt-pair'), `${tag} pair details count`).toHaveCount(grp.length ? 3 : 0);
        expect(await faults(page), `${tag} faults`).toEqual([]);
        const low = await lowText(page);
        expect(low.low, `${tag} contrast`).toEqual([]);
        const check = await page.evaluate(() => {
          const vw = window.innerWidth;
          const tws = [...document.querySelectorAll('.pane .tw')].map(el => ({ sw: el.scrollWidth, cw: el.clientWidth }));
          const btns = [...document.querySelectorAll('.pane [data-wheel="transits"]')].map(el => {
            const r = el.getBoundingClientRect();
            const tw = el.closest('.tw');
            const maxR = tw ? tw.getBoundingClientRect().right : vw;
            return { text: el.textContent.trim(), left: r.left, right: r.right, maxR };
          });
          const cells = [...document.querySelectorAll('.pane table td')].map(el => {
            const r = el.getBoundingClientRect();
            return { left: r.left, right: r.right, text: el.textContent.trim().slice(0, 30) };
          });
          const pickers = [...document.querySelectorAll('.pane #partsel, .pane #groupadd, .pane [data-groupdel]')].map(el => {
            const r = el.getBoundingClientRect();
            return { id: el.id || el.dataset.groupdel, left: r.left, right: r.right };
          });
          return {
            vw,
            docOverflow: document.documentElement.scrollWidth > vw + 1,
            overflowTws: tws.filter(x => x.sw > x.cw + 1),
            clippedBtns: btns.filter(b => b.left < 0 || b.right > b.maxR + 1 || b.right > vw + 1),
            clippedCells: cells.filter(c => c.left < 0 || c.right > vw + 1),
            clippedPickers: pickers.filter(p => p.left < 0 || p.right > vw + 1)
          };
        });
        expect(check.docOverflow, `${tag} doc overflow`).toBe(false);
        expect(check.overflowTws, `${tag} overflowing tables`).toEqual([]);
        expect(check.clippedBtns, `${tag} clipped buttons`).toEqual([]);
        expect(check.clippedCells, `${tag} clipped cells`).toEqual([]);
        expect(check.clippedPickers, `${tag} clipped pickers`).toEqual([]);
      }
    }
  }
});
