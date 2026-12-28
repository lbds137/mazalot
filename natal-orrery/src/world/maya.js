// ---------- v6.4 Maya Tzolk'in (with Haab' and Long Count) ----------
const MAYA_SIGN = [['Imix', 'Imox', 'Crocodile, primordial waters'], ['Ik\'', 'Iq\'', 'Wind, breath'], ['Ak\'b\'al', 'Aq\'ab\'al', 'Night, darkness'], ['K\'an', 'K\'at', 'Maize seed, net'], ['Chikchan', 'Kan', 'Serpent'], ['Kimi', 'Kame', 'Death'], ['Manik\'', 'Kej', 'Deer'], ['Lamat', 'Q\'anil', 'Star, rabbit'], ['Muluk', 'Toj', 'Water, offering'], ['Ok', 'Tz\'i\'', 'Dog'],
  ['Chuwen', 'B\'atz\'', 'Monkey, thread'], ['Eb\'', 'E', 'Road, tooth'], ['Ben', 'Aj', 'Reed, cane'], ['Ix', 'I\'x', 'Jaguar'], ['Men', 'Tz\'ikin', 'Eagle, bird'], ['Kib\'', 'Ajmaq', 'Owl, vulture, wax'], ['Kab\'an', 'No\'j', 'Earth, movement, thought'], ['Etz\'nab\'', 'Tijax', 'Flint knife'], ['Kawak', 'Kawoq', 'Storm, rain'], ['Ajaw', 'Ajpu', 'Lord, sun, blowgunner']];
const MAYA_HAAB = ['Pop', 'Wo\'', 'Sip', 'Sotz\'', 'Sek', 'Xul', 'Yaxk\'in', 'Mol', 'Ch\'en', 'Yax', 'Sak\'', 'Keh', 'Mak', 'K\'ank\'in', 'Muwan', 'Pax', 'K\'ayab\'', 'Kumk\'u', 'Wayeb\''];
function mayaDay(jdn, corr) {
  const c = jdn - corr, mod = (a, n) => ((a % n) + n) % n;
  const num = mod(c + 3, 13) + 1, sign = mod(c + 19, 20), hb = mod(c + 348, 365), g = mod(c + 8, 9) + 1;
  const lc = [144000, 7200, 360, 20, 1].map((u, i, a) => i === 0 ? Math.floor(c / u) : Math.floor(mod(c, a[i - 1]) / u));
  return { c, num, sign, haabDay: hb % 20, haabMonth: Math.floor(hb / 20), g, lc, trecena: mod(sign - (num - 1), 20), kin: mod(c + 159, 260) + 1 };
}
function mayaPane() {
  const lt = wsLocal(BIRTH.date, PLACES.birth.tz), jdn = wsJDN(lt.y, lt.m, lt.d), M = mayaDay(jdn, V5.mayaCorr);
  const sg = MAYA_SIGN[M.sign], alt = mayaDay(jdn, V5.mayaCorr === 584283 ? 584285 : 584283);
  let h = `<p class="lead" style="font-size:20px"><b>${M.num} ${esc(sg[0])}</b> <span class="muted">(K'iche' ${esc(sg[1])})</span></p>`;
  h += wsKV([['Day sign', `${esc(sg[0])}: ${esc(sg[2])}`], ['Number', `${M.num} of 13`], ['Day of the 260-day count', `${M.kin} of 260`], ['Trecena (13-day week) opens on', `1 ${esc(MAYA_SIGN[M.trecena][0])}`], ['Haab\'', `${M.haabDay} ${esc(MAYA_HAAB[M.haabMonth])}`], ['Long Count', M.lc.join('.')], ['Lord of the Night', `G${M.g}`], ['Civil date used', `${lt.y}-${String(lt.m).padStart(2, '0')}-${String(lt.d).padStart(2, '0')} at the birthplace`], [`With correlation ${V5.mayaCorr === 584283 ? 584285 : 584283}`, `${alt.num} ${esc(MAYA_SIGN[alt.sign][0])}`]]);
  const ctl = v5Chips('mayaCorr', [[584283, 'GMT 584283'], [584285, '584285']], 'Correlation');
  return box('Maya Tzolk\'in', ctl + h + GUESS_S('maya', `Days counted from the Julian Day Number of the civil birth date at the birthplace, with the ${V5.mayaCorr === 584283 ? 'Goodman-Martinez-Thompson correlation 584283 (13.0.0.0.0 4 Ajaw 8 Kumk\'u = 11 August 3114 BCE, proleptic Gregorian), the one kept by the K\'iche\' day-keepers of highland Guatemala' : 'correlation 584285, two days later than the GMT, favoured by some for its fit to the Dresden Codex astronomy'}. ¶Day start and names¶The Maya day may have begun at sunrise or sunset; a birth in the night could belong to the neighbouring day by that reckoning. Yucatec names in the modern orthography, with the K'iche' names. Lords of the Night G1 to G9, with 13.0.0.0.0 as G9.`));
}
WS_SUBS.push(['maya', 'Maya Tzolk\'in']); WS_PANE.maya = mayaPane;
