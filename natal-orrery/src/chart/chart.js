// Chart engine: live computation on top of Astronomy Engine (Don Cross).
(function (root) {
  const A = (typeof module !== 'undefined' && module.exports) ? require('./astronomy.node.js') : root.Astronomy;
  const SIGNS = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
  const NAK = ['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Mula','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishta','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];
  const NAK_LORD = ['Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury'];
  const DASHA_YEARS = { Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17 };
  const D32_DEI = ['Brahmi', 'Maheshvari', 'Kaumari', 'Vaishnavi', 'Varahi', 'Indrani', 'Chamunda', 'Mahalakshmi'];
  const D32_STD = 'fbfb', D32_RE = /^[fb]{4}$/; // [fire, earth, air, water]: 'f' forward, 'b' backward
  const d32Valid = dir => typeof dir === 'string' && D32_RE.test(dir);
  const d32Norm = dir => d32Valid(dir) ? dir : D32_STD;
  let D32_DIR = D32_STD;
  // Matches setAyanamsa/setNode/setHouses: holds the open chart's on-screen D32 direction; partner/group views share it unless dir is passed to varga.
  function setD32Dir(dir) { D32_DIR = d32Norm(dir); return D32_DIR; }
  function getD32Dir() { return D32_DIR; }
  const d32Fwd = (s, dir) => (dir === undefined ? D32_DIR : d32Norm(dir))[((s % 4) + 4) % 4] !== 'b';
  const D20_ODD = ['Kali','Gauri','Jaya','Lakshmi','Vijaya','Vimala','Sati','Tara','Jvalamukhi','Shveta','Lalita','Bagalamukhi','Pratyangira','Shachi','Raudri','Bhavani','Varada','Jaya','Tripura','Sumukhi'];
  const D20_EVEN = ['Daya','Medha','Chinnamasta','Pishachini','Dhumavati','Matangi','Bala','Bhadra','Aruna','Anala','Pingala','Chuchuka','Ghora','Varahi','Vaishnavi','Sita','Bhuvaneshvari','Bhairavi','Mangala','Aparajita'];
  const D12_DEI = ['Ganesha','Ashvini Kumaras','Yama','Ahi (the Serpent)'];
  const D3_DEI = ['Narada','Agastya','Durvasa'];
  const D10_DEI = ['Indra','Agni','Yama','Nirriti','Varuna','Vayu','Kubera','Ishana','Brahma','Ananta'];
  const D16_DEI = ['Brahma','Vishnu','Hara','Surya'];
  const D40_DEI = ['Vishnu','Chandra','Marichi','Tvashta','Dhata','Shiva','Ravi','Yama','Yaksha','Gandharva','Kala','Varuna'];
  const D45_DEI = ['Brahma','Shiva','Vishnu'];
  const D24_DEI = ['Skandamata', 'Parashudhara', 'Anala', 'Vishvakarma', 'Bhaga', 'Mitra', 'Mahamaya', 'Antaka', 'Vrishadhvaja', 'Govindarupini', 'Madana', 'Bhima'];
  const D60_DEI = ['Ghora', 'Rakshasa', 'Deva', 'Kubera', 'Yaksha', 'Kinnara', 'Bhrashta', 'Kulaghna', 'Garala', 'Vahni', 'Maya', 'Purishaka', 'Apampati', 'Marutvan', 'Kala', 'Sarpa', 'Amrita', 'Indu', 'Mridu', 'Komala', 'Heramba', 'Brahma', 'Vishnu', 'Maheshvara', 'Deva', 'Ardra', 'Kalinasha', 'Kshitisha', 'Kamalakara', 'Gulika', 'Mrityu', 'Kala', 'Davagni', 'Ghora', 'Yama', 'Kantaka', 'Sudha', 'Amrita', 'Purnachandra', 'Vishadagdha', 'Kulanasha', 'Vamshakshaya', 'Utpata', 'Kalarupa', 'Saumya', 'Komala', 'Shitala', 'Karaladamshtra', 'Chandramukhi', 'Pravina', 'Kalapavaka', 'Dandayudha', 'Nirmala', 'Saumya', 'Krura', 'Atishitala', 'Amrita', 'Payodhi', 'Bhramana', 'Chandrarekha'];
  const BODY = { Sun: A.Body.Sun, Moon: A.Body.Moon, Mercury: A.Body.Mercury, Venus: A.Body.Venus, Mars: A.Body.Mars, Jupiter: A.Body.Jupiter, Saturn: A.Body.Saturn, Uranus: A.Body.Uranus, Neptune: A.Body.Neptune, Pluto: A.Body.Pluto };
  const PLANETS = Object.keys(BODY);
  const YEAR = 365.2422;
  const norm = x => ((x % 360) + 360) % 360;
  const d2r = Math.PI / 180, r2d = 180 / Math.PI;
  const time = date => A.MakeTime(date);
  function lon(name, t) {
    const v = name === 'Moon' ? A.GeoMoon(t) : A.GeoVector(BODY[name], t, true);
    return norm(A.Ecliptic(v).elon);
  }
  function speed(name, t) { const h = 0.01; const a = lon(name, t.AddDays(-h)), b = lon(name, t.AddDays(h)); return (((b - a + 540) % 360) - 180) / (2 * h); }
  const Tc = t => t.tt / 36525;
  // Nutation in longitude, degrees. The planets, the angles and the true node are places on the true equinox of date and hold it
  // already; a mean element or a precessed star does not, so it is added there. Every longitude then counts from the same equinox.
  const nutLon = t => A.e_tilt(t).dpsi / 3600;
  const meanNode0 = t => { const T = Tc(t); return 125.0445479 - 1934.1362891 * T + 0.0020754 * T * T + T ** 3 / 467441 - T ** 4 / 60616000; };
  const meanNode = t => norm(meanNode0(t) + nutLon(t));
  // Mean apogee of the Moon's orbit, projected from the mean orbit plane (inclination 5.145°) onto the ecliptic.
  function meanLilith(t) { const T = Tc(t); const apo = norm(83.3532465 + 4069.0137287*T - 0.0103200*T*T - T**3/80053 + T**4/18999000 + 180); const node = meanNode0(t), i = 5.145396*d2r, u = (apo - node)*d2r; return norm(node + Math.atan2(Math.cos(i)*Math.sin(u), Math.cos(u))*r2d + nutLon(t)); }
  function trueNode(t) {
    const s = A.GeoMoonState(t), rot = A.Rotation_EQJ_ECT(t);
    const p = A.RotateVector(rot, new A.Vector(s.x, s.y, s.z, t)), v = A.RotateVector(rot, new A.Vector(s.vx, s.vy, s.vz, t));
    const hx = p.y * v.z - p.z * v.y, hy = p.z * v.x - p.x * v.z;
    return norm(Math.atan2(hx, -hy) * r2d);
  }
  // Osculating (true) Black Moon Lilith: apogee of the instantaneous geocentric Kepler orbit of the Moon.
  const MU_EM = (398600.4418 + 4902.800066) * 86400 * 86400 / Math.pow(149597870.7, 3);
  function trueLilith(t) {
    const s = A.GeoMoonState(t), rot = A.Rotation_EQJ_ECT(t);
    const p = A.RotateVector(rot, new A.Vector(s.x, s.y, s.z, t)), v = A.RotateVector(rot, new A.Vector(s.vx, s.vy, s.vz, t));
    const r = Math.hypot(p.x, p.y, p.z), v2 = v.x * v.x + v.y * v.y + v.z * v.z, rv = p.x * v.x + p.y * v.y + p.z * v.z;
    const k = (v2 - MU_EM / r) / MU_EM, ex = k * p.x - rv * v.x / MU_EM, ey = k * p.y - rv * v.y / MU_EM;
    return norm(Math.atan2(ey, ex) * r2d + 180);
  }
  // Interpolated (natural) Black Moon Lilith and lunar perigee (Priapus), by the method Swiss Ephemeris uses for its
  // interpolated apogee and perigee: hold the Sun, node and mean apsis where they are, slide the Moon along to where its
  // distance is greatest (or least), and take its longitude there. check/cmp.js holds both to Swiss's values.
  // Moon series: Meeus, Astronomical Algorithms, table 47.A. Each row: multiples of D, M, M', F; longitude (sine, 1e-6 deg); distance (cosine, m).
  const MOON_TERMS = [[0,0,1,0,6288774,-20905355],[2,0,-1,0,1274027,-3699111],[2,0,0,0,658314,-2955968],[0,0,2,0,213618,-569925],[0,1,0,0,-185116,48888],[0,0,0,2,-114332,-3149],[2,0,-2,0,58793,246158],[2,-1,-1,0,57066,-152138],[2,0,1,0,53322,-170733],[2,-1,0,0,45758,-204586],[0,1,-1,0,-40923,-129620],[1,0,0,0,-34720,108743],[0,1,1,0,-30383,104755],[2,0,0,-2,15327,10321],[0,0,1,2,-12528,0],[0,0,1,-2,10980,79661],[4,0,-1,0,10675,-34782],[0,0,3,0,10034,-23210],[4,0,-2,0,8548,-21636],[2,1,-1,0,-7888,24208],[2,1,0,0,-6766,30824],[1,0,-1,0,-5163,-8379],[1,1,0,0,4987,-16675],[2,-1,1,0,4036,-12831],[2,0,2,0,3994,-10445],[4,0,0,0,3861,-11650],[2,0,-3,0,3665,14403],[0,1,-2,0,-2689,-7003],[2,0,-1,2,-2602,0],[2,-1,-2,0,2390,10056],[1,0,1,0,-2348,6322],[2,-2,0,0,2236,-9884],[0,1,2,0,-2120,5751],[0,2,0,0,-2069,0],[2,-2,-1,0,2048,-4950],[2,0,1,-2,-1773,4130],[2,0,0,2,-1595,0],[4,-1,-1,0,1215,-3958],[0,0,2,2,-1110,0],[3,0,-1,0,-892,3258],[2,1,1,0,-810,2616],[4,-1,-2,0,759,-1897],[0,2,-1,0,-713,-2117],[2,2,-1,0,-700,2354],[2,1,-2,0,691,0],[2,-1,0,-2,596,0],[4,0,1,0,549,-1423],[0,0,4,0,537,-1117],[4,-1,0,0,520,-1571],[1,0,-2,0,-487,-1739],[2,1,0,-2,-399,0],[0,0,2,-2,-381,-4421],[1,1,1,0,351,0],[3,0,-2,0,-340,0],[4,0,-3,0,330,0],[2,-1,2,0,327,0],[0,2,1,0,-323,1165],[1,1,-1,0,299,0],[2,0,3,0,294,0],[2,0,-1,-2,0,8752]];
  // How far D, M and F move while the Moon's anomaly M' moves one degree (ratios of the month and year lengths).
  const RATE_D = 27.554549878 / 29.530588861, RATE_M = 27.554549878 / 365.259636, RATE_F = 27.554549878 / 27.212220817;
  function interpLilith(t) { return interpApsis(t, 180); }
  function interpPerigee(t) { return interpApsis(t, 0); }
  // anomaly: where the mean apsis lies, 180 for the apogee and 0 for the perigee; the search starts there.
  function interpApsis(t, anomaly) {
    const T = Tc(t), T2 = T * T, T3 = T2 * T, T4 = T3 * T, ecc = 1 - 0.002516 * T - 0.0000074 * T2;
    const L = 218.3164477 + 481267.88123421 * T - 0.0015786 * T2 + T3 / 538841 - T4 / 65194000;
    const D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T2 + T3 / 545868 - T4 / 113065000;
    const M = 357.5291092 + 35999.0502909 * T - 0.0001536 * T2 + T3 / 24490000;
    const Mm = 134.9633964 + 477198.8675055 * T + 0.0087414 * T2 + T3 / 69699 - T4 / 14712000;
    const F = 93.272095 + 483202.0175233 * T - 0.0036539 * T2 - T3 / 3526000 + T4 / 863310000;
    // Sum of the series with the Moon slid x degrees round the held orbit, plus y degrees of real motion.
    const series = (col, fn, x, y) => {
      let s = 0;
      for (const w of MOON_TERMS) s += w[col] * ecc ** Math.abs(w[1]) * fn((w[0] * (D + x + y * RATE_D) + w[1] * (M + y * RATE_M) + w[2] * (Mm + x + y) + w[3] * (F + x + y * RATE_F)) * d2r);
      return s;
    };
    const dist = (x, y) => series(5, Math.cos, x, y);
    let x = anomaly - norm(Mm), h = 5;
    // Fit a parabola through three distances and step to its vertex. The three are a moment apart in real motion (y), as Swiss
    // samples them, and only the Moon then moves (x): sampling along x instead is up to 26 arcminutes (perigee 209) off Swiss.
    for (let i = 0; i < 8; i++) {
      const a = dist(x, -h), b = dist(x, 0), c = dist(x, h);
      x += h * (a - c) / (2 * (a - 2 * b + c)); h = Math.max(h / 4, 0.05);
    }
    // Meeus's additive terms (Venus, the Earth's flattening, Jupiter), then nutation, for the equinox of date.
    const extra = 3958 * Math.sin((119.75 + 131.849 * T) * d2r) + 1962 * Math.sin((L - F) * d2r) + 318 * Math.sin((53.09 + 479264.29 * T) * d2r);
    return norm(L + x + (series(4, Math.sin, x, 0) + extra) / 1e6 + nutLon(t));
  }
  // Mean lunar perigee (Priapus), projected onto the ecliptic as the mean Black Moon is: exactly opposite it.
  function meanPerigee(t) { return norm(meanLilith(t) + 180); }
  // Selena (White Moon) and Waldemath's Dark Moon: orbital elements from Swiss Ephemeris seorbel.txt (bodies 56 and 58, geocentric).
  // Selena has a 7-year circular ecliptic cycle; Waldemath is Dieter Koch's elements for Dr. Georg Waldemath's hypothetical second Earth moon, separate from Black Moon Lilith.
  function selena(t) { return norm(242.2205555 + 5143.5418158 * Tc(t) + nutLon(t)); }
  function waldemath(t) {
    const ep = 2414290.95827875, tt = t.tt + 2451545.0, T = (tt - ep) / 36525;
    const M = norm(70.3407215 + 109023.2634989 * T) * d2r, e = 0.1587;
    let Ea = M; for (let i = 0; i < 20; i++) Ea -= (Ea - e * Math.sin(Ea) - M) / (1 - e * Math.cos(Ea));
    const nu = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(Ea / 2), Math.sqrt(1 - e) * Math.cos(Ea / 2));
    const u = (8.14049594 + 2393.47417444 * T) * d2r + nu;
    const O = (136.24878256 - 1131.71719709 * T) * d2r, I = 2.5 * d2r;
    const lonEp = Math.atan2(Math.sin(O) * Math.cos(u) + Math.cos(O) * Math.sin(u) * Math.cos(I), Math.cos(O) * Math.cos(u) - Math.sin(O) * Math.sin(u) * Math.cos(I)) * r2d;
    const T0 = (ep - 2451545.0) / 36525, T1 = Tc(t);
    const prec = (5028.796195 * (T1 - T0) + 1.1054348 * (T1 * T1 - T0 * T0)) / 3600;
    return norm(lonEp + prec + nutLon(t));
  }
  // ---------- deep sky: galactic points (IAU J2000 frame), precessed to the date by Astronomy Engine's J2000-to-ecliptic-of-date rotation ----------
  const GAL = {
    center: [266.4168333, -29.0078056],   // Sgr A*, RA 17h45m40.04s, Dec -29°00'28.1"
    pole: [192.85948, 27.12825],          // north galactic pole
    // centre of the Local Supercluster (de Vaucouleurs): the Virgo cluster, taken at M87, RA 12h30m49.42s, Dec +12°23'28.0"
    supergal: [187.7059167, 12.3911111]
  };
  function raDecToEcl(raDeg, decDeg, t) {
    const a = raDeg * d2r, d = decDeg * d2r, rot = A.Rotation_EQJ_ECT(t);
    const v = A.RotateVector(rot, new A.Vector(Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d), t));
    return { lon: norm(Math.atan2(v.y, v.x) * r2d), lat: Math.asin(Math.max(-1, Math.min(1, v.z))) * r2d, v };
  }
  function galactic(t) {
    const gc = raDecToEcl(GAL.center[0], GAL.center[1], t), sg = raDecToEcl(GAL.supergal[0], GAL.supergal[1], t), np = raDecToEcl(GAL.pole[0], GAL.pole[1], t).v;
    // the galactic equator meets the ecliptic along (ecliptic pole) x (galactic pole)
    const l1 = norm(Math.atan2(np.x, -np.y) * r2d), l2 = norm(l1 + 180);
    // the crossing where the galactic equator passes from south to north of the ecliptic, going east
    const asc = (np.x * Math.sin(l1 * d2r) - np.y * Math.cos(l1 * d2r)) > 0 ? l1 : l2; // z of (galactic pole x crossing point): moving north
    const near = sep(asc, gc.lon) < 90 ? asc : norm(asc + 180);
    return { center: { lon: gc.lon, lat: gc.lat }, anti: { lon: norm(gc.lon + 180), lat: -gc.lat }, supergal: { lon: sg.lon, lat: sg.lat }, plane: { asc, desc: norm(asc + 180), gcSide: near, acSide: norm(near + 180) } };
  }
  // Heliocentric ascending nodes of the planets: JPL approximate Keplerian elements, Table 1 (1800-2050, E. M. Standish):
  // inclination and longitude of the ascending node at J2000 with their rates in degrees per Julian century, on the J2000 ecliptic and equinox.
  const STANDISH_NODES = {
    mercury: [7.00497902, -0.00594749, 48.33076593, -0.12534081], venus: [3.39467605, -0.00078890, 76.67984255, -0.27769418],
    mars: [1.84969142, -0.00813131, 49.55953891, -0.29257343], jupiter: [1.30439695, -0.00183714, 100.47390909, 0.20469106],
    saturn: [2.48599187, 0.00193609, 113.66242448, -0.28867794], uranus: [0.77263783, -0.00242939, 74.01692503, 0.04240589],
    neptune: [1.77004347, 0.00035372, 131.78422574, -0.00508664], pluto: [17.14001206, 0.00004818, 110.30393684, -0.01183482]
  };
  // The orbit's pole is carried from the J2000 ecliptic to the true ecliptic and equinox of date (precession and nutation,
  // Astronomy Engine), and the node is where that orbit plane meets the ecliptic of date.
  function planetNodes(t) {
    const T = Tc(t), rot = A.CombineRotation(A.Rotation_ECL_EQJ(), A.Rotation_EQJ_ECT(t)), out = {};
    for (const k in STANDISH_NODES) {
      const [i0, ir, om0, omr] = STANDISH_NODES[k], i = (i0 + ir * T) * d2r, om = (om0 + omr * T) * d2r;
      const h = A.RotateVector(rot, new A.Vector(Math.sin(i) * Math.sin(om), -Math.sin(i) * Math.cos(om), Math.cos(i), t));
      const asc = norm(Math.atan2(h.x, -h.y) * r2d);
      out[k] = { asc, desc: norm(asc + 180) };
    }
    return out;
  }
  // The syzygy before birth: the last new or full moon before the moment, with the Sun's and Moon's longitudes then; lastNew and lastFull carry both kinds for the panels that need each.
  function prenatalSyzygy(date) {
    let q = A.SearchMoonQuarter(A.MakeTime(new Date(date.getTime() - 40 * 864e5))), best = null, lastNew = null, lastFull = null;
    for (let i = 0; i < 8 && q.time.date < date; i++) { if (q.quarter === 0 || q.quarter === 2) { best = q; if (q.quarter === 0) lastNew = q; else lastFull = q; } q = A.NextMoonQuarter(q); }
    if (!best) return null;
    const tt = best.time, sun = lon('Sun', tt), moon = lon('Moon', tt), qd = q => ({ date: q.time.date, sun: lon('Sun', q.time), moon: lon('Moon', q.time), lon: lon('Moon', q.time) });
    return { date: tt.date, full: best.quarter === 2, sun, moon, lon: moon, lastNew: lastNew && qd(lastNew), lastFull: lastFull && qd(lastFull) };
  }
  // Astronomy Engine has no hybrid eclipses, calls a total or annular one partial when the axis of the shadow misses the Earth, and makes
  // the Earth's shadow a little larger than NASA does. These are the eclipses of 1701 to 2200 whose type differs in NASA's catalogues
  // (Espenak and Meeus), by the UT day of the greatest eclipse; none = not an eclipse there. check/eclipses.js holds the result to them.
  const ECLIPSE_FIX = {
    sol: {
      hybrid: [17020724, 17030117, 17050522, 17131217, 17170411, 17171004, 17311229, 17350423, 17351016, 17500108, 17530503, 17531026, 17680119, 17680714, 17710514, 17711106, 17860130, 17890524, 17891117, 18040211, 18070606, 18071129, 18250616, 18251209, 18271020, 18280414, 18430627, 18451030, 18460425, 18541120, 18640506, 18721130, 18901212, 18940406, 19081223, 19090617, 19120417, 19300428, 19861003, 19870329, 20050408, 20131103, 20230420, 20311114, 20491125, 20500520, 20671206, 21640322, 21721017, 21820403, 21901028],
      total: [19280519, 19571023, 19671102, 20430409],
      annular: [19500318, 19570430, 20140429, 20431003, 21041217, 21221228, 21260422, 21410108],
      none: [17180331, 17870714]
    },
    lun: { partial: [18561013], penumbral: [19000613, 19880303, 20420929], none: [18640422] }
  };
  function eclipseKind(sol, e) {
    const day = +e.peak.date.toISOString().slice(0, 10).replace(/-/g, ''), fix = ECLIPSE_FIX[sol ? 'sol' : 'lun'];
    return Object.keys(fix).find(k => fix[k].includes(day)) || e.kind;
  }
  // The solar (sol true) or lunar eclipses between two moments, oldest first: { sol, kind, date, lon }, lon being that of the eclipsed body
  function eclipses(sol, from, to) {
    const out = [], next = sol ? A.NextGlobalSolarEclipse : A.NextLunarEclipse;
    for (let e = (sol ? A.SearchGlobalSolarEclipse : A.SearchLunarEclipse)(A.MakeTime(from)); e && e.peak.date < to; e = next(e.peak)) {
      const kind = eclipseKind(sol, e);
      if (kind !== 'none') out.push({ sol, kind, date: e.peak.date, lon: lon(sol ? 'Sun' : 'Moon', e.peak) });
    }
    return out;
  }
  // The last solar and the last lunar eclipse before the moment.
  function prenatalEclipses(date) {
    const last = sol => eclipses(sol, new Date(date.getTime() - 400 * 864e5), date).pop() || null;
    return { solar: last(true), lunar: last(false) };
  }
  // Mean planetary mandoccas (Simon et al. 1994 / Swiss Ephemeris J2000 mean elements projected onto the ecliptic).
  const MANDOCCA_ELEMS = {
    apo_mercury: [7.00487, 77.456119, 48.330766, 1.55547, 1.18520],
    apo_venus:   [3.39471, 131.563703, 76.679920, 1.40708, 0.90010],
    apo_mars:    [1.84973, 336.060234, 49.558093, 1.84075, 0.77250],
    apo_jupiter: [1.30327, 14.331207, 100.464407, 1.61289, 1.01820],
    apo_saturn:  [2.48888, 93.057237, 113.665503, 1.96375, 0.87320],
    apo_uranus:  [0.77320, 173.005291, 74.005957, 1.48439, 0.49810],
    apo_neptune: [1.76995, 48.120276, 131.784057, 1.42278, 1.10000],
    apo_pluto:   [17.14175, 224.518000, 110.303470, 1.39700, 1.39700]
  };
  function mandoccas(t) {
    const T = Tc(t), nut = nutLon(t), out = { apo_sun: norm(102.937348 + 1.71946 * T + nut) };
    for (const k in MANDOCCA_ELEMS) {
      const [inc, vp0, om0, vpr, omr] = MANDOCCA_ELEMS[k];
      const vp = vp0 + vpr * T, om = om0 + omr * T, u = ((vp + 180) - om) * d2r, ir = inc * d2r;
      out[k] = norm(om + Math.atan2(Math.cos(ir) * Math.sin(u), Math.cos(u)) * r2d + nut);
    }
    return out;
  }
  function lots(pts, mcBelow) {
    const asc = pts.Ascendant.lon, sun = pts.Sun.lon, moon = pts.Moon.lon, ven = pts.Venus.lon, mer = pts.Mercury.lon;
    const day = risen(sun, asc, mcBelow);
    const fortune = norm(day ? asc + moon - sun : asc + sun - moon);
    const spirit = norm(day ? asc + sun - moon : asc + moon - sun);
    const eros = norm(day ? asc + ven - spirit : asc + spirit - ven);
    const necessity = norm(day ? asc + fortune - mer : asc + mer - fortune);
    return { 'Lot of Fortune': fortune, 'Lot of Spirit': spirit, 'Lot of Eros': eros, 'Lot of Necessity': necessity };
  }
  const obliq = t => A.e_tilt(t).tobl;
  // Lahiri from the true equinox of date: the mean value (23.85709° at J2000, as in Swiss Ephemeris) and the nutation, so that
  // taking it from a longitude takes the nutation out again. check/sidereal.js holds it to Swiss Ephemeris.
  function lahiri0(t) { const T = Tc(t); return 23.85709 + (5029.0966 * T + 1.11113 * T * T) / 3600 + nutLon(t); }
  // The page's ayanamsa. Lahiri unless setAyanamsa gives another, as a function of the date; it holds for every chart after it.
  let AYF = null;
  const setAyanamsa = f => { AYF = f || null; };
  const lahiri = t => (AYF ? AYF(t.date) : lahiri0(t));
  // The Ascendant: of the two degrees of the ecliptic on the horizon, the one in the east, which rises. The formula gives the other one
  // at times inside the polar circles, when the Midheaven is below the horizon; the rising one is always less than 180° ahead of the
  // Midheaven (check/houses.js holds 40 polar charts to Swiss Ephemeris). ramc, lat and mc in degrees, e in radians.
  function ascendant(ramc, lat, mc, e) { const a = risingPoint(ramc + 90, lat, e * r2d); return norm(a - mc) > 180 ? norm(a + 180) : a; }
  // Whether the Midheaven is below the horizon: its declination is then more than 90° from the latitude. mc and lat in degrees, e in radians.
  function mcBelow(mc, lat, e) { return Math.abs(lat - Math.asin(Math.sin(mc * d2r) * Math.sin(e)) * r2d) > 90; }
  // Whether a degree of the ecliptic is above the horizon. The half on the Midheaven's side is up, unless the Midheaven itself is down.
  function risen(lon, asc, mcBelow) { return (norm(asc - lon) < 180) !== !!mcBelow; }
  function angles(t, lat, lng) {
    const ramc = norm(A.SiderealTime(t) * 15 + lng), e = obliq(t) * d2r, R = ramc * d2r;
    const mc = norm(Math.atan2(Math.sin(R), Math.cos(R) * Math.cos(e)) * r2d);
    const asc = ascendant(ramc, lat, mc, e);
    return { mc, asc, ramc, e, mcBelow: mcBelow(mc, lat, e) };
  }
  function placidus(t, lat, lng) {
    const { mc, asc, ramc, e } = angles(t, lat, lng), ph = lat * d2r;
    function cusp(off, frac, above) {
      let ra = ramc + off;
      for (let i = 0; i < 80; i++) {
        const lam = Math.atan2(Math.sin(ra * d2r), Math.cos(ra * d2r) * Math.cos(e));
        const dec = Math.asin(Math.sin(e) * Math.sin(lam));
        let x = -Math.tan(ph) * Math.tan(dec); if (Math.abs(x) > 1) return NaN;
        const ad = Math.asin(-x) * r2d, sa = above ? 90 + ad : 90 - ad;
        const nw = above ? ramc + frac * sa : ramc + 180 - frac * sa;
        if (Math.abs(nw - ra) < 1e-8) { ra = nw; break; } ra = nw;
      }
      return norm(Math.atan2(Math.sin(ra * d2r), Math.cos(ra * d2r) * Math.cos(e)) * r2d);
    }
    const c = { 1: asc, 10: mc, 4: norm(mc + 180), 7: norm(asc + 180), 11: cusp(30, 1 / 3, true), 12: cusp(60, 2 / 3, true), 2: cusp(120, 2 / 3, false), 3: cusp(150, 1 / 3, false) };
    c[5] = norm(c[11] + 180); c[6] = norm(c[12] + 180); c[8] = norm(c[2] + 180); c[9] = norm(c[3] + 180);
    return [1,2,3,4,5,6,7,8,9,10,11,12].map(h => c[h]);
  }
  // The ecliptic point that rises at this oblique ascension under this pole, closed form — the inverse of the oblique-ascension scan; houseCusps's non-Placidus systems and the hyleg panel's vital sector use it. Angles in degrees.
  function risingPoint(oa, pole, e) { const R = (oa - 90) * d2r, er = e * d2r, pr = pole * d2r; return norm(Math.atan2(Math.cos(R), -(Math.sin(R) * Math.cos(er) + Math.tan(pr) * Math.sin(er))) * r2d); }
  // Other house systems, from the same angles. Each gives cusps 11, 12, 2 and 3; the opposite ones follow.
  let HSYS = 'placidus';
  const setHouses = v => { HSYS = v || 'placidus'; };
  function houseCusps(t, lat, lng, sys = HSYS) {
    if (sys === 'placidus') return placidus(t, lat, lng);
    const { mc, asc, ramc, e } = angles(t, lat, lng), ph = lat * d2r;
    if (sys === 'whole' || sys === 'equal') { const s = sys === 'whole' ? Math.floor(asc / 30) * 30 : asc; return [...Array(12)].map((_, i) => norm(s + i * 30)); }
    const at = (oa, pole) => risingPoint(oa, pole / d2r, e / d2r); // the ecliptic point rising at this oblique ascension under this pole (e and pole here are radians)
    const ra = x => norm(Math.atan2(Math.sin(x * d2r), Math.cos(x * d2r) * Math.cos(e)) * r2d); // right ascension to longitude
    if (sys === 'morinus') return [...Array(12)].map((_, i) => { const R = (ramc + 90 + 30 * i) * d2r; return norm(Math.atan2(Math.sin(R) * Math.cos(e), Math.cos(R)) * r2d); }); // the equator in twelve from the meridian, carried over by circles through the ecliptic's poles
    let q; // [11, 12, 2, 3]
    if (sys === 'porphyry') { const a = norm(asc - mc) / 3, b = norm(mc + 180 - asc) / 3; q = [mc + a, mc + 2 * a, asc + b, asc + 2 * b]; }
    else if (sys === 'regiomontanus') { const a = Math.atan(Math.tan(ph) / 2), b = Math.atan(Math.tan(ph) * Math.sqrt(3) / 2); q = [at(ramc + 30, a), at(ramc + 60, b), at(ramc + 120, b), at(ramc + 150, a)]; }
    else if (sys === 'topocentric') { const a = Math.atan(Math.tan(ph) / 3), b = Math.atan(Math.tan(ph) * 2 / 3); q = [at(ramc + 30, a), at(ramc + 60, b), at(ramc + 120, b), at(ramc + 150, a)]; } // Polich and Page
    else if (sys === 'campanus') { const a = Math.asin(Math.sin(ph) / 2), b = Math.asin(Math.sqrt(3) / 2 * Math.sin(ph)), xa = Math.atan(Math.sqrt(3) / Math.cos(ph)) * r2d, xb = Math.atan(1 / Math.sqrt(3) / Math.cos(ph)) * r2d; q = [at(ramc + 90 - xa, a), at(ramc + 90 - xb, b), at(ramc + 90 + xb, b), at(ramc + 90 + xa, a)]; }
    else if (sys === 'koch') { const s = Math.sin(mc * d2r) * Math.sin(e) / Math.cos(ph), c = Math.atan(Math.tan(ph) / Math.sqrt(1 - s * s)), ad = Math.asin(Math.sin(c) * s) * r2d / 3; q = [at(ramc + 30 - 2 * ad, ph), at(ramc + 60 - ad, ph), at(ramc + 120 + ad, ph), at(ramc + 150 + 2 * ad, ph)]; }
    else { const dec = Math.asin(Math.sin(asc * d2r) * Math.sin(e)), sda = Math.acos(-Math.tan(ph) * Math.tan(dec)) * r2d, d = sda / 3, n = (180 - sda) / 3; q = [ra(ramc + d), ra(ramc + 2 * d), ra(ramc + 180 - 2 * n), ra(ramc + 180 - n)]; } // Alcabitius
    const [c11, c12, c2, c3] = q.map(norm);
    return [asc, c2, c3, norm(mc + 180), norm(c11 + 180), norm(c12 + 180), norm(asc + 180), norm(c2 + 180), norm(c3 + 180), mc, c11, c12];
  }
  // The Vertex, where the prime vertical meets the ecliptic in the west, and the East Point, the degree rising at the equator at that moment.
  function vertexEast(date, lat, lng) {
    const { ramc, e, mc } = angles(time(date), lat, lng), eps = e * r2d; let vx = risingPoint(ramc - 90, lat >= 0 ? 90 - lat : -90 - lat, eps);
    if (Math.abs(lat) <= eps && norm(vx - mc) < 180) vx = norm(vx + 180); // in the tropics it can fall in the east, and is taken back to the west
    return { vertex: vx, east: risingPoint(ramc + 90, 0, eps) };
  }
  // Inside the polar circles a system can give no cusp at all, or cusps that do not follow one another round the zodiac.
  const cuspsInOrder = c => c.every(isFinite) && Math.abs(c.reduce((sum, x, i) => sum + norm(c[(i + 1) % 12] - x), 0) - 360) < 1e-6;
  // Whether a system's own cusps can be used. Beyond the polar circle some degrees never rise, which leaves Placidus and Koch undefined, and the
  // systems that turn the circle about the meridian point lose their order when the Midheaven is below the horizon.
  function housesHold(cusps, lat, ang, sys = HSYS) {
    if (['placidus', 'koch'].includes(sys) && Math.abs(lat) >= 90 - ang.e * r2d) return false;
    if (['regiomontanus', 'campanus', 'topocentric'].includes(sys) && ang.mcBelow) return false;
    return cuspsInOrder(cusps);
  }
  function houseOf(l, cusps) { for (let h = 0; h < 12; h++) { const a = cusps[h], b = cusps[(h + 1) % 12]; if (norm(l - a) < norm(b - a)) return h + 1; } return 12; }
  const sign = l => SIGNS[Math.floor(norm(l) / 30)];
  const degIn = l => norm(l) % 30;
  function nak(sid) { const i = Math.floor(norm(sid) / (40 / 3)); return { i, name: NAK[i], pada: Math.floor((norm(sid) % (40 / 3)) / (10 / 3)) + 1, lord: NAK_LORD[i % 9] }; }
  function varga(sid, n, dir) {
    sid = norm(sid); const s = Math.floor(sid / 30), d = sid % 30;
    if (n === 1) return { sign: s, part: 0 };
    if (n === 9) { const w = 10 / 3, p = Math.floor(d / w); return { sign: Math.floor(sid * 9 / 30) % 12, part: p, edge: Math.min(d - p * w, (p + 1) * w - d) }; }
    if (n === 10) { const p = Math.floor(d / 3); return { sign: (s % 2 === 0 ? s + p : s + 8 + p) % 12, part: p, deity: D10_DEI[s % 2 === 0 ? p : 9 - p], edge: Math.min(d - p * 3, (p + 1) * 3 - d) }; }
    if (n === 12) { const p = Math.floor(d / 2.5); return { sign: (s + p) % 12, part: p, deity: D12_DEI[p % 4], edge: Math.min(d - p * 2.5, (p + 1) * 2.5 - d) }; }
    if (n === 16) { const p = Math.floor(d / 1.875); return { sign: ([0, 4, 8][s % 3] + p) % 12, part: p, deity: D16_DEI[s % 2 === 0 ? p % 4 : 3 - (p % 4)], edge: Math.min(d - p * 1.875, (p + 1) * 1.875 - d) }; }
    if (n === 40) { const p = Math.floor(d / 0.75); return { sign: ((s % 2 === 0 ? 0 : 6) + p) % 12, part: p, deity: D40_DEI[s % 2 === 0 ? p % 12 : 11 - (p % 12)], edge: Math.min(d - p * 0.75, (p + 1) * 0.75 - d) }; }
    if (n === 20) { const p = Math.floor(d / 1.5); const start = [0, 8, 4][s % 3]; return { sign: (start + p) % 12, part: p, deity: (s % 2 === 0 ? D20_ODD : D20_EVEN)[p], edge: Math.min(d - p * 1.5, (p + 1) * 1.5 - d) }; }
    if (n === 24) { const p = Math.floor(d / 1.25); return { sign: ((s % 2 === 0 ? 4 : 3) + p) % 12, part: p, deity: D24_DEI[s % 2 === 0 ? p % 12 : 11 - (p % 12)], edge: Math.min(d - p * 1.25, (p + 1) * 1.25 - d) }; }
    if (n === 30) { const T = s % 2 === 0 ? [[5, 0, 'Agni: her eyes'], [10, 10, 'Vayu: her ears'], [18, 8, 'Indra: her waist'], [25, 2, 'Kubera: her nose'], [30, 6, 'Varuna: her shins']] : [[5, 1, 'Varuna: her shins'], [12, 5, 'Kubera: her nose'], [20, 11, 'Indra: her waist'], [25, 9, 'Vayu: her ears'], [30, 7, 'Agni: her eyes']]; let lo = 0; for (let i = 0; i < 5; i++) { const [hi, sg, nm] = T[i]; if (d < hi) return { sign: sg, part: i, deity: nm, edge: Math.min(d - lo, hi - d) }; lo = hi; } }
    if (n === 60) { const p = Math.floor(d * 2); return { sign: (s + p) % 12, part: p, deity: D60_DEI[s % 2 === 0 ? p : 59 - p], edge: Math.min(d - p / 2, (p + 1) / 2 - d) }; }
    if (n === 2) { const p = d < 15 ? 0 : 1; return { sign: ((s % 2 === 0) === (p === 0)) ? 4 : 3, part: p, edge: Math.min(d - p * 15, (p + 1) * 15 - d) }; }
    if (n === 3) { const p = Math.floor(d / 10); return { sign: (s + 4 * p) % 12, part: p, deity: D3_DEI[p], edge: Math.min(d - p * 10, (p + 1) * 10 - d) }; }
    if (n === 4) { const p = Math.floor(d / 7.5); return { sign: (s + 3 * p) % 12, part: p, edge: Math.min(d - p * 7.5, (p + 1) * 7.5 - d) }; }
    if (n === 5) { const p = Math.floor(d / 6); return { sign: (s % 2 === 0 ? [0, 10, 8, 2, 6] : [1, 5, 11, 9, 7])[p], part: p, edge: Math.min(d - p * 6, (p + 1) * 6 - d) }; }
    if (n === 6) { const p = Math.floor(d / 5); return { sign: ((s % 2 === 0 ? 0 : 6) + p) % 12, part: p, edge: Math.min(d - p * 5, (p + 1) * 5 - d) }; }
    if (n === 7) { const w = 30 / 7, p = Math.floor(d / w); return { sign: ((s % 2 === 0 ? s : s + 6) + p) % 12, part: p, edge: Math.min(d - p * w, (p + 1) * w - d) }; }
    if (n === 8) { const p = Math.floor(d / 3.75); return { sign: ([0, 8, 4][s % 3] + p) % 12, part: p, edge: Math.min(d - p * 3.75, (p + 1) * 3.75 - d) }; }
    if (n === 11 || n === 81 || n === 108 || n === 150) { const w = 30 / n, p = Math.floor(d / w); return { sign: Math.floor(sid / w) % 12, part: p, edge: Math.min(d - p * w, (p + 1) * w - d) }; }
    if (n === 27) { const w = 30 / 27, p = Math.floor(d / w); return { sign: ([0, 3, 6, 9][s % 4] + p) % 12, part: p, edge: Math.min(d - p * w, (p + 1) * w - d) }; }
    // D32 is this page's own: the 8th house again, two rounds on (32 = 24 + 8, as 20 = 12 + 8); it starts in the water signs in the order D20 uses for the fire signs.
    // By default (Standard, 'fbfb') fire and air count forward and earth and water backward; experimental presets or custom per-element directions override this, and the eight Matrikas follow the same direction.
    if (n === 32) { const w = 30 / 32, p = Math.floor(d / w), fwd = d32Fwd(s, dir); return { sign: ([3, 11, 7][s % 3] + (fwd ? p : 36 - p)) % 12, part: p, deity: D32_DEI[fwd ? p % 8 : 7 - (p % 8)], edge: Math.min(d - p * w, (p + 1) * w - d), back: !fwd }; }
    if (n === 45) { const w = 30 / 45, p = Math.floor(d / w); return { sign: ([0, 4, 8][s % 3] + p) % 12, part: p, deity: D45_DEI[([0, 1, 2][s % 3] + p) % 3], edge: Math.min(d - p * w, (p + 1) * w - d) }; }
    if (n === 144) { const p1 = Math.floor(d / 2.5), l12 = ((s + p1) % 12) * 30 + (d - p1 * 2.5) * 12, s2 = Math.floor(l12 / 30), d2 = l12 % 30, p2 = Math.floor(d2 / 2.5); return { sign: (s2 + p2) % 12, part: p1 * 12 + p2, edge: Math.min(d2 - p2 * 2.5, (p2 + 1) * 2.5 - d2) / 12 }; }
    throw new Error('varga ' + n);
  }
  function gandanta(sid) { const s = Math.floor(norm(sid) / 30), d = norm(sid) % 30; return ([3, 7, 11].includes(s) && d >= 80 / 3) || ([0, 4, 8].includes(s) && d < 10 / 3); }
  function sep(a, b) { const d = Math.abs(norm(a - b)); return Math.min(d, 360 - d); }
  const ASPECTS = [['Conjunction', 0, '☌'], ['Sextile', 60, '⚹'], ['Square', 90, '□'], ['Trine', 120, '△'], ['Opposition', 180, '☍']];
  function aspect(a, b, orb) { const s = sep(a, b); for (const [n, ang, g] of ASPECTS) if (Math.abs(s - ang) <= orb) return { type: n, glyph: g, exact: ang, orb: Math.abs(s - ang) }; return null; }
  // A full chart at a moment and place.
  // The chart's node: 'true' (osculating, with the wobble) or 'mean' (the smooth average). setNode holds for every chart after it.
  // 'Other Node' is the version not chosen.
  let NODE = 'true';
  const setNode = v => { NODE = v === 'mean' ? 'mean' : 'true'; };
  const nodeLon = (t, v = NODE) => (v === 'mean' ? meanNode(t) : trueNode(t));
  function chart(date, lat, lng, opts = {}) {
    const t = time(date), ay = lahiri(t), ang = angles(t, lat, lng);
    let cusps = houseCusps(t, lat, lng), wholeSign = HSYS === 'whole', houseFallback = false;
    if (!housesHold(cusps, lat, ang)) { wholeSign = houseFallback = true; const s0 = Math.floor(ang.asc / 30); cusps = [...Array(12)].map((_, i) => ((s0 + i) % 12) * 30); }
    const pts = {};
    for (const p of PLANETS) pts[p] = { lon: lon(p, t), speed: speed(p, t) };
    pts['North Node'] = { lon: nodeLon(t) };
    pts['South Node'] = { lon: norm(pts['North Node'].lon + 180) };
    pts['Other Node'] = { lon: nodeLon(t, NODE === 'mean' ? 'true' : 'mean') };
    pts['Lilith'] = { lon: meanLilith(t) };
    pts['Interp Lilith'] = { lon: opts.fast ? meanLilith(t) : interpLilith(t) };
    pts['True Lilith'] = { lon: trueLilith(t) };
    pts['Ascendant'] = { lon: ang.asc }; pts['Midheaven'] = { lon: ang.mc };
    const mds = mandoccas(t); for (const mk in mds) pts[mk] = { lon: mds[mk] };
    const gal = galactic(t); pts['Galactic Center'] = { lon: gal.center.lon, lat: gal.center.lat }; pts['Galactic Anticenter'] = { lon: gal.anti.lon, lat: gal.anti.lat }; pts['Super-Galactic Center'] = { lon: gal.supergal.lon, lat: gal.supergal.lat };
    const pn = planetNodes(t); for (const k in pn) { pts['pan_' + k] = { lon: pn[k].asc }; pts['pdn_' + k] = { lon: pn[k].desc }; }
    pts['Mean Perigee'] = { lon: meanPerigee(t) }; pts['Interp Perigee'] = { lon: opts.fast ? meanPerigee(t) : interpPerigee(t) };
    pts['Selena'] = { lon: selena(t) }; pts['Dark Moon (Waldemath)'] = { lon: waldemath(t) };
    const lts = lots(pts, ang.mcBelow); for (const lk in lts) pts[lk] = { lon: lts[lk] };
    for (const k in pts) { const P = pts[k]; P.sid = norm(P.lon - ay); P.house = houseOf(P.lon, cusps); P.sign = sign(P.lon); P.deg = degIn(P.lon); P.nak = nak(P.sid); P.retro = P.speed !== undefined && P.speed < 0; }
    return { date, t, lat, lng, cusps, wholeSign, houseFallback, mcBelow: ang.mcBelow, ayanamsa: ay, pts, galPlane: gal.plane };
  }
  function vimshottari(birthDate, moonSid) {
    const nk = nak(moonSid), lords = NAK_LORD, start = nk.i % 9;
    const frac = (norm(moonSid) % (40 / 3)) / (40 / 3);
    const out = []; let cursor = birthDate.getTime() - frac * DASHA_YEARS[lords[start]] * YEAR * 864e5;
    for (let k = 0; k < 18; k++) {
      const lord = lords[(start + k) % 9], yrs = DASHA_YEARS[lord], begin = cursor, end = cursor + yrs * YEAR * 864e5;
      const antar = []; let c2 = begin;
      for (let j = 0; j < 9; j++) {
        const al = lords[(start + k + j) % 9], aYrs = yrs * DASHA_YEARS[al] / 120, len = aYrs * YEAR * 864e5;
        const praty = []; let c3 = c2;
        for (let m = 0; m < 9; m++) {
          const pl = lords[(start + k + j + m) % 9], pLen = aYrs * DASHA_YEARS[pl] / 120 * YEAR * 864e5;
          praty.push({ lord: pl, start: new Date(c3), end: new Date(c3 + pLen) }); c3 += pLen;
        }
        antar.push({ lord: al, start: new Date(c2), end: new Date(c2 + len), praty }); c2 += len;
      }
      out.push({ lord, start: new Date(begin), end: new Date(end), antar }); cursor = end;
    }
    return out;
  }
  const YOGINIS = [
    ['Mangala', 'Moon', 1], ['Pingala', 'Sun', 2], ['Dhanya', 'Jupiter', 3], ['Bhramari', 'Mars', 4],
    ['Bhadrika', 'Mercury', 5], ['Ulka', 'Saturn', 6], ['Siddha', 'Venus', 7], ['Sankata', 'Rahu', 8]
  ];
  function yoginiDasha(birthDate, moonSid) {
    const nk = nak(moonSid), start = (nk.i + 3) % 8;
    const frac = (norm(moonSid) % (40 / 3)) / (40 / 3);
    const out = []; let cursor = birthDate.getTime() - frac * YOGINIS[start][2] * YEAR * 864e5;
    for (let k = 0; k < 28; k++) {
      const [name, ruler, yrs] = YOGINIS[(start + k) % 8], begin = cursor, end = cursor + yrs * YEAR * 864e5;
      const antar = []; let c2 = begin;
      for (let j = 0; j < 8; j++) {
        const [an, ar, ay] = YOGINIS[(start + k + j) % 8], len = (yrs * ay / 36) * YEAR * 864e5;
        antar.push({ name: an, ruler: ar, start: new Date(c2), end: new Date(c2 + len) }); c2 += len;
      }
      out.push({ name, ruler, yrs, start: new Date(begin), end: new Date(end), antar }); cursor = end;
    }
    return out;
  }
  const FIRDAR_DAY = [['Sun', 10], ['Venus', 8], ['Mercury', 13], ['Moon', 9], ['Saturn', 11], ['Jupiter', 12], ['Mars', 7], ['North Node', 3], ['South Node', 2]];
  const FIRDAR_NIGHT = [['Moon', 9], ['Saturn', 11], ['Jupiter', 12], ['Mars', 7], ['Sun', 10], ['Venus', 8], ['Mercury', 13], ['North Node', 3], ['South Node', 2]];
  const FIRDAR_SUB7 = ['Sun', 'Venus', 'Mercury', 'Moon', 'Saturn', 'Jupiter', 'Mars'];
  function firdaria(birthDate, ascLon, sunLon, mcBelow) {
    const isDay = risen(sunLon, ascLon, mcBelow), seq = isDay ? FIRDAR_DAY : FIRDAR_NIGHT;
    const out = []; let cursor = birthDate.getTime();
    for (let c = 0; c < 2; c++) {
      for (const [lord, yrs] of seq) {
        const begin = cursor, end = cursor + yrs * YEAR * 864e5, subs = [];
        const pIdx = FIRDAR_SUB7.indexOf(lord);
        if (pIdx >= 0) {
          const sLen = (yrs / 7) * YEAR * 864e5;
          for (let s = 0; s < 7; s++) subs.push({ lord: FIRDAR_SUB7[(pIdx + s) % 7], start: new Date(begin + s * sLen), end: new Date(begin + (s + 1) * sLen) });
        } else subs.push({ lord, start: new Date(begin), end: new Date(end) });
        out.push({ lord, yrs, isDay, start: new Date(begin), end: new Date(end), subs });
        cursor = end;
      }
    }
    return out;
  }
  const TRAD_RULERS = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
  function profection(birthDate, onDate, ascTrop, ascSid) {
    const exact = Math.max(0, (onDate.getTime() - birthDate.getTime()) / (YEAR * 864e5));
    const age = Math.floor(exact), house = (age % 12) + 1, mIdx = Math.floor((exact - age) * 12);
    const tropSign = (Math.floor(norm(ascTrop) / 30) + house - 1) % 12;
    const sidSign = (Math.floor(norm(ascSid) / 30) + house - 1) % 12;
    const mSign = (tropSign + mIdx) % 12, mSidSign = (sidSign + mIdx) % 12;
    const yrStart = new Date(birthDate.getTime() + age * YEAR * 864e5);
    const yrEnd = new Date(birthDate.getTime() + (age + 1) * YEAR * 864e5);
    return { age, exact, house, tropSign, lord: TRAD_RULERS[tropSign], sidSign, sidLord: TRAD_RULERS[sidSign], monthHouse: ((house - 1 + mIdx) % 12) + 1, monthSign: mSign, monthLord: TRAD_RULERS[mSign], monthSidSign: mSidSign, start: yrStart, end: yrEnd };
  }
  function midpoint(a, b) { return norm(a + (((b - a + 540) % 360) - 180) / 2); }
  function compositePlacidus(mcMid, ascTarget, latMid, dateRef) {
    const t = time(dateRef), e = obliq(t) * d2r, ph = latMid * d2r;
    const tryMC = mcTry => {
      const ramc = norm(Math.atan2(Math.sin(mcTry * d2r) * Math.cos(e), Math.cos(mcTry * d2r)) * r2d);
      const asc = ascendant(ramc, latMid, mcTry, e);
      function cusp(off, frac, above) {
        let ra = ramc + off;
        for (let i = 0; i < 80; i++) {
          const lam = Math.atan2(Math.sin(ra * d2r), Math.cos(ra * d2r) * Math.cos(e));
          const dec = Math.asin(Math.sin(e) * Math.sin(lam));
          const x = -Math.tan(ph) * Math.tan(dec); if (Math.abs(x) > 1) return NaN;
          const ad = Math.asin(-x) * r2d, sa = above ? 90 + ad : 90 - ad;
          const nw = above ? ramc + frac * sa : ramc + 180 - frac * sa;
          if (Math.abs(nw - ra) < 1e-8) { ra = nw; break; } ra = nw;
        }
        return norm(Math.atan2(Math.sin(ra * d2r), Math.cos(ra * d2r) * Math.cos(e)) * r2d);
      }
      const c = { 1: asc, 10: mcTry, 4: norm(mcTry + 180), 7: norm(asc + 180), 11: cusp(30, 1 / 3, true), 12: cusp(60, 2 / 3, true), 2: cusp(120, 2 / 3, false), 3: cusp(150, 1 / 3, false) };
      c[5] = norm(c[11] + 180); c[6] = norm(c[12] + 180); c[8] = norm(c[2] + 180); c[9] = norm(c[3] + 180);
      const arr = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(h => c[h]);
      if (!housesHold(arr, latMid, { e, mcBelow: mcBelow(mcTry, latMid, e) }, 'placidus')) {
        const s0 = Math.floor(asc / 30);
        return { asc, mc: mcTry, wholeSign: true, cusps: [...Array(12)].map((_, i) => ((s0 + i) % 12) * 30) };
      }
      return { asc, mc: mcTry, wholeSign: false, cusps: arr };
    };
    const r1 = tryMC(mcMid);
    return sep(r1.asc, ascTarget) <= 90 ? r1 : tryMC(norm(mcMid + 180));
  }
  function eclToHor(lonDeg, latDeg, date, geoLat, geoLng) {
    const t = time(date), eps = obliq(t) * d2r, lam = lonDeg * d2r, bet = latDeg * d2r;
    const sinDec = Math.sin(bet) * Math.cos(eps) + Math.cos(bet) * Math.sin(eps) * Math.sin(lam);
    const dec = Math.asin(Math.max(-1, Math.min(1, sinDec)));
    const ra = norm(Math.atan2(Math.sin(lam) * Math.cos(eps) - Math.tan(bet) * Math.sin(eps), Math.cos(lam)) * r2d);
    const lst = norm(A.SiderealTime(t) * 15 + geoLng);
    const haDeg = ((lst - ra + 540) % 360) - 180, ha = haDeg * d2r, phi = geoLat * d2r;
    const sinAlt = Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(ha);
    const alt = Math.asin(Math.max(-1, Math.min(1, sinAlt))) * r2d;
    const az = norm(Math.atan2(-Math.sin(ha) * Math.cos(dec), Math.cos(phi) * Math.sin(dec) - Math.sin(phi) * Math.cos(dec) * Math.cos(ha)) * r2d);
    return { ra, dec: dec * r2d, alt, az, haDeg, lst };
  }
  function bodyEcl(name, date) {
    const t = time(date);
    const v = name === 'Moon' ? A.GeoMoon(t) : A.GeoVector(BODY[name], t, true);
    const ec = A.Ecliptic(v);
    return { lon: norm(ec.elon), lat: ec.elat, dist: v.Length(), x: ec.vec.x, y: ec.vec.y, z: ec.vec.z };
  }
  function helioEcl(name, date) {
    const t = time(date);
    if (name === 'Sun') return { lon: 0, lat: 0, dist: 0, x: 0, y: 0, z: 0 };
    const b = name === 'Earth' ? A.Body.Earth : BODY[name];
    const v = A.HelioVector(b, t), ec = A.Ecliptic(v);
    return { lon: norm(ec.elon), lat: ec.elat, dist: v.Length(), x: ec.vec.x, y: ec.vec.y, z: ec.vec.z };
  }
  function orbitRingHelio(name, date, steps = 72) {
    const per = A.PlanetOrbitalPeriod(name), pts = [];
    let rMin = Infinity, rMax = -1, pPeri = null, pApo = null;
    for (let i = 0; i <= steps; i++) {
      const dt = new Date(date.getTime() + (i / steps - 0.5) * per * 864e5);
      const p = helioEcl(name, dt);
      pts.push(p);
      if (p.dist < rMin) { rMin = p.dist; pPeri = p; }
      if (p.dist > rMax) { rMax = p.dist; pApo = p; }
    }
    return { pts, peri: pPeri, apo: pApo };
  }
  function solveParans(birthUtc, geoLat, geoLng, alfStars, maxDiffMin = 2.5) {
    const t0 = time(birthUtc), eps = obliq(t0) * d2r, phi = geoLat * d2r;
    const lst0 = norm(A.SiderealTime(t0) * 15 + geoLng);
    const MIN_PER_LST_DEG = 1436.06817 / 360;
    const starCardinals = (lonDeg, latDeg) => {
      const lam = lonDeg * d2r, bet = latDeg * d2r;
      const dec = Math.asin(Math.max(-1, Math.min(1, Math.sin(bet) * Math.cos(eps) + Math.cos(bet) * Math.sin(eps) * Math.sin(lam))));
      const ra = norm(Math.atan2(Math.sin(lam) * Math.cos(eps) - Math.tan(bet) * Math.sin(eps), Math.cos(lam)) * r2d);
      const ev = [{ evt: 'Culminates', lst: ra }, { evt: 'Anti-culminates', lst: norm(ra + 180) }];
      const cH = -Math.tan(phi) * Math.tan(dec);
      if (Math.abs(cH) <= 1) {
        const h0 = Math.acos(cH) * r2d;
        ev.push({ evt: 'Rises', lst: norm(ra - h0) }, { evt: 'Sets', lst: norm(ra + h0) });
      }
      return ev;
    };
    const pEvents = [];
    for (const pName of PLANETS) {
      const e0 = bodyEcl(pName, birthUtc);
      const seed = starCardinals(e0.lon, e0.lat);
      for (const s of seed) {
        let offMin = (((s.lst - lst0 + 540) % 360) - 180) * MIN_PER_LST_DEG;
        const e1 = bodyEcl(pName, new Date(birthUtc.getTime() + offMin * 60000));
        const refined = starCardinals(e1.lon, e1.lat).find(x => x.evt === s.evt);
        if (refined) {
          offMin = (((refined.lst - lst0 + 540) % 360) - 180) * MIN_PER_LST_DEG;
          pEvents.push({ body: pName, evt: s.evt, lst: refined.lst, offMin });
        }
      }
    }
    const out = [];
    for (const st of alfStars) {
      const sev = starCardinals(st.lon, st.b);
      for (const se of sev) {
        const stOffMin = (((se.lst - lst0 + 540) % 360) - 180) * MIN_PER_LST_DEG;
        for (const pe of pEvents) {
          const diff = Math.abs(stOffMin - pe.offMin);
          const wrapDiff = Math.min(diff, Math.abs(1436.06817 - diff));
          if (wrapDiff <= maxDiffMin) {
            out.push({ star: st, starEvt: se.evt, body: pe.body, bodyEvt: pe.evt, orbMin: wrapDiff, offsetMin: stOffMin });
          }
        }
      }
    }
    return out.sort((a, b) => a.orbMin - b.orbMin);
  }
  function vargaLagnaWindow(birthUtc, lat, lng, n) {
    const c0 = angles(time(birthUtc), lat, lng), ay0 = lahiri(time(birthUtc)), s0 = varga(norm(c0.asc - ay0), n).sign;
    const scan = dir => {
      let step = 15, hi = 15;
      while (hi <= 14400) {
        const t = time(new Date(birthUtc.getTime() + dir * hi * 1000));
        if (varga(norm(angles(t, lat, lng).asc - lahiri(t)), n).sign !== s0) break;
        step *= 2; hi += step;
      }
      if (hi > 14400) return { sec: 14400, sign: s0, capped: true };
      let lo = Math.max(0, hi - step);
      for (let i = 0; i < 18; i++) {
        const mid = (lo + hi) / 2, tm = time(new Date(birthUtc.getTime() + dir * mid * 1000));
        if (varga(norm(angles(tm, lat, lng).asc - lahiri(tm)), n).sign === s0) lo = mid; else hi = mid;
      }
      const tn = time(new Date(birthUtc.getTime() + dir * (hi + 0.2) * 1000));
      return { sec: hi, sign: varga(norm(angles(tn, lat, lng).asc - lahiri(tn)), n).sign, capped: false };
    };
    return { sign: s0, back: scan(-1), fwd: scan(1) };
  }
  function progElong(birthDate, onDate) {
    const age = (onDate - birthDate) / 864e5 / YEAR, pt = time(new Date(birthDate.getTime() + age * 864e5));
    return norm(lon('Moon', pt) - lon('Sun', pt));
  }
  // Secondary progression: one day per year; angles by solar arc in the Midheaven.
  function progressed(birthDate, lat, lng, onDate, natal) {
    const age = (onDate - birthDate) / 864e5 / YEAR, pd = new Date(birthDate.getTime() + age * 864e5);
    const c = chart(pd, lat, lng);
    const arc = norm(c.pts.Sun.lon - natal.pts.Sun.lon), mc = norm(natal.pts.Midheaven.lon + arc), e = obliq(natal.t) * d2r;
    const ramc = norm(Math.atan2(Math.sin(mc * d2r) * Math.cos(e), Math.cos(mc * d2r)) * r2d);
    const asc = ascendant(ramc, lat, mc, e);
    c.pts.Midheaven.lon = mc; c.pts.Ascendant.lon = asc;
    c.mcBelow = mcBelow(mc, lat, e);
    const lts = lots(c.pts, c.mcBelow); for (const lk in lts) c.pts[lk].lon = lts[lk];
    for (const k in c.pts) { const P = c.pts[k]; P.sid = norm(P.lon - c.ayanamsa); P.house = houseOf(P.lon, natal.cusps); P.sign = sign(P.lon); P.deg = degIn(P.lon); P.nak = nak(P.sid); }
    c.age = age; c.arc = arc; c.progDate = pd; c.elong = norm(c.pts.Moon.lon - c.pts.Sun.lon);
    return c;
  }
  // Solar arc directions: every natal point advanced by the progressed Sun's solar arc.
  function solarArc(birthDate, lat, lng, onDate, natal) {
    const age = (onDate - birthDate) / 864e5 / YEAR, pt = time(new Date(birthDate.getTime() + age * 864e5));
    const arc = norm(lon('Sun', pt) - natal.pts.Sun.lon), ay = natal.ayanamsa, pts = {};
    for (const k in natal.pts) {
      const l = norm(natal.pts[k].lon + arc), sid = norm(l - ay);
      pts[k] = { lon: l, sid, house: houseOf(l, natal.cusps), sign: sign(l), deg: degIn(l), nak: nak(sid), retro: natal.pts[k].retro };
    }
    return { date: onDate, t: natal.t, lat, lng, cusps: natal.cusps.map(c => norm(c + arc)), wholeSign: natal.wholeSign, ayanamsa: ay, pts, age, arc };
  }
  // The return nearest a birthday; the birthday, not the calendar year, names it, so a birth around 1 January keeps its year.
  function solarReturn(natalSunLon, birthday, lat, lng) {
    const t = A.SearchSunLongitude(natalSunLon, A.MakeTime(new Date(birthday.getTime() - 5 * 864e5)), 10);
    return chart(t.date, lat, lng);
  }
  function moonPhase(date) { const el = A.MoonPhase(time(date)); return { elong: el, tithi: Math.floor(el / 12) + 1, waxing: el < 180, phase: ['New','Crescent','First quarter','Gibbous','Full','Disseminating','Last quarter','Balsamic'][Math.floor(el / 45)] }; }
  const CHALDEAN = ['Saturn','Jupiter','Mars','Sun','Venus','Mercury','Moon'];
  const DAY_RULER = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'];
  // A chart's zone can be that of another place: a public file says UTC. Its clock (h, in hours) counts for this place only when it is within
  // 4 hours of the Sun's time there, taken round the clock. engine.py has the same rule (_weekday_at).
  const zoneFits = (h, date, lng) => Math.abs(((h - (date / 36e5) % 24 - lng / 15) % 24 + 36) % 24 - 12) <= 4;
  const HOUR_CLOCKS = new Map(); // zone -> its formatter, kept because making one is slow (as CLOCKS in app/time.js)
  function planetaryHours(date, lat, lng, tz) {
    const obs = new A.Observer(lat, lng, 0), zone = tz || Intl.DateTimeFormat().resolvedOptions().timeZone;
    const inZone = API.inZone || ((d, z) => [d, z]); // the page sets inZone (app/time.js): old zone history that browsers leave out
    let wall = d => inZone(d, zone);
    const fp = d => {
      const [t, timeZone] = wall(d), o = {};
      if (!HOUR_CLOCKS.has(timeZone)) HOUR_CLOCKS.set(timeZone, new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }));
      for (const p of HOUR_CLOCKS.get(timeZone).formatToParts(t)) o[p.type] = p.value; return o;
    };
    let p0 = fp(date);
    // when the zone's clock does not fit the place, local mean time gives the weekday: 4 minutes a degree, as in meanOffset
    // (app/time.js) and wsLMT (world/world-tab.js)
    if (!zoneFits(+p0.hour + p0.minute / 60, date, lng)) { wall = d => [new Date(+d + lng * 24e4), 'UTC']; p0 = fp(date); }
    let mid = new Date(date.getTime() - ((+p0.hour) * 3600 + (+p0.minute) * 60 + (+p0.second)) * 1000);
    let rise = A.SearchRiseSet(A.Body.Sun, obs, +1, A.MakeTime(mid), 1.5);
    if (rise && date < rise.date) { mid = new Date(mid.getTime() - 864e5); rise = A.SearchRiseSet(A.Body.Sun, obs, +1, A.MakeTime(mid), 1.5); }
    const set = rise && A.SearchRiseSet(A.Body.Sun, obs, -1, rise, 1.5), rise2 = set && A.SearchRiseSet(A.Body.Sun, obs, +1, set, 1.5);
    if (!rise || !set || !rise2) return null;
    const wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(fp(rise.date).weekday);
    const ruler = DAY_RULER[wd < 0 ? 0 : wd], idx = CHALDEAN.indexOf(ruler), hrs = [];
    const dl = (set.date - rise.date) / 12, nl = (rise2.date - set.date) / 12;
    for (let i = 0; i < 24; i++) { const s = i < 12 ? new Date(rise.date.getTime() + i * dl) : new Date(set.date.getTime() + (i - 12) * nl); const len = i < 12 ? dl : nl; hrs.push({ n: i < 12 ? 'D' + (i + 1) : 'N' + (i - 11), ruler: CHALDEAN[(idx + i) % 7], start: s, end: new Date(s.getTime() + len) }); }
    return { ruler, sunrise: rise.date, sunset: set.date, nextSunrise: rise2.date, hours: hrs };
  }
  function lilithCrossings(natalLilith, fromDate, toDate, angleList) {
    const out = [], rate = 4069.0137287 / 36525;
    for (const ang of angleList) {
      const target = norm(natalLilith + ang); let t = time(fromDate);
      const d0 = norm(target - meanLilith(t)); let jd = t.ut + d0 / rate;
      while (true) {
        for (let k = 0; k < 4; k++) { const tt = A.MakeTime(new Date(Date.UTC(2000, 0, 1, 12) + jd * 864e5)); jd += (((target - meanLilith(tt) + 540) % 360) - 180) / rate; }
        const dt = new Date(Date.UTC(2000, 0, 1, 12) + jd * 864e5); if (dt > toDate) break;
        out.push({ angle: ang, date: dt }); jd += 360 / rate;
      }
    }
    return out.sort((a, b) => a.date - b.date);
  }
  // Degrees are cut, not rounded, as in engine.py: 29°59.7′ of a sign is still in that sign.
  const fmt = (l, sec) => {
    if (sec) {
      const tot = Math.floor(norm(l) * 3600), s = Math.floor(tot / 108000), rem = tot % 108000;
      return String(Math.floor(rem / 3600)).padStart(2, '0') + '°' + String(Math.floor((rem % 3600) / 60)).padStart(2, '0') + '′' + String(rem % 60).padStart(2, '0') + '″ ' + SIGNS[s];
    }
    const tot = Math.floor(norm(l) * 60), s = Math.floor(tot / 1800);
    return String(Math.floor((tot % 1800) / 60)).padStart(2, '0') + '°' + String(tot % 60).padStart(2, '0') + '′ ' + SIGNS[s];
  };
  // The Trutine of Hermes in Sepharial and Bailey's form. A waxing birth Moon puts the conception Moon on the birth Ascendant and the
  // birth Moon's degree on the conception Ascendant; a waning one, the Descendant in both. The length is 273 days, changed by the birth
  // Moon's shortest way to that angle at its mean daily motion: shorter when above the horizon and waxing or below and waning, else longer.
  // The Moon alone fixes the moment. 'rise' is the nearest time the birth Moon's degree is on the angle; it never moves 'date'.
  function conception(birth, lat, lng) {
    const DAY = 864e5, RATE = 13.1764, turn = (a, b) => ((a - b + 540) % 360) - 180, moon = d => bodyEcl('Moon', d).lon;
    const waxing = moonPhase(birth).waxing, asc = d => angles(time(d), lat, lng).asc, side = a => norm(a + (waxing ? 0 : 180)), ang = d => side(asc(d));
    const m0 = moon(birth), asc0 = asc(birth), target = side(asc0), above = risen(m0, asc0, angles(time(birth), lat, lng).mcBelow);
    let t = birth.getTime() - 273 * DAY + turn(target, m0) / RATE * DAY;
    for (let i = 0; i < 12; i++) t += turn(target, moon(new Date(t))) / RATE * DAY; // more than needed: the 8th step moved under a second on 2000 made-up moments
    const date = new Date(t); let rise = null;
    for (const dir of [-1, 1]) {
      let a = t, fa = turn(ang(date), m0);
      for (let k = 1; k <= 144; k++) { // twelve hours each way, five minutes at a time
        const b = t + dir * k * 3e5, fb = turn(ang(new Date(b)), m0);
        if (fa * fb <= 0 && Math.abs(fa - fb) < 90) {
          let lo = a, hi = b, fl = fa;
          for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2, fm = turn(ang(new Date(m)), m0); if (fl * fm <= 0) hi = m; else { lo = m; fl = fm; } }
          if (!rise || Math.abs(lo - t) < Math.abs(rise.date - t)) rise = { date: new Date(lo), moonOff: sep(moon(new Date(lo)), target) };
          break;
        }
        a = b; fa = fb;
      }
    }
    return { date, days: (birth - t) / DAY, waxing, above, moonOff: sep(moon(date), target), degOff: sep(ang(date), m0), rise };
  }
  const API = { zoneFits, A, nutLon, vertexEast, conception, SIGNS, NAK, NAK_LORD, PLANETS, YOGINIS, chart, vimshottari, yoginiDasha, firdaria, profection, midpoint, compositePlacidus, eclToHor, bodyEcl, helioEcl, orbitRingHelio, solveParans, vargaLagnaWindow, progElong, progressed, solarArc, solarReturn, moonPhase, planetaryHours, lilithCrossings, varga, D32_STD, d32Valid, d32Norm, setD32Dir, getD32Dir, d32Fwd, gandanta, aspect, sep, nak, sign, degIn, norm, fmt, lahiri, lahiri0, setAyanamsa, setHouses, houseCusps, meanLilith, interpLilith, trueLilith, mandoccas, lots, meanNode, galactic, ascendant, mcBelow, risen, housesHold, planetNodes, meanPerigee, interpPerigee, selena, waldemath, prenatalSyzygy, prenatalEclipses, eclipses, raDecToEcl, trueNode, nodeLon, setNode, houseOf, time, YEAR, ASPECTS, risingPoint, obliq: d => obliq(time(d)) };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.Chart = API;
})(typeof window !== 'undefined' ? window : globalThis);
