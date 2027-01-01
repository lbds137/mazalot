// The rules of src/western/west-core.js: dates, points and star phases against Swiss Ephemeris (check/swe_western.py makes the
// file), and the rest against small worked cases. Plain node; exits nonzero on any failure.
const fs = require('fs'), path = require('path'), E = require('./engine.js'), R = require('./western.json');
const WC = new Function(fs.readFileSync(path.join(__dirname, '../src/western/west-core.js'), 'utf8') + ';return WC')();
let failed = 0; const check = (name, ok, detail) => { console.log((ok ? 'ok  ' : 'FAIL') + ' ' + name + (detail !== undefined ? ' — ' + detail : '')); if (!ok) failed++; };
const ms = jd => (jd - 2440587.5) * 864e5, DAY = 864e5, near = (a, b, e = 1e-6) => Math.abs(a - b) < e, eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ----- dates -----
{ let count = 0, fast = 0, slow = 0, n = 0;
  for (const c of R.cross) { const f = t => E.bodyEcl(c.b, new Date(t)).lon, out = ['Jupiter', 'Saturn', 'Pluto'].includes(c.b), a = ms(c.from), x = WC.crossings(f, WC.track(f, a, a + 900 * DAY, (out ? 6 : 1) * DAY), [{ lon: c.lon }]);
    if (x.length !== c.jd.length) { count++; continue; } x.forEach((q, i) => { n++; const d = Math.abs(q.t - ms(c.jd[i])) / 6e4; if (out) slow = Math.max(slow, d); else fast = Math.max(fast, d); }); }
  check('every passage over a degree is found, loops included', count === 0 && n > 40, `${n} passages, ${count} rows with another count`);
  check('dates of the Sun to Mars agree with Swiss Ephemeris to 10 minutes', fast < 10, fast.toFixed(1)); check('dates of Jupiter to Pluto agree to 6 hours', slow < 360, slow.toFixed(1)); }
{ // a made-up body that turns: 10 + 3 sin crosses 12 up and down, and turns at 13 and 7
  const f = t => WC.norm(359 + 3 * Math.sin(t / DAY / 10)), T = WC.track(f, 0, 62 * DAY, DAY), x = WC.crossings(f, T, [{ lon: 1 }]);
  check('a turning body passes a degree twice, up and then down', eq(x.map(q => q.up), [true, false]) && near(x[0].t / DAY, 10 * Math.asin(2 / 3), 1e-3) && near(x[1].t / DAY, 10 * (Math.PI - Math.asin(2 / 3)), 1e-3));
  check('its stations stand where the sine turns', eq(T.stations.map(s => s.turn), ['retrograde', 'direct']) && near(T.stations[0].t / DAY, 5 * Math.PI, 1e-2) && near(WC.norm(T.stations[1].L), 356, 1e-3)); }

