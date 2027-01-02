// ---------- pure BaZi tables and year/pillar interaction engine (DOM-free, used by bazi.js, bazi-year.js, and check/more.js) ----------
const BZ = (() => {
  const STEMS = [['甲', 'Jia', 'Wood', 'Yang'], ['乙', 'Yi', 'Wood', 'Yin'], ['丙', 'Bing', 'Fire', 'Yang'], ['丁', 'Ding', 'Fire', 'Yin'], ['戊', 'Wu', 'Earth', 'Yang'], ['己', 'Ji', 'Earth', 'Yin'], ['庚', 'Geng', 'Metal', 'Yang'], ['辛', 'Xin', 'Metal', 'Yin'], ['壬', 'Ren', 'Water', 'Yang'], ['癸', 'Gui', 'Water', 'Yin']];
  const BRANCHES = [['子', 'Zi', 'Rat', 'Water'], ['丑', 'Chou', 'Ox', 'Earth'], ['寅', 'Yin', 'Tiger', 'Wood'], ['卯', 'Mao', 'Rabbit', 'Wood'], ['辰', 'Chen', 'Dragon', 'Earth'], ['巳', 'Si', 'Snake', 'Fire'], ['午', 'Wu', 'Horse', 'Fire'], ['未', 'Wei', 'Goat', 'Earth'], ['申', 'Shen', 'Monkey', 'Metal'], ['酉', 'You', 'Rooster', 'Metal'], ['戌', 'Xu', 'Dog', 'Earth'], ['亥', 'Hai', 'Pig', 'Water']];
  // Hidden stems per branch: index 0 is the main qi (本气); remaining entries are secondary qi (中气/余气)
  const HIDDEN = [[9], [5, 9, 7], [0, 2, 4], [1], [4, 1, 9], [2, 4, 6], [3, 5], [5, 3, 1], [6, 8, 4], [7], [4, 7, 3], [8, 0]];
  const NAYIN = [['海中金', 'Gold in the Sea'], ['炉中火', 'Fire in the Furnace'], ['大林木', 'Wood of the Great Forest'], ['路旁土', 'Earth by the Roadside'], ['剑锋金', 'Gold of the Sword Blade'], ['山头火', 'Fire on the Mountain Top'], ['涧下水', 'Water in the Ravine'], ['城头土', 'Earth on the City Wall'], ['白蜡金', 'White Wax Gold'], ['杨柳木', 'Willow Wood'],
    ['泉中水', 'Water in the Spring'], ['屋上土', 'Earth on the Roof'], ['霹雳火', 'Thunderbolt Fire'], ['松柏木', 'Pine and Cypress Wood'], ['长流水', 'Long-Flowing Water'], ['沙中金', 'Gold in the Sand'], ['山下火', 'Fire at the Foot of the Mountain'], ['平地木', 'Wood of the Plain'], ['壁上土', 'Earth on the Wall'], ['金箔金', 'Gold Leaf'],
    ['覆灯火', 'Lamp Fire'], ['天河水', 'Water of the Heavenly River'], ['大驿土', 'Earth of the Great Post Road'], ['钗钏金', 'Hairpin and Bracelet Gold'], ['桑柘木', 'Mulberry Wood'], ['大溪水', 'Water of the Great Stream'], ['沙中土', 'Earth in the Sand'], ['天上火', 'Fire in the Sky'], ['石榴木', 'Pomegranate Wood'], ['大海水', 'Water of the Great Sea']];
  const SOLAR_MONTHS = ['Lichun', 'Jingzhe', 'Qingming', 'Lixia', 'Mangzhong', 'Xiaoshu', 'Liqiu', 'Bailu', 'Hanlu', 'Lidong', 'Daxue', 'Xiaohan'];

  // Ten Gods (十神): keyed by (targetElement - dmElement + 5) % 5, then [samePolarity, diffPolarity]
  const TEN_GODS = [
    [['Friend', '比肩', 'Bi Jian'], ['Rob Wealth', '劫财', 'Jie Cai']],
    [['Eating God', '食神', 'Shi Shen'], ['Hurting Officer', '伤官', 'Shang Guan']],
    [['Indirect Wealth', '偏财', 'Pian Cai'], ['Direct Wealth', '正财', 'Zheng Cai']],
    [['Seven Killings', '七杀', 'Qi Sha'], ['Direct Officer', '正官', 'Zheng Guan']],
    [['Indirect Resource', '偏印', 'Pian Yin'], ['Direct Resource', '正印', 'Zheng Yin']]
  ];

  const m12 = x => ((x % 12) + 12) % 12;
  const m10 = x => ((x % 10) + 10) % 10;
  const pillar = idx => {
    if (!Number.isInteger(idx) || idx < 0 || idx >= 60) throw new RangeError(`Invalid pillar index: ${idx}`);
    return { idx, s: idx % 10, b: idx % 12, nayin: Math.floor(idx / 2) };
  };
  const cycOf = (s, b) => { for (let i = 0; i < 60; i++) if (i % 10 === s && i % 12 === b) return i; return -1; };
  function monthPillar(yearStem, m) {
    const k = m12(m);
    const s = (m10(yearStem) % 5 * 2 + 2 + k) % 10;
    const b = (2 + k) % 12;
    return pillar(cycOf(s, b));
  }

  function tenGod(dmStem, targetStem) {
    const rel = ((Math.floor(targetStem / 2) - Math.floor(dmStem / 2)) % 5 + 5) % 5;
    const same = (dmStem % 2) === (targetStem % 2);
    const [name, hanzi, pinyin] = TEN_GODS[rel][same ? 0 : 1];
    return { name, hanzi, pinyin, rel, same };
  }

  function hiddenWithGods(dmStem, b) {
    return HIDDEN[m12(b)].map((stem, i) => ({ stem, main: i === 0, tg: tenGod(dmStem, stem) }));
  }

  // Kong Wang / Xun Kong (空亡 / 旬空): the two branches absent from the pillar's 10-day Xun
  function emptyBranches(p) {
    return [m12(p.b - p.s - 2), m12(p.b - p.s - 1)];
  }

  // Heavenly Stem interactions: Five Combinations (天干五合) and Four Clashes (天干相冲)
  const STEM_COMBO_EL = ['Earth', 'Metal', 'Water', 'Wood', 'Fire'];
  function stemRelation(s1, s2) {
    const a = m10(s1), b = m10(s2);
    if (b === m10(a + 5)) {
      return { kind: 'combo', hanzi: '天干五合', label: 'Stem Combination', element: STEM_COMBO_EL[Math.min(a, b)], tone: 'm' };
    }
    if (Math.abs(a - b) === 6) {
      return { kind: 'clash', hanzi: '天干相冲', label: 'Stem Clash', tone: 'vs' };
    }
    return null;
  }

  // Earthly Branch pair interactions (returns an array because pairs can carry more than one relation)
  const SIX_HARMONY_EL = { 0: 'Earth', 2: 'Wood', 3: 'Fire', 4: 'Metal', 5: 'Water', 6: 'Fire' };
  const THREE_HARM = [
    { triad: [8, 0, 4], peak: 0, element: 'Water', name: 'Water Three Harmony', hanzi: '申子辰合水局' },
    { triad: [11, 3, 7], peak: 3, element: 'Wood', name: 'Wood Three Harmony', hanzi: '亥卯未合木局' },
    { triad: [2, 6, 10], peak: 6, element: 'Fire', name: 'Fire Three Harmony', hanzi: '寅午戌合火局' },
    { triad: [5, 9, 1], peak: 9, element: 'Metal', name: 'Metal Three Harmony', hanzi: '巳酉丑合金局' }
  ];
  const THREE_MEET = [
    { triad: [2, 3, 4], element: 'Wood', name: 'Spring Wood Meeting', hanzi: '寅卯辰会木局' },
    { triad: [5, 6, 7], element: 'Fire', name: 'Summer Fire Meeting', hanzi: '巳午未会火局' },
    { triad: [8, 9, 10], element: 'Metal', name: 'Autumn Metal Meeting', hanzi: '申酉戌会金局' },
    { triad: [11, 0, 1], element: 'Water', name: 'Winter Water Meeting', hanzi: '亥子丑会水局' }
  ];
  const THREE_PUNISH = [
    { triad: [2, 5, 8], sub: 'ingratitude', name: 'Ingratitude Three Punishment', hanzi: '无恩之刑' },
    { triad: [1, 10, 7], sub: 'bullying', name: 'Bullying Three Punishment', hanzi: '恃势之刑' }
  ];
  const SELF_PUNISH = [4, 6, 9, 11];
  const DESTROY_MAP = { 0: 9, 9: 0, 6: 3, 3: 6, 4: 1, 1: 4, 10: 7, 7: 10, 2: 11, 11: 2, 5: 8, 8: 5 };

  function branchPairRelations(b1, b2) {
    const a = m12(b1), b = m12(b2), lo = Math.min(a, b), hi = Math.max(a, b), out = [];
    // Six Harmony (六合): (a + b) % 12 === 1 covers (0,1), (2,11), (3,10), (4,9), (5,8), (6,7)
    if (a !== b && (a + b) % 12 === 1) {
      out.push({ kind: 'harmony6', hanzi: '六合', label: 'Six Harmony', element: SIX_HARMONY_EL[lo], tone: 'm' });
    }
    // Half-Alliance / Arched Alliance (半合 / 拱合)
    if (a !== b) {
      for (const th of THREE_HARM) {
        if (th.triad.includes(a) && th.triad.includes(b)) {
          const hasPeak = a === th.peak || b === th.peak;
          const missing = th.triad.find(x => x !== a && x !== b);
          out.push({
            kind: 'half3',
            hanzi: hasPeak ? '半合' : '拱合',
            label: hasPeak ? `${th.element} Half-Alliance` : `${th.element} Arched Alliance`,
            element: th.element,
            triad: th.triad,
            missing,
            hasPeak,
            tone: 'm'
          });
        }
      }
    }
    // Six Clash (六冲)
    if (m12(a + 6) === b) {
      out.push({ kind: 'clash', hanzi: '六冲', label: 'Clash', tone: 'vs' });
    }
    // Six Harm (六害): (a + b) % 12 === 7 covers (0,7), (1,6), (2,5), (3,4), (8,11), (9,10)
    if (a !== b && (a + b) % 12 === 7) {
      out.push({ kind: 'harm', hanzi: '六害', label: 'Harm', tone: 'vs' });
    }
    // Punishments (三刑 / 无礼之刑 / 自刑), San Ming Tong Hui Vol. 2 names
    if (lo === 0 && hi === 3) {
      out.push({ kind: 'punishment', sub: 'uncivil', hanzi: '无礼之刑', label: 'Uncivil Punishment', full: true, tone: 'vs' });
    } else if (a === b && SELF_PUNISH.includes(a)) {
      out.push({ kind: 'punishment', sub: 'self', hanzi: '自刑', label: 'Self-Punishment', full: true, tone: 'vs' });
    } else if (a !== b) {
      for (const tp of THREE_PUNISH) {
        if (tp.triad.includes(a) && tp.triad.includes(b)) {
          const missing = tp.triad.find(x => x !== a && x !== b);
          out.push({
            kind: 'punishment',
            sub: tp.sub,
            hanzi: tp.hanzi,
            label: `${tp.sub === 'ingratitude' ? 'Ingratitude' : 'Bullying'} Punishment (2 of 3)`,
            full: false,
            triad: tp.triad,
            missing,
            tone: 's'
          });
        }
      }
    }
    // Six Destruction (六破)
    if (DESTROY_MAP[a] === b) {
      out.push({ kind: 'destruction', hanzi: '六破', label: 'Destruction', tone: 's' });
    }
    return out;
  }

  // Tai Sui (太岁) / Fan Tai Sui (犯太岁)
  function taiSuiForBranch(natalBranch, yearBranch) {
    const nb = m12(natalBranch), yb = m12(yearBranch), offenses = [], harmonies = [];
    const rels = branchPairRelations(nb, yb);
    if (nb === yb) offenses.push({ kind: 'zhi', name: 'Zhi Tai Sui', hanzi: '值太岁', desc: 'Shares the branch of the year (Ben Ming Nian when on the birth year).', tone: 'vs' });
    if (rels.some(r => r.kind === 'clash')) offenses.push({ kind: 'chong', name: 'Chong Tai Sui', hanzi: '冲太岁', desc: 'Directly opposes the year branch; marks movement, change or friction.', tone: 'vs' });
    const pun = rels.find(r => r.kind === 'punishment');
    if (pun) offenses.push({ kind: 'xing', name: 'Xing Tai Sui', hanzi: '刑太岁', desc: `${pun.label} (${pun.hanzi}) with the year branch.`, tone: pun.full ? 'vs' : 's' });
    if (rels.some(r => r.kind === 'harm')) offenses.push({ kind: 'hai', name: 'Hai Tai Sui', hanzi: '害太岁', desc: 'Forms a Six Harm with the year branch; watch misunderstandings or hidden friction.', tone: 'vs' });
    if (rels.some(r => r.kind === 'destruction')) offenses.push({ kind: 'po', name: 'Po Tai Sui', hanzi: '破太岁', desc: 'Forms a Six Destruction with the year branch; watch erosion of plans or agreements.', tone: 's' });
    if (!offenses.length) {
      for (const r of rels) {
        if (r.kind === 'harmony6' || r.kind === 'half3') harmonies.push(r);
      }
    }
    return { nb, yb, offenses, harmonies, offended: offenses.length > 0 };
  }

  function taiSuiReport(natalList, yearBranch) {
    const items = natalList.filter(x => x && x.p).map(x => ({ label: x.label, p: x.p, ...taiSuiForBranch(x.p.b, yearBranch) }));
    const yearHit = items.find(x => x.label === 'Year') || null;
    const otherHits = items.filter(x => x.label !== 'Year' && x.offended);
    return { yearHit, otherHits, all: items };
  }

  // General comparison of target pillars against natal pillars (reusable for TASK-130)
  function comparePillars(natalList, targetList) {
    const pairs = [];
    for (const t of targetList) {
      if (!t || !t.p) continue;
      for (const n of natalList) {
        if (!n || !n.p) continue;
        const stemRel = stemRelation(n.p.s, t.p.s);
        const branchRels = branchPairRelations(n.p.b, t.p.b);
        if (stemRel || branchRels.length) {
          pairs.push({
            natalLabel: n.label,
            natal: n.p,
            targetLabel: t.label,
            target: t.p,
            stemRel,
            branchRels
          });
        }
      }
    }
    return pairs;
  }

  // Astronomical solar year, 12 solar months (Jie terms), and Chinese lunar New Year date
  const jdn = (y, m, d) => Math.floor(Date.UTC(y, m - 1, d) / 864e5) + 2440588;
  const _cache = new WeakMap();
  function cacheFor(A) {
    let c = _cache.get(A);
    if (!c) { c = { lichun: new Map(), cny: new Map(), solar: new Map() }; _cache.set(A, c); }
    return c;
  }
  function lichunOf(A, y) {
    const m = cacheFor(A).lichun;
    if (m.has(y)) return m.get(y);
    const d = A.SearchSunLongitude(315, A.MakeTime(new Date(Date.UTC(y, 0, 25))), 30).date;
    m.set(y, d);
    return d;
  }
  function cnyOf(A, lunarDate, y) {
    const cache = cacheFor(A).cny;
    if (cache.has(y)) return cache.get(y);
    let j = jdn(y, 1, 21), res = null;
    for (let i = 0; i < 5; i++) {
      const q = lunarDate(A, j);
      if (q.year === y && q.month === 1 && !q.leap) {
        const cnyJdn = j - (q.day - 1);
        const dt = new Date((cnyJdn - 2440588) * 864e5);
        const gy = dt.getUTCFullYear(), gm = dt.getUTCMonth() + 1, gd = dt.getUTCDate();
        res = {
          y: gy, m: gm, d: gd,
          date: new Date(Date.UTC(gy, gm - 1, gd, 12)),
          bjStart: new Date(Date.UTC(gy, gm - 1, gd) - 8 * 36e5)
        };
        break;
      }
      if (q.year < y) j += 31 - q.day;
      else j -= q.day + 15;
    }
    cache.set(y, res);
    return res;
  }
  function solarYearOf(A, Y) {
    const cache = cacheFor(A).solar;
    if (cache.has(Y)) return cache.get(Y);
    const yr = pillar(((Y - 4) % 60 + 60) % 60);
    const start = lichunOf(A, Y);
    const end = lichunOf(A, Y + 1);
    const starts = [start];
    for (let m = 1; m < 12; m++) {
      const lon = (315 + m * 30) % 360;
      const probe = new Date(starts[m - 1].getTime() + 26 * 864e5);
      starts.push(A.SearchSunLongitude(lon, A.MakeTime(probe), 15).date);
    }
    const months = [];
    for (let m = 0; m < 12; m++) {
      months.push({
        m,
        jie: SOLAR_MONTHS[m],
        lon: (315 + m * 30) % 360,
        start: starts[m],
        end: m < 11 ? starts[m + 1] : end,
        p: monthPillar(yr.s, m)
      });
    }
    const res = { Y, yr, start, end, months };
    cache.set(Y, res);
    return res;
  }

  function yearInfo(A, lunarDate, date) {
    const gy = new Date(date.getTime() + 8 * 36e5).getUTCFullYear();
    const calLichun = lichunOf(A, gy);
    const calCny = cnyOf(A, lunarDate, gy);
    const Y = date < calLichun ? gy - 1 : gy;
    const nextYr = pillar(((gy - 4) % 60 + 60) % 60);
    const sy = solarYearOf(A, Y);
    const curMonth = sy.months.find(x => date >= x.start && date < x.end) || sy.months[0];
    return { gy, Y, yr: sy.yr, nextYr, start: sy.start, end: sy.end, months: sy.months, curMonth, calLichun, calCny };
  }

  // Three Harmonies, Three Meetings (seasonal alliances), and Full Three Punishments completing in the active year
  function allianceCompletions(natalList, yInfo) {
    const natalMap = new Map();
    for (const n of natalList) {
      if (!n || !n.p) continue;
      if (!natalMap.has(n.p.b)) natalMap.set(n.p.b, []);
      natalMap.get(n.p.b).push(n.label);
    }
    const groups = [
      ...THREE_HARM.map(x => ({ ...x, category: 'harmony3', tone: 'm' })),
      ...THREE_MEET.map(x => ({ ...x, category: 'meeting3', tone: 'c' })),
      ...THREE_PUNISH.map(x => ({ ...x, category: 'punish3', tone: 'vs' }))
    ];
    const out = [];
    for (const g of groups) {
      const present = g.triad.filter(b => natalMap.has(b));
      const missing = g.triad.filter(b => !natalMap.has(b));
      if (missing.length === 0) {
        out.push({ ...g, status: 'natal', present, missing: [], yearUsed: false, month: null, start: null, end: null, activeNow: true, natalFrom: present.map(b => `${BRANCHES[b][1]} (${natalMap.get(b).join('/')})`) });
        continue;
      }
      if (missing.length === 1) {
        const missB = missing[0];
        if (yInfo.yr.b === missB) {
          out.push({ ...g, status: 'year', present, missing, yearUsed: true, month: null, start: yInfo.start, end: yInfo.end, activeNow: true, natalFrom: present.map(b => `${BRANCHES[b][1]} (${natalMap.get(b).join('/')})`) });
        } else {
          const mo = yInfo.months.find(x => x.p.b === missB);
          if (mo) {
            out.push({ ...g, status: 'month-natal', present, missing, yearUsed: false, month: mo, start: mo.start, end: mo.end, activeNow: yInfo.curMonth.m === mo.m, natalFrom: present.map(b => `${BRANCHES[b][1]} (${natalMap.get(b).join('/')})`) });
          }
        }
        continue;
      }
      if (missing.length === 2 && missing.includes(yInfo.yr.b)) {
        const missB = missing.find(b => b !== yInfo.yr.b);
        const mo = yInfo.months.find(x => x.p.b === missB);
        if (mo) {
          out.push({ ...g, status: 'month-year', present, missing: [missB], yearUsed: true, month: mo, start: mo.start, end: mo.end, activeNow: yInfo.curMonth.m === mo.m, natalFrom: present.map(b => `${BRANCHES[b][1]} (${natalMap.get(b).join('/')})`) });
        }
      }
    }
    // Sort: active whole/year first, then chronological by start date
    out.sort((a, b) => {
      const rank = { natal: 0, year: 1, 'month-natal': 2, 'month-year': 2 };
      const ra = rank[a.status], rb = rank[b.status];
      if (ra !== rb) return ra - rb;
      return (a.start ? a.start.getTime() : 0) - (b.start ? b.start.getTime() : 0);
    });
    return out;
  }

  // Cross-chart comparison of two BaZi charts (reusable for TASK-130)
  function checkEmptyCross(emptyBrs, otherPillars) {
    const hits = [];
    for (const o of otherPillars) {
      if (!o || !o.p) continue;
      for (const eb of emptyBrs) {
        if (o.p.b === eb) hits.push({ branch: eb, targetLabel: o.label, target: o.p, kind: 'fill' });
        else if (m12(eb + 6) === o.p.b) hits.push({ branch: eb, targetLabel: o.label, target: o.p, kind: 'clash' });
      }
    }
    return hits;
  }

  function compareCharts(chartA, chartB) {
    const dm = {
      aSeesB: tenGod(chartA.dy.s, chartB.dy.s),
      bSeesA: tenGod(chartB.dy.s, chartA.dy.s),
      stemRel: stemRelation(chartA.dy.s, chartB.dy.s)
    };
    const dayBranchRels = branchPairRelations(chartA.dy.b, chartB.dy.b);
    const yearBranchRels = branchPairRelations(chartA.yr.b, chartB.yr.b);
    const pairs = comparePillars(chartA.pillars, chartB.pillars);
    const emptyCross = {
      aEmptyHitByB: checkEmptyCross(emptyBranches(chartA.dy), chartB.pillars),
      bEmptyHitByA: checkEmptyCross(emptyBranches(chartB.dy), chartA.pillars)
    };
    return { dm, dayBranchRels, yearBranchRels, pairs, emptyCross };
  }

  // Joint Three Harmonies, Three Meetings, and Full Three Punishments formed by combining 2+ charts (optionally with active year/month)
  function jointAlliances(charts, yInfo) {
    if (!Array.isArray(charts) || charts.length < 2) return [];
    const groups = [
      ...THREE_HARM.map(x => ({ ...x, category: 'harmony3', tone: 'm' })),
      ...THREE_MEET.map(x => ({ ...x, category: 'meeting3', tone: 'c' })),
      ...THREE_PUNISH.map(x => ({ ...x, category: 'punish3', tone: 'vs' }))
    ];
    const perChartBranches = charts.map(c => new Set((c.pillars || []).filter(x => x && x.p).map(x => x.p.b)));
    const out = [];
    for (const g of groups) {
      const branchMap = new Map();
      for (let i = 0; i < charts.length; i++) {
        const c = charts[i];
        const byBranch = new Map();
        for (const x of (c.pillars || [])) {
          if (!x || !x.p || !g.triad.includes(x.p.b)) continue;
          if (!byBranch.has(x.p.b)) byBranch.set(x.p.b, []);
          byBranch.get(x.p.b).push(x.label);
        }
        for (const [b, labels] of byBranch.entries()) {
          if (!branchMap.has(b)) branchMap.set(b, []);
          branchMap.get(b).push({ name: c.name, chartIdx: i, labels });
        }
      }
      const present = g.triad.filter(b => branchMap.has(b));
      const missing = g.triad.filter(b => !branchMap.has(b));
      const contributors = new Set(present.flatMap(b => branchMap.get(b).map(x => x.chartIdx)));
      if (contributors.size < 2) continue;
      const holders = present.map(b => ({ b, entries: branchMap.get(b) }));
      if (missing.length === 0) {
        const soloComplete = perChartBranches.some(set => g.triad.every(b => set.has(b)));
        if (soloComplete) continue;
        out.push({ ...g, status: 'joint-natal', present, missing: [], holders, yearUsed: false, month: null, start: null, end: null, activeNow: true });
        continue;
      }
      if (missing.length === 1) {
        const missB = missing[0];
        if (yInfo.yr.b === missB) {
          out.push({ ...g, status: 'year', present, missing, holders, yearUsed: true, month: null, start: yInfo.start, end: yInfo.end, activeNow: true });
        } else {
          const mo = yInfo.months.find(x => x.p.b === missB);
          if (mo) {
            out.push({ ...g, status: 'month-natal', present, missing, holders, yearUsed: false, month: mo, start: mo.start, end: mo.end, activeNow: yInfo.curMonth.m === mo.m });
          }
        }
        continue;
      }
      if (missing.length === 2 && missing.includes(yInfo.yr.b)) {
        const missB = missing.find(b => b !== yInfo.yr.b);
        const mo = yInfo.months.find(x => x.p.b === missB);
        if (mo) {
          out.push({ ...g, status: 'month-year', present, missing: [missB], holders, yearUsed: true, month: mo, start: mo.start, end: mo.end, activeNow: yInfo.curMonth.m === mo.m });
        }
      }
    }
    out.sort((a, b) => {
      const rank = { 'joint-natal': 0, year: 1, 'month-natal': 2, 'month-year': 2 };
      const ra = rank[a.status], rb = rank[b.status];
      if (ra !== rb) return ra - rb;
      return (a.start ? a.start.getTime() : 0) - (b.start ? b.start.getTime() : 0);
    });
    return out;
  }

  return {
    STEMS, BRANCHES, HIDDEN, NAYIN, SOLAR_MONTHS, TEN_GODS,
    THREE_HARM, THREE_MEET, THREE_PUNISH, SELF_PUNISH, DESTROY_MAP,
    pillar, cycOf, monthPillar, tenGod, hiddenWithGods, emptyBranches,
    stemRelation, branchPairRelations, taiSuiForBranch, taiSuiReport,
    comparePillars, compareCharts, lichunOf, cnyOf, yearInfo, allianceCompletions, jointAlliances
  };
})();
