// ---------- Your layer (v4.4): gana counts, gandanta knots, ishta-devata seat, transit flags ----------
const YL_SUBS = [['gana', 'Gana counts'], ['knots', 'Gandanta knots'], ['ishta', 'Ishta-devata seat'], ['flags', 'Transit flags'], ['eclipses', 'Eclipse hits'], ['qliph', 'Tree of Life']];
const YL_PTS = () => GRAHA.concat(S.yNodes ? ['node_true', 'snode_true'] : [], S.yOuter ? ['uranus', 'neptune', 'pluto'] : [], tu() ? [] : ['asc'], S.yLilith ? ['lilith_mean'] : []).filter(id => NAT[id]);
const YL_PTS_TXT = () => andList(['the seven planets'].concat(S.yNodes ? ['Rahu and Ketu'] : [], S.yOuter ? ['Uranus, Neptune and Pluto'] : [], tu() ? [] : ['the lagna'], S.yLilith ? ['mean Lilith'] : []));
const ylToggles = () => `<div class="subnav" role="group" aria-label="Points counted">${[['nodes', 'yNodes', 'Include nodes'], ['lilith', 'yLilith', 'Include Lilith'], ['outer', 'yOuter', 'Include outer planets']].concat(AST_DATA && S.ysub === 'ishta' ? [['ast', 'yAst', 'Include Chiron & asteroids']] : []).map(([k, f, v]) => `<button type="button" class="chip ${S[f] ? 'on' : ''}" data-ytog="${k}" aria-pressed="${!!S[f]}">${v}</button>`).join('')}${AST_DATA && S.ysub === 'ishta' && S.yAst && BIRTH && astOut(BIRTH.date) ? `<span class="tiny muted" role="note" style="flex-basis:100%">${esc(astOutTxt())}</span>` : ''}</div>`;
const GANA_TXT = { Deva: 'of the deva host: the gods, the shining clan of the heavens', Manushya: 'of the manushya host: the human clan, the children of Manu', Rakshasa: 'of the rakshasa host: the night-walking demon clan' };
function ganaPane() {
  const pts = YL_PTS(), by = { Deva: [], Manushya: [], Rakshasa: [] };
  pts.forEach(id => { by[ganaOf(E.nak(NAT[id].sid).i)].push(id); });
  const n = pts.length, moonG = ganaOf(E.nak(NAT.moon.sid).i), lagG = tu() ? null : ganaOf(E.nak(NAT.asc.sid).i);
  const col = { Deva: 'var(--gold)', Manushya: 'var(--blue)', Rakshasa: 'var(--rose)' };
  let h = `<p class="lead">Each of the 27 stars belongs to a gana, a host or clan of beings: the devas (the gods), the manushyas (humankind) or the rakshasas (the demon clan). Counting the hosts your points stand in shows which clans the chart is born among.</p>` + ylToggles();
  h += `<div class="ganabar">${Object.keys(by).map(g => by[g].length ? `<div${g === 'Deva' ? '' : ' class="glong"'} style="flex:${by[g].length};background:${col[g]}" role="img" aria-label="${g} ${by[g].length} of ${n}"><span class="ganalab">${g} ${by[g].length}</span><span class="ganacount">${by[g].length}</span></div>` : '').join('')}</div>`;
  h += `<div class="kv">${(() => { const top = Math.max(...Object.values(by).map(x => x.length)), lead = Object.keys(by).filter(g => by[g].length === top); return lead.length === 1 ? `<div><b>${lead[0]} count (the most)</b><span style="color:${col[lead[0]]}"><strong>${top}</strong> of ${n}</span></div>` : `<div><b>Tied for the most</b><span>${lead.join(' / ')}: <strong>${top}</strong> each of ${n}</span></div>`; })()}<div><b>Moon's gana (the one used for matching)</b><span>${moonG}</span></div>${lagG ? `<div><b>Lagna's gana</b><span>${lagG}</span></div>` : ''}</div>`;
  h += table(['Gana', 'Count', 'Points', 'Host'], Object.keys(by).map(g => tr([`<strong style="color:${col[g]}">${g}</strong>`, by[g].length, by[g].map(id => `${esc(nm(id))} <span class="tiny">(${E.nak(NAT[id].sid).name})</span>`).join(', ') || '—', GANA_TXT[g]])));
  h += `<p class="tiny">Points counted: ${YL_PTS_TXT()}.</p>`;
  h += GUESS_S('gana', 'Classical use reads only the Moon\'s gana; this count across all points is a modern extension.');
  return box('Gana counts', h);
}
const KNOTS = [0, 120, 240];
const knotOff = sid => { let best = null; KNOTS.forEach((j, i) => { const off = ((E.norm(sid) - j + 540) % 360) - 180; if (Math.abs(off) <= 10 / 3 && (!best || Math.abs(off) < Math.abs(best.off))) best = { i, off }; }); return best; };
const knotDepth = off => Math.abs(off) <= 0.8 ? 'core of the knot' : Math.abs(off) <= 5 / 3 ? 'deep in the knot' : 'at the knot\'s edge';
// Where the names of dots at xs go on a line from lo to hi: at least gap apart, in the order of the dots, each crowd centred on its own dots. It assumes the names fit between lo and hi (up to 22 names).
function spreadLine(xs, gap, lo, hi) {
  const order = xs.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), runs = [], out = [];
  order.forEach(([x], k) => { runs.push({ at: x - k * gap, n: 1 }); while (runs.length > 1 && runs.at(-2).at > runs.at(-1).at) { const b = runs.pop(), a = runs.at(-1); a.at = (a.at * a.n + b.at * b.n) / (a.n + b.n); a.n += b.n; } });
  let k = 0; runs.forEach(r => { for (let q = 0; q < r.n; q++, k++) out[order[k][1]] = Math.max(lo, Math.min(hi - (xs.length - 1) * gap, r.at)) + k * gap; });
  return out;
}
function knotsPane() {
  const T = jyTransit(), natal = YL_PTS().map(id => ({ id, k: knotOff(NAT[id].sid) })).filter(x => x.k), now = JY_PL.map(id => ({ id, k: knotOff(T[id].sid) })).filter(x => x.k);
  const W = 600, rowH = 74, x0 = 60, x1 = W - 60, X = off => x0 + (off + 10 / 3) / (20 / 3) * (x1 - x0);
  let s = `<svg viewBox="0 0 ${W} ${rowH * 3 + 10}" text-anchor="middle" class="jysvg" role="img" aria-label="The three gandanta knots">`;
  KNOTS.forEach((j, i) => {
    const y = 26 + i * rowH;
    s += `<text x="${x0}" y="${y - 10}" class="jysmall" text-anchor="start">${esc(KNOT_INFO[i][0])} · ${esc(KNOT_INFO[i][1])}</text>`;
    s += `<line x1="${x0}" y1="${y + 12}" x2="${X(0)}" y2="${y + 12}" class="kwater"/><line x1="${X(0)}" y1="${y + 12}" x2="${x1}" y2="${y + 12}" class="kfire"/><line x1="${X(0)}" y1="${y}" x2="${X(0)}" y2="${y + 24}" class="kjunc"/>`;
    s += `<rect x="${X(-0.8)}" y="${y + 6}" width="${X(0.8) - X(-0.8)}" height="12" class="kcore"/>`;
    const born = natal.filter(x => x.k.i === i), tied = now.filter(x => x.k.i === i), nameX = l => spreadLine(l.map(x => X(x.k.off)), 22, x0, x1), bornX = nameX(born), tiedX = nameX(tied);
    born.forEach((x, q) => { s += `<text x="${bornX[q]}" y="${y + 3}" class="jytiny natc">${JY_SHORT[x.id] || x.id}</text><circle cx="${X(x.k.off)}" cy="${y + 12}" r="3.5" class="natdot"/>`; });
    tied.forEach((x, q) => { s += `<circle cx="${X(x.k.off)}" cy="${y + 12}" r="3" class="trdot"/><text x="${tiedX[q]}" y="${y + 34}" class="jytiny trc">${JY_SHORT[x.id]}</text>`; });
    s += `<text x="${x0 - 6}" y="${y + 15}" class="jytiny" text-anchor="end">water</text><text x="${x1 + 6}" y="${y + 15}" class="jytiny" text-anchor="start">fire</text>`;
  });
  s += '</svg>';
  const row = (x, src) => { const k = x.k, sid = src[x.id].sid, m = Math.round(Math.abs(k.off) * 60); return tr([`<strong>${esc(nm(x.id))}</strong>`, `${esc(KNOT_INFO[k.i][0])}`, `${sidLabel(sid)}`, `${Math.floor(m / 60)}°${String(m % 60).padStart(2, '0')}′ ${k.off < 0 ? 'before the junction (water side)' : 'past the junction (fire side)'}`, knotDepth(k.off)]); };
  let h = ylToggles() + `<p class="lead">Gandanta is where a water sign ends and a fire sign begins, the last pada of Ashlesha, Jyeshtha and Revati against the first of Magha, Mula and Ashvini. Points tied here are knots: places of intensity that untie through practice.</p>${s}`;
  h += `<p class="tiny"><span class="natc">Gold above the line: birth.</span> <span class="trc">Teal below: the sky on ${fdate(S.date)}.</span> The shaded band is the knot's core (within 0°48′ of the junction).</p>`;
  h += `<h4>Your knots</h4>` + (natal.length ? table(['Point', 'Knot', 'Position', 'Distance', 'Depth'], natal.map(x => row(x, NAT))) : '<p class="muted small">No birth point sits within 3°20′ of a junction.</p>');
  h += `<h4>Tied now</h4>` + (now.length ? table(['Planet', 'Knot', 'Position', 'Distance', 'Depth'], now.map(x => row(x, T))) : '<p class="muted small">No planet is crossing a knot on this date.</p>');
  h += GUESS_S('knots', `A point is in gandanta within one pada (3°20′) of the junction on either side; "core" is within 0°48′, a common narrower reading. Points: ${YL_PTS_TXT()}; mean Lilith and the outer planets are not Jyotish grahas.`);
  return box('Gandanta knots', h);
}
// Scorpio and Aquarius have two lords in Jaimini; the stronger one rules: more planets with it, then the further through its sign
const dms = d => `${Math.floor(d)}°${String(Math.floor((d % 1) * 60)).padStart(2, '0')}′`;
function coLordPick(sg) {
  if (S.coLords === 'classical') return { lord: RULER[sg], other: null, why: '' };
  const pair = sg === 7 ? ['mars', 'snode_true'] : sg === 10 ? ['saturn', 'node_true'] : null;
  if (!pair) return { lord: RULER[sg], other: null, why: '' };
  const comp = id => JY_PL.filter(o => o !== id && signOfSid(NAT[o].sid) === signOfSid(NAT[id].sid)).length, [a, b] = pair, ca = comp(a), cb = comp(b);
  if (ca !== cb) { const w = ca > cb ? a : b; return { lord: w, other: w === a ? b : a, why: `with more planets beside it in the rasi chart (${Math.max(ca, cb)} against ${Math.min(ca, cb)})` }; }
  const dg = id => id.includes('node') ? 30 - NAT[id].sid % 30 : NAT[id].sid % 30, da = dg(a), db = dg(b), w = da >= db ? a : b; // the nodes count their degrees backwards
  return { lord: w, other: w === a ? b : a, why: `with equal company in the rasi chart (${ca} each), so the one further through its sign (${dms(Math.max(da, db))} against ${dms(Math.min(da, db))})` };
}
// the same judgement with the Black Moons counted: companions in the navamsha, ties broken by distance through the rasi sign
function coLordPickLilith(sg) {
  if (S.coLords === 'classical') return null;
  const pair = sg === 7 ? ['mars', 'snode_true'] : sg === 10 ? ['saturn', 'node_true'] : null;
  if (!pair) return null;
  const d9 = id => E.varga(NAT[id].sid, 9).sign, LIL = ['lilith_mean', 'lilith_interp', 'lilith_true'].filter(id => NAT[id]);
  // the Black Moon is one point with three estimates: she counts once if any version shares the sign
  const comp = id => JY_PL.filter(o => o !== id && NAT[o] && !vargaOpen(o, 9) && d9(o) === d9(id)).length + (LIL.some(l => d9(l) === d9(id)) ? 1 : 0), [a, b] = pair, ca = comp(a), cb = comp(b);
  const dg = id => id.includes('node') ? 30 - NAT[id].sid % 30 : NAT[id].sid % 30;
  let w, tie = false;
  if (ca !== cb) w = ca > cb ? a : b; else { tie = true; w = dg(a) >= dg(b) ? a : b; }
  const dw = dg(w), dl = dg(w === a ? b : a);
  const cw = w === a ? ca : cb, co = w === a ? cb : ca;
  return { lord: w, other: w === a ? b : a, cw, co, tie, dw, dl };
}
// Jaimini rasi drishti: movable signs see the fixed signs but the one beside them, fixed signs the movable signs but the one beside them, dual signs the other duals
function rasiAspects(from, to) {
  const q = x => x % 3; // 0 movable, 1 fixed, 2 dual
  if (from === to) return false;
  if (q(from) === 0) return q(to) === 1 && to !== (from + 1) % 12;
  if (q(from) === 1) return q(to) === 0 && to !== (from + 11) % 12;
  return q(to) === 2;
}
// Extended reading: non-graha points given a devata through an editable map, kept per chart in this browser
const EXT_GROUPS = () => (S.yLilith ? [{ key: 'blackmoon', label: 'Black Moon', ids: ['lilith_true', 'lilith_interp', 'lilith_mean'] }] : []).concat(S.yOuter ? [{ key: 'uranus', label: 'Uranus', ids: ['uranus'] }, { key: 'neptune', label: 'Neptune', ids: ['neptune'] }, { key: 'pluto', label: 'Pluto', ids: ['pluto'] }] : []).concat(AST_DATA && S.yAst ? AST_KEYS.filter(k => AST_DATA.bodies[k]).map(k => ({ key: k, label: astLabel(k), ids: [k] })) : []);
const EXT_DEFAULT = { blackmoon: 'Lilith' };
function devMap() { const all = store.get('devmap', {}), mine = (CUR && all && typeof all === 'object' && all[CUR.id]) || {}; return Object.assign({}, EXT_DEFAULT, mine); }
function extendedReading(seat) {
  if (S.redact || !S.shakta) return ''; // Shakta lens only
  const groups = EXT_GROUPS(); if (!groups.length) return '';
  const map = devMap(), d9 = id => E.varga(PT(id).sid, 9).sign, nameOf = id => (/lilith/.test(id) ? 'the ' : '') + (SEAT_EXTRA_NAME[id] || nm(id)), gName = g => (g.key === 'blackmoon' ? 'the ' : '') + g.label;
  const occ = [], asp = [];
  const dev = g => map[g.key] ? esc(map[g.key]) : null;
  groups.filter(dev).forEach(g => { const pts = g.ids.filter(id => PT(id) && !(AST_KEYS.includes(id) ? astOpen(PT(id), 9) : vargaOpen(id, 9)));
    const o = pts.filter(id => d9(id) === seat); if (o.length) occ.push({ g, pts: o }); else { const a = pts.filter(id => rasiAspects(d9(id), seat)); if (a.length) asp.push({ g, pts: a }); } });
  const say = (x, verb, tail) => { const t = `${andList(x.pts.map(id => esc(nameOf(id))))} ${x.pts.length > 1 ? verb[1] : verb[0]} the seat${tail || ''}.`; return dev(x.g) ? `<strong>${dev(x.g)}</strong>: ${t}` : t.charAt(0).toUpperCase() + t.slice(1); };
  let body;
  if (occ.length) body = occ.map(x => `<p>${say(x, ['occupies', 'occupy'])}</p>`).join('') + `<p class="small muted">Counted as a graha, an occupant would take precedence over aspects and lords.</p>`;
  else if (asp.length) body = asp.map(x => `<p>${say(x, ['aspects', 'aspect'], ' (rasi drishti)')}</p>`).join('') + `<p class="small muted">Counted as a graha, an aspecting point would come before the sign lord; these points are never read by lordship.</p>`;
  else body = '<p class="muted small">No point with an assigned devata occupies or aspects the seat.</p>';
  const inputs = groups.map(g => `<label class="devmap">${esc(g.label)} <input type="text" data-devmap="${g.key}" value="${esc(map[g.key] || '')}" placeholder="no devata" maxlength="60"></label>`).join('');
  return `<section class="extread"><h4>Extended reading (not traditional Jyotish)</h4>${body}<div class="devmaprow"><span class="tiny">Devata map:</span>${inputs}</div><p class="tiny">The map is saved for this chart in this browser and goes with it in Export Full, never in Export Public.${AST_DATA ? '' : ' Chiron and the asteroids need the optional asteroid file (Pro math, Chiron &amp; asteroids).'}</p></section>`;
}
const SEAT_EXTRA_NAME = { chiron: 'Chiron', ceres: 'Ceres', pallas: 'Pallas', juno: 'Juno', vesta: 'Vesta', pholus: 'Pholus', ast_lilith: 'asteroid Lilith (1181)', kaali: 'Kaali (4227)', hekate: 'Hekate (100)', lilith_mean: 'mean Black Moon', lilith_interp: 'interpolated Black Moon', lilith_true: 'true Black Moon', uranus: 'Uranus', neptune: 'Neptune', pluto: 'Pluto' };
function ishtaPane() {
  const { ak, kk, seat, occ, open, why, may } = ishtaSeat();
  if (open) return needTimeBox('Ishta-devata seat', why);
  const CL = coLordPick(seat), lord = CL.lord, who = occ.length ? occ : [lord];
  const extras = (S.yLilith ? ['lilith_true', 'lilith_interp', 'lilith_mean'] : []).concat(S.yOuter ? ['uranus', 'neptune', 'pluto'] : []).filter(id => NAT[id] && !vargaOpen(id, 9) && E.varga(NAT[id].sid, 9).sign === seat);
  const vid = id => lensDeity('graha', id) || '—', ln = id => id === 'node_true' ? 'Rahu' : id === 'snode_true' ? 'Ketu' : nm(id);
  let h = ylToggles() + `<div class="subnav" role="group" aria-label="Co-lords"><span class="tiny" style="align-self:center">Co-lords:</span>${[['jaimini', 'Jaimini (Rahu and Ketu share Aquarius and Scorpio)'], ['classical', 'Classical lords only (Saturn, Mars)']].map(([k, v]) => `<button type="button" class="chip ${(S.coLords || 'jaimini') === k ? 'on' : ''}" data-colords="${k}" aria-pressed="${(S.coLords || 'jaimini') === k}">${v}</button>`).join('')}</div>` + `<p class="lead">In Jaimini's method the soul planet (atmakaraka) chooses the deity of the heart. Its navamsha sign is the karakamsha, and the 12th sign from there, the house of release, is the seat of the ishta-devata. ${S.shakta ? 'Read Shakta-wise, the planet there names a Mahavidya.' : 'Under the classical lens, the planet there names its graha deity.'}</p>`;
  h += `<div class="kv"><div><b>Atmakaraka</b><span>${esc(nm(ak))}, ${Math.floor(NAT[ak].sid % 30)}°${String(Math.floor((NAT[ak].sid % 1) * 60)).padStart(2, '0')}′ into ${SIGNS[signOfSid(NAT[ak].sid)]}</span></div><div><b>Karakamsha</b><span>${SIGNS[kk]} (navamsha)</span></div><div><b>Ishta seat (12th from it)</b><span>${SIGNS[seat]}</span></div><div><b>In the seat</b><span>${occ.length ? occ.map(id => esc(ln(id))).join(', ') : (may.length ? 'no planet for certain: ' : 'empty: ') + 'its lord ' + esc(ln(lord)) + ' speaks'}${may.length ? `. ${andList(may.map(id => esc(ln(id))))} may stand in it` : ''}</span></div></div>`;
  const votes = who.slice(); let tail = '';
  if (extras.length) tail += `<p class="seatextra"><strong>Also in the seat:</strong> ${andList(extras.map(id => esc(SEAT_EXTRA_NAME[id])))}.</p>`;
  if (!occ.length && CL.other) tail += `<p class="small">${esc(SIGNS[seat])} has two lords: ${esc(ln(lord))} is taken over ${esc(ln(CL.other))}, ${esc(CL.why)}. ${esc(ln(CL.other))} would give ${esc(vid(CL.other))}.</p>`;
  if (!occ.length && S.yLilith) { const LL = coLordPickLilith(seat); if (LL) { votes.push(LL.lord); tail += `<p class="seatextra"><strong>With Lilith counted:</strong> ${esc(ln(LL.lord))} (${esc(vid(LL.lord))}): ${LL.cw} against ${LL.co} in the navamsha${LL.tie ? `, ${esc(ln(LL.lord))} further through its sign (${dms(LL.dw)} against ${dms(LL.dl)})` : ''}.</p>`; } }
  const lineGrahas = GRAHA.concat(S.yNodes ? ['node_true', 'snode_true'] : []), withV = id => `${esc(ln(id))} (${esc(vid(id))})`;
  const asp = lineGrahas.filter(id => !vargaOpen(id, 9) && rasiAspects(E.varga(NAT[id].sid, 9).sign, seat)); votes.push(...asp);
  const unsure = lineGrahas.filter(id => vargaOpen(id, 9));
  if (unsure.length) tail += `<p class="note" role="note">${andList(unsure.map(id => esc(ln(id))))} ${unsure.length > 1 ? 'are' : 'is'} not counted by navamsha here: without a birth time ${unsure.length > 1 ? 'those signs are' : 'that sign is'} unknown.</p>`;
  tail += `<p class="seatextra"><strong>Aspecting the seat:</strong> ${asp.length ? asp.map(withV).join(', ') : 'no graha aspects it in the navamsha'}.</p>`;
  if (!tu()) {
    const h5 = (signOfSid(NAT.asc.sid) + 4) % 12, in5 = lineGrahas.filter(id => signOfSid(NAT[id].sid) === h5), l5 = in5.length ? in5 : [coLordPick(h5).lord]; votes.push(...l5);
    tail += `<p class="seatextra"><strong>5th house (worship):</strong> ${in5.length ? in5.map(withV).join(', ') : `empty, so its lord ${withV(l5[0])}`}.</p>`;
  }
  votes.push(ak);
  tail += `<p class="seatextra"><strong>Atmakaraka's devata:</strong> ${withV(ak)}.</p>`;
  const tally = {}; votes.forEach(id => { const v = vid(id); tally[v] = (tally[v] || 0) + 1; });
  const top = Math.max(...Object.values(tally)), lead = Object.keys(tally).filter(v => tally[v] === top);
  h += `<p class="seatsum"><strong>Across the rules:</strong> ${lead.length === 1 ? `${esc(lead[0])} (${top} of ${votes.length})` : `no majority; the seat names ${andList([...new Set(who.map(vid))].map(esc))}`} <span class="interptag">this tool's interpretation</span></p><p class="tiny muted">The tally is this tool's own device, not a classical rule. Each rule line below casts one vote, and the lines share their inputs (the same planets recur from line to line), so a high count shows overlap between the rules, not independent confirmation.</p>`;
  h += `<section class="devo"><p class="prayer">${who.map(id => esc(vid(id))).join(' · ')}</p><p class="small muted">${who.map(id => `${esc(ln(id))}: ${esc(vid(id))}${(MN().deity || {})[vid(id)] ? ', ' + esc(MN().deity[vid(id)]) : ''}`).join('<br>')}</p></section>` + tail;
  if (occ.length > 1) h += `<p class="small">More than one planet sits in the seat: the strongest leads (by dignity and degree), and the others colour her.</p>`;
  if (S.shakta) h += extendedReading(seat);
  h += `<p class="tiny">${S.shakta ? 'Shakta lens: the Mahavidya for each planet follows this page\'s Shakta table' : 'Classical lens: the deity of each graha follows Brihat Parashara Hora Shastra 3.18; the nodes take their navagraha puja adhidevatas'}: ${GRAHA.concat(['node_true', 'snode_true']).map(id => `${esc(ln(id))} ${esc(vid(id))}`).join(', ')}. The tally above counts these names by the same rules.</p>`;
  h += GUESS_S('ishta', `The atmakaraka is chosen from ${V5.karakas === '8' ? 'eight grahas, Rahu counted from the end of his sign' : 'the seven planets (Rahu left out)'}, as elsewhere on this page; the choice is under Jyotish, Upagrahas & karakas. ¶Headline and co-lords¶The headline reads only the grahas and the nodes; the Black Moon and the outer planets appear on their own line when switched on and never replace it. An empty seat falls to its sign lord. Co-lords are set to ${S.coLords === 'classical' ? 'classical lords only, so Scorpio goes to Mars and Aquarius to Saturn and the co-lord lines are not shown' : 'Jaimini'}. ¶Stronger co-lord¶Under Jaimini, Scorpio (Mars or Ketu) and Aquarius (Saturn or Rahu) take the stronger co-lord, judged first by the planets with each, then by how far each has travelled through its sign (the nodes counted backwards); the panel names the co-lord it passed over. ¶With Lilith¶With Lilith switched on (Jaimini setting only), a second judgement counts each co-lord's companions in the navamsha, the Black Moon among them (counted once, whichever versions are present), breaks a tie by distance through the rasi sign in the same way, and is shown on its own line. ¶Aspecting planets¶Many Jaimini readers take aspecting planets before the sign lord; this panel keeps the lord as the headline and shows aspects (Jaimini rasi drishti in the navamsha) on their own line. ¶5th house¶The 5th house (Parashari, the house of mantra and worship) is read in the rasi chart, whole sign from the lagna, with its lord when empty; Rahu and Ketu join these lines only when Include nodes is on. ¶Summary vote¶The summary counts one vote for each planet named on the rule lines shown (headline, Lilith-counted, aspecting, 5th house, atmakaraka), so each aspecting planet and each planet in the 5th house is one vote, and names the Mahavidya with the most votes when it leads alone; on a tie for the most it reports no majority and falls back to the seat\'s headline. ¶Black Moon devata¶Jyotish computes the Moon\'s apogee (the Black Moon) as the Moon\'s mandocca but gives it no devata; the Extended reading assigns one and is outside classical practice. It names an occupying point first, otherwise an aspecting one, never a lord, and skips points with no devata in the map; and is not counted in the summary.`);
  return box('Ishta-devata seat', h);
}
// sensitive stars: janma, lagna star, the Sarvatobhadra special stars, the atmakaraka's star, and any star holding a natal knot
function sensitiveNaks() {
  const m = {}, add = (i, why) => { (m[i] = m[i] || []).push(why); };
  specialNaks().forEach(x => add(x.i, x.k === 1 ? 'your birth star (Janma)' : x.k === 23 ? `your ${x.name.replace('Vainasika (', 'Vainasika star (the ').replace(')', ' from the Moon\'s ' + (V5.vainasika === '88' ? 'pada' : 'star') + ')')}` : `your ${x.name} star`));
  if (!tu()) add(E.nak(NAT.asc.sid).i, 'the lagna\'s star');
  const ak = atmaOf(); if (!atmaUnsure()) add(E.nak(NAT[ak].sid).i, `the soul planet's star (${nm(ak)})`);
  YL_PTS().forEach(id => { if (knotOff(NAT[id].sid)) add(E.nak(NAT[id].sid).i, `the knot holding your ${nm(id)}`); });
  return m;
}
const FLAG_BODIES = [['saturn', 'Saturn'], ['node_true', 'Rahu'], ['snode_true', 'Ketu']];
function currentFlags() {
  if (!CUR || !NAT.moon) return [];
  const sens = sensitiveNaks(), T = jyTransit();
  return FLAG_BODIES.map(([id, nmx]) => { const i = E.nak(T[id].sid).i; return sens[i] ? { id, name: nmx, nak: E.NAK[i], why: sens[i] } : null; }).filter(Boolean);
}
function flagScan() {
  const d0 = new Date(S.date.getFullYear(), S.date.getMonth(), S.date.getDate());
  return jyMemo('flags', d0.getTime() + '|' + S.yNodes + S.yLilith + S.yOuter + V5.vainasika + V5.karakas, () => {
    const sens = sensitiveNaks(), out = [], from = d0.getTime() - 365 * 864e5, to = d0.getTime() + 12 * E.YEAR * 864e5;
    const scan = (id, step, nameOf) => {
      const nk = t => E.nak(jySid(id, new Date(t))).i;
      // steps counted from a fixed point, so a crossing comes out the same to the millisecond whichever date the scan starts at
      let t = Math.floor(from / step) * step, prev = nk(t);
      while (t < to) {
        const t2 = t + step, n2 = nk(t2);
        if (n2 !== prev) {
          let lo = t, hi = t2; for (let k = 0; k < 18; k++) { const mid = (lo + hi) / 2; if (nk(mid) === prev) lo = mid; else hi = mid; }
          if (sens[n2]) out.push({ id, name: nameOf, date: new Date(hi), nak: E.NAK[n2], why: sens[n2], retro: ((n2 - prev + 27) % 27) > 13 });
          prev = n2;
        }
        t = t2;
      }
    };
    scan('saturn', 3 * 864e5, 'Saturn'); scan('node_true', 2 * 864e5, 'Rahu'); scan('snode_true', 2 * 864e5, 'Ketu');
    return out.sort((a, b) => a.date - b.date);
  });
}
// the line by the wheel is put away once it was read: the flag then marks Timing and its row there, and the line comes back when a flag changes
const flagKey = () => { try { return sysOn('yours', 'adv') ? currentFlags().map(x => x.name + ' ' + x.nak).join('|') : ''; } catch (e) { console.error(e); return ''; } };
const flagSeen = () => { const k = flagKey(); return !!k && inPlaces() && savedObject('flagSeen')[CUR.id] === k; };
const flagSet = () => store.set('flagSeen', { ...savedObject('flagSeen'), [CUR.id]: flagKey() });
const flagMark = () => '<span class="flagmark" role="img" aria-label="transit flag now" title="A transit flag is up now">⚑</span>';
function flagBanner() {
  if (flagSeen()) return '';
  if (!sysOn('yours', 'adv')) return '';
  // two or more reasons do not fit a phone's line, so it names the planets and See all gives the rest
  try { const f = currentFlags(); if (!f.length) return ''; const said = MOB() && f.length > 1 ? f.map(x => `<strong>${x.name}</strong>`).join(', ') : f.map(x => `<strong>${x.name}</strong> is in ${esc(x.nak)}, ${esc(x.why.join(' and '))}`).join('; ') + '.'; return `<div class="flagbar" role="status"><span class="g">⚑</span><span class="flagwords">${f.length} ${f.length === 1 ? 'flag' : 'flags'}: ${said}</span><button type="button" class="linkbtn small" data-tab="yours" data-ysubgo="flags"${MOB() ? ' aria-label="See all transit flags">See all' : '>See transit flags'}</button>${inPlaces() ? '<button type="button" class="linkbtn small" data-flagok>Got it</button>' : ''}</div>`; } catch (e) { console.error(e); return ''; }
}
function flagsPane() {
  const sens = sensitiveNaks(), cur = currentFlags(), all = flagScan(), now = S.date.getTime();
  let h = vainasikaChips() + `<p class="lead">Saturn and the nodes move slowly enough that the star they stand in colours months at a time. A flag goes up when one of them walks into a star that is tender for you.</p>`;
  h += cur.length ? `<div class="flagbar big"><span class="g">⚑</span> On ${fdate(S.date)}: ${cur.map(x => `<strong>${x.name}</strong> in ${esc(x.nak)}, ${esc(x.why.join(' and '))}`).join('; ')}.</div>` : `<p class="youhere">No flag on ${fdate(S.date)}: Saturn, Rahu and Ketu are outside your sensitive stars.</p>`;
  h += `<h4>Your sensitive stars</h4>` + table(['Star', lensHead('nak'), 'Why'], Object.keys(sens).sort((a, b) => a - b).map(i => tr([esc(E.NAK[i]), esc(lensDeity('nak', E.NAK[i])), esc(sens[i].join('; '))])));
  h += `<h4>Entries, a year back to twelve years ahead</h4>` + (all.length ? table(['Date', 'Planet', 'Enters', 'Why it matters'], all.map(x => tr([fromCell(x.date, 'flag'), `${x.name}${x.retro && x.id === 'saturn' ? ' ℞' : ''}`, esc(x.nak), esc(x.why.join('; '))], x.date.getTime() <= now && (all.find(y => y.id === x.id && y.date > x.date) || { date: new Date(8.64e15) }).date.getTime() > now ? NOW_ROW : ''))) : '<p class="muted small">No entries in this window.</p>');
  h += `<p class="tiny">℞: Saturn backing into the star while retrograde. ${S.node === 'mean' ? 'The mean node only moves backward, so Rahu and Ketu enter each star once.' : 'The true node wobbles, so Rahu and Ketu can step in and out of a star more than once near a boundary.'} The flag also shows under the wheel, or above the page when the wheel is put away, while it is up.</p>`;
  h += GUESS_S('flags', 'Sensitive stars are the birth star, the six Sarvatobhadra special stars (Vainasika taken as the 23rd star from the Moon\'s star, as in the Sarvatobhadra list; other teachings use the 22nd star, or the star holding the 88th pada from the Moon\'s pada), the lagna\'s star, the soul planet\'s star and any star holding a birth point in gandanta. ¶Nodes¶Rahu and Ketu use the ' + nodeWord() + ' node, as the rest of the page does.');
  return box('Transit flags', h);
}
function yoursPane(L) {
  const sub = subPick('yours', YL_SUBS, S.ysub);
  const nav = `<div class="subnav picker" role="group" aria-label="Your layer">${subsShown('yours', YL_SUBS).map(([k, v]) => `<button class="chip ${sub === k ? 'on' : ''}" data-ysub="${k}" aria-pressed="${sub === k}">${esc(v)}</button>`).join('')}</div>`;
  let body;
  try { body = sub === 'gates' ? gatesPane() : sub === 'bmclock' ? bmClockPane() : sub === 'chakras' ? bodyChakraPane() : sub === 'gana' ? ganaPane() : sub === 'knots' ? knotsPane() : sub === 'ishta' ? ishtaPane() : sub === 'eclipses' ? eclipsePane() : sub === 'qliph' ? qliphPane() : flagsPane(); }
  catch (e) { console.error(e); body = box('Something went wrong', `<p class="mono small">${esc(e.message)}</p>`); }
  return nav + withPlain(body, sub);
}