// ----- Vertex, East Point, star phases -----
{ let v = 0, e = 0; for (const r of R.pt) { const p = E.vertexEast(new Date(ms(r.jd)), r.lat, r.lng); v = Math.max(v, E.sep(p.vertex, r.vx)); e = Math.max(e, E.sep(p.east, r.ep)); } check('the Vertex agrees with Swiss Ephemeris, tropics included', v < 0.01, v.toFixed(5)); check('the East Point agrees', e < 0.01, e.toFixed(5)); }
{ const off = [], lean = { rise: [], set: [] }, SID = 0.99726957 * DAY, d2r = Math.PI / 180; let missing = 0;
  for (const r of R.star) for (const k of ['rise', 'set']) { const t0 = ms(r[k]), lst = E.norm(E.A.SiderealTime(E.time(new Date(t0))) * 15 + r.lng), sun = t => { const d = new Date(t); return E.eclToHor(E.bodyEcl('Sun', d).lon, 0, d, r.lat, r.lng).alt; }, L = WC.starPhases(sun, lst, t0, r.ra, r.dec, r.lat, r.mag, 60);
    const x = (L.list || []).filter(q => q.k === (k === 'rise' ? 'heliacal rising' : 'heliacal setting')).map(q => Math.abs(q.t - t0) / DAY).sort((a, b) => a - b)[0]; if (x == null) missing++; else off.push(x);
    // the days between the depth the page asks for and the Sun's depth on the reference date, as the star stands on the horizon.
    // The page's own dates go by whole days, too coarse to show a lean.
    const c = -Math.tan(r.lat * d2r) * Math.tan(r.dec * d2r); if (Math.abs(c) >= 1) continue; // a star that never rises or sets there has no moment on the horizon
    const H = Math.acos(c) / d2r, t = t0 + (E.norm(r.ra + (k === 'rise' ? -H : H) - lst + 180) - 180) / 360 * SID; lean[k].push((L.av + sun(t)) / Math.abs(sun(t + SID) - sun(t))); }
  const mid = a => { a.sort((x, y) => x - y); const h = a.length >> 1; return a.length % 2 ? a[h] : (a[h - 1] + a[h]) / 2; }, by = [mid(lean.rise), mid(lean.set)];
  check('the depth of the Sun leans neither way: the middle case is within 0.4 days for risings and for settings', by.every(x => Math.abs(x) < 0.4), by.map(x => x.toFixed(2)).join(' and ') + ' days');
  off.sort((a, b) => a - b); check('heliacal risings and settings at 30°, 40° and −34°: all found, half within two days, all within ten', missing === 0 && mid(off) <= 2 && off[off.length - 1] <= 10, `median ${mid(off).toFixed(1)}, worst ${off[off.length - 1].toFixed(1)} days`);
  check('a star that never rises is said so', /never rises/.test(WC.starPhases(() => 0, 0, 0, 0, -80, 50, 1).never)); }

// ----- dignities -----
const LEN = k => Object.fromEntries(['saturn', 'jupiter', 'mars', 'venus', 'mercury'].map(g => [g, WC.BOUNDS[k].reduce((a, s) => a + s.reduce((q, x, i) => q + (x[0] === g ? x[1] - (i ? s[i - 1][1] : 0) : 0), 0), 0)]));
check('the Egyptian bounds add up to the planets\' greatest years (57, 79, 66, 82, 76)', eq(LEN('egyptian'), { saturn: 57, jupiter: 79, mars: 66, venus: 82, mercury: 76 }));
check('every sign has five bounds to 30°, one for each of the five planets', Object.values(WC.BOUNDS).every(b => b.length === 12 && b.every(s => s[4][1] === 30 && new Set(s.map(x => x[0])).size === 5)));
const LI = { tri: 'lilly', bounds: 'ptolemaic' }, D = (g, l, day = true, o = LI) => WC.dignities(g, l, day, o);
check('the Sun at 19° Aries by day: exaltation, triplicity and face', eq(D('sun', 18.5).held.map(x => x[0]), ['exaltation', 'triplicity', 'face']) && D('sun', 18.5).score === 8);
check('Mars in Cancer by Lilly has the triplicity and the fall', D('mars', 100).held.some(x => x[0] === 'triplicity') && D('mars', 100).held.some(x => x[0] === 'fall'));
check('a stranger in its detriment is counted for both', eq(D('jupiter', 60 + 25).held.map(x => x[0]), ['detriment', 'peregrine']) && D('jupiter', 85).score === -10);
check('the faces run in the order of the spheres from Mars in Aries', eq([5, 15, 25, 35, 355].map(WC.faceOf), ['mars', 'sun', 'venus', 'mercury', 'mars']));
{ const P = { sun: 95, moon: 125, mercury: 200, venus: 10, mars: 40, jupiter: 160, saturn: 250 }, x = WC.receptions(P); check('Sun in Cancer with Moon in Leo is mutual reception, and so are Venus in Aries and Mars in Taurus', eq(x.mutual.map(m => m.a + m.b), ['sunmoon', 'venusmars'])); }

// the reading panels keep their own tables of rulers and exaltations (src/panels/reading.js): they are these
{ const text = fs.readFileSync(path.join(__dirname, '../src/panels/reading.js'), 'utf8'), table = name => { const m = text.match(new RegExp(`const ${name} = (.*);`)); if (!m) throw new Error(`the ${name} table is missing from src/panels/reading.js`); return new Function('return ' + m[1])(); }, ruler = table('RULER'), exalt = table('EXALT');
  const off = [...new Set([...Object.keys(ruler), ...Object.keys(WC.LORD)])].filter(k => ruler[k] !== WC.LORD[k]).concat([...new Set([...Object.keys(exalt), ...Object.keys(WC.EXA)])].filter(k => exalt[k] !== WC.EXA[k]));
  check('the reading panels\' rulers and exaltations are west-core\'s, key by key', !off.length, `${Object.keys(ruler).length} signs, ${Object.keys(exalt).length} exaltations; off: ${off.join(' ') || 'none'}`); }

