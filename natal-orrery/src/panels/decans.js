// ---------- decans with the upright minor arcana (Golden Dawn attribution, Chaldean rulers) ----------
const DECAN_SUIT = ['Wands', 'Pentacles', 'Swords', 'Cups'], DECAN_SUIT_G = { Wands: 'W', Pentacles: 'P', Swords: 'S', Cups: 'C' };
const DECAN_CH = ['Saturn', 'Jupiter', 'Mars', 'Sun', 'Venus', 'Mercury', 'Moon'];
const DECAN_TITLE = ['Dominion', 'Established Strength', 'Perfected Work', 'Material Trouble', 'Material Success', 'Success Unfulfilled', 'Shortened Force', 'Despair and Cruelty', 'Ruin', 'Love', 'Abundance', 'Blended Pleasure', 'Strife', 'Victory', 'Valour', 'Prudence', 'Material Gain', 'Wealth', 'Peace Restored', 'Sorrow', 'Rest from Strife', 'Loss in Pleasure', 'Pleasure', 'Illusory Success', 'Swiftness', 'Great Strength', 'Oppression', 'Harmonious Change', 'Material Works', 'Earthly Power', 'Defeat', 'Earned Success', 'Unstable Effort', 'Abandoned Success', 'Material Happiness', 'Perpetual Success'];
const DECAN_UP = ['Planning from a position of control; surveying what could be claimed.', 'Early plans under way; foresight, waiting for what was sent out to return.', 'Celebration, a stable foundation, homecoming.', 'Hardship and material loss; feeling left out in the cold.', 'Giving and receiving; fair exchange and generosity.', 'Patience over a long harvest; weighing slow results.', 'Feeling trapped or restricted, often by one\'s own thinking.', 'Anxiety, sleepless worry, mental anguish.', 'A painful ending; the worst has happened and is over.', 'Partnership, mutual attraction, union.', 'Friendship, celebration, community.', 'Apathy and discontent; an offer overlooked.', 'Conflict, competition, scattered effort.', 'Victory and public recognition.', 'Holding one\'s ground; defending a position.', 'Diligent work; skill built through practice.', 'Self-sufficiency, earned comfort, independence.', 'Lasting wealth, family, legacy.', 'Stalemate; a hard choice put off.', 'Heartbreak, grief, a painful truth.', 'Rest, recovery, retreat.', 'Loss and regret; dwelling on what was spilled.', 'Memory, nostalgia, innocence.', 'Many options and fantasies; choices that need sorting.', 'Swift movement; news arriving; things in motion.', 'Resilience; a guarded last stand.', 'A heavy burden; too much responsibility carried.', 'Juggling and adapting; balancing demands.', 'Teamwork, craft, skilled collaboration.', 'Holding tight; security and control of resources.', 'Conflict won at a cost; a hollow victory.', 'Transition; moving on to calmer water.', 'Strategy and stealth; acting alone.', 'Walking away from what no longer fulfils.', 'Contentment; a wish fulfilled.', 'Emotional fulfilment; harmony at home.'];
function decanOf(i) { const sign = Math.floor(i / 3), k = i % 3, rank = [2, 5, 8][sign % 3] + k, suit = DECAN_SUIT[sign % 4]; return { i, sign, k, rank, suit, card: `${rank} of ${suit}`, short: `${rank}${DECAN_SUIT_G[suit]}`, title: DECAN_TITLE[i], ruler: DECAN_CH[(2 + i) % 7], up: DECAN_UP[i] }; }
const decanIdx = lon => Math.floor(E.norm(lon) / 10);
function decanRing(X, Y, r0, r1) {
  let s = '<g>';
  for (let i = 0; i < 36; i++) {
    const d = decanOf(i), a0 = i * 10, on = S.sel && S.sel.kind === 'decan' && S.sel.i === i;
    s += `<path data-ring="decan:${i}" role="button" tabindex="0" style="cursor:pointer" d="${sector(X, Y, a0, a0 + 10, r0, r1)}" fill="${on ? 'color-mix(in srgb, var(--gold) 35%, transparent)' : 'transparent'}" stroke="var(--line2)" stroke-width=".5"><title>${esc(`${SIGNS[d.sign]} ${['I', 'II', 'III'][d.k]} (${d.k * 10}°–${d.k * 10 + 10}°): ${d.card}, ${d.title}; ${d.ruler}`)}</title></path>`;
    s += `<text x="${f1(X(a0 + 5, (r0 + r1) / 2))}" y="${f1(Y(a0 + 5, (r0 + r1) / 2))}" fill="var(--muted)" font-size="7.5" font-family="var(--mono)" text-anchor="middle" dominant-baseline="central" pointer-events="none">${d.short}</text>`;
  }
  return s + '</g>';
}
function decanCard(i, L) {
  const comp = L && isComposite(L), d = decanOf(i);
  const held = comp
    ? L.inner.filter(p => STAR_IDS.includes(p.id) && decanIdx(p.trop) === i).map(p => `${esc(nm(p.id))} (${posShort(p.trop)})`)
    : STAR_IDS.filter(id => NAT[id] && !(tu() && ['asc', 'mc'].includes(id)) && decanIdx(NAT[id].trop) === i).map(id => `${esc(nm(id))} (${posShort(NAT[id].trop)})`);
  const kv = rows => `<div class="tw"><table><tbody>${rows.map(r => `<tr><td class="muted">${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</tbody></table></div>`;
  return box(`<span class="g gold">✦</span> ${SIGNS[d.sign]} ${['I', 'II', 'III'][d.k]}: ${d.card}`, kv([['Span (tropical)', `${d.k * 10}° to ${d.k * 10 + 10}° ${SIGNS[d.sign]}`], ['Card', `${d.card}, “${d.title}”`], ['Ruler', d.ruler], ['Upright', esc(d.up)], [comp ? `${jointCap(L)} points here` : 'Birth points here', held.join(', ') || 'none']]) + DECAN_METHOD());
}
const DECAN_METHOD = () => GUESS_S('decans', 'Golden Dawn attribution of the 36 decans to the minor cards two to ten, with the Chaldean planetary rulers starting from Mars at 0° Aries. ¶Zodiac and meanings¶Decans are counted in the tropical zodiac, as the Golden Dawn did, for the chart\'s points (including joint charts); on a sidereal layer the ring follows the signs drawn while this card still lists points by their tropical decan. Card meanings are the plain upright readings; reversals are not used.');
function decanBox() {
  const rows = STAR_IDS.filter(id => NAT[id] && !(tu() && ['asc', 'mc'].includes(id))).map(id => { const d = decanOf(decanIdx(NAT[id].trop)); return tr([glyphHTML(id) + ' ' + esc(nm(id)), `${SIGNS[d.sign]} ${['I', 'II', 'III'][d.k]}`, `<button type="button" class="linkbtn" data-ring="decan:${d.i}">${d.card}</button>`, d.ruler, esc(d.up)]); });
  return box('Decans and the minor cards', table(['Point', 'Decan', 'Card', 'Ruler', 'Upright'], rows) + DECAN_METHOD());
}

