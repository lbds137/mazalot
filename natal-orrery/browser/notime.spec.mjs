// TASK-128: What holds without a birth time — Simple-first panel with three short plain-language
// boxes first, then a collapsible Full list (closed in Simple, open in Advanced) covering all twelve
// bodies, specialist tools, and all ten areas of the page. All charts here are made-up data.
import { test, expect, PAGE, EXAMPLE, openInside, faults, lowText } from './helpers.mjs';

const MOVING = {
  format: 'orrery-chart', version: 2,
  name: 'Made-up moving day',
  birth: { date: '2003-04-05', time: null, tz: 'UTC', lat: 40, lng: 0, place: 'Example town' }
};
const STEADY = {
  format: 'orrery-chart', version: 2,
  name: 'Made-up steady day',
  birth: { date: '2001-05-16', time: null, tz: 'UTC', lat: 40, lng: 0, place: 'Example town' }
};
const FAMILIES = ['signs', 'star', 'angles', 'aspects', 'vargas', 'vedic', 'timing', 'reading', 'world', 'together'];
const JARGON_RE = /noon guess|claim famil|8\/10 trop|Non-Moon mixed|untimed guards|Left out of the table|shifted between/i;
const OFF_SYSTEM_RE = /\b(D10|D150|Hyleg|Kota pala|4Q186|Balbillus|BaZi|Zi Wei|Maya|Tzolk)/i;
const VEDIC_RE = /\b(sidereal|nakshatra|tithi|pada|Vimshottari|atmakaraka|Navamsha|Pancha Pakshi)\b/i;

const importJson = async (page, obj, fileName = 'made-up.orrery.json') => {
  await page.locator('#impfile').setInputFiles({ name: fileName, mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(obj)) });
  await expect(page.locator('.msgbar')).toContainText('Imported');
};
const boxOf = (page, title) => page.locator('.pane .box', { has: page.locator('h3', { hasText: title }) });
const simpleInit = page => page.addInitScript(() => localStorage.setItem('natal-orrery.advanced', 'false'));
const openPartText = page => page.locator('.pane section.box:not(.ntfullbox)').allInnerTexts().then(parts => parts.join('\n'));

test('Simple at 360px on a moving-Moon untimed day: short three-box answer first, no duplicate note, Full list closed, AA contrast', async ({ page }) => {
  await simpleInit(page);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(PAGE);
  await importJson(page, MOVING, 'moving.orrery.json');
  const openBtn = page.locator('.tunote [data-notimeopen]');
  await expect(openBtn).toBeVisible();
  await openBtn.click();
  await expect(page.locator('.tunote [data-notimeopen]')).toHaveCount(0);
  await expect(page.locator('.pane .noonnote')).toHaveCount(0); // panel suppresses duplicate amber note

  const trust = boxOf(page, 'You can trust these');
  const hour = boxOf(page, 'These depend on the hour');
  const need = boxOf(page, 'These need a birth time');
  await expect(trust).toContainText('has no birth time');
  await expect(trust).toContainText('Your Sun is in Aries');
  const trustLabels = await trust.locator('ul.list > li > strong').allTextContents();
  expect(trustLabels.some(t => /Moon|Mercury/i.test(t) && !/Non-Moon/i.test(t)), `unexpected moving planet in trust list: ${trustLabels.join(', ')}`).toBe(false);
  expect(trustLabels.some(t => /Venus|Mars|Jupiter|Saturn/i.test(t)), `expected steady planets in trust list: ${trustLabels.join(', ')}`).toBe(true);

  await expect(hour).toContainText(/Your Moon moved from Taurus to Gemini/);
  await expect(hour).toContainText(/Your Mercury changed from Aries to Taurus/);
  await expect(hour).toContainText(/from Bharani to Krittika/);
  await expect(hour).toContainText('Read both and see which fits');

  await expect(need).toContainText('Rising sign, Midheaven and houses');
  await expect(need).toContainText('Written readings');
  await expect(need).toContainText('Edit');

  // Full list is closed by default in Simple; open part names no specialist/off-system tools or jargon.
  const full = page.locator('.pane details.ntfull');
  await expect(full).not.toHaveAttribute('open', '');
  const openTxt = await openPartText(page);
  expect(openTxt, 'no off-system/specialist techniques in open Simple part').not.toMatch(OFF_SYSTEM_RE);
  expect(openTxt, 'no internal jargon in open Simple part').not.toMatch(JARGON_RE);

  // Check layout and AA contrast while collapsed in dark theme.
  expect(await faults(page), 'layout faults at 360px (collapsed dark)').toEqual([]);
  expect((await lowText(page)).low, 'dark theme AA contrast (collapsed)').toEqual([]);

  // Expand Full list: all 12 bodies (none omitted), Mercury marked in one zodiac, all 10 areas present, zero jargon.
  await full.locator(':scope > summary').click();
  await expect(full).toHaveAttribute('open', '');
  await expect(full.locator('table').first().locator('tbody tr')).toHaveCount(12);
  const mercRow = full.locator('table').first().locator('tbody tr', { hasText: 'Mercury' });
  await expect(mercRow).toContainText('Changes in one zodiac');
  const fams = await page.locator('.pane tr[data-family]').evaluateAll(els => els.map(e => e.dataset.family));
  expect(fams).toEqual(FAMILIES);
  expect(await page.locator('.pane').innerText(), 'no internal jargon anywhere in pane').not.toMatch(JARGON_RE);

  await page.evaluate(() => document.querySelectorAll('details.jyguess').forEach(d => { d.open = true; }));
  expect(await faults(page), 'layout faults at 360px (expanded dark)').toEqual([]);
  expect((await lowText(page)).low, 'dark theme AA contrast (expanded)').toEqual([]);

  await page.locator('#menubtn').click();
  await page.locator('#menu [data-theme-set="light"]').click();
  await expect(full).toHaveAttribute('open', '');
  await page.evaluate(() => document.querySelectorAll('details.jyguess').forEach(d => { d.open = true; }));
  expect((await lowText(page)).low, 'light theme AA contrast (expanded)').toEqual([]);
});

