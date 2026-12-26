// ---------- v1.3: the two named mansion rings (27 nakshatras, 28 lunar mansions) ----------
// Names after Nevae's mockup (GitHub issue 130). The English meanings are short glosses, not translations; the cards give more.
const NAK_DEV = ['अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा', 'पुनर्वसु', 'पुष्य', 'आश्लेषा', 'मघा', 'पूर्व फाल्गुनी', 'उत्तर फाल्गुनी', 'हस्त', 'चित्रा', 'स्वाती', 'विशाखा', 'अनुराधा', 'ज्येष्ठा', 'मूल', 'पूर्वाषाढा', 'उत्तराषाढा', 'श्रवण', 'धनिष्ठा', 'शतभिषा', 'पूर्व भाद्रपदा', 'उत्तर भाद्रपदा', 'रेवती'];
const NAK_GLOSS = ['The Horse Twins', 'The Bearer', 'The Cutters', 'The Red One', 'Deer\'s Head', 'The Moist One', 'Light Returns', 'The Nourisher', 'The Embrace', 'The Mighty', 'First Red Fig', 'Later Red Fig', 'The Hand', 'The Brilliant', 'The Independent', 'Forked Branch', 'After Radha', 'The Eldest', 'The Root', 'First Unbeaten', 'Later Unbeaten', 'Hearing', 'The Wealthiest', 'Hundred Healers', 'First Lucky Feet', 'Later Lucky Feet', 'The Wealthy'];
const MANS_GLOSS = ['The Two Signs', 'The Little Belly', 'The Many Ones', 'The Follower', 'The White Spot', 'The Brand', 'The Forearm', 'The Nose Tip', 'The Glance', 'The Forehead', 'The Mane', 'The Changer', 'The Howler', 'The Lofty One', 'The Covering', 'The Claws', 'The Crown', 'The Heart', 'The Raised Sting', 'The Ostriches', 'The Empty Place', 'Slayer\'s Luck', 'Swallower\'s Luck', 'Luck of Lucks', 'Luck of Tents', 'First Spout', 'Later Spout', 'Fish\'s Belly'];
// Radii of everything the Stars thread draws outside the zodiac (its rim is 350). H is half the picture's side, star names included.
const starRadii = alf => ({ nk0: 354, nk1: 406, kn0: 409, kn1: 415, m0: 419, m1: 471, c0: 474, c1: 490, rDot: alf ? 506 : 488, rLab: alf ? 534 : 512, H: alf ? 660 : 614 });
// The 28 ring counts its equal sections from 0° Aries of the tropical zodiac (the usual modern reading of Agrippa) or of the Lahiri sidereal one.
const mansSid = () => V5.mansFrame === 'sid';
// a place between the tropical zodiac and the one a ring is cut in ('sid' = Lahiri); uses a layer's own ayanamsa when given
const ringAy = L => L && L.ay != null ? L.ay : E.norm(NAT.asc.trop - NAT.asc.sid);
const frameToTrop = (frame, l, L) => E.norm(frame === 'sid' ? l + ringAy(L) : l), frameFromTrop = (frame, l, L) => E.norm(frame === 'sid' ? l - ringAy(L) : l);
const mansToTrop = (l, L) => frameToTrop(V5.mansFrame, l, L);
const mansFromTrop = (l, L) => frameFromTrop(V5.mansFrame, l, L);
const mansionOf = (trop, L) => Math.floor(mansFromTrop(trop, L) / (360 / 28));
// Width of a label in em: as the browser draws it at 14px (Inter's letters are relatively widest at small sizes), and never under the estimate, which also covers a font that has not loaded yet.
// Measured both ways a browser can set text. The ring labels are drawn with geometricPrecision, which does not round each letter's width; the boxes a browser without
// a Devanagari or Arabic font draws come out 5 to 13% wider that way, enough to leave their slices.
const LABEL_CV = document.createElement('canvas').getContext('2d');
let LABEL_FONT = '';
function labelEm(t, em) { if (!LABEL_FONT) LABEL_CV.font = LABEL_FONT = `600 14px ${getComputedStyle(document.documentElement).getPropertyValue('--sans') || 'sans-serif'}`; return Math.max(t.length * em, ...['auto', 'geometricPrecision'].map(way => { LABEL_CV.textRendering = way; return LABEL_CV.measureText(t).width / 14; })); }
// One slice's label, in three sizes of which app.css shows one by the drawn width of the wheel: .rn a number, .rm script and name, .rl all three lines.
// A line is [text, largest size, least letter width in em, distance from the ring's top edge, lang, mark]; a long one is made smaller until it fits its slice.
// A mark (the nakshatras' gana letter) stands before the text, or after the number. The numbers are in the mono font: its narrow M leaves room for both on a phone.
function ringLabel(X, Y, a, span, r0, r1, num, fill, mid, full, mark) {
  const up = Y(a, r1) < 360, rot = Math.atan2(Y(a, r1) - 360, X(a, r1) - 360) * 180 / Math.PI + (up ? 90 : -90);
  const text = (off, max, em, attr, body) => { // em: the width of the whole text
    const r = up ? r1 - off : r0 + off, size = Math.min(max, (span * Math.PI / 180 * r - 9) / em);
    return `<text transform="translate(${f1(X(a, r))} ${f1(Y(a, r))}) rotate(${f1(rot)})" font-size="${Math.floor(size * 10) / 10}"${attr}>${body}</text>`;
  };
  const line = ([t, max, em, off, lang, m]) => {
    const at = lang ? ` lang="${lang}"` : '';
    return m ? text(off, max, labelEm(`${m} · ${t}`, em), '', `<tspan class="rg">${esc(m)}</tspan> · <tspan${at}>${esc(t)}</tspan>`) : text(off, max, labelEm(t, em), at, esc(t));
  };
  const number = text(26, 42, String(num).length * .6 + (mark ? .8 : 0), ' font-family="var(--mono)"', esc(num) + (mark ? `<tspan class="rg" dx=".2em">${esc(mark)}</tspan>` : ''));
  return `<g class="rlab" text-rendering="geometricPrecision" fill="${fill}" font-family="var(--sans)" font-weight="600" text-anchor="middle" dominant-baseline="central" pointer-events="none"><g class="rn">${number}</g><g class="rm">${mid.map(line).join('')}</g><g class="rl">${full.map(line).join('')}</g></g>`;
}
function nakLabel(X, Y, i, a, r0, r1, fill) {
  const two = E.NAK[i].split(' '), g = ganaOf(i)[0]; // Purva and Uttara pairs: the name takes both lines of the middle size
  return ringLabel(X, Y, a, 40 / 3, r0, r1, i + 1, fill, two.length > 1 ? [[two[0], 18, .58, 15, '', g], [two[1], 18, .58, 38]] : [[NAK_DEV[i], 21, .5, 15, 'sa', g], [two[0], 18, .58, 38]], two.length > 1
    ? [[NAK_DEV[i], 10, .5, 10, 'sa'], [two[0], 12, .58, 21.4, '', g], [two[1], 12, .58, 31.2], [NAK_GLOSS[i], 9, .54, 42.1]] // four lines, inside the frame (.mhlo, 4.5 into the slice)
    : [[NAK_DEV[i], 15, .5, 10, 'sa', g], [E.NAK[i], 12.5, .58, 26], [NAK_GLOSS[i], 11, .54, 41]], g);
}
const mansLabel = (X, Y, i, a, r0, r1, fill) => ringLabel(X, Y, a, 360 / 28, r0, r1, i + 1, fill, [[MANAZIL_AR[i], 21, .5, 15, 'ar'], [MANSIONS[i], 18, .58, 38]], [[MANAZIL_AR[i], 15, .5, 10, 'ar'], [`${i + 1} · ${MANSIONS[i]}`, 12.5, .58, 26], [MANS_GLOSS[i], 11, .54, 41]]);
