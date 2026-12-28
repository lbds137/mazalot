// The page's own functions, called on made-up people: the layers without a birth time, and what the AI scrub withholds, and what a public file leaves out.
import { test, expect, openInside } from './helpers.mjs';
test.beforeEach(({}, ti) => test.skip(ti.project.name !== 'desktop', 'no layout here: one size is enough'));
const ANN = { id: 'a', name: 'Ann', date: '1991-01-01', time: '05:07', tz: 'Pacific/Auckland', place: 'Testville, Nowhere', lat: -36.9, lng: 174.8 };
const ZEB = { id: 'b', name: 'Zebulon', date: '1988-03-03', time: '16:41', tz: 'Asia/Tokyo', place: 'Mockton', lat: 35, lng: 139 };
const QUILL = { id: 'c', name: 'Quillon', date: '1975-11-11', time: '21:19', tz: 'Europe/Lisbon', place: 'Sampleham', lat: 38, lng: -9 };
const load = (page, people) => page.evaluate(p => { T.CHARTS.splice(0, Infinity, ...p); T.loadChart(T.CHARTS[0]); }, people);
const PRIVATE = ['Ann', 'Zebulon', 'Testville', 'Nowhere', 'Mockton', 'Auckland', 'Tokyo', '1991', '1988', '05:07', '5:07', '05:08', '16:41', '4:41', 'Quillon', 'Sampleham', 'Lisbon', '1975', '21:19', '9:19'];

for (const [who, people] of [['alone', [ANN]], ['with a partner', [ANN, ZEB]], ['with a partner of unknown time', [ANN, { ...ZEB, time: null }]]]) test(`no layer shows houses or a rising sign without a birth time: ${who}`, async ({ page }) => {
  await openInside(page);
  const run = async time => { await load(page, [{ ...people[0], time }, ...people.slice(1)]); return page.evaluate(() => Object.keys(T.LAYERS).map(name => {
    T.S.layer = name; const L = T.layer(), pts = [...L.inner, ...(L.outer || [])];
    return { name, cusps: L.cusps, whole: L.whole, asc: L.asc, vlag: L.vlag ?? null, houses: pts.filter(p => p.house != null).length, angles: L.inner.filter(p => ['asc', 'mc'].includes(p.id)).length, rising: L.caption.includes('whole sign from'), n: L.inner.length };
  })); };
  const untimed = await run(null); expect(untimed.length).toBeGreaterThan(30);
  for (const { name, n, ...got } of untimed) { expect(n, name).toBeGreaterThan(5); expect(got, name).toEqual({ cusps: null, whole: false, asc: 0, vlag: null, houses: 0, angles: 0, rising: false }); }
  // with a time the same layers do show them, so the checks above can fail
  const timed = await run('05:07'); expect(timed.find(l => l.name === 'tropical').cusps).toHaveLength(12);
  expect(timed.filter(l => l.rising).length).toBeGreaterThan(20); expect(timed.some(l => l.houses)).toBe(true);
});

test('no layer sends a name, place, date, time or zone to the AI, whichever partner is picked', async ({ page }) => {
  await openInside(page); await load(page, [ANN, ZEB, QUILL]);
  const sent = await page.evaluate(() => { T.S.rectSec = 90; T.buildChartStateFromDate(T.CUR, new Date(T.BIRTH.date.getTime() + 90000), true); const read = l => { T.S.layer = l; return [l, T.aiSourceText(T.layer())]; };
    return [...Object.keys(T.LAYERS).map(read), ...['c', 'gone'].flatMap(id => { T.S.partnerId = id; return ['synastry', 'composite'].map(read); })]; });
  for (const [l, text] of sent) {
    expect(text.length, l).toBeGreaterThan(500); expect(PRIVATE.filter(k => text.includes(k)), l).toEqual([]); expect(text, l).not.toContain('\u200b');
    expect(text, l).not.toMatch(/\d{1,2}:\d{2}/); expect(text, l).not.toMatch(/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{1,2}, \d{4}/);
  }
  // the partner is named in the page's own text, so the scrub had something to withhold
  const syn = sent.filter(([l]) => l === 'synastry'); expect(syn).toHaveLength(3); for (const [, text] of syn) expect(text).toContain('[withheld]\'s ');
});

test('the node choice reaches every layer, the partner, the ephemeris and the transit flags, and switching leaves nothing old behind', async ({ page }) => {
  await openInside(page);
  await load(page, [ANN, ZEB]);
  const read = () => page.evaluate(() => {
    const { date, all, layer } = T.S;
    const E = T.E, t = d => E.time(d), t0 = Date.UTC(2026, 0, 1), out = { layers: {}, wrong: [] }, at = { mean: E.meanNode, true: E.trueNode }[T.S.node], other = { mean: E.trueNode, true: E.meanNode }[T.S.node];
    try {
    T.S.date = new Date(Date.UTC(2026, 5, 1, 12)); T.S.all = true;
    const near = (what, got, want) => { if (!(E.sep(got, want) < 1e-6)) out.wrong.push(`${what}: ${got}, expected ${want}`); };
    for (const name of Object.keys(T.LAYERS)) { T.S.layer = name; const L = T.layer(); out.layers[name] = JSON.stringify([L.inner, L.outer, L.aspects]);
      if (['transits', 'progressed', 'return'].includes(name)) for (const [id, f] of [['node_true', at], ['node_mean', other]]) near(name + ' ' + id, (name === 'return' ? L.inner : L.outer).find(p => p.id === id).lon, f(L.chart.t)); }
    near('birth', T.NAT.node_true.trop, at(t(T.BIRTH.date))); near('birth, other', T.NAT.node_mean.trop, other(t(T.BIRTH.date)));
    const p = T.partnerBundle(); near('partner', p.nat.node_true.trop, at(t(p.date))); near('partner, south', p.nat.snode_true.trop, at(t(p.date)) + 180);
    const eph = T.ephSamples(t0, t0 + 90 * 864e5, false).out.node_true; near('ephemeris', eph[30], at(t(new Date(t0 + 30 * 864e5))));
    near('sidereal helper', T.jySid('snode_true', T.S.date), at(t(T.S.date)) + 180 - E.lahiri(t(T.S.date)));
    out.flags = JSON.stringify(T.flagScan().filter(x => x.id !== 'saturn')); return out;
    } finally { Object.assign(T.S, { date, all, layer }); }
  });
  const first = await read(); expect(first.wrong).toEqual([]);
  await page.evaluate(() => T.setNode('mean')); const mean = await read(); expect(mean.wrong).toEqual([]);
  for (const name of ['tropical', 'sidereal', 'draconic', 'transits', 'progressed', 'solararc', 'return', 'synastry', 'composite']) expect(mean.layers[name], name).not.toBe(first.layers[name]);
  expect(mean.flags).not.toBe(first.flags);
  await page.evaluate(() => T.setNode('true')); expect(await read()).toEqual(first);
});

test('a public file leaves out the name, the place and every note', async ({ page }) => {
  await openInside(page); const notes = { overview: 'A made-up note' };
  const [pub, full] = await page.evaluate(r => [T.chartToFile(r, true), T.chartToFile(r)].map(x => JSON.parse(x)), { ...ANN, notes });
  expect(pub.name).toBe(''); expect(pub).not.toHaveProperty('notes'); for (const k of ['Ann', 'Testville', 'made-up']) expect(JSON.stringify(pub)).not.toContain(k);
  expect(full.name).toBe('Ann'); expect(full.notes).toEqual(notes);
});

test('the scrub withholds both people in every form the page writes', async ({ page }) => {
  await openInside(page); await load(page, [ANN, ZEB]);
  const r = await page.evaluate(() => {
    T.S.partnerId = 'gone'; T.S.rectSec = 90; T.buildChartStateFromDate(T.CUR, new Date(T.BIRTH.date.getTime() + 90000), true);
    const d = T.BIRTH.date, z = T.CUR.tz, forms = { name: 'Ann', possessive: "Ann's", place: 'Testville, Nowhere', town: 'Mockton', partner: 'Zebulon', iso: '1991-01-01', partnerIso: '1988-03-03', time: '05:07', partnerTime: '16:41', zone: z, partnerZone: 'Asia/Tokyo', coords: '-36.90, 174.80',
      rectified: T.effTimeText(), dateHere: T.fdate(d), dateThere: T.fdate(d, z), momentHere: T.fdt(d), momentThere: T.fdt(d, z), clockHere: T.ftime(d), clockThere: T.ftime(d, z) };
    return { forms, out: Object.fromEntries(Object.entries(forms).map(([k, v]) => [k, T.aiScrub(`before ${v} after`)])), partnerId: T.S.partnerId };
  });
  expect(r.forms.rectified).toContain('05:08:30');
  for (const [k, v] of Object.entries(r.out)) { expect(v, k).toMatch(/^before .*withheld\].* after$/); expect(PRIVATE.filter(p => v.includes(p)), k).toEqual([]); }
  expect(r.partnerId, 'the scrub only reads the partner pick').toBe('gone');
});

test('the scrub withholds a name as a word, not inside longer words', async ({ page }) => {
  await openInside(page); await load(page, [{ ...ANN, name: 'Mar', place: 'Leo' }, { ...ZEB, name: 'ann' }]);
  const scrub = t => page.evaluate(t => T.aiScrub(t), t), W = '[withheld]';
  expect(await scrub('Mars and Leonine, annual planning')).toBe('Mars and Leonine, annual planning');
  expect(await scrub('Mar, Leo; (ann) Mar\'s Moon')).toBe(`${W}, ${W}; (${W}) ${W}'s Moon`);
  expect(await scrub('at 36.60° Nakshatra, 36.90° S')).toBe(`at ${W} Nakshatra, ${W}`);
  expect(await scrub('exactMarMoon')).toBe(`exact${W}Moon`);
  // element edges, as aiSourceText marks them, and a name split between two elements
  expect(await scrub('exact\u200bann\u200bin Leo')).toBe(`exact${W}in ${W}`); expect(await scrub('M\u200bar')).toBe(W);
});

test('the scrub copes with punctuation in names', async ({ page }) => {
  await openInside(page); await load(page, [{ ...ANN, name: 'A. (Test) O\'Mock-Smith+?', place: 'St. X/Y [Z]' }]);
  expect(await page.evaluate(() => T.aiScrub('A. (Test) O\'Mock-Smith+? of St. X/Y [Z]'))).toBe('[withheld] of [withheld]');
});

test('a custom AI address must be https (or this computer) and nothing but an address', async ({ page }) => {
  await openInside(page);
  const kept = u => page.evaluate(u => { localStorage.setItem('natal-orrery.aibase_custom', JSON.stringify(u)); return T.aiBase('custom'); }, u);
  for (const u of ['https://example.com/v1', 'https://example.com:8443', 'http://localhost:11434/v1', 'http://127.0.0.1', 'https://[2001:db8::1]:8443/v1']) expect(await kept(u + '/')).toBe(u);
  for (const u of ['http://example.com/v1', 'https://example.com/v1 extra', 'https://example.com/v1?key=x', 'https://example.com/v1#x', 'https://user@example.com', 'http://localhost.example.com', 'https://a:b', 'https://:443', 'ftp://example.com', '']) expect(await kept(u), u).toBe('');
});

test('a lunar return shows its own notes, not those of the year', async ({ page }) => {
  await openInside(page); await load(page, [ANN]);
  const [year, month] = await page.evaluate(() => { T.CUR.notes = { ...T.CUR.notes, return: 'about the year', lunar: 'the year in one month', sealed_lunar: 'The year, sealed' }; T.S.redact = false; T.S.advanced = true; return ['return', 'lunar'].map(k => { T.S.layer = k; return T.chartReading(T.layer()); }); });
  expect(year).toContain('about the year'); expect(year).not.toContain('in one month'); expect(month).not.toContain('about the year');
  expect(month).toContain('the year in one month'); expect(month).toContain('The year, sealed'); // your own words are never reworded
  expect(year).toContain("The year's frame"); expect(month).toContain("The month's frame"); expect(month).not.toContain("The year's frame");
});

test('every aspect, the six minor ones too, reads as a whole sentence', async ({ page }) => {
  await openInside(page); await load(page, [ANN]);
  const said = await page.evaluate(() => T.ASP_ALL.map(([type]) => T.aspectSentence({ type, orb: 1 }, 'sun', 'moon'))); expect(said).toHaveLength(11);
  for (const s of said) expect(s).not.toMatch(/undefined| \.$/); expect(said.filter(s => /stand (30|45|72|135|144)° apart, a minor aspect/.test(s))).toHaveLength(5); // the quincunx has words of its own
});

