// ---------- Overlays: the Advanced wheel extras, folded into one panel (S.ovOpen lives in S because every click rebuilds the page) ----------
// [is it on, can this chart show it]: the button's count. Shakta is left out: it is a lens for names, on by default, and draws nothing.
const OVERLAYS = [
  () => S.all, () => S.lots && !tu(), () => S.astWheel && AST_DATA && AST_KEYS.some(k => AST_DATA.bodies[k] && astWheelOn(k)), () => S.decans, () => S.profRing && !tu(), () => S.antiscia, () => S.cring, () => S.apsides, () => S.alfonsine,
  () => S.perigee, () => S.selena, () => S.waldemath, () => S.pnodes, () => S.galactic, () => S.galactic && S.supergal, () => S.syzygy
];
const ovChip = (id, on, label, title) => `<button type="button" class="chip ${on ? 'on' : ''}" id="${id}" aria-pressed="${!!on}" title="${esc(title)}">${label}</button>`;
const allChip = () => ovChip('allbtn', S.all, 'All points', 'Show interpolated and true Lilith and the ' + nodeOther() + ' nodes');
function overlaysBtn() {
  const n = OVERLAYS.filter(f => f()).length;
  return `<button type="button" class="chip fold" data-ovtoggle aria-expanded="${!!S.ovOpen}" aria-controls="ovpanel">Overlays: ${n} on ${S.ovOpen ? '\u25B4' : '\u25BE'}</button>`;
}
function overlaysPanel() {
  const row = (name, chips) => `<div class="ovrow" role="group" aria-label="${name}"><span class="lab">${name}</span>${chips}</div>`;
  const astNote = S.astWheel && AST_DATA && BIRTH && astOut(BIRTH.date) && !['pro', 'yours', 'jyotish'].includes(S.tab) ? `<span class="tiny muted" role="note" style="flex-basis:100%">${esc(astOutTxt())}</span>` : '';
  const points = allChip() + (tu() ? '' : ovChip('lotsbtn', S.lots, 'Lots', 'Show Hellenistic Lots (Fortune, Spirit, Eros, Necessity)'))
    + (AST_DATA ? ovChip('astbtn', S.astWheel, 'Asteroids', 'Show Chiron, Ceres, Pallas, Juno, Vesta, Pholus, 1181 Lilith, Kaali, Hekate and the dwarf planets on the natal wheel (needs the asteroid file)') : '') + dsChips() + astNote;
  const astRow = S.astWheel && AST_DATA ? row('Asteroids', astPickChipsHTML()) : '';
  const rings = ovChip('decbtn', S.decans, 'Decans', 'Show the 36 decans with their minor tarot cards around the zodiac')
    + (tu() ? '' : ovChip('profbtn', S.profRing, 'Profection', 'Show the annual profection ring: the sign of the year counted from the Ascendant, with its time lord circled'))
    + ovChip('antbtn', S.antiscia, 'Antiscia', 'Antiscia, contra-antiscia and declination: mirrored ticks on the tropical wheel and a table under Positions')
    + ovChip('apobtn', S.apsides, 'Apsides', 'Show planetary aphelia, Sun apogee (mandoccas), and the apsidal gravity skeleton')
    + ovChip('alfbtn', S.alfonsine, 'Alfonsine', 'Show Alfonsine Tables stars and 12 classical zodiacal constellations on the wheel') + cringCtl();
  // class "controls" as well: the Shakta press skips .controls when it looks for the names it changed
  return `<div id="ovpanel" class="controls ovpanel" role="region" aria-label="Overlays on the wheel">${row('Points', points)}${astRow}${row('Rings', rings)}${row('Names', shaktaChip())}</div>`;
}