test('Simple steady-Moon day: Moon sign, birth star and lunar day hold all day while pada, angles and readings need a time', async ({ page }, ti) => {
  test.skip(ti.project.name !== 'desktop', 'logic check: one size is enough');
  await simpleInit(page);
  await page.goto(PAGE);
  await importJson(page, STEADY, 'steady.orrery.json');
  await page.locator('.tunote [data-notimeopen]').click();

  const trust = boxOf(page, 'You can trust these');
  await expect(trust).toContainText('Moon');
  await expect(trust).toContainText('Pisces');
  await expect(trust).toContainText('Aquarius');
  await expect(trust).toContainText('Shatabhisha');
  await expect(trust).toContainText('lunar day');

  const hour = boxOf(page, 'These depend on the hour');
  await expect(hour).not.toContainText('Your Moon moved');
  await expect(hour).not.toContainText('Your Mercury changed');
  const dashaShift = await hour.innerText();
  if (!/Vimshottari main period/.test(dashaShift) && !/non-Moon aspect/i.test(dashaShift)) {
    await expect(hour).toContainText('Every planet’s sign stayed the same all day');
    await expect(hour).toContainText(/Moon moved about \d+° across this day/);
  }

  const need = boxOf(page, 'These need a birth time');
  await expect(need).toContainText('Rising sign');
  await expect(need).toContainText('pada');
  await expect(need).toContainText('Timing periods');
  await expect(need).toContainText('Written readings');
  await expect(need).toContainText('Edit');
});

