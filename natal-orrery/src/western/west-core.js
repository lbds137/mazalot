// ---------- Western techniques, part 1: the rules alone (no page state, so check/western.js can run them) ----------
const WC = (() => {
  const G7 = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'], norm = v => ((v % 360) + 360) % 360, wrap = v => norm(v + 180) - 180, sg = l => Math.floor(norm(l) / 30), dg = l => norm(l) % 30, m12 = x => ((x % 12) + 12) % 12, d2r = Math.PI / 180;
  const LORD = ['mars', 'venus', 'mercury', 'moon', 'sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'saturn', 'jupiter'], EXA = { sun: 0, moon: 1, mercury: 5, venus: 11, mars: 9, jupiter: 3, saturn: 6 }, EXDEG = { sun: 19, moon: 3, mercury: 15, venus: 27, mars: 28, jupiter: 15, saturn: 21 };
  const B = s => s.split('|').map(x => x.split(' ').map(y => [{ J: 'jupiter', V: 'venus', M: 'mars', S: 'saturn', H: 'mercury' }[y[0]], +y.slice(1)]));
  // the bounds (terms), each lord with the degree it ends at, Aries to Pisces
  const BOUNDS = {
    egyptian: B('J6 V12 H20 M25 S30|V8 H14 J22 S27 M30|H6 J12 V17 M24 S30|M7 V13 H19 J26 S30|J6 V11 S18 H24 M30|H7 V17 J21 M28 S30|S6 H14 J21 V28 M30|M7 V11 H19 J24 S30|J12 V17 H21 S26 M30|H7 J14 V22 S26 M30|H7 V13 J20 M25 S30|V12 J16 H19 M28 S30'),
    ptolemaic: B('J6 V14 H21 M26 S30|V8 H15 J22 S26 M30|H7 J14 V21 S25 M30|M6 J13 H20 V27 S30|S6 H13 V19 J25 M30|H7 V13 J18 S24 M30|S6 V11 J19 H24 M30|M6 J14 V21 H27 S30|J8 V14 H19 S25 M30|V6 H12 J19 M25 S30|S6 H12 V20 J25 M30|V8 J14 H20 M26 S30')
  };
  // triplicity lords by element (fire, earth, air, water): by day, by night, and the partner
  const TRI = { dorothean: [['sun', 'jupiter', 'saturn'], ['venus', 'moon', 'mars'], ['saturn', 'mercury', 'jupiter'], ['venus', 'mars', 'moon']], lilly: [['sun', 'jupiter'], ['venus', 'moon'], ['saturn', 'mercury'], ['mars', 'mars']] };
  const FACE = ['mars', 'sun', 'venus', 'mercury', 'moon', 'saturn', 'jupiter'];
  const boundOf = (l, kind) => BOUNDS[kind][sg(l)].find(x => dg(l) < x[1])[0], faceOf = l => FACE[(sg(l) * 3 + Math.floor(dg(l) / 10)) % 7], exaltedIn = s => G7.find(g => EXA[g] === s) || null;
  // the five lords of a degree
  const lordsAt = (l, day, o) => ({ domicile: LORD[sg(l)], exaltation: exaltedIn(sg(l)), triplicity: TRI[o.tri][sg(l) % 4][day ? 0 : 1], partner: TRI[o.tri][sg(l) % 4][2] || null, bound: boundOf(l, o.bounds), face: faceOf(l) });
  // a planet's own dignities where it stands, with Lilly's points
  function dignities(g, l, day, o) {
    const L = lordsAt(l, day, o), s = sg(l), out = [];
    if (L.domicile === g) out.push(['domicile', 5]); if (L.exaltation === g) out.push(['exaltation', 4]); if (L.triplicity === g) out.push(['triplicity', 3]); if (L.bound === g) out.push(['bound', 2]); if (L.face === g) out.push(['face', 1]);
    const has = out.length; if (LORD[m12(s + 6)] === g) out.push(['detriment', -5]); if (EXA[g] === m12(s + 6)) out.push(['fall', -4]); if (!has) out.push(['peregrine', -5]);
    return { lords: L, held: out, score: out.reduce((a, x) => a + x[1], 0) };
  }
  // two planets in each other's domicile or exaltation (mixed counts), and one planet as another's guest while the host sees the sign
  function receptions(P) {
    const host = (g, l) => (LORD[sg(l)] === g ? 'domicile' : EXA[g] === sg(l) ? 'exaltation' : null), mutual = [], guest = [];
    for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { if (i === j) continue; const a = G7[i], b = G7[j], k = host(a, P[b]), k2 = host(b, P[a]); if (!k) continue; if (k2) { if (i < j) mutual.push({ a, b, aIn: k2, bIn: k }); } else if (sees(P[a], P[b])) guest.push({ host: a, guest: b, by: k }); }
    return { mutual, guest };
  }
  const sees = (a, b) => [0, 2, 3, 4, 6, 8, 9, 10].includes(m12(sg(a) - sg(b))); // by whole signs
  const ASP = [[0, 'conjunction', '☌'], [60, 'sextile', '⚹'], [90, 'square', '□'], [120, 'trine', '△'], [180, 'opposition', '☍'], [240, 'trine', '△'], [270, 'square', '□'], [300, 'sextile', '⚹']];
  const MEAN = { sun: 0.98565, moon: 13.17640, mercury: 0.98565, venus: 0.98565, mars: 0.52403, jupiter: 0.08309, saturn: 0.03346 };
  // P longitudes, V daily motions of the seven, asc the rising degree or null, mcBelow whether the Midheaven is below the horizon
  function condition(P, V, asc, mcBelow) {
    const up = l => (norm(asc - l) < 180) !== !!mcBelow; // the same rule as risen() in chart.js, which this file does not load
    const day = asc == null ? null : up(P.sun), behind = g => norm(P.sun - P[g]) < 180, sectOf = g => (['sun', 'jupiter', 'saturn'].includes(g) ? 'day' : ['moon', 'venus', 'mars'].includes(g) ? 'night' : behind('mercury') ? 'day' : 'night');
    const rays = G7.flatMap(g => ASP.map(([a, n]) => ({ g, l: norm(P[g] + a), n, a }))), BEN = ['venus', 'jupiter'], MAL = ['mars', 'saturn'];
    return Object.fromEntries(G7.map(g => {
      const l = P[g], c = { sect: sectOf(g) }, sun = Math.abs(wrap(l - P.sun));
      if (day != null) {
        c.above = up(l); c.inSect = (c.sect === 'day') === day; const masc = sg(l) % 2 === 0, side = c.sect === 'day' ? c.above === day : c.above !== day; // a day planet belongs on the Sun's side of the horizon, a night planet on the other
        c.hayz = c.inSect && side && masc === (c.sect === 'day') ? 'hayz' : !c.inSect && !side && masc !== (c.sect === 'day') ? 'contrary' : '';
      }
      if (g !== 'sun') { c.sun = sun <= 17 / 60 ? 'cazimi' : sun <= 8.5 ? 'combust' : sun <= 17 ? 'under the beams' : 'free'; c.sunDist = sun; c.east = behind(g); }
      if (!['sun', 'moon'].includes(g)) c.motion = Math.abs(V[g]) < 0.1 * MEAN[g] ? 'stationary' : V[g] < 0 ? 'retrograde' : V[g] > MEAN[g] ? 'swift' : 'slow'; else c.motion = V[g] > MEAN[g] ? 'swift' : 'slow';
      const near = set => rays.filter(r => r.g !== g && set.includes(r.g) && Math.abs(wrap(r.l - l)) <= 3).map(r => ({ g: r.g, n: r.n, orb: Math.abs(wrap(r.l - l)) }));
      c.help = near(BEN).filter(r => ['conjunction', 'sextile', 'trine'].includes(r.n)).map(r => ({ ...r, how: 'by degree' })); c.harm = near(MAL).filter(r => ['conjunction', 'square', 'opposition'].includes(r.n)).map(r => ({ ...r, how: 'by degree' }));
      // overcoming: the planet in the tenth sign from another looks down on it
      G7.forEach(q => { if (q === g || m12(sg(P[q]) - sg(l)) !== 9) return; const e = { g: q, n: 'square', how: 'overcoming it from the tenth sign' }; if (BEN.includes(q)) c.help.push(e); if (MAL.includes(q)) c.harm.push(e); });
      const side = d => rays.filter(r => r.g !== g && norm(d * (r.l - l)) > 0 && norm(d * (r.l - l)) <= 7).sort((x, y) => norm(d * (x.l - l)) - norm(d * (y.l - l)))[0], a = side(-1), b = side(1); // the nearest ray behind and ahead
      c.between = a && b && a.g !== b.g ? (MAL.includes(a.g) && MAL.includes(b.g) ? 'malefics' : BEN.includes(a.g) && BEN.includes(b.g) ? 'benefics' : '') : ''; if (c.between) c.sides = [a, b];
      return [g, c];
    }));
  }
  // ----- finding dates: f gives a longitude at a time in milliseconds. The path is sampled with its stations, then each crossing is closed in on -----
  function track(f, t0, t1, step) {
    const S = []; let L = null; for (let t = t0; ; t = Math.min(t + step, t1)) { const l = f(t); L = L == null ? l : L + wrap(l - L); S.push({ t, L }); if (t >= t1) break; }
    const out = [S[0]], stations = [];
    for (let i = 1; i < S.length; i++) {
      const a = S[i - 1], b = S[i], c = S[i + 1];
      if (c && (b.L - a.L) * (c.L - b.L) < 0) { // the turn lies between a and c
        const dir = b.L > a.L ? 1 : -1, at = t => b.L + wrap(f(t) - b.L); let lo = a.t, hi = c.t; const G = 0.6180339887; let x = hi - G * (hi - lo), y = lo + G * (hi - lo), fx = at(x) * dir, fy = at(y) * dir;
        for (let k = 0; k < 40 && hi - lo > 6e4; k++) { if (fx > fy) { hi = y; y = x; fy = fx; x = hi - G * (hi - lo); fx = at(x) * dir; } else { lo = x; x = y; fx = fy; y = lo + G * (hi - lo); fy = at(y) * dir; } }
        const t = (lo + hi) / 2, st = { t, L: at(t), turn: dir > 0 ? 'retrograde' : 'direct' }; stations.push(st); if (t < b.t) out.push(st, b); else out.push(b, st);
      } else out.push(b);
    }
    return { path: out.sort((x, y) => x.t - y.t), stations };
  }
  // targets [{ lon, ... }]; every passage over each, with its direction
  function crossings(f, tr, targets) {
    const out = [];
    for (let i = 1; i < tr.path.length; i++) {
      const a = tr.path[i - 1], b = tr.path[i], lo = Math.min(a.L, b.L), hi = Math.max(a.L, b.L), up = b.L >= a.L; if (hi - lo < 1e-9) continue;
      for (const T of targets) for (let v = T.lon + 360 * Math.ceil((lo - T.lon) / 360); v <= hi; v += 360) {
        if (v === (up ? a.L : b.L) && i > 1 && up) continue;
        let x0 = a.t, x1 = b.t, y0 = a.L - v, y1 = b.L - v; if (y0 === 0) { if (i === 1) out.push({ t: a.t, T, up }); continue; }
        const at = t => { const g = a.L + (b.L - a.L) * (t - a.t) / (b.t - a.t); return g + wrap(f(t) - g) - v; }; let t = x1, side = 0;
        for (let k = 0; k < 24 && Math.abs(x1 - x0) > 1500; k++) { t = (x0 * y1 - x1 * y0) / (y1 - y0); const y = at(t); if (Math.abs(y) < 1e-6) break; if (y * y1 > 0) { x1 = t; y1 = y; if (side === -1) y0 /= 2; side = -1; } else { x0 = t; y0 = y; if (side === 1) y1 /= 2; side = 1; } }
        out.push({ t, T, up });
      }
    }
    return out.sort((x, y) => x.t - y.t);
  }
  // ----- oblique ascension, and the Ascendant carried through the bounds -----
  const ra = (l, e) => norm(Math.atan2(Math.sin(l * d2r) * Math.cos(e * d2r), Math.cos(l * d2r)) / d2r), dec = (l, e) => Math.asin(Math.sin(l * d2r) * Math.sin(e * d2r)) / d2r;
  const oa = (l, lat, e) => { const x = Math.tan(lat * d2r) * Math.tan(dec(l, e) * d2r); return Math.abs(x) >= 1 ? null : norm(ra(l, e) - Math.asin(x) / d2r); };
  function throughBounds(from, P, o) { // o: { lat, eps, key degrees a year, bounds, mc, max years }
    if (!o.mc && Math.abs(o.lat) >= 90 - o.eps) return null; // past the polar circle some degrees never rise and others rise backwards
    const co = l => (o.mc ? ra(l, o.eps) : oa(l, o.lat, o.eps)), c0 = co(from); if (c0 == null) return null; const age = l => { const c = co(l); return c == null ? null : norm(c - c0) / o.key; }, rows = [], rays = [];
    for (const g of G7) for (const [a, n, gl] of ASP) { const l = norm(P[g] + a), y = age(l); if (y != null && y <= o.max) rays.push({ g, n, gl, lon: l, age: y }); }
    let l = from, at = 0;
    for (let i = 0; i < 90 && at < o.max; i++) {
      const s = sg(l), B0 = BOUNDS[o.bounds][s], k = B0.findIndex(x => dg(l) < x[1] - 1e-9), end = s * 30 + B0[k][1], y = age(end); if (y == null) return null;
      const to = i && y < at ? o.max : Math.min(y, o.max); rows.push({ sign: s, lord: B0[k][0], from: at, to, startLon: l, endLon: norm(end) }); at = to; l = norm(end);
    }
    rays.sort((x, y) => x.age - y.age); return { rows: rows.map(r => ({ ...r, rays: rays.filter(q => q.age >= r.from && q.age < r.to) })), rays };
  }
  // ----- decennials: seven lords of 129 months, in zodiacal order from the light of the sect -----
  const MINOR = { sun: 19, moon: 25, mercury: 20, venus: 8, mars: 15, jupiter: 12, saturn: 30 };
  function decennials(P, first, monthMs, t0, rounds = 1) {
    const order = G7.slice().sort((a, b) => norm(P[a] - P[first]) - norm(P[b] - P[first])), from = g => { const i = order.indexOf(g); return order.slice(i).concat(order.slice(0, i)); }, out = []; let t = t0;
    for (let r = 0; r < rounds; r++) for (const g of order) { const start = t, sub = []; for (const q of from(g)) { const a = t, len = MINOR[q] * monthMs, parts = []; let c = a; for (const w of from(q)) { const x = len * MINOR[w] / 129; parts.push({ g: w, start: c, end: c + x }); c += x; } sub.push({ g: q, start: a, end: a + len, sub: parts }); t = a + len; } out.push({ g, start, end: t, sub, round: r }); }
    return { order, md: out };
  }
  // ----- horary: how two significators come together. pos(id, t) longitude; now in ms -----
  const MOIETY = { sun: 7.5, moon: 6, mercury: 3.5, venus: 3.5, mars: 3.5, jupiter: 4.5, saturn: 4.5 }, DAY = 864e5; // Lilly's orbs, halved
  const speedAt = (pos, g, t) => wrap(pos(g, t + DAY / 48) - pos(g, t - DAY / 48)) * 24;
  function signExit(pos, g, t, max = 400) { const s = sg(pos(g, t)), step = g === 'moon' ? 0.2 : 1; for (let d = step; d <= max; d += step) if (sg(pos(g, t + d * DAY)) !== s) { let lo = d - step, hi = d; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (sg(pos(g, t + m * DAY)) === s) lo = m; else hi = m; } return t + hi * DAY; } return t + max * DAY; }
  // exact aspects of a and b from t to end; dir -1 looks back
  function meets(pos, a, b, t, end) {
    const step = [a, b].includes('moon') ? 0.1 : 0.5, sgn = end > t ? 1 : -1, r = x => norm(pos(a, x) - pos(b, x)), out = []; let p = t, v = r(t);
    for (let k = 0; k < 4000 && (end - p) * sgn > 0; k++) {
      const q = sgn > 0 ? Math.min(p + step * DAY, end) : Math.max(p - step * DAY, end), dv = wrap(r(q) - v), w = v + dv;
      for (const [an, n, gl] of ASP) for (const u of [an, an + 360, an - 360]) if ((u - v) * (u - w) <= 0 && u !== v) { let lo = p, hi = q; const f0 = v - u; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2, fm = v + wrap(r(m) - v) - u; if (fm * f0 > 0) lo = m; else hi = m; } out.push({ t: (lo + hi) / 2, n, gl }); }
      p = q; v = r(q);
    }
    return out;
  }
  function perfection(pos, a, b, t) {
    if (a === b) return { same: true }; const end = Math.min(signExit(pos, a, t), signExit(pos, b, t)), hit = meets(pos, a, b, t, end)[0] || null, orb = MOIETY[a] + MOIETY[b];
    const gap = Math.min(...ASP.map(([x]) => Math.abs(wrap(pos(a, t) - pos(b, t) - x)))), out = { end, hit, orb, gap, inOrb: hit ? Math.min(...ASP.filter(x => x[1] === hit.n).map(([x]) => Math.abs(wrap(pos(a, t) - pos(b, t) - x)))) <= orb : false };
    const others = G7.filter(g => g !== a && g !== b);
    out.first = hit ? others.flatMap(g => [a, b].flatMap(x => meets(pos, g, x, t, Math.min(hit.t, signExit(pos, g, t))).map(m => ({ g, to: x, ...m })))).filter(m => m.t < hit.t).sort((x, y) => x.t - y.t) : [];
    if (!hit) {
      const sp = g => Math.abs(speedAt(pos, g, t)), top = Math.max(sp(a), sp(b)), low = Math.min(sp(a), sp(b));
      out.translation = others.filter(g => sp(g) > top).map(g => { for (const [x, y] of [[a, b], [b, a]]) { const back = meets(pos, g, x, t, t - (g === 'moon' ? 1.5 : 12) * DAY)[0], fw = meets(pos, g, y, t, Math.min(end, signExit(pos, g, t)))[0]; if (back && fw && Math.min(...ASP.map(([w]) => Math.abs(wrap(pos(g, t) - pos(x, t) - w)))) <= MOIETY[g] + MOIETY[x]) return { g, from: x, to: y, back, fw }; } return null; }).filter(Boolean);
      out.collection = others.filter(g => sp(g) < low).map(g => { const x = meets(pos, a, g, t, end)[0], y = meets(pos, b, g, t, end)[0]; return x && y ? { g, x, y } : null; }).filter(Boolean);
    }
    return out;
  }
  // ----- tajika, for prashna: the faster of two behind the slower within the mean of their orbs, by sidereal signs -----
  const DEEP = { sun: 15, moon: 12, mars: 8, mercury: 7, jupiter: 9, venus: 7, saturn: 9 }, TASP = { 0: 'conjunction', 2: 'sextile', 10: 'sextile', 3: 'square', 9: 'square', 4: 'trine', 8: 'trine', 6: 'opposition' };
  function tajika(P, V, a, b) { if (a === b) return { same: true }; const n = TASP[m12(sg(P[b]) - sg(P[a]))], [f, s] = Math.abs(V[a]) >= Math.abs(V[b]) ? [a, b] : [b, a], gap = dg(P[s]) - dg(P[f]), orb = (DEEP[a] + DEEP[b]) / 2; return { aspect: n || null, fast: f, slow: s, gap, orb, yoga: !n ? null : Math.abs(gap) > orb ? null : (V[f] < 0 ? -gap : gap) >= 0 ? 'ithasala' : 'ishrafa' }; }
  // the 249 parts of Krishnamurti: the nine sub-lords of each nakshatra by Vimshottari share, cut again where a sign ends
  const VIM = [['snode_true', 7], ['venus', 20], ['sun', 6], ['moon', 10], ['mars', 7], ['node_true', 18], ['jupiter', 16], ['saturn', 19], ['mercury', 17]];
  const KP = (() => { const out = []; for (let n = 0; n < 27; n++) { let l = n * 40 / 3; for (let k = 0; k < 9; k++) { const [g, y] = VIM[(n + k) % 9], end = l + 40 / 3 * y / 120, cut = 30 * Math.ceil((l + 1e-7) / 30); if (cut < end - 1e-7) { out.push({ from: l, to: cut, star: VIM[n % 9][0], sub: g }, { from: cut, to: end, star: VIM[n % 9][0], sub: g }); } else out.push({ from: l, to: end, star: VIM[n % 9][0], sub: g }); l = end; } } return out; })();
  const kpAt = l => KP.find(x => norm(l) >= x.from - 1e-9 && norm(l) < x.to - 1e-9) || KP[248];
  // ----- star phases: how low the Sun must be when a star of this brightness stands on the horizon -----
  const AV = [[-1.5, 11], [0, 14.5], [1, 17], [2, 20.5], [3, 23.5]];
  const arcus = m => { if (m <= AV[0][0]) return AV[0][1]; for (let i = 1; i < AV.length; i++) if (m <= AV[i][0]) { const [a, x] = AV[i - 1], [b, y] = AV[i]; return x + (y - x) * (m - a) / (b - a); } return AV[4][1] + (m - 3) * 2.5; };
  // sunAlt(ms) altitude of the Sun; lst0 sidereal time at t0 in degrees; ra, dec of the star. Dates within `days` either side
  function starPhases(sunAlt, lst0, t0, raS, decS, lat, mag, days = 200) {
    const x = -Math.tan(lat * d2r) * Math.tan(decS * d2r); if (Math.abs(x) >= 1) return { never: x > 0 ? 'never rises here' : 'never sets here' };
    const H = Math.acos(x) / d2r, av = arcus(mag), SID = 0.99726957 * DAY, out = [];
    for (const [k, l] of [['rise', norm(raS - H)], ['set', norm(raS + H)]]) {
      const b = t0 + norm(l - lst0) / 360 * SID; let p = null;
      for (let d = -days; d <= days; d++) { const t = b + d * SID, s = sunAlt(t) + av; if (p != null && s * p < 0) { const down = s < 0; out.push({ k: k === 'rise' ? (down ? 'heliacal rising' : 'last evening rising') : (down ? 'first setting before dawn' : 'heliacal setting'), t: down ? t : t - SID }); } p = s; }
    }
    return { av, list: out.sort((a, b) => a.t - b.t) };
  }
  return { G7, LORD, EXA, EXDEG, BOUNDS, TRI, ASP, MINOR, MOIETY, KP, norm, wrap, sg, dg, m12, boundOf, faceOf, lordsAt, dignities, receptions, sees, condition, track, crossings, ra, dec, oa, throughBounds, decennials, signExit, meets, perfection, speedAt, tajika, kpAt, arcus, starPhases };
})();