test('the soul planet in Threads follows the choice of seven or eight karakas', async ({ page }) => {
  await openInside(page); await load(page, [ANN]);
  // Rahu is counted backwards, so at the start of a sign he has gone furthest: only the list of eight has him first
  const [eight, seven] = await page.evaluate(() => { for (const id of ['node_true', 'node_mean']) T.NAT[id].sid = 30 * Math.floor(T.NAT[id].sid / 30) + .01; T.render();
    return ['8', '7'].map(k => { T.V5.karakas = k; T.computeThreads(); return [T.atmaOf(), [...T.THREADS.mother.ids]]; }); });
  expect(eight[0]).toMatch(/^node_/); expect(eight[1]).toContain(eight[0]); expect(seven[0]).not.toMatch(/^node_/); expect(seven[1]).toContain(seven[0]); expect(seven[1]).not.toContain(eight[0]);
});

test('the victor of the chart uses the Egyptian terms, the year chart the Tajika ones', async ({ page }) => {
  await openInside(page); const [egypt, tajika] = await page.evaluate(() => [T.EGYPT_TERMS, T.TJ_HADDA]);
  for (const list of [egypt, tajika]) for (const sign of list) { expect(sign).toHaveLength(5); expect(sign[4][1]).toBe(30); expect(new Set(sign.map(x => x[0])).size).toBe(5); for (let i = 1; i < 5; i++) expect(sign[i][1]).toBeGreaterThan(sign[i - 1][1]); }
  expect(egypt[8].slice(3)).toEqual([['saturn', 26], ['mars', 30]]); expect(tajika[8].slice(3)).toEqual([['mars', 26], ['saturn', 30]]); expect(egypt.filter((_, i) => i !== 8)).toEqual(tajika.filter((_, i) => i !== 8));
});

test('the victor under a midnight sun is judged by day', async ({ page }) => {
  await openInside(page); const at = async lat => { await load(page, [{ ...ANN, date: '1985-06-20', time: '23:30', tz: 'UTC', lat, lng: 20 }]); return page.evaluate(() => { const a = T.almuten(); return [a.day, a.noHours]; }); };
  expect(await at(75)).toEqual([true, true]); expect(await at(45)).toEqual([false, false]);
});

test('Vajra and Yava form from benefics and malefics in the kendras, and the yoga named for the count of signs gives way to them', async ({ page }) => {
  await openInside(page); await load(page, [ANN]);
  const formed = places => page.evaluate(places => { const lag = Math.floor(T.NAT.asc.sid / 30); for (const [id, h] of Object.entries(places)) T.NAT[id].sid = (lag + h - 1) % 12 * 30 + 15; const out = {}; T.yogaMore((g, n, state) => { if (g.startsWith('Nabhasa')) (out[state] ??= []).push(n.replace(' yoga', '')); }); return out; }, places);
  const vajra = await formed({ jupiter: 1, mercury: 1, venus: 7, moon: 7, sun: 4, mars: 4, saturn: 10 }); expect(vajra.formed).toContain('Vajra'); expect(vajra.formed).not.toContain('Yava'); expect(vajra.cancelled).toEqual(['Kedara']);
  const yava = await formed({ jupiter: 4, mercury: 4, venus: 10, moon: 10, sun: 1, mars: 7, saturn: 7 }); expect(yava.formed).toContain('Yava'); expect(yava.formed).not.toContain('Vajra');
  const spread = await formed({ jupiter: 2, mercury: 4, venus: 5, moon: 8, sun: 4, mars: 11, saturn: 12 }); expect(spread.formed).not.toContain('Vajra'); expect(spread.formed).not.toContain('Yava');
});

test('birth under a midnight sun counts as day in the Sahams and Shadbala too', async ({ page }) => {
  await openInside(page); const at = async lat => { await load(page, [{ ...ANN, date: '1985-06-20', time: '23:30', tz: 'UTC', lat, lng: 20 }]); return page.evaluate(() => [T.natalSahams().day, !!T.shadbala().facts.isDay]); };
  expect(await at(75)).toEqual([true, true]); expect(await at(45)).toEqual([false, false]);
});

test('the Hebrew date agrees with the browser\'s own Hebrew calendar, and the molad with its two classical anchors', async ({ page }) => {
  await openInside(page);
  const { n, off, molad } = await page.evaluate(() => {
    const f = new Intl.DateTimeFormat('en-u-ca-hebrew', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }), off = []; let n = 0;
    const plain = s => ({ Tishri: 'Tishrei', Tamuz: 'Tammuz' })[s] || s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    for (let j = T.wsJDN(1900, 1, 1); j < T.wsJDN(2100, 1, 1); j += 17) { n++; const p = Object.fromEntries(f.formatToParts(new Date((j - 2440588) * 864e5)).map(x => [x.type, x.value])), h = T.hebFromJDN(j); if (+p.day !== h.d || +p.year !== h.y || plain(p.month) !== plain(h.name)) off.push([j, p.day, p.month, p.year, h.d, h.name, h.y]); }
    return { n, off: off.slice(0, 5), molad: [T.hebMolad(1, 0), T.hebMolad(2, 0)] };
  });
  expect(n).toBeGreaterThan(4000); expect(off).toEqual([]);
  expect(molad).toEqual([{ day: 1, h: 5, c: 204 }, { day: 5, h: 14, c: 0 }]); // Monday, 5 hours 204 parts; Friday, 14 hours
});

test('the three Zoroastrian calendars start their years on the known days', async ({ page }) => {
  await openInside(page); const on = (y, m, d) => page.evaluate(([y, m, d]) => { const z = T.zorDates(T.wsJDN(y, m, d)); return [z.shen, z.kad, z.fas].map(T.zorTxt); }, [y, m, d]);
  const first = 'Roj Hormazd, Mah Fravardin, 1394 Y.Z.';
  expect((await on(2024, 8, 15))[0]).toBe(first); expect((await on(2024, 7, 16))[1]).toBe(first); expect((await on(2024, 3, 21))[2]).toBe(first); expect((await on(2024, 3, 20))[2]).toContain('the leap day');
});

test('the Persian panel scores four places when the syzygy search comes up empty', async ({ page }) => {
  await openInside(page); await load(page, [ANN]);
  await page.evaluate(() => { T.E.prenatalSyzygy = () => null; T.render(); }); // dies with this page; no restore needed
  await page.locator('.tabs [data-tab=world]').click(); await page.locator('[data-wsub=persia]').click();
  await expect(page.locator('.pane'), 'the victor still computes, over four places').toContainText('the four places');
  await expect(page.locator('.pane')).toContainText('came up empty');
  await expect(page.locator('.pane'), 'no syzygy column and no error box').not.toContainText('Moon before birth');
  await expect(page.locator('.pane')).not.toContainText('Something went wrong');
});

