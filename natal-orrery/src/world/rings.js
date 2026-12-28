// ---------- v6: one cultural ring at a time around the 2D wheel ----------
// S.cring: '' (none) | 'xiu' | 'decans' | 'mulapin'. Advanced only (ADV_FLAGS). The Arabic manazil share the 28 ring of the Stars thread (app/mansion-rings.js).
const CRING_OPTS = [['', 'None'], ['xiu', 'Chinese Xiu'], ['decans', 'Egyptian decans'], ['mulapin', 'MUL.APIN paths']];
// before 1.3 the manazil were an outer ring of their own: a browser that had it on gets the named 28 ring, in the frame that ring had. In Simple mode the ring was hidden, so the Stars thread stays as it is
if (S_RAW.cring === 'manazil') { V5.mansFrame = V5.ringFrame; v5Save(); if (S.advanced) { S.threads.stars = true; store.set('threads', S.threads); } S.cring = ''; store.set('cring', ''); }
if (!CRING_OPTS.some(([k]) => k === S_RAW.cring)) S.cring = ''; // a saved ring this version does not have
// 28 manazil: transliterated name, stars, meaning of the name
const MANAZIL = [
  ['al-Sharatan', 'β, γ Arietis', 'the two marks'], ['al-Butain', 'ε, δ, ρ Arietis', 'the little belly'], ['al-Thurayya', 'the Pleiades', 'the many little ones'], ['al-Dabaran', 'Aldebaran (α Tauri)', 'the follower'],
  ['al-Haq\'a', 'λ, φ Orionis', 'the white spot'], ['al-Han\'a', 'γ, ξ Geminorum', 'the brand'], ['al-Dhira\'', 'Castor and Pollux (α, β Geminorum)', 'the forearm'], ['al-Nathra', 'Praesepe with γ, δ Cancri', 'the gap (the lion\'s nose)'],
  ['al-Tarf', 'κ Cancri, λ Leonis', 'the glance'], ['al-Jabha', 'ζ, γ, η, α Leonis', 'the forehead'], ['al-Zubra', 'δ, θ Leonis', 'the mane'], ['al-Sarfa', 'Denebola (β Leonis)', 'the changer (of the weather)'],
  ['al-\'Awwa', 'β, η, γ, δ, ε Virginis', 'the barker'], ['al-Simak', 'Spica (α Virginis)', 'the unarmed one'], ['al-Ghafr', 'ι, κ, λ Virginis', 'the covering'], ['al-Zubana', 'α, β Librae', 'the two claws'],
  ['al-Iklil', 'β, δ, π Scorpii', 'the crown'], ['al-Qalb', 'Antares (α Scorpii)', 'the heart'], ['al-Shawla', 'λ, υ Scorpii', 'the raised sting'], ['al-Na\'a\'im', 'γ, δ, ε, η, σ, φ, τ, ζ Sagittarii', 'the ostriches'],
  ['al-Balda', 'the starless patch above π Sagittarii', 'the town'], ['Sa\'d al-Dhabih', 'α, β Capricorni', 'luck of the slaughterer'], ['Sa\'d Bula\'', 'μ, ε, ν Aquarii', 'luck of the swallower'], ['Sa\'d al-Su\'ud', 'β, ξ Aquarii', 'luck of lucks'],
  ['Sa\'d al-Akhbiya', 'γ, ζ, η, π Aquarii', 'luck of the tents'], ['al-Fargh al-Muqaddam', 'α, β Pegasi', 'the fore spout'], ['al-Fargh al-Mu\'akhkhar', 'γ Pegasi, α Andromedae', 'the rear spout'], ['Batn al-Hut', 'β Andromedae and the fish\'s belly', 'the belly of the fish']
];
const MANAZIL_AR = ['الشرطان', 'البطين', 'الثريا', 'الدبران', 'الهقعة', 'الهنعة', 'الذراع', 'النثرة', 'الطرف', 'الجبهة', 'الزبرة', 'الصرفة', 'العواء', 'السماك', 'الغفر', 'الزبانى', 'الإكليل', 'القلب', 'الشولة', 'النعائم', 'البلدة', 'سعد الذابح', 'سعد بلع', 'سعد السعود', 'سعد الأخبية', 'الفرغ المقدم', 'الفرغ المؤخر', 'بطن الحوت'];
// one mansion index (0-27) shared by the Arabic manazil and Agrippa's mansions: both are equal 360/28 sections from 0° Aries, tropical or sidereal (mansFrame)
const mansLinkRows = i => [['Mansion', `${i + 1} of 28 (shared index)`], ['Arabic', `<span lang="ar" dir="rtl">${MANAZIL_AR[i]}</span> · ${esc(MANAZIL[i][0])}, “${esc(MANAZIL[i][2])}”`], ['Stars', esc(MANAZIL[i][1])], ['Agrippa (Latin)', `${esc(MANSIONS[i])}, ${esc(MANS_INFO[i][0])}`], ['Effect (Agrippa II.33)', esc(MANS_INFO[i][1])], ['Image (Agrippa II.46)', esc(MANS_INFO[i][2])], ['Picatrix I.4 favours', esc(PICATRIX_MANS[i][0])], ['Picatrix I.4 turned to', esc(PICATRIX_MANS[i][1])]];
// Vedic stars on the same index: the 28-star list with Abhijit as the 22nd (mansion index 21). The 27-star ring has no Abhijit slice.
const nakOfMans = i => i < 21 ? i : i === 21 ? -1 : i - 1;
const mansOfNak = n => n < 21 ? n : n + 1;
const nakSpan = n => `${posShort(n * 40 / 3)} to ${posShort((n + 1) * 40 / 3)} (sidereal, equal 13°20′)`;
const mansNakRows = i => { const n = nakOfMans(i); return [['Vedic star (nakshatra)', n < 0 ? 'Abhijit, the star that the list of 28 adds: the last quarter of Uttara Ashadha and the first fifteenth of Shravana (sidereal). It has no slice on the 27-star ring.' : `${esc(E.NAK[n])} (${n + 1} of 27; ${i + 1} of 28 with Abhijit) · ${nakSpan(n)} · <button type="button" class="linkbtn" data-naksel="${n}">Open on the nakshatra ring</button>`]]; };
const nakMansRows = (n, L) => { const i = mansOfNak(n); return [['Lunar mansion', `${i + 1} of 28 (the star list with Abhijit; this tool's pairing)`], ['Agrippa (Latin)', `<button type="button" class="linkbtn" data-mansag="${i}">${esc(MANSIONS[i])}</button> · ${mansSpan(i, L)}`], ['Arabic', `${esc(MANAZIL[i][0])} <span lang="ar" dir="rtl">${MANAZIL_AR[i]}</span> · ${esc(MANAZIL[i][1])}`]]; };
const NAKMANS_METHOD = () => GUESS_S('nakmans', 'The 27 nakshatras are paired with the 28 mansions by their place in the list: counted from Ashvini, the Vedic list of 28 stars puts Abhijit 22nd, between Uttara Ashadha and Shravana, so Ashvini to Uttara Ashadha share the index of the first 21 mansions and Shravana to Revati the index of the last six. ¶Sections and overlap¶The nakshatras are equal 13°20′ sections of the sidereal zodiac (Lahiri), the mansions equal 12°51′26″ sections of the tropical zodiac (or of the sidereal one, when that is chosen), so paired sections overlap but do not share boundaries. Pairings made by shared stars differ for some of the 28.');
const MANS_METHOD = () => GUESS_S('mans', `The Arabic manazil and Agrippa's mansions are taken as one system of 28 equal mansions of 12°51′26″ (360/28°), counted from 0° Aries of the ${mansSid() ? 'Lahiri sidereal' : 'tropical'} zodiac, with one shared index: Agrippa's list is the Latin form of the Arabic stations (Alnath = al-Sharatan, and so on).${mansSid() ? ' ¶Books and frame¶The books count from the head of Aries, often read as the tropical 0°, though Agrippa (II.33) says “of the eighth sphere”, that of the fixed stars; in the sidereal frame the sections move by the ayanamsa and the texts stay with their number.' : ''} ¶Ring words¶The English words on the ring are short glosses of the names.`);
// World → Manazil. The panel needs World at Advanced, so a link to it raises that system first, as Find does.
function openManazil() { sysNeed('world', 'adv'); S.tab = 'world'; WSUB = 'manazil'; store.set('wsub', WSUB); persist(); render(); }
const inAdvanced = () => sysOn('world', 'adv') ? '' : ' (sets World to Advanced)';
document.addEventListener('click', ev => {
  const a = ev.target.closest && ev.target.closest('[data-mansrow],[data-mansag],[data-naksel]'); if (!a) return; ev.preventDefault();
  if (a.dataset.mansag != null) { S.threads.stars = true; S.sel = { kind: 'mans', i: +a.dataset.mansag }; S.tab = 'inspect'; persist(); render(); return; }
  if (a.dataset.naksel != null) { S.threads.stars = true; S.sel = { kind: 'nak', i: +a.dataset.naksel }; S.tab = 'inspect'; persist(); render(); return; }
  const n = +a.dataset.mansrow; openManazil();
  const row = document.getElementById('mans-row-' + (n + 1)); if (row) { row.hidden = false; const none = document.getElementById('cutnone-mans'); if (none) none.hidden = true; row.scrollIntoView({ block: 'center' }); row.classList.add('flash'); row.querySelector('button,a') && row.querySelector('button,a').focus({ preventScroll: true }); setTimeout(() => row.classList.remove('flash'), 1800); }
});
const mansSpan = (i, L) => { const a = mansToTrop(i * 360 / 28, L), at = l => `${posShort(l)} to ${posShort(E.norm(l + 360 / 28))}`; return mansSid() ? `${at(i * 360 / 28)} (${ayWord()} sidereal), which is ${at(a)} (tropical)` : `${at(a)} (tropical)`; };
const mansFrameChips = () => v5Chips('mansFrame', [['trop', 'Tropical'], ['sid', 'Sidereal']], '28 mansions counted in');
const mansRingBtn = () => { const on = !!S.threads.stars; return `<p><button type="button" class="chip ${on ? 'on' : ''}" data-mansring aria-pressed="${on}">${on ? 'Shown on the wheel with the Stars thread (hide)' : 'Show on the wheel (turns on the Stars thread)'}</button></p>`; };
document.addEventListener('click', ev => { if (!(ev.target.closest && ev.target.closest('[data-mansring]'))) return; S.threads.stars = !S.threads.stars; persist(); REFOCUS = KEEP = '[data-mansring]'; render(); });
const mansNoteHTML = L => S.threads.stars && starsFrame(L) ? `<div class="mansnote"><p class="tiny muted">Inner ring: the 27 Vedic nakshatras (equal 13°20′, ${ayWord()} sidereal; Abhijit has no slice). Outer ring: the 28 lunar mansions, with their Arabic and Latin names (equal 12°51′26″). Where the wheel is small the slices show numbers: zoom in with + to read the names. Hover or focus a slice to link it to its counterpart; Escape clears.</p><p class="tiny muted">The letter on each nakshatra is its gana (host): <b>D</b> Deva, the gods; <b>M</b> Manushya, humankind; <b>R</b> Rakshasa, the demon clan.</p>${mansFrameChips()}<p><button type="button" class="linkbtn" data-starstations>The stars of the stations, and how the sidereal sky is kept${inAdvanced()}</button></p></div>` : '';
// hover / focus link between the two mansion rings
function mansLink(i) {
  mansUnlink(); const svg = document.querySelector('.wheelwrap svg[role="img"]'); if (!svg) return;
  const els = [...svg.querySelectorAll(`[data-mansidx="${i}"]`)]; // a slice with no counterpart is still marked, so that focus shows
  const draw = (cls, d) => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('class', cls); p.setAttribute('d', d); svg.appendChild(p); };
  els.forEach(e => { e.classList.add('mhl'); draw('mhlo under', e.getAttribute('d')); draw('mhlo', e.getAttribute('d')); }); // light on dark (or dark on light), so it shows on a slice of any colour
  if (els.length < 2) return; // the link runs in the gap between the two rings, so it crosses no name
  const G = starRadii(S.alfonsine), r = (G.nk1 + G.m0) / 2, [a, b] = els.map(e => Math.atan2(e.dataset.my - 360, e.dataset.mx - 360)), at = (t, q) => `${f1(360 + q * Math.cos(t))} ${f1(360 + q * Math.sin(t))}`;
  const nak = els[0].dataset.ring.startsWith('nak'), cw = Math.sin(b - a) > 0 ? 1 : 0, d = `M${at(a, nak ? G.nk1 : G.m0)} L${at(a, r)} A${r} ${r} 0 0 ${cw} ${at(b, r)} L${at(b, nak ? G.m0 : G.nk1)}`;
  draw('mconn under', d); draw('mconn', d);
}
function mansUnlink() { document.querySelectorAll('.mhl').forEach(e => e.classList.remove('mhl')); document.querySelectorAll('.mconn,.mhlo').forEach(e => e.remove()); }
const mansTarget = ev => ev.target.closest && ev.target.closest('[data-mansidx]');
document.addEventListener('pointerover', ev => { const t = mansTarget(ev); if (t) mansLink(t.dataset.mansidx); });
document.addEventListener('pointerout', ev => { const t = mansTarget(ev); if (t && !(ev.relatedTarget && ev.relatedTarget.closest && ev.relatedTarget.closest(`[data-mansidx="${t.dataset.mansidx}"]`))) mansUnlink(); });
document.addEventListener('focusin', ev => { const t = mansTarget(ev); if (t) mansLink(t.dataset.mansidx); });
document.addEventListener('focusout', ev => { if (mansTarget(ev)) mansUnlink(); });
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && document.querySelector('.mhl')) { mansUnlink(); if (document.activeElement && document.activeElement.blur && mansTarget({ target: document.activeElement })) document.activeElement.blur(); } });
// 36 decans: Egyptian name (Budge's transliteration of the Ptolemaic list) and Greco-Egyptian name
const EG_DECANS = [['Khent-kheru', 'Chontare'], ['Qet', 'Chontachre'], ['Sasaqet', 'Siket'], ['Art', 'Chau'], ['Khau', 'Arat'], ['Remen-heru-an-Sah', 'Remenhare'], ['Mestcher-Sah', 'Thosalk'], ['Remen-kher-Sah', 'Ouaret'], ['A-Sah', 'Phouhor'], ['Septet', 'Sopdet (Sothis)'], ['Tepa-Kenmut', 'Seta'], ['Kenmut', 'Knum'],
  ['Kher-khept-Kenmut', 'Charknum'], ['Ha-tchat', 'Hatet'], ['Pehui-tchat', 'Phoutet'], ['Themat-hert', 'Tom'], ['Themat-khert', 'Ouestebikot'], ['Ustha', 'Aposot'], ['Bekatha', 'Sobchos'], ['Tepa-khentet', 'Tpachont'], ['Khentet-hert', 'Chontare'], ['Khentet-khert', 'Spt-chne'], ['Themes-en-khentet', 'Sesme'], ['Sapt-khennu', 'Sisesme'],
  ['Her-ab-uaa', 'Hreoua'], ['Shesmu', 'Sesme'], ['Kenmu', 'Konime'], ['Semtet', 'Smat'], ['Tepa-semt', 'Srat'], ['Sert', 'Sisrat'], ['Sasa-sert', 'Tpachu'], ['Kher-khept-sert', 'Chu'], ['Khukhu', 'Tpabiu'], ['Baba', 'Biu'], ['Khent-heru', 'Chontahre'], ['Her-ab-khentu', 'Tpibiu']];