test('system switches, Advanced mode, mean node, dasha hold/shift, and shifting non-Moon aspects', async ({ page }, ti) => {
  test.skip(ti.project.name !== 'desktop', 'logic check: one size is enough');
  await openInside(page);
  await importJson(page, MOVING, 'moving.orrery.json');
  await page.evaluate(() => {
    window.T.S.advanced = false;
    window.T.S.tab = 'notime';
    window.T.render();
  });

  // Advanced mode opens Full list by default; Simple closes it.
  await expect(page.locator('.pane details.ntfull')).not.toHaveAttribute('open', '');
  await page.evaluate(() => { window.T.S.advanced = true; window.T.render(); });
  await expect(page.locator('.pane details.ntfull')).toHaveAttribute('open', '');
  await page.evaluate(() => { window.T.S.advanced = false; window.T.render(); });

  // Vedic turned off in Simple: open part mentions no Vedic terms; all 10 areas remain in Full list.
  await page.evaluate(() => { window.T.sysSet('vedic', 'off'); window.T.render(); });
  const westOnlyTxt = await openPartText(page);
  expect(westOnlyTxt, 'no Vedic terms in open part when Vedic is off').not.toMatch(VEDIC_RE);
  await expect(page.locator('.pane tr[data-family]')).toHaveCount(10);

  // Western turned off, Vedic on: open part shows sidereal signs and no Western-only aspect summary.
  await page.evaluate(() => { window.T.sysSet('west', 'off'); window.T.sysSet('vedic', 'simple'); window.T.render(); });
  const vedicOnlyTxt = await openPartText(page);
  expect(vedicOnlyTxt).toContain('sidereal');
  expect(vedicOnlyTxt).not.toContain('Non-Moon planet aspects');
  await page.evaluate(() => { window.T.sysSet('west', 'simple'); window.T.render(); });

  // Mean node: switch via the Positions UI button, then verify Full list uses the chosen mean node matching NAT.node_true.
  await page.locator('.tabs [data-tab=positions]').click();
  await page.locator('[data-node="mean"]').click();
  await page.locator('.tabs [data-tab=notime]').click();
  await page.locator('.pane details.ntfull > summary').click();
  const nodeCheck = await page.evaluate(() => {
    const nat = window.T.NAT.node_true, E = window.T.E;
    const d = window.T.notimeData();
    const row = d.bodies.find(b => b.id === 'node_true');
    return {
      node: window.T.S.node,
      tropNat: E.SIGNS[Math.floor(E.norm(nat.trop) / 30)],
      sidNat: E.SIGNS[Math.floor(E.norm(nat.sid) / 30)],
      tropRow: row.tropSigns,
      sidRow: row.sidSigns
    };
  });
  expect(nodeCheck.node).toBe('mean');
  expect(nodeCheck.tropRow).toContain(nodeCheck.tropNat);
  expect(nodeCheck.sidRow).toContain(nodeCheck.sidNat);
  await expect(page.locator('.pane details.ntfull table').first().locator('tbody tr', { hasText: /North Node.*mean/i })).toHaveCount(1);

  // Dasha hold and shift branches (anchored at BIRTH.date via shared untimedMd).
  const dashaRes = await page.evaluate(() => {
    const T = window.T, [d0, d1] = T.outDay();
    const v0 = T.E.vimshottari(T.BIRTH.date, T.lonAt('Moon', d0, true));
    const v1 = T.E.vimshottari(T.BIRTH.date, T.lonAt('Moon', d1, true));
    let holdDate = null, shiftDate = null;
    for (const a of v0) {
      const b = v1.find(x => x.lord === a.lord);
      if (!b) continue;
      const s = Math.max(+a.start, +b.start), e = Math.min(+a.end, +b.end);
      if (!holdDate && e - s > 864e5 * 30) holdDate = new Date((s + e) / 2);
      if (!shiftDate && Math.abs(+b.end - +a.end) > 864e5) shiftDate = new Date((+a.end + +b.end) / 2);
    }
    const kept = T.S.date;
    T.S.date = holdDate; T.render();
    const hold = { status: T.notimeData().dasha.status, txt: document.querySelector('.pane').innerText };
    let shift = null;
    if (shiftDate) {
      T.S.date = shiftDate; T.render();
      shift = { status: T.notimeData().dasha.status, txt: document.querySelector('.pane').innerText };
    }
    T.S.date = kept; T.render();
    return { hold, shift };
  });
  expect(dashaRes.hold.status).toBe('hold');
  expect(dashaRes.hold.txt).toContain('running Vimshottari main period');
  expect(dashaRes.shift).not.toBeNull();
  expect(dashaRes.shift.status).toBe('shift');
  expect(dashaRes.shift.txt).toContain('changed from');

  // Non-Moon aspect shifting into/out of orb renders in "These depend on the hour".
  const aspDate = await page.evaluate(() => {
    const cur = window.T.notimeData();
    if (cur.aspShift.length > 0) return { found: window.T.CUR.date, count: cur.aspShift.length };
    return null;
  });
  if (!aspDate) {
    // Search a few made-up dates in 2003 until a fast inner planet enters/leaves an aspect orb.
    let found = null;
    for (let day = 1; day <= 28; day++) {
      const dt = `2003-04-${String(day).padStart(2, '0')}`;
      await importJson(page, { format: 'orrery-chart', version: 2, name: `Made-up asp ${dt}`, birth: { date: dt, time: null, tz: 'UTC', lat: 40, lng: 0, place: 'Example town' } }, `asp-${dt}.orrery.json`);
      const n = await page.evaluate(() => window.T.notimeData().aspShift.length);
      if (n > 0) { found = { dt, n }; break; }
    }
    expect(found, 'found a made-up date with a shifting non-Moon aspect').not.toBeNull();
    await page.locator('.tunote [data-notimeopen]').click();
  }
  await expect(boxOf(page, 'These depend on the hour')).toContainText(/non-Moon aspects? moved into or out of range/i);
});

