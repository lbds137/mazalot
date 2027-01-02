// ---------- the rules of the planet states, the curses, the five birds and the past-life chapter, with nothing of the page in them, so that check/more.js can run them ----------
const SX = (() => {
  const G9 = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'node_true', 'snode_true'], S7 = G9.slice(0, 7), RA = 'node_true', KE = 'snode_true', MAL = ['sun', 'mars', 'saturn', RA, KE], m12 = x => ((x % 12) + 12) % 12;
  const LORD = ['mars', 'venus', 'mercury', 'moon', 'sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'saturn', 'jupiter'], EX = { sun: 0, moon: 1, mars: 9, mercury: 5, jupiter: 3, venus: 11, saturn: 6 }, ASP = { mars: [4, 7, 8], jupiter: [5, 7, 9], saturn: [3, 7, 10] };
  const FR = { sun: ['moon mars jupiter', 'venus saturn'], moon: ['sun mercury', ''], mars: ['sun moon jupiter', 'mercury'], mercury: ['sun venus', 'moon'], jupiter: ['sun moon mars', 'mercury venus'], venus: ['mercury saturn', 'sun moon'], saturn: ['mercury venus', 'sun moon mars'] };
  const rel = (a, b) => a === b ? 2 : !FR[a] || !FR[b] ? 0 : FR[a][0].split(' ').includes(b) ? 1 : FR[a][1].split(' ').includes(b) ? -1 : 0;
  // C is a chart: { L: { id: sidereal longitude }, lag: the rising sign, good: id => a natural benefic, elong, ghati }
  const ask = C => { const Z = g => Math.floor(C.L[g] / 30), H = g => m12(Z(g) - C.lag) + 1; return { Z, H, ld: h => LORD[(C.lag + h - 1) % 12], sees: (a, z) => (ASP[a] || [7]).includes(m12(z - Z(a)) + 1), deb: g => g in EX && (EX[g] + 6) % 12 === Z(g) }; };
  // ----- the states (Brihat Parashara Hora Shastra 45) -----
  const AGE = [['infant', 'gives a quarter'], ['youth', 'gives half'], ['adult', 'gives in full'], ['old', 'gives very little'], ['dead', 'gives nothing']];
  const DOING = ['lying down', 'sitting', 'hand on the eyes', 'shining', 'going', 'coming', 'in the assembly', 'arriving', 'eating', 'longing to dance', 'curious', 'asleep'];
  const doing = (star, planet, ninth, moon, ghati, lag) => (star * planet * ninth + moon + ghati + lag) % 12 || 12; // all counted from 1
  function states(C) {
    const { Z, H, sees, deb } = ask(C), nak = l => Math.floor(l / (40 / 3)) + 1;
    return G9.map((g, i) => {
      const z = Z(g), d = C.L[g] % 30, k0 = Math.floor(d / 6), host = LORD[z], mates = G9.filter(x => x !== g && Z(x) === z), seen = S7.filter(x => x !== g && sees(x, z)), node = i > 6, ex = EX[g] === z, own = host === g;
      const r = node ? null : own ? 3 : rel(g, host) + ([1, 2, 3, 9, 10, 11].includes(m12(Z(host) - z)) ? 1 : -1), foe = x => !node && rel(g, x) < 0, bad = seen.filter(x => MAL.includes(x)), good = seen.filter(C.good), harsh = mates.filter(x => MAL.includes(x) && x !== 'sun');
      const wake = node ? '' : ex || own ? 'awake' : deb(g) || r < 0 ? 'asleep' : 'dreaming';
      const mood = node ? [] : [ex ? 'blazing (exalted)' : { 3: 'at home (own sign)', 2: 'delighted (a great friend’s sign)', 1: 'peaceful (a friend’s sign)', 0: 'poor (a neutral sign)', '-1': 'suffering (an enemy’s sign)', '-2': 'suffering (a great enemy’s sign)' }[r]];
      if (harsh.length) mood.push('maimed (beside a malefic)'); if (MAL.includes(host) && !own && !ex) mood.push('wicked (in a malefic’s sign)'); if (mates.includes('sun')) mood.push('angry (beside the Sun)');
      const six = [H(g) === 5 && mates.some(x => MAL.includes(x)) && 'ashamed', ex && 'proud', !node && (r < 0 || mates.concat(seen).some(foe) || mates.includes('saturn')) && 'hungry', [3, 7, 11].includes(z) && seen.some(x => foe(x) || MAL.includes(x)) && !good.length && 'thirsty',
        !node && (r === 1 || r === 2 || mates.concat(seen).some(C.good) || mates.includes('jupiter')) && 'glad', mates.includes('sun') && (bad.length || harsh.length || seen.some(foe)) && 'shaken'].filter(Boolean);
      return { g, age: z % 2 ? 4 - k0 : k0, wake, mood, six, doing: C.ghati == null ? null : doing(nak(C.L[g]), i + 1, Math.floor(d * 0.3) + 1, nak(C.L.moon), C.ghati, C.lag + 1) };
    });
  }
  const DO_TXT = {
    sun: 'weak digestion, illness, trouble of the heart|poverty, lawsuits, a hard heart|happy, wise, rich, favoured|generous, rich, eloquent, strong|exile, misery, fear, a short temper|other men’s wives, slander, evil deeds|generous, virtuous, loves friends|enemies, fickle, thin, arrogant|pain in the joints, loss through women, headaches|honoured by the learned, knows poetry|happy, devoted to rites, feared|always drowsy, far exile, ruin',
    moon: 'honour, slow, lustful, money lost|illness, dull, poor, cruel, thieving|long illness, chatter, wickedness|fame, patronage, visits to shrines|waning: cruel, bad eyes; waxing: fearful|honour, bad feet, hidden sins, poverty|eminent, honoured, beautiful, virtuous||honour and family if waxing, not if waning|strong and musical if waxing, sinful if waning|kingship, wealth, love affairs|great with Jupiter; without him wealth goes to women',
    mars: 'wounds, itching, ulcers|strong, rich, eminent, but sinful and untruthful|poor if rising, else rules a city|virtue, honour; in the 5th children lost; with Rahu a fall|roaming, ulcers, quarrels with women, money falls|virtuous, jewels, destroys enemies, helps people|exalted: war and wealth; 5th or 9th: unlearned; 12th: childless|vice, illness, timid, bad company|strong: good food; weak: base and dishonoured|wealth from kings, gold, coral|curious, with friends and sons; exalted: honoured|short temper, foolish, poor, ill',
    mercury: 'rising: lame, red eyes; else lustful, wicked|rising: virtuous; with malefics poor|unlearned and friendless, yet honoured; 5th: daughters|charitable, learned, sees clearly, destroys evil|at court often, gains wealth|the same: at court, wealth|exalted: rich, devout, released|serves low men, gains, few children|loss by lawsuits, thin, fickle, loss in marriage|honour, scholarship; in a malefic’s sign brothels|skilled in music; 7th or 8th: courtesans; 9th: merit|no sleep, bad neck, lawsuits, dishonour',
    jupiter: 'strong, a whispering voice, fear of enemies|talkative, proud, trouble from rulers and enemies|illness, poverty, loves dance and pleasure|virtue, happiness, holy places; exalted: greatness|adventurous, friendly, learned, rich|followers, women, wealth that never leaves|speech, jewels, learning|vehicles, honours, children, learning|good food, horses, lasting wealth|honour, wealth, tantra, mastery of grammar|curious, rich, kind, sons, scholarly|foolish, poverty without cure, no merit',
    venus: 'bad teeth, anger, poverty, licence|jewels, gold, happiness, enemies destroyed|1st, 7th or 10th: loss through the eyes; else great houses|the bearing of a king, poetry, music|the mother dies early, parting, fear of enemies|great wealth, shrines, bad hands and feet|eminent at court, virtuous, rich|no wealth; enemies, family lost, illness|hunger, illness, fear; in Virgo rich|letters, music, affluence|like Indra, great in assembly, Lakshmi stays|serves others, blames, brave, wanders the earth',
    saturn: 'hunger, thirst, ill in childhood, wealth later|trouble from enemies, ulcers, punished by rulers|a charming wife, wealth, favour, many arts|virtuous, rich, wise, devoted to Shiva|rich, sons, takes enemies’ land, a scholar at court|like a donkey, no joy in marriage, wanders pitifully|jewels, gold, political sense, brilliance|illness, little favour|enjoys food, weak sight, a fickle mind|righteous, rich, a brave hero|lands, wealth, pleasure, poetry|rich, virtuous, brave, courtesans',
    node_true: 'misery; in Aries, Taurus, Gemini or Virgo wealth|ulcers, near to rulers, honour, no ease with money|bad eyes, fear of thieves and snakes, money falls|high rank, virtue, a chief, does well abroad|many children, scholarly, rich, honoured|troubled mind, lawsuits, ruin, cunning|||hunger, dull, timid, no joy in marriage|illness without cure, bad eyes, decline|no place of one’s own, others’ women, theft|a store of virtue, wife, children, proud, rich',
    snode_true: 'Aries, Taurus, Gemini or Virgo: wealth; else illness|ulcers, fear of enemies, wind illness, snakes, thieves|bad eyes, fear of the wicked, snakes and rulers|wealth, righteous, lives abroad, serves a king|many sons, rich, scholarly, charitable|illness, loss, hurt by bites, slander||a known sinner, lawsuits with kin, illness, enemies|hunger, poverty, illness, wandering|illness, a mark in the eye, insolent, plots evil|courtesans, loses his place, evil roads|wealth and grain, virtue, time for play'
  };
  const doText = (g, n) => DO_TXT[g].split('|')[n - 1];
  // ----- the curses of a past birth (Brihat Parashara Hora Shastra 83): [whose, verse, [[condition, met]], how it is undone]; a verse with ? is a doubtful reading -----
  const CURSE = {
    serpent: ['the serpent', 'the nagas worshipped by one’s own rite, a gold serpent consecrated, then cows, land, sesame and gold given (17 to 19)'], father: ['the father', 'the rite for the ancestors at Gaya, brahmins fed, or a maiden and a cow given (31 to 32)'], mother: ['the mother', 'given in verses 47 to 50, which were not read for this page'],
    brother: ['the brother', 'the stories of Vishnu heard, the Moon fast kept by the Kaveri, a pipal planted, ten cows and land given (62 to 63)'], uncle: ['the mother’s brother', 'an image of Vishnu set up; wells, ponds and tanks dug (69)'], brahmin: ['the brahmin', 'the Moon fast and three penances, a cow, five jewels with gold, brahmins fed (79 to 80)'], wife: ['the wife', 'a daughter given in marriage, or a gold Vishnu with Lakshmi, ten cows, a bed and clothes to a couple (93 to 94)'], ghost: ['the ghost', 'given after verse 101, which was not read for this page']
  };
  function curses(C) {
    const { Z, H: h, ld, sees, deb } = ask(C), J = 'jupiter', P = ld(5), A = ld(1), R = []; let who;
    const w = (a, b) => a !== b && Z(a) === Z(b), ill = g => [6, 8, 12].includes(h(g)), weak = g => ill(g) || deb(g), withBad = g => MAL.some(x => w(g, x)), seen = g => ['sun', 'mars', 'saturn'].some(x => x !== g && sees(x, Z(g))), full = n => MAL.some(x => h(x) === n), hem = n => full((n + 10) % 12 + 1) && full(n % 12 + 1);
    const d9L = g => LORD[Math.floor((C.L[g] * 9 % 360) / 30)], foeSign = g => LORD[Z(g)] !== g && rel(g, LORD[Z(g)]) < 0, all = (n, ...L) => L.every(x => h(x) === n), add = (v, ...q) => R.push({ who, v: v.replace('?', ''), doubt: v.includes('?'), q, met: q.filter(x => x[1]).length });
    who = 'serpent';
    add('9', ['Rahu in the 5th', h(RA) === 5], ['Mars looks at Rahu, or Rahu is in his sign', sees('mars', Z(RA)) || [0, 7].includes(Z(RA))]);
    add('10', ['the 5th lord with Rahu', w(P, RA)], ['Saturn in the 5th', h('saturn') === 5], ['the Moon with Saturn or looking at him', w('moon', 'saturn') || sees('moon', Z('saturn'))]);
    add('11', ['Jupiter with Rahu', w(J, RA)], ['the 5th lord weak', weak(P)], ['the 1st lord with Mars', w(A, 'mars')]);
    add('12', ['Jupiter with Mars', w(J, 'mars')], ['Rahu rising', h(RA) === 1], ['the 5th lord badly placed', ill(P)]);
    add('14', ['Mars rules the 5th', P === 'mars'], ['the 5th lord with Rahu', w(P, RA)]);
    add('15?', ['Sun, Saturn and Mars in the 5th', all(5, 'sun', 'saturn', 'mars')], ['the 5th and 1st lords weak', weak(P) && weak(A)]);
    add('16', ['the 1st lord with Rahu', w(A, RA)], ['the 5th lord with Mars', w(P, 'mars')]);
    add('16, its last clause?', ['Jupiter, giver of children, with Rahu', w(J, RA)]);
    who = 'father';
    add('20?', ['the Sun in the 5th', h('sun') === 5], ['fallen', deb('sun')], ['in a ninth of Saturn', d9L('sun') === 'saturn'], ['malefics on both sides', hem(5)]);
    add('21', ['the Sun rules the 5th', P === 'sun'], ['he is in a trine', [1, 5, 9].includes(h('sun'))], ['with a malefic', withBad('sun')], ['malefics on both sides', hem(h('sun'))], ['a malefic looks at him', seen('sun')]);
    add('22', ['Jupiter in Leo', Z(J) === 4], ['the 5th lord with the Sun', w(P, 'sun') || P === 'sun'], ['malefics in the 5th and 1st', full(5) && full(1)]);
    add('23', ['the 1st lord weak', weak(A)], ['he is in the 5th', h(A) === 5], ['the 5th lord with the Sun', w(P, 'sun') || P === 'sun'], ['malefics in the 5th and 1st', full(5) && full(1)]);
    add('24', ['the 9th lord in the 5th, or the 5th lord in the 10th', h(ld(9)) === 5 || h(P) === 10], ['a malefic in the 5th', full(5)], ['a malefic rising', full(1)]);
    add('26', ['the 9th lord badly placed', ill(ld(9))], ['Jupiter in a malefic’s sign', MAL.includes(LORD[Z(J)])], ['the 5th and 1st lords with malefics', withBad(P) && withBad(A)]);
    add('27?', ['Sun, Mars and Saturn in the 1st and 5th', ['sun', 'mars', 'saturn'].every(x => [1, 5].includes(h(x)))], ['Rahu in the 8th', h(RA) === 8], ['Jupiter in the 12th', h(J) === 12]);
    add('28', ['the Sun in the 8th', h('sun') === 8], ['Saturn in the 5th', h('saturn') === 5], ['the 5th lord with Rahu', w(P, RA)], ['a malefic rising', full(1)]);
    add('29', ['the 12th lord rising', h(ld(12)) === 1], ['the 8th lord in the 5th', h(ld(8)) === 5], ['the 9th lord in the 8th', h(ld(9)) === 8]);
    add('30', ['the 6th lord in the 5th', h(ld(6)) === 5], ['the 9th lord in the 6th', h(ld(9)) === 6], ['Jupiter with Rahu', w(J, RA)]);
    who = 'mother';
    add('34', ['the Moon rules the 5th', P === 'moon'], ['she is fallen, or between malefics', deb('moon') || hem(h('moon'))], ['a malefic in the 4th or 5th', full(4) || full(5)]);
    add('35', ['Saturn in the 11th', h('saturn') === 11], ['a malefic in the 4th', full(4)], ['a fallen Moon in the 5th', deb('moon') && h('moon') === 5]);
    add('36', ['the 5th lord badly placed', ill(P)], ['the 1st lord fallen', deb(A)], ['the Moon with a malefic', withBad('moon')]);
    add('37', ['the 5th lord in the 6th, 8th or 12th', ill(P)], ['the Moon in a malefic’s ninth', MAL.includes(d9L('moon'))], ['malefics in the 1st and 5th', full(1) && full(5)]);
    add('38', ['the Moon rules the 5th', P === 'moon'], ['with Saturn, Rahu and Mars', ['saturn', RA, 'mars'].every(x => w('moon', x))], ['in the 9th or 5th', [5, 9].includes(h('moon'))]);
    add('40?', ['the 1st and 5th lords in enemy signs', foeSign(A) && foeSign(P)], ['the 4th lord in the 8th', h(ld(4)) === 8], ['the 9th and 8th lords rising', h(ld(9)) === 1 && h(ld(8)) === 1]);
    add('41', ['the 6th and 8th lords rising', h(ld(6)) === 1 && h(ld(8)) === 1], ['the 4th lord in the 12th', h(ld(4)) === 12], ['the Moon and Jupiter in the 5th with a malefic', all(5, 'moon', J) && full(5)]);
    add('42?', ['the 1st house between malefics', hem(1)], ['a waning Moon in the 7th', C.elong > 180 && h('moon') === 7], ['Rahu and Saturn in the 4th and 5th', [[4, 5], [5, 4]].some(([a, b]) => h(RA) === a && h('saturn') === b)]);
    add('43', ['the 8th lord in the 5th', h(ld(8)) === 5], ['the 5th lord in the 8th', h(P) === 8], ['the Moon and the 4th lord badly placed', ill('moon') && ill(ld(4))]);
    add('44', ['Cancer rising', C.lag === 3], ['Mars and Rahu in it', all(1, 'mars', RA)], ['the Moon and Saturn in the 5th', all(5, 'moon', 'saturn')]);
    add('45', ['Mars rising, Rahu in the 5th', h('mars') === 1 && h(RA) === 5], ['the Sun in the 8th, Saturn in the 12th', h('sun') === 8 && h('saturn') === 12], ['the 4th and 1st lords badly placed', ill(ld(4)) && ill(A)]);
    add('46?', ['Jupiter, Mars and Rahu in the 8th', all(8, J, 'mars', RA)], ['Saturn and the Moon in the 5th', all(5, 'saturn', 'moon')]);
    who = 'brother';
    add('52', ['the 3rd lord in the 5th', h(ld(3)) === 5], ['with Mars and Rahu', w(ld(3), 'mars') && w(ld(3), RA)], ['the 1st and 5th lords in the 8th', h(A) === 8 && h(P) === 8]);
    add('53?', ['Mars rising', h('mars') === 1], ['Saturn in the 5th', h('saturn') === 5], ['the 3rd lord in the 9th', h(ld(3)) === 9], ['Jupiter in the 8th', h(J) === 8]);
    add('54?', ['a fallen Jupiter in the 3rd', deb(J) && h(J) === 3], ['Saturn in the 5th', h('saturn') === 5], ['the Moon and Mars in the 8th', all(8, 'moon', 'mars')]);
    add('55', ['the 1st lord in the 12th', h(A) === 12], ['Mars in the 5th', h('mars') === 5], ['the 5th lord in the 8th with a malefic', h(P) === 8 && withBad(P)]);
    add('56', ['the 1st house between malefics', hem(1)], ['the 5th house between malefics', hem(5)], ['the 1st and 5th lords badly placed', ill(A) && ill(P)]);
    add('58?', ['Mercury rules the 5th', P === 'mercury'], ['Saturn and Rahu in it', all(5, 'saturn', RA)], ['Mercury and Mars in the 12th', all(12, 'mercury', 'mars')]);
    add('59', ['the 1st lord in the 3rd', h(A) === 3], ['the 3rd lord in the 5th', h(ld(3)) === 5], ['a malefic in the 1st, 3rd or 5th', full(1) || full(3) || full(5)]);
    add('60?', ['the 3rd lord in the 8th', h(ld(3)) === 8], ['Jupiter in the 5th', h(J) === 5], ['with Rahu and Saturn, or seen by a malefic', (w(J, RA) && w(J, 'saturn')) || seen(J)]);
    add('61?', ['the 8th lord in the 5th', h(ld(8)) === 5], ['with the 3rd lord', w(ld(8), ld(3))], ['Mars and Saturn in the 8th', all(8, 'mars', 'saturn')]);
    who = 'uncle';
    add('65', ['Mercury and Jupiter in the 5th', all(5, 'mercury', J)], ['Mars and Rahu there too', all(5, 'mars', RA)], ['Saturn rising', h('saturn') === 1]);
    add('66', ['the 1st and 5th lords in the 5th', h(A) === 5 && h(P) === 5], ['with Mercury, Mars and Saturn', all(5, 'mercury', 'mars', 'saturn')]);
    who = 'brahmin';
    add('72', ['Rahu in a sign of Jupiter', [8, 11].includes(Z(RA))], ['Jupiter, Mars and Saturn in the 5th', all(5, J, 'mars', 'saturn')], ['the 9th lord in the 8th', h(ld(9)) === 8]);
    add('73', ['the 9th lord in the 5th', h(ld(9)) === 5], ['the 5th lord in the 8th', h(P) === 8], ['with Jupiter, Mars and Rahu', [J, 'mars', RA].every(x => P === x || w(P, x))]);
    add('74', ['the 9th lord fallen', deb(ld(9))], ['the 12th lord in the 5th', h(ld(12)) === 5], ['with Rahu', w(ld(12), RA)]);
    add('75', ['Jupiter fallen', deb(J)], ['Rahu in the 1st or 5th', [1, 5].includes(h(RA))], ['the 5th lord badly placed', ill(P)]);
    add('76', ['the 5th lord and Jupiter in the 8th with a malefic, or the 5th lord with Sun and Moon', (h(P) === 8 && h(J) === 8 && full(8)) || ['sun', 'moon'].every(x => P === x || w(P, x))]);
    add('77', ['Jupiter in a ninth of Saturn', d9L(J) === 'saturn'], ['with Saturn and Mars', w(J, 'saturn') && w(J, 'mars')], ['the 5th lord in the 12th', h(P) === 12]);
    add('78?', ['Saturn with a rising Jupiter', w(J, 'saturn') && h(J) === 1], ['Rahu in the 9th', h(RA) === 9]);
    who = 'wife';
    add('82?', ['the 7th lord in the 5th', h(ld(7)) === 5], ['his ninth is Saturn’s', d9L(ld(7)) === 'saturn'], ['the 5th lord in the 8th', h(P) === 8]);
    add('83', ['the 7th and 5th lords in the 8th', h(ld(7)) === 8 && h(P) === 8], ['Jupiter with a malefic', withBad(J)]);
    add('84', ['Venus in the 5th', h('venus') === 5], ['the 7th lord in the 8th', h(ld(7)) === 8], ['Jupiter with a malefic', withBad(J)]);
    add('85', ['a malefic in the 2nd', full(2)], ['the 7th lord in the 8th', h(ld(7)) === 8], ['a malefic in the 5th', full(5)]);
    add('86', ['Venus in the 9th', h('venus') === 9], ['the 7th lord in the 8th', h(ld(7)) === 8], ['malefics in the 1st and 5th', full(1) && full(5)]);
    add('87', ['Venus rules the 9th', ld(9) === 'venus'], ['the 5th lord in an enemy’s sign', foeSign(P)], ['Jupiter, the 1st and the 7th lord badly placed', ill(J) && ill(A) && ill(ld(7))]);
    add('88', ['Venus rules the 5th', P === 'venus'], ['Rahu and the Moon in it', all(5, RA, 'moon')], ['malefics in the 12th, 1st and 2nd', full(12) && full(1) && full(2)]);
    add('89', ['Saturn and Venus in the 7th', all(7, 'saturn', 'venus')], ['the 8th lord in the 5th with the Sun', h(ld(8)) === 5 && h('sun') === 5], ['Rahu rising', h(RA) === 1]);
    add('90', ['Mars in the 2nd, Jupiter in the 12th', h('mars') === 2 && h(J) === 12], ['Venus in the 5th', h('venus') === 5], ['with Saturn and Rahu', w('venus', 'saturn') && w('venus', RA)]);
    add('91', ['the 2nd and 7th lords in the 12th', h(ld(2)) === 12 && h(ld(7)) === 12], ['Mars in the 5th', h('mars') === 5], ['Saturn rising', h('saturn') === 1], ['Jupiter with a malefic', withBad(J)]);
    add('92', ['Rahu, Saturn and Mars in the 1st, 5th and 9th', h(RA) === 1 && h('saturn') === 5 && h('mars') === 9], ['the 5th and 7th lords in the 8th', h(P) === 8 && h(ld(7)) === 8]);
    who = 'ghost';
    add('97', ['Saturn and the Sun in the 5th', all(5, 'saturn', 'sun')], ['a waning Moon in the 7th', C.elong > 180 && h('moon') === 7], ['Rahu rising, Jupiter in the 12th', h(RA) === 1 && h(J) === 12]);
    add('98?', ['Saturn rules the 5th', P === 'saturn'], ['and is in the 8th', h('saturn') === 8], ['Mars rising', h('mars') === 1], ['Jupiter in the 8th', h(J) === 8]);
    add('99', ['a malefic rising', full(1)], ['the Sun in the 12th', h('sun') === 12], ['Saturn and Mercury in the 5th', all(5, 'saturn', 'mercury')], ['the 5th lord in the 8th', h(P) === 8]);
    add('100?', ['Rahu rising', h(RA) === 1], ['Saturn in the 5th', h('saturn') === 5], ['Jupiter in the 8th', h(J) === 8]);
    add('101?', ['Rahu rising', h(RA) === 1], ['the Moon with Venus, Jupiter and Saturn', ['venus', J, 'saturn'].every(x => w('moon', x))], ['the 1st lord in the 8th', h(A) === 8]);
    return R;
  }
  // ----- born on a junction: minutes from the moment f(time) passes a multiple of `every` degrees to the birth (minus: born before it), or null if none is within `span` minutes -----
  function junction(f, t, every, span) {
    const to = k => {
      const g = u => ((f(u) - k + 540) % 360 + 360) % 360 - 180; let a = t - span * 6e4, b = t + span * 6e4; if (g(a) * g(b) > 0) return null;
      for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (g(a) * g(m) > 0) a = m; else b = m; }
      return Math.abs(g(a)) > 1 ? null : { min: (t - a) / 6e4, at: k }; // near the poles the rising sign can jump over the place without passing it
    };
    // every multiple is tried and the nearest in time kept: near the poles the rising sign runs so fast that the nearest in degrees can be the wrong one. A knot crossed twice inside the window is still missed.
    const found = []; for (let k = 0; k < 360; k += every) { const x = to(k); if (x) found.push(x); }
    return found.sort((x, y) => Math.abs(x.min) - Math.abs(y.min))[0] || null;
  }
  // ----- the five birds. SEQ: what follows what, by [waning][night]; FIRST: what each bird does first, Sunday to Saturday -----
  const BIRD = ['Vulture', 'Owl', 'Crow', 'Cock', 'Peacock'], ACT = { R: 'ruling', E: 'eating', W: 'walking', S: 'sleeping', D: 'dying' }, SEQ = [['EWRSD', 'DWSER'], ['WEDSR', 'ESWDR']];
  const FIRST = [['EWRSD DEWRS EWRSD DEWRS SDEWR RSDEW WRSDE', 'DRESW WDRES DRESW WDRES SWDRE ESWDR RESWD'], ['WDRES SWDRE WDRES DRESW RESWD ESWDR SWDRE', 'ERDWS DWSER ERDWS SERDW WSERD RDWSE DWSER']];
  const birdOf = (star, waning) => { const i = [5, 11, 16, 21, 27].findIndex(x => star < x); return waning ? 4 - i : i; }; // star from 0
  const birdDay = (b, wd, waning, night) => { const q = SEQ[+waning][+night], s = q.indexOf(FIRST[+waning][+night].split(' ')[wd][b]); return [0, 1, 2, 3, 4].map(i => q[(s + i) % 5]); };
  // ----- the chapter of the Karma Vipaka Samhita for a quarter (1 to 4) of a star (from 0): four to a star, in order. Ashwini 1 has its story in 2 and atonement in 3 (indexed here as 3), Ashwini 2-4 are 4 to 6, 7 is the chapter on women, and the rest run from 8 -----
  const karmaChapter = (star, pada) => star ? 4 * (star + 1) + pada - 1 : pada + 2;
  return { AGE, DOING, doing, states, doText, CURSE, curses, junction, BIRD, ACT, birdOf, birdDay, karmaChapter };
})();
