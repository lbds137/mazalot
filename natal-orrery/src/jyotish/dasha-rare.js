// ---------- the other dasha systems, part 3: the planet dashas and the rare ones. Rules alone, like dasha-core.js ----------
// DR.RUN[k](P, x) gives { md: [{ g graha | s sign | n star | v element, y years, cyc }], sub(period) -> [{ g|s|n|v, w weight }], gone, seed, by, kind }.
// x adds what a longitude list does not hold: ak, kar (chara karakas in order), d9, sav (sarvashtakavarga by sign), retro (a list), part (dawn, day, dusk or night), ayu (the leader and the years by graha), muntha (its sign).
const DR = (() => {
  const { G9, LORDS, DIG, N12, m12, sg, odd, mode, at, sees, years, lordOf, strongerPlanet, strongerSign, orSeventh, narayanaOrder, narayanaSubs } = DX;
  const G7 = G9.slice(0, 7), n360 = v => ((v % 360) + 360) % 360, evenFooted = s => s % 6 >= 3, turn = (L, i) => L.slice(i).concat(L.slice(0, i));
  const KEN = [[0, 3, 6, 9], [1, 4, 7, 10], [2, 5, 8, 11]], byStrength = (P, L) => L.slice().sort((a, b) => strongerPlanet(P, a, b) === a ? -1 : 1);
  const VIM = [['snode_true', 7], ['venus', 20], ['sun', 6], ['moon', 10], ['mars', 7], ['node_true', 18], ['jupiter', 16], ['saturn', 19], ['mercury', 17]];
  // a cycle of lords with fixed years, entered at place i with part of the first already gone; sub-periods from the lord himself unless `next`
  const wheel = (L, i, gone, next) => ({ gone, md: turn(L, i).map(([g, y]) => ({ g, y })), sub: q => { const j = (L.findIndex(z => z[0] === q.g) + (next ? 1 : 0)) % L.length; return turn(L, j).map(([g, y]) => ({ g, w: y })); }, repeat: true });
  const equal = L => L.map(s => ({ s, w: 1 }));
  const narayanaMd = (P, seed, f, cap) => { const a = narayanaOrder(P, seed).map(s => ({ s, y: f(s) })); return a.concat(a.map(q => ({ s: q.s, y: cap - q.y, cyc: 1 }))).filter(q => q.y > 0); };
  const TITHI = [['sun', [1, 9, 16, 24]], ['moon', [2, 10, 17, 25]], ['mars', [3, 11, 18, 26]], ['mercury', [4, 12, 19, 27]], ['jupiter', [5, 13, 20, 28]], ['venus', [6, 14, 21, 29]], ['saturn', [7, 15, 22]], ['node_true', [8, 23, 30]]];
  const elong = P => n360(P.moon - P.sun), byTithi = (P, L, next) => { const e = elong(P) / 12, t = Math.floor(e), l = TITHI.find(z => z[1].includes(t + 1))[0]; return Object.assign(wheel(L, L.findIndex(z => z[0] === l), e - t, next), { by: l }); };
  const MOOLA = { sun: 4, moon: 1, mars: 0, mercury: 5, jupiter: 8, venus: 6, saturn: 10, node_true: 10, snode_true: 7 };
  const OWN = { sun: [4], moon: [3], mars: [0, 7], mercury: [2, 5], jupiter: [8, 11], venus: [1, 6], saturn: [9, 10], node_true: [10] };
  // dignity in seven steps for the soul planet's dasha: exalted, moolatrikona, own, friend, neutral, enemy, debilitated
  const tier = (g, s) => DIG[g][s] === 4 ? 4 : DIG[g][s] === 0 ? -2 : MOOLA[g] === s && !g.includes('node') ? 3 : DIG[g][s] === 5 ? 2 : DIG[g][s] - 2;
  const signTier = (P, a, b) => {
    const inn = s => G9.filter(g => at(P, g) === s), help = s => { const v = sees(s); return ['mercury', 'jupiter', LORDS[s]].reduce((n, g) => n + (at(P, g) === s || v.includes(at(P, g)) ? 1 : 0), 0); }, best = s => Math.max(-9, ...inn(s).map(g => tier(g, s)));
    for (const f of [s => inn(s).length, help, best]) { const x = f(a), y = f(b); if (x !== y) return x > y ? a : b; }
    return strongerSignTail(P, a, b);
  };
  const strongerSignTail = (P, a, b) => { for (const f of [s => odd(s) !== odd(at(P, LORDS[s])) ? 1 : 0, mode, s => DX.adv(P, lordOf(P, s))]) { const x = f(a), y = f(b); if (x !== y) return x > y ? a : b; } return b; };
  const MAXRAY = { sun: 10, moon: 9, mars: 5, mercury: 5, jupiter: 7, venus: 16, saturn: 4 }, DEEP = { sun: 10, moon: 33, mars: 298, mercury: 165, jupiter: 95, venus: 357, saturn: 200 };
  const EXSIGN = { sun: 0, moon: 1, mars: 9, mercury: 5, jupiter: 3, venus: 11, saturn: 6 };
  const COMB = { moon: [12, 12], mars: [17, 8], mercury: [14, 12], jupiter: [10, 11], venus: [11, 8], saturn: [15, 16] };
  function rays(P, x) {
    return Object.fromEntries(G7.map(g => {
      const fold = v => { v = Math.abs(v) % 360; return v > 180 ? 360 - v : v; }, s = at(P, g); let r = fold(P[g] - DEEP[g] - 180) / 180 * MAXRAY[g];
      if (EXSIGN[g] === s) r *= 2; if (at(x.d9, g) === s) r *= 2; else if (LORDS[s] === g) r *= 4 / 3;
      if (g !== 'sun' && fold(P[g] - P.sun) < COMB[g][x.retro.includes(g) ? 1 : 0]) r /= 2;
      return [g, r];
    }));
  }
  const ARUDHA = P => { const L = at(P, 'asc'), ls = at(P, lordOf(P, L)); let a = m12(2 * ls - L); if (a === L || a === m12(L + 6)) a = m12(a + 9); return a; };
  const RUN = {
    // ----- planet dashas -----
    moola: P => {
      const L = at(P, 'asc'), near = a => KEN.flatMap(k => byStrength(P, G9.filter(g => k.includes(m12(at(P, g) - a)))));
      const first = G9.filter(g => ['asc', 'moon', 'sun'].some(r => KEN[0].includes(m12(at(P, g) - at(P, r))))), seed = byStrength(P, first)[0], order = near(L), vim = Object.fromEntries(VIM);
      const y = g => { const s = at(P, g), c = m12(MOOLA[g] - s) || 12; const v = vim[g] - c + (DIG[g][s] === 4 ? 1 : DIG[g][s] === 0 ? -1 : 0); return Math.abs(v) || 1; };
      const O = turn(order, order.indexOf(seed)), md = O.map(g => ({ g, y: y(g) }));
      return { by: seed, md: md.concat(md.map(q => ({ g: q.g, y: vim[q.g] - q.y, cyc: 1 })).filter(q => q.y > 0)), sub: q => turn(md, O.indexOf(q.g)).map(z => ({ g: z.g, w: z.y })) };
    },
    tara: P => {
      const L = at(P, 'asc'), B = KEN[0].map(h => G9.filter(g => at(P, g) === m12(L + h))).filter(b => b.length).sort((a, b) => b.length - a.length).flat(); if (!B.length) return { why: 'No graha stands in a kendra from the lagna, so the Tara dasha has no lord to begin from.' };
      const l = B.reduce((w, g) => strongerPlanet(P, g, w)), T = VIM.slice(1).concat([VIM[0]]), x = n360(P.moon) / (40 / 3);
      return Object.assign(wheel(T, T.findIndex(z => z[0] === l), x - Math.floor(x)), { by: l });
    },
    naisargika: P => {
      const L = [['moon', 1], ['mars', 2], ['mercury', 9], ['venus', 20], ['jupiter', 18], ['sun', 20], ['saturn', 50], ['asc', 12]], W = [1 / 2, 1, 1, 1 / 4, 1 / 3, 1, 1 / 7, 1 / 4, 1 / 3, 1, 1, 1], R = L.map(z => z[0]);
      return { md: L.map(([g, y]) => ({ g, y })), sub: q => [9, 6, 3, 0, 10, 7, 4, 1, 8, 11, 5, 2].flatMap(o => R.slice(0, 7).reverse().filter(g => g !== q.g && m12(at(P, g) - at(P, q.g)) === o).map(g => ({ g, w: W[o] }))) };
    },
    karaka: (P, x) => { const L = at(P, 'asc'), md = x.kar.map(g => ({ g, y: m12(at(P, g) - L) || 12 })); return { by: md[0].g, md, sub: q => turn(md, (x.kar.indexOf(q.g) + 1) % x.kar.length).map(z => ({ g: z.g, w: z.y })) }; },
    atmakendradi: (P, x) => {
      const a = at(P, x.ak), seed = signTier(P, a, m12(a + 6)), rank = N12.slice().sort((p, q) => signTier(P, p, q) === p ? -1 : 1);
      const L = KEN.flatMap(k => rank.filter(s => k.includes(m12(s - seed))).flatMap(s => byStrength(P, G9.filter(g => at(P, g) === s)))).filter(g => g !== 'snode_true');
      const y = g => { const s = at(P, g); return Math.max(...OWN[g].map(o => { if (o === s) return 12; const c = (evenFooted(s) ? m12(s - o) : m12(o - s)) + (DIG[g][s] === 4 ? 1 : DIG[g][s] === 0 ? -1 : 0); return c > 0 ? c : 12; })); };
      const md = L.map(g => ({ g, y: y(g) })); return { seed, by: x.ak, md, sub: () => md.map(z => ({ g: z.g, w: z.y })) };
    },
    kaala: (P, x) => {
      const d = n360(x && x.mcBelow ? P.sun - P.asc : P.asc - P.sun), [kind, f] = d >= 330 || d < 30 ? ['dawn', n360(d + 30) / 60] : d < 150 ? ['day', (d - 30) / 120] : d < 210 ? ['dusk', (d - 150) / 60] : ['night', (d - 210) / 120];
      const two = u => [f, 1 - f].flatMap((p, c) => G9.map((g, i) => ({ g, y: u * p * (i + 1) / 45, cyc: c }))); return { kind, md: two(120), sub: () => two(1).map(z => ({ g: z.g, w: z.y })) };
    },
    buddhigati: P => {
      const L = at(P, 'asc'), O = N12.flatMap(i => { const s = m12(L + 3 + i); return G9.filter(g => at(P, g) === s).sort((a, b) => P[b] % 30 - P[a] % 30); });
      const md = O.map((g, i) => { const s = at(P, g); return { g, y: m12(L + i - s) + (DIG[g][s] === 4 ? 1 : DIG[g][s] === 0 ? -1 : 0) }; });
      return { by: O[0], md: md.concat(md.map(q => ({ g: q.g, y: 12 - q.y, cyc: 1 }))).filter(q => q.y > 0), sub: q => turn(O, O.indexOf(q.g)).map(g => ({ g, w: 1 })) };
    },
    ashtakavarga: (P, x) => { const T = x.sav.reduce((a, b) => a + b, 0), O = N12.slice().sort((a, b) => x.sav[b] - x.sav[a] || a - b), md = O.map(s => ({ s, y: 120 * x.sav[s] / T })); return { seed: O[0], md, sub: q => turn(O, O.indexOf(q.s)).map(s => ({ s, w: x.sav[s] })) }; },
    tithiashtottari: P => byTithi(P, DX.STAR.ashtottari.L, true),
    tithiyogini: P => byTithi(P, [['moon', 1], ['sun', 2], ['jupiter', 3], ['mars', 4], ['mercury', 5], ['saturn', 6], ['venus', 7], ['node_true', 8]]),
    yogavimshottari: P => { const y = n360(P.sun + P.moon) / (40 / 3), n = Math.floor(y), i = (n + 7) % 9; return Object.assign(wheel(VIM, i, y - n), { by: VIM[i][0] }); }, // the third yoga is Ketu's
    karanachaturashiti: P => { const e = elong(P) / 6, k = Math.floor(e), i = k ? (k - 1) % 7 : 3; return Object.assign(wheel(DX.STAR.chaturashiti.L, i, e - k), { by: G7[i] }); },
    // ----- the rare ones -----
    lagnamsaka: (P, x) => { const seed = orSeventh(P, at(x.d9, 'asc')); return { seed, md: narayanaMd(P, seed, s => years(P, s), 12), sub: q => equal(narayanaSubs(P, q.s)) }; },
    padanadhamsa: (P, x) => { const Q = x.d9, l = lordOf(P, ARUDHA(P)), seed = orSeventh(Q, at(Q, l)); return { seed, by: l, md: narayanaMd(Q, seed, s => years(Q, s), 12), sub: q => equal(narayanaSubs(Q, q.s)) }; },
    sandhya: P => { const L = at(P, 'asc'), run = s => N12.map(i => m12(s + i)); return { seed: L, md: run(L).map(s => ({ s, y: 10 })), sub: q => equal(run(q.s)) }; },
    taralagna: (P, x) => { const seed = m12(at(P, 'asc') + Math.floor(n360(P.moon) % (40 / 3) / (10 / 9))), d = odd(seed) ? 1 : -1, e = mode(at(P, x.ak)) === 1 ? -1 : 1; return { seed, by: x.ak, md: N12.map(i => ({ s: m12(seed + d * i), y: 9 })), sub: q => equal(N12.map(i => m12(q.s + e * i))) }; },
    chakra: (P, x) => { const L = at(P, 'asc'), seed = x.part === 'day' ? at(P, lordOf(P, L)) : x.part === 'night' ? L : m12(L + 1); return { seed, kind: x.part, md: N12.map(i => ({ s: m12(seed + i), y: 10 })), sub: q => { const f = at(P, lordOf(P, q.s)); return equal(N12.map(i => m12(f + i))); } }; },
    rashiyanka: (P, x) => {
      const l = LORDS[at(P, 'asc')], seed = at(x.d9, l), y = s => { const t = at(P, LORDS[s]); return t === s ? 12 : t === m12(s + 6) ? 10 : (odd(s) ? m12(t - s + 1) : m12(s - t + 1)) || 12; };
      return { seed, by: l, md: N12.map(i => m12(seed + i)).map(s => ({ s, y: y(s) })), sub: q => equal(N12.map(i => m12(q.s + i))) };
    },
    chaturvidha: (P, x) => {
      const L = at(P, 'asc'), best = H => H.map(h => m12(L + h)).reduce((w, s) => strongerSign(P, w, s)), k = x.uttara || 'lagna', seed = k === 'kendra' ? best([0, 3, 6, 9]) : k === 'trikona' ? best([0, 4, 8]) : k === 'dasha' ? best(N12) : L;
      return { seed, kind: k, md: N12.map(i => ({ s: m12(seed + i), y: i + 1 })), sub: q => N12.map(i => ({ s: m12(q.s + i), w: i + 1 })) };
    },
    panchasvara: P => { const x = n360(P.moon) / (40 / 3), n = Math.floor(x), r = n % 5; return { gone: x - n, repeat: true, md: [0, 1, 2, 3, 4].map(i => ({ v: (r + i) % 5, y: 12 })), sub: q => [0, 1, 2, 3, 4].map(i => ({ v: (q.v + i) % 5, w: 1 })) }; },
    rashmi: (P, x) => {
      const r = rays(P, x), O = G7.filter(g => r[g] > 0).sort((a, b) => r[b] - r[a]), md = []; let t = 0;
      for (let c = 0; t < 120 && c < 8; c++) for (const g of O) { if (t >= 120) break; md.push({ g, y: r[g], cyc: c }); t += r[g]; }
      return { by: O[0], md, sub: q => turn(O, O.indexOf(q.g)).map(g => ({ g, w: r[g] })) };
    },
    saptarishi: P => { const n = Math.floor(n360(P.asc) / (40 / 3)), O = [...Array(10)].map((_, i) => (n - i + 27) % 27); return { md: O.map(n => ({ n, y: 10 })), sub: q => turn(O, O.indexOf(q.n)).map(n => ({ n, w: 1 })) }; },
    ayu: (P, x) => { // the graha years of Ayurdaya in the order of the kendras from the leader (lagna, Sun or Moon)
      const s = at(P, x.ayu.by), rest = KEN.flatMap(k => byStrength(P, G7.filter(g => k.includes(m12(at(P, g) - s))))), O = [...new Set([x.ayu.by, ...rest, 'asc'])];
      return { by: x.ayu.by, md: O.map(g => ({ g, y: x.ayu.y[g] })).filter(q => q.y > 0), sub: () => O.map(g => ({ g, w: 1 })) };
    },
    // ----- one year at a time: Y is the chart of the year, its periods shares of that year -----
    patyayini: Y => { // the eight points by degree in sign; each takes the gap from the one before
      const O = G7.concat('asc').sort((a, b) => Y[a] % 30 - Y[b] % 30), md = O.map((g, i) => ({ g, y: Y[g] % 30 - (i ? Y[O[i - 1]] % 30 : 0) })), T = md.reduce((a, q) => a + q.y, 0);
      return { by: O[0], md: md.map(q => ({ g: q.g, y: q.y / T })), sub: q => turn(md, O.indexOf(q.g)).map(z => ({ g: z.g, w: z.y })) };
    },
    varshanarayana: (Y, x) => { const seed = orSeventh(Y, x.muntha); return { seed, md: narayanaMd(Y, seed, s => 3 * years(Y, s), 36).map(q => Object.assign(q, { y: q.y / 360 })), sub: q => equal(narayanaSubs(Y, q.s)) }; }
  };
  return { RUN, rays, TITHI };
})();
