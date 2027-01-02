// Pins for parts of the page that cmp.js does not cover: the galactic points, the planets' nodes, the aspect figures and
// yoni koota. Plain node; exits nonzero on any failure.
const fs = require('fs'), path = require('path');
const E = require('./engine.js'), A = E.A;
const read = (...p) => fs.readFileSync(path.join(__dirname, '..', 'src', ...p), 'utf8');
let failed = 0;
const check = (name, ok, detail) => { console.log((ok ? 'ok  ' : 'FAIL') + ' ' + name + (detail ? ' — ' + detail : '')); if (!ok) failed++; };

// Swiss Ephemeris 2.10.03, 1 January 12:00 UT of each year. gc, m87, pole: fixstar2_ut of the Galactic Center, Messier 87 and
// the IAU 1958 galactic pole (its GP1958 entry, the definition the page uses; its plain GPol entry is a newer one, 0.05 degrees
// away), without aberration or light deflection. nodes: nod_aps_ut, mean nodes, heliocentric.
const SWISS = {
  1900: { gc: [265.4601, -5.5945], m87: [180.6646, 14.4181], pole: 178.624, nodes: { mercury: 47.1498, venus: 75.7841, mars: 48.7909, jupiter: 99.4488, saturn: 112.7932, uranus: 73.491, neptune: 130.687, pluto: 108.8921 } },
  2000: { gc: [266.8478, -5.6077], m87: [182.0554, 14.4167], pole: 180.0193, nodes: { mercury: 48.327, venus: 76.676, mars: 49.5542, jupiter: 100.4606, saturn: 113.6617, uranus: 74.0021, neptune: 131.7802, pluto: 110.283 } },
  2050: { gc: [267.5545, -5.6143], m87: [182.7635, 14.416], pole: 180.7296, nodes: { mercury: 48.9283, venus: 77.1348, mars: 49.9484, jupiter: 100.9792, saturn: 114.1083, uranus: 74.2711, neptune: 132.3394, pluto: 111.0793 } }
};
// degrees. The nodes come from approximate elements: Pluto's is up to 0.10 off in these years, the others up to 0.04.
const STAR_LIMIT = 0.001, NODE_LIMIT = k => k === 'pluto' ? 0.12 : 0.06;
for (const [y, r] of Object.entries(SWISS)) {
  const t = A.MakeTime(new Date(Date.UTC(+y, 0, 1, 12))), g = E.galactic(t), n = E.planetNodes(t);
  const near = (p, [lon, lat]) => E.sep(p.lon, lon) < STAR_LIMIT && Math.abs(p.lat - lat) < STAR_LIMIT;
  check(`${y}: Galactic Center and M87 match Swiss Ephemeris`, near(g.center, r.gc) && near(g.supergal, r.m87), `${g.center.lon.toFixed(4)}, ${g.supergal.lon.toFixed(4)}`);
  // the galactic plane meets the ecliptic 90 degrees either side of the galactic pole's longitude
  check(`${y}: the galactic plane crosses the ecliptic 90° from its pole, Center side first`, E.sep(g.plane.gcSide, r.pole + 90) < STAR_LIMIT && E.sep(g.plane.acSide, r.pole - 90) < STAR_LIMIT, g.plane.gcSide.toFixed(4));
  const off = Object.keys(r.nodes).filter(k => !n[k] || !(E.sep(n[k].asc, r.nodes[k]) < NODE_LIMIT(k)));
  check(`${y}: ascending nodes of the planets match Swiss Ephemeris`, !off.length, off.map(k => `${k} ${n[k] && n[k].asc.toFixed(4)}, Swiss ${r.nodes[k]}`).join('; '));
}

