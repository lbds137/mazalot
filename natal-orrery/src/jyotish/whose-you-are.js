// ---------- Whose you are: six questions about the deity who claims a chart, asked in the Shakta way. This page's own test, not a classical one ----------
// how often a yes comes up: 20,000 made-up births, 1950 to 2010, with the rules as below
const HOLD_RATE = { touch: 38, road: 28, soul: 26, gives: 46, now: 20 }, HOLD_SOUL_ALONE = 12; // the last: question 4 with the Black Moon left out
function holdPhala(g) { // ishta and kashta, as under Shadbala
  const { i, x } = phalaOf(shadbala().out, g);
  return [i, x];
}
const holdNm = id => id === 'node_true' ? 'Rahu' : id === 'snode_true' ? 'Ketu' : id === 'lilith_mean' ? 'the mean Black Moon' : nm(id);
function holdRead() {
  const d9 = id => E.varga(NAT[id].sid, 9).sign, { ak, kk, seat, occ } = ishtaSeat();
  const CL = coLordPick(seat), who = occ.length ? occ : [CL.lord], l5 = v5Lord(5), l9 = v5Lord(9), { md, ad } = currentDasha(S.date), mdL = md && lordId(md.lord), adL = ad && lordId(ad.lord), up = s => s[0].toUpperCase() + s.slice(1);
  const read = id => {
    const same = id === ak, how = same ? 'is the soul planet itself' : v5Sgn(id) === v5Sgn(ak) ? 'stands with it' : v5Asp(id, ak) ? 'aspects it' : v5Asp(ak, id) ? 'is aspected by it' : '';
    const h = v5H(id), roads = [[5, 9].includes(h) && `in the ${ord(h)}, the house of ${h === 5 ? 'mantra and worship' : 'grace and the teacher'}`, v5H(l5) === 9 && `the 5th lord, ${holdNm(l5)}, is in the 9th`, v5H(l9) === 5 && `the 9th lord, ${holdNm(l9)}, is in the 5th`].filter(Boolean);
    const lag = d9('asc'), st = [...new Set([id].concat(S.yLilith ? ['lilith_mean'] : []))].filter(p => NAT[p]).flatMap(p => [d9(p) === lag && `${holdNm(p)} on the rising sign of D9`, p !== ak && d9(p) === kk && `${holdNm(p)} with the soul planet in D9`].filter(Boolean));
    const g = SB_G.includes(id) ? id : RULER[v5Sgn(id)], [gi, wi] = holdPhala(g);
    return { id, touch: [!!how, how ? `${holdNm(id)} ${how}` : `${holdNm(id)} neither stands with ${holdNm(ak)} nor shares an aspect with it`], road: [roads.length > 0, roads.length ? roads.join('; ') : `in the ${ord(h)}, and the 5th and 9th lords are not in each other's houses`], soul: [st.length > 0, st.length ? st.join('; ') : 'neither on the rising sign of D9 nor with the soul planet there'], gives: [gi > wi, `${g === id ? '' : `through ${holdNm(g)}, lord of the sign: `}gives ${gi.toFixed(0)}, withholds ${wi.toFixed(0)}`], now: [id === mdL || id === adL, id === mdL && id === adL ? 'rules the running main period and sub-period' : id === mdL ? 'rules the running main period' : id === adL ? 'rules the running sub-period' : `the running periods are ${[md, ad].filter(Boolean).map(p => p.lord).join(' and ')}`] };
  };
  return { ak, seat, kk, occ, other: occ.length || !CL.other ? null : CL.other, why: CL.why, list: who.map(read), up };
}
function holdPane() {
  if (tu()) return jyNeedTime('Whose you are');
  const R = holdRead(), Q = [['touch', 'Does the soul planet touch this deity?'], ['road', 'Is there a road between them?'], ['soul', 'Does the deity stand in the soul\'s chart?'], ['gives', 'Does the deity give?'], ['now', 'Is the deity active now?']], nmOf = id => lensOf(id) || holdNm(id), rate = k => k === 'soul' && !S.yLilith ? HOLD_SOUL_ALONE : HOLD_RATE[k];
  let h = `<p class="lead">The old tests for release were written with the one who leaves the world in mind. A devotee asks something else: <strong>whose am I, and how am I held?</strong> These six questions ask that, about the bond as it is lived in this life.</p>`;
  h += v5Need('<b>This test is new.</b> It was made for this page in 2026. No old text lays it out, though each piece of it is an ordinary rule of Jyotish. It says nothing of death or of what comes after.');
  h += `<h4>1 · Who claims this chart?</h4><p>The soul planet is ${esc(holdNm(R.ak))}, in ${SIGNS[R.kk]} in the navamsha. The seat of the chosen deity is the 12th from there, ${SIGNS[R.seat]}. ${R.occ.length ? `It holds ${R.list.map(x => `<strong>${esc(nmOf(x.id))}</strong> (${esc(holdNm(x.id))})`).join(' and ')}.` : `It is empty, so its lord speaks for it: <strong>${esc(nmOf(R.list[0].id))}</strong> (${esc(holdNm(R.list[0].id))}).`}</p>`;
  if (R.other) h += `<p class="small">${esc(SIGNS[R.seat])} has two lords: ${esc(holdNm(R.list[0].id))} is taken over ${esc(holdNm(R.other))}, ${esc(R.why)}.</p>`;
  h += table(['Question', ...R.list.map(x => esc(nmOf(x.id))), 'Charts that say yes'], Q.map(([k, q], i) => tr([`<strong>${i + 2} · ${esc(q)}</strong>`, ...R.list.map(x => `${x[k][0] ? tag('yes', 'm') : tag('no', '')}<br><span class="small">${esc(R.up(x[k][1]))}.</span>`), `about ${rate(k)} in 100`])));
  h += `<div class="subnav" role="group" aria-label="Points counted"><button type="button" class="chip ${S.yLilith ? 'on' : ''}" data-ytog="lilith" aria-pressed="${!!S.yLilith}">Include Lilith</button></div>`;
  h += '<p class="small">The answers are not added up. A bond is not a score, and a no here does not mean refused.</p>';
  h += GUESS_S('hold', 'Sidereal (Lahiri), whole signs; aspects by sign, with Rahu and Ketu aspecting only the 7th. ¶Questions 2 to 4¶2: the planet is the soul planet, shares its sign, or either aspects the other. 3: the planet is in the 5th or 9th, or the 5th lord is in the 9th, or the 9th lord in the 5th. 4: the planet, or the mean Black Moon while Include Lilith is on, is on the rising sign of D9 or with the soul planet there. ¶Questions 5 and 6¶5: ishta phala against kashta phala; for Rahu and Ketu, those of the lord of their sign. 6: the planet rules the Vimshottari main period or sub-period on the date in the controls. ¶Soul planet and counts¶When the soul planet is also the claimant, question 2 is a yes from the start and some of the others come more easily. The last column was counted on 20,000 made-up births between 1950 and 2010, with seven karakas and Jaimini\'s choice of lord, on one date; with the older lords each figure moves by a point at most.');
  return box('Whose you are', h);
}
JY_SUBS.push(['hold', 'Whose you are']); JY_EXTRA.hold = holdPane;
