// The calendar and Jyotish arithmetic, called on the page itself. The expected values are published ones (epochs, eclipses, the
// terms of the Chinese year) or the rule written out by hand, never the page's own output copied back.
import { test, expect, openInside } from './helpers.mjs';
test.beforeEach(async ({ page }, ti) => { test.skip(ti.project.name !== 'desktop', 'no layout here: one size is enough'); await openInside(page); });
const born = (page, r) => page.evaluate(r => { T.CHARTS.splice(0, Infinity, { id: 'k', name: 'Made-up', place: 'Nowhere', ...r }); T.loadChart(T.CHARTS[0]); }, r);

test('Maya day: the era base, the end of the 13th bak\'tun, and an ordinary day', async ({ page }) => {
  const day = (...ymd) => page.evaluate(([y, m, d]) => { const M = T.mayaDay(T.wsJDN(y, m, d), 584283); return [M.lc.join('.'), `${M.num} ${T.MAYA_SIGN[M.sign][0]}`, `${M.haabDay} ${T.MAYA_HAAB[M.haabMonth]}`, 'G' + M.g]; }, ymd);
  expect(await page.evaluate(() => { const M = T.mayaDay(584283, 584283); return [M.num, T.MAYA_SIGN[M.sign][0], M.haabDay, T.MAYA_HAAB[M.haabMonth], M.g, M.kin, M.c]; })).toEqual([4, 'Ajaw', 8, 'Kumk\'u', 9, 160, 0]);
  expect(await day(2012, 12, 21)).toEqual(['13.0.0.0.0', '4 Ajaw', '3 K\'ank\'in', 'G9']);
  expect(await day(2012, 12, 20)).toEqual(['12.19.19.17.19', '3 Kawak', '2 K\'ank\'in', 'G8']);
  expect(await day(2000, 1, 1)).toEqual(['12.19.6.15.2', '11 Ik\'', '10 K\'ank\'in', 'G5']); // 360 is a multiple of 9, so G comes from 15 × 20 + 2 = 302 = 5 (mod 9)
});

test('BaZi: four known pillars, and the year turning at Lichun', async ({ page }) => {
  await page.evaluate(() => { T.V5.bzSolar = false; });
  const pillars = async (date, time) => { await born(page, { date, time, tz: 'Asia/Shanghai', lat: 39.9, lng: 116.4 }); return page.evaluate(() => { const B = T.baziData(); return ['yr', 'mo', 'dy', 'hr'].map(k => T.BZ_STEM[B[k].s][0] + T.BZ_BRANCH[B[k].b][0]).join(' '); }); };
  expect(await pillars('2000-01-01', '12:00')).toBe('己卯 丙子 戊午 戊午');
  expect((await pillars('1949-10-01', '12:00')).split(' ')[2]).toBe('甲子');
  // Lichun 2024 fell at 16:27 Beijing time on 4 February: the year and the month turn together there
  expect((await pillars('2024-02-04', '16:00')).split(' ').slice(0, 2)).toEqual(['癸卯', '乙丑']);
  expect((await pillars('2024-02-04', '17:00')).split(' ').slice(0, 2)).toEqual(['甲辰', '丙寅']);
  // 23:00 opens the next day's Zi hour; with the day starting at midnight only the hour moves on
  expect((await pillars('2000-01-01', '23:30')).split(' ').slice(2)).toEqual(['己未', '甲子']);
  await page.evaluate(() => { T.V5.bzZi = 'midnight'; }); expect((await pillars('2000-01-01', '23:30')).split(' ').slice(2)).toEqual(['戊午', '甲子']);
});