// Selena (White Moon) and Waldemath's Dark Moon against Swiss Ephemeris 2.10.03 (seorbel.txt, bodies 56 and 58, 1 Jan 12:00 UT),
// and the five newly added asteroids in optional/Natal_Orrery-asteroids.js unpacked with 4-point Lagrange interpolation.
const HYP_SWISS = {
  1900: { selena: 138.8244, waldemath: 277.0178, ceres: 271.2234, pallas: 260.8206, juno: 292.5491, vesta: 17.4356, pholus: 95.0023 },
  2000: { selena: 242.2167, waldemath: 33.3013, ceres: 184.4531, pallas: 134.0434, juno: 277.9961, vesta: 245.9720, pholus: 215.4914 },
  2050: { selena: 294.0662, waldemath: 86.4180, ceres: 106.5055, pallas: 3.8272, juno: 152.7226, vesta: 166.5829, pholus: 309.8182 }
};
const astRaw = fs.readFileSync(path.join(__dirname, '..', 'optional', 'Natal_Orrery-asteroids.js'), 'utf8');
const AST_FILE = JSON.parse(astRaw.slice(astRaw.indexOf('{'), astRaw.lastIndexOf('}') + 1));
const EXPECTED_AST = ['chiron', 'ceres', 'pallas', 'juno', 'vesta', 'pholus', 'ast_lilith', 'kaali', 'hekate', 'eris', 'sedna', 'haumea', 'makemake', 'orcus', 'quaoar'];
check('asteroid file holds all 15 expected bodies', EXPECTED_AST.every(k => !!AST_FILE.bodies[k]), Object.keys(AST_FILE.bodies).length + ' bodies');
// Load the page's own astParse and astLon so interpolation regressions fail here too.
const astSrc = read('panels', 'asteroids.js');
const astParseSrc = astSrc.match(/function astParse\(o\) \{[\s\S]*?\n\}/)[0];
const astLonSrc = astSrc.match(/function astLon\(k, date\) \{[\s\S]*?\n\}/)[0];
const { astParse, astLon, setAstData } = new Function('E', 'AST_KEYS',
  'let AST_DATA = null;\n' + astParseSrc + '\n' + astLonSrc + '\nreturn { astParse, astLon, setAstData: d => { AST_DATA = d; } };'
)(E, EXPECTED_AST);
setAstData(astParse(AST_FILE));
for (const [y, r] of Object.entries(HYP_SWISS)) {
  const d = new Date(Date.UTC(+y, 0, 1, 12)), t = A.MakeTime(d);
  const sel = E.selena(t), wal = E.waldemath(t), lil = E.meanLilith(t);
  check(`${y}: Selena matches Swiss Ephemeris seorbel.txt`, E.sep(sel, r.selena) < 0.001, `${sel.toFixed(4)} vs ${r.selena}`);
  check(`${y}: Waldemath Dark Moon matches Swiss Ephemeris seorbel.txt`, E.sep(wal, r.waldemath) < 0.002, `${wal.toFixed(4)} vs ${r.waldemath}`);
  check(`${y}: Waldemath Dark Moon is separate from Black Moon Lilith`, E.sep(wal, lil) > 1, `sep ${E.sep(wal, lil).toFixed(2)}°`);
  const astOff = ['ceres', 'pallas', 'juno', 'vesta', 'pholus'].filter(k => { const p = astLon(k, d); return !p || !(E.sep(p.lon, r[k]) < 0.005); });
  check(`${y}: Ceres, Pallas, Juno, Vesta and Pholus match Swiss Ephemeris`, !astOff.length, astOff.map(k => { const p = astLon(k, d); return `${k} ${p ? p.lon.toFixed(4) : 'null'} vs ${r[k]}`; }).join('; '));
}

