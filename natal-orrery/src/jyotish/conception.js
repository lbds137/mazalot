// ---------- the conception chart (adhana) by the Trutine of Hermes: an estimate ----------
// The Moon alone fixes the moment (E.conception). The Moon and the rising degree are the rule's own input, so the panel
// gives no sign, nakshatra or gana for them.
const ADHANA_PL = ['saturn', 'jupiter', 'node_true', 'snode_true', 'mars', 'sun', 'venus', 'mercury'], ADHANA_SPREAD = 14;
function adhanaData() {
  return jyMemo('adhana', '', () => { // holds node places: setNode empties JY_CACHE
    const c = E.conception(BIRTH.date, BIRTH.lat, BIRTH.lng), C = v5Chart(c.date, BIRTH.lat, BIRTH.lng);
    const signs = id => { const out = []; for (let n = -ADHANA_SPREAD; n <= ADHANA_SPREAD; n++) { const s = signOfSid(jySid(id, new Date(c.date.getTime() + n * 864e5))); if (!out.includes(s)) out.push(s); } return out; };
    return { c, rows: ADHANA_PL.map(id => ({ id, sid: C[id].sid, retro: C[id].retro && !id.includes('node'), signs: signs(id) })) };
  });
}
function adhanaPane() {
  if (tu()) return jyNeedTime('Conception chart (estimate)');
  const { c, rows } = adhanaData(), ang = c.waxing ? 'Ascendant' : 'Descendant', hrs = c.rise ? Math.abs(c.rise.date - c.date) / 3600e3 : 0, mins = Math.round(hrs * 60);
  let h = `<p class="lead">${tag('Estimate', 's')} An old Western rule, the Trutine of Hermes, works back from the birth chart to a conception date. Real pregnancies vary by weeks, so the date is a guess, not a record.</p>`;
  h += `<div class="kv"><div><b>Estimated date</b><span>around ${fdate(c.date, PLACES.birth ? PLACES.birth.tz : undefined)}</span></div><div><b>Before birth</b><span>about ${Math.round(c.days)} days (the rule starts from 273)</span></div><div><b>Birth Moon</b><span>${c.waxing ? 'waxing' : 'waning'} and ${c.above ? 'above' : 'below'} the horizon, so ${c.waxing === c.above ? 'less' : 'more'} than 273 days</span></div></div>`;
  h += `<h4>How well the two conditions are met</h4>` + table(['Condition', 'Off by'], [
    tr([`The conception Moon stands on the birth ${ang}`, `${orbSec(c.moonOff)} (this sets the date)`]),
    tr([`The birth Moon's degree is on the conception ${ang}`, `${orbSec(c.degOff)} at that moment`])]);
  h += `<p class="small">The two can rarely be exact together. ${c.rise ? `The birth Moon's degree reaches the ${ang} ${mins < 2 ? 'about a minute' : hrs < 1 ? mins + ' minutes' : hrs.toFixed(1) + ' hours'} ${c.rise.date < c.date ? 'earlier' : 'later'}, but by then the Moon would be ${orbSec(c.rise.moonOff)} from its place. So the page keeps the Moon and leaves the second condition open.` : `At this latitude the birth Moon's degree does not reach the ${ang} within twelve hours of that moment.`}</p>`;
  h += v5Need('The Moon and the rising sign of this chart come from the birth chart by the rule itself. They tell you nothing new, so their sign, nakshatra and gana are not shown.');
  h += `<h4>The planets around that date</h4>` + table(['Graha', 'On the estimated date', 'Two weeks either side'], rows.map(x => tr([esc(nm(x.id)) + (x.retro ? ' ℞' : ''), posShort(x.sid), x.signs.length === 1 ? `stays in ${SIGNS[x.signs[0]]}` : `not settled: ${x.signs.map(s => SIGNS[s]).join(' or ')}`])));
  h += `<p class="small">Only the slow ones (Saturn, Jupiter and the two nodes, Rahu and Ketu) mean much here. If the date is a few days out, the others have moved by degrees, or into another sign.</p>`;
  h += GUESS_S('adhana', 'This is the Western (Hermetic) rule, not the one in Varahamihira\'s Brihat Jataka, which has its own chapter on conception. A waxing birth Moon puts the conception Moon on the birth Ascendant, a waning one on the Descendant. ¶The count¶The count starts at 273 days and changes by one day for each 13°11′ between the birth Moon and that angle: shorter when the Moon is above the horizon and waxing or below and waning, longer in the other two cases. The moment used is the Moon\'s passage over the angle nearest to that day. ¶Left out and place¶Bailey\'s irregular epochs, which shift the count by two weeks, are left out. The place of conception is not known, so the rising degree is worked out for the birthplace; the date does not depend on it. Positions are sidereal (Lahiri).');
  return box('Conception chart (estimate)', h);
}
JY_SUBS.push(['adhana', 'Conception (estimate)']); JY_EXTRA.adhana = adhanaPane;