test('tithi and karana around a known full Moon and new Moon', async ({ page }) => {
  const at = iso => page.evaluate(iso => { const P = T.panchangaAt(new Date(iso), 28.6, 77.2); return [P.t, T.tithiName(P.t), T.karanaName(P.k)]; }, iso);
  // full 2000-01-21 04:41 UT (a lunar eclipse), new 2000-02-05 13:03 UT
  expect(await at('2000-01-21T04:00:00Z')).toEqual([15, 'Purnima', 'Bava']); expect(await at('2000-01-21T05:30:00Z')).toEqual([16, 'Pratipada', 'Balava']);
  expect(await at('2000-02-05T12:30:00Z')).toEqual([30, 'Amavasya', 'Naga']); expect(await at('2000-02-05T13:45:00Z')).toEqual([1, 'Pratipada', 'Kimstughna']);
  // the 60 half-tithis: four fixed ones round the new Moon, the seven others eight times each, Vishti in the first half of the full-Moon day
  const all = await page.evaluate(() => [...Array(60)].map((_, k) => T.karanaName(k))), count = {}; all.forEach(n => { count[n] = (count[n] || 0) + 1; });
  expect(count).toEqual({ Kimstughna: 1, Bava: 8, Balava: 8, Kaulava: 8, Taitila: 8, Gara: 8, Vanija: 8, Vishti: 8, Shakuni: 1, Chatushpada: 1, Naga: 1 });
  expect([all[28], ...all.slice(57)]).toEqual(['Vishti', 'Shakuni', 'Chatushpada', 'Naga']);
});

test('Kota zones on both plans, stone by stone', async ({ page }) => {
  // each side of the fort takes seven stars: B outside, P on the wall, D inside, S the pillar
  const side = { jhora: 'BPDSDPB', narapati: 'BPDSPBB' };
  for (const [plan, want] of Object.entries(side)) expect(await page.evaluate(plan => { T.V5.kotaPlan = plan; return [...Array(28)].map((_, i) => T.KOTA_ZONE(i + 1)[0]).join(''); }, plan), plan).toBe(want.repeat(4));
});

test('the special stars count from the birth star, with each Vainasika rule', async ({ page }) => {
  await born(page, { date: '2001-02-03', time: '04:05', tz: 'UTC', lat: 10, lng: 20 });
  const star = (sid, rule) => page.evaluate(([sid, rule]) => { T.NAT.moon.sid = sid; T.V5.vainasika = rule; return T.specialNaks().map(x => x.nak); }, [sid, rule]);
  const pada = n => (n - .5) * 10 / 3; // the middle of the nth of the 108 padas
  expect(await star(pada(1), '23')).toEqual(['Ashwini', 'Magha', 'Vishakha', 'Jyeshtha', 'Mula', 'Dhanishta', 'Purva Bhadrapada']);
  const v = async (n, rule) => (await star(pada(n), rule))[5];
  expect(await v(1, '22')).toBe('Shravana');
  // the 88th pada falls in the 22nd star from a first pada and in the 23rd from the other three
  expect([await v(1, '88'), await v(2, '88'), await v(4, '88')]).toEqual(['Shravana', 'Dhanishta', 'Dhanishta']);
  // from the last star the count runs on past Revati
  expect([await v(108, '23'), await v(108, '22'), await v(108, '88')]).toEqual(['Shravana', 'Uttara Ashadha', 'Shravana']);
});

test('the Varshaphal year follows the date, back and forth in one visit', async ({ page }) => {
  await born(page, { date: '1990-06-15', time: '08:30', tz: 'UTC', lat: 10, lng: 20 });
  const at = iso => page.evaluate(iso => { T.S.date = new Date(iso); const V = T.varshaData(), off = Math.abs((V.C.sun.sid - T.NAT.sun.sid + 540) % 360 - 180); return { y: V.Y, running: V.rd <= T.S.date && T.S.date - V.rd < 366 * 864e5, off, muntha: (V.mun - V.nl + 12) % 12 }; }, iso);
  for (const [iso, y] of [['2020-03-01T00:00:00Z', 2019], ['2020-09-01T00:00:00Z', 2020], ['2026-06-10T00:00:00Z', 2025], ['2020-03-01T00:00:00Z', 2019]]) {
    const { off, ...V } = await at(iso); expect(V, iso).toEqual({ y, running: true, muntha: (y - 1990) % 12 }); expect(off, 'the Sun is back at its birth position').toBeLessThan(.001);
  }
});