// Aspect figures, on made-up longitudes. Finding figures needs only E and SIGNS; the file also adds a click listener, stubbed here.
const { findFigures } = new Function('E', 'SIGNS', 'document', read('app', 'figures.js') + '; return { findFigures };')(E, E.SIGNS, { addEventListener() {} });
const figs = (o, name = 'tropical') => findFigures({ name, inner: Object.entries(o).map(([id, lon]) => ({ id, key: id, lon })) }).map(f => f.name + (f.apex ? ' to ' + f.apex : ''));
const same = (name, got, want) => check(name, [...got].sort().join(' | ') === [...want].sort().join(' | '), got.join(' | ') || 'none');
same('grand trine', figs({ sun: 5, moon: 125, mars: 245 }), ['Fire Grand Trine']);
same('kite', figs({ sun: 5, moon: 125, mars: 245, venus: 185 }), ['Fire Kite to sun', 'Fire Grand Trine']);
same('T-square', figs({ sun: 10, moon: 190, mars: 100 }), ['Cardinal T-square to mars']);
same('grand cross, without its four T-squares', figs({ sun: 40, moon: 220, mars: 130, venus: 310 }), ['Fixed Grand Cross']);
same('mystic rectangle', figs({ sun: 0, moon: 180, mars: 60, venus: 240 }), ['Mystic Rectangle']);
same('yod', figs({ sun: 10, moon: 70, mars: 220 }), ['Yod to mars']);
same('stellium', figs({ sun: 61, moon: 70, mars: 89 }), ['Stellium in ' + E.SIGNS[2]]);
same('a trine 7° wide counts, across 0° Aries too', figs({ sun: 358, moon: 118, mars: 245 }), ['Water Grand Trine']);
same('a trine 8° wide does not', figs({ sun: 0, moon: 128, mars: 240 }), []);
same('no figures on a layer that has none', figs({ sun: 5, moon: 125, mars: 245 }, 'draconic'), []);

// Positions are cut to the minute or second, so the sign shown is the sign the point is in
same('29°59.7′ of Taurus is still Taurus', [E.fmt(59.995)], ['29°59′ Taurus']); same('and to the second', [E.fmt(59.99999, 1)], ['29°59′59″ Taurus']);
same('the last minute of Pisces does not become Aries', [E.fmt(359.999)], ['29°59′ Pisces']); same('a border itself opens the next sign', [E.fmt(60)], ['00°00′ Gemini']);
// A solar return belongs to its birthday: within two days of it, also for births around 1 January
for (const born of ['1990-01-01T03:00Z', '1987-12-31T20:00Z', '1984-02-29T12:00Z', '1960-07-04T09:00Z']) {
  const d = new Date(born), sun = E.bodyEcl('Sun', d).lon, off = [];
  for (let y = d.getUTCFullYear(); y <= 2060; y++) { const day = new Date(Date.UTC(y, d.getUTCMonth(), d.getUTCDate(), 12)), r = E.solarReturn(sun, day, 50, 10); if (Math.abs(r.date - day) > 2 * 864e5 || E.sep(r.pts.Sun.lon, sun) > 0.001) off.push(y + ' ' + r.date.toISOString()); }
  check(`solar returns of ${born.slice(0, 10)} stay with their birthdays`, !off.length, off.join('; '));
}

// Yoni koota: the page's own tables, checked for what the method requires of them
const yoniSrc = read('app', '03-wheel-diamond-3d.js').match(/^const YONI = \[.*?\];/m);
check('the YONI list is where this check looks for it', !!yoniSrc);
if (yoniSrc) {
  const { YONI, YONI_ANIMALS, YONI_SEX, YONI_KOOTA, yoniKoota } = new Function('E', yoniSrc[0] + read('panels', 'yoni.js') + '; return { YONI, YONI_ANIMALS, YONI_SEX, YONI_KOOTA, yoniKoota };')(E);
  const mid = i => (i + 0.5) * 40 / 3, N = YONI_ANIMALS.length;
  check('27 nakshatras, each with a known animal and a sex', YONI.length === 27 && YONI_SEX.length === 27 && YONI.every(a => YONI_ANIMALS.includes(a)));
  const pairs = YONI_ANIMALS.map(a => a + ' ' + [...YONI_SEX].filter((s, i) => YONI[i] === a).sort().join('')).filter(s => !s.endsWith(' fm'));
  check('one female and one male nakshatra per animal, the mongoose alone', pairs.join() === 'mongoose m', pairs.join());
  check('the table is square and the same both ways', YONI_KOOTA.length === N && YONI_KOOTA.every((r, i) => r.length === N && r.every((v, j) => v === YONI_KOOTA[j][i])));
  const cells = v => YONI_KOOTA.flatMap((r, i) => r.map((x, j) => x === v && i <= j ? YONI_ANIMALS[i] + '-' + YONI_ANIMALS[j] : '')).filter(Boolean).sort().join();
  check('4 points for the same animal only', cells(4) === YONI_ANIMALS.map(a => a + '-' + a).sort().join());
  check('0 points for the seven sworn enemies only', cells(0) === ['horse-buffalo', 'elephant-lion', 'sheep-monkey', 'serpent-mongoose', 'dog-deer', 'cat-rat', 'cow-tiger'].sort().join(), cells(0));
  const k = yoniKoota(mid(0), mid(12));   // Ashvini and Hasta
  check('Ashvini and Hasta: horse and buffalo, 0 points', k.a.animal === 'horse' && k.b.animal === 'buffalo' && k.pts === 0 && k.word === 'sworn enemies', `${k.a.animal}, ${k.b.animal}, ${k.pts}`);
}