// ----- condition -----
{ const P = { sun: 100, moon: 280, mercury: 100.2, venus: 107, mars: 40, jupiter: 200, saturn: 310 }, V = { sun: 1, moon: 13, mercury: 1.5, venus: 1.2, mars: 0.5, jupiter: 0.001, saturn: -0.05 }, C = WC.condition(P, V, 20); // the Ascendant behind the Sun: night
  check('cazimi, combust, and free', eq([C.mercury.sun, C.venus.sun, C.mars.sun], ['cazimi', 'combust', 'free'])); check('pace: stationary, retrograde, swift', eq([C.jupiter.motion, C.saturn.motion, C.venus.motion], ['stationary', 'retrograde', 'swift']));
  check('at night Mars is at home and Jupiter is not', C.mars.inSect === true && C.jupiter.inSect === false); check('with no birth time nothing is said of sect', WC.condition(P, V, null).mars.inSect === undefined); }
{ const P = { sun: 100, moon: 280, mercury: 100.2, venus: 107, mars: 40, jupiter: 200, saturn: 310 }, C = WC.condition(P, Object.fromEntries(WC.G7.map(g => [g, 1])), 20, true); check('with the Midheaven below the horizon the same sky is a day chart', C.mars.inSect === false && C.jupiter.inSect === true); }
{ const P = { sun: 10, moon: 100, mercury: 200, venus: 250, mars: 97, jupiter: 330, saturn: 103 }, V = { sun: 1, moon: 13, mercury: 1, venus: 1, mars: 0.5, jupiter: 0.1, saturn: 0.05 }; check('the Moon between the bodies of Mars and Saturn is besieged', WC.condition(P, V, 0).moon.between === 'malefics'); }

// ----- bounds and decennials -----
{ const P = { sun: 10, moon: 40, mercury: 20, venus: 50, mars: 80, jupiter: 110, saturn: 200 }, r = WC.throughBounds(3, P, { lat: 0, eps: 0, key: 1, bounds: 'egyptian', max: 40 }); // with no tilt and no latitude a degree is a year
  check('with no tilt the Ascendant takes a year for a degree: bounds end at 6, 12, 20, 25 and 30 Aries', eq(r.rows.slice(0, 5).map(x => Math.round(x.to * 1e6) / 1e6), [3, 9, 17, 22, 27]) && r.rows[r.rows.length - 1].to === 40);
  check('it meets the Sun at 10 Aries at seven', r.rays.some(q => q.g === 'sun' && q.n === 'conjunction' && near(q.age, 7))); check('above the polar circle there is no answer instead of a wrong one', WC.throughBounds(3, P, { lat: 70, eps: 23.44, key: 1, bounds: 'egyptian', max: 90 }) === null); }
{ const P = { sun: 10, moon: 40, mercury: 20, venus: 50, mars: 80, jupiter: 110, saturn: 200 }, d = WC.decennials(P, 'sun', 1, 0); check('seven decennials of 129 months, from the Sun in zodiacal order', eq(d.md.map(x => x.g), ['sun', 'mercury', 'moon', 'venus', 'mars', 'jupiter', 'saturn']) && d.md.every(x => near(x.end - x.start, 129)) && d.md[6].end === 903);
  check('the first sub-period has the Sun\'s 19 months, and the parts fill the whole', near(d.md[0].sub[0].end, 19) && d.md.every(x => near(x.sub[6].end, x.end) && x.sub.every(s => near(s.sub[6].end, s.end, 1e-6)))); }

