// ---------- v6.9 Your layer: Inanna's descent through the seven gates (this tool's interpretation) ----------
const GATE_ITEMS = [['the shugurra, the crown of the steppe', 'head'], ['the small lapis lazuli beads', 'neck'], ['the twin egg-shaped beads', 'breast'], ['the pectoral called "Come, man, come!"', 'breast'], ['the golden ring', 'hand'], ['the lapis lazuli measuring rod and line', 'hand'], ['the pala garment, the robe of ladyship', 'body']];
const GATE_PLANETS = ['saturn', 'jupiter', 'mars', 'sun', 'venus', 'mercury', 'moon'];
function gateDignity(id, sg) {
  if (RULER[sg] === id) return 'own sign'; if (EXALT[id] === sg) return 'exalted';
  const det = RULER[(sg + 6) % 12] === id, fall = id in EXALT && (EXALT[id] + 6) % 12 === sg; return det && fall ? 'detriment and fall' : det ? 'detriment' : fall ? 'fall' : '';
}
function gatesPane() {
  const order = V5.gateOrder === 'ascent' ? GATE_PLANETS.slice().reverse() : GATE_PLANETS;
  const rows = GATE_ITEMS.map((it, k) => { const id = order[k], sg = Math.floor(NAT[id].trop / 30), dg = gateDignity(id, sg); return tr([`${k + 1}`, esc(it[0]), it[1], glyphHTML(id) + ' ' + esc(nm(id)), `${SIGNS[sg]}${tu() ? '' : `, ${ORD(NAT[id].placH)} house`}`, dg ? `<b>${dg}</b>` : '']); });
  const ic = tu() ? null : E.norm(NAT.mc.trop + 180), icS = ic == null ? null : Math.floor(ic / 30);
  let h = `<p class="lead">Inanna, Queen of Heaven, goes down to her sister Ereshkigal, Queen of the Great Below. At each of the seven gates of Ganzir one of her seven powers is taken from her; she arrives naked, is struck dead and hung on a hook, and is brought back after three days and nights. On the way up, the powers return in reverse order.</p>`;
  h += v5Chips('gateOrder', [['descent', 'Saturn at the first gate'], ['ascent', 'Moon at the first gate']], 'Planet order');
  h += table(['Gate', 'Power surrendered', 'Body', 'Planet (this tool\'s pairing)', 'Natal place', 'Dignity'], rows);
  if (ic != null) h += wsKV([['Ereshkigal\'s seat (this tool\'s pairing)', `the IC, the lowest point of the chart: ${posShort(ic)}, ruled by ${esc(nm(RULER[icS]))}`]]);
  return box('The seven gates: Inanna and Ereshkigal', `<p class="tiny"><b>This tool's interpretation.</b> The gates and their powers come from the Sumerian text; the pairing with planets and with the IC is not in any ancient source.</p>` + h + GUESS_S('gates', `Gates and the powers surrendered at each follow the Sumerian "Inanna's descent to the nether world" (ETCSL 1.4.1). The Akkadian "Descent of Ishtar" has a different list: crown, earrings, necklace, breast ornaments, girdle of birth-stones, bracelets and anklets, and the breechcloth. ¶Pairing and dignities¶The seven classical planets are paired with the gates in Chaldean order (${V5.gateOrder === 'ascent' ? 'reversed, Moon first' : 'Saturn first, Moon last'}), after the late-antique image of a descent through the planetary spheres; Ereshkigal is paired with the IC. Neither pairing is ancient Mesopotamian. Dignities are the traditional ones (own sign, exaltation, detriment, fall).`));
}
YL_SUBS.push(['gates', 'Seven gates']);
