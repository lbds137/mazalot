// ---------- v6.2 BaZi: four pillars with Nayin ----------
const BZ_STEM = [['甲', 'Jia', 'Wood', 'Yang'], ['乙', 'Yi', 'Wood', 'Yin'], ['丙', 'Bing', 'Fire', 'Yang'], ['丁', 'Ding', 'Fire', 'Yin'], ['戊', 'Wu', 'Earth', 'Yang'], ['己', 'Ji', 'Earth', 'Yin'], ['庚', 'Geng', 'Metal', 'Yang'], ['辛', 'Xin', 'Metal', 'Yin'], ['壬', 'Ren', 'Water', 'Yang'], ['癸', 'Gui', 'Water', 'Yin']];
const BZ_BRANCH = [['子', 'Zi', 'Rat', 'Water'], ['丑', 'Chou', 'Ox', 'Earth'], ['寅', 'Yin', 'Tiger', 'Wood'], ['卯', 'Mao', 'Rabbit', 'Wood'], ['辰', 'Chen', 'Dragon', 'Earth'], ['巳', 'Si', 'Snake', 'Fire'], ['午', 'Wu', 'Horse', 'Fire'], ['未', 'Wei', 'Goat', 'Earth'], ['申', 'Shen', 'Monkey', 'Metal'], ['酉', 'You', 'Rooster', 'Metal'], ['戌', 'Xu', 'Dog', 'Earth'], ['亥', 'Hai', 'Pig', 'Water']];
const BZ_HIDDEN = [[9], [5, 9, 7], [0, 2, 4], [1], [4, 1, 9], [2, 4, 6], [3, 5], [5, 3, 1], [6, 8, 4], [7], [4, 7, 3], [8, 0]];
const NAYIN = [['海中金', 'Gold in the Sea'], ['炉中火', 'Fire in the Furnace'], ['大林木', 'Wood of the Great Forest'], ['路旁土', 'Earth by the Roadside'], ['剑锋金', 'Gold of the Sword Blade'], ['山头火', 'Fire on the Mountain Top'], ['涧下水', 'Water in the Ravine'], ['城头土', 'Earth on the City Wall'], ['白蜡金', 'White Wax Gold'], ['杨柳木', 'Willow Wood'],
  ['泉中水', 'Water in the Spring'], ['屋上土', 'Earth on the Roof'], ['霹雳火', 'Thunderbolt Fire'], ['松柏木', 'Pine and Cypress Wood'], ['长流水', 'Long-Flowing Water'], ['沙中金', 'Gold in the Sand'], ['山下火', 'Fire at the Foot of the Mountain'], ['平地木', 'Wood of the Plain'], ['壁上土', 'Earth on the Wall'], ['金箔金', 'Gold Leaf'],
  ['覆灯火', 'Lamp Fire'], ['天河水', 'Water of the Heavenly River'], ['大驿土', 'Earth of the Great Post Road'], ['钗钏金', 'Hairpin and Bracelet Gold'], ['桑柘木', 'Mulberry Wood'], ['大溪水', 'Water of the Great Stream'], ['沙中土', 'Earth in the Sand'], ['天上火', 'Fire in the Sky'], ['石榴木', 'Pomegranate Wood'], ['大海水', 'Water of the Great Sea']];