for (const date of ['1990-01-01', '1989-12-31']) test(`for a birth on ${date} the year charts keep the year of the birthday, also when the return falls in another calendar year`, async ({ page }) => {
  await born(page, { date, time: date === '1990-01-01' ? '00:30' : '23:30', tz: 'UTC', lat: 10, lng: 20 }); const late = date.endsWith('12-31');
  const sun = await page.evaluate(late => Array.from({ length: 40 }, (_, i) => { const y = 1991 + i; T.S.layer = 'return'; T.S.srYear = y; const d = T.layer().chart.date; return [y, (d - Date.UTC(late ? y + 1 : y, 0, 1)) / 864e5]; }), late);
  for (const [y, off] of sun) expect(Math.abs(off), `solar return ${y}`).toBeLessThan(2);
  expect(sun.some(x => late ? x[1] >= 0 : x[1] < 0), 'some of these returns fall in another calendar year').toBe(true);
  // the Vedic year: a day after each return, that year is the one running, and a day before it the one before
  const veda = await page.evaluate(() => { const out = []; for (let y = 1991; y < 2011; y++) { T.S.date = new Date(Date.UTC(y, 5, 1)); const V = T.varshaData(), t = +V.rd, at = d => { T.S.date = new Date(t + d * 864e5); return T.varshaData().Y; }; out.push([y, V.Y, at(1), at(-1), new Date(t).getUTCMonth()]); } return out; });
  for (const [y, mid, after, before] of veda) { const run = late ? y - 1 : y; expect([mid, after, before], String(y)).toEqual([run, run, run - 1]); }
  expect(veda.some(x => x[4] === (late ? 0 : 11)), 'some of these years begin in another calendar year').toBe(true);
});

test('Shadbala: the lords of the year and the month are counted from the creation', async ({ page }) => {
  // worked outside the page by Surya Siddhanta 1.51-52 from Burgess's 714404108573 days on 1 January 1860: a year is 360 days, a month 30
  for (const [date, abda, masa, vara] of [['1860-01-01', 'jupiter', 'saturn', 'sun'], ['1923-08-14', 'sun', 'mars', 'mars'], ['1985-06-20', 'sun', 'mercury', 'jupiter'], ['2001-03-09', 'saturn', 'sun', 'venus'], ['2040-11-30', 'sun', 'mars', 'venus']]) {
    await born(page, { date, time: '12:00', tz: 'UTC', lat: 0, lng: 0 });
    expect(await page.evaluate(() => { const f = T.shadbala().facts; return [f.abda, f.masa, f.vara]; }), date).toEqual([abda, masa, vara]);
  }
});

test('the Hebrew day of a birth past midnight, before a late northern sunset, is still the day before', async ({ page }) => {
  // Fairbanks, where the Sun sets about 00:47 at midsummer; 20 June 2001 was 29 Sivan 5761 by the day, by the calendar of the browser itself
  for (const [time, d, words] of [['00:20', 29, 'still running'], ['01:30', 30, ''], ['12:00', 30, ''], ['23:50', 30, '']]) {
    await born(page, { date: '2001-06-21', time, tz: 'America/Anchorage', lat: 64.84, lng: -147.72 });
    const B = await page.evaluate(() => { const B = T.hebrewBirth(); return { d: B.H.d, name: B.H.name, text: T.hebrewPane() }; });
    expect([B.d, B.name], time).toEqual([d, 'Sivan']); expect(B.text.includes('still running')).toBe(words !== '');
  }
});

test('ordinals', async ({ page }) => {
  expect(await page.evaluate(() => [1, 2, 3, 4, 11, 12, 13, 21, 22, 23, 101, 111, 112].map(T.ord))).toEqual(['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd', '23rd', '101st', '111th', '112th']);
});

