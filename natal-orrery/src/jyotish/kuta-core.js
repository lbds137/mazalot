// ---------- kuta matching, the rules alone (no page state, so check/kuta.js can run them) ----------
const KC = (() => {
  // a Moon is { n: nakshatra 0-26, pada 1-4, s: sign 0-11, d: degrees within the sign }; `a` sits in the first seat (the texts: the groom), `b` in the second (the bride)
  const moon = sid => { const l = ((sid % 360) + 360) % 360; return { n: Math.floor(l * 3 / 40 + 1e-9) % 27, pada: Math.floor(l * 3 / 10 + 1e-9) % 4 + 1, s: Math.floor(l / 30), d: l % 30 }; };
  const LORD = ['mars', 'venus', 'mercury', 'moon', 'sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'saturn', 'jupiter'], FR = { sun: ['moon', 'mars', 'jupiter'], moon: ['sun', 'mercury'], mars: ['sun', 'moon', 'jupiter'], mercury: ['sun', 'venus'], jupiter: ['sun', 'moon', 'mars'], venus: ['mercury', 'saturn'], saturn: ['mercury', 'venus'] }, EN = { sun: ['venus', 'saturn'], moon: [], mars: ['mercury'], mercury: ['moon'], jupiter: ['mercury', 'venus'], venus: ['sun', 'moon'], saturn: ['sun', 'moon', 'mars'] };
  const rel = (x, y) => (x === y || FR[x].includes(y) ? 1 : EN[x].includes(y) ? -1 : 0), RELW = { 1: 'friend', 0: 'neutral', '-1': 'enemy' }, count = (from, to, m) => ((to - from) % m + m) % m + 1; // both ends counted
  const VARNA = ['Kshatriya', 'Vaishya', 'Shudra', 'Brahmin'], RANK = [3, 2, 1, 4], VN = ['four-footed', 'human', 'water-born', 'forest', 'insect'], vashyaOf = m => [0, 0, 1, 2, 3, 1, 1, 4, m.d < 15 ? 1 : 0, m.d < 15 ? 0 : 2, 1, 2][m.s];
  const VASHYA = [[2, 1, 1, 0, 1], [1, 2, 0.5, 0, 1], [1, 0.5, 2, 1, 1], [0, 0, 1, 2, 0], [1, 1, 1, 0, 2]]; // the same from either seat, as the Piyushadhara on Muhurta Chintamani 6.23 says of these points
  const GANA = [0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0], GN = ['Deva', 'Manushya', 'Rakshasa'], GPT = [[6, 6, 0], [5, 6, 0], [1, 0, 6]], NADI = n => [0, 1, 2, 2, 1, 0][n % 6], NN = ['Adi', 'Madhya', 'Antya'];
  const TARA = ['Parama Mitra', 'Janma', 'Sampat', 'Vipat', 'Kshema', 'Pratyari', 'Sadhaka', 'Vadha', 'Mitra'], badTara = c => [3, 5, 7].includes(c % 9);
  // eight kutas, 36 points; yoni(na, nb) gives the page's own table of animals
  function eight(a, b, yoni) {
    const va = vashyaOf(a), vb = vashyaOf(b), t1 = count(b.n, a.n, 27), t2 = count(a.n, b.n, 27), la = LORD[a.s], lb = LORD[b.s], r1 = rel(la, lb), r2 = rel(lb, la), hi = Math.max(r1, r2), lo = Math.min(r1, r2), d = count(a.s, b.s, 12), e = count(b.s, a.s, 12), y = yoni(a.n, b.n), same = NADI(a.n) === NADI(b.n), far = [2, 5, 6, 8, 9, 12].includes(d);
    const K = [
      { k: 'Varna', max: 1, p: RANK[a.s % 4] >= RANK[b.s % 4] ? 1 : 0, a: VARNA[a.s % 4], b: VARNA[b.s % 4] },
      { k: 'Vashya', max: 2, p: VASHYA[va][vb], a: VN[va], b: VN[vb] },
      { k: 'Tara', max: 3, p: (badTara(t1) ? 0 : 1.5) + (badTara(t2) ? 0 : 1.5), a: TARA[t1 % 9], b: TARA[t2 % 9] },
      { k: 'Yoni', max: 4, p: y.pts, a: y.a, b: y.b },
      { k: 'Graha Maitri', max: 5, p: { 11: 5, 10: 4, '00': 3, '1-1': 1, '0-1': 0.5, '-1-1': 0 }['' + hi + lo], a: la, b: lb, rel: [RELW[r1], RELW[r2]] },
      { k: 'Gana', max: 6, p: GPT[GANA[a.n]][GANA[b.n]], a: GN[GANA[a.n]], b: GN[GANA[b.n]] },
      { k: 'Bhakuta', max: 7, p: far ? 0 : 7, dist: [d, e] },
      { k: 'Nadi', max: 8, p: same ? 0 : 8, a: NN[NADI(a.n)], b: NN[NADI(b.n)] }];
    const lifted = [], held = []; if (far && r1 === 1 && r2 === 1) (same ? held : lifted).push(['Bhakuta', la === lb ? 'both Moon signs have the same lord' : 'the lords of the two Moon signs are friends of each other']); // the texts allow this only while the nadis differ
    if (same) { if (a.s === b.s && a.n !== b.n) lifted.push(['Nadi', 'the Moons share a sign and not a star']); else if (a.n === b.n && a.s !== b.s) lifted.push(['Nadi', 'the Moons share a star and not a sign']); else if (a.n === b.n && a.pada !== b.pada) lifted.push(['Nadi', 'the Moons share a star and not a quarter']); }
    return { K, total: K.reduce((x, q) => x + q.p, 0), faults: [far && 'Bhakuta', same && 'Nadi'].filter(Boolean), lifted, held };
  }
  // ten poruthams of the south, each met or not; counts run from b's star or sign to a's
  const LIMB = n => [0, 1, 2, 3, 4, 3, 2, 1, 0][n % 9], LN = ['foot', 'hip', 'navel', 'neck', 'head'], VEDHA = [[0, 17], [1, 16], [2, 15], [3, 14], [5, 21], [6, 20], [7, 19], [8, 18], [9, 26], [10, 25], [11, 24], [12, 23], [4, 13], [4, 22], [13, 22]], YIELD = [[4, 7], [3, 6], [5], [7, 8], [6], [2, 11], [5, 9], [3], [11], [0, 10], [0], [9]];
  function ten(a, b, yoni) {
    const c = count(b.n, a.n, 27), s = count(b.s, a.s, 12), la = LORD[a.s], lb = LORD[b.s], g = [GANA[a.n], GANA[b.n]], y = yoni(a.n, b.n);
    return [
      { k: 'Dina', ok: [0, 2, 4, 6, 8].includes(c % 9), why: `${c} stars counted: ${TARA[c % 9]}` },
      { k: 'Gana', ok: g[0] === g[1] || (g[0] < 2 && g[1] < 2), why: `${GN[g[0]]} and ${GN[g[1]]}` },
      { k: 'Mahendra', ok: c % 3 === 1 && c > 1, why: `${c} stars counted; 4, 7, 10 and every third after them are good` },
      { k: 'Stri Dirgha', ok: c > 13, why: `${c} stars counted; more than 13 is good` },
      { k: 'Yoni', ok: y.pts > 0, why: `${y.a} and ${y.b}` },
      { k: 'Rashi', ok: s === 1 || s >= 7, why: s === 1 ? 'the same sign' : `${s} signs counted; 7 or more is good` },
      { k: 'Rashi lord', ok: rel(la, lb) >= 0 && rel(lb, la) >= 0, lords: [la, lb], why: rel(la, lb) >= 0 && rel(lb, la) >= 0 ? 'neither is the other\'s enemy' : 'one is the other\'s enemy' },
      { k: 'Vashya', ok: a.s === b.s || YIELD[b.s].includes(a.s), why: YIELD[b.s].includes(a.s) ? 'one sign is drawn to the other' : a.s === b.s ? 'the same sign' : 'neither sign is drawn this way' },
      { k: 'Rajju', ok: LIMB(a.n) !== LIMB(b.n), why: `${LN[LIMB(a.n)]} and ${LN[LIMB(b.n)]}` },
      { k: 'Vedha', ok: !VEDHA.some(v => v.includes(a.n) && v.includes(b.n) && a.n !== b.n), why: VEDHA.some(v => v.includes(a.n) && v.includes(b.n) && a.n !== b.n) ? 'the two stars pierce each other' : 'the stars do not pierce each other' }];
  }
  return { moon, eight, ten, GANA, NADI, LIMB, VEDHA, count, rel, LORD };
})();
