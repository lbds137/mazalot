// ---------- Yoni: the animal of a nakshatra, and the yoni koota score between two Moons ----------
const YONI_ANIMALS = ['horse', 'elephant', 'sheep', 'serpent', 'dog', 'cat', 'rat', 'cow', 'buffalo', 'tiger', 'deer', 'monkey', 'mongoose', 'lion'];
// nakshatras of the male (m) and female (f) animal, by nakshatra index
const YONI_SEX = 'mmfmfffmmmfmffmmfmmmmfffmff';
// yoni koota points, rows and columns in YONI_ANIMALS order: 4 same, 3 friend, 2 neutral, 1 enemy, 0 sworn enemy
const YONI_KOOTA = [
  [4, 2, 2, 3, 2, 2, 2, 1, 0, 1, 3, 3, 2, 1], [2, 4, 3, 3, 2, 2, 2, 2, 3, 1, 2, 3, 2, 0], [2, 3, 4, 2, 1, 2, 1, 3, 3, 1, 2, 0, 3, 1],
  [3, 3, 2, 4, 2, 1, 1, 1, 1, 2, 2, 2, 0, 2], [2, 2, 1, 2, 4, 2, 1, 2, 2, 1, 0, 2, 1, 1], [2, 2, 2, 1, 2, 4, 0, 2, 2, 1, 3, 3, 2, 1],
  [2, 2, 1, 1, 1, 0, 4, 2, 2, 2, 2, 2, 1, 2], [1, 2, 3, 1, 2, 2, 2, 4, 3, 0, 3, 2, 2, 1], [0, 3, 3, 1, 2, 2, 2, 3, 4, 1, 2, 2, 2, 1],
  [1, 1, 1, 2, 1, 1, 2, 0, 1, 4, 1, 1, 2, 1], [3, 2, 2, 2, 0, 3, 2, 3, 2, 1, 4, 2, 2, 1], [3, 3, 0, 2, 2, 3, 2, 2, 2, 1, 2, 4, 3, 2],
  [2, 2, 3, 0, 1, 2, 1, 2, 2, 2, 2, 3, 4, 2], [1, 0, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 2, 4]
];
const YONI_WORD = ['sworn enemies', 'enemies', 'neutral', 'friends', 'the same animal'];
const yoniOf = sid => { const nk = E.nak(sid); return { nk, animal: YONI[nk.i], sex: YONI_SEX[nk.i] === 'm' ? 'male' : 'female' }; };
const yoniLine = sid => { const y = yoniOf(sid); return `${esc(cap(y.animal))} (${y.sex}), ${esc(y.nk.name)}`; };
function yoniKoota(sidA, sidB) {
  const a = yoniOf(sidA), b = yoniOf(sidB), pts = YONI_KOOTA[YONI_ANIMALS.indexOf(a.animal)][YONI_ANIMALS.indexOf(b.animal)];
  return { a, b, pts, word: YONI_WORD[pts] };
}
function yoniKootaBox(Aname, Bname, sidA, sidB) {
  const k = yoniKoota(sidA, sidB);
  const rel = pts => YONI_ANIMALS.map((x, j) => [x, YONI_KOOTA[YONI_ANIMALS.indexOf(k.a.animal)][j]]).filter(([, p]) => p === pts).map(([x]) => cap(x)).join(', ') || '—';
  let h = `<p class="lead">Moon yonis: ${Aname} <strong>${esc(cap(k.a.animal))}</strong> (${k.a.sex}, ${esc(k.a.nk.name)}) and ${Bname} <strong>${esc(cap(k.b.animal))}</strong> (${k.b.sex}, ${esc(k.b.nk.name)}): <strong>${k.pts} of 4</strong>, ${k.word}.</p>`;
  h += `<div class="kv"><div><b>Friends of the ${esc(k.a.animal)}</b><span>${rel(3)}</span></div><div><b>Neutral</b><span>${rel(2)}</span></div><div><b>Enemies</b><span>${rel(1)}</span></div><div><b>Sworn enemies</b><span>${rel(0)}</span></div></div>`;
  h += GUESS_S('yoni', 'Each nakshatra carries one of fourteen animals, male or female. ¶Scoring¶Yoni koota compares the two Moons\' animals on the standard 14-animal table: 4 for the same animal, 3 friends, 2 neutral, 1 enemies, 0 sworn enemies (horse and buffalo, elephant and lion, sheep and monkey, serpent and mongoose, dog and deer, cat and rat, cow and tiger). The male/female pairing is shown but not scored.');
  return box('Yoni koota (Moon to Moon)', h);
}
