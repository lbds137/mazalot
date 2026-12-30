// ---------- More yogas (Sun, Moon, Nabhasa, a few of Raman's), and doshas with their exceptions ----------
function yogaMore(add) {
  const el = natElong(), L0 = v5Lag(), five = ['mars', 'mercury', 'jupiter', 'venus', 'saturn'], names = l => l.map(nm).join(', ');
  const side = (c, k) => five.filter(id => (v5Sgn(id) - v5Sgn(c) + 12) % 12 + 1 === k);
  [['sun', 'From the Sun', 'Vesi', 'Vosi', 'Ubhayachari'], ['moon', 'From the Moon', 'Sunapha', 'Anapha', 'Durudhara']].forEach(([c, g, n2, n12, nb]) => {
    const a = side(c, 2), b = side(c, 12), both = a.length && b.length, at = `2nd from the ${nm(c)}: ${names(a) || 'empty'}. 12th: ${names(b) || 'empty'}.`;
    add(g, `${n2} yoga`, a.length && !both ? 'formed' : 'absent', `A graha other than the luminaries and nodes in the 2nd from the ${nm(c)}, the 12th empty.`, at);
    add(g, `${n12} yoga`, b.length && !both ? 'formed' : 'absent', `A graha other than the luminaries and nodes in the 12th from the ${nm(c)}, the 2nd empty.`, at);
    add(g, `${nb} yoga`, both ? 'formed' : 'absent', `Grahas on both sides of the ${nm(c)}, in the 2nd and the 12th.`, at);
  });
  // Nabhasa: the pattern all seven grahas make
  const sg = GRAHA.map(v5Sgn), dist = new Set(sg).size, G = 'Nabhasa (the pattern of all seven)';
  ['Rajju', 'Musala', 'Nala'].forEach((n, i) => add(G, `${n} yoga`, sg.every(s => s % 3 === i) ? 'formed' : 'absent', `All seven grahas in ${['movable', 'fixed', 'dual'][i]} signs.`, `${sg.filter(s => s % 3 === i).length} of 7 are in ${['movable', 'fixed', 'dual'][i]} signs.`));
  let shape = ['Rajju', 'Musala', 'Nala'].some((_, i) => sg.every(s => s % 3 === i));
  if (!tu()) {
    const hs = GRAHA.map(id => v5H(id)), H = new Set(hs), sub = l => hs.every(h => l.includes(h)), run = (a, n) => [...Array(n)].map((_, i) => (a + i - 1) % 12 + 1), full = l => sub(l) && l.every(h => H.has(h));
    const SH = [['Gada', 'in two neighbouring kendras', () => [[1, 4], [4, 7], [7, 10], [10, 1]].some(full)], ['Shakata', 'in the 1st and 7th', () => full([1, 7])], ['Vihaga', 'in the 4th and 10th', () => full([4, 10])], ['Shringataka', 'in the 1st, 5th and 9th', () => full([1, 5, 9])], ['Hala', 'in a set of trines other than the 1st, 5th and 9th', () => [[2, 6, 10], [3, 7, 11], [4, 8, 12]].some(full)], ['Kamala', 'spread over the four kendras', () => full([1, 4, 7, 10])], ['Vapi', 'all outside the kendras, in the panapharas or in the apoklimas', () => sub([2, 5, 8, 11]) || sub([3, 6, 9, 12])],
      ['Yupa', 'in the four houses from the 1st', () => full(run(1, 4))], ['Shara', 'in the four houses from the 4th', () => full(run(4, 4))], ['Shakti', 'in the four houses from the 7th', () => full(run(7, 4))], ['Danda', 'in the four houses from the 10th', () => full(run(10, 4))], ['Nauka', 'in the seven houses from the 1st', () => full(run(1, 7))], ['Kuta', 'in the seven houses from the 4th', () => full(run(4, 7))], ['Chhatra', 'in the seven houses from the 7th', () => full(run(7, 7))], ['Chapa', 'in the seven houses from the 10th', () => full(run(10, 7))], ['Ardhachandra', 'in seven houses in a row that do not start at a kendra', () => [2, 3, 5, 6, 8, 9, 11, 12].some(a => full(run(a, 7)))], ['Chakra', 'in the six odd houses', () => full([1, 3, 5, 7, 9, 11])], ['Samudra', 'in the six even houses', () => full([2, 4, 6, 8, 10, 12])]];
    const mild = GRAHA.map(id => id === 'moon' || id === 'mercury' || id === 'jupiter' || id === 'venus' ? jyIsBenefic(id, NAT, el) : false), split = (a, b) => hs.every((h, i) => (mild[i] ? a : b).includes(h));
    [['Vajra', 'Benefics in the 1st and 7th, malefics in the 4th and 10th', () => split([1, 7], [4, 10])], ['Yava', 'Malefics in the 1st and 7th, benefics in the 4th and 10th', () => split([4, 10], [1, 7])]].forEach(([n, r, f]) => SH.push([n, r, f, true]));
    const occ = `Houses taken: ${[...H].sort((a, b) => a - b).join(', ')}.`;
    SH.forEach(([n, r, f, whole]) => { const y = f(); shape = shape || y; add(G, `${n} yoga`, y ? 'formed' : 'absent', whole ? `${r}. Varahamihira lists it but doubts it, since Venus never stands three signs from the Sun.` : `All seven grahas ${r}.`, occ); });
    [['Mala', true], ['Sarpa', false]].forEach(([n, g]) => { const l = GRAHA.filter(id => id !== 'moon' && jyIsBenefic(id, NAT, el) === g), k = new Set(l.map(id => v5H(id)).filter(h => V5_KENDRA.includes(h))), other = GRAHA.some(id => id !== 'moon' && jyIsBenefic(id, NAT, el) !== g && V5_KENDRA.includes(v5H(id))), y = k.size === 3 && !other; shape = shape || y; add(G, `${n} yoga`, y ? 'formed' : 'absent', `Three kendras held by ${g ? 'benefics' : 'malefics'} and none by ${g ? 'malefics' : 'benefics'}, the Moon left out.`, `${g ? 'Benefics' : 'Malefics'} hold ${k.size} of the four kendras${other ? `, and a ${g ? 'malefic' : 'benefic'} holds one too` : ''}.`); });
  }
  const SK = ['Gola', 'Yuga', 'Shula', 'Kedara', 'Pasha', 'Dama', 'Vallaki'][dist - 1];
  add(G, `${SK} yoga`, shape ? 'cancelled' : tu() ? 'partial' : 'formed', 'Named for how many signs the seven grahas fill. It gives way to any other Nabhasa yoga.', `The seven fill ${dist} sign${dist > 1 ? 's' : ''}.${shape ? ' Another Nabhasa yoga is formed, so this one gives way.' : tu() ? ' The Nabhasa yogas that go by house need the birth time, and any of them would cancel this one.' : ''}`);
  if (tu()) return;
  // Raman
  const R = 'From Three Hundred Important Combinations', ll = RULER[L0], d1 = RULER[v5Sgn(ll)], x = RULER[v5Sgn(d1)], y = RULER[E.varga(NAT[d1].sid, 9).sign];
  const seat = id => V5_KENDRA.includes(v5H(id)) || V5_TRIKONA.includes(v5H(id)) || ['exalted', 'own sign'].includes(v5Dig(id, v5Sgn(id))), ok = [...new Set([x, y])].filter(seat);
  add(R, 'Parijata yoga', ok.length ? 'formed' : 'absent', 'Take the lord of the sign the lagna lord is in. The lord of the sign, or of the navamsha, where that graha stands is in a kendra, a trikona, its own sign or exaltation.', `Lagna lord ${nm(ll)} in ${SIGNS[v5Sgn(ll)]}, ruled by ${nm(d1)}; from there ${x === y ? nm(x) : `${nm(x)} (sign) and ${nm(y)} (navamsha)`}. ${ok.length ? `${names(ok)} ${ok.length > 1 ? 'are' : 'is'} well placed (${ok.map(id => ord(v5H(id))).join(', ')}).` : 'Neither is well placed.'}`);
  const ml = RULER[v5Sgn('moon')], as = ml === ll ? { kind: 'full', how: 'one graha rules both' } : v5Assoc(ml, ll), rel = ml === RULER[v5Sgn(ml)] ? 2 : (SB_NAT[ml][RULER[v5Sgn(ml)]] || 0) + ([2, 3, 4, 10, 11, 12].includes((v5Sgn(RULER[v5Sgn(ml)]) - v5Sgn(ml) + 12) % 12 + 1) ? 1 : -1), pl = V5_KENDRA.includes(v5H(ml)) || rel === 2, see = v5Sgn(ml) === L0 || v5AspSign(ml, L0), inL = GRAHA.filter(id => v5Sgn(id) === L0), t1 = !!(as && as.kind === 'full');
  add(R, 'Pushkala yoga', t1 && pl && see && inL.length ? 'formed' : t1 && pl ? 'partial' : 'absent', 'The lord of the Moon\'s sign is joined with the lagna lord, stands in a kendra or a great friend\'s sign, and aspects a lagna that holds a strong graha.', `${nm(ml)} rules the Moon's sign and ${nm(ll)} the lagna: ${as ? as.how : 'not joined'}. ${nm(ml)} is in the ${ord(v5H(ml))}${pl ? '' : ', neither a kendra nor a great friend\'s sign'}, and ${see ? 'reaches' : 'does not aspect'} the lagna, which holds ${inL.length ? names(inL) : 'no graha'}.`);
  const l4 = v5Lord(4), tmp = [2, 3, 4, 10, 11, 12].includes((v5Sgn(l4) - v5Sgn(ll) + 12) % 12 + 1), nat = ll !== l4 && (SB_NAT[ll][l4] || 0) > 0, seen = ll === l4 ? [] : ['jupiter', 'venus', 'mercury'].filter(b => b !== ll && b !== l4 && jyIsBenefic(b, NAT, el) && v5Asp(b, ll) && v5Asp(b, l4));
  const why = ll === l4 ? `${nm(ll)} rules both.` : `${nm(ll)} and ${nm(l4)}: ${[nat && 'natural friends', tmp && 'temporary friends', seen.length && `both aspected by ${names(seen)}`].filter(Boolean).join(', ') || 'neither friends nor aspected by a benefic together'}.`;
  add(R, 'Matru Sneha yoga (love between mother and child)', ll === l4 || nat || tmp || seen.length ? 'formed' : 'absent', 'The lords of the 1st and 4th are one graha, or friends by nature or by place, or are aspected by benefics.', why);
}
function doshaList() {
  const out = [], add = (name, where, st, rule, why, ex, who) => out.push({ name, where, st, rule, why, ex, who: who || { Kuja: ['mars'], Kala: ['node_true', 'snode_true'], Ganda: ['moon'], Pitru: ['sun'], Shrapit: ['saturn', 'node_true'] }[name.split(' ')[0]] || [] });
  // Kuja, counted separately from the lagna, the Moon and Venus
  // Without a birth time the Moon may change sign or cross the nodes' line that day, and Mars or Jupiter may move, so all are asked of every hour
  const sky = tu() ? daySky() : [NAT];
  const lifts = sky.map(kujaExceptions);
  const lifted = lifts.every(l => l.length), always = lifted ? lifts[0].filter(x => lifts.every(l => l.includes(x))) : [], KJsome = !lifted && lifts.some(l => l.length);
  const KJ = !lifted ? [] : always.length ? always : [...new Set(lifts.flat())], KJvaries = lifted && !always.length; // lifted all day, by nothing that holds all day
  (tu() ? ['moon', 'venus'] : ['asc', 'moon', 'venus']).forEach(r => { const hs = kujaHouses(sky, r), ys = hs.map(h => KUJA_HOUSES.includes(h)), y = ys.every(v => v), open = !y && ys.some(v => v); add('Kuja (Manglik)', `from ${r === 'asc' ? 'the lagna' : nm(r)}`, open ? 'unsure' : !y ? 'absent' : KJ.length ? 'cancelled' : 'formed', 'Mars in the 1st, 2nd, 4th, 7th, 8th or 12th. It is read for partnership.', `${hs.length > 1 ? 'Depending on the birth time, ' : ''}Mars is in the ${hs.map(ord).join(' or ')}.${y && KJsome ? ' Whether an exception applies depends on the birth time.' : ''}${y && KJvaries ? ' Which exception applies depends on the birth time.' : ''}`, y ? KJ : []); });
  // Kala Sarpa
  const apart = sky.map(N => { const side = GRAHA.map(g => E.norm(N[g].sid - N.node_true.sid) < 180), most = side.filter(Boolean).length > 3; return GRAHA.filter((g, i) => side[i] !== most); });
  const one = apart.every(a => !a.length), never = apart.every(a => a.length), odd = GRAHA.filter(g => apart.every(a => a.includes(g)));
  add('Kala Sarpa', '', one ? 'formed' : never ? 'absent' : 'unsure', 'All seven grahas on one side of the line from Rahu to Ketu. The older texts do not name it.', one ? 'All seven are on one side.' : !never ? 'Whether all seven are on one side depends on the birth time.' : odd.length ? `${odd.map(nm).join(', ')} ${odd.length > 1 ? 'stand' : 'stands'} on the other side.` : 'At no hour are all seven on one side.', []);
  const from = (N, a, b) => (signOfSid(N[b].sid) - signOfSid(N[a].sid) + 12) % 12 + 1; // the sign of b counted from a's
  // Ganda Mula
  // Without a birth time the Moon may stand in two or three stars, and Jupiter's aspect on her may hold for part of the day only
  const n = E.nak(NAT.moon.sid), stars = tu() ? starsNow() : [n], six = stars.filter(x => [0, 8, 9, 17, 18, 26].includes(x.i));
  const gm = six.length === stars.length, open = six.length > 0 && !gm;
  const aspects = gm ? (tu() ? daySky().map(N => v5AspOff('jupiter').includes(from(N, 'jupiter', 'moon'))) : [v5Asp('jupiter', 'moon')]) : [];
  const sure = gm && aspects.every(v => v), maybe = !sure && aspects.some(v => v);
  const moonIn = !tu() ? `The Moon is in ${n.name}, pada ${n.pada}.` : stars.length === 1 ? `At noon the Moon is in ${n.name}.` : `Depending on the birth time, the Moon is in ${stars.map(x => x.name).join(' or ')}. Among the six: ${gm ? 'all of them' : six.map(x => x.name).join(' and ') || 'none'}.`;
  add('Ganda Mula', '', open ? 'unsure' : gm ? 'formed' : 'absent', 'The Moon in Ashwini, Ashlesha, Magha, Jyeshtha, Mula or Revati, the stars beside the water and fire joints.', moonIn + (maybe ? ' Whether Jupiter aspects the Moon depends on the birth time.' : ''), sure ? ['Jupiter aspects the Moon'] : []);
  // Pitru and Shrapit, asked of every hour too: the Sun or Saturn may change sign on the day
  // jSun[0] speaks for every hour: a day moves the Sun's count from Jupiter by two signs at most, never from 'is with' (1) to an aspect (5, 7 or 9)
  const jupOn = id => sky.map(N => from(N, 'jupiter', id)).map(d => (d === 1 ? 'is with' : v5AspOff('jupiter').includes(d) ? 'aspects' : ''));
  const withSun = sky.map(N => ['node_true', 'snode_true', 'saturn'].filter(id => from(N, 'sun', id) === 1)), pw = [...new Set(withSun.flat())], p9 = tu() ? [] : ['node_true', 'snode_true'].filter(id => v5H(id) === 9);
  const py = withSun.every(h => h.length) || p9.length, pOpen = !py && pw.length, jSun = jupOn('sun'), allDay = pw.filter(id => withSun.every(h => h.includes(id))), shown = allDay.length ? allDay : pw, varies = ' Whether an exception applies depends on the birth time.';
  add('Pitru (the ancestors)', '', pOpen ? 'unsure' : py ? 'formed' : 'absent', 'The Sun joined by Rahu, Ketu or Saturn, or a node in the 9th. Definitions vary widely.', `${pOpen ? 'Whether the Sun is with one of the three depends on the birth time.' : !allDay.length && pw.length > 1 ? `Depending on the birth time, the Sun is with ${pw.map(nm).join(' or ')}.` : pw.length ? `The Sun is with ${shown.map(nm).join(', ')}${pw.length > shown.length ? `, and depending on the birth time also with ${pw.filter(id => !shown.includes(id)).map(nm).join(' and ')}` : ''}.` : 'The Sun is with none of the three.'}${tu() ? '' : ` ${p9.length ? `${p9.map(nm).join(', ')} in the 9th.` : 'No node in the 9th.'}`}${py && jSun.some(Boolean) && !jSun.every(Boolean) ? varies : ''}`, py && jSun.every(Boolean) ? [`Jupiter ${jSun[0]} the Sun`] : []);
  // Shrapit
  const shs = sky.map(N => from(N, 'saturn', 'node_true') === 1), sh = shs.every(v => v), shOpen = !sh && shs.some(v => v);
  const jSat = jupOn('saturn').map(x => x === 'aspects'), jAll = jSat.every(v => v); // only an aspect lifts this one, not Jupiter in the sign
  add('Shrapit', '', shOpen ? 'unsure' : sh ? 'formed' : 'absent', 'Saturn and Rahu in one sign. A modern name.', shOpen ? 'Whether Saturn and Rahu share a sign depends on the birth time.' : `Saturn is in ${SIGNS[v5Sgn('saturn')]}, Rahu in ${SIGNS[v5Sgn('node_true')]}.${sh && !jAll && jSat.some(v => v) ? varies : ''}`, sh && jAll ? ['Jupiter aspects them'] : []);
  return out.map(r => ({ ...r, st: r.st === 'formed' && r.ex.length ? 'cancelled' : r.st }));
}
function doshaPane() {
  const L = doshaList(), W = { formed: ['present', 's'], cancelled: ['present, with an exception', 'm'], absent: ['not present', ''], unsure: ['not determined', ''] };
  let h = `<p class="lead">A dosha is a strain the tradition watches for. Almost every one has exceptions that lift it, so each rule is shown with the reason and with any exception this chart meets.</p>`;
  h += table(['Dosha', 'Rule', 'In this chart', 'Exception met'], L.map(r => tr([`<strong>${esc(r.name)}</strong>${r.where ? ` <span class="tiny">${esc(r.where)}</span>` : ''}<br>${r.who.map(id => `<span class="tiny">${esc(nm(id).replace(/ \(.*/, ''))}</span>${lensTag(id)}`).join(', ')}<br>${tag(...W[r.st])}`, `<span class="tiny">${esc(r.rule)}</span>`, esc(r.why), r.ex.length ? esc(r.ex.join('; ')) + '.' : '<span class="muted">—</span>'])));
  h += GUESS_S('doshas', 'Whole signs, sidereal (Lahiri); aspects by sign. Kuja is counted from the lagna, the Moon and Venus on separate rows, because authors differ on which to use. ¶Exceptions¶Only the commonest exceptions are tested: Mars in its own or exaltation sign, and Jupiter with or aspecting the graha concerned (for Shrapit and Ganda Mula, by aspect only). Regional lists hold many more, so a row without an exception here may still have one.');
  return box('Doshas', h);
}
JY_SUBS.push(['doshas', 'Doshas']); JY_EXTRA.doshas = doshaPane;