test('the example chart\'s Vedic years begin when Swiss Ephemeris says, with its rising sign', async ({ page }) => {
  await born(page, { date: '2001-07-15', time: '14:30', tz: 'America/Chicago', lat: 41.8781, lng: -87.6298 });
  // the sidereal (Lahiri) return of the Sun and the sidereal Ascendant at that moment, both from Swiss Ephemeris
  for (const [iso, asc] of [['2002-07-16T01:34:43Z', 274.146], ['2010-07-16T02:44:06Z', 297.661], ['2020-07-15T16:19:46Z', 156.873], ['2026-07-16T05:12:16Z', 0.991]]) {
    const V = await page.evaluate(iso => { T.S.date = new Date(+new Date(iso) + 30 * 864e5); const V = T.varshaData(); return { rd: +V.rd, asc: V.C.asc.sid, vl: V.vl }; }, iso);
    expect(Math.abs(V.rd - Date.parse(iso)) / 6e4, iso + ', minutes off').toBeLessThan(2); expect(Math.abs(V.asc - asc), iso + ', rising degree').toBeLessThan(.6); expect(V.vl, iso).toBe(Math.floor(asc / 30));
  }
});

test('Pancha-vargiya bala: friend, neutral and enemy count three quarters, half and a quarter', async ({ page }) => {
  // every graha at one made-up degree; the Sun's friends are the Moon, Mars and Jupiter, Mercury is neutral, Venus and Saturn are enemies
  const sun = sid => page.evaluate(sid => { const C = Object.fromEntries(T.SB_G.map(g => [g, { sid }])), { ksh, had, dre, nav } = T.pvBala(C).sun; return { ksh, had, dre, nav }; }, sid);
  expect(await sun(60.5), '0°30′ Gemini: Mercury\'s sign, hadda and drekkana; navamsha Libra, of Venus').toEqual({ ksh: 15, had: 7.5, dre: 5, nav: 1.25 });
  expect(await sun(240.5), '0°30′ Sagittarius: Jupiter\'s sign, hadda and drekkana; navamsha Aries, of Mars').toEqual({ ksh: 22.5, had: 11.25, dre: 7.5, nav: 3.75 });
  expect(await sun(120.5).then(b => [b.ksh, b.dre]), '0°30′ Leo, his own').toEqual([30, 10]);
});

test('zodiacal releasing: with both lots in one sign, Spirit starts one sign on, in the panel and on the time-lord line', async ({ page }) => {
  const at = async (time, lot) => { await born(page, { date: '1990-01-26', time, tz: 'UTC', lat: 41.88, lng: -87.63 }); return page.evaluate(lot => {
    T.TM.zrLot = lot; T.TM.zrYear = 360; const b = +T.BIRTH.date, day = 864e5; T.S.date = new Date(b + 10 * day);
    const d = document.createElement('div'); d.innerHTML = T.zrPane(); const row = [...d.querySelector('table').rows].find(r => r.cells[0].tagName === 'TD'), first = T.timeLordRows(new Date(b), new Date(b + day)).zr[0];
    return { lead: d.querySelector('.lead').textContent.split(' Now:')[0], panel: row.cells[0].textContent, peak: row.cells[3].textContent, line: first.t, linePeak: first.peak, days: (first.end - first.start) / day }; }, lot); };
  // 13:15 UT, a day chart (the Sun rose at about 13:07): Fortune 303.6° and Spirit 309.9°, both in Aquarius; Pisces rules 12 years of 360 days, Aquarius 30
  expect(await at('13:15', 'spirit')).toEqual({ lead: 'From the Lot of Spirit in Aquarius. The Lot of Fortune is in Aquarius too, so the periods start from the next sign, Pisces.', panel: 'Pisces (Jupiter)', peak: '', line: 'Pisces', linePeak: false, days: 4320 });
  expect(await at('13:15', 'fortune')).toEqual({ lead: 'From the Lot of Fortune in Aquarius.', panel: 'Aquarius (Saturn)', peak: 'peak (Fortune\'s sign)', line: 'Aquarius', linePeak: true, days: 10800 });
  // an hour later Spirit has moved into Pisces by itself, and nothing is added
  expect(await at('14:15', 'spirit')).toEqual({ lead: 'From the Lot of Spirit in Pisces.', panel: 'Pisces (Jupiter)', peak: '', line: 'Pisces', linePeak: false, days: 4320 });
});
