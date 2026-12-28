// ---------- Release markers: traditional moksha tests, one per row, for the true and the mean node ----------
function releaseTests(N) {
  const sg = id => signOfSid(N[id].sid), d9 = id => E.varga(N[id].sid, 9).sign, lag = signOfSid(N.asc.sid), el = natElong(), water = s => s % 4 === 3;
  const { ak, kk, seat, occ } = ishtaSeat(N), ben = occ.filter(g => GRAHA.includes(g) && jyIsBenefic(g, N, el));
  const hs = (id, ref) => (sg(id) - ref + 12) % 12 + 1, l12 = RULER[(lag + 11) % 12], al = arudha12(N), d60l = E.varga(N.asc.sid, 60).sign, k60 = (E.varga(N.snode_true.sid, 60).sign - d60l + 12) % 12 + 1, jh = hs('jupiter', lag), js = sg('jupiter');
  return [
    ['Ketu 12th from the karakamsha', 'Jaimini', kk !== undefined && d9('snode_true') === seat, `Karakamsha ${SIGNS[kk]} (${nm(ak)}); Ketu's navamsha is ${SIGNS[d9('snode_true')]}, the ${ord((d9('snode_true') - kk + 12) % 12 + 1)} from it.`],
    ['A benefic 12th from the karakamsha', 'Jaimini', ben.length > 0, ben.length ? `${ben.map(nm).join(', ')} in ${SIGNS[seat]} navamsha.` : `No natural benefic in ${SIGNS[seat]} navamsha.`],
    ['Ketu 12th from the arudha lagna', 'Practitioners', al.in.includes('snode_true'), `The 12th from the arudha lagna is ${SIGNS[al.sg]}; Ketu is in ${SIGNS[sg('snode_true')]}.`],
    ['Ketu in the 12th house', 'Practitioners', hs('snode_true', lag) === 12, `Ketu is in the ${ord(hs('snode_true', lag))}.`],
    ['12th lord in the 6th, 8th or 12th', 'Phaladeepika (Vimala)', V5_DUSTHANA.includes(hs(l12, lag)), `${nm(l12)}, lord of the 12th, is in the ${ord(hs(l12, lag))}.`],
    ['Jupiter exalted in a kendra, the 6th or the 8th, or in Pisces rising', 'Brihat Jataka', (js === 3 && [1, 4, 7, 10, 6, 8].includes(jh)) || (js === 11 && jh === 1), `Jupiter is in ${SIGNS[js]}, the ${ord(jh)}.`],
    ['Atmakaraka in a water sign', 'Practitioners', water(sg(ak)), `${nm(ak)} is in ${SIGNS[sg(ak)]}.`],
    ['Sun in a water sign', 'Practitioners', water(sg('sun')), `The Sun is in ${SIGNS[sg('sun')]}.`],
    ['Ketu in the 12th of D60', 'Practitioners', k60 === 12, `Ketu is in the ${ord(k60)} of D60.`]
  ];
}
function releasePane() {
  if (tu()) return jyNeedTime('Release markers');
  const A = releaseTests(NAT), B = releaseTests({ ...NAT, node_true: NAT.node_mean, snode_true: NAT.snode_mean }), yes = b => b ? tag('met', 'm') : tag('not met', '');
  const ak = atmaOf(), l12 = v5Lord(12);
  let h = `<p class="lead">Moksha is release from the round of births. The tradition holds many tests for it, and authors do not agree on them. Each is shown on its own here, with its rule and what the chart has. They are not added up, because no text gives a total.</p>`;
  h += `<div class="kv"><div><b>Atmakaraka</b><span>${grahaCell(ak)}</span></div><div><b>Ketu, the one who lets go</b><span>${grahaCell('snode_true')}</span></div><div><b>Lord of the 12th</b><span>${grahaCell(l12)}</span></div></div>`;
  h += table(['Test', 'From', `${nodeWord()[0].toUpperCase() + nodeWord().slice(1)} node`, `${nodeOther()[0].toUpperCase() + nodeOther().slice(1)} node`, 'In this chart'], A.map((a, i) => { const b = B[i]; return tr([`<strong>${esc(a[0])}</strong>`, `<span class="tiny">${esc(a[1])}</span>`, yes(a[2]), yes(b[2]), esc(a[3]) + (a[3] !== b[3] ? `<br><span class="tiny">With the ${nodeOther()} node: ${esc(b[3])}</span>` : '')]); }));
  const df = A.filter((a, i) => a[2] !== B[i][2]);
  if (df.length) h += v5Need(`<b>The two nodes disagree</b> on ${df.map(a => esc(a[0])).join('; ')}. Treat ${df.length > 1 ? 'those rows' : 'that row'} as open.`);
  h += GUESS_S('release', 'Sidereal (Lahiri), whole-sign houses. The atmakaraka follows the choice of seven or eight karakas under Upagrahas & karakas. ¶D60 and conditions¶The rising sign of D60 changes about every two minutes, so the D60 row needs a birth time known to the minute or better. Brihat Jataka also asks that the other grahas be weak and, for Pisces rising, that the navamsha be a benefic\'s; those conditions are not tested. "Practitioners" marks readings in common use that are not traced to a verse here.');
  return box('Release markers', h);
}
JY_SUBS.push(['release', 'Release markers']); JY_EXTRA.release = releasePane;