test('timed example chart renders with timed-chart lead copy and notimeData returns complete shape', async ({ page }, ti) => {
  test.skip(ti.project.name !== 'desktop', 'one size is enough');
  await openInside(page);
  await page.locator('#impfile').setInputFiles(EXAMPLE);
  await expect(page.locator('.msgbar')).toContainText('Imported');
  await page.locator('.tabs [data-tab=notime]').click();
  await expect(boxOf(page, 'You can trust these')).toContainText('has a birth time entered');
  await expect(page.locator('.pane tr[data-family]')).toHaveCount(10);
  await expect(page.locator('.pane details.ntfull th', { hasText: 'Without a time' })).toHaveCount(1);
  const d = await page.evaluate(() => T.notimeData());
  expect(d.bodies.length).toBe(12);
  expect(d.d9Shift).toContain('moon');
  expect(d.half).toBeGreaterThan(0);
  expect(d.span).toBeGreaterThan(0);
  expect(await faults(page), 'layout faults on timed chart').toEqual([]);
});

test('Four places (Simple): row sits under Chart -> Basics, opens cleanly, no "tab" wording, pinnable, searchable', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('natal-orrery.advanced', 'false');
    localStorage.setItem('natal-orrery.nav', '"places"');
  });
  await page.goto(PAGE);
  await importJson(page, MOVING, 'moving.orrery.json');
  const fold = page.locator('[data-listfold]');
  if (await fold.isVisible() && await fold.getAttribute('aria-expanded') !== 'true') await fold.click();
  await page.locator('[data-row="notime"]').click();
  await expect(page.locator('.panelhead h2')).toHaveText('What holds without a birth time');
  await expect(page.locator('.pane .noonnote')).toHaveCount(0);
  const txt = await page.locator('.pane').innerText();
  expect(txt.match(/.{0,25}(?<![.\w])tabs?\b.{0,25}/i), 'no "tab" wording in pane').toBeNull();
  expect(await faults(page), 'layout faults in Four places').toEqual([]);
  expect((await lowText(page)).low, 'contrast in Four places').toEqual([]);

  // Library and pin
  await page.locator('[data-quarter="library"]').first().click();
  await page.locator('#libq').fill('without a birth time');
  await page.locator('[data-lib="notime"]').click();
  await expect(page.locator('.panelhead h2')).toHaveText('What holds without a birth time');
  await page.locator('[data-pinset="notime"]').click();
  await expect(page.locator('[data-pinset="notime"]')).toContainText('★ Pinned');
});

test('Public mode on an untimed chart hides name, place, coordinates, zone and clock times while showing all 10 areas', async ({ page }, ti) => {
  test.skip(ti.project.name !== 'desktop', 'privacy check: one size is enough');
  await simpleInit(page);
  const pub = {
    format: 'orrery-chart', version: 2, redact: true,
    name: 'SECRET_NAME_CHECK',
    birth: { date: '2003-04-05', time: null, tz: 'America/Chicago', lat: 41.8781, lng: -87.6298, place: 'SECRET_PLACE_CHECK' }
  };
  await page.goto(PAGE);
  await importJson(page, pub, 'public-untimed.orrery.json');
  await page.locator('.tunote [data-notimeopen]').click();
  await page.locator('.pane details.ntfull > summary').click();
  const pane = page.locator('.pane');
  const txt = await pane.innerText();
  for (const leak of ['SECRET_NAME_CHECK', 'SECRET_PLACE_CHECK', 'America/Chicago', '41.8781', '-87.6298']) {
    expect(txt, `public mode leak: ${leak}`).not.toContain(leak);
  }
  await expect(pane.locator('tr[data-family]')).toHaveCount(10);
});