// D32 counting direction: Standard (fbfb), Inverted (bfbf), Full Widdershins (bbbb), and all 16 element combinations
{
  const MATRIKAS = ['Brahmi', 'Maheshvari', 'Kaumari', 'Vaishnavi', 'Varahi', 'Indrani', 'Chamunda', 'Mahalakshmi'];
  const stdWant = [[0.1, 3, 'Brahmi', false], [29.9, 10, 'Mahalakshmi', false], [30.1, 11, 'Mahalakshmi', true], [59.9, 4, 'Brahmi', true], [60.1, 7, 'Brahmi', false], [90.1, 3, 'Mahalakshmi', true], [92, 1, 'Indrani', true]];
  check('D32 Standard (fbfb) matches original rule and back flags', stdWant.every(([x, sg, d, bk]) => { const v = E.varga(x, 32, 'fbfb'); return v.sign === sg && v.deity === d && v.back === bk; }));
  const invWant = [[0.1, 3, 'Mahalakshmi', true], [29.9, 8, 'Brahmi', true], [30.1, 11, 'Brahmi', false], [59.9, 6, 'Mahalakshmi', false], [60.1, 7, 'Mahalakshmi', true], [90.1, 3, 'Brahmi', false]];
  check('D32 Inverted (bfbf) reverses every element and Matrika order', invWant.every(([x, sg, d, bk]) => { const v = E.varga(x, 32, 'bfbf'); return v.sign === sg && v.deity === d && v.back === bk; }));
  const widWant = [[0.1, 3, 'Mahalakshmi', true], [30.1, 11, 'Mahalakshmi', true], [60.1, 7, 'Mahalakshmi', true], [90.1, 3, 'Mahalakshmi', true]];
  check('D32 Full Widdershins (bbbb) counts every sign and Matrika backward', widWant.every(([x, sg, d, bk]) => { const v = E.varga(x, 32, 'bbbb'); return v.sign === sg && v.deity === d && v.back === bk; }));
  // All 16 combinations: each element's first 8 parts walk Matrikas forward or backward matching the sign direction
  const all16 = [];
  for (let mask = 0; mask < 16; mask++) {
    const dir = [0, 1, 2, 3].map(i => (mask >> i) & 1 ? 'b' : 'f').join('');
    for (let el = 0; el < 4; el++) {
      const fwd = dir[el] === 'f', seq = Array.from({ length: 8 }, (_, p) => E.varga(el * 30 + (p + 0.5) * (30 / 32), 32, dir));
      const wantDei = fwd ? MATRIKAS : [...MATRIKAS].reverse();
      const s0 = seq[0].sign;
      const signsOk = seq.every((v, p) => v.sign === (s0 + (fwd ? p : 12 - p)) % 12 && v.back === !fwd);
      if (!signsOk || seq.map(v => v.deity).join() !== wantDei.join()) all16.push(`${dir}:${el}`);
    }
  }
  check('D32 all 16 element-direction combinations align signs and Matrikas', all16.length === 0, all16.join(', '));
  check('setD32Dir validates and falls back to Standard', E.setD32Dir('bad') === 'fbfb' && E.setD32Dir('ffbb') === 'ffbb' && E.getD32Dir() === 'ffbb' && E.varga(0.1, 32).deity === 'Brahmi' && E.varga(60.1, 32).deity === 'Mahalakshmi' && E.setD32Dir('fbfb') === 'fbfb');
}

if (failed) { console.log(failed + ' check(s) failed'); process.exit(1); }
console.log('all point, figure and yoni checks passed');
