// Kuta matching (src/jyotish/kuta-core.js) against the tables' own logic and worked pairs. Plain node; exits nonzero on any failure.
const fs = require('fs'), path = require('path'), KC = new Function(fs.readFileSync(path.join(__dirname, '../src/jyotish/kuta-core.js'), 'utf8') + ';return KC')();
let failed = 0; const check = (name, ok, d) => { console.log((ok ? 'ok  ' : 'FAIL') + ' ' + name + (ok || d === undefined ? '' : ' — ' + JSON.stringify(d))); if (!ok) failed++; };
const same = (a, b) => ({ pts: a === b ? 4 : 2, a: 'x', b: 'y' }), M = (star, pada) => KC.moon((star - 1) * 40 / 3 + (pada - 0.5) * 10 / 3), P = (a, b) => Object.fromEntries(KC.eight(a, b, same).K.map(k => [k.k, k.p])), T = (a, b) => Object.fromEntries(KC.ten(a, b, same).map(k => [k.k, k.ok]));
const all = [...Array(108)].map((_, i) => M(Math.floor(i / 4) + 1, i % 4 + 1)), pairs = f => all.every(a => all.every(b => f(a, b)));
check('a pada falls in its sign: Krittika 1 in Aries, Krittika 2 in Taurus, Revati 4 in Pisces', M(3, 1).s === 0 && M(3, 2).s === 1 && M(27, 4).s === 11 && M(27, 4).pada === 4);
check('the maxima are 1 to 8 and add up to 36', KC.eight(all[0], all[0], same).K.map(k => k.max).join() === '1,2,3,4,5,6,7,8');
check('no kuta gives less than nothing or more than its share, in 11,664 pairs', pairs((a, b) => KC.eight(a, b, same).K.every(k => k.p >= 0 && k.p <= k.max)));
check('Tara, Graha Maitri, Bhakuta and Nadi do not care who sits first', pairs((a, b) => { const x = P(a, b), y = P(b, a); return ['Tara', 'Graha Maitri', 'Bhakuta', 'Nadi'].every(k => x[k] === y[k]); }));
check('nine stars in each gana and each nadi', [0, 1, 2].every(g => KC.GANA.filter(x => x === g).length === 9 && [...Array(27)].filter((_, n) => KC.NADI(n) === g).length === 9));
// Rohini 2 (Taurus) and Swati 3 (Libra), by hand: Vaishya and Shudra, four-footed and human, counts 17 and 12 (8 and 3: one bad), one lord, Manushya and Deva, 6 and 8 apart, both Antya
{ const a = M(4, 2), b = M(15, 3), x = P(a, b), y = P(b, a), F = KC.eight(a, b, same);
  check('Rohini with Swati by hand', x.Varna === 1 && y.Varna === 0 && x.Vashya === 1 && x.Tara === 1.5 && x['Graha Maitri'] === 5 && x.Gana === 5 && y.Gana === 6 && x.Bhakuta === 0 && x.Nadi === 0, [x, y]);
  check('one lord would lift Bhakuta there, but the shared nadi holds it, and nothing lifts Nadi', F.lifted.length === 0 && F.held.length === 1 && F.faults.join() === 'Bhakuta,Nadi', F);
  const G = KC.eight(M(4, 2), M(14, 3), same); check('Rohini with Chitra 3: one lord and two nadis, so Bhakuta is lifted', G.lifted.length === 1 && G.lifted[0][0] === 'Bhakuta' && G.faults.join() === 'Bhakuta', G); check('Rohini and Swati pierce each other', T(a, b).Vedha === false && T(b, a).Vedha === false); }
{ const e = (a, b) => KC.eight(a, b, same).lifted.map(q => q[1]).join(); check('Nadi is lifted by one star with two signs, by one sign with two stars, and by one star with two padas', /star and not a sign/.test(e(M(3, 1), M(3, 2))) && /sign and not a star/.test(e(M(6, 1), M(7, 1))) && /not a quarter/.test(e(M(1, 1), M(1, 2)))); check('the very same Moon has no exception', e(M(1, 1), M(1, 1)) === ''); }
check('Vashya gives the same points from either seat, and an insect under a human sign gets one', pairs((a, b) => P(a, b).Vashya === P(b, a).Vashya) && P(M(7, 1), M(17, 1)).Vashya === 1 && P(M(10, 1), M(1, 1)).Vashya === 0);
check('Rakshasa beside Rakshasa has all six', P(M(3, 1), M(10, 1)).Gana === 6); check('Sun and Saturn hold each other enemies: Graha Maitri gives nothing', P(M(10, 1), M(24, 1))['Graha Maitri'] === 0);
check('Rajju runs foot, hip, navel, neck, head and back, three times', [...Array(9)].map((_, n) => KC.LIMB(n)).join('') === '012343210' && T(M(5, 1), M(14, 1)).Rajju === false);
check('Vedha joins 12 pairs and one set of three, and leaves out no star', (() => { const c = {}; KC.VEDHA.forEach(v => v.forEach(n => { c[n] = (c[n] || 0) + 1; })); return Object.keys(c).length === 27 && Object.entries(c).every(([n, k]) => k === ([4, 13, 22].includes(+n) ? 2 : 1)); })());
check('Mahendra is met by eight stars counted from any one', [...Array(27)].filter((_, i) => T(all[i * 4], all[0]).Mahendra).length === 8);
console.log(failed ? failed + ' FAILED' : 'all kuta checks passed'); process.exit(failed ? 1 : 0);
