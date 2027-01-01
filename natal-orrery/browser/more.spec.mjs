// The newer panels (lunar arc to Zi Wei Dou Shu): each draws for every kind of chart, what they say agrees with the page's own sky, and nothing gives a birth away.
import { test, expect, openInside, faults, isPhone, EXAMPLE } from './helpers.mjs';
const ANN = { id: 'a', name: 'Ann', date: '1991-01-01', time: '05:07', tz: 'Pacific/Auckland', place: 'Testville, Nowhere', lat: -36.9, lng: 174.8 };
const ZEB = { id: 'b', name: 'Zebulon', date: '1988-03-03', time: '16:41', tz: 'Asia/Tokyo', place: 'Mockton', lat: 35, lng: 139 };
const load = (page, rec) => page.evaluate(p => { T.CHARTS.splice(0, Infinity, p); T.loadChart(p); T.S.advanced = true; T.S.date = new Date(Date.UTC(2026, 11, 28, 17)); }, rec);
const WX = ['wxarc', 'wxconv', 'wxquot', 'wxkin', 'wxbalb', 'wxhuber', 'wxvenus', 'wxdeg', 'wxhelio', 'wxlocal', 'wxport', 'wxtrip', 'wxdoors'], JY = ['bhrigu', 'kakshya', 'badhaka', 'pushkara', 'joined', 'loka', 'avastha', 'curses', 'junction', 'karma', 'pakshi'], WS = ['scrolls', 'solomon', 'goetia', 'ziqpu', 'mandaean', 'ziwei', 'mahabote', 'ninestar'];

