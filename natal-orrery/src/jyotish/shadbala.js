// ---------- v5 item 3: Shadbala (six strengths, BPHS) and Bhava bala ----------
const SB_G = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'];
const SB_NAT = { // natural relations (BPHS): friends 1, neutral 0, enemies -1
  sun: { moon: 1, mars: 1, jupiter: 1, mercury: 0, venus: -1, saturn: -1 },
  moon: { sun: 1, mercury: 1, mars: 0, jupiter: 0, venus: 0, saturn: 0 },
  mars: { sun: 1, moon: 1, jupiter: 1, venus: 0, saturn: 0, mercury: -1 },
  mercury: { sun: 1, venus: 1, mars: 0, jupiter: 0, saturn: 0, moon: -1 },
  jupiter: { sun: 1, moon: 1, mars: 1, saturn: 0, mercury: -1, venus: -1 },
  venus: { mercury: 1, saturn: 1, mars: 0, jupiter: 0, sun: -1, moon: -1 },
  saturn: { mercury: 1, venus: 1, jupiter: 0, sun: -1, moon: -1, mars: -1 }
};
const SB_MT = { sun: [4, 0, 20], moon: [1, 3, 30], mars: [0, 0, 12], mercury: [5, 15, 20], jupiter: [8, 0, 10], venus: [6, 0, 15], saturn: [10, 0, 20] };
const SB_EXDEG = { sun: 10, moon: 33, mars: 298, mercury: 165, jupiter: 95, venus: 357, saturn: 200 }; // deep exaltation points
const SB_REQ = { sun: 390, moon: 360, mars: 300, mercury: 420, jupiter: 390, venus: 330, saturn: 300 };
const SB_NAIS = { sun: 60, moon: 51.43, venus: 42.86, jupiter: 34.29, mercury: 25.71, mars: 17.14, saturn: 8.57 };
const SB_DISC = { mars: 9.4, mercury: 6.6, jupiter: 190.4, venus: 16.6, saturn: 158 };
const SB_HORA = ['sun', 'venus', 'mercury', 'moon', 'saturn', 'jupiter', 'mars'];
const SB_WEEK = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'];
// The lords of the year and the month: the weekdays on which the running 360 and 30 days began, counted from the creation, a Sunday (Surya Siddhanta 1.51-52;
// Santhanam's notes to Parashara's Shadbala work it the same way). 714402296627 days lead from there to the Kali epoch, a Friday, Julian day 588465.5. Burgess's 714404108573 days on 1 January 1860 count that day too, so it is number ...572 here, and a Sunday is 0 modulo 7.
const sbYearMonth = jdLocal => { const n = Math.floor(jdLocal - 588465.5) + 714402296627, first = len => SB_WEEK[(n - n % len) % 7]; return { abda: first(360), masa: first(30) }; };
const SB_ML = { mercury: [252.25084, 4.09233445], venus: [181.97973, 1.60213034], sun: [280.46435, 0.98560910], mars: [355.45332, 0.52402068], jupiter: [34.40438, 0.08308529], saturn: [49.94432, 0.03344414] };
const sbFold = a => { a = E.norm(a); return a > 180 ? 360 - a : a; };
function sbDrishti(d, from) { // BPHS aspect value (virupas) for arc d from the aspecting graha, with the special aspects
  let v = 0;
  if (d >= 30 && d < 60) v = (d - 30) / 2; else if (d >= 60 && d < 90) { v = d - 60 + 15; if (from === 'saturn') v += 45; }
  else if (d >= 90 && d < 120) { v = (120 - d) / 2 + 30; if (from === 'mars') v += 15; } else if (d >= 120 && d < 150) { v = 150 - d; if (from === 'jupiter') v += 30; }
  else if (d >= 150 && d < 180) v = 2 * (d - 150); else if (d >= 180 && d < 300) { v = (300 - d) / 2; if (from === 'mars' && d >= 210 && d < 240) v += 15; if (from === 'jupiter' && d >= 240 && d < 270) v += 30; if (from === 'saturn' && d >= 270 && d < 300) v += 45; }
  return v;
}
function shadbala() {
  return jyMemo('shadbala', V5.moonRule, () => {
    const P = {}, lag = NAT.asc.sid, mc = NAT.mc.sid, d = BIRTH.date, A = E.A, obs = new A.Observer(BIRTH.lat, BIRTH.lng, 0), t = E.time(d);
    SB_G.forEach(g => { P[g] = { sid: NAT[g].sid, s: v5Sgn(g) }; });
    const elong = natElong(), benefic = g => g === 'moon' ? jyMoonBenefic(elong) : g === 'mercury' ? jyIsBenefic('mercury', NAT, elong) : ['jupiter', 'venus'].includes(g);
    // compound relations
    const temp = (a, b) => [2, 3, 4, 10, 11, 12].includes((P[b].s - P[a].s + 12) % 12 + 1) ? 1 : -1;
    const comp = (a, b) => a === b ? 2 : (SB_NAT[a][b] || 0) + temp(a, b); // 2 great friend ... -2 great enemy
    const SV = { 2: 22.5, 1: 15, 0: 7.5, '-1': 3.75, '-2': 1.875 };
    const VARGAS = [1, 2, 3, 7, 9, 12, 30];
    const out = {};
    // time facts
    const sr = v5Sunrises(d, BIRTH.lat, BIRTH.lng), rise = sr.rise, set = sr.set, next = sr.next;
    const isDay = sunIsUp(sr, d, BIRTH.lat, BIRTH.lng);
    const ha = A.HourAngle(A.Body.Sun, t, obs) * 15, fromMid = 180 - sbFold(ha); // degrees of hour angle from local midnight
    const jdLocal = d.getTime() / 864e5 + 2440587.5 + BIRTH.lng / 360, { abda, masa } = sbYearMonth(jdLocal);
    const lmtDay = rise ? new Date(rise.getTime() + BIRTH.lng / 15 * 3600e3).getUTCDay() : new Date(d.getTime() + BIRTH.lng / 15 * 3600e3).getUTCDay();
    const vara = SB_WEEK[lmtDay];
    const hrs = rise ? Math.floor((d - rise) / 3600e3) : 0, hora = SB_HORA[(SB_HORA.indexOf(vara) + hrs) % 7];
    let tri = 'jupiter';
    if (rise && set && next) { if (isDay) { const f = (d - rise) / (set - rise); tri = f < 1 / 3 ? 'mercury' : f < 2 / 3 ? 'sun' : 'saturn'; } else { const s0 = d >= set ? set : null, f = s0 ? (d - s0) / (next - s0) : 0; tri = f < 1 / 3 ? 'moon' : f < 2 / 3 ? 'venus' : 'mars'; } }
    const pk = sbFold(elong);
    const days = t.ut; // days from J2000
    const ml = k => E.norm(SB_ML[k][0] + SB_ML[k][1] * days);
    const eps = 23.4393 - 0.013 * days / 36525;
    SB_G.forEach(g => {
      const x = P[g], deg = x.sid % 30, b = {};
      // Sthana
      b.uchcha = sbFold(x.sid - (SB_EXDEG[g] + 180)) / 3;
      let sv = 0; const svd = [];
      VARGAS.forEach(n => { const vs = n === 1 ? x.s : E.varga(x.sid, n).sign, lord = RULER[vs]; let v;
        if (n === 1 && SB_MT[g][0] === vs && deg >= SB_MT[g][1] && deg < SB_MT[g][2]) v = 45; else if (lord === g) v = 30; else v = SV[comp(g, lord)];
        sv += v; svd.push(`D${n} ${v}`); });
      b.saptavarga = sv; b.svd = svd.join(', ');
      const odd = s => s % 2 === 0, fem = ['moon', 'venus'].includes(g), nav = E.varga(x.sid, 9).sign;
      b.oja = ((fem ? !odd(x.s) : odd(x.s)) ? 15 : 0) + ((fem ? !odd(nav) : odd(nav)) ? 15 : 0);
      const hh = (x.s - signOfSid(lag) + 12) % 12 + 1; b.kendra = [1, 4, 7, 10].includes(hh) ? 60 : [2, 5, 8, 11].includes(hh) ? 30 : 15;
      const dk = Math.floor(deg / 10); b.drekkana = ((['sun', 'mars', 'jupiter'].includes(g) && dk === 0) || (['saturn', 'mercury'].includes(g) && dk === 1) || (fem && dk === 2)) ? 15 : 0;
      b.sthana = b.uchcha + b.saptavarga + b.oja + b.kendra + b.drekkana;
      // Dig
      const weak = { sun: mc + 180, mars: mc + 180, moon: mc, venus: mc, mercury: lag + 180, jupiter: lag + 180, saturn: lag }[g];
      b.dig = sbFold(x.sid - weak) / 3;
      // Kala
      b.natonnata = g === 'mercury' ? 60 : ['sun', 'jupiter', 'venus'].includes(g) ? fromMid / 3 : 60 - fromMid / 3;
      b.paksha = (benefic(g) ? pk / 3 : 60 - pk / 3) * (g === 'moon' ? 2 : 1);
      b.tribhaga = (g === 'jupiter' ? 60 : 0) + (g === tri && g !== 'jupiter' ? 60 : 0);
      b.abda = g === abda ? 15 : 0; b.masa = g === masa ? 30 : 0; b.vara = g === vara ? 45 : 0; b.hora = g === hora ? 60 : 0;
      const dec = Math.asin(Math.sin(eps * Math.PI / 180) * Math.sin(NAT[g].trop * Math.PI / 180)) * 180 / Math.PI;
      b.decl = dec;
      b.ayana = (g === 'mercury' ? 24 + Math.abs(dec) : ['moon', 'saturn'].includes(g) ? 24 - dec : 24 + dec) * 1.25 * (g === 'sun' ? 2 : 1);
      b.yuddha = 0;
      // Cheshta
      if (g === 'sun') b.cheshta = b.ayana; else if (g === 'moon') b.cheshta = b.paksha / 2;
      else { const inner = ['mercury', 'venus'].includes(g), mean = inner ? ml('sun') : ml(g), sigh = inner ? ml(g) : ml('sun'); b.cheshta = sbFold(sigh - (NAT[g].trop + mean) / 2) / 3; }
      b.naisargika = SB_NAIS[g];
      out[g] = b;
    });
    // Drik
    SB_G.forEach(g => { let plus = 0, minus = 0; SB_G.forEach(f => { if (f === g) return; const v = sbDrishti(E.norm(P[g].sid - P[f].sid), f); if (benefic(f)) plus += v; else minus += v; }); out[g].drik = (plus - minus) / 4; });
    // Yuddha: two of Mars..Saturn within 1°
    const war = [];
    ['mars', 'mercury', 'jupiter', 'venus', 'saturn'].forEach((a, i, arr) => arr.slice(i + 1).forEach(b => { if (E.sep(P[a].sid, P[b].sid) < 1) war.push([a, b]); }));
    war.forEach(([a, b]) => { const pre = g => { const o = out[g]; return o.sthana + o.dig + o.natonnata + o.paksha + o.tribhaga + o.abda + o.masa + o.vara + o.hora; }; const diff = Math.abs(pre(a) - pre(b)) / Math.abs(SB_DISC[a] - SB_DISC[b]), w = pre(a) >= pre(b) ? a : b, l = w === a ? b : a; out[w].yuddha = diff; out[l].yuddha = -diff; });
    SB_G.forEach(g => { const o = out[g]; o.kala = o.natonnata + o.paksha + o.tribhaga + o.abda + o.masa + o.vara + o.hora + o.ayana + o.yuddha; o.total = o.sthana + o.dig + o.kala + o.cheshta + o.naisargika + o.drik; o.rupa = o.total / 60; o.ratio = o.total / SB_REQ[g]; });
    // Bhava bala: lord's shadbala + dig bala of the house sign + drishti on the house middle (equal houses from the lagna degree)
    const NARA = [2, 5, 6, 10], CHAT = [0, 1, 4], JALA = [3, 11], bhava = [];
    for (let i = 0; i < 12; i++) {
      const mid = E.norm(lag + i * 30), s = signOfSid(mid), dg = mid % 30, lord = RULER[s];
      let strong = NARA.includes(s) || (s === 8 && dg < 15) ? 1 : CHAT.includes(s) || (s === 8 && dg >= 15) || (s === 9 && dg < 15) ? 10 : JALA.includes(s) || (s === 9 && dg >= 15) ? 4 : 7;
      const dist = Math.min((i + 1 - strong + 12) % 12, (strong - i - 1 + 12) % 12), dig = 60 - dist * 10;
      let dr = 0; SB_G.forEach(f => { const v = sbDrishti(E.norm(mid - P[f].sid), f); dr += ['mercury', 'jupiter'].includes(f) ? v : (benefic(f) ? v : -v) / 4; });
      const tot = out[lord].total + dig + dr;
      bhava.push({ h: i + 1, s, lord, lordB: out[lord].total, dig, drik: dr, total: tot, rupa: tot / 60 });
    }
    return { out, bhava, war, facts: { isDay, abda, masa, vara, hora, tri, rise } };
  });
}
function shadbalaPane() {
  if (tu()) return jyNeedTime('Shadbala');
  const SBD = shadbala(), O = SBD.out, f1 = v => v.toFixed(1), f2 = v => v.toFixed(2);
  let h = `<p class="lead">Shadbala weighs each graha by six kinds of strength: place (sthana), direction (dig), time (kala), motion (cheshta), nature (naisargika) and aspect (drik). Totals are in virupas; 60 virupas make one rupa. A graha at or above its required minimum is strong enough to give its results.</p>`;
  h += v5Chips('sbView', [['graha', 'Grahas'], ['cards', 'Cards'], ['parts', 'All parts'], ['phala', 'Ishta and Kashta'], ['vims', 'Vimshopaka'], ['bhava', 'Bhava bala']], 'Show') + moonRuleChips();
  if (V5.sbView === 'bhava') {
    const max = Math.max(...SBD.bhava.map(b => b.total));
    h += table(['House', 'Sign', 'Lord\'s shadbala', 'Dig', 'Drishti', 'Total', 'Rupas', 'Rank', ''], SBD.bhava.map(b => tr([b.h, SIGNS[b.s], `${esc(nm(b.lord))} ${f1(b.lordB)}`, f1(b.dig), f1(b.drik), f1(b.total), f2(b.rupa), SBD.bhava.filter(x => x.total > b.total).length + 1, b.rupa >= 7 ? tag('strong', 'm') : tag('below 7', '')], b.total === max ? 'class="cur"' : '')));
    h += `<p class="tiny">A house of 7 rupas or more counts as strong. Strongest: house ${SBD.bhava.find(b => b.total === max).h}.</p>`;
  } else if (V5.sbView === 'cards') { h += strengthCards(O);
  } else if (V5.sbView === 'phala') { h += phalaHTML(O); } else if (V5.sbView === 'vims') { h += vimsHTML();
  } else if (V5.sbView === 'parts') {
    const rows = [['Uchcha', 'uchcha'], ['Saptavargaja', 'saptavarga'], ['Oja-yugma', 'oja'], ['Kendradi', 'kendra'], ['Drekkana', 'drekkana'], ['<b>Sthana</b>', 'sthana'], ['<b>Dig</b>', 'dig'], ['Natonnata', 'natonnata'], ['Paksha', 'paksha'], ['Tribhaga', 'tribhaga'], ['Abda (year)', 'abda'], ['Masa (month)', 'masa'], ['Vara (day)', 'vara'], ['Hora (hour)', 'hora'], ['Ayana', 'ayana'], ['Yuddha (war)', 'yuddha'], ['<b>Kala</b>', 'kala'], ['<b>Cheshta</b>', 'cheshta'], ['<b>Naisargika</b>', 'naisargika'], ['<b>Drik</b>', 'drik'], ['<b>Total</b>', 'total']];
    h += table(['Part'].concat(SB_G.map(g => esc(nm(g)))), rows.map(([l, k]) => tr([l].concat(SB_G.map(g => f1(O[g][k]))), l.startsWith('<b>') ? 'class="cur"' : '')));
    h += `<p class="tiny">Saptavargaja by chart: ${SB_G.map(g => `${esc(nm(g))}: ${O[g].svd}`).join('; ')}.</p>`;
    h += `<p class="tiny">Time lords at birth: year (abda) ${esc(nm(SBD.facts.abda))}, month (masa) ${esc(nm(SBD.facts.masa))}, day (vara) ${esc(nm(SBD.facts.vara))}, hour (hora) ${esc(nm(SBD.facts.hora))}; born by ${SBD.facts.isDay ? 'day' : 'night'}, the tribhaga lord is ${esc(nm(SBD.facts.tri))}.${SBD.war.length ? ' Planetary war: ' + SBD.war.map(([a, b]) => `${nm(a)} and ${nm(b)}`).join(', ') + '.' : ''}</p>`;
  } else {
    const max = Math.max(...SB_G.map(g => O[g].ratio));
    h += table(['Graha', 'Sthana', 'Dig', 'Kala', 'Cheshta', 'Naisargika', 'Drik', 'Total', 'Rupas', 'Required', 'Ratio'], SB_G.map(g => { const o = O[g]; return tr([`<strong>${esc(nm(g))}</strong>`, f1(o.sthana), f1(o.dig), f1(o.kala), f1(o.cheshta), f1(o.naisargika), f1(o.drik), f1(o.total), f2(o.rupa), f2(SB_REQ[g] / 60), `${f2(o.ratio)} ${o.ratio >= 1 ? tag('strong', 'm') : tag('weak', 'vs')}`], o.ratio === max ? 'class="cur"' : ''); }));
    const order = SB_G.slice().sort((a, b) => O[b].ratio - O[a].ratio);
    h += `<p class="tiny">By ratio, strongest first: ${order.map(g => esc(nm(g))).join(', ')}.</p>`;
  }
  h += GUESS_S('shadbala', 'Sidereal (Lahiri) positions. Uchcha: distance from the deep debilitation point ÷ 3. ¶Sign and house¶Saptavargaja: D1, D2 (Parashara hora), D3, D7, D9, D12, D30, with moolatrikona (45) counted in the rasi chart only, own sign 30, then by compound friendship 22.5 / 15 / 7.5 / 3.75 / 1.875. Kendradi by whole-sign house. Drekkana as Raman has it: 15 for Sun, Mars and Jupiter in the first third of a sign, Saturn and Mercury in the second, Moon and Venus in the last. ¶Direction and time¶Dig: distance from the weak point (the 4th for Sun and Mars, the 10th for Moon and Venus, the 7th for Mercury and Jupiter, the lagna for Saturn) ÷ 3, using the sidereal lagna and Midheaven. Natonnata from the Sun\'s hour angle. Paksha from the Sun–Moon distance, the Moon\'s doubled; benefics are Jupiter, Venus, the waxing Moon and an unafflicted Mercury. ¶Moon paksha¶A benefic gains toward the full Moon and a malefic toward the new, so the Moon\'s own paksha jumps from highest to lowest when she turns malefic at the full Moon, and is highest again just before the new Moon; that follows from the rule as the text gives it (with the 8th-tithi rule for the Moon the steps come at the two 8ths and are small). ¶Calendar lords¶Abda and masa lords: the weekdays on which the running 360 and 30 days began, counted from the creation (a Sunday), as in the Surya Siddhanta (1.51–52), and each day from local midnight, while the weekday lord and the hora start at sunrise. Hora: equal hours from sunrise. ¶Ayana and motion¶Ayana from the declination of the point on the ecliptic, without the planet\'s latitude, which can move the Moon\'s by about 6 virupas: Sun, Mars, Jupiter, Venus gain by north declination, Moon and Saturn by south, Mercury either way; the Sun\'s doubled. Cheshta: Sun = ayana, Moon = paksha (undoubled); others from the cheshta kendra with modern mean longitudes. ¶Aspects and minimums¶Drik: the BPHS aspect curve with the special aspects of Mars, Jupiter and Saturn, benefic minus malefic, ÷ 4. Required minimums: Sun 6.5, Moon 6, Mars 5, Mercury 7, Jupiter 6.5, Venus 5.5, Saturn 5 rupas (some tools use 5 for the Sun). ¶House strength¶Bhava bala: the lord\'s shadbala, the house sign\'s dig bala (human signs strongest in the 1st, quadrupeds in the 10th, water signs in the 4th, Scorpio in the 7th, 10 less per house away), and drishti on the middle of each equal house (Mercury and Jupiter in full, others a quarter).');
  return box('Shadbala and Bhava bala', h);
}
JY_SUBS.push(['shadbala', 'Shadbala']); JY_EXTRA.shadbala = shadbalaPane;
