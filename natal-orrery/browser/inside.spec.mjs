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
  const [year, month] = await page.evaluate(() => { T.CUR.notes = { ...T.CUR.notes, return: 'about the year', lunar: 'about the month' }; T.S.advanced = true; return ['return', 'lunar'].map(k => { T.S.layer = k; return T.chartReading(T.layer()); }); });
  expect(year).toContain('about the year'); expect(year).not.toContain('about the month'); expect(month).toContain('about the month'); expect(month).not.toContain('about the year');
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