const NAYIN_EL = n => NAYIN[n][1].match(/Gold|Fire|Wood|Earth|Water/)[0].replace('Gold', 'Metal');
const BZ_COL = { Wood: 'var(--teal)', Fire: 'var(--rose)', Earth: 'var(--gold)', Metal: 'var(--muted)', Water: 'var(--blue)' };
const pillar = idx => ({ idx, s: idx % 10, b: idx % 12, nayin: Math.floor(idx / 2) });
const cycOf = (s, b) => { for (let i = 0; i < 60; i++) if (i % 10 === s && i % 12 === b) return i; return -1; };
// Lichun (Sun at 315°) of a Gregorian year
const lichun = y => E.A.SearchSunLongitude(315, E.A.MakeTime(new Date(Date.UTC(y, 0, 25))), 30).date;
function baziData() {
  return jyMemo('bazi', [V5.bzSolar, V5.bzZi].join(), () => {
    const d = BIRTH.date, sunLon = E.A.SunPosition(E.A.MakeTime(d)).elon;
    const gy = d.getUTCFullYear(), lc = lichun(gy), Y = d < lc ? gy - 1 : gy;
    const yr = pillar(((Y - 4) % 60 + 60) % 60);
    const m = Math.floor(E.norm(sunLon - 315) / 30), mo = pillar(cycOf((yr.s % 5 * 2 + 2 + m) % 10, (2 + m) % 12));
    const lt = V5.bzSolar ? wsLMT(d, BIRTH.lng) : wsLocal(d, PLACES.birth.tz);
    let jdn = wsJDN(lt.y, lt.m, lt.d); const late = lt.h >= 23;
    if (late && V5.bzZi === 'split') jdn += 1;
    const dy = pillar(((jdn + 49) % 60 + 60) % 60);
    const hb = Math.floor(((lt.h + 1) % 24) / 2), hs = ((late && V5.bzZi === 'midnight' ? dy.s + 1 : dy.s) % 5 * 2 + hb) % 10;
    const hr = tu() ? null : pillar(cycOf(hs, hb));
    return { yr, mo, dy, hr, Y, lc, m, lt, sunLon };
  });
}
function baziPane() {
  const B = baziData(), cols = [['Hour', B.hr], ['Day', B.dy], ['Month', B.mo], ['Year', B.yr]];
  const cell = (c, el, sub) => `<div class="bzc" style="color:${BZ_COL[el]}"><span class="bzh">${c}</span><span class="tiny">${sub}</span></div>`;
  let h = `<div class="bzgrid">${cols.map(([n, p]) => `<div class="bzcol"><div class="tiny muted">${n}${n === 'Day' ? ' (Day Master)' : ''}</div>${p ? cell(BZ_STEM[p.s][0], BZ_STEM[p.s][2], `${BZ_STEM[p.s][1]} · ${BZ_STEM[p.s][3]} ${BZ_STEM[p.s][2]}`) + cell(BZ_BRANCH[p.b][0], BZ_BRANCH[p.b][3], `${BZ_BRANCH[p.b][1]} · ${BZ_BRANCH[p.b][2]}`) + `<div class="tiny">Hidden: ${BZ_HIDDEN[p.b].map(k => `<span style="color:${BZ_COL[BZ_STEM[k][2]]}">${BZ_STEM[k][0]}</span>`).join(' ')}</div><div class="tiny muted">${NAYIN[p.nayin][0]} ${esc(NAYIN[p.nayin][1])}</div>` : '<div class="tiny muted">needs the birth time</div>'}</div>`).join('')}</div>`;
  const ps = cols.map(c => c[1]).filter(Boolean), cnt = { Wood: 0, Fire: 0, Earth: 0, Metal: 0, Water: 0 };
  ps.forEach(p => { cnt[BZ_STEM[p.s][2]]++; cnt[BZ_BRANCH[p.b][3]]++; });
  const dm = BZ_STEM[B.dy.s];
  h += wsKV([['Day Master', `${dm[0]} ${dm[1]}, ${dm[3]} ${dm[2]}`], ['Year animal', `${BZ_STEM[B.yr.s][2]} ${BZ_BRANCH[B.yr.b][2]} (solar year from Lichun ${esc(fdate(B.lc))})`], ['Year Nayin', `${NAYIN[B.yr.nayin][0]} ${esc(NAYIN[B.yr.nayin][1])} (${NAYIN_EL(B.yr.nayin)})`], ['Elements in the ' + ps.length * 2 + ' characters', Object.entries(cnt).map(([k, v]) => `<span style="color:${BZ_COL[k]}">${k} ${v}</span>`).join(' · ')], ['Time used', `${String(Math.floor(B.lt.h)).padStart(2, '0')}:${String(Math.floor(B.lt.h % 1 * 60)).padStart(2, '0')} ${V5.bzSolar ? 'local mean solar time' : 'clock time'}, ${B.lt.y}-${String(B.lt.m).padStart(2, '0')}-${String(B.lt.d).padStart(2, '0')}`]]);
  const ctl = v5Chips('bzSolar', [[true, 'Local mean solar time'], [false, 'Clock time']], 'Hour from') + v5Chips('bzZi', [['split', 'Day starts 23:00'], ['midnight', 'Day starts 00:00']], 'Zi hour');
  return box('BaZi: the four pillars', ctl + h + GUESS_S('bazi', `Year pillar changes at Lichun (the Sun at 315° of apparent longitude), not at the lunar new year. Month pillars follow the twelve solar terms that open each month (Sun at 315°, 345°, 15° and so on), with the month stem from the year stem by the five-tiger rule. ¶Day and hour¶Day pillar from the continuous sixty-day count (Julian Day Number + 49, modulo 60; 1 January 2000 = 戊午). Hour pillar from the two-hour branches, stem by the five-rat rule. ¶Clock and Nayin¶${V5.bzSolar ? 'Hours use local mean solar time from the birth longitude (no equation-of-time correction).' : 'Hours use the clock time of the birth zone.'} ${V5.bzZi === 'split' ? 'The day changes at 23:00, the start of the Zi hour.' : 'The day changes at midnight; 23:00-24:00 takes the next day\'s stem for the hour (late Zi).'} Nayin from the pair of the sixty-cycle.`));
}
WS_SUBS.push(['bazi', 'BaZi']); WS_PANE.bazi = baziPane;
// ---------- v6.8 Da Yun: the ten-year luck pillars ----------
// per-chart setting in localStorage natal-orrery.bzsex: { g: 'woman'|'man'|'other', pol: 'yin'|'yang', dir: ''|'fwd'|'back' }; older 'm'/'f' (male/female) values read as man/woman
const bzRec = () => { const m = store.get('bzsex', {}), v = m && CUR ? m[CUR.id] : null; if (!v) return {}; if (typeof v === 'string') return { g: /^(m|male)$/.test(v) ? 'man' : /^(f|female)$/.test(v) ? 'woman' : '' }; return v; };
const bzPol = r => r.g === 'man' ? 'yang' : r.g === 'woman' ? 'yin' : r.g === 'other' ? (r.pol || '') : '';
document.addEventListener('click', ev => {
  const t = ev.target.closest && ev.target.closest('[data-bzset]'); if (!t || !CUR) return;
  const [k, v] = t.dataset.bzset.split(':'), m = store.get('bzsex', {}) || {}, r = Object.assign({}, bzRec());
  r[k] = r[k] === v && k !== 'g' ? '' : v; m[CUR.id] = r; store.set('bzsex', m); REFOCUS = KEEP = `[data-bzset="${t.dataset.bzset}"]`; render();
});
function daYun(fwd) {
  return jyMemo('dayun', [fwd, V5.bzSolar, V5.bzZi].join(), () => {
    const B = baziData(), d = BIRTH.date, yangYear = B.yr.s % 2 === 0;
    const lon = B.sunLon, A = E.A;
    const term = fwd ? A.SearchSunLongitude(E.norm(15 + 30 * Math.ceil((lon - 15) / 30 + 1e-9)), A.MakeTime(d), 40).date : A.SearchSunLongitude(E.norm(15 + 30 * Math.floor((lon - 15) / 30)), A.MakeTime(new Date(d.getTime() - 35 * 864e5)), 40).date;
    const days = Math.abs(term - d) / 864e5, startYrs = days / 3;
    const start = new Date(d.getTime() + startYrs * E.YEAR * 864e5);
    const pills = [];
    for (let k = 1; k <= 9; k++) { const idx = ((B.mo.idx + (fwd ? k : -k)) % 60 + 60) % 60; pills.push({ p: pillar(idx), from: new Date(start.getTime() + (k - 1) * 10 * E.YEAR * 864e5), to: new Date(start.getTime() + k * 10 * E.YEAR * 864e5), age: startYrs + (k - 1) * 10 }); }
    return { fwd, term, days, startYrs, start, pills, yangYear };
  });
}
function daYunHTML() {
  const r = bzRec(), pol = bzPol(r), yangYear = baziData().yr.s % 2 === 0;
  const chip = (k, v, l) => `<button type="button" class="chip ${r[k] === v ? 'on' : ''}" data-bzset="${k}:${v}" aria-pressed="${r[k] === v}">${l}</button>`;
  let ctl = `<div class="subnav" role="group" aria-label="Person"><span class="tiny muted">Person</span>${chip('g', 'woman', 'Woman')}${chip('g', 'man', 'Man')}${chip('g', 'other', 'Nonbinary or other')}</div>`;
  if (r.g === 'other') ctl += `<div class="subnav" role="group" aria-label="Polarity"><span class="tiny muted">Polarity</span>${chip('pol', 'yin', 'Yin')}${chip('pol', 'yang', 'Yang')}</div><div class="subnav" role="group" aria-label="Set direction directly"><span class="tiny muted">Set direction directly</span>${chip('dir', 'fwd', 'Forward')}${chip('dir', 'back', 'Backward')}</div>`;
  const direct = r.g === 'other' && r.dir;
  if (!direct && !pol) return box('Da Yun: the luck pillars', ctl + `<p>The direction of the luck pillars comes from the polarity of the year stem and of the person. ${r.g === 'other' ? 'Choose a polarity, or set the direction directly.' : 'Choose an option above.'} The choice is kept in this browser for this chart only.</p>` + DAYUN_METHOD());
  const fwd = direct ? r.dir === 'fwd' : (pol === 'yang') === yangYear;
  const Y = daYun(fwd), now = S.date || new Date(), yrs = Math.floor(Y.startYrs), mos = Math.round((Y.startYrs - yrs) * 12);
  const rows = Y.pills.map(x => { const on = now >= x.from && now < x.to, p = x.p; return tr([`${Math.round(x.age * 10) / 10}`, `<span style="font-size:20px;color:${BZ_COL[BZ_STEM[p.s][2]]}">${BZ_STEM[p.s][0]}</span><span style="font-size:20px;color:${BZ_COL[BZ_BRANCH[p.b][3]]}">${BZ_BRANCH[p.b][0]}</span>`, `${BZ_STEM[p.s][1]} ${BZ_BRANCH[p.b][1]} · ${BZ_STEM[p.s][3]} ${BZ_STEM[p.s][2]} ${BZ_BRANCH[p.b][2]}`, `${NAYIN[p.nayin][0]} ${esc(NAYIN[p.nayin][1])}`, `${esc(softDate(x.from))} to ${esc(softDate(x.to))}`], on ? NOW_ROW : ''); });
  const why = direct ? 'direction set directly' : `${yangYear ? 'yang' : 'yin'} year stem, ${pol} person: ${(pol === 'yang') === yangYear ? 'same polarity' : 'opposite polarity'}`;
  const h = ctl + `<p class="lead">The pillars run <b>${fwd ? 'forward' : 'backward'}</b> from the month pillar (${why}). The first starts at age <b>${tu() ? 'about ' : ''}${yrs} years ${mos} months</b> (${esc(softDate(Y.start))}).</p>` + (tu() ? '<p class="note" role="note">Without a birth time the start, and every date after it, can be about two months out.</p>' : '') + table(['Age', 'Pillar', '', 'Nayin', 'Years'], rows) + `<p class="tiny muted">Highlighted: the pillar running on the date set in the controls.</p>`;
  return box('Da Yun: the luck pillars', h + DAYUN_METHOD(Y));
}
const DAYUN_METHOD = Y => GUESS_S('luck', `Classical texts derive luck-pillar direction from the polarity of the year and of the person; this tool lets that polarity be chosen. Woman counts as yin and Man as yang. Same polarity as the year stem runs forward through the sixty-cycle from the month pillar; opposite polarity runs backward. ¶Starting age¶${Y ? `The starting age is the time from birth to the ${Y.fwd ? 'next' : 'previous'} solar-term boundary that opens a month (the Sun at 15°, 45°, ... of apparent longitude), here ${Y.days.toFixed(1)} days, at the usual rate of three days to one year.` : 'The starting age is the time from birth to the nearest month-opening solar term in that direction, at three days to one year.'} Each pillar lasts ten years.`);
const baziPane0 = baziPane;
WS_PANE.bazi = () => baziPane0() + daYunHTML();
