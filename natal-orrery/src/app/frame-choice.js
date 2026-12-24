// ---------- the ayanamsa and the house system, one choice each for the whole page ----------
const HOUSE_SYS = [['placidus', 'Placidus'], ['whole', 'Whole sign'], ['equal', 'Equal'], ['porphyry', 'Porphyry'], ['koch', 'Koch'], ['regiomontanus', 'Regiomontanus'], ['campanus', 'Campanus'], ['alcabitius', 'Alcabitius']];
S.ay = store.get('ay', 'lahiri'); if (!AYANAMSAS.some(a => a[0] === S.ay)) S.ay = 'lahiri';
S.houses = store.get('houses', 'placidus'); if (!HOUSE_SYS.some(h => h[0] === S.houses)) S.houses = 'placidus';
function ayWord() { return AYANAMSAS.find(a => a[0] === S.ay)[1]; }
function houseWord() { return HOUSE_SYS.find(h => h[0] === S.houses)[1]; }
function frameText(t) { return S.ay === 'lahiri' ? t : t.replace(/\(Lahiri\)|\bLahiri(?= (?:ayanamsa|sidereal)\b)/g, m => m.replace('Lahiri', ayWord())); } // the method notes and captions name the ayanamsa in use
const FRAME_DESC = { trop: LAYERS.tropical.desc, sid: LAYERS.sidereal.desc, tr: LAYERS.transits.desc };
function applyFrame() {
  E.setAyanamsa(S.ay === 'lahiri' ? null : AYANAMSAS.find(a => a[0] === S.ay)[2]); E.setHouses(S.houses);
  const hw = houseWord() === 'Placidus' ? 'Placidus' : houseWord().replace(/^(Whole|Equal)/, m => m.toLowerCase());
  LAYERS.tropical.desc = FRAME_DESC.trop.replace('Placidus', hw); LAYERS.transits.desc = FRAME_DESC.tr.replace('Placidus', hw); LAYERS.sidereal.desc = FRAME_DESC.sid.replace('Lahiri', ayWord());
}
function frameBox() {
  const chips = (attr, list, cur, label) => `<div class="subnav" role="group" aria-label="${label}"><span class="tiny muted rowlabel">${label}</span>${list.map(([v, n]) => `<button type="button" class="chip ${cur === v ? 'on' : ''}" data-frame="${attr}:${v}" aria-pressed="${cur === v}">${n}</button>`).join('')}</div>`;
  const ch = S.ay === 'lahiri' ? '' : v5Need(`Sidereal places on the whole page now use <b>${ayWord()}</b>. Dashas, nakshatras and divisional charts can differ from the Lahiri ones.`);
  return box('Zodiac and houses', chips('ay', AYANAMSAS.map(a => [a[0], a[1]]), S.ay, 'Ayanamsa') + ch + chips('houses', HOUSE_SYS, S.houses, 'Tropical houses') + `<p class="small">The ayanamsa sets where the sidereal zodiac starts. The house system divides the tropical chart; the sidereal chart and every Jyotish panel stay whole sign.</p>` + GUESS_S('frame', 'Both choices hold for the whole page and are saved in this browser, not in the chart file. The composite chart and the primary directions keep Placidus. Beyond the polar circles, where a system has no answer, whole sign is used and the caption says so.'));
}
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-frame]'); if (!b) return;
  const [k, v] = b.dataset.frame.split(':'); if (!['ay', 'houses'].includes(k) || S[k] === v) return;
  S[k] = v; store.set(k, v); applyFrame(); frameReset(); REFOCUS = KEEP = `[data-frame="${b.dataset.frame}"]`; render();
});
applyFrame();
