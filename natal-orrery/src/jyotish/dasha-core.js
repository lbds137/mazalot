// ---------- the other dasha systems, part 1: the rules alone (no page state, so check/dashas.js can run them) ----------
// P is { sun … saturn, node_true, snode_true, asc: sidereal longitude }. Where authors differ, these follow Jagannatha Hora's defaults as PyJHora 5 (AGPL-3.0) documents them.
const DX = (() => {
  const G9 = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'node_true', 'snode_true'], LORDS = ['mars', 'venus', 'mercury', 'moon', 'sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'saturn', 'jupiter'];
  const m12 = x => ((x % 12) + 12) % 12, sg = x => Math.floor((((x % 360) + 360) % 360) / 30), odd = s => s % 2 === 0, evenFooted = s => s % 6 >= 3, mode = s => s % 3, N12 = [...Array(12).keys()]; // mode: 0 movable, 1 fixed, 2 dual
  // places by dignity, one to a place, so Mercury in Virgo stands as own and not as exalted: 5 own, 4 exalted, 3 friend, 2 neutral, 1 enemy, 0 debilitated
  const DIG = { sun: [4, 1, 2, 2, 5, 2, 0, 3, 3, 1, 1, 3], moon: [2, 4, 3, 5, 3, 3, 2, 0, 2, 2, 2, 2], mars: [5, 2, 1, 0, 3, 1, 2, 5, 3, 4, 2, 3], mercury: [2, 3, 5, 1, 3, 5, 3, 2, 2, 2, 2, 0], jupiter: [3, 1, 1, 4, 3, 1, 1, 3, 5, 0, 2, 5], venus: [2, 5, 3, 1, 1, 0, 5, 2, 3, 3, 3, 4], saturn: [0, 3, 3, 1, 1, 3, 4, 1, 2, 5, 5, 2], node_true: [1, 4, 4, 1, 1, 3, 3, 0, 0, 3, 1, 3], snode_true: [1, 0, 0, 1, 1, 3, 3, 4, 4, 3, 1, 3] };
  // sign sight: movable signs see the fixed ones but the next, fixed ones the movable but the one before, dual signs one another
  const sees = s => N12.filter(t => t !== s && (mode(s) === 0 ? mode(t) === 1 && t !== m12(s + 1) : mode(s) === 1 ? mode(t) === 0 && t !== m12(s - 1) : mode(t) === 2));
  const at = (P, g) => sg(P[g]), adv = (P, g) => g.includes('node') ? 30 - (P[g] % 30) : P[g] % 30, inSign = (P, s) => G9.filter(g => at(P, g) === s);
  // Jupiter, Mercury and the lord, counted when they are in the sign or in its sight
  const helpers = (P, s, lord) => { const v = sees(s); return ['mercury', 'jupiter', lord].reduce((n, g) => n + (at(P, g) === s || v.includes(at(P, g)) ? 1 : 0), 0); };
  const pick = (a, b, tests) => { for (const f of tests) { const x = f(a), y = f(b); if (x !== y) return x > y ? a : b; } return b; };
  // The Chara dasha panel has its own rule in charaLord (releasing-chara.js): 12 years with both lords in the sign. Here, as in PyJHora, a lord exalted there adds one.
  function strongerPlanet(P, a, b, during) { // of the two lords of Scorpio or Aquarius, one sitting in the sign yields to the other
    const sa = at(P, a), sb = at(P, b), two = (x, y) => (a === x && b === y) || (a === y && b === x), own = two('mars', 'snode_true') ? 7 : two('saturn', 'node_true') ? 10 : -1;
    if (own >= 0 && sa === own && sb !== own) return b; if (own >= 0 && sb === own && sa !== own) return a;
    return pick(a, b, [g => inSign(P, at(P, g)).length, g => helpers(P, at(P, g), LORDS[at(P, g)]), g => DIG[g][at(P, g)] === 4 ? 1 : 0, g => mode(at(P, g))].concat(during ? [g => years(P, at(P, g))] : [], [g => adv(P, g)]));
  }
  const lordOf = (P, s, during) => s === 7 ? strongerPlanet(P, 'mars', 'snode_true', during) : s === 10 ? strongerPlanet(P, 'saturn', 'node_true', during) : LORDS[s];
  const strongerSign = (P, a, b) => pick(a, b, [s => inSign(P, s).length, s => helpers(P, s, LORDS[s]), s => inSign(P, s).some(g => DIG[g][s] === 4) ? 1 : 0, s => odd(s) !== odd(at(P, LORDS[s])) ? 1 : 0, mode, s => adv(P, lordOf(P, s))]);
  const strongest = (P, L) => L.reduce((w, s) => strongerSign(P, w, s));
  const orSeventh = (P, s) => strongerSign(P, s, m12(s + 6));
  // years of a sign: counted from it to its lord, less one; 12 with the lord at home; one more if he is exalted, one less if debilitated
  function years(P, s) { const l = lordOf(P, s), ls = at(P, l), y = (evenFooted(s) ? m12(s - ls) : m12(ls - s)) || 12; return y + (DIG[l][ls] === 4 ? 1 : DIG[l][ls] === 0 ? -1 : 0); }
  const run = (s, d) => N12.map(i => m12(s + d * i)), byHouse = (s, d, H) => H.map(h => m12(s + d * (h - 1))), QUAD = [1, 4, 7, 10, 2, 5, 8, 11, 3, 6, 9, 12], TRIN = [1, 5, 9, 2, 6, 10, 3, 7, 11, 4, 8, 12];
  const has = (P, g, s) => at(P, g) === s;
  function narayanaOrder(P, s) { // Saturn in the seed: straight on; Ketu in it: the other way round
    if (has(P, 'saturn', s) && !has(P, 'snode_true', s)) return run(s, 1);
    let d = [0, 6, 1, 7, 5, 11].includes(s) ? 1 : -1; if (has(P, 'snode_true', s)) d = -d;
    return mode(s) === 0 ? run(s, d) : mode(s) === 1 ? N12.map(i => m12(s + d * 7 * i)) : [0, 9, 6, 3].flatMap(k => [0, 4, 8].map(t => m12(s + d * (k + t))));
  }
  function narayanaSubs(P, s) { const seed = orSeventh(P, s), st = at(P, lordOf(P, seed, true)); let d = odd(st) ? 1 : -1; if (has(P, 'saturn', seed)) d = 1; if (has(P, 'snode_true', seed)) d = -d; return run(st, d); }
  const signYears = s => [7, 8, 9][mode(s)];
  // a list of [sign, years], with a second round of 12 less the first where the system has one
  const once = (L, f) => L.map(s => ({ s, y: f(s) })).filter(x => x.y > 0), twice = (L, f) => { const a = L.map(s => ({ s, y: f(s) })); return a.filter(x => x.y > 0).concat(a.map(x => ({ s: x.s, y: 12 - x.y, cyc: 1 })).filter(x => x.y > 0)); };
  function brahma(P) { // Brahma: the strongest of the lords of the 6th, 8th and 12th from the stronger of the lagna and the 7th, the nodes left out
    const sp = orSeventh(P, at(P, 'asc')), L = [...new Set([5, 7, 11].map(h => lordOf(P, m12(sp + h))))].filter(g => !g.includes('node'));
    const score = g => { const s = at(P, g); return (DIG[g][s] >= 3 ? 1 : 0) + (odd(s) ? 1 : 0) + (m12(s - sp) < 7 ? 1 : 0); };
    const top = L.map((g, i) => ({ g, i, n: score(g) })).sort((a, b) => b.n - a.n || a.i - b.i).slice(0, 2).map(x => x.g);
    return top.length === 2 ? strongerPlanet(P, top[0], top[1]) : top[0] || null;
  }
  const kendradi = (P, seed) => byHouse(seed, has(P, 'saturn', seed) ? 1 : has(P, 'snode_true', seed) ? -1 : odd(seed) ? 1 : -1, QUAD);
  // ----- the sign dashas: each gives the order with its years, the order of the sub-periods, and words on where it began -----
  const SIGN = {
    narayana: P => { const seed = orSeventh(P, at(P, 'asc')); return { seed, md: twice(narayanaOrder(P, seed), s => years(P, s)), sub: s => narayanaSubs(P, s) }; },
    drig: P => {
      const L = at(P, 'asc'), md = [8, 9, 10].flatMap(k => { const a = m12(L + k), fw = mode(a) === 1 || (mode(a) === 2 && odd(a)); return [a, ...sees(a).sort((x, y) => (fw ? m12(x - a) - m12(y - a) : m12(a - x) - m12(a - y)))]; });
      const sub = s => { const seed = orSeventh(P, s), d = odd(s) ? 1 : -1; return mode(s) === 0 ? run(seed, d) : mode(s) === 1 ? N12.map(i => m12(seed + 5 * d * i)) : [0, 4, 8].flatMap(b => [0, 3, 6, 9].map(k => m12(seed + d * (b + k)))); };
      return { seed: m12(L + 8), md: once(md, signYears), sub };
    },
    sudasa: (P, x) => { // from the Shri lagna: its kendras, then the houses after them, each group from its strongest sign
      const sl = sg(x.shri), d = mode(sl) === 2 || odd(sl) ? 1 : -1, md = [0, 1, 2].flatMap(k => { const g = [0, 3, 6, 9].map(h => m12(sl + k + h)), i = g.indexOf(strongest(P, g)); return [0, 1, 2, 3].map(j => g[((i + d * j) % 4 + 4) % 4]); });
      const sub = s => { const seed = orSeventh(P, s); let e = odd(seed) ? 1 : -1; if (has(P, 'saturn', seed)) e = 1; else if (has(P, 'snode_true', seed)) e = -e; return run(seed, e); };
      return { seed: md[0], md: once(md, s => years(P, s)), sub, gone: years(P, md[0]) > 0 ? (x.shri % 30) / 30 : 0 }; // a first sign without years has nothing to take off
    },
    shoola: P => { const seed = orSeventh(P, at(P, 'asc')); return { seed, md: once(run(seed, 1), () => 9), sub: s => run(orSeventh(P, s), 1) }; },
    niryana: P => { const L = at(P, 'asc'), seed = strongerSign(P, m12(L + 1), m12(L + 7)); return { seed, md: twice(run(seed, odd(seed) ? 1 : -1), signYears), sub: s => narayanaSubs(P, s) }; },
    sthira: P => { const b = brahma(P); if (!b) return null; const seed = at(P, b); return { seed, by: b, md: once(run(seed, 1), signYears), sub: s => narayanaSubs(P, s) }; },
    brahma: P => {
      const b = brahma(P); if (!b) return null; const bs = at(P, b), seed = odd(bs) ? bs : m12(bs + 6);
      const y = s => { const l = lordOf(P, m12(s + 5)), ls = at(P, l); return ls === s ? 0 : (odd(s) ? m12(ls - s) : m12(s - ls)) + (DIG[l][ls] === 4 ? 1 : DIG[l][ls] === 0 ? -1 : 0); };
      return { seed, by: b, md: once(run(seed, odd(bs) ? 1 : -1), y), sub: s => run(at(P, lordOf(P, s)), 1) };
    },
    trikona: P => { const L = at(P, 'asc'), seed = strongest(P, [L, m12(L + 4), m12(L + 8)]); return { seed, md: once(run(seed, odd(seed) ? 1 : -1), s => years(P, s)), sub: s => { const q = orSeventh(P, s), d = odd(q) ? 1 : -1, st = [N12, N12.map(k => 5 * k % 12), [0, 3, 6, 9, 4, 7, 10, 1, 8, 11, 2, 5]][mode(q)]; return st.map(k => m12(q + d * k)); } }; },
    navamsha: P => { const L = at(P, 'asc'), seed = odd(L) ? L : ADARSA[L]; return { seed, md: once(run(seed, 1), () => 9), sub: s => run(mode(s) === 0 ? (odd(s) ? 6 : 10) : mode(s) === 1 ? (odd(s) ? 4 : 0) : 8, 1) }; },
    lagnakendradi: P => { const seed = orSeventh(P, at(P, 'asc')); return { seed, md: once(kendradi(P, seed), s => years(P, s)), sub: s => narayanaSubs(P, s) }; },
    karakakendradi: (P, x) => {
      const a = at(P, x.ak), cmp = (p, q) => strongerSign(P, p, q) === p ? -1 : 1, md = [0, 1, 2].flatMap(k => [0, 3, 6, 9].map(h => m12(a + k + h)).sort(cmp));
      return { seed: md[0], by: x.ak, md: once(md, s => years(P, s)), sub: s => mode(s) === 2 ? run(8, odd(s) ? 1 : -1) : run(m12(s + (mode(s) === 0 ? 3 : 6)), 1) };
    },
    mandooka: P => { // the frog leaps from kendra to kendra
      const L = at(P, 'asc'), d = odd(L) ? 1 : -1, seed = odd(L) ? L : m12(L + 6), frog = s => [0, 1, 2].flatMap(g => [0, 1, 2, 3].map(k => m12(s + d * (g + 3 * k))));
      const y = s => { const ls = at(P, LORDS[s]); return ls === s ? 12 : ls === m12(s + 6) ? 10 : (odd(s) ? m12(ls - s + 1) : m12(s - ls + 1)); };
      return { seed, md: once(frog(seed), y), sub: frog };
    },
    paryaya: (P, x) => { // cast in D6, and seeded from its sixth house
      const Q = x.d6, c = m12(at(Q, 'asc') + 5), k = mode(c), sr = k === 2 ? strongest(Q, [c, m12(c + 4), m12(c + 8)]) : k === 0 ? strongest(Q, [c, m12(c + 3), m12(c + 6), m12(c + 9)]) : strongerSign(Q, c, m12(c + 6));
      const d = (evenFooted(sr) ? -1 : 1) * (has(Q, 'saturn', sr) ? -1 : 1), H = [QUAD, [1, 7, 2, 8, 3, 9, 4, 10, 5, 11, 6, 12], TRIN][k];
      return { seed: sr, kind: ['Ubhaya', 'Sthira', 'Chara'][k], md: twice(byHouse(sr, d, H), s => years(Q, s)), sub: s => narayanaSubs(Q, s) };
    },
    varnada: (P, x) => { const seed = strongerSign(P, at(P, 'asc'), x.hora); return { seed, md: once(run(seed, odd(seed) ? 1 : -1), s => m12(s - x.varnada)), sub: s => run(s, odd(s) ? 1 : -1) }; },
    yogardha: P => { const seed = orSeventh(P, at(P, 'asc')); return { seed, md: once(run(seed, odd(seed) ? 1 : -1), s => (years(P, s) + signYears(s)) / 2), sub: s => narayanaSubs(P, s) }; }
  };
  // the sign a lagna in an even sign is mirrored in, by Rath's list as PyJHora gives it: Capricorn goes to Saturn's other sign, where plain mirroring would give Leo
  const ADARSA = { 1: 6, 3: 10, 5: 2, 7: 0, 9: 10, 11: 8 };
  // ----- the conditional star dashas: lords in order with their years, the star the count starts from, and its direction -----
  const STAR = {
    ashtottari: { n: 108, L: [['sun', 6], ['moon', 15], ['mars', 8], ['mercury', 17], ['saturn', 10], ['jupiter', 19], ['node_true', 12], ['venus', 21]], groups: [[5, 4], [9, 3], [12, 4], [16, 3], [19, 3], [22, 3], [25, 4], [2, 3]] },
    shodashottari: { n: 116, L: [['sun', 11], ['mars', 12], ['jupiter', 13], ['saturn', 14], ['snode_true', 15], ['moon', 16], ['mercury', 17], ['venus', 18]], from: 7 },
    dwadashottari: { n: 112, L: [['sun', 7], ['jupiter', 9], ['snode_true', 11], ['mercury', 13], ['node_true', 15], ['mars', 17], ['saturn', 19], ['moon', 21]], from: 26, back: true },
    panchottari: { n: 105, L: [['sun', 12], ['mercury', 13], ['saturn', 14], ['mars', 15], ['venus', 16], ['moon', 17], ['jupiter', 18]], from: 16 },
    shatabdika: { n: 100, L: [['sun', 5], ['moon', 5], ['venus', 10], ['mercury', 10], ['jupiter', 20], ['mars', 20], ['saturn', 30]], from: 26 },
    chaturashiti: { n: 84, L: ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'].map(g => [g, 12]), from: 14 },
    dwisaptati: { n: 72, L: ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'node_true'].map(g => [g, 9]), from: 18 },
    shashtihayani: { n: 60, L: [['jupiter', 10], ['sun', 10], ['mars', 10], ['moon', 6], ['mercury', 6], ['venus', 6], ['saturn', 6], ['node_true', 6]], blocks: [[0, 3], [3, 4], [7, 3], [10, 4], [14, 3], [17, 3], [20, 3], [23, 4]] },
    shattrimsha: { n: 36, L: [['moon', 1], ['sun', 2], ['jupiter', 3], ['mars', 4], ['mercury', 5], ['saturn', 6], ['venus', 7], ['node_true', 8]], from: 21 }
  };
  // the three conditions that ask where a lord stands. They mean the seven grahas: a node is never taken for the lord of Scorpio or Aquarius here
  const COND = {
    chaturashiti: P => { const t = m12(at(P, 'asc') + 9), l = LORDS[t]; return { t, l, ok: at(P, l) === t }; },
    ashtottari: P => { const L = at(P, 'asc'), l = LORDS[L], r = at(P, 'node_true'), h = m12(r - at(P, l)) + 1; return { l, h, inLagna: r === L, ok: [1, 4, 5, 7, 9, 10].includes(h) && r !== L }; },
    dwisaptati: P => { const L = at(P, 'asc'), s = m12(L + 6), a = LORDS[L], b = LORDS[s]; return { a, b, ok: at(P, a) === s || at(P, b) === L }; }
  };
  // the lord the Moon's star opens with, and how much of his period had passed at birth
  function starStart(k, moon) {
    const T = STAR[k], x = (((moon % 360) + 360) % 360) / (40 / 3), n = Math.floor(x), f = x - n, m27 = v => ((v % 27) + 27) % 27;
    if (T.groups) { const i = T.groups.findIndex(([a, c]) => m27(n - a) < c); return { i, gone: (m27(n - T.groups[i][0]) + f) / T.groups[i][1] }; }
    if (T.blocks) { const i = T.blocks.findIndex(([a, c]) => n >= a && n < a + c), [a, c] = T.blocks[i]; return { i, gone: (n - a + f) / c }; }
    return { i: (T.back ? m27(T.from - n) : m27(n - T.from)) % T.L.length, gone: f };
  }
  return { G9, LORDS, DIG, N12, m12, sg, odd, mode, sees, at, adv, years, lordOf, strongerPlanet, strongerSign, orSeventh, narayanaOrder, narayanaSubs, brahma, SIGN, STAR, COND, starStart };
})();
