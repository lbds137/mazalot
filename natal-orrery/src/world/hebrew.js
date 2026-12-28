// ---------- the Hebrew birth date, its molad and mazal, the letters of Sefer Yetzirah, and Shabbat 156a ----------
// [month, mazal, letter, letter's name, sense], from Nisan (month 1)
const HEB_MON = [['Nisan', 'ניסן', 'Ṭaleh', 'טלה', 'ה', 'He', 'speech'], ['Iyar', 'אייר', 'Shor', 'שור', 'ו', 'Vav', 'thought'], ['Sivan', 'סיון', 'Teʾomim', 'תאומים', 'ז', 'Zayin', 'walking'], ['Tammuz', 'תמוז', 'Sarṭan', 'סרטן', 'ח', 'Ḥet', 'sight'], ['Av', 'אב', 'Aryeh', 'אריה', 'ט', 'Ṭet', 'hearing'], ['Elul', 'אלול', 'Betulah', 'בתולה', 'י', 'Yod', 'action'], ['Tishrei', 'תשרי', 'Moznayim', 'מאזנים', 'ל', 'Lamed', 'union'], ['Ḥeshvan', 'חשון', 'ʿAqrav', 'עקרב', 'נ', 'Nun', 'smell'], ['Kislev', 'כסלו', 'Qeshet', 'קשת', 'ס', 'Samekh', 'sleep'], ['Tevet', 'טבת', 'Gedi', 'גדי', 'ע', 'ʿAyin', 'anger'], ['Shevat', 'שבט', 'Deli', 'דלי', 'צ', 'Tsadi', 'taste'], ['Adar', 'אדר', 'Dagim', 'דגים', 'ק', 'Qof', 'laughter']];
// the seven double letters: [letter, name, planet and day in the Gra's version, planet and day in the short and long versions]
const HEB_DBL = [['ב', 'Bet', 'moon', 0, 'saturn', 6], ['ג', 'Gimel', 'mars', 1, 'jupiter', 0], ['ד', 'Dalet', 'sun', 2, 'mars', 1], ['כ', 'Kaf', 'venus', 3, 'sun', 2], ['פ', 'Pe', 'mercury', 4, 'venus', 3], ['ר', 'Resh', 'saturn', 5, 'mercury', 4], ['ת', 'Tav', 'jupiter', 6, 'moon', 5]];
const HEB_PL = { sun: ['Ḥammah', 'חמה'], moon: ['Levanah', 'לבנה'], mars: ['Maʾadim', 'מאדים'], mercury: ['Kokhav', 'כוכב'], jupiter: ['Tsedeq', 'צדק'], venus: ['Nogah', 'נוגה'], saturn: ['Shabbetai', 'שבתאי'] };
const HEB_DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Shabbat'];
const TALMUD_DAY = ['wholly good or wholly bad, with nothing between: light and darkness were made that day', 'quick to anger: the waters were divided that day', 'rich, and drawn to pleasure: the plants were made that day', 'wise, with a bright memory: the lights were hung that day', 'one who does kindness: the fish and birds were made that day', 'one who chases after things; one voice adds, after the commandments', 'called greatly holy; another saying ties this day to its own desecration for the birth'];
const TALMUD_HOUR = { sun: 'radiant, lives on what is their own, cannot keep a secret', venus: 'rich, and drawn to desire: fire hangs on this planet', mercury: 'bright of memory and wise: Mercury is the scribe of the Sun', moon: 'carries troubles; builds and tears down, tears down and builds; keeps secrets well', saturn: 'plans come to nothing; others say, plans made against them come to nothing', jupiter: 'righteous: the planet\'s name, Tsedeq, is the word', mars: 'sheds blood: a surgeon, a thief, a butcher or a circumciser' };
const HEB_EPOCH = 347998; // Julian day number of 1 Tishrei of year 1 (daylight)
const hebLeap = y => (7 * y + 1) % 19 < 7;
const hebMonthsTo = y => Math.floor((235 * y - 234) / 19); // months from the first molad to Tishrei of year y
function hebNewYear(y) { // days from the epoch's day 0 to 1 Tishrei
  const m = hebMonthsTo(y), parts = 12084 + 13753 * m; let d = m * 29 + Math.floor(parts / 25920); if ((3 * (d + 1)) % 7 < 3) d++; return d;
}
function hebNY(y) { const a = hebNewYear(y - 1), b = hebNewYear(y), c = hebNewYear(y + 1); return HEB_EPOCH + b + (c - b === 356 ? 2 : b - a === 382 ? 1 : 0); }
const hebYearLen = y => hebNY(y + 1) - hebNY(y);
function hebMonths(y) { // in order from Tishrei: [number from Nisan, days, name]
  const L = hebYearLen(y) % 10, leap = hebLeap(y);
  return [[7, 30], [8, L === 5 ? 30 : 29], [9, L === 3 ? 29 : 30], [10, 29], [11, 30]].concat(leap ? [[12, 30, 'Adar I'], [12, 29, 'Adar II']] : [[12, 29]], [[1, 30], [2, 29], [3, 30], [4, 29], [5, 30], [6, 29]]).map(([m, n, name]) => ({ m, n, name: name || HEB_MON[m - 1][0] }));
}
function hebFromJDN(j) {
  let y = Math.floor((j - HEB_EPOCH) / 365.2468) + 2; while (hebNY(y) > j) y--;
  let d = j - hebNY(y), i = 0; const M = hebMonths(y); while (d >= M[i].n) d -= M[i++].n;
  return { y, i, ...M[i], d: d + 1, leap: hebLeap(y), len: hebYearLen(y) };
}
function hebMolad(y, i) { // the i-th month from Tishrei: weekday (from 18:00 the evening before), hour and parts
  const p = (hebMonthsTo(y) + i) * 765433 + 31524, t = ((p % 181440) + 181440) % 181440, D = Math.floor(t / 25920), h = Math.floor(t % 25920 / 1080), c = t % 1080; return { day: D, h, c };
}
function hebrewBirth() {
  const l = wsLocal(BIRTH.date, PLACES.birth.tz), j = wsJDN(l.y, l.m, l.d), sr = v5Sunrises(BIRTH.date, BIRTH.lat, BIRTH.lng), noon = new Date(BIRTH.date.getTime() + (12 - l.h) * 36e5), sets = E.A.SearchRiseSet(E.A.Body.Sun, new E.A.Observer(BIRTH.lat, BIRTH.lng, 0), -1, E.A.MakeTime(noon), 1), set = sets ? sets.date : null;
  // near the poles in summer the Sun can set after midnight: born before that sunset, the day that began at the sunset before still runs
  const eve = !tu() && l.h < 12 ? E.A.SearchRiseSet(E.A.Body.Sun, new E.A.Observer(BIRTH.lat, BIRTH.lng, 0), -1, E.A.MakeTime(new Date(noon.getTime() - 864e5)), 1) : null, late = !!eve && BIRTH.date < eve.date;
  const after = !tu() && set && BIRTH.date >= set && l.h > 12, J = j + (after ? 1 : late ? -1 : 0); return { J, after, late, set, wd: (J + 1) % 7, H: hebFromJDN(J), alt: tu() ? hebFromJDN(j + 1) : null };
}
const hebDateTxt = H => `${H.d} ${H.name} ${H.y}`;
const hebTd = (heb, rom) => `${hebHTML(heb)} ${esc(rom)}`;
function hebrewPane() {
  const B = hebrewBirth(), H = B.H, mo = HEB_MON[H.m - 1], ml = hebMolad(H.y, H.i), ph = tu() ? null : E.planetaryHours(BIRTH.date, BIRTH.lat, BIRTH.lng, PLACES.birth.tz), hr = ph && ph.hours.find(x => BIRTH.date >= x.start && BIRTH.date < x.end), hid = hr && hr.ruler.toLowerCase(), sunS = Math.floor(NAT.sun.trop / 30);
  let h = `<p class="lead"><strong>${hebDateTxt(H)}</strong>, ${HEB_DAY[B.wd]}${B.after ? ' by the Hebrew count: the birth came after sunset, so the next day had begun' : B.late ? ' by the Hebrew count: the Sun had not set yet, although it was past midnight, so the day before was still running' : ''}. The mazal of ${mo[0]} is <strong>${mo[2]}</strong> ${hebHTML(mo[3])}, ${SIGNS[H.m - 1]}.</p>`;
  if (B.alt) h += v5Need(`The birth time is unknown. Born after sunset, the date would be ${hebDateTxt(B.alt)}.`);
  h += wsKV([['Year', `${H.y}: ${H.leap ? 'a leap year of 13 months' : 'an ordinary year of 12 months'}, ${H.len} days`], ['Month', `${hebTd(mo[1], H.name)}, ${H.n} days`], ['Molad of the month', `${HEB_DAY[ml.day]}, ${ml.h} hours and ${ml.c} parts, counted from 6 in the evening before; Jerusalem mean time, 1080 parts to the hour`], ['Sun\'s sign at birth', `${SIGNS[sunS]} by the sky (tropical)${sunS === H.m - 1 ? ', the same as the month\'s mazal' : `; the month\'s mazal is ${SIGNS[H.m - 1]}`}`]]);
  h += `<h4>Shabbat 156a</h4><p class="small">The Talmud records two lists: one goes by the weekday of birth, the other by the planet of the hour. Rabbi Ḥanina's circle holds that the hour is what counts. Rabbi Yoḥanan answers that Israel is under no mazal at all.</p>` + table(['', 'Birth', 'It says'], [tr(['Weekday', HEB_DAY[B.wd], esc(TALMUD_DAY[B.wd])]), tr(['Hour', hid ? `${hebTd(HEB_PL[hid][1], HEB_PL[hid][0])}, ${esc(nm(hid))}` : tu() ? 'needs the birth time' : 'outside the hours computed', hid ? esc(TALMUD_HOUR[hid]) : ''])]);
  const pts = i => crIds().filter(id => Math.floor(NAT[id].trop / 30) === i).map(id => GLYPH[id] ? `<span class="g" title="${esc(nm(id))}">${GLYPH[id]}&#xFE0E;</span>` : esc(nm(id))).join(' ');
  h += `<h4>The twelve simple letters</h4>` + table(['Letter', 'Mazal', 'Month', 'Sense', 'Birth points'], HEB_MON.map((m, i) => tr([`<strong>${hebHTML(m[4])}</strong> ${m[5]}`, `${hebTd(m[3], m[2])}, ${SIGNS[i]}`, m[0], m[6], pts(i) || '—'], i === H.m - 1 ? 'class="cur"' : '')));
  h += `<h4>The seven double letters</h4>` + table(['Letter', 'In the Gra\'s version', 'In the short and long versions', 'Birth sign of that planet'], HEB_DBL.map(([l, n, p, d, q, e]) => tr([`<strong>${hebHTML(l)}</strong> ${n}`, `${hebTd(HEB_PL[p][1], HEB_PL[p][0])}, ${HEB_DAY[d]}`, `${hebTd(HEB_PL[q][1], HEB_PL[q][0])}, ${HEB_DAY[e]}`, `${SIGNS[Math.floor(NAT[p].trop / 30)]} / ${SIGNS[Math.floor(NAT[q].trop / 30)]}`])));
  const el = k => GRAHA.filter(id => Math.floor(NAT[id].trop / 30) % 4 === k).length;
  h += `<h4>The three mothers</h4>` + table(['Letter', 'Element', 'Of the seven planets'], [['א', 'Alef', 'air', el(2)], ['מ', 'Mem', 'water', el(3)], ['ש', 'Shin', 'fire', el(0)]].map(([l, n, e, c]) => tr([`<strong>${hebHTML(l)}</strong> ${n}`, e, `${c} in ${e} signs`]))) + `<p class="tiny">${el(1)} stand in earth signs. Earth has no mother letter; the book has it come from water.</p>`;
  h += GUESS_S('hebrew', 'The date follows the fixed Hebrew calendar, and the day changes at sunset (the Sun\'s upper limb at the birthplace); some count from nightfall instead. In a leap year Pisces is given to both Adars. Planetary hours are twelfths of the day and of the night, from sunrise and sunset. ¶Sayings and letters¶The Talmud\'s sayings are shortened here. The saying for Shabbat also speaks of the day of death, and that part is left out. Senses and letters follow the Gra\'s version of Sefer Yetzirah; versions differ, and later ones, the Golden Dawn\'s among them, give the planets to the letters another way.');
  return box('The Hebrew birth date and its letters', h);
}
WS_SUBS.unshift(['hebrew', 'Hebrew']); WS_PANE.hebrew = hebrewPane;