test('the diamond drawn with no lagna says so instead of inventing Aries', async ({ page }) => {
  await openInside(page); await load(page, [ANN]); // a timed chart, so tu() is false and asc: null alone drives the guard
  const svgs = await page.evaluate(() => {
    const out = { generic: T.diamondSVG({ name: 'sidereal', whole: true, asc: null, inner: [] }), composite: T.diamondSVG({ name: 'composite', whole: true, asc: null, inner: [] }) };
    const was = T.CUR.time;
    try { T.CUR.time = null; out.untimed = T.diamondSVG({ name: 'sidereal', whole: true, asc: null, inner: [] }); }
    finally { T.CUR.time = was; } // restored unconditionally even if the draw above throws
    return out;
  });
  const lines = svg => [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(m => m[1]);
  for (const [cause, svg] of Object.entries(svgs)) {
    expect(lines(svg), `${cause}: the note is two lines`).toHaveLength(2);
    for (const t of lines(svg)) expect(t.length, `${cause}: "${t}" fits the 720-wide box`).toBeLessThanOrEqual(60);
    expect(svg, `${cause}: the note names the wheel`).toContain('Use the wheel');
    expect(svg).toContain('aria-label="North Indian chart');
    expect(svg, 'no invented house numbers or an undefined label').not.toContain('undefined');
  }
  expect(lines(svgs.generic).join(' '), 'the timed-chart cause is not worded as a composite').not.toContain('composite');
  expect(lines(svgs.composite).join(' '), 'the composite cause names the other chart').toContain('One chart has no birth time');
  expect(svgs.composite, 'the composite full sentence rides in the aria-label').toContain('this composite has none');
  expect(lines(svgs.untimed).join(' '), 'the untimed cause names the birth time').toContain('No birth time');
  expect(svgs.untimed, 'the untimed aria-label carries the full sentence').toContain('needs the birth time');
});

test('the orb settings narrow, hide, show and reset the natal aspects', async ({ page }) => {
  await openInside(page); await load(page, [ANN]);
  const got = await page.evaluate(() => {
    const press = (k, n = 1) => { for (let i = 0; i < n; i++) { const b = document.createElement('button'); b.dataset.orb = k; document.body.append(b); b.click(); b.remove(); } }, kind = (d, lum) => T.natalAspect(0, d, lum)?.type ?? null, out = {};
    out.usual = [kind(5.9), kind(7), kind(7, true), kind(8.1, true), kind(45)]; press('Conjunction:-', 2); out.narrow = [kind(4.9), kind(5.9), kind(6.9, true)]; press('lum:-', 4); out.noExtra = kind(6.9, true);
    press('Conjunction:t'); out.hidden = kind(0); press('Semisquare:t'); out.minor = kind(45); press('reset'); out.reset = [kind(5.9), kind(7, true), kind(45)]; return out;
  });
  expect(got).toEqual({ usual: ['Conjunction', null, 'Conjunction', null, null], narrow: ['Conjunction', null, 'Conjunction'], noExtra: null, hidden: null, minor: 'Semisquare', reset: ['Conjunction', 'Conjunction', null] });
});

test('the lunar return finds the Moon back at her birth place', async ({ page }) => {
  await openInside(page); await load(page, [ANN]);
  const got = await page.evaluate(() => [Date.UTC(2024, 0, 5), Date.UTC(2024, 5, 20), Date.UTC(2031, 10, 2)].map(t => { const r = T.lunarReturnDate(new Date(t)); return { days: (t - r) / 864e5, off: T.E.sep(T.E.bodyEcl('Moon', r).lon, T.NAT.moon.trop) }; }));
  for (const { days, off } of got) { expect(days).toBeGreaterThanOrEqual(0); expect(days).toBeLessThan(27.6); expect(off).toBeLessThan(0.02); }
});

test('the Moon is void from her last exact aspect until she changes sign', async ({ page }) => {
  await openInside(page); await load(page, [ANN]);
  const got = await page.evaluate(() => {
    const lon = (b, t) => T.E.bodyEcl(b, new Date(t)).lon, bodies = ['Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'], turn = x => Math.abs(((x + 180) % 360 + 360) % 360 - 180);
    const off = t => Math.min(...bodies.flatMap(b => [0, 60, 90, 120, 180, 240, 270, 300].map(g => turn(lon('Moon', t) - lon(b, t) - g)))), edge = t => { const m = lon('Moon', t) % 30; return Math.min(m, 30 - m); };
    return T.moonVoids(Date.UTC(2024, 3, 1), Date.UTC(2024, 4, 1)).map(v => { let inside = 9; for (let t = v.a + 36e5; t < v.b - 6e5; t += 6e5) inside = Math.min(inside, off(t)); return { end: edge(v.b), start: Math.min(off(v.a), edge(v.a)), inside, sign: Math.floor(lon('Moon', v.b + 36e5) / 30) === v.sign, hours: (v.b - v.a) / 36e5 }; });
  });
  expect(got.length).toBeGreaterThan(11);
  for (const v of got) { expect(v.end).toBeLessThan(0.05); expect(v.start).toBeLessThan(0.05); expect(v.inside).toBeGreaterThan(0.05); expect(v.sign).toBe(true); expect(v.hours).toBeGreaterThanOrEqual(0); }
});

test('the hyleg arithmetic reproduces Valens, and the prenatal syzygy carries the last new and full moons', async ({ page }) => {
  await openInside(page); await load(page, [ANN]);
  const got = await page.evaluate(() => {
    const wrap = (a, b) => Math.abs((((a - b) % 360) + 540) % 360 - 180);
    const C = T.hylegCalc(), s = T.E.prenatalSyzygy(T.BIRTH.date);
    return { ded: T.hyYr(T.hySpan(76, 35)), rows: C.rows.length, okKeys: C.rows.filter(r => r.ok).map(r => r.key), pick: C.ptPick && C.ptPick.key, kadh: C.ptKadh && C.ptKadh.g, doPick: C.doPick && C.doPick.key, doKadh: C.doKadh && C.doKadh.g, domIds: C.domIds, lines: C.vPt.lines.length, min: C.vDo.minTotal, vPt: { hr: C.vPt.hr, noHr: C.vPt.noHr, hrSpan: +C.vPt.hrSpan.toFixed(2), sector: +C.vPt.sector.toFixed(2), lesser: +C.vPt.lesser.toFixed(2) }, vDo: { hr: C.vDo.hr, noHr: C.vDo.noHr, sector: +C.vDo.sector.toFixed(2) }, gNew: s.lastNew ? wrap(s.lastNew.sun, s.lastNew.moon) : 999, gFull: s.lastFull ? Math.abs(wrap(s.lastFull.sun, s.lastFull.moon) - 180) : 999, gap: s.lastNew && s.lastFull ? Math.abs(s.lastNew.date - s.lastFull.date) / 864e5 : 999, matches: s.lastNew && s.lastFull ? Math.abs(wrap(s.lon, (s.full ? s.lastFull : s.lastNew).lon)) < 0.05 : false };
  });
  expect(got.ded, 'Valens III.3: a 76-year maximum, 35° from the angle').toBe('61y 2m 20d');
  expect(got.rows).toBeGreaterThanOrEqual(4); expect(got.okKeys, 'exactly one accepted candidate, the one taken').toEqual([got.pick]);
  expect(got.pick, 'the Sun is the hyleg on this chart').toBe('lum2'); expect(got.kadh, 'its own kadkhuda').toBe('sun');
  expect(got.doPick, 'the ascendent term degrees under Dorotheus').toBe('term'); expect(got.doKadh, 'witnessed by Jupiter').toBe('jupiter');
  expect(got.domIds, 'the lights never stand for the domination').toEqual(['mercury', 'jupiter', 'mars', 'venus', 'saturn']);
  expect(got.lines).toBeGreaterThanOrEqual(1); expect(got.min).toBeCloseTo(65.19, 2);
  expect(got.vPt.hr).toBe('jupiter'); expect(got.vPt.noHr, 'the turned-away houseruler is set aside on this chart').toBe(true);
  expect(got.vPt.hrSpan).toBeCloseTo(69.13, 2); expect(got.vPt.sector, 'the vital sector at the chart’s true obliquity').toBeCloseTo(108.66, 2); expect(got.vPt.lesser).toBeCloseTo(108.66, 2);
  expect(got.vDo.hr).toBe('saturn'); expect(got.vDo.noHr).toBe(true); expect(got.vDo.sector, 'the Dorothean vital sector at the chart’s true obliquity').toBeCloseTo(108.93, 2);
  expect(got.gNew, 'last new moon: Sun and Moon together to 0.05°').toBeLessThan(0.05);
  expect(got.gFull, 'last full moon: Sun and Moon opposed to 0.05°').toBeLessThan(0.05);
  expect(got.gap, 'the last new and full moons are about half a lunation apart').toBeGreaterThan(12); expect(got.gap).toBeLessThan(18);
  expect(got.matches, 'the prenatal syzygy is its matching quarter').toBe(true);
});

test('the vital sector of the hyleg ends at a degree that rises, also beyond the polar circles', async ({ page }) => {
  await openInside(page); let below = 0;
  for (const [date, time, lat] of [['1984-03-10', '02:00', 70], ['1984-06-21', '11:00', 70], ['1984-09-14', '15:00', 74], ['1984-12-21', '20:00', 70], ['1984-10-02', '06:00', -72], ['1984-05-05', '05:00', 45]]) {
    await load(page, [{ ...ANN, date, time, lat }]);
    const got = await page.evaluate(() => {
      const C = T.hylegCalc(), pick = C.ptPick, r = Math.PI / 180, e = T.E.obliq(T.BIRTH.date) * r, f = T.BIRTH.lat * r;
      const eq = l => [Math.atan2(Math.sin(l * r) * Math.cos(e), Math.cos(l * r)), Math.asin(Math.sin(l * r) * Math.sin(e))];
      const [mc, mcDec] = eq(pick.kind === 'planet' ? T.NAT[pick.id].trop : pick.lon), [ra, dec] = eq(C.vPt.secEnd), H = mc - ra; // hour angle with the hyleg on the meridian
      return { alt: Math.asin(Math.sin(f) * Math.sin(dec) + Math.cos(f) * Math.cos(dec) * Math.cos(H)) / r, east: Math.sin(H) < 0, below: Math.cos(f - mcDec) < 0 };
    });
    below += got.below; expect(got.alt, `${date} ${lat}: on the horizon`).toBeCloseTo(0, 4); expect(got.east, `${date} ${lat}: in the east`).toBe(true);
  }
  expect(below, 'some of them have the hyleg below the horizon at the meridian').toBeGreaterThan(0);
});

test('the hyleg place maps, the risen ascendent and the year carry follow the texts', async ({ page }) => {
  await openInside(page); await load(page, [ANN]);
  const got = await page.evaluate(() => {
    const asc = T.NAT.asc.trop, P = o => T.hyPlace(((Math.floor(asc / 30) + o) * 30 + 15) % 360, asc);
    return { mc: P(9).name, eleventh: P(10).name, west: P(6).name, ninth: P(8).name, third: P(2).p, band: T.hyPlace(asc, asc).p, carry: T.hyYr(5 + 11 / 12 + 29.6 / 360), risen: T.doRisen(((asc - Math.min(10, (asc % 30) / 2)) % 360 + 360) % 360, asc), below: T.doRisen(((asc + Math.min(10, (30 - (asc % 30)) / 2)) % 360 + 360) % 360, asc), prevSign: T.doRisen(((Math.floor(asc / 30) + 11) * 30 + 15) % 360, asc) };
  });
  expect(got.mc).toBe('the mid-heaven'); expect(got.eleventh, 'the 11th sign from the ascendent is the eleventh place').toBe('the eleventh place, the Good Daemon');
  expect(got.west).toBe('the occident'); expect(got.ninth).toBe('the ninth place, the God');
  expect(got.third, 'the 3rd sign is not a prorogative place').toBe(99);
  expect(got.band, 'the ascendent degree is in the 5°–25° band').toBe(1);
  expect(got.carry, '30 days carry into months, 12 months into years').toBe('6y');
  expect(got.risen, 'the risen part of the rising sign is above the earth').toBe(true);
  expect(got.below, 'the part of the rising sign still to rise is below the earth').toBe(false);
  expect(got.prevSign, 'the previous sign is not the ascendent').toBe(false);
});

test('the Whose you are seat is the 12th from the soul planet in D9, and its five answers follow the stated rules', async ({ page }) => {
  await openInside(page);
  const S7 = { id: 'd', name: 'Scorpio seat', date: '1980-05-03', time: '04:12', tz: 'UTC', place: 'Made-up place', lat: 10, lng: 0 };
  const S10 = { id: 'e', name: 'Aquarius seat', date: '1980-05-03', time: '15:12', tz: 'UTC', place: 'Made-up place', lat: 10, lng: 0 };
  const got = await page.evaluate(charts => {
    const fold = a => { a = ((a % 360) + 360) % 360; return a > 180 ? 360 - a : a; };
    const D9 = lon => { const s = Math.floor(lon / 30), r = Math.floor((lon % 30) / (10 / 3)); return (s + (s % 3 === 0 ? 0 : s % 3 === 1 ? 8 : 4) + r) % 12; }; // the classical navamsha: movable, fixed and dual signs start at themselves, the 9th and the 5th
    const P = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'node_true', 'snode_true'];
    const RULER = ['mars', 'venus', 'mercury', 'moon', 'sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'saturn', 'jupiter'];
    const EXALT = { sun: 10, moon: 33, mars: 298, mercury: 165, jupiter: 95, venus: 357, saturn: 200 }; // deep exaltation points
    const wrongD9all = [], out = [];
    for (const c of charts) {
      T.CHARTS.splice(0, Infinity, [c]); T.loadChart(c);
      const days = T.E.time(T.BIRTH.date).ut, ml = k => { const [a, r] = T.SB_ML[k]; return ((a + r * days) % 360 + 360) % 360; };
      const sid = Object.fromEntries(P.map(g => [g, T.NAT[g].sid]));
      wrongD9all.push(...P.filter(g => D9(sid[g]) !== T.E.varga(sid[g], 9).sign));
      const seven = P.slice(0, 7), inSign = g => sid[g] % 30;
      const ak = seven.reduce((a, b) => inSign(b) > inSign(a) ? b : a); // seven karakas: the furthest through its sign
      const kk = D9(sid[ak]), seat = (kk + 11) % 12;
      const occ = P.filter(g => D9(sid[g]) === seat);
      const pick = () => { if ((T.S.coLords || 'jaimini') === 'classical') return { lord: RULER[seat], other: null };
        const pair = seat === 7 ? ['mars', 'snode_true'] : seat === 10 ? ['saturn', 'node_true'] : null; if (!pair) return { lord: RULER[seat], other: null };
        const comp = id => P.filter(o => o !== id && Math.floor(sid[o] / 30) === Math.floor(sid[id] / 30)).length, [a, b] = pair, ca = comp(a), cb = comp(b);
        if (ca !== cb) return ca > cb ? { lord: a, other: b } : { lord: b, other: a }; // Jaimini: more planets beside it in the rasi chart
        const dg = id => id.includes('node') ? 30 - sid[id] % 30 : sid[id] % 30;
        return dg(a) >= dg(b) ? { lord: a, other: b } : { lord: b, other: a }; }; // then further through its sign, the nodes counted backwards
      const lag = Math.floor(T.NAT.asc.sid / 30), house = g => (Math.floor(sid[g] / 30) - lag + 12) % 12 + 1, d9lag = D9(T.NAT.asc.sid);
      const asp = (a, b) => { const d = (Math.floor(sid[b] / 30) - Math.floor(sid[a] / 30) + 12) % 12; const more = { mars: [3, 7], jupiter: [4, 8], saturn: [2, 9] }[a] || []; return d === 6 || more.includes(d); }; // by sign: all 7th, Mars also 4th and 8th, Jupiter 5th and 9th, Saturn 3rd and 10th, the nodes only the 7th
      const answer = id => {
        const touch = id === ak || Math.floor(sid[id] / 30) === Math.floor(sid[ak] / 30) || asp(id, ak) || asp(ak, id);
        const road = [5, 9].includes(house(id)) || house(RULER[(lag + 4) % 12]) === 9 || house(RULER[(lag + 8) % 12]) === 5;
        const d9q = q => D9(T.NAT[q].sid);
        const soul = [id, 'lilith_mean'].filter(q => q in T.NAT).some(q => d9q(q) === d9lag || (q !== ak && d9q(q) === kk));
        const g = seven.includes(id) ? id : RULER[Math.floor(sid[id] / 30)];
        const u = fold(sid[g] - (EXALT[g] + 180)) / 3;
        const c = g === 'sun' ? fold(T.NAT.sun.trop + 90) / 3 : g === 'moon' ? fold(T.NAT.moon.trop - T.NAT.sun.trop) / 3 : (() => { const inner = ['mercury', 'venus'].includes(g), sigh = inner ? ml(g) : ml('sun'), mean = inner ? ml('sun') : ml(g); return fold(sigh - (T.NAT[g].trop + mean) / 2) / 3; })();
        const gives = u + c > 60; // √(u·c) > √((60−u)(60−c)) exactly when u + c > 60
        const { md, ad } = T.currentDasha(T.S.date), mdL = md && T.lordId(md.lord), adL = ad && T.lordId(ad.lord);
        return { id, touch, road, soul, gives, now: id === mdL || id === adL, g, u, c, ph: T.holdPhala(g) };
      };
      for (const setting of ['jaimini', 'classical']) {
        T.S.coLords = setting;
        const R = T.holdRead(), { lord, other } = pick();
        out.push({ chart: `${c.date} ${c.time}`, setting, ak, kk, seat, occ, lord, other, pageAk: R.ak, pageKk: R.kk, pageSeat: R.seat, pageOcc: R.occ, pageOther: R.other, list: R.list.map(x => ({ id: x.id, touch: x.touch[0], road: x.road[0], soul: x.soul[0], gives: x.gives[0], now: x.now[0], msg: x.gives[1] })), want: (occ.length ? occ : [lord]).map(answer) });
      }
    }
    T.S.coLords = 'jaimini';
    return { wrongD9all, out };
  }, [{ ...ANN }, S7, S10]);
  expect(got.wrongD9all, "the page's navamsha is the classical rule on every body").toEqual([]);
  for (const r of got.out) {
    const tag = `${r.chart} ${r.setting}`;
    expect(r.pageAk).toBe(r.ak); expect(r.pageKk).toBe(r.kk); expect(r.pageSeat).toBe(r.seat); expect(r.pageOcc).toEqual(r.occ);
    expect(r.list.map(x => x.id), `claimants ${tag}`).toEqual(r.occ.length ? r.occ : [r.lord]);
    expect(r.pageOther, `two-lords note ${tag}`).toBe(r.occ.length ? null : r.other);
    for (const [x, w] of r.list.map((x, i) => [x, r.want[i]])) {
      for (const k of ['touch', 'road', 'soul', 'gives', 'now']) expect(x[k], `${k} for ${w.id} ${tag}`).toBe(w[k]);
      expect(w.u, `uchcha in range for ${w.g}`).toBeGreaterThanOrEqual(0); expect(w.u).toBeLessThanOrEqual(60);
      expect(w.c, `cheshta in range for ${w.g}`).toBeGreaterThanOrEqual(0); expect(w.c).toBeLessThanOrEqual(60);
      expect(w.ph[0], `ishta follows the formula for ${w.g}`).toBeCloseTo(Math.sqrt(w.u * w.c), 9);
      expect(w.ph[1], `kashta follows the formula for ${w.g}`).toBeCloseTo(Math.sqrt((60 - w.u) * (60 - w.c)), 9);
      expect(x.msg, `the gives sentence for ${w.id} ${tag}`).toMatch(/\bgives \d+, withholds \d+$/);
      if (w.g !== w.id) expect(x.msg, `a sign-lord stand-in is named for ${w.id} ${tag}`).toContain('through ');
    }
  }
});

test('Whose you are leaves the Black Moon out of question 4 while Include Lilith is off', async ({ page }) => {
  await openInside(page);
  const r = await page.evaluate(() => {
    const D9 = id => T.E.varga(T.NAT[id].sid, 9).sign, out = [];
    for (let i = 0; i < 40; i++) { // made-up births, 13 hours apart
      const at = new Date(Date.UTC(1980, 4, 3) + i * 13 * 36e5).toISOString(), c = { id: 'm' + i, name: 'Made up', date: at.slice(0, 10), time: at.slice(11, 16), tz: 'UTC', place: 'Made-up place', lat: 10, lng: 0 };
      T.CHARTS.splice(0, Infinity, c); T.loadChart(c);
      const read = on => { T.S.yLilith = on; return T.holdRead().list; }, on = read(true), off = read(false), ak = T.atmaOf();
      off.forEach((x, k) => out.push({ id: x.id, on: on[k].soul[0], off: x.soul[0], want: D9(x.id) === D9('asc') || (x.id !== ak && D9(x.id) === D9(ak)), msg: x.soul[1], rest: JSON.stringify({ ...x, soul: 0 }) === JSON.stringify({ ...on[k], soul: 0 }) }));
    }
    return out;
  });
  for (const x of r) { expect(x.off).toBe(x.want); expect(x.msg).not.toContain('Black Moon'); expect(x.rest, 'the other answers do not move').toBe(true); }
  expect(r.some(x => x.on && !x.off), 'the switch changes some answers').toBe(true);
});


test('the hyleg box renders its no-candidate note when the walk qualifies nothing', async ({ page }) => {
  await openInside(page); await load(page, [ANN]);
  const txt = await page.evaluate(() => {
    T.hylegCalc(); // populate the memo entry that the poisoned render must read
    const k = Object.keys(T.JY_CACHE).find(k => k.startsWith('hyleg|'));
    if (k) T.JY_CACHE[k] = { ...T.JY_CACHE[k], doPick: undefined };
    T.V5.hylegVar = 'dorotheus';
    return T.hylegPane();
  });
  expect(txt, 'the pane survives a candidate walk with no qualifier').toContain('No candidate qualified');
});

test('the hyleg year tables lay Lilly out in the page’s column order', async ({ page }) => {
  await openInside(page); await load(page, [ANN]);
  const got = await page.evaluate(() => {
    const el = document.createElement('div'); el.innerHTML = T.hylegPane();
    const tbl = [...el.querySelectorAll('table')].find(t => [...t.querySelectorAll('thead th')].some(c => c.textContent.trim() === 'Table'));
    const rows = [...tbl.querySelectorAll('tr')].map(tr => [...tr.children].map(c => c.textContent.trim()));
    const C = T.hylegCalc(), g = C.ptKadh ? C.ptKadh.g : C.vPt.hr;
    return { head: rows[0], lilly: rows.find(r => r[0] === 'Lilly CA ch. CIV'), g, ofG: T.HY_LILLY[g], venus: T.HY_LILLY.venus };
  });
  expect(got.head, 'the columns run least, mean, greater, greatest').toEqual(['Table', 'Least / minimum', 'Mean', 'Greater / maximum', 'Greatest']);
  expect(got.venus, 'Lilly’s Venus years as CA ch. CIV has them: greatest, greater, mean, least').toEqual([151, 82, 45, 8]);
  expect(got.lilly, `the Lilly row reads ${got.g}’s numbers reversed into the page’s columns`).toEqual(['Lilly CA ch. CIV', ...[3, 2, 1, 0].map(i => String(got.ofG[i]))]);
});

test('the hyleg walks on forced charts: the lights never dominate, the both-lights rule names its winner, the houseruler rules hold', async ({ page }) => {
  await openInside(page); await load(page, [ANN]);
  const got = await page.evaluate(() => {
    const clear = () => { for (const k of Object.keys(T.JY_CACHE)) if (k.startsWith('hyleg|')) delete T.JY_CACHE[k]; };
    // a poison sets the derived house fields with the longitude, or the walk reads stale houses
    const put = (id, lon) => { const c = T.E.houseCusps(T.BIRTH.date, T.BIRTH.lat, T.BIRTH.lng); T.NAT[id].trop = T.E.norm(lon); T.NAT[id].placH = T.E.houseOf(T.NAT[id].trop, c); T.NAT[id].wsH = ((Math.floor(T.NAT[id].trop / 30) - Math.floor(T.NAT.asc.trop / 30)) % 12 + 12) % 12 + 1; };
    const asc = T.NAT.asc.trop, ascS = Math.floor(asc / 30), out = {};
    // a day chart where only the Sun stands in a prorogative place (the 11th sign, at a degree whose term lord is no light); the Moon parked in the 3rd sign, which is no place
    const sunDeg = [15, 5, 25, 8, 22].map(d => ((ascS + 10) * 30 + d) % 360).find(lon => { const t = T.EGYPT_TERMS[Math.floor(lon / 30) % 12].find(x => T.E.norm(lon) % 30 < x[1])[0]; return t !== 'sun' && t !== 'moon'; });
    put('sun', sunDeg); put('moon', (ascS + 2) * 30 + 15);
    clear(); let C = T.hylegCalc();
    const hr = C.vPt.hr;
    out.a = { day: C.day, pick: C.ptPick.key, lum1ok: C.rows[0].ok, planetok: C.rows.find(r => r.key === 'planet').ok, domIds: C.domIds, hr };
    // both lights in places, the Moon better placed on the mid-heaven: the both-lights rule decides and its winner's row says so
    put('moon', (ascS + 9) * 30 + 15);
    clear(); C = T.hylegCalc();
    out.b = { pick: C.ptPick.key, lum1: C.rows.find(r => r.key === 'lum1').why, lum2: C.rows.find(r => r.key === 'lum2').why };
    // the houseruler poisoned into the descendant: no houseruler even configured (III.1), the sector governs
    put('moon', (ascS + 2) * 30 + 15); put(hr, asc + 180 + 5);
    clear(); C = T.hylegCalc();
    out.c = { placH: T.NAT[hr].placH, noHr: C.vPt.noHr, pane: T.hylegPane().includes('lacks a houseruler') };
    // the same houseruler at the mid-heaven: turned away but favored, so the full undiminished span (III.3); the ascendent sign would always configure with a light standing in one of the places, since the places are the ascendent's aspects
    put(hr, T.NAT.mc.trop + 5);
    clear(); C = T.hylegCalc();
    out.d = { placH: T.NAT[hr].placH, configured: C.vPt.configured, favorable: C.vPt.hrFavorable, noHr: C.vPt.noHr, undiminished: C.vPt.span > C.vPt.hrSpan, paneInMc: T.hylegPane().includes('well placed in the mid-heaven') };
    // a configured houseruler at the mid-heaven is also well placed: the full undiminished span, not the deduction (III.3)
    put('sun', [15, 5, 25, 8, 22].map(d => ((ascS + 9) * 30 + d) % 360).find(lon => { const t = T.EGYPT_TERMS[Math.floor(lon / 30) % 12].find(x => T.E.norm(lon) % 30 < x[1])[0]; return t !== 'sun' && t !== 'moon'; }));
    put('moon', (ascS + 2) * 30 + 15);
    clear(); C = T.hylegCalc();
    const hrE = C.vPt.hr;
    put(hrE, T.NAT.mc.trop + 2);
    clear(); C = T.hylegCalc();
    out.e = { placH: T.NAT[hrE].placH, configured: C.vPt.configured, favorable: C.vPt.hrFavorable, noHr: C.vPt.noHr, undiminished: C.vPt.span > C.vPt.hrSpan, pane: T.hylegPane().includes('well placed in the mid-heaven') };
    // both lights in the seventh place, Mercury better placed in the eleventh and dominating both: the planet displaces them
    // (the longitudes are the ascendent's sign + these offsets, like cases (a)-(e), so the case holds for any rising sign)
    put('sun', (ascS + 6) * 30 + 3); put('moon', (ascS + 6) * 30 + 3); put('mercury', (ascS + 10) * 30 + 15);
    clear(); C = T.hylegCalc();
    out.f = { pick: C.ptPick.key, id: C.ptPick.id, both: C.rows.find(r => r.key === 'both').why, lum1: C.rows.find(r => r.key === 'lum1').why };
    return out;
  });
  expect(got.a.day, 'the poisoned chart is a day chart').toBe(true);
  expect(got.a.pick, 'the Sun stays the lum1 candidate, never "a dominating planet"').toBe('lum1');
  expect(got.a.lum1ok).toBe(true); expect(got.a.planetok).toBe(false);
  expect(got.a.domIds.every(g => g !== 'sun' && g !== 'moon'), 'the lights are out of the domination').toBe(true);
  expect(got.b.pick, 'the both-lights rule decides').toBe('both');
  expect(got.b.lum2, 'the winner says it was taken under the rule').toContain('taken under the both-lights rule');
  expect(got.b.lum1, 'the loser names the better place').toContain('stands in the better place');
  expect(got.c.placH, 'the poison landed in the descendant').toBe(7);
  expect(got.c.noHr, 'no houseruler in the descendant (III.1)').toBe(true);
  expect(got.c.pane, 'the pane says the nativity lacks a houseruler').toBe(true);
  expect(got.d.placH, 'the poison landed at the mid-heaven').toBe(10);
  expect(got.d.configured).toBe(false); expect(got.d.favorable).toBe(true); expect(got.d.noHr).toBe(false);
  expect(got.d.undiminished, 'the span is full: no deduction for the turned-away but favored ruler (III.3)').toBe(true);
  expect(got.d.paneInMc, 'the pane names the mid-heaven as the favored place').toBe(true);
  expect(got.e.placH, 'the poison landed at the mid-heaven').toBe(10);
  expect(got.e.configured, 'the ruler is configured with the apheta').toBe(true);
  expect(got.e.favorable).toBe(true); expect(got.e.noHr).toBe(false);
  expect(got.e.undiminished, 'a configured ruler in a favored house gets the full span too, not the deduction (III.3)').toBe(true);
  expect(got.e.pane, 'the pane says well placed').toBe(true);
  expect(got.f.pick, 'the dominating planet displaces both lights').toBe('planet');
  expect(got.f.id).toBe('mercury');
  expect(got.f.both, 'the both row names the displacement').toContain('place of greater authority');
  expect(got.f.lum1).toContain('Mercury');
});

test('the hyleg walk covers the rest of the paths: Dorotheus passes from an unplaced light, the Fortune and the syzygy can carry the walk, Ptolemy’s night Fortune fallback holds, and a missing syzygy does not throw', async ({ page }) => {
  await openInside(page); await load(page, [ANN]);
  const got = await page.evaluate(() => {
    const clear = () => { for (const k of Object.keys(T.JY_CACHE)) if (k.startsWith('hyleg|')) delete T.JY_CACHE[k]; };
    const put = (id, lon) => { const c = T.E.houseCusps(T.BIRTH.date, T.BIRTH.lat, T.BIRTH.lng); T.NAT[id].trop = T.E.norm(lon); T.NAT[id].placH = T.E.houseOf(T.NAT[id].trop, c); T.NAT[id].wsH = ((Math.floor(T.NAT[id].trop / 30) - Math.floor(T.NAT.asc.trop / 30)) % 12 + 12) % 12 + 1; };
    const asc = T.NAT.asc.trop, ascS = Math.floor(asc / 30), out = {};
    const signOf = l => Math.floor(T.E.norm(l) / 30);
    const config = (a, b) => [0, 2, 3, 4, 6, 8, 9, 10].includes(((signOf(a) - signOf(b)) % 12 + 12) % 12);
    const termLord = lon => T.EGYPT_TERMS[signOf(lon)].find(x => T.E.norm(lon) % 30 < x[1])[0];
    const ID_BY_NAME = { Sun: 'sun', Moon: 'moon', Mercury: 'mercury', Venus: 'venus', Mars: 'mars', Jupiter: 'jupiter', Saturn: 'saturn', Rahu: 'node_true', Ketu: 'snode_true' };
    const witnessId = why => { const m = /witnessed by ([^,]+),/.exec(why); return m ? ID_BY_NAME[m[1].trim()] : null; };
    // --- Dorotheus lum2: the day Sun parked outside his places (sign +7 keeps the chart day and is no place of his), the other light in the eleventh sign with a witnessing term lord
    put('sun', (ascS + 7) * 30 + 15);
    const moonDeg = [2, 7, 12, 17, 22, 27].map(d => (ascS + 10) * 30 + d).find(lon => config(T.NAT[termLord(lon)].trop, lon));
    put('moon', moonDeg);
    T.V5.hylegVar = 'dorotheus'; clear();
    let C = T.hylegCalc();
    out.lum2 = { key: C.doPick && C.doPick.key, id: C.doPick && C.doPick.id, rule: C.drows.find(r => r.key === 'lum2').rule, sunWsH: T.NAT.sun.wsH, sunRisen: T.doRisen(T.NAT.sun.trop, asc), moonWsH: T.NAT.moon.wsH, moonDeg: moonDeg, day: C.day };
    // --- Dorotheus fort: both lights unplaced, and every witness of the ascendent driven out of aspect, one at a time
    put('moon', (ascS + 2) * 30 + 15);
    for (let i = 0; i < 10 && !(C && C.doPick && C.doPick.key === 'fort'); i++) {
      clear(); C = T.hylegCalc();
      if (C.doPick && C.doPick.key === 'fort') break;
      const w = witnessId(C.drows.find(r => r.key === 'term').why);
      if (!w) break;
      put(w, asc + 150 + i * 12);
    }
    out.fort = { key: C.doPick && C.doPick.key, name: C.doPick && C.doPick.name };
    // --- Dorotheus syz: a stubbed prenatal syzygy, and the Fortune's witnesses driven out the same way
    const real = T.E.prenatalSyzygy;
    const fort = T.NAT.lot_fortune.trop;
    const syzDeg = [5, 10, 15, 20, 25].map(d => (ascS + 4) * 30 + d).find(lon => config(T.NAT[termLord(lon)].trop, lon));
    T.E.prenatalSyzygy = () => ({ date: T.BIRTH.date, full: false, sun: T.E.norm(syzDeg - 10), moon: syzDeg, lon: syzDeg, lastNew: { lon: syzDeg, sun: T.E.norm(syzDeg - 10), moon: syzDeg }, lastFull: null });
    try {
      for (let i = 0; i < 10; i++) {
        clear(); C = T.hylegCalc();
        if (C.doPick && C.doPick.key === 'syz') break;
        const w = witnessId(C.drows.find(r => r.key === 'fort').why);
        if (!w) break;
        put(w, fort + 150 + i * 12);
      }
      out.syz = { key: C.doPick && C.doPick.key, name: C.doPick && C.doPick.name, row: C.drows.some(r => r.key === 'syz') };
      // --- Ptolemy's night Fortune fallback: night, no light in a place, a preceding full moon, no planet left dominating all three points
      T.V5.hylegVar = 'ptolemy';
      T.E.prenatalSyzygy = () => ({ date: T.BIRTH.date, full: true, sun: T.E.norm(syzDeg - 180), moon: syzDeg, lon: syzDeg, lastNew: null, lastFull: { lon: syzDeg, sun: T.E.norm(syzDeg - 180), moon: syzDeg } });
      put('sun', asc + 150); // sign +5 from the ascendent: no prorogative place, and norm(asc − sun) = 210, so night
      put('moon', (ascS + 5) * 30 + 15);
      for (let i = 0; i < 8; i++) {
        clear(); C = T.hylegCalc();
        if (C.ptPick && C.ptPick.key === 'fall') break;
        const blocker = C.domIds && C.domIds[0];
        if (!blocker) break;
        put(blocker, ((signOf(T.NAT[blocker].trop) + 5) % 12) * 30 + 15); // five signs off everything: no configuration left
      }
      out.night = { key: C.ptPick && C.ptPick.key, name: C.ptPick && C.ptPick.name, who: (C.rows.find(r => r.key === 'fall') || {}).who, day: C.day };
      // --- a missing syzygy does not throw and renders nothing undefined, under Ptolemy and Dorotheus alike
      T.E.prenatalSyzygy = () => null;
      clear();
      const C2 = T.hylegCalc();
      out.nullSy = { keys: C2 && C2.rows ? C2.rows.map(r => r.key) : [], noUndefined: !T.hylegPane().includes('undefined') };
      T.V5.hylegVar = 'dorotheus';
      clear();
      const C3 = T.hylegCalc();
      out.nullSy.dNoSyz = !(C3.drows || []).some(r => r.key === 'syz');
      out.nullSy.dNoUndefined = !T.hylegPane().includes('undefined');
    } finally { T.E.prenatalSyzygy = real; }
    return out;
  });
  expect(got.lum2.key, 'the Dorothean walk passes to the other light').toBe('lum2');
  expect(got.lum2.id).toBe('moon');
  expect(got.lum2.rule, 'the lum2 rule reads “not in one of his places”, the wording fix').toBe('if the Sun is not in one of his places, the other luminary is looked at in those places');
  expect(got.fort.key, 'the Fortune carries the Dorothean walk when nothing earlier qualifies').toBe('fort');
  expect(got.fort.name).toBe('the Lot of Fortune');
  expect(got.syz.key, 'the syzygy degree is the last resort of the Dorothean walk').toBe('syz');
  expect(got.syz.row, 'the syzygy row renders').toBe(true);
  expect(got.night.day, 'the poisoned chart is a night chart').toBe(false);
  expect(got.night.key, 'Ptolemy’s night fallback lands on the Fortune when a full moon preceded').toBe('fall');
  expect(got.night.name).toBe('the degree of the Lot of Fortune');
  expect(got.night.who).toBe('the Lot of Fortune');
  expect(got.nullSy.keys, 'the walk returns all its rows with no syzygy at all (no both-lights row: neither light is in a place on this chart)').toEqual(['lum1', 'lum2', 'planet', 'fall']);
  expect(got.nullSy.dNoSyz, 'the Dorothean walk adds no syzygy row when the syzygy is missing').toBe(true);
  expect(got.nullSy.dNoUndefined, 'the Dorothean pane renders no “undefined” with no syzygy').toBe(true);
  expect(got.nullSy.noUndefined, 'the pane renders no “undefined” with no syzygy').toBe(true);
});

test('More dashas: lists run to their end, no node is a lord in a condition, and a year keeps its parts inside it', async ({ page }) => {
  await openInside(page); await load(page, [ANN]);
  const got = await page.evaluate(() => {
    const out = { ends: [], nodes: [], outlive: 0, spill: 0, broken: [], open: 0, places: [] }, near = { lat: 35, lng: 139 };
    for (let i = 0; i < 48; i++) {
      T.CHARTS.splice(0, Infinity, { id: 'd' + i, name: 'Made ' + i, date: `${1950 + i}-0${1 + i % 9}-1${i % 10}`, time: `${String(i * 7 % 24).padStart(2, '0')}:2${i % 10}`, tz: 'UTC', place: 'Nowhere', lat: i % 50 - 20, lng: i * 7 - 170 }); T.loadChart(T.CHARTS[0]);
      const N = T.dxRun('naisargika'); out.ends.push(N.md.length + ' ' + N.md.at(-1).id);
      for (const k of ['chaturashiti', 'ashtottari', 'dwisaptati']) { const why = T.DX_STAR[k][2]()[1]; if (/Node \(\w+\)[^,;.]*(, lord| \((lagna|7th) lord)/.test(why)) out.nodes.push(why); }
      for (const k in T.DX_YEAR) { const R = T.dxRun(k); R.md.forEach(m => { if (m.sub.some(q => q.end - m.end > 1000)) out.outlive++; }); if (R.md.at(-1).end - R.md[0].start > 365.2564 * 864e5) out.spill++; }
      const K = T.dxRun('karaka'); if (K.md && K.by !== K.md[0].id) out.broken.push(i);
      if (T.dxRun('ayu').md.at(-1).open) out.open++;
    }
    const first = () => +T.dxRun('patyayini').md[0].start; const a = first(); T.S.here = near; T.S.place = 'here'; const kept = T.varshaData(); out.places = [a, first(), +kept.rd]; return out;
  });
  expect(new Set(got.ends)).toEqual(new Set(['8 asc'])); expect(got.nodes).toEqual([]); expect([got.outlive, got.spill, got.broken.length]).toEqual([0, 0, 0]); expect(got.open).toBe(48);
  expect(got.places[1], 'the year chart follows the place').toBe(got.places[2]);
});

test('More dashas: the minute before sunrise is dawn, a short winter day still ends in dusk, and Shri has her name under each lens', async ({ page }) => {
  await openInside(page);
  const got = await page.evaluate(() => {
    const at = (date, time, lat, lng) => { T.CHARTS.splice(0, Infinity, { id: date + time, name: 'Made', date, time, tz: 'UTC', place: 'Nowhere', lat, lng }); T.loadChart(T.CHARTS[0]); return T.dxPart(); };
    const every = (date, lat) => { let s = ''; for (let m = 0; m < 1440; m += m >= 350 && m < 390 ? 1 : 10) { const p = at(date, `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`, lat, 0); if (!s.endsWith(p)) s += ' ' + p; } return s.trim(); };
    const seat = sh => { T.S.shakta = sh; return T.DX_SIGN.sudasa[2]; };
    return { spring: every('2001-03-21', 0), winter: every('2001-12-21', 65.5), shakta: seat(true), classical: seat(false) };
  });
  expect(got.spring).toBe('night dawn day dusk night'); expect(got.winter).toBe('night dawn dusk night'); expect(got.shakta).toContain('Kamala'); expect(got.classical).toContain('Lakshmi');
});

test('Western and Prashna: every panel and choice draws, with and without a birth time, near the pole and before the birth', async ({ page }) => {
  test.setTimeout(120000);
  await openInside(page);
  const bad = []; let seen = 0;
  for (const [who, rec] of [['timed', ANN], ['untimed', { ...ANN, time: null }], ['polar', { ...ANN, lat: 74 }], ['polar south', { ...ANN, lat: -78 }], ['equator', { ...ANN, lat: 0 }]]) {
    await load(page, [rec, ZEB]);
    const got = await page.evaluate(() => {
      const V0 = { ...T.V5 }, out = [], L = T.layer(), now = T.S.date, look = (k, html) => { const x = html.replace(/<[^>]+>/g, ' '); out.push([k, (x.match(/NaN|undefined|Invalid|Something went wrong|null|Infinity/) || [''])[0], x.length]); };
      T.S.advanced = true; const opts = { wxdates: { wxSid: [true, false], wxWho: ['slow', 'all'], wxHow: ['arc', 'all'], wxSpan: ['1', '12'] }, wxdign: { wxBounds: ['egyptian', 'ptolemaic'], wxTri: ['dorothean', 'lilly'], wxSid: [true, false] }, wxprog: { wxProg: ['secondary', 'tertiary', 'minor'] }, wxbound: { wxSig: ['asc', 'mc'], wxKey: ['naibod', 'ptolemy'], wxWin: ['all', 'near'] }, wxdec: { wxDecFrom: ['sect', 'sun', 'moon', 'asc'], wxDecCal: ['360', '365'] }, wxhor: { wxQ: [1, 4, 7, 10], wxHorSys: ['regiomontanus', 'placidus', 'whole'] }, wxelect: { wxQ: [7] } };
      const each = (o, f) => { const ks = Object.keys(o || {}); const go = i => { if (i === ks.length) return f(ks.map(k => T.V5[k]).join('/')); for (const v of o[ks[i]]) { T.V5[ks[i]] = v; go(i + 1); } }; go(0); };
      for (const [k] of T.WX_SUBS) { T.V5.wxSub = k; each(opts[k], t => look(k + ' ' + t, T.westernPane(L))); }
      each({ prMode: ['time', 'n108', 'n249'], prNo: [1, 108, 249], wxQ: [1, 4, 7] }, t => look('prashna ' + t, T.JY_EXTRA.prashna()));
      Object.assign(T.V5, V0); T.S.date = new Date(Date.UTC(1950, 1, 1)); for (const [k] of T.WX_SUBS) { T.V5.wxSub = k; look(k + ' before birth', T.westernPane(L)); }
      Object.assign(T.V5, V0); T.S.date = now; return out;
    });
    seen += got.length; got.filter(x => x[1] || x[2] < 200).forEach(x => bad.push(who + ': ' + x.join(' ')));
  }
  expect(bad).toEqual([]); expect(seen).toBeGreaterThan(300);
});

test('Western: without a birth time no panel reads a house, an angle or the horizon of the birth', async ({ page }) => {
  await openInside(page); await load(page, [{ ...ANN, time: null }]);
  const got = await page.evaluate(() => { T.S.advanced = true; return Object.fromEntries(['wxdates', 'wxdign', 'wxcond', 'wxmoon', 'wxprog', 'wxbound', 'wxdec', 'wxpoint'].map(k => { T.V5.wxSub = k; return [k, T.westernPane(T.layer()).replace(/<p class="lead">.*?<\/p>/s, '').split('Method:')[0].replace(/<[^>]+>/g, ' ')]; })); });
  for (const k of ['wxdates', 'wxprog']) expect(got[k], k).not.toMatch(/Ascendant|Midheaven|natal house/); expect(got.wxcond).not.toMatch(/at home|out of its sect|hayz|succedent/); expect(got.wxmoon).not.toMatch(/\d(st|nd|rd|th) house/);
  for (const k of ['wxbound', 'wxdec', 'wxpoint']) expect(got[k], k).toContain('needs the birth time');
});

test('Transit dates: every date listed puts the mover on its angle, and passes are counted in order', async ({ page }) => {
  await openInside(page); await load(page, [ANN]);
  const got = await page.evaluate(() => {
    Object.assign(T.V5, { wxSpan: '36', wxWho: 'all', wxHow: 'transit', wxAsp: 'major', wxSid: false }); T.S.date = new Date(Date.UTC(2026, 0, 1)); const R = T.wxDates(), N = { sun: 'Sun', mercury: 'Mercury', venus: 'Venus', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune', pluto: 'Pluto' }, A = { conjunction: 0, sextile: 60, square: 90, trine: 120, opposition: 180 }; let worst = 0, n = 0; const wrong = [];
    R.out.filter(x => x.kind === 'transit').forEach(x => { n++; worst = Math.max(worst, Math.abs(T.E.sep(T.E.bodyEcl(N[x.mv], new Date(x.t)).lon, T.NAT[x.id].trop) - A[x.n])); });
    const by = {}; R.out.filter(x => x.pass).forEach(x => { const [i, m] = x.pass.split(' of ').map(Number); if (i > m) wrong.push(x.pass); (by[x.mv + x.id + x.g + x.n + m] ??= []).push(i); });
    return { n, worst, wrong, sorted: R.out.every((x, i) => !i || x.t >= R.out[i - 1].t), inside: R.out.every(x => x.t >= R.t0 && x.t <= R.t1), odd: R.out.filter(x => x.pass && ['jupiter', 'saturn', 'mars'].includes(x.mv)).every(x => +x.pass.split(' of ')[1] % 2 === 1) };
  });
  expect(got.n).toBeGreaterThan(300); expect(got.worst).toBeLessThan(0.001); expect(got.wrong).toEqual([]); expect([got.sorted, got.inside, got.odd]).toEqual([true, true, true]);
});

test('Davison: midway in time and place, the short way over the date line, the same from both sides, and nothing of either birth in its caption', async ({ page }) => {
  await openInside(page); const FIJI = { ...ANN, lat: -18, lng: 178 }, SAMOA = { ...ZEB, lat: -14, lng: -172 };
  const read = people => load(page, people).then(() => page.evaluate(() => { T.S.layer = 'davison'; const PB = T.partnerBundle(), D = T.davisonOf(PB), L = T.layer(); return { t: +D.date, mid: (+T.BIRTH.date + +PB.date) / 2, lat: D.lat, lng: D.lng, sun: L.inner.find(p => p.id === 'sun').lon, asc: L.asc, cusps: L.cusps, cap: L.caption }; }));
  const a = await read([FIJI, SAMOA]), b = await read([SAMOA, FIJI]);
  expect(a.t).toBe(a.mid); expect(a.lat).toBeCloseTo(-16, 6); expect(Math.abs(a.lng)).toBeCloseTo(177, 6); expect(a.lng).toBeLessThan(0); expect(b.lng).toBeCloseTo(a.lng, 6); expect(b.sun).toBeCloseTo(a.sun, 6); expect(b.asc).toBeCloseTo(a.asc, 4); expect(a.cusps).toHaveLength(12);
  expect(a.cap).not.toMatch(/19\d\d|Testville|Mockton/);
  const u = await read([FIJI, { ...SAMOA, time: null }]); expect([u.asc, u.cusps]).toEqual([null, null]); expect(u.cap).toContain('no lagna');
});

test('Choosing a moment: the picks lie in the two weeks, three hours apart, best first, and their reasons add up', async ({ page }) => {
  await openInside(page); await load(page, [ANN]);
  const got = await page.evaluate(() => { const t0 = Date.UTC(2026, 2, 1), R = T.wxElect(7, t0, { lat: 40, lng: 10 }), p = R.pick; return { n: p.length, span: p.every(x => x.t >= t0 && x.t < t0 + 14 * 864e5), apart: p.every((x, i) => p.every((y, j) => i === j || Math.abs(x.t - y.t) >= 3 * 36e5)), order: p.every((x, i) => !i || x.s <= p[i - 1].s), sums: p.every(x => x.why.reduce((a, w) => a + w[0], 0) === x.s), better: p[0].s > R.now.s, asc: p.map(x => T.E.sep(x.asc, T.E.chart(new Date(x.t), 40, 10, { fast: true }).pts.Ascendant.lon)).every(d => d < 1e-6) }; });
  expect(got).toEqual({ n: 8, span: true, apart: true, order: true, sums: true, better: true, asc: true });
});

test('Kuta matching: swapping the two people swaps the two totals, and an unknown birth time gives a range that holds the timed answer', async ({ page }) => {
  await openInside(page);
  const read = (people, sys) => load(page, people).then(() => page.evaluate(sys => { T.V5.kuSys = sys; const d = new DOMParser().parseFromString(T.synastryPane(T.layer()), 'text/html'), b = [...d.querySelectorAll('section.box')].find(x => x.querySelector('h3').textContent === 'Kuta matching'), r = [...b.querySelectorAll('tr.cur td')].slice(1); return { sums: r.map(x => x.querySelector('strong').textContent), spans: r.map(x => x.querySelector('.tiny')?.textContent || ''), text: b.textContent }; }, sys));
  const num = s => +s.replace('½', '.5');
  for (const sys of ['eight', 'ten']) {
    const a = await read([ANN, ZEB], sys), b = await read([ZEB, ANN], sys), u = await read([ANN, { ...ZEB, time: null }], sys);
    expect(b.sums, sys).toEqual([...a.sums].reverse()); expect(a.spans).toEqual(['', '']); for (const x of [a, b, u]) expect(x.text).not.toMatch(/NaN|undefined|null/); expect(u.text).toContain('no birth time');
    u.spans.forEach((s, i) => { const m = s.match(/from (\S+) to (\S+)/); if (m) { expect(num(a.sums[i])).toBeGreaterThanOrEqual(num(m[1])); expect(num(a.sums[i])).toBeLessThanOrEqual(num(m[2])); } else expect(u.sums[i]).toBe(a.sums[i]); });
  }
});

test('Kuta matching: every view opens with the note on whom it was not written for, and Two Moons only gives no total and no marriage rule a score', async ({ page }) => {
  await openInside(page);
  for (const people of [[ANN, ZEB], [{ ...ANN, time: null }, ZEB]]) {
    await load(page, people);
    const got = await page.evaluate(() => Object.fromEntries(['eight', 'ten', 'moons'].map(k => { T.V5.kuSys = k; const d = new DOMParser().parseFromString(T.synastryPane(T.layer()), 'text/html'), b = [...d.querySelectorAll('section.box')].find(x => x.querySelector('h3').textContent === 'Kuta matching'); return [k, { note: b.querySelector('[role=note]').textContent, first: b.querySelector('h3').nextElementSibling === b.querySelector('[role=note]') || b.querySelector('[role=note]').compareDocumentPosition(b.querySelector('table')) === 4, rows: [...b.querySelectorAll('table tr td:first-child strong')].map(x => x.textContent), text: b.textContent.split('Method:')[0] }]; })));
    for (const k of ['eight', 'ten', 'moons']) { expect(got[k].note, k).toContain('Not an appropriate tool for queer people'); expect(got[k].first, k).toBe(true); expect(got[k].text).not.toMatch(/NaN|undefined/); }
    expect(got.moons.rows).toEqual(['Gana', 'Graha Maitri', 'Tara', 'Yoni']); expect(got.moons.text).not.toMatch(/of 36|In all|dosha/); expect(got.moons.text).toContain('Marriage rules, left out'); expect(got.eight.rows).toContain('Nadi');
  }
});

test('Composite and Davison ring cards read the joint layer, never the active chart', async ({ page }) => {
  await openInside(page);
  await load(page, [ANN, ZEB]);
  const got = await page.evaluate(() => {
    const parse = html => { const d = new DOMParser().parseFromString(html, 'text/html'); return { text: d.body.textContent, rows: Object.fromEntries([...d.querySelectorAll('tr')].map(tr => { const tds = [...tr.querySelectorAll('td')]; return tds.length === 2 ? [tds[0].textContent.trim(), tds[1].textContent.trim()] : null; }).filter(Boolean)) }; };
    const out = {};
    for (const name of ['composite', 'davison']) {
      T.S.layer = name; const L = T.layer(), cap = name === 'davison' ? 'Davison' : 'Composite';
      const sun = L.inner.find(p => p.id === 'sun'), natSun = T.NAT.sun;
      const nakI = T.E.nak(sun.sid).i, natNakI = T.E.nak(natSun.sid).i;
      const mansI = Math.floor(T.E.norm(sun.trop) * 28 / 360), natMansI = Math.floor(T.E.norm(natSun.trop) * 28 / 360);
      const decI = Math.floor(T.E.norm(sun.trop) / 10), natDecI = Math.floor(T.E.norm(natSun.trop) / 10);
      T.S.cring = 'decans'; const crCard = parse(T.inspectSel({ kind: 'cr', i: decI }, L));
      T.S.cring = 'xiu'; const xiuCard = parse(T.inspectSel({ kind: 'cr', i: 0 }, L));
      out[name] = {
        diffNak: nakI !== natNakI, diffMans: mansI !== natMansI, diffDec: decI !== natDecI,
        nakJoint: parse(T.inspectSel({ kind: 'nak', i: nakI }, L)).rows[`${cap} points here`],
        nakNat: parse(T.inspectSel({ kind: 'nak', i: natNakI }, L)).rows[`${cap} points here`],
        mansJoint: parse(T.inspectSel({ kind: 'mans', i: mansI }, L)).rows[`${cap} points here`],
        decanJoint: parse(T.inspectSel({ kind: 'decan', i: decI }, L)).rows[`${cap} points here`],
        decanNat: parse(T.inspectSel({ kind: 'decan', i: natDecI }, L)).rows[`${cap} points here`],
        crJoint: crCard.rows[`${cap} points here`],
        xiuWidth: xiuCard.rows.Width,
        starRows: Object.keys(parse(T.inspectSel({ kind: 'star', i: 0 }, L)).rows),
        alfRows: Object.keys(parse(T.inspectSel({ kind: 'alf', i: 0 }, L)).rows),
        constRows: Object.keys(parse(T.inspectSel({ kind: 'const', i: 0 }, L)).rows),
        knotRows: Object.keys(parse(T.inspectSel({ kind: 'knot', i: 0 }, L)).rows),
        profText: parse(T.inspectSel({ kind: 'prof', i: 0 }, L)).text,
      };
    }
    return out;
  });
  for (const name of ['composite', 'davison']) {
    const g = got[name], cap = name === 'davison' ? 'Davison' : 'Composite';
    expect([g.diffNak, g.diffMans, g.diffDec], name).toEqual([true, true, true]);
    expect(g.nakJoint, name).toContain('Sun'); expect(g.nakNat, name).not.toContain('Sun');
    expect(g.mansJoint, name).toContain('Sun');
    expect(g.decanJoint, name).toContain('Sun'); expect(g.decanNat, name).not.toContain('Sun');
    expect(g.crJoint, name).toContain('Sun');
    expect(g.xiuWidth, name).not.toContain('birth date');
    expect(g.starRows, name).toContain(`${cap} within 5°`); expect(g.starRows, name).not.toContain('Position at birth');
    expect(g.alfRows, name).toContain(`${cap} within 5°`); expect(g.alfRows, name).not.toContain('Natal within 5°');
    expect(g.constRows, name).toContain(`${cap} points in span`); expect(g.constRows, name).not.toContain('Natal points in span');
    expect(g.knotRows, name).toContain(`${cap} points here`);
    expect(g.profText, name).toContain('does not apply'); expect(g.profText, name).not.toContain('Time lord');
  }
  // Untimed partner: Ascendant and Midheaven stay absent from joint ring cards, and tropical keeps natal labels.
  await load(page, [ANN, { ...ZEB, time: null }]);
  const extra = await page.evaluate(() => {
    const parse = html => new DOMParser().parseFromString(html, 'text/html').body.textContent;
    T.S.layer = 'composite'; const C = T.layer();
    const ascNak = T.E.nak(T.NAT.asc.sid).i, ascDec = Math.floor(T.E.norm(T.NAT.asc.trop) / 10);
    const cNak = parse(T.inspectSel({ kind: 'nak', i: ascNak }, C)), cDec = parse(T.inspectSel({ kind: 'decan', i: ascDec }, C));
    T.S.layer = 'tropical'; const N = T.layer();
    return { cNak, cDec, nNak: parse(T.inspectSel({ kind: 'nak', i: ascNak }, N)), nDec: parse(T.inspectSel({ kind: 'decan', i: ascDec }, N)) };
  });
  expect(extra.cNak).not.toContain('Ascendant'); expect(extra.cDec).not.toContain('Ascendant');
  expect(extra.nNak).toContain('Points here'); expect(extra.nDec).toContain('Birth points here');
});

test('joint layers: the outer ring is drawn for the date its card reads, so a point just inside a drawn segment is listed', async ({ page }) => {
  await openInside(page);
  await load(page, [ANN, { ...ZEB, date: '1905-03-03' }]); // far enough apart that the lodge edges of the two dates differ by about half a degree
  const got = await page.evaluate(() => ['composite', 'davison'].map(name => {
    T.S.layer = name; const L = T.layer(), sun = L.inner.find(p => p.id === 'sun'), cap = name === 'davison' ? 'Davison' : 'Composite', norm = x => ((x % 360) + 360) % 360;
    // X hands the angle straight through, so each path starts with its segment's starting angle; the decans, which start at 0° Aries, give the frame's offset
    const starts = kind => { T.S.cring = kind; const d = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${T.cringSVG(L, a => a, (a, r) => r, { r0: 1, r1: 2 })}</svg>`, 'image/svg+xml'); return [...d.querySelectorAll('[data-ring]')].map(p => [+p.getAttribute('data-ring').split(':')[1], parseFloat(p.getAttribute('d').slice(1))]); };
    const offset = starts('decans')[0][1], xiu = starts('xiu');
    const listed = i => [...new DOMParser().parseFromString(T.inspectSel({ kind: 'cr', i }, L), 'text/html').querySelectorAll('tr')].some(tr => tr.cells[0].textContent === `${cap} points here` && tr.cells[1].textContent.includes('Sun'));
    return xiu.map(([i, a0]) => { sun.trop = norm(a0 - offset + 0.15); const inside = listed(i); sun.trop = norm(a0 - offset - 0.15); return [inside, listed(i)]; });
  }));
  for (const layer of got) { expect(layer).toHaveLength(28); expect(layer).toEqual(Array(28).fill([true, false])); }
});

test('joint layers: the star, constellation and MUL.APIN cards list the joint points', async ({ page }) => {
  await openInside(page); await load(page, [ANN, ZEB]);
  const got = await page.evaluate(() => ['composite', 'davison'].map(name => {
    T.S.layer = name; const L = T.layer(), sun = L.inner.find(p => p.id === 'sun'), cap = name === 'davison' ? 'Davison' : 'Composite';
    const doc = sel => new DOMParser().parseFromString(T.inspectSel(sel, L), 'text/html');
    const row = (sel, label) => [...doc(sel).querySelectorAll('tr')].find(tr => tr.cells[0].textContent.startsWith(label))?.cells[1].textContent || '';
    sun.trop = T.BEHEN_NOW[0][1];
    const near = row({ kind: 'star', i: 0 }, `${cap} within 5°`);
    sun.trop = T.ALF_NOW[0].lon;
    const alf = doc({ kind: 'alf', i: 0 }), con = +alf.querySelector('[data-ring^="const:"]').getAttribute('data-ring').split(':')[1];
    const starRow = doc({ kind: 'const', i: con }).querySelector('tr[data-ring="alf:0"]').textContent;
    T.S.cring = 'mulapin';
    // a Sun at 0° Cancer is in Enlil, at 0° Aries in Anu (drawn as two segments), at 0° Capricorn in Ea
    const paths = [90, 0, 270].map(trop => { sun.trop = trop; return [0, 1, 2, 3].filter(i => row({ kind: 'cr', i }, `${cap} points here`).includes('Sun')); });
    // Davison uses the planet's own ecliptic latitude at the Davison date, while composite midpoints lie on the ecliptic (lat 0):
    // place the Moon right at the +17° declination crossing where its nonzero Davison latitude flips the path relative to lat 0
    const moon = L.inner.find(p => p.id === 'moon'), d = new Date((T.BIRTH.date.getTime() + L.partner.date.getTime()) / 2);
    const moonLat = T.E.bodyEcl('Moon', d).lat, l1 = T.mulEdges(d)[0][2];
    moon.trop = moonLat > 0 ? l1 - 0.5 : l1 + 0.5;
    const moonPaths = [0, 1, 2, 3].filter(i => /(^|, )Moon(,|$)/.test(row({ kind: 'cr', i }, `${cap} points here`).trim()));
    return { near, alf: alf.body.textContent, starRow, paths, moonLat, moonPaths };
  }));
  for (const [k, g] of got.entries()) {
    expect(g.near).toContain('Sun'); expect(g.alf).toContain(`Conjunct within 1.5° of ${k ? 'Davison' : 'composite'} Sun`); expect(g.starRow).toContain('Sun'); expect(g.paths).toEqual([[1], [0, 2], [3]]);
    // near λ≈47°, a ±0.5° longitude nudge shifts declination by ~0.14°, while >0.5° of latitude shifts it by >0.45° and guarantees a path flip
    expect(Math.abs(g.moonLat)).toBeGreaterThan(0.5);
    // composite (k=0) uses lat 0, Davison (k=1) uses moonLat, so the two sit on opposite sides of the +17° Anu/Enlil boundary
    const wantComp = g.moonLat > 0 ? [0, 2] : [1], wantDav = g.moonLat > 0 ? [1] : [0, 2];
    expect(g.moonPaths).toEqual(k ? wantDav : wantComp);
  }
});

test('joint layers: the star rings are drawn at the joint ayanamsa their cards read, in both zodiacs', async ({ page }) => {
  await openInside(page); await load(page, [ANN, { ...ZEB, date: '1905-03-03' }]);
  const got = await page.evaluate(() => ['composite', 'davison'].flatMap(name => [false, true].map(synSid => {
    T.S.layer = name; T.S.synSid = synSid; T.V5.mansFrame = 'trop'; const L = T.layer(), sun = L.inner.find(p => p.id === 'sun'), cap = name === 'davison' ? 'Davison' : 'Composite';
    const norm = x => ((x % 360) + 360) % 360, ay = L.ay;
    const ring = () => new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${T.starsRing(L, a => a, (a, r) => r)}</svg>`, 'image/svg+xml');
    const segs = [...ring().querySelectorAll('[data-ring]')].filter(p => p.hasAttribute('d') && /^(nak|knot|mans):/.test(p.getAttribute('data-ring'))).map(p => [p.getAttribute('data-ring'), parseFloat(p.getAttribute('d').slice(1))]);
    // where the point is drawn: its longitude in the zodiac on show
    const put = at => { sun.trop = norm(synSid ? at + ay : at); sun.sid = norm(synSid ? at : at - ay); };
    const listed = (kind, i) => { const doc = new DOMParser().parseFromString(T.inspectSel({ kind, i }, L), 'text/html'); return [...doc.querySelectorAll('tr')].some(tr => tr.cells[0].textContent === `${cap} points here` && tr.cells[1].textContent.includes('Sun')); };
    const wrong = segs.filter(([k, a0]) => { const [kind, i] = k.split(':'); put(a0 + 0.15); const inside = listed(kind, +i); put(a0 - 0.15); return !inside || listed(kind, +i); }).map(([k]) => k);
    const mans = segs.find(([k]) => k === 'mans:5'); put(mans[1] + 1);
    const ringAfter = ring();
    const label = ringAfter.querySelector('[data-ring="mans:5"]').getAttribute('aria-label');
    // star-ring ticks come from L.inner (the joint points), not NAT
    const tickAngles = [...ringAfter.querySelectorAll('line[y1="350.0"]')].map(l => parseFloat(l.getAttribute('x1')));
    const jointSunTick = T.starsFrame(L)(sun.trop), natSunTick = T.starsFrame(L)(T.NAT.sun.trop);
    const hasTick = target => tickAngles.some(a => Math.abs(((a - target + 540) % 360) - 180) < 0.15);
    const ticksOwn = hasTick(jointSunTick) && Math.abs(((jointSunTick - natSunTick + 540) % 360) - 180) > 1 && !hasTick(natSunTick);
    // sidereal mansions and outer Egyptian decans also use the joint ayanamsa (so 0° sidereal starts at 0° when synSid is on)
    T.V5.mansFrame = 'sid'; T.V5.ringFrame = 'sid'; T.S.cring = 'decans';
    const sidMans0 = parseFloat(ring().querySelector('[data-ring="mans:0"]').getAttribute('d').slice(1));
    const sidDec0 = parseFloat(new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${T.cringSVG(L, a => a, (a, r) => r, { r0: 1, r1: 2 })}</svg>`, 'image/svg+xml').querySelector('[data-ring="cr:0"]').getAttribute('d').slice(1));
    put(sidMans0 + 0.15); const sidMansIn = listed('mans', 0); put(sidMans0 - 0.15); const sidMansOut = listed('mans', 0);
    put(sidDec0 + 0.15); const sidDecIn = listed('cr', 0); put(sidDec0 - 0.15); const sidDecOut = listed('cr', 0);
    // Golden Dawn decan card still lists joint points by tropical decan even when sidereal display is on, and says so
    const decText = new DOMParser().parseFromString(T.inspectSel({ kind: 'decan', i: Math.floor(sun.trop / 10) }, L), 'text/html').body.textContent;
    T.V5.mansFrame = 'trop'; T.V5.ringFrame = 'trop';
    return {
      name, synSid, count: segs.length, wrong,
      frame: norm(T.starsFrame(L)(100) - (100 - (synSid ? ay : 0))),
      holds: /holds .*Sun/.test(label),
      ticksOwn,
      sidStartOff: Math.max(Math.abs(((sidMans0 - (synSid ? 0 : ay) + 540) % 360) - 180), Math.abs(((sidDec0 - (synSid ? 0 : ay) + 540) % 360) - 180)),
      sidMatch: sidMansIn && !sidMansOut && sidDecIn && !sidDecOut,
      decTropNote: decText.includes('Sun') && decText.includes('lists points by their tropical decan'),
    };
  })));
  for (const g of got) expect({ ...g, frame: Math.abs(((g.frame + 180) % 360) - 180) < 1e-6, sidStartOff: g.sidStartOff < 0.1 }).toEqual({ name: g.name, synSid: g.synSid, count: 27 + 3 + 28, wrong: [], frame: true, holds: true, ticksOwn: true, sidStartOff: true, sidMatch: true, decTropNote: true });
});

test('synastry, partnerless joint and timing layers align zodiac rings without ayanamsa drift', async ({ page }) => {
  await openInside(page); await load(page, [ANN, ZEB]);
  const got = await page.evaluate(() => {
    const ay = T.E.norm(T.NAT.asc.trop - T.NAT.asc.sid);
    const check = (name, synSid) => {
      T.S.layer = name; T.S.synSid = synSid; T.S.galactic = true; T.S.cring = 'decans'; T.V5.ringFrame = 'sid';
      const L = T.layer(), sun = L.inner.find(p => p.id === 'sun');
      const nak0 = T.sidFrame(0, L), sunFr = T.starsFrame(L)(T.NAT.sun.trop);
      const dec0 = parseFloat(new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${T.cringSVG(L, a => a, (a, r) => r, { r0: 1, r1: 2 })}</svg>`, 'image/svg+xml').querySelector('[data-ring="cr:0"]').getAttribute('d').slice(1));
      return {
        name, synSid,
        nak0Off: Math.abs(((nak0 - (synSid ? 0 : ay) + 540) % 360) - 180),
        sunOff: Math.abs(((sunFr - sun.lon + 540) % 360) - 180),
        dec0Off: Math.abs(((dec0 - (synSid ? 0 : ay) + 540) % 360) - 180),
        wholeSid: synSid ? L.whole && Math.abs(L.cusps[0] - Math.floor(L.asc / 30) * 30) < 1e-6 : true,
      };
    };
    const withPartner = [false, true].map(synSid => check('synastry', synSid));
    // timing layers decades after birth keep sidereal rings at natal ayanamsa (matching ring cards) and starsFrame aligned with tropical longitudes
    T.S.date = new Date(Date.UTC(2025, 5, 15)); T.S.srYear = 2025;
    const timing = ['transits', 'progressed', 'solararc', 'return', 'lunar'].map(name => {
      T.S.layer = name; const L = T.layer();
      return {
        name, synSid: false,
        nak0Off: Math.abs(((T.sidFrame(0, L) - ay + 540) % 360) - 180),
        sunOff: Math.abs(((T.starsFrame(L)(100) - 100 + 540) % 360) - 180),
        dec0Off: 0, natalAy: Math.abs(L.ay - ay) < 1e-6,
      };
    });
    // must stay last: removes ZEB from CHARTS to verify partnerless Davison and Composite fallback with sidereal on
    T.CHARTS.splice(1); T.S.partnerId = '';
    const partnerless = ['davison', 'composite'].map(name => check(name, true));
    return withPartner.concat(timing, partnerless);
  });
  for (const g of got) {
    expect(g.nak0Off, `${g.name} synSid=${g.synSid} nak0`).toBeLessThan(1e-6);
    expect(g.sunOff, `${g.name} synSid=${g.synSid} sun`).toBeLessThan(1e-6);
    expect(g.dec0Off, `${g.name} synSid=${g.synSid} dec0`).toBeLessThan(0.1);
    expect(('wholeSid' in g) !== ('natalAy' in g), `${g.name} synSid=${g.synSid} mode`).toBe(true);
    if ('wholeSid' in g) expect(g.wholeSid, `${g.name} synSid=${g.synSid} cusps`).toBe(true);
    if ('natalAy' in g) expect(g.natalAy, `${g.name} natalAy`).toBe(true);
  }
});

test('prenatal eclipse walks stay lazy until Positions or Eclipses reads them, cache per chart date, and invalidate on rebuild', async ({ page }) => {
  await openInside(page); await load(page, [ANN]);
  const got = await page.evaluate(() => {
    const real = T.E.prenatalEclipses;
    let calls = 0;
    T.E.prenatalEclipses = d => { calls++; return real(d); };
    try {
      T.buildChartStateFromDate(T.CUR, T.BIRTH.date, false);
      T.S.tab = 'summary'; T.render();
      const afterLoad = calls;
      T.S.tab = 'positions'; T.render();
      const afterPos = calls, posText = document.querySelector('.pane').textContent;
      T.render();
      const afterPosAgain = calls;
      T.buildChartStateFromDate(T.CUR, new Date(T.BIRTH.date.getTime() + 60000), false);
      const afterRebuild = calls;
      T.render();
      const afterPosNewDate = calls;
      T.buildChartStateFromDate(T.CUR, new Date(T.BIRTH.date.getTime() + 120000), false);
      T.S.tab = 'summary'; T.render();
      const beforeEcl = calls;
      T.S.tab = 'yours'; T.S.ysub = 'eclipses'; T.render();
      const afterEcl = calls;
      return { afterLoad, afterPos, afterPosAgain, afterRebuild, afterPosNewDate, beforeEcl, afterEcl, hasSolar: posText.includes('Solar eclipse before birth'), hasLunar: posText.includes('Lunar eclipse before birth') };
    } finally { T.E.prenatalEclipses = real; }
  });
  expect(got.afterLoad, 'not called while on Summary').toBe(0);
  expect(got.afterPos, 'computed once when Positions opens').toBe(1);
  expect(got.afterPosAgain, 'cached across re-renders').toBe(1);
  expect(got.afterRebuild, 'stays lazy on chart rebuild').toBe(1);
  expect(got.afterPosNewDate, 'recomputed after chart date changes').toBe(2);
  expect(got.beforeEcl, 'stays lazy on second rebuild while on Summary').toBe(2);
  expect(got.afterEcl, 'computed once when Eclipses opens').toBe(3);
  expect(got.hasSolar && got.hasLunar, 'both prenatal eclipse rows render').toBe(true);
});

test('every period date is given in the chart\'s own day, in the lead, the bar, the tree and the tables alike', async ({ page }) => {
  await openInside(page); await load(page, [{ ...ANN, date: '2001-07-15', time: '20:30', tz: 'America/Chicago', lat: 41.88, lng: -87.63 }]); // 20:30 in Chicago is already the next day in UTC
  const got = await page.evaluate(() => { const out = {}; T.S.advanced = true; T.S.date = new Date('2026-03-01T12:00:00Z'); T.S.place = 'birth'; for (const g of ['now', 'periods', 'wperiods']) { T.V5.tgroup = g; const h = T.timingPane(T.layer()); out[g] = [h.length > 2000, (h.match(/\d{4}-\d\d-\d\d(\.\.| to )/g) || []).length]; if (g === 'wperiods') { const d = new DOMParser().parseFromString(h, 'text/html'), b = [...d.querySelectorAll('section.box')].find(x => /Firdaria/.test(x.querySelector('h3')?.textContent)); out.lead = b.querySelector('.lead').textContent.match(/: (.*?) to /)[1]; out.first = b.querySelector('tbody td:nth-child(2)').textContent; } } return out; });
  expect(got.now).toEqual([true, 0]); expect(got.periods).toEqual([true, 0]); expect(got.wperiods).toEqual([true, 0]); expect(got.lead).toBe(got.first); expect(got.lead).toMatch(/Jul 15, \d{4}/);
});

test('the synastry table shows every aspect, the first 45 at once, and the natal table says what it leaves out', async ({ page }) => {
  await openInside(page); await load(page, [ANN, ZEB]);
  const got = await page.evaluate(() => { T.S.partnerId = 'b'; T.S.layer = 'synastry'; const L = T.layer(), box = (h, re) => [...new DOMParser().parseFromString(h, 'text/html').querySelectorAll('section.box')].find(x => re.test(x.querySelector('h3')?.textContent)), b = box(T.synastryPane(L), /Exact Cross-Aspects/);
    return { all: b.querySelectorAll('tbody tr').length, folded: b.querySelectorAll('details tbody tr').length, says: b.querySelector('summary').textContent, want: L.aspects.length, natal: (() => { T.S.layer = 'tropical'; return box(T.aspectsPane(T.layer()), /Natal aspects/).textContent; })() }; });
  expect(got.want, 'the invented pair passes the old limit').toBeGreaterThan(45); expect(got.all).toBe(got.want); expect(got.folded).toBe(got.want - 45); expect(got.says).toBe(`${got.want - 45} more, with wider orbs`); expect(got.natal).toContain('Left out: the South Node');
});

test('the note on what the aspect table leaves out stands only where the table really leaves it out', async ({ page }) => {
  await openInside(page); // an invented pair whose composite and Davison tables both list the South Node
  await load(page, [{ ...ANN, date: '1975-06-11', tz: 'UTC', lat: 10, lng: 0 }, { ...ZEB, date: '1985-04-23', tz: 'UTC', lat: 10, lng: 0 }]);
  const got = await page.evaluate(() => { T.S.partnerId = 'b'; T.S.advanced = true; const out = { noted: [], wrong: [], south: [] };
    for (const name of Object.keys(T.LAYERS)) { T.S.layer = name; const L = T.layer(), note = /Left out: the South Node/.test(T.aspectsPane(L)), south = L.aspects.some(a => /snode/.test(`${a.a} ${a.b}`)); if (note) out.noted.push(name); if (south) out.south.push(name); if (note && south) out.wrong.push(name); }
    return out; });
  expect(got.south, 'both of these tables do list the South Node').toEqual(expect.arrayContaining(['composite', 'davison'])); expect(got.noted).toEqual(['tropical', 'sidereal']); expect(got.wrong).toEqual([]);
});

test('without a birth time, the note under the aspect table says that both angles are left out', async ({ page }) => {
  await openInside(page); await load(page, [{ ...ANN, time: null }]);
  const got = await page.evaluate(() => { T.S.layer = 'tropical'; const L = T.layer(); return { note: T.aspectsPane(L), angles: L.aspects.filter(a => ['asc', 'mc'].includes(a.a) || ['asc', 'mc'].includes(a.b)).length }; });
  expect(got.angles).toBe(0); expect(got.note).toContain('the Ascendant and the Midheaven, which need a birth time'); expect(got.note).not.toContain('the angle between the Ascendant');
});

test('the Saturn timeline gives its dates in the same style as the tables', async ({ page }) => {
  await openInside(page); await load(page, [ANN]);
  const h = await page.evaluate(() => T.saturnPane()); expect(h).toMatch(/title="[^"]*: \w{3} \d{1,2}, \d{4} to \w{3} \d{1,2}, \d{4}"/); expect(h).not.toMatch(/\d{4}-\d\d-\d\d/);
});

test('a dasha that departs from its text says so on its own entry, and Revati opens the Kalachakra with Ashwini\'s stars', async ({ page }) => {
  await openInside(page); await load(page, [ANN]);
  const got = await page.evaluate(() => {
    const d = document.createElement('div'), show = h => { d.innerHTML = h; return d.textContent; }, note = k => { T.V5.dxSel = k; d.innerHTML = T.JY_EXTRA.dashas(); const p = [...d.querySelectorAll('p')].find(e => e.querySelector('b')?.textContent === 'About the source.'); return p ? p.textContent.slice('About the source. '.length) : ''; };
    const out = { sudasa: note('sudasa'), karaka: note('karaka'), saptarishi: note('saptarishi'), drig: note('drig') };
    out.ported = ['paryaya', 'brahma', 'ashtakavarga', 'buddhigati', 'tithiyogini', 'yogavimshottari', 'karanachaturashiti', 'rashiyanka', 'chaturvidha', 'rashmi', 'saptarishi'].filter(k => !note(k).includes('Rule known only from the program it was ported from'));
    out.differs = ['narayana', 'lagnakendradi', 'yogardha', 'padanadhamsa', 'shoola', 'niryana', 'sthira', 'navamsha', 'karakakendradi', 'mandooka', 'varnada', 'atmakendradi', 'lagnamsaka', 'panchasvara'].filter(k => note(k).length < 40);
    out.kala = show(T.JY_EXTRA.kalachakra()); T.V5.tgroup = 'periods'; out.chara = show(T.timingPane(T.layer())); return out;
  });
  expect(got.sudasa).toContain('Rao\'s book starts from the sign of the Shri lagna itself'); expect(got.karaka).toContain('twelve years'); expect(got.drig).toBe('');
  expect(got.ported).toEqual([]); expect(got.differs).toEqual([]);
  expect(got.kala).toContain('Purva Bhadrapada, Revati)'); expect(got.chara).toContain('K. N. Rao\'s form leaves that year out'); expect(got.chara).toContain('a lord standing in the sign itself gives way');
});

test('Chara dasha: of the two lords of Scorpio and Aquarius, one standing in the sign gives way to the other', async ({ page }) => {
  await openInside(page); await load(page, [ANN]);
  // the years written out by hand from Brihat Parashara Hora Shastra 46.158-166: Scorpio counts forward, Aquarius backward
  const got = await page.evaluate(() => {
    const rest = { sun: 5, moon: 35, mercury: 125, jupiter: 155, venus: 185 }, years = (sign, at) => { for (const [id, sid] of Object.entries({ ...rest, ...at })) T.NAT[id].sid = sid; const c = T.charaYears(sign); return [c.y, c.lord]; };
    const out = { marsHome: years(7, { mars: 225, snode_true: 260 }), ketuHome: years(7, { mars: 75, snode_true: 225 }), both: years(7, { mars: 225, snode_true: 220 }), away: years(7, { mars: 80, snode_true: 260 }),
      saturnHome: years(10, { saturn: 310, node_true: 100 }), rahuHome: years(10, { saturn: 65, node_true: 310 }), bothAq: years(10, { saturn: 310, node_true: 320 })[0] };
    T.S.coLords = 'classical'; out.classical = years(7, { mars: 225, snode_true: 260 }); return out;
  });
  expect(got).toEqual({ marsHome: [2, 'snode_true'], ketuHome: [7, 'mars'], both: [12, expect.any(String)], away: [7, 'mars'], saturnHome: [7, 'node_true'], rahuHome: [8, 'saturn'], bothAq: 12, classical: [12, 'mars'] });
});
