// ---------- the Western tab: dates, dignities, condition, more timing, points, stars and the chart of a question ----------
const WX_SUBS = [], WX_PANE = {}, WX_SIMPLE = ['wxdates', 'wxdign', 'wxcond', 'wxmoon'];
const wxSubs = () => subsShown('western', WX_SUBS);
const wxSub = () => wxSubs().some(x => x[0] === V5.wxSub) ? V5.wxSub : 'wxdates';
const wxAdd = (k, label, fn) => { WX_SUBS.push([k, label]); WX_PANE[k] = fn; };
function westernPane(L) {
  if (!BIRTH) return '';
  const sub = wxSub(), nav = `<div class="subnav picker" role="group" aria-label="Western">${wxSubs().map(([k, v]) => `<button type="button" class="chip ${sub === k ? 'on' : ''}" data-v5="wxSub:${k}" aria-pressed="${sub === k}">${esc(v)}</button>`).join('')}</div>`;
  let body; try { body = WX_PANE[sub](L); } catch (e) { console.error(e); body = box('Something went wrong', `<p class="mono small">${esc(e.message)}</p>`); }
  return nav + withPlain(body, sub);
}
const wxZod = () => v5Chips('wxSid', [[false, 'Tropical'], [true, frameText('Sidereal (Lahiri)')]], 'Zodiac'), wxF = () => (V5.wxSid ? 'sid' : 'trop');
const wxEps = () => hyOblq(), wxDay = () => dayBirth(), wxOpt = () => ({ tri: V5.wxTri, bounds: V5.wxBounds }), wxP = f => Object.fromEntries(WC.G7.map(g => [g, NAT[g][f || 'trop']]));
const wxName = id => esc(proName(id)), wxAge = y => `${Math.floor(y)}`;
const wxDignChips = () => v5Chips('wxBounds', [['egyptian', 'Egyptian'], ['ptolemaic', 'Ptolemaic (Lilly)']], 'Bounds') + v5Chips('wxTri', [['dorothean', 'Dorothean'], ['lilly', 'Lilly']], 'Triplicity lords');
const WX_TOPIC = ['', 'Myself, my health or my ship', 'Money, or something lost', 'A brother, sister, letter or short trip', 'Home, land or a father', 'Children, pregnancy or pleasure', 'Illness, daily work or a small animal', 'A partner, a rival or the other person', 'Someone else\'s money, an inheritance or a fear', 'Study, faith, dreams or a long journey', 'Career, a position or a mother', 'Friends and hopes', 'Secrets, seclusion or a hidden enemy'];
const wxTopicSel = (id, L = WX_TOPIC) => `<p class="small"><label for="${id}">What it is about</label><br><select id="${id}" style="max-width:100%">${L.map((t, h) => h ? `<option value="${h}" ${+V5.wxQ === h ? 'selected' : ''}>${ord(h)} house: ${esc(t)}</option>` : '').join('')}</select></p>`;
document.addEventListener('change', ev => { if (!['wxtopic', 'prtopic'].includes(ev.target.id)) return; V5.wxQ = +ev.target.value; v5Save(); REFOCUS = KEEP = '#' + ev.target.id; render(); });
// longitude of a chart body at a time in milliseconds
const wxLon = (id, t, sid) => lonAt(ID_NAME[id], new Date(t), sid);
