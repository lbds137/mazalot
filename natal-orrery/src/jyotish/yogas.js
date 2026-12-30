// ---------- v5 item 1: Yogas, each with its rule and the reason it is formed, partial or cancelled ----------
function v5Assoc(a, b) { // how two grahas are joined: together, exchange, mutual aspect, one-way aspect
  const sa = v5Sgn(a), sb = v5Sgn(b);
  if (sa === sb) return { kind: 'full', how: `together in ${SIGNS[sa]}` };
  if (RULER[sa] === b && RULER[sb] === a) return { kind: 'full', how: `exchange signs (${SIGNS[sa]} ↔ ${SIGNS[sb]})` };
  const ab = v5Asp(a, b), ba = v5Asp(b, a);
  if (ab && ba) return { kind: 'full', how: `aspect each other (${SIGNS[sa]} and ${SIGNS[sb]})` };
  if (ab || ba) return { kind: 'half', how: `${nm(ab ? a : b)} aspects ${nm(ab ? b : a)}, not the other way round` };
  return null;
}
const v5HL = id => `${nm(id)} (lord of ${v5Owns(id).map(ord).join(' and ')})`;
function yogaList() {
  const L0 = v5Lag(), M0 = v5Sgn('moon'), out = [], ref = tu() ? 'the Moon (birth time unknown, so the Moon stands in for the lagna)' : 'the lagna';
  const add = (group, name, status, rule, why) => out.push({ group, name, status, rule, why });
  const inKendraFrom = (id, s) => V5_KENDRA.includes((v5Sgn(id) - s + 12) % 12 + 1);
  // Pancha Mahapurusha
  const PM = [['mars', 'Ruchaka'], ['mercury', 'Bhadra'], ['jupiter', 'Hamsa'], ['venus', 'Malavya'], ['saturn', 'Shasha']];
  PM.forEach(([id, n]) => {
    const s = v5Sgn(id), dig = v5Dig(id, s), dOK = dig === 'exalted' || dig === 'own sign', kL = inKendraFrom(id, L0), kM = inKendraFrom(id, M0);
    const rule = `${nm(id)} in its own or exaltation sign and in a kendra (1st, 4th, 7th or 10th) from the lagna.`;
    let st = 'absent', why = `${nm(id)} is in ${SIGNS[s]}${dig ? ' (' + dig + ')' : ''}, the ${ord(v5H(id))} from ${tu() ? 'the Moon' : 'the lagna'}.`;
    if (dOK && kL) { st = 'formed'; why = `${nm(id)} is ${dig === 'exalted' ? 'exalted' : 'in its own sign'} in ${SIGNS[s]}, the ${ord(v5H(id))} house.`; if (v5Combust(id)) { st = 'cancelled'; why += ` It is combust (${E.sep(NAT[id].sid, NAT.sun.sid).toFixed(1)}° from the Sun, orb ${v5CombOrb(id)}°), which many authors say spoils the yoga.`; } }
    else if (dOK && kM) { st = 'partial'; why = `${nm(id)} is ${dig} in ${SIGNS[s]}, in a kendra from the Moon but not from the lagna.`; }
    add('Pancha Mahapurusha', `${n} yoga`, st, rule, why);
  });
  // Gajakesari
  { const h = (v5Sgn('jupiter') - M0 + 12) % 12 + 1, kL = inKendraFrom('jupiter', L0), rule = 'Jupiter in a kendra (1st, 4th, 7th or 10th) from the Moon.';
    let st = 'absent', why = `Jupiter is the ${ord(h)} from the Moon.`;
    if (V5_KENDRA.includes(h)) { st = 'formed'; why = `Jupiter is the ${ord(h)} from the Moon.`; const bad = []; if (v5Deb('jupiter', v5Sgn('jupiter'))) bad.push('Jupiter is debilitated in Capricorn'); if (v5Combust('jupiter')) bad.push('Jupiter is combust'); if (bad.length) { st = 'cancelled'; why += ' ' + bad.join(' and ') + ', which cancels it in the common reading.'; } }
    else if (kL && !tu()) { st = 'partial'; why = `Jupiter is in a kendra from the lagna (the ${ord(v5H('jupiter'))}) but not from the Moon.`; }
    add('Moon yogas', 'Gajakesari yoga', st, rule, why); }
  // Raja yogas: kendra lord with trikona lord
  { const G = GRAHA, ownsK = id => v5Owns(id).some(h => V5_KENDRA.includes(h)), ownsT = id => v5Owns(id).some(h => V5_TRIKONA.includes(h)), seen = new Set(); let any = false;
    G.forEach(id => { const hs = v5Owns(id); if (hs.some(h => [4, 7, 10].includes(h)) && hs.some(h => [5, 9].includes(h))) { any = true; add('Raja yogas', `Yogakaraka: ${nm(id)}`, 'formed', 'One graha rules both a kendra (4th, 7th, 10th) and a trikona (5th, 9th): it makes a raja yoga by itself.', `${nm(id)} rules the ${hs.map(ord).join(' and ')}.`); } });
    G.forEach(a => G.forEach(b => {
      if (a === b || !(ownsK(a) && ownsT(b))) return; const key = [a, b].sort().join('|'); if (seen.has(key)) return; seen.add(key);
      if (v5Owns(a).length === 1 && v5Owns(a)[0] === 1 && v5Owns(b).every(h => h === 1)) return;
      const as = v5Assoc(a, b); if (!as) return; any = true;
      const blem = [a, b].filter(x => v5Owns(x).some(h => [8, 12].includes(h)) && !v5Owns(x).includes(1));
      const st = as.kind === 'half' || blem.length ? 'partial' : 'formed';
      add('Raja yogas', `Raja yoga: ${nm(a)} + ${nm(b)}`, st, 'A kendra lord (1, 4, 7, 10) joined to a trikona lord (1, 5, 9) by conjunction, sign exchange or mutual aspect.', `${v5HL(a)} and ${v5HL(b)}: ${as.how}.${blem.length ? ' ' + blem.map(x => `${nm(x)} also rules a hard house (the ${v5Owns(x).filter(h => [8, 12].includes(h)).map(ord).join(', ')})`).join('; ') + ', which taints it.' : ''}${as.kind === 'half' ? ' A one-way aspect gives a weaker link.' : ''}`);
    }));
    if (!any) add('Raja yogas', 'Raja yoga', 'absent', 'A kendra lord (1, 4, 7, 10) joined to a trikona lord (1, 5, 9) by conjunction, sign exchange or mutual aspect.', 'No kendra lord is joined to a trikona lord.'); }
  // Dhana yogas
  { const W = [1, 2, 5, 9, 11], lords = [...new Set(W.map(v5Lord))], seen = new Set(); let any = false;
    lords.forEach(a => lords.forEach(b => {
      if (a === b) return; const key = [a, b].sort().join('|'); if (seen.has(key)) return; seen.add(key);
      if (![a, b].some(x => v5Owns(x).some(h => h === 2 || h === 11))) return;
      const as = v5Assoc(a, b); if (!as) return; any = true;
      add('Dhana yogas', `Dhana yoga: ${nm(a)} + ${nm(b)}`, as.kind === 'half' ? 'partial' : 'formed', 'Lords of the wealth houses (2nd, 11th) joined with lords of the 1st, 5th or 9th by conjunction, exchange or mutual aspect.', `${v5HL(a)} and ${v5HL(b)}: ${as.how}.`);
    }));
    if (!any) add('Dhana yogas', 'Dhana yoga', 'absent', 'Lords of the wealth houses (2nd, 11th) joined with lords of the 1st, 5th or 9th.', 'No such pair is joined.'); }
  // Viparita raja yogas
  [[6, 'Harsha'], [8, 'Sarala'], [12, 'Vimala']].forEach(([h, n]) => {
    const l = v5Lord(h), at = v5H(l), rule = `The ${ord(h)} lord placed in the 6th, 8th or 12th: one hardship cancels another.`;
    let st = 'absent', why = `${nm(l)}, the ${ord(h)} lord, is in the ${ord(at)}.`;
    if (V5_DUSTHANA.includes(at)) { st = 'formed'; if (v5Owns(l).includes(1)) { st = 'cancelled'; why += ` It also rules the lagna, and a lagna lord in a hard house weakens the self instead.`; } }
    add('Viparita raja yogas', `${n} yoga (Viparita)`, st, rule, why);
  });
  // Neecha-bhanga
  GRAHA.forEach(id => {
    const s = v5Sgn(id); if (!v5Deb(id, s)) return;
    const disp = RULER[s], exL = RULER[EXALT[id]], exHere = GRAHA.find(g => EXALT[g] === s), why = [];
    const kq = x => x && (inKendraFrom(x, L0) || inKendraFrom(x, M0));
    const from = x => !tu() && inKendraFrom(x, L0) ? 'lagna' : 'Moon'; // without a birth time L0 is the Moon
    if (kq(disp)) why.push(`${nm(disp)}, lord of ${SIGNS[s]}, is in a kendra from the ${from(disp)}`);
    if (exL !== disp && kq(exL)) why.push(`${nm(exL)}, lord of its exaltation sign ${SIGNS[EXALT[id]]}, is in a kendra from the ${from(exL)}`);
    if (exHere && kq(exHere)) why.push(`${nm(exHere)}, which is exalted in ${SIGNS[s]}, is in a kendra from the ${from(exHere)}`);
    if (disp !== id && (v5Sgn(disp) === s || v5Asp(disp, id))) why.push(`its dispositor ${nm(disp)} ${v5Sgn(disp) === s ? 'sits with it' : 'aspects it'}`);
    if (!vargaOpen(id, 9) && E.varga(NAT[id].sid, 9).sign === EXALT[id]) why.push(`it is exalted in the navamsha`);
    const st = why.length ? 'formed' : vargaOpen(id, 9) ? 'unsure' : 'absent';
    add('Neecha-bhanga', `Neecha-bhanga: ${nm(id)}`, st, 'A debilitated graha whose fall is cancelled: its dispositor, its exaltation lord, or the graha exalted in that sign in a kendra from the lagna or Moon; or the dispositor joins or aspects it; or it is exalted in the navamsha.', `${nm(id)} is debilitated in ${SIGNS[s]}. ${why.length ? 'Cancelled because ' + andList(why) + '.' : vargaOpen(id, 9) ? 'No other cancelling condition holds; its navamsha is unknown without a birth time.' : 'No cancelling condition holds, so the debilitation stands.'}`);
  });
  // Kemadruma
  { const side = [1, 11].map(o => (M0 + o) % 12), nb = GRAHA.filter(g => !['sun', 'moon'].includes(g) && side.includes(v5Sgn(g)));
    const rule = 'No graha (Sun and the nodes excepted) in the 2nd or 12th from the Moon. Cancelled by a graha in a kendra from the Moon or the lagna, or a graha with the Moon.';
    if (nb.length) add('Moon yogas', 'Kemadruma yoga', 'absent', rule, `${andList(nb.map(nm))} ${nb.length > 1 ? 'flank' : 'flanks'} the Moon.`);
    else {
      const c = [], km = GRAHA.filter(g => g !== 'moon' && g !== 'sun' && inKendraFrom(g, M0)), kl = tu() ? [] : GRAHA.filter(g => g !== 'moon' && inKendraFrom(g, L0)), wm = GRAHA.filter(g => g !== 'moon' && v5Sgn(g) === M0);
      if (km.length) c.push(`${andList(km.map(nm))} in a kendra from the Moon`); if (kl.length) c.push(`${andList(kl.map(nm))} in a kendra from the lagna`); if (wm.length) c.push(`${andList(wm.map(nm))} with the Moon`);
      add('Moon yogas', 'Kemadruma yoga', c.length ? 'cancelled' : 'formed', rule, `The 2nd and 12th from the Moon (${SIGNS[side[0]]}, ${SIGNS[side[1]]}) hold no graha.${c.length ? ' Cancelled by ' + andList(c) + '.' : ''}`);
    } }
  // Guru-Chandala
  { const sJ = v5Sgn('jupiter'), rule = 'Jupiter with Rahu in one sign (some authors add Ketu).', dig = v5Dig('jupiter', sJ);
    const st = v5Sgn('node_true') === sJ ? 'formed' : v5Sgn('snode_true') === sJ ? 'partial' : 'absent';
    add('Conjunction yogas', 'Guru-Chandala yoga', st, rule, st === 'absent' ? 'Jupiter is with neither node.' : `Jupiter is with ${st === 'formed' ? 'Rahu' : 'Ketu'} in ${SIGNS[sJ]}.${dig && dig !== 'debilitated' ? ` Jupiter is ${dig}, which many authors say softens it.` : ''}`); }
  // Budha-Aditya
  { const same = v5Sgn('sun') === v5Sgn('mercury'), d = E.sep(NAT.sun.sid, NAT.mercury.sid), rule = 'The Sun and Mercury in one sign.';
    const st = !same ? 'absent' : v5Combust('mercury') ? 'partial' : 'formed';
    add('Conjunction yogas', 'Budha-Aditya yoga', st, rule, !same ? 'Mercury is not in the Sun\'s sign.' : `The Sun and Mercury are together in ${SIGNS[v5Sgn('sun')]}, ${d.toFixed(1)}° apart.${st === 'partial' ? ` Mercury is combust (within ${v5CombOrb('mercury')}°), which weakens it in the common reading.` : ''}`); }
  // Chandra-Mangala
  { const same = M0 === v5Sgn('mars'), opp = (v5Sgn('mars') - M0 + 12) % 12 === 6, rule = 'The Moon and Mars in one sign (some authors add mutual aspect).';
    add('Conjunction yogas', 'Chandra-Mangala yoga', same ? 'formed' : opp ? 'partial' : 'absent', rule, same ? `The Moon and Mars are together in ${SIGNS[M0]}.` : opp ? 'The Moon and Mars face each other across the 7th (mutual aspect).' : 'The Moon and Mars are neither together nor opposite.'); }
  // Adhi
  { const B = ['mercury', 'jupiter', 'venus'], at = B.map(b => [b, (v5Sgn(b) - M0 + 12) % 12 + 1]), inn = at.filter(x => [6, 7, 8].includes(x[1]));
    const st = inn.length === 3 ? 'formed' : inn.length ? 'partial' : 'absent';
    add('Moon yogas', 'Adhi yoga', st, 'The benefics Mercury, Jupiter and Venus in the 6th, 7th and 8th from the Moon (one or two give a lesser form).', at.map(([b, h]) => `${nm(b)} ${ord(h)}`).join(', ') + ' from the Moon.'); }
  // Parivartana
  { const seen = new Set(); let any = false;
    GRAHA.forEach(a => GRAHA.forEach(b => {
      if (a === b) return; const key = [a, b].sort().join('|'); if (seen.has(key)) return; seen.add(key);
      if (!(RULER[v5Sgn(a)] === b && RULER[v5Sgn(b)] === a)) return; any = true;
      const ha = v5H(a), hb = v5H(b), kind = [ha, hb].some(h => V5_DUSTHANA.includes(h)) ? 'Dainya (involves the 6th, 8th or 12th)' : [ha, hb].includes(3) ? 'Khala (involves the 3rd)' : 'Maha (good houses only)';
      add('Parivartana', `Parivartana: ${nm(a)} ↔ ${nm(b)}`, 'formed', 'Two grahas each in the other\'s sign: their houses trade places.', `${nm(a)} in ${SIGNS[v5Sgn(a)]} (${ord(ha)}), ${nm(b)} in ${SIGNS[v5Sgn(b)]} (${ord(hb)}): ${kind}.`);
    }));
    if (!any) add('Parivartana', 'Parivartana yoga', 'absent', 'Two grahas each in the other\'s sign.', 'No two grahas exchange signs.'); }
  yogaMore(add);
  return { rows: out, ref };
}
function yogaPane() {
  const Y = yogaList(), rows = V5.yAll ? Y.rows : Y.rows.filter(r => r.status !== 'absent');
  const n = k => Y.rows.filter(r => r.status === k).length;
  let h = `<p class="lead">Each yoga is a rule about where grahas stand. Below, each one is tested against this chart and marked formed, partial or cancelled, with the reason${n('unsure') ? ', or not determined where the unknown birth time would decide' : ''}. Houses are whole signs counted from ${Y.ref}, sidereal (Lahiri).</p>`;
  h += `<div class="kv"><div><b>Formed</b><span>${n('formed')}</span></div><div><b>Partial</b><span>${n('partial')}</span></div><div><b>Cancelled</b><span>${n('cancelled')}</span></div><div><b>Not formed</b><span>${n('absent')}</span></div>${n('unsure') ? `<div><b>Not determined</b><span>${n('unsure')}</span></div>` : ''}</div>`;
  h += v5Chips('yAll', [[false, 'Present only'], [true, 'Show every rule']], 'Show');
  let g0 = '';
  const body = rows.map(r => { const head = r.group !== g0 ? `</tbody><tbody><tr><th colspan="3" scope="rowgroup"><span class="gold">${esc(r.group)}</span></th></tr>` : ''; g0 = r.group; return head + tr([`<strong>${esc(r.name)}</strong><br>${v5Status(r.status)}`, `<span class="tiny">${esc(r.rule)}</span>`, esc(r.why)]); });
  h += body.length ? `<div class="tw"><table><thead><tr><th>Yoga</th><th>Rule</th><th>In this chart</th></tr></thead><tbody>${body.join('')}</tbody></table></div>` : '<p class="empty">None of these yogas is present. Choose "Show every rule" to see each test.</p>';
  h += GUESS_S('yogas', 'Whole-sign houses from the sidereal lagna; drishti by sign (all grahas the 7th, Mars also the 4th and 8th, Jupiter the 5th and 9th, Saturn the 3rd and 10th). "Joined" means together in a sign, exchanging signs, or aspecting each other; a one-way aspect counts as partial. ¶Combustion and cancels¶Combustion orbs: Moon 12°, Mars 17°, Mercury 14° (12° retrograde), Jupiter 11°, Venus 10° (8° retrograde), Saturn 15°. Mahapurusha: formed from the lagna, partial from the Moon only, cancelled when combust. Gajakesari: cancelled when Jupiter is debilitated or combust. ¶Partial and ignored¶Raja and dhana pairs are partial when a partner also rules the 8th or 12th (unless it rules the lagna). Kemadruma ignores the Sun and the nodes. Guru-Chandala with Ketu, and Chandra-Mangala by opposition, are marked partial because only some authors count them.');
  return box('Yogas', h);
}
JY_SUBS.push(['yogas', 'Yogas']); JY_EXTRA.yogas = yogaPane;
