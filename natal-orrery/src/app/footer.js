// ---------- the page footer: a few short lines, with the method notes folded away ----------
const FOOT_METHOD = [
  ['Positions', 'Astronomy Engine (Don Cross), computed live in this page from the birth data you entered.'],
  ['Lilith', 'Mean Lilith is the mean lunar apogee projected onto the ecliptic. True Lilith is osculating (typically within 4′ of Swiss Ephemeris, up to 11′, limited by the Moon model).'],
  ['Nodes and zodiac', () => `True or mean nodes, chosen under Positions. ${ayWord()} ayanamsa.`],
  ['Houses', () => ['whole', 'equal', 'porphyry', 'alcabitius', 'morinus'].includes(S.houses) ? `${houseWord()}, chosen under Positions.` : `${houseWord()}, or whole sign beyond the polar circles, where ${houseWord()} can be undefined.`],
  ['Varga deities', 'D12 and D20 deities from Brihat Parashara Hora Shastra. D32, and which Matrika rules each of its parts, are this page\'s own.'],
  ['Alfonsine stars', 'Fixed-star names, anatomical placements, temperaments and the 48 classical constellations follow the Ptolemaic / Tabulae Alfonsinae canon, mapped to accurate J2000 coordinates precessed to the birth epoch.']
];
let FOOT_OPEN = false; // every click redraws the page, so an opened fold is remembered here
const footLines = lines => lines.map(l => `<p>${l}</p>`).join('');
const FOOT_CREDIT = ['Place search: <a href="https://www.geonames.org/" rel="noopener">GeoNames</a> data (CC BY 4.0), stored inside this page.', SOURCE];
function chartFooter() {
  return `<footer>${footLines(['Your charts are saved in this browser only.', ...FOOT_CREDIT])}<details id="footmethod"${FOOT_OPEN ? ' open' : ''}><summary>How this chart is calculated</summary><dl>${FOOT_METHOD.map(([k, v]) => `<dt>${k}</dt><dd>${typeof v === 'function' ? v() : v}</dd>`).join('')}</dl></details></footer>`;
}
const formFooter = () => `<footer>${footLines(['Your charts are saved in this browser only.', 'You can also drop a chart file anywhere on this page.', ...FOOT_CREDIT])}</footer>`;
document.addEventListener('toggle', ev => { if (ev.target.id === 'footmethod') FOOT_OPEN = ev.target.open; }, true);