// 28 Xiu: hanzi, pinyin, English, determinative star, Hipparcos number, J2000 RA°, Dec°, proper motion (mas/yr, RA·cosδ and Dec)
const XIU = [
  ['角', 'Jiao', 'Horn', 'α Vir (Spica)', 65474, 201.29825, -11.16132, -42.5, -31.7], ['亢', 'Kang', 'Neck', 'κ Vir', 69427, 213.22393, -10.27370, 8.0, 140.8], ['氐', 'Di', 'Root', 'α² Lib', 72622, 222.71965, -16.04178, -105.7, -69.0], ['房', 'Fang', 'Room', 'π Sco', 78265, 239.71298, -26.11410, -12.0, -25.7],
  ['心', 'Xin', 'Heart', 'σ Sco', 80112, 245.29715, -25.59280, -10.0, -18.0], ['尾', 'Wei', 'Tail', 'μ¹ Sco', 82514, 252.96764, -38.04738, -8.8, -21.6], ['箕', 'Ji', 'Winnowing Basket', 'γ² Sgr', 88635, 271.45204, -30.42409, -55.8, -181.5],
  ['斗', 'Dou', 'Dipper', 'φ Sgr', 92041, 281.41410, -26.99078, 51.1, 0.5], ['牛', 'Niu', 'Ox', 'β Cap', 100345, 305.25280, -14.78137, 48.4, 14.0], ['女', 'Nü', 'Girl', 'ε Aqr', 102618, 311.91897, -9.49578, 31.9, -35.3], ['虚', 'Xu', 'Emptiness', 'β Aqr', 106278, 322.88973, -5.57117, 22.8, -6.7],
  ['危', 'Wei', 'Rooftop', 'α Aqr', 109074, 331.44599, -0.31985, 17.9, -9.9], ['室', 'Shi', 'Encampment', 'α Peg', 113963, 346.19022, 15.20526, 61.1, -42.6], ['壁', 'Bi', 'Wall', 'γ Peg', 1067, 3.30897, 15.18360, 4.7, -8.2], ['奎', 'Kui', 'Legs', 'η And', 4463, 14.30167, 23.41765, -43.7, -46.1],
  ['娄', 'Lou', 'Bond', 'β Ari', 8903, 28.66002, 20.80804, 96.3, -108.8], ['胃', 'Wei', 'Stomach', '35 Ari', 12719, 40.86297, 27.70715, 3.5, -10.0], ['昴', 'Mao', 'Hairy Head', '17 Tau (Electra)', 17499, 56.21890, 24.11334, 21.6, -44.9], ['毕', 'Bi', 'Net', 'ε Tau', 20889, 67.15414, 19.18043, 107.2, -36.8],
  ['觜', 'Zi', 'Turtle Beak', 'λ Ori', 26207, 83.78449, 9.93416, -1.0, -1.9], ['参', 'Shen', 'Three Stars', 'δ Ori', 25930, 83.00168, -0.29909, 1.7, 0.6], ['井', 'Jing', 'Well', 'μ Gem', 30343, 95.74009, 22.51359, 56.8, -108.8], ['鬼', 'Gui', 'Ghost', 'θ Cnc', 41822, 127.89888, 18.09442, -60.0, -56.5],
  ['柳', 'Liu', 'Willow', 'δ Hya', 42313, 129.41403, 5.70378, -70.3, -7.0], ['星', 'Xing', 'Star', 'α Hya', 46390, 141.89685, -8.65860, -14.5, 33.2], ['张', 'Zhang', 'Extended Net', 'υ¹ Hya', 48356, 147.86955, -14.84660, 18.7, -21.9], ['翼', 'Yi', 'Wings', 'α Crt', 53740, 164.94366, -18.29878, -462.4, 129.1], ['轸', 'Zhen', 'Chariot', 'γ Crv', 59803, 183.95155, -17.54193, -159.6, 22.3]];