test('the newer panels draw, with and without a birth time, near the poles, on the equator, before the birth and in public mode', async ({ page }) => {
  test.setTimeout(180000); await openInside(page); const bad = [];
  for (const [who, rec] of [['timed', ANN], ['other', ZEB], ['untimed', { ...ANN, time: null }], ['polar', { ...ANN, lat: 74 }], ['polar south', { ...ANN, lat: -78 }], ['equator', { ...ANN, lat: 0 }]]) {
    await load(page, rec);
    bad.push(...(await page.evaluate(([WX, JY, WS]) => {
      const out = [], look = (k, f) => { let x; try { x = f().replace(/<[^>]+>/g, ' '); } catch (e) { out.push(`${k}: ${e.message}`); return; } const m = x.match(/NaN|undefined|Invalid|null|Infinity|\[object/); if (m || x.length < 60) out.push(`${k}: ${m ? m[0] : 'too short'}`); };
      const all = t => { WX.forEach(k => look(k + t, T.WX_PANE[k])); JY.forEach(k => look(k + t, T.JY_EXTRA[k])); WS.forEach(k => look(k + t, T.WS_PANE[k])); look('bmclock' + t, T.bmClockPane); };
      all(''); const now = T.S.date;
      for (const id of T.mpIds()) { T.V5.wxPort = id; look('wxport ' + id, T.WX_PANE.wxport); } T.V5.wxPort = 'moon'; T.V5.wxBalb = 'full'; look('wxbalb full', T.WX_PANE.wxbalb); T.V5.wxBalb = 'cut'; T.V5.kakG = 'jupiter'; look('kakshya jupiter', T.JY_EXTRA.kakshya); T.V5.kakG = 'saturn';
      T.S.date = new Date(Date.UTC(1950, 1, 1)); all(' before birth'); T.S.date = now;
      T.S.redact = true; T.clearCache(); WX.forEach(k => { const x = T.WX_PANE[k](); if (/Testville|Mockton|174\.8/.test(x)) out.push(k + ': the birthplace in public mode'); }); if (T.CUR.time != null && !/hidden in public mode/.test(T.WX_PANE.wxlocal())) out.push('wxlocal shows in public mode'); if (/hidden in public mode/.test(T.JY_EXTRA.loka())) out.push('loka is hidden in public mode, though nothing in it places anyone'); T.S.redact = false; T.clearCache();
      return out;
    }, [WX, JY, WS])).map(x => `${who} ${x}`));
  }
  expect(bad).toEqual([]);
});

test('without a birth time the panels built on the angles ask for it, and the others name no angle and no house', async ({ page }) => {
  await openInside(page); await load(page, { ...ANN, time: null });
  const got = await page.evaluate(([WX, JY, WS]) => Object.fromEntries([...WX.map(k => [k, T.WX_PANE[k]]), ...JY.map(k => [k, T.JY_EXTRA[k]]), ...WS.map(k => [k, T.WS_PANE[k]])].map(([k, f]) => [k, f().replace(/<p class="lead">.*?<\/p>/s, '').split('<details')[0].replace(/<[^>]+>/g, ' ')])), [WX, JY, WS]);
  for (const k of ['wxquot', 'wxbalb', 'wxhuber', 'wxlocal', 'wxtrip', 'wxdoors', 'kakshya', 'badhaka', 'loka', 'avastha', 'curses', 'junction', 'karma', 'ziqpu', 'mandaean', 'ziwei']) expect(got[k], k).toContain('needs the birth time');
  for (const k of ['wxarc', 'wxconv', 'wxdeg', 'wxport', 'solomon', 'goetia', 'pushkara']) expect(got[k], k).not.toMatch(/Ascendant|Midheaven|\d(st|nd|rd|th) house/);
});

test('every date they give is right: the arc, the turning angles, the Moon\'s meeting, the Bhrigu Bindu and the Black Moon', async ({ page }) => {
  await openInside(page); await load(page, ANN);
  const got = await page.evaluate(() => {
    const E = T.E, N = T.NAT, Y = 864e5 * E.YEAR, b = +T.BIRTH.date, day = t => new Date(b + (t - b) / E.YEAR), when = html => [...html.matchAll(/data-when="(\d+)"[\s\S]*?<\/td><td>([\s\S]*?)<\/td>/g)].map(m => [+m[1], m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()]), A = { '☌': 0, '□': 90, '△': 120, '☍': 180 }, id = n => Object.keys(N).find(k => N[k].name === n), worst = {}, n = {};
    const note = (k, off) => { worst[k] = Math.max(worst[k] || 0, off); n[k] = (n[k] || 0) + 1; }, moon = d => E.bodyEcl('Moon', d).lon;
    for (const [t, x] of when(T.WX_PANE.wxarc())) { const m = x.match(/^(.*?) ([☌□△☍]) \w+ (.*)$/); if (!m) continue; note('arc', Math.abs(E.sep(N[id(m[1])].trop + moon(day(t)) - N.moon.trop, N[id(m[3])].trop) - A[m[2]])); }
    for (const [t, x] of when(T.WX_PANE.wxquot())) { const m = x.match(/^(.*?) ([☌☍]) \w+ (.*)$/), c = E.houseCusps(E.time(day(t)), T.BIRTH.lat, T.BIRTH.lng, 'placidus'); note('angles', Math.abs(E.sep(c[id(m[1]) === 'asc' ? 0 : 9], N[id(m[3])].trop) - A[m[2]])); }
    for (const [t] of when(T.WX_PANE.wxkin())) note('moon', E.sep(moon(new Date(t)), moon(day(t))));
    const x = T.XC.bhrigu(N.node_true.sid, N.moon.sid), nm = { Jupiter: 1, Saturn: 1, Uranus: 1, Neptune: 1, Pluto: 1 }; for (const m of T.JY_EXTRA.bhrigu().matchAll(/data-when="(\d+)"[\s\S]*?<strong>(\w+)[^<]*<\/strong><\/td><td>(on it|opposite)/g)) if (nm[m[2]]) note('bindu', Math.abs(E.sep(E.bodyEcl(m[2], new Date(+m[1])).lon - E.lahiri(E.time(new Date(+m[1]))), x) - (m[3] === 'opposite' ? 180 : 0)));
    for (const [t, w] of when(T.bmClockPane())) note('lilith', Math.abs(E.sep(E.meanLilith(E.time(new Date(t))), N.lilith_mean.trop) - (/opposite/.test(w) ? 180 : 0)));
    return { worst, n };
  });
  for (const k of ['arc', 'angles', 'moon', 'bindu', 'lilith']) { expect(got.n[k], k).toBeGreaterThan(1); expect(got.worst[k], k).toBeLessThan(k === 'angles' ? 0.05 : 0.001); }
});

test('what the notes say of an uncertain birth time is so, and the arc table keeps to the aspects of its dates', async ({ page }) => {
  await openInside(page); const at = async time => { await load(page, { ...ANN, time }); return page.evaluate(() => { const rows = h => [...h.matchAll(/data-when="(\d+)"[\s\S]*?<\/td><td>([\s\S]*?)<\/td>/g)].map(m => [+m[1], m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()]); const arc = T.WX_PANE.wxarc(); return { arc: rows(arc), clock: rows(T.bmClockPane()), sextile: /sextile/.test(arc), note: arc + T.bmClockPane(), angles: /Ascendant|Midheaven/.test(T.bmClockPane().split('cast for')[1].split('</table>')[0]) }; }); };
  const off = (A, B, pick) => Math.max(0, ...A.filter(([, x]) => pick(x)).map(([t, x]) => { const same = B.filter(([u, y]) => y === x).map(([u]) => Math.abs(u - t)); return same.length ? Math.min(...same) / 864e5 : 0; })), moon = x => /(^| )Moon/.test(x.replace(/Black Moon/g, '')), plain = x => !moon(x) && !/Ascendant|Midheaven/.test(x);
  const a = await at('12:00'), b = await at('13:00'), c = await at('00:00'), d = await at('23:59'), none = await at(null);
  expect(off(a.arc, b.arc, plain)).toBeLessThan(7); expect(off(a.arc, b.arc, moon)).toBeGreaterThan(10); expect(off(a.arc, b.arc, moon)).toBeLessThan(25);
  for (const x of [c, d]) { expect(off(a.arc, x.arc, plain)).toBeLessThan(80); expect(off(a.clock, x.clock, () => true)).toBeGreaterThan(0.45); expect(off(a.clock, x.clock, () => true)).toBeLessThan(0.55); }
  expect(a.sextile).toBe(false); expect(a.angles).toBe(true); expect(none.angles).toBe(false); expect(none.note).toContain('off by half a day'); expect(none.note).toContain('off by two months or a little more');
});

test('"Show on wheel" in a table stays on one line in the old tabs too', async ({ page }) => {
  await openInside(page); await load(page, ANN);
  for (const id of ['western:wxdates', 'western:wxarc', 'jyotish:kakshya', 'western:wxkin']) { await page.evaluate(id => { T.pinOpen(id); T.render(); }, id); const h = await page.locator('td .chip[data-when]').evaluateAll(l => Math.max(...l.map(e => e.offsetHeight))); expect(h, id).toBeGreaterThan(0); expect(h, id).toBeLessThan(48); }
});

test('what a table says by colour or weight it also says by shape and markup', async ({ page }) => {
  await openInside(page); await load(page, ANN);
  await page.evaluate(() => { T.pinOpen('western:wxdates'); T.render(); });
  const months = page.locator('.pane th[scope=rowgroup]'); expect(await months.count()).toBeGreaterThan(0);
  await expect(months.first()).toHaveText(/^[A-Z][a-z]+ \d{4}$/);
  expect(await months.evaluateAll(l => l.every(h => h.closest('tbody').querySelector('tr') === h.parentElement)), 'each month heads its own group of rows').toBe(true);
  await page.evaluate(() => { T.pinOpen('jyotish:kakshya'); T.render(); });
  const now = page.locator('.pane tr.cur > td:first-child'); expect(await now.count()).toBeGreaterThan(0);
  for (const theme of ['light', 'dark']) { await page.evaluate(t => { document.documentElement.dataset.theme = t; }, theme); expect(await now.first().evaluate(e => getComputedStyle(e).boxShadow), theme).toContain('inset'); }
  await page.emulateMedia({ forcedColors: 'active' }); expect(await now.first().evaluate(e => getComputedStyle(e).borderLeftWidth), 'a border where shadows and tints are dropped').toBe('4px'); await page.emulateMedia({ forcedColors: 'none' });
  await page.evaluate(() => { T.pinOpen('western:wxdates'); T.render(); });
  expect(await page.locator('.pane .jyguess h5.jyh').count(), 'the headings inside a Method note are headings').toBeGreaterThan(0);
  await expect(page.locator('.pane .jyguess [role=note]').first()).not.toContainText('undefined');
  await page.evaluate(() => { T.V5.yAll = true; T.pinOpen('jyotish:yogas'); T.render(); });
  expect(await page.locator('.pane th[scope=rowgroup]').count(), 'each group of yogas has a heading of its own').toBeGreaterThan(1);
  expect(await page.locator('.pane th[scope=rowgroup]').evaluateAll(l => l.every(h => h.closest('tbody').querySelector('tr') === h.parentElement)), 'each group of yogas is headed by its own row').toBe(true);
});

test('a portrait is the first time after birth that the Sun reaches the point, for every point and birth', async ({ page }) => {
  await openInside(page); const bad = [];
  for (let i = 0; i < 24; i++) { const date = new Date(Date.UTC(1950 + Math.floor(i * 2.6), (i * 7) % 12, 1 + (i * 11) % 27)).toISOString().slice(0, 10); await load(page, { ...ANN, date, time: i % 4 ? '12:00' : null });
    bad.push(...await page.evaluate(() => T.mpIds().flatMap(id => { const d = T.mpSun(T.NAT[id].trop), days = (d - T.BIRTH.date) / 864e5, off = T.E.sep(T.E.A.SunPosition(d).elon, T.NAT[id].trop), x = []; if (days < 0 || days > 366) x.push(`${T.CUR.date} ${id}: ${days} days`); if (off > 0.001) x.push(`${T.CUR.date} ${id}: off by ${off}`); return x; }))); }
  expect(bad).toEqual([]);
});

test('the lords of the light are two parts of life and a helper, and After death lists as many places as it says', async ({ page }) => {
  await openInside(page); await load(page, ANN); const [trip, doors] = await page.evaluate(() => [T.WX_PANE.wxtrip(), T.WX_PANE.wxdoors()]);
  for (const t of ['The earlier part', 'The later part', 'All through']) expect(trip).toContain(t); expect(trip).not.toMatch(/has the end/);
  expect(doors).toContain('tied four places'); expect(doors.split('<h4>The two doors')[0].match(/<strong>\d(st|nd|rd|th)<\/strong>/g)).toHaveLength(4);
});

test('a point on the horizon is said to be, From the Sun has no wheel button, and a portrait does not list the point against itself', async ({ page }) => {
  await openInside(page);
  let level = false; // the Sun rises in Auckland that morning some minutes after six
  for (let m = 45; m < 100 && !level; m++) { await load(page, { ...ANN, time: `0${5 + Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}` }); level = await page.evaluate(() => /<strong>Sun<\/strong>[\s\S]*?on the horizon[\s\S]*?<\/tr>/.test((T.WX_PANE.wxlocal().match(/<tr[\s\S]*?<\/tr>/g) || []).find(r => r.includes('<strong>Sun</strong>')) || '')); }
  expect(level, 'the Sun on the horizon').toBe(true);
  await load(page, ANN);
  expect(await page.evaluate(() => T.WX_PANE.wxhelio())).not.toContain('data-wheel');
  expect(await page.evaluate(() => T.mpIds().filter(id => { T.V5.wxPort = id; const el = document.createElement('div'); el.innerHTML = T.WX_PANE.wxport(); const row = [...el.querySelectorAll('tr')].find(r => r.children[0].textContent.trim() === 'Sun'), name = el.querySelector('p strong'); return row && name && row.children[2].textContent.includes(name.textContent); }))).toEqual([]);
});

test('without a birth time the Bhrigu Bindu dates are all "about", with the year only for the three slowest', async ({ page }) => {
  await openInside(page); await load(page, { ...ANN, time: null });
  const rows = await page.evaluate(() => { const el = document.createElement('div'); el.innerHTML = T.JY_EXTRA.bhrigu(); return [...el.querySelectorAll('tr')].filter(r => r.querySelector('[data-when]')).map(r => [r.children[1].textContent.trim(), r.children[0].childNodes[0].textContent.trim(), r.querySelector('[data-when]').getAttribute('aria-label')]); });
  const slow = rows.filter(r => /^(Uranus|Neptune|Pluto)/.test(r[0]));
  expect(slow.length).toBeGreaterThan(0); expect(rows.length).toBeGreaterThan(slow.length);
  for (const [, when] of rows) expect(when).toMatch(/^about /);
  for (const [who, when, label] of slow) { expect(when, who).toMatch(/^about \d{4}$/); expect(label, who).toBe(`Show on wheel: ${when}`); }
  for (const [who, when] of rows.filter(r => !/^(Uranus|Neptune|Pluto)/.test(r[0]))) expect(when, who).not.toMatch(/^about \d{4}$/);
});

test('a lord of the 12th that points both ways is said to, up first and "Against that"', async ({ page }) => {
  await openInside(page);
  let text = '';
  for (let i = 0; i < 40 && !text.includes('Against that'); i++) { await load(page, { ...ANN, tz: 'UTC', lat: 40, lng: 10, date: new Date(Date.UTC(1970, 0, 1 + i * 397)).toISOString().slice(0, 10) }); text = await page.evaluate(() => { const el = document.createElement('div'); el.innerHTML = T.JY_EXTRA.loka(); return el.textContent; }); }
  expect(text).toMatch(/It points upward, toward the higher worlds, because [^.]+\. Against that, [^.]+\./);
});

// Places, directions and moments worked out with Swiss Ephemeris (Moshier) for the made-up chart ANN, born by night, and for the same day at noon.
test('the Western panels give the values worked out for one made-up chart', async ({ page }) => {
  await openInside(page); const look = async (time, extra) => { await load(page, { ...ANN, time }); return page.evaluate(extra => { T.S.redact = !!extra; T.clearCache(); const el = document.createElement('div'), rows = h => { el.innerHTML = h; return Object.fromEntries([...el.querySelectorAll('tr')].map(r => [...r.children].map(c => { c.querySelectorAll('br').forEach(b => b.replaceWith(' ')); return c.textContent.replace(/\s+/g, ' ').trim(); })).filter(c => c.length > 1).map(c => [c[0], c.slice(1)])); }, o = {}; for (const k of ['wxdeg', 'wxhelio', 'wxlocal', 'wxtrip', 'wxdoors', 'wxport']) { T.V5.wxPort = 'moon'; const h = T.WX_PANE[k](); o[k] = rows(h); o[k + 'Text'] = (el.innerHTML = h, el.textContent); } T.S.redact = false; T.clearCache(); return o; }, extra); };
  const S = ['Ari', 'Tau', 'Gem', 'Can', 'Leo', 'Vir', 'Lib', 'Sco', 'Sag', 'Cap', 'Aqu', 'Pis'], lon = t => { const [, d, m, s] = t.match(/(\d+)°(\d+)′? ?(\w{3})/); return S.indexOf(s) * 30 + +d + m / 60; }, find = (o, k) => o[Object.keys(o).find(x => x.startsWith(k))];
  const a = await look('05:07'), noon = await look('12:00'), none = await look(null), pub = await look('05:07', true);
  for (const [k, l] of [['Mercury', 135.653], ['Venus', 314.240], ['Earth', 99.726], ['Mars', 82.817], ['Saturn', 297.178], ['Pluto', 228.076]]) expect(Math.abs(lon(a.wxhelio[k][0]) - l), 'from the Sun: ' + k).toBeLessThan(0.04);
  for (const [k, az, face] of [['Sun', 129.36, 'southeast'], ['Moon', 309.65, 'northwest'], ['Pluto', 83.33, 'east'], ['Mars', 281.69, 'west-northwest'], ['Jupiter', 335.61, 'north-northwest']]) { expect(Math.abs(parseFloat(a.wxlocal[k][1]) - az), 'direction: ' + k).toBeLessThan(0.11); expect(a.wxlocal[k][0]).toBe(face); }
  expect(a.wxlocal.Sun[2]).toBe('10° below the horizon'); expect(a.wxlocal.Jupiter[2]).toBe('32° above the horizon');
  for (const [k, tw, own, sab] of [['Sun', 26.647, 'Mars', 'Capricorn 10'], ['Moon', 189.217, 'Saturn', 'Cancer 9'], ['Jupiter', 264.168, 'Jupiter', 'Leo 13'], ['Saturn', 217.497, 'Venus', 'Capricorn 26']]) { const r = find(a.wxdeg, k + ' '); expect(Math.abs(lon(r[0]) - tw), 'twelfth-part: ' + k).toBeLessThan(0.1); expect(r[1]).toBe(own); expect(r[2]).toBe(sab); }
  expect(Object.values(a.wxtrip).map(r => r[0]).slice(-3)).toEqual(['Mars', 'Venus', 'Moon']); expect(Object.values(noon.wxtrip).map(r => r[0]).slice(-3)).toEqual(['Venus', 'Moon', 'Mars']);
  expect(Object.keys(a.wxdoors).filter(k => /^\d/.test(k))).toEqual(['2nd Capricorn', '4th Pisces', '7th Gemini', '8th Cancer']); expect(a.wxdoors.Cancer[0]).toContain('coming down'); expect(a.wxdoors.Cancer[1]).toBe('8th'); expect(a.wxdoors.Cancer[2]).toContain('Moon'); expect(a.wxdoors.Capricorn[0]).toContain('going up'); expect(a.wxdoors.Capricorn[1]).toBe('2nd'); expect(a.wxdoors.Capricorn[2]).toContain('Saturn');
  expect(Math.abs(lon(find(a.wxport, 'Ascendant')[0]) - 19.846)).toBeLessThan(0.35); expect(a.wxportText).toMatch(/1991, \d+:\d\d/);
  expect(find(pub.wxport, 'Ascendant')).toBeUndefined(); expect(find(pub.wxport, 'Midheaven')).toBeUndefined(); expect(pub.wxportText).not.toMatch(/\d:\d\d/);
  expect(find(none.wxdeg, 'Moon')).toBeUndefined(); expect(none.wxdegText).toMatch(/Saturn owns the most degrees here, 4 of them/);
  // every tied planet is named, over a run of days
  const ties = await page.evaluate(() => { const bad = [], el = document.createElement('div'); let tied = 0; for (let i = 0; i < 40; i++) { const p = { ...T.CUR, id: 't' + i, date: new Date(Date.UTC(1970, 0, 1 + i * 397)).toISOString().slice(0, 10), time: '05:07' }; T.CHARTS.splice(0, Infinity, p); T.loadChart(p); el.innerHTML = T.WX_PANE.wxdeg(); const n = {}; el.querySelectorAll('tr').forEach(r => { const c = r.children[2]; if (c && c.tagName === 'TD') n[c.textContent] = (n[c.textContent] || 0) + 1; }); const m = Math.max(...Object.values(n)), who = Object.keys(n).filter(k => n[k] === m), say = [...el.querySelectorAll('p')].find(x => /most degrees/.test(x.textContent)).textContent; if (who.length > 1) tied++; for (const k of who) if (!say.includes(`${k} has those of`)) bad.push(p.date + ': ' + k); } return { bad, tied }; });
  expect(ties.bad).toEqual([]); expect(ties.tied).toBeGreaterThan(3);
});

// The places, sunrises and star times are from Swiss Ephemeris (Moshier) for the made-up chart ANN, and the counts are done by hand from them.
test('the World panels give the values worked out for one made-up chart, and say what an unknown birth time leaves open', async ({ page }) => {
  await openInside(page); const look = async rec => { await load(page, rec); return page.evaluate(() => { const el = document.createElement('div'), o = {}, txt = e => e.textContent.replace(/\s+/g, ' ').trim(); for (const k of ['scrolls', 'solomon', 'goetia', 'ziqpu', 'mandaean']) { el.innerHTML = T.WS_PANE[k](); el.querySelectorAll('details').forEach(d => d.remove()); el.querySelectorAll('br').forEach(b => b.replaceWith(' ')); o[k] = { all: txt(el), rows: [...el.querySelectorAll('tr')].map(r => [...r.children].map(txt)) }; } return o; }); };
  const a = await look(ANN), none = await look({ ...ANN, time: null }), row = (o, k, q) => o[k].rows.find(r => r[0].startsWith(q));
  // rising 25.69° Sagittarius by the tropics, 1.96° by Lahiri; 15 Tevet, a month that opens in Aquarius
  expect(row(a, 'scrolls', 'Tropical').slice(1)).toEqual(['Sagittarius', '7 of 9 in the house of light 1 of 9 in the pit of darkness 1 of 9 on the horizon: the 8th part, 71% risen']); expect(row(a, 'scrolls', 'Sidereal').slice(1)).toEqual(['Sagittarius', '0 of 9 in the house of light 8 of 9 in the pit of darkness 1 of 9 on the horizon: the 1st part, 59% risen']);
  expect(a.scrolls.all).toMatch(/Born on 15 Tevet 5751\. By the scroll the Moon is in Leo on that day\. By the sky \(tropical\) she was in Cancer/);
  // the Sun in the 28th decan, the Moon in the 10th; born by night
  expect(row(a, 'solomon', 'Sun')[1]).toBe('Harpax'); expect(row(a, 'solomon', 'Moon')[1]).toBe('Metathiax'); expect(row(a, 'goetia', 'Sun')[1]).toMatch(/^Haures no\. 64, duke/); expect(row(a, 'goetia', 'Sun')[2]).toMatch(/^Berith no\. 28, duke/); expect(row(a, 'goetia', 'Moon')[1]).toMatch(/^Bifrons no\. 46, earl/);
  expect(a.ziqpu.all).toContain('Closest to its highest point: the chest of the Lion (Regulus), 18 minutes after'); expect(a.ziqpu.rows.slice(1).map(r => r[1])).toContain('Izar'); expect(row(a, 'ziqpu', 'ŠU.PA')[2]).toBe('3 h 49 min to go'); expect(row(a, 'ziqpu', 'the tail of the Lion')[2]).toBe('1 h 23 min to go');
  // before dawn, so the day is still Monday 31 December, the 10th of Sartana, in its 23rd hour
  for (const w of ['10 Sartana', 'Sin (Moon)', 'the 23rd from dawn, of Kiwan (Saturn)', 'Silmia (Gemini)']) expect(a.mandaean.all).toContain(w); expect(a.mandaean.all).toMatch(/Number ?3/);
  for (const k of ['scrolls', 'solomon', 'goetia']) { expect(none[k].all).toContain('Without a birth time'); expect(a[k].all).not.toContain('Without a birth time'); } expect(none.scrolls.all).toContain('Born after sunset, it would be 16 Tevet 5751'); expect(none.solomon.all).toMatch(/Moon.* moved from one decan into the next/); expect(a.solomon.all).toContain('Not a health reading');
});

test('Zi Wei: the ten-year periods wait for the choice, which Da Yun shares, and man and woman run opposite ways', async ({ page }) => {
  await openInside(page); await load(page, ZEB);
  const got = await page.evaluate(() => { const ages = () => [...T.WS_PANE.ziwei().matchAll(/<td>(\d+) to \d+(?: <span[^>]*>now<\/span>)?<\/td>/g)].map(m => +m[1]), set = g => localStorage.setItem('natal-orrery.bzsex', JSON.stringify({ [T.CUR.id]: { g } })); const none = ages(); set('woman'); const w = ages(); set('man'); const m = ages(); return { none, w, m }; });
  expect(got.none).toEqual([]); expect(got.w).toHaveLength(12); expect(got.m[0]).toBe(got.w[0]); expect(got.m[1]).toBe(got.w[11]); expect(got.m[11]).toBe(got.w[1]);
});

test('Zi Wei names what is missing in each state: no choice, the "other" prompt, and a chosen side', async ({ page }) => {
  await openInside(page); await load(page, ZEB);
  const words = g => page.evaluate(g => { if (g) localStorage.setItem('natal-orrery.bzsex', JSON.stringify({ [T.CUR.id]: { g } })); else localStorage.removeItem('natal-orrery.bzsex'); T.clearCache(); return T.WS_PANE.ziwei().replace(/<[^>]+>/g, ' '); }, g);
  expect(await words(null)).toContain('Choose a woman or a man above to see the ages of the ten-year periods.');
  const other = await words('other');
  expect(other).toContain('choose above or set the direction in Da Yun.');
  expect(other).not.toContain('Choose a woman or a man above to see');
  expect(await words('woman')).not.toContain('set the direction in Da Yun');
});

test('a dasha description of two movements reads as two paragraphs, in Moola and in the others', async ({ page }) => {
  await openInside(page); await load(page, ANN);
  const pane = sel => page.evaluate(sel => { T.V5.dxSel = sel; return T.dashasPane(); }, sel);
  const leads = html => (html.match(/<p class="lead">/g) || []).length;
  const moola = await pane('moola');
  expect(leads(moola), 'Moola opens with two paragraphs').toBe(2);
  expect(moola).toContain('Years come from the Vimshottari years');
  expect(leads(await pane('narayana'))).toBe(2); expect(leads(await pane('varshanarayana'))).toBe(2);
  expect(leads(await pane('shoola')), 'a one-movement description stays one paragraph').toBe(1);
  for (const sel of ['moola', 'narayana', 'drig', 'brahma', 'lagnakendradi', 'naisargika', 'karaka', 'atmakendradi', 'kaala', 'buddhigati', 'ashtakavarga', 'tithiashtottari', 'varshanarayana']) expect((await pane(sel)).includes('¶'), `${sel}: the mark never reaches the page`).toBe(false);
  expect((await pane('now')).includes('¶'), 'the list of all dashas: the mark never reaches the page').toBe(false);
});

test('the lens names the devis in the newer Vedic panels, and the classical lens does not', async ({ page }) => {
  await openInside(page); await load(page, ANN);
  const got = await page.evaluate(() => { const all = () => ['badhaka', 'joined', 'loka'].map(k => T.JY_EXTRA[k]()).join(''); T.S.shakta = true; const a = all(); T.S.shakta = false; const b = all(); T.S.shakta = true; return [/Tara|Kali|Kamala/.test(a), /Tara|Kali|Kamala/.test(b)]; });
  expect(got).toEqual([true, false]);
});

// Places worked out with Swiss Ephemeris (Moshier, Lahiri) for the made-up chart ANN at three times of the same morning, and the verses followed by hand from them.
test('the Vedic panels give the values worked out for one made-up chart', async ({ page }) => {
  await openInside(page); const look = async (time, node = 'true') => { await load(page, { ...ANN, time }); return page.evaluate(node => { T.S.shakta = false; T.setNode(node); T.clearCache(); const el = document.createElement('div'), o = {}; for (const k of ['bhrigu', 'badhaka', 'pushkara', 'joined', 'loka']) { el.innerHTML = T.JY_EXTRA[k](); el.querySelectorAll('br').forEach(b => b.replaceWith(' ')); const txt = e => e.textContent.replace(/\s+/g, ' ').trim(); o[k] = { all: txt(el), kv: Object.fromEntries([...el.querySelectorAll('.kv > div')].map(d => [txt(d.children[0]), txt(d.children[1])])), rows: [...el.querySelectorAll('tr')].map(r => [...r.children].map(txt)) }; } T.setNode('true'); return o; }, node); };
  const S = ['Ari', 'Tau', 'Gem', 'Can', 'Leo', 'Vir', 'Lib', 'Sco', 'Sag', 'Cap', 'Aqu', 'Pis'], lon = t => { const [, d, m, s] = t.match(/(\d+)°(\d+)′? ?(\w{3})/); return S.indexOf(s) * 30 + +d + m / 60; }, from = (o, q) => o.loka.rows.find(r => r[0] === q)[1];
  const a = await look('05:07'), b = await look('09:00'), c = await look('04:00'), leo = await look('23:45'), mean = await look('05:07', 'mean'), none = await look(null);
  expect(Math.abs(lon(a.bhrigu.kv['Bhrigu Bindu']) - 354.426)).toBeLessThan(0.03); expect(a.bhrigu.kv.House).toBe('4th'); expect(Math.abs(lon(b.bhrigu.kv['Bhrigu Bindu']) - 355.648)).toBeLessThan(0.03); expect(Math.abs(lon(mean.bhrigu.kv['Bhrigu Bindu']) - 354.974)).toBeLessThan(0.03); expect(mean.bhrigu.all).toContain('the mean node');
  expect(a.badhaka.kv['The house']).toBe('7th, Gemini'); expect(a.badhaka.kv['Its lord']).toMatch(/Mercury.*Sagittarius, the 1st house/); expect(a.badhaka.kv['Planets in it']).toContain('Moon'); expect(b.badhaka.kv['The house']).toBe('11th, Scorpio'); expect(b.badhaka.kv['Planets in it']).toBe('none');
  const fed = o => o.pushkara.rows.filter(r => /nourishing/.test(r[2])).map(r => r[0].split(' ')[0] + (/ninth/.test(r[2]) ? ' ninth' : '') + (/degree/.test(r[2]) ? ' degree' : '')); expect(fed(a)).toEqual(['Neptune ninth degree', 'Pluto ninth']); expect(fed(b)).toEqual(['Moon ninth', 'Neptune ninth degree', 'Pluto ninth']); expect(fed(none).join()).not.toContain('Moon'); expect(none.pushkara.all).toContain('she is left out');
  expect(a.joined.all).toMatch(/Jupiter for the self, or life itself, in Cancer/); expect(a.joined.rows.filter(r => /^South Node/.test(r[0])).map(r => r[1])).toEqual(['in the same sign', 'opposite', 'opposite']); expect(a.joined.rows.filter(r => /Saturn/.test(r[0])).map(r => r[1])).toEqual(['opposite', 'in the same sign']);
  // the lights are in the drekkanas of Mars and Venus; the Moon, Mars and Jupiter hold the 6th, 7th and 8th at 05:07, the Moon and Jupiter at 09:00
  expect(from(a, 'Came from')).toMatch(/^Pitriloka/); expect(from(b, 'Came from')).toMatch(/^Tiryagloka/); for (const o of [a, b]) expect(from(o, 'Goes to')).toMatch(/^Devaloka/); expect(a.loka.rows.find(r => r[0] === 'Goes to')[2]).toMatch(/Moon.*Mars.*Jupiter.* in the 6th, 7th or 8th/);
  expect(a.loka.all).toMatch(/The lord of the 12th is Mars.*, in Taurus/); expect(a.loka.all).toContain('No planet is tied to the 12th'); expect(b.loka.all).toMatch(/The lord of the 12th is Jupiter.*, in Cancer\. It points upward, toward the higher worlds, because it is exalted/);
  const at = o => Object.fromEntries(o.loka.rows.filter(r => /12th/.test(r[1]) && r.length === 3 && !/^(Came|Goes)/.test(r[0])).map(r => [r[0].split(' ')[0], r[2]])); expect(at(b)).toMatchObject({ Sun: expect.stringMatching(/^Kailasa/), Mercury: expect.stringMatching(/^Vaikuntha/), Ketu: expect.stringMatching(/^Naraka/) }); expect(Object.keys(at(b))).toHaveLength(3);
  expect(a.loka.all).toContain('is exalted in the 8th'); expect(b.loka.all).toContain('is exalted in the 7th'); expect(c.loka.all).not.toContain('gives that as release'); expect(leo.loka.all).toContain('Ketu is in the 12th, with Jupiter beside him'); for (const o of [a, b, c]) expect(o.loka.all).not.toContain('a mark of moksha');
  // without a birth time: the warning stands above the table, outside the closed note, and what it says of the dates is so
  const warn = async (time, date = ANN.date) => { await load(page, { ...ANN, date, time }); return page.evaluate(() => ['bhrigu', 'pushkara', 'joined'].map(k => { const el = document.createElement('div'); el.innerHTML = T.JY_EXTRA[k](); el.querySelectorAll('details').forEach(d => d.remove()); return el.textContent.includes('Without a birth time'); })); };
  expect(await warn(null)).toEqual([true, true, false]); expect(await warn(null, '1991-01-02')).toEqual([true, true, true]); expect(await warn('05:07')).toEqual([false, false, false]);
  const early = await look('00:00'), late = await look('23:59'), noon = await look('12:00'), sat = x => x.bhrigu.rows.filter(r => r[1] === 'Saturn' && r[2] === 'on it').map(r => Date.parse(r[0].replace(/ Show.*/, '')) / 864e5), off = x => Math.min(...sat(x).flatMap(t => sat(noon).map(u => Math.abs(t - u)))); for (const x of [early, late]) { expect(off(x)).toBeGreaterThan(20); expect(off(x)).toBeLessThan(300); }
  for (const x of [early, late]) expect(Math.abs((lon(x.bhrigu.kv['Bhrigu Bindu']) - lon(noon.bhrigu.kv['Bhrigu Bindu']) + 540) % 360 - 180)).toBeLessThan(3.9); expect(none.bhrigu.kv.House).toBeUndefined(); expect(none.bhrigu.kv['Within 6° at birth']).not.toMatch(/(^|, )Moon/);
});

test('a node alone in the 6th to 8th is not called nobody, and a sign changed on an untimed birth day is named', async ({ page }) => {
  await openInside(page); const read = async (rec, k) => { await load(page, rec); return page.evaluate(k => { const el = document.createElement('div'); el.innerHTML = T.JY_EXTRA[k](); el.querySelectorAll('details').forEach(d => d.remove()); return el.textContent; }, k); };
  const made = { ...ANN, tz: 'UTC', lat: 40, lng: 10 };
  expect(await read({ ...made, date: '1950-01-01', time: '00:00' }, 'loka')).toContain('none of the seven planets in the 6th, 7th or 8th');
  expect(await read({ ...made, date: '1950-08-19', time: null }, 'joined')).toMatch(/Mercury.* changed sign on the birth day/);
  expect(await read({ ...made, date: '1950-01-22', time: '11:31' }, 'loka')).toContain('the only one of the seven planets there');
  expect(await read({ ...made, date: '1950-01-01', time: null }, 'pushkara')).toMatch(/Mercury.* moved into or out of a nourishing part/);
});

test.describe('in the four places', () => {
  test.use({ navMode: 'places' });
  test('every newer panel has its row in Chart or Timing, fits the screen with the wheel shown and hidden, and keeps its buttons on one line', async ({ page }) => {
    test.setTimeout(120000); await openInside(page); await page.locator('#impfile').setInputFiles(EXAMPLE); await expect(page.locator('.msgbar')).toContainText('Imported'); const bad = [], phone = isPhone(page);
    const timing = ['wxarc', 'wxconv', 'wxquot', 'wxkin', 'wxbalb', 'wxhuber', 'wxvenus', 'kakshya', 'pakshi', 'bmclock'], all = [...WX.map(k => 'western:' + k), ...JY.map(k => 'jyotish:' + k), ...WS.map(k => 'world:' + k), 'yours:bmclock'];
    for (const id of all) for (const away of phone ? [false] : [false, true]) {
      await page.evaluate(([id, away]) => { T.S.advanced = true; T.pinOpen(id); T.render(); const b = document.querySelector('[data-wheelaway]'); if (away && b) b.click(); }, [id, away]); await page.waitForTimeout(30);
      const got = await page.evaluate(() => { const on = document.querySelector('[data-quarter][aria-current]'); return { place: on && on.dataset.quarter, tall: [...document.querySelectorAll('.pane td .chip')].filter(e => e.offsetHeight > 48).length, wide: [...document.querySelectorAll('.pane *')].filter(e => ['auto', 'scroll'].includes(getComputedStyle(e).overflowX) && e.scrollWidth > e.clientWidth + 1).length }; });
      const want = timing.includes(id.split(':')[1]) ? 'timing' : 'chart'; if (got.place !== want) bad.push(`${id}: in ${got.place}`); if (got.tall) bad.push(`${id}: ${got.tall} tall buttons`); if (got.wide && page.viewportSize().width >= 390) bad.push(`${id}: a table runs off`);
      bad.push(...(await faults(page)).map(f => `${id}${away ? ', wheel hidden' : ''}: ${f}`));
    }
    expect(bad).toEqual([]);
  });
});

test('what a reader must not miss stands outside the closed note', async ({ page }) => {
  await openInside(page); const open = async (time, keys) => { await load(page, { ...ANN, time }); return page.evaluate(keys => keys.map(k => { const el = document.createElement('div'); el.innerHTML = T.WX_PANE[k](); el.querySelectorAll('details').forEach(d => d.remove()); return el.textContent; }), keys); };
  const [deg, port] = await open(null, ['wxdeg', 'wxport']); expect(deg).toContain('Without a birth time'); expect(port).toContain('Without a birth time');
  const [deg2, port2, doors, sun] = await open('05:07', ['wxdeg', 'wxport', 'wxdoors', 'wxhelio']); expect(deg2 + port2).not.toContain('Without a birth time');
  expect(doors).toContain('None of this says when anyone dies'); expect(sun).toContain('Aspects within 3°'); expect(sun).not.toContain('Angles');
});

test('Zi Wei keeps a set direction only while Da Yun does, and counts age by the Chinese year', async ({ page }) => {
  await openInside(page); await load(page, ANN);
  const got = await page.evaluate(() => {
    const ages = g => { localStorage.setItem('natal-orrery.bzsex', JSON.stringify({ a: g })); T.clearCache(); return [...T.WS_PANE.ziwei().matchAll(/<td>(\d+ to \d+)/g)].map(m => m[1]).join(); };
    const fwd = ages({ g: 'other', dir: 'fwd' }), back = ages({ g: 'other', dir: 'back' });
    const woman = ages({ g: 'woman', dir: '' }), kept = ages({ g: 'woman', dir: 'fwd' }), kept2 = ages({ g: 'woman', dir: 'back' });
    ages({ g: 'man', dir: '' }); T.S.date = new Date(Date.UTC(2031, 11, 28, 12)); T.clearCache();
    const now = T.WS_PANE.ziwei().match(/<td>(\d+) to (\d+) <span[^>]*>now</);
    T.S.date = new Date(Date.UTC(2032, 2, 1, 12)); T.clearCache();
    const later = T.WS_PANE.ziwei().match(/<td>(\d+) to (\d+) <span[^>]*>now</);
    return { fwd, back, woman, later: later && later.slice(1).map(Number), kept, kept2, now: now && now.slice(1).map(Number) };
  });
  expect(got.fwd).not.toBe(got.back); expect(got.later[0]).toBeLessThanOrEqual(43); expect(got.later[1]).toBeGreaterThanOrEqual(43);
  expect(got.woman).not.toBe(''); expect(got.kept).toBe(got.woman); expect(got.kept2).toBe(got.woman);
  // born 1 January 1991, still in the Chinese year 1990: aged 42 in December 2031
  expect(got.now[0]).toBeLessThanOrEqual(42); expect(got.now[1]).toBeGreaterThanOrEqual(42);
});

test('in public mode the World panels of Chart show, without minutes from the highest point or a word about latitude', async ({ page }) => {
  await openInside(page); await load(page, ANN);
  const got = await page.evaluate(WS => { T.S.redact = true; T.clearCache(); const all = Object.fromEntries(WS.map(k => [k, T.WS_PANE[k]()])); return all; }, WS);
  for (const k of WS) expect(got[k], k).not.toMatch(/Testville|Nowhere|Pacific\/Auckland|174\.8|36\.9/);
  for (const k of WS) expect(got[k].replace(/<[^>]+>/g, ' ').length, k).toBeGreaterThan(300);
  expect(got.ziqpu).not.toMatch(/\d+ minutes|\d+ (h|min)\b/); expect(got.ziqpu).toContain('How far from it is hidden');
  expect(await page.evaluate(() => { T.S.redact = false; T.clearCache(); return T.WS_PANE.ziqpu(); })).toMatch(/\d+ min/);
  await load(page, { ...ANN, lat: 74 });
  expect(await page.evaluate(() => { T.S.redact = true; T.clearCache(); return T.WS_PANE.mandaean(); })).toContain('cannot be counted for this birth');
});

test('public mode shows no chart name, in any tab, two-chart view, question or message', async ({ page }) => {
  test.setTimeout(180000); await openInside(page);
  const NAMES = /Quillana|Zebulon/, send = (name, date) => page.locator('#impfile').setInputFiles({ name: 'made-up.orrery.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ format: 'orrery-chart', version: 2, name, birth: { date, time: '10:00', tz: 'UTC', lat: 40, lng: 20 } })) });
  await send('Zebulon', '1985-06-20'); await expect(page.locator('.msgbar')).toContainText('Imported'); await send('Quillana', '1991-01-01'); await expect(page.locator('#chartsel option')).toHaveCount(2); await page.evaluate(() => { T.S.advanced = true; T.render(); });
  const shown = () => page.evaluate(() => { const b = document.body.cloneNode(true); b.querySelectorAll('script, style').forEach(e => e.remove()); return document.title + b.outerHTML; });
  const sweep = async () => {
    const seen = [], tabs = await page.locator('.tabs [data-tab]').evaluateAll(all => all.map(e => e.dataset.tab));
    for (const layer of ['natal', 'synastry', 'composite', 'davison']) for (const tab of tabs) {
      await page.evaluate(([layer, tab]) => { T.S.layer = layer; T.S.sel = null; T.S.tab = tab; T.clearCache(); T.render(); }, [layer, tab]);
      if (NAMES.test(await shown())) seen.push(`${layer} ${tab}`);
    }
    return seen;
  };
  expect((await sweep()).length, 'the sweep finds names when they show').toBeGreaterThan(0);
  await page.evaluate(() => { T.S.layer = 'natal'; T.clearCache(); T.render(); }); await page.locator('#menubtn').click(); await page.locator('#menu [data-act=redact]').click();
  expect(await sweep()).toEqual([]);
  expect(await page.evaluate(() => ({ ayurdaya: /hidden in public mode/.test(T.JY_EXTRA.ayurdaya()), dasha: T.dxRun('ayu').why || '' }))).toEqual({ ayurdaya: false, dasha: '' });
  // states a tab does not open by itself: the partner's point in the inspector, and the two trees side by side
  await page.evaluate(() => { T.S.layer = 'synastry'; T.S.tab = 'inspect'; T.clearCache(); T.render(); });
  await page.locator('.pt[data-key="b:venus"]').first().dispatchEvent('click'); expect(await shown()).not.toMatch(NAMES);
  await page.evaluate(() => { T.S.tab = 'yours'; T.S.ysub = 'qliph'; T.render(); });
  await page.locator('#treepair').click(); await expect(page.locator('.pane figure')).toHaveCount(2); expect(await shown()).not.toMatch(NAMES);
  await expect(page.locator('#chartsel')).toContainText('Chart 2');
  await page.locator('#menubtn').click(); await page.locator('#menu [data-act=delete]').click();
  await expect(page.getByRole('alertdialog')).toContainText(/Remove "Chart [12]"/); expect(await shown()).not.toMatch(NAMES);
  await page.locator('#delno').click();
  await send('Zebulon', '1990-02-02');
  await expect(page.getByRole('alertdialog')).toContainText('Chart 1 already has this name'); expect(await shown()).not.toMatch(NAMES);
  await page.locator('#nameboth').click();
  await expect(page.locator('.msgbar')).toContainText('Kept both charts'); expect(await shown()).not.toMatch(NAMES);
  await page.locator('#menubtn').click(); await page.locator('#menu [data-act=delete]').click(); await page.locator('[data-act=delete-yes]').click();
  await expect(page.locator('.msgbar')).toContainText('Chart removed'); expect(await shown()).not.toMatch(NAMES);
});

test('without a birth time the Returns panel says how far its dates can move, and it is so for one made-up day', async ({ page }) => {
  await openInside(page);
  // the made-up day is one where Mars turns near its birth degree, so that the hour decides how often it crosses
  const read = async time => { await load(page, { ...ANN, date: '1989-06-26', tz: 'UTC', time }); return page.evaluate(() => { const el = document.createElement('div'); el.innerHTML = T.returnsPane(); el.querySelectorAll('details').forEach(d => d.remove()); return { warned: el.textContent.includes('can be a few days out'), mars: [...el.querySelectorAll('tr')].map(r => r.children).filter(c => c[0].textContent === 'Mars').flatMap(c => c[1].textContent.split(', ')).map(d => Date.parse(d.replace(' ℞', ''))) }; }); };
  const early = await read('00:00'), late = await read('23:59'), none = await read(null), timed = await read('05:07');
  expect([none.warned, timed.warned]).toEqual([true, false]);
  expect(early.mars.length).toBeGreaterThan(late.mars.length); // the turning planet: more crossings at one end of the day
  const moved = Math.max(...late.mars.map(t => Math.min(...early.mars.map(u => Math.abs(t - u))) / 864e5));
  expect(moved).toBeGreaterThanOrEqual(1); expect(moved).toBeLessThan(7);
});

// Worked out by hand and with Swiss Ephemeris (Moshier) for the two made-up charts.
test('states, curses, junctions, chapter, birds, Mahabote and Nine Star Ki give the values worked out for two made-up charts', async ({ page }) => {
  await openInside(page); const look = async (rec, redact = false) => { await load(page, rec); return page.evaluate(redact => { T.S.shakta = false; T.S.redact = redact; T.clearCache(); const el = document.createElement('div'), o = {}, txt = e => e.textContent.replace(/\s+/g, ' ').trim(); for (const [k, f] of ['avastha', 'curses', 'junction', 'karma', 'pakshi'].map(k => [k, T.JY_EXTRA[k]]).concat(['mahabote', 'ninestar'].map(k => [k, T.WS_PANE[k]]))) { el.innerHTML = f(); el.querySelectorAll('details').forEach(d => d.remove()); el.querySelectorAll('br').forEach(b => b.replaceWith(' ')); o[k] = { all: txt(el), rows: [...el.querySelectorAll('tr')].map(r => [...r.children].map(txt)), now: [...el.querySelectorAll('tr[aria-current]')].map(txt) }; } T.S.redact = false; T.clearCache(); return o; }, redact); };
  const a = await look(ANN), z = await look(ZEB), row = (o, k, q) => o[k].rows.find(r => r[0].startsWith(q));
  expect(row(a, 'avastha', 'Jupiter').slice(1)).toEqual(['youth: gives half awake: gives in full', 'blazing (exalted); maimed (beside a malefic) proud, hungry, glad', 'in the assembly speech, jewels, learning']); expect(row(a, 'avastha', 'Mercury')[2]).toContain('hungry, glad, shaken'); expect(row(a, 'avastha', 'Moon')[3]).toMatch(/^lying down/); expect(a.avastha.all).toContain('This birth is in the 58th, with 8 minutes of it left');
  expect(row(z, 'avastha', 'Mars')[2]).toContain('ashamed, hungry, glad'); expect(row(z, 'avastha', 'North Node')[3]).toContain('missing in the copy read');
  expect(a.curses.all).toContain('None is whole.'); expect(row(a, 'curses', 'The mother')[2]).toBe('Malefics in the 1st and 5th'); expect(z.curses.rows[1][0]).toBe('The father 83.24'); expect(z.curses.rows[1][2]).toContain('Gaya');
  expect(row(a, 'junction', 'The rising sign')[1]).toMatch(/^8\.\d minutes after the change between Scorpio and Sagittarius$/); expect(row(a, 'junction', 'The rising sign')[3]).toContain('on the knot'); expect(row(a, 'junction', 'The lunar day').slice(1)).toEqual([expect.stringMatching(/^14[78]\.\d minutes before the change between lunar day 15 and 16$/), '48 minutes each side', 'outside']); expect(row(a, 'junction', 'The birth star')[1]).toBe('far from any'); expect(a.junction.all).toContain('bathed with the mother'); expect(z.junction.all).not.toContain('bathed');
  expect(a.karma.all).toMatch(/Ardra, 3rd quarter.*chapter 26/); expect(z.karma.all).toMatch(/Purva Phalguni, 1st quarter.*chapter 44/);
  for (const o of [a, z]) { expect(o.pakshi.all).toMatch(/The birth bird ?Owl/); expect(o.pakshi.rows.filter(r => r[0] !== 'Part').map(r => r[3])).toEqual(['walking', 'eating', 'dying', 'sleeping', 'ruling', 'walking', 'dying', 'ruling', 'eating', 'sleeping']); } expect(a.pakshi.now).toEqual([expect.stringMatching(/^5th.*sleeping$/)]); expect(z.pakshi.now).toEqual([expect.stringMatching(/^4th.*eating$/)]);
  expect(a.mahabote.all).toMatch(/Burmese year ?1352.*Tuesday.*lion.*Thike: wealth/); expect(a.mahabote.all).toContain('take the day before: Monday, in the house Puti'); expect(z.mahabote.all).toMatch(/1349.*Thursday.*rat.*Binga/); expect(z.mahabote.all).not.toContain('take the day before');
  expect(a.ninestar.all).toContain('This chart is 1.7.8'); expect(a.ninestar.now).toEqual([expect.stringMatching(/^2026 ?1 White Water ?the centre$/)]); expect(z.ninestar.all).toContain('This chart is 3.5.3'); expect(z.ninestar.now).toEqual([expect.stringMatching(/the west, Lake$/)]);
  // public mode: the doings and the current part show, but no time and no minutes that would place the sunrise
  const p = await look(ANN, true); expect(row(p, 'avastha', 'Jupiter')[3]).toBe('in the assembly speech, jewels, learning'); expect(p.avastha.all).toContain('This birth is in the 58th.'); expect(p.avastha.all).not.toContain('minutes of it left'); expect(row(p, 'junction', 'The rising sign')[1]).toBe('hidden'); expect(p.pakshi.all).not.toMatch(/\d:\d\d/); expect(p.pakshi.now).toHaveLength(1); expect(p.pakshi.now[0]).toMatch(/^5th.*sleeping$/);
  // the rising sign is on its knot at 05:07 and off it ten minutes later: public mode reads the same for both, and no other knot of this chart is on
  const q = await look({ ...ANN, time: '05:17' }, true), own = await look({ ...ANN, time: '05:17' });
  expect(row(own, 'junction', 'The rising sign')[3]).toBe('outside');
  for (const o of [p, q]) { expect(row(o, 'junction', 'The rising sign').slice(1)).toEqual(['hidden', '12 minutes each side', 'hidden']); expect(o.junction.all).not.toMatch(/on the knot|given for it|bathed|rite above/); expect(o.junction.all).toContain('Public mode hides everything about the rising sign’s knot, because it tells where the birthplace is.'); }
  // hours from any knot of the sign: the reader's own page says so, and public mode reads as it does on the knot
  const far = { ...ANN, time: '08:07' }, shown = await look(far), kept = await look(far, true);
  expect(row(shown, 'junction', 'The rising sign')[1]).toBe('far from any'); expect(shown.junction.all).not.toContain('Public mode'); expect(row(kept, 'junction', 'The rising sign').slice(1)).toEqual(['hidden', '12 minutes each side', 'hidden']);
  // twenty minutes or so before the full moon's change of lunar day: public mode still gives the rite, by that knot
  const r = await look({ ...ANN, time: '07:15' }, true);
  expect(row(r, 'junction', 'The lunar day')[3]).toContain('on the knot'); expect(r.junction.all).toContain('bathed with the father'); expect(r.junction.all).toContain('The rite above goes by the other knots alone.');
});

test('without a birth time: a Wednesday keeps both animals, and the birds and stars say when the day leaves them open', async ({ page }) => {
  await openInside(page); const at = async (date, time = null) => { await load(page, { ...ANN, date, time }); return page.evaluate(() => [T.WS_PANE.mahabote, T.WS_PANE.ninestar, T.JY_EXTRA.pakshi].map(f => f().replace(/<details[\s\S]*?<\/details>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '))); };
  const [wed, still] = await at('1991-01-02'); expect(wed).toContain('or without if born after noon'); expect(still).not.toContain('The stars changed on the birth day');
  expect((await at('1991-01-02', '15:00'))[0]).toMatch(/Wednesday , after noon.*without tusks.*north-west/); expect((await at('1991-02-04'))[1]).toContain('The stars changed on the birth day');
  const open = []; for (let d = 1; d <= 28; d++) open.push(/needs the birth time/.test((await at(`1991-01-${String(d).padStart(2, '0')}`))[2])); expect(open).toContain(true); expect(open).toContain(false);
});

test('Mahabote: a file written in UTC, as public files are, takes the day and hour from the place', async ({ page }) => {
  await openInside(page); await load(page, { ...ANN, date: '1991-01-02', time: '01:00', tz: 'UTC' }); // 14:00 on Wednesday in Auckland
  const got = await page.evaluate(() => T.WS_PANE.mahabote().replace(/<details[\s\S]*?<\/details>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
  expect(got).toMatch(/Wednesday , after noon.*without tusks/); expect(got).not.toContain('came before sunrise');
  const at = async rec => { await load(page, { ...ANN, ...rec }); return page.evaluate(() => T.WS_PANE.mahabote()); };
  // midnight sun: the last sunrise is days old
  expect(await at({ date: '1990-05-19', time: '12:00', tz: 'Europe/Oslo', lat: 69.65, lng: 18.96 })).not.toContain('came before sunrise');
  // just before a late autumn dawn, about two minutes over 24 hours after the sunrise before
  expect(await at({ date: '1991-10-10', time: '06:45', tz: 'Europe/Helsinki', lat: 60.2, lng: 24.9 })).toContain('came before sunrise');
  // the same birth in States of the planets: past a full day since sunrise the count stops at 60 and no minutes are left to name
  expect(await page.evaluate(() => T.JY_EXTRA.avastha())).toContain('This birth is in the 60th.');
});

test('a file written in UTC gets the birthplace’s calendar day in every panel that counts from it', async ({ page }) => {
  await openInside(page);
  // 09:00 on 2 January in Auckland, still 1 January in UTC
  const at = async rec => { await load(page, { ...ANN, ...rec }); return page.evaluate(() => Object.fromEntries(['maya', 'hebrew', 'persia', 'mandaean', 'bazi', 'ziwei'].map(k => { const el = document.createElement('div'); el.innerHTML = T.WS_PANE[k](); el.querySelectorAll('details').forEach(d => d.remove()); return [k, el.textContent.replace(/\s+/g, ' ')]; }))); };
  const own = await at({ date: '1991-01-02', time: '09:00' }), utc = await at({ date: '1991-01-01', time: '20:00', tz: 'UTC' }), day = s => s.match(/Born on day \d+ of .*? in the year/)[0];
  for (const k of ['maya', 'hebrew', 'persia', 'mandaean', 'bazi']) expect(utc[k].split('DatePlaceElement')[0], k).toBe(own[k].split('DatePlaceElement')[0]); // the great conjunctions below are dated in the chart's zone
  expect(day(utc.ziwei)).toBe(day(own.ziwei));
});