// ----- horary, on a made-up sky of even motion -----
{ const sky = o => (g, t) => WC.norm(o[g][0] + o[g][1] * t / DAY), still = { sun: [0, 0], moon: [0, 0], mercury: [0, 0], venus: [0, 0], mars: [0, 0], jupiter: [0, 0], saturn: [0, 0] };
  const a = WC.perfection(sky({ ...still, venus: [10, 1.2], mars: [15, 0.2], sun: [205, 0], moon: [217, 0], mercury: [47, 0], jupiter: [46, 0], saturn: [226, 0] }), 'venus', 'mars', 0); check('Venus at 10 joins Mars at 15 Aries in five days', a.hit && a.hit.n === 'conjunction' && near(a.hit.t / DAY, 5, 0.01) && a.inOrb);
  const b = WC.perfection(sky({ ...still, venus: [28, 1.2], mars: [29.9, 0.2], sun: [47, 0], moon: [217, 0], mercury: [47, 0], jupiter: [46, 0], saturn: [226, 0] }), 'venus', 'mars', 0); check('a sign change before the meeting refuses it', b.hit === null);
  const c = WC.perfection(sky({ ...still, venus: [10, 1.2], mars: [15, 0.2], saturn: [12, 0], sun: [47, 0], moon: [217, 0], mercury: [47, 0], jupiter: [46, 0] }), 'venus', 'mars', 0); check('Saturn between them is met first', c.first.length > 0 && c.first[0].g === 'saturn');
  const e = WC.perfection(sky({ ...still, mars: [5, 0], jupiter: [95 - 60 + 13, 0], moon: [6, 13], sun: [331, 0], mercury: [331, 0], venus: [331, 0], saturn: [331, 0] }), 'mars', 'jupiter', 0); check('the Moon from Mars on to Jupiter carries the light only within her sign', e.hit === null && e.translation.every(x => x.g === 'moon'));
  const f = WC.perfection(sky({ ...still, mars: [5, 0], jupiter: [138, 0], moon: [6, 13], sun: [331, 0], mercury: [331, 0], venus: [331, 0], saturn: [331, 0] }), 'mars', 'jupiter', 0); check('from Mars at 5 Aries to a trine of Jupiter at 18 Leo she carries it', f.translation.length === 1 && f.translation[0].from === 'mars' && f.translation[0].fw.n === 'trine');
  const g = WC.perfection(sky({ ...still, venus: [5, 1.1], sun: [68, 1], saturn: [12 + 120, 0.01], mars: [331, 0], jupiter: [331, 0], mercury: [331, 0], moon: [331, 0] }), 'venus', 'sun', 0); check('Venus and the Sun both come to slower Saturn, who gathers their light', g.hit === null && g.collection.some(x => x.g === 'saturn')); }

// ----- prashna -----
{ const V = { sun: 1, moon: 13, mercury: 1.3, venus: 1.2, mars: 0.5, jupiter: 0.1, saturn: 0.05 }, T = (a, b, x, y, v = V) => WC.tajika({ [a]: x, [b]: y }, v, a, b);
  check('the faster behind the slower within orb is ithasala, past it ishrafa', T('moon', 'jupiter', 10, 135).yoga === 'ithasala' && T('moon', 'jupiter', 20, 135).yoga === 'ishrafa'); check('beyond the mean of the orbs there is no yoga, nor between signs that do not see each other', T('moon', 'jupiter', 1, 135).yoga === null && T('moon', 'jupiter', 10, 35).yoga === null);
  check('a retrograde faster planet past the slower is coming back to it', T('mercury', 'jupiter', 17, 135, { ...V, mercury: -1 }).yoga === 'ithasala'); }
{ const K = WC.KP; check('Krishnamurti\'s parts are 249 and fill the zodiac without a gap', K.length === 249 && near(K[0].from, 0) && near(K[248].to, 360) && K.every((x, i) => !i || near(x.from, K[i - 1].to)));
  check('the first is Ketu in Ketu\'s star for 46′40″, the second Venus', K[0].star === 'snode_true' && K[0].sub === 'snode_true' && near(K[0].to, 7 / 9) && K[1].sub === 'venus'); check('no part crosses a sign', K.every(x => Math.floor(x.from / 30 + 1e-9) === Math.floor((x.to - 1e-6) / 30))); }
console.log(failed ? failed + ' FAILED' : 'all Western checks passed'); process.exit(failed ? 1 : 0);