const XIU_PALACE = i => ['Azure Dragon of the East', 'Black Tortoise of the North', 'White Tiger of the West', 'Vermilion Bird of the South'][Math.floor(i / 7)];
const wOblq = d => 23.4392911 - 0.0130042 * ((d.getTime() / 864e5 + 2440587.5 - 2451545) / 36525);
// right ascension of date (degrees) of a J2000 star, proper motion applied
function xiuStarRA(x, d) {
  const A = E.A, yrs = (d.getTime() / 864e5 + 2440587.5 - 2451545) / 365.25, r = Math.PI / 180;
  const dec = x[6] + x[8] * yrs / 3.6e6, ra = x[5] + x[7] * yrs / 3.6e6 / Math.cos(x[6] * r);
  const t = A.MakeTime(d), v = new A.Vector(Math.cos(dec * r) * Math.cos(ra * r), Math.cos(dec * r) * Math.sin(ra * r), Math.sin(dec * r), t);
  const w = A.RotateVector(A.Rotation_EQJ_EQD(t), v);
  return E.norm(Math.atan2(w.y, w.x) / r);
}
const raToEcl = (ra, d) => { const r = Math.PI / 180; return E.norm(Math.atan2(Math.sin(ra * r), Math.cos(ra * r) * Math.cos(wOblq(d) * r)) / r); };
const eclToRA = (lon, lat, d) => { const r = Math.PI / 180, e = wOblq(d) * r, l = lon * r, b = (lat || 0) * r; return E.norm(Math.atan2(Math.sin(l) * Math.cos(e) - Math.tan(b) * Math.sin(e), Math.cos(l)) / r); };
const eclToDec = (lon, lat, d) => { const r = Math.PI / 180, e = wOblq(d) * r, l = lon * r, b = (lat || 0) * r; return Math.asin(Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin(l)) / r; };
// Xiu edges for a date: each lodge runs from its determinative star's RA to the next star's RA, sorted by RA of date
function xiuEdges(d) {
  const key = 'xiu' + Math.round(d.getTime() / 864e5 / 30);
  if (!xiuEdges.c) xiuEdges.c = {}; if (xiuEdges.c[key]) return xiuEdges.c[key];
  const st = XIU.map((x, i) => ({ i, ra: xiuStarRA(x, d) }));
  const ord = st.slice().sort((a, b) => a.ra - b.ra);
  const out = ord.map((p, k) => { const n = ord[(k + 1) % ord.length]; return { i: p.i, ra0: p.ra, ra1: n.ra, width: E.norm(n.ra - p.ra), l0: raToEcl(p.ra, d), l1: raToEcl(n.ra, d) }; });
  return (xiuEdges.c[key] = out);
}
const xiuOfRA = (ra, d) => xiuEdges(d).find(x => E.norm(ra - x.ra0) < x.width);
// MUL.APIN paths: Enlil north of +17° declination, Anu between, Ea south of -17°
const MULAPIN_DEC = 17;
const mulPathOfDec = dec => dec > MULAPIN_DEC ? 'Enlil' : dec < -MULAPIN_DEC ? 'Ea' : 'Anu';
const MUL_COL = { Enlil: 'var(--gold)', Anu: 'var(--blue)', Ea: 'var(--teal)' };
function mulEdges(d) { const r = Math.PI / 180, l1 = Math.asin(Math.sin(MULAPIN_DEC * r) / Math.sin(wOblq(d) * r)) / r; return [['Anu', -l1, l1], ['Enlil', l1, 180 - l1], ['Anu', 180 - l1, 180 + l1], ['Ea', 180 + l1, 360 - l1]]; }
// tropical longitude of a point on the chosen ring, and back (frameToTrop is in app/mansion-rings.js)
const ringToTrop = (l, L) => frameToTrop(V5.ringFrame, l, L);
const ringFromTrop = (l, L) => frameFromTrop(V5.ringFrame, l, L);
// segments in tropical longitude: { i, a0, a1, short, title }
function cringSegs(kind, d, L) {
  if (kind === 'decans') return EG_DECANS.map((x, i) => ({ i, a0: ringToTrop(i * 10, L), a1: ringToTrop(i * 10, L) + 10, short: x[1].split(' ')[0], title: `${SIGNS[Math.floor(i / 3)]} ${['I', 'II', 'III'][i % 3]}: ${x[0]} (${x[1]})` }));
  if (kind === 'xiu') return xiuEdges(d).map(x => ({ i: x.i, a0: x.l0, a1: x.l0 + E.norm(x.l1 - x.l0), short: XIU[x.i][0], sub: XIU[x.i][1], title: `${x.i + 1}. ${XIU[x.i][0]} ${XIU[x.i][1]}, ${XIU[x.i][2]} · ${x.width.toFixed(1)}° of right ascension from ${XIU[x.i][3]}` }));
  if (kind === 'mulapin') return mulEdges(d).map((m, i) => ({ i, a0: E.norm(m[1]), a1: E.norm(m[1]) + (m[2] - m[1]), short: `Path of ${m[0]}`, path: m[0], title: `Path of ${m[0]}: ecliptic ${m[0] === 'Enlil' ? 'north of' : m[0] === 'Ea' ? 'south of' : 'within'} ${m[0] === 'Anu' ? '±' : m[0] === 'Ea' ? '-' : '+'}${MULAPIN_DEC}° declination` }));
  return [];
}
function cringFill(kind, s, k) {
  if (kind === 'mulapin') return `color-mix(in srgb, ${MUL_COL[s.path]} 30%, var(--panel2))`;
  if (kind === 'xiu') return `color-mix(in srgb, ${['var(--blue)', 'var(--violet)', 'var(--muted)', 'var(--rose)'][Math.floor(s.i / 7)]} ${k % 2 ? 22 : 34}%, var(--panel2))`;
  return k % 2 ? 'var(--panel2)' : 'color-mix(in srgb, var(--gold) 12%, var(--panel2))';
}
// geometry used by wheelSVG: returns { r0, r1, H } or null
function cringGeom(L, STW) {
  if (!S.cring || !starsFrame(L) || !BIRTH) return null;
  const r0 = STW ? starRadii(S.alfonsine).H + 7 : 360, r1 = r0 + 26;
  return { r0, r1, H: r1 + 18 };
}
// the date the ring and its card are both drawn for: the birth's, or in a joint layer the Davison or midpoint date
function cringDate(L) { return L && isComposite(L) ? new Date((BIRTH.date.getTime() + L.partner.date.getTime()) / 2) : BIRTH.date; }
function cringSVG(L, X, Y, G) {
  const fr = starsFrame(L), segs = cringSegs(S.cring, cringDate(L), L), on = S.sel && S.sel.kind === 'cr';
  let s = '<g>';
  segs.forEach((sg, k) => {
    const w = sg.a1 - sg.a0, a0 = fr(sg.a0), a1 = a0 + w, mid = a0 + w / 2, sel = on && S.sel.i === sg.i;
    s += `<path data-ring="cr:${sg.i}" role="button" tabindex="0" style="cursor:pointer" d="${sector(X, Y, a0, a1, G.r0, G.r1)}" fill="${cringFill(S.cring, sg, k)}" stroke="${sel ? 'var(--text)' : 'var(--line2)'}" stroke-width="${sel ? 2 : .6}"><title>${esc(sg.title)}</title></path>`;
    const arc = w * Math.PI / 180 * (G.r0 + 13), txt = S.cring === 'mulapin' ? sg.short : sg.short;
    const fs = S.cring === 'xiu' ? 12 : S.cring === 'mulapin' ? 10 : 8;
    if (arc > (S.cring === 'xiu' ? 13 : txt.length * fs * .55)) s += `<text x="${f1(X(mid, (G.r0 + G.r1) / 2))}" y="${f1(Y(mid, (G.r0 + G.r1) / 2))}" fill="var(--text)" font-size="${fs}" font-family="${S.cring === 'xiu' ? 'var(--sans)' : 'var(--mono)'}" text-anchor="middle" dominant-baseline="central" pointer-events="none">${esc(txt)}</text>`;
  });
  return s + '</g>';
}
// which ring segment a tropical longitude (or a point) falls in
function cringIndexOf(kind, trop, d, lat, L) {
  if (kind === 'xiu') { const x = xiuOfRA(eclToRA(trop, lat, d), d); return x ? x.i : -1; }
  if (kind === 'mulapin') return mulPathOfDec(eclToDec(trop, lat, d));
  if (kind === 'decans') return Math.floor(ringFromTrop(trop, L) / 10);
  return -1;
}
const CR_IDS = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'node_true', 'lilith_mean', 'asc', 'mc'];
const crIds = () => CR_IDS.filter(id => NAT[id] && !(tu() && ['asc', 'mc'].includes(id)));
const CR_BODY = { sun: 'Sun', moon: 'Moon', mercury: 'Mercury', venus: 'Venus', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune', pluto: 'Pluto' };
// ecliptic latitude at birth (planets only; nodes, Lilith and angles lie on the ecliptic here)
const crLat = id => CR_BODY[id] && id !== 'sun' ? jyMemo('crlat', id, () => E.bodyEcl(CR_BODY[id], BIRTH.date).lat) : 0;
// the same at a Davison date (a composite's midpoints lie on the ecliptic)
const dvLat = (id, d) => CR_BODY[id] && id !== 'sun' ? jyMemo('crlat-dv', [id, +d].join('|'), () => E.bodyEcl(CR_BODY[id], d).lat) : 0;
function cringCard(i, L) {
  const comp = L && isComposite(L), kind = S.cring;
  const d = cringDate(L);
  const kv = rows => `<div class="tw"><table><tbody>${rows.map(r => `<tr><td class="muted">${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</tbody></table></div>`;
  const seg = cringSegs(kind, d, L).find(x => x.i === i); if (!seg) return '';
  const span = `${posShort(E.norm(seg.a0))} to ${posShort(E.norm(seg.a1))} (tropical)`;
  const key = kind === 'mulapin' ? seg.path : i;
  const held = comp
    ? L.inner.filter(p => CR_IDS.includes(p.id) && cringIndexOf(kind, p.trop, d, L.name === 'davison' ? dvLat(p.id, d) : 0, L) === key).map(p => esc(nm(p.id)))
    : crIds().filter(id => cringIndexOf(kind, NAT[id].trop, d, crLat(id), L) === key).map(id => esc(nm(id)));
  const rows = [['Span', span]];
  if (kind === 'decans') rows.push(['Egyptian name', esc(EG_DECANS[i][0])], ['Greco-Egyptian name', esc(EG_DECANS[i][1])], ['Sign', `${SIGNS[Math.floor(i / 3)]} ${['I', 'II', 'III'][i % 3]}`]);
  if (kind === 'xiu') { const x = xiuEdges(d).find(e => e.i === i); rows.push(['Lodge', `${XIU[i][0]} ${XIU[i][1]}, ${XIU[i][2]}`], ['Palace', XIU_PALACE(i)], ['Determinative star', `${XIU[i][3]} (HIP ${XIU[i][4]})`], ['Width', `${x.width.toFixed(2)}° of right ascension at the ${comp ? jointDateWord(L) : 'birth'} date`]); }
  if (kind === 'mulapin') rows.push(['Path', `${seg.path} (${seg.path === 'Enlil' ? 'northern' : seg.path === 'Ea' ? 'southern' : 'middle'} band)`]);
  rows.push([comp ? `${jointCap(L)} points here` : 'Birth points here', held.join(', ') || 'none']);
  return box(`<span class="g gold">◌</span> ${esc(seg.title)}`, kv(rows) + cringMethod(kind, L));
}
function cringMethod(kind, L) {
  const comp = L && isComposite(L), when = comp ? `${jointDateWord(L)} date` : 'birth date';
  const decl = !comp ? "a planet's path uses its own declination at birth" : L.name === 'davison' ? "a planet's path uses its own declination at the Davison date" : "a midpoint lies on the ecliptic, so its path comes from the ecliptic's declination at the midpoint date";
  const fr = V5.ringFrame === 'sid' ? 'counted from 0° of the Lahiri sidereal zodiac' : 'counted from 0° of the tropical zodiac';
  if (kind === 'manazil') return MANS_METHOD() + GUESS_S('manazil', `Twenty-eight equal stations of 12°51′26″, counted from 0° of the ${mansSid() ? 'Lahiri sidereal' : 'tropical'} zodiac, as in the Arabic astrological manuals; the older Bedouin anwa' stations were marked by their stars and were not equal. Names and stars follow the standard list of al-Biruni.`);
  if (kind === 'decans') return GUESS_S('egdecans', `Thirty-six decans of 10° each, ${fr}, three to a sign, in the order of the Ptolemaic decan list carved around the Dendera round zodiac. ¶Names and history¶Egyptian names in Budge's transliteration, with the Greco-Egyptian forms. The older star-clock decans were rising stars, not ecliptic sections; the 10° alignment is the Greco-Roman convention.`);
  if (kind === 'xiu') return GUESS_S('xiu', `Each lodge runs eastward in right ascension from its determinative star to the next one, so the widths are uneven. ¶Star positions¶Star positions are Hipparcos J2000 values with proper motion, precessed to the ${when}; a point belongs to the lodge that holds its right ascension of date, and the ring shows where those hour circles cross the ecliptic. In the present epoch δ Orionis (Shen) lies west of λ Orionis (Zi), so the two lodges appear in the order Shen, Zi.`);
  return GUESS_S('mulapin', `MUL.APIN divides the eastern horizon into three paths: Enlil to the north, Anu in the middle, Ea to the south. The band edges are taken at ±${MULAPIN_DEC}° declination, the usual modern approximation; ${decl}, and the ring shows the ecliptic's share of each path.`);
}
document.addEventListener('change', ev => { const t = ev.target; if (t && t.id === 'cringsel') { S.cring = t.value; if (S.sel && S.sel.kind === 'cr') S.sel = null; store.set('cring', S_RAW.cring); REFOCUS = KEEP = '#cringsel'; render(); } });
const cringCtl = () => `<label>Outer ring <select id="cringsel">${CRING_OPTS.map(([k, l]) => `<option value="${k}" ${(S.cring || '') === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>${S.cring === 'decans' ? v5Chips('ringFrame', [['trop', 'Tropical'], ['sid', 'Sidereal']], 'Ring frame') : ''}`;
