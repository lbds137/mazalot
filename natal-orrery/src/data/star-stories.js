// 27 short star (nakshatra) stories told through the Devi, in our own words.
// Indexed 0..26 matching E.NAK (Ashwini..Revati) and the page's Shakta star deity table.
// kind: 'trad' = retelling of a traditional story tied to this star (source cited);
//       'own'  = original telling written for this page, grounded in the star's Vedic deity, symbol, and Devi name.
// No comment here reaches the built page (build.mjs packs tables as JSON).
const STAR_STORIES = [
  {
    name: 'Ashwini',
    devi: 'Ashvini-Shakti',
    kind: 'trad',
    story: 'When the blaze of Surya grew too fierce for Saranyu to bear, she left a quiet double behind and fled in the shape of a swift mare. Surya followed her across the meadow in the form of a stallion, and from that wild meeting the twin Ashvins were born — bright horsemen carrying herbs and speed. Through Ashvini-Shakti the star remembers the Goddess who knows when to run for breath and how to come back bearing medicine. What begins at dawn in her pasture arrives fast, tender, and ready to mend what was hurt.',
    src: 'Rigveda 10.17; Brihaddevata 6.162–7.7; Markandeya Purana 77 (myth of Ashwini’s Vedic deities, the Ashvins, retold through Ashvini-Shakti).'
  },
  {
    name: 'Bharani',
    devi: 'Kalaratri',
    kind: 'own',
    story: 'At the gate of Bharani stands Kalaratri, the dark Night of Time, holding out the earthen womb that carries every seed until it is strong enough to break open. Yama keeps the measure outside while she works inside, weighing what must be shed before new life can pass through the narrow door. She is never hurried and never cruel; her heaviness is simply the weight of a promise about to be born. Those who sit calmly in her quiet dark find that endurance turns into the cleanest beginning.',
    src: 'Our own telling, grounded in Bharani’s Vedic lord Yama and womb (yoni) symbol (Taittiriya Brahmana 1.5) and Kalaratri, Night of Time (Devi Mahatmya 1.78).'
  },
  {
    name: 'Krittika',
    devi: 'Agnidevi (Svaha)',
    kind: 'trad',
    story: 'When Agni burned with longing in the hermitage, Svaha wore the likeness of six sages’ wives in turn and carried his blazing spark to a golden lake among the reeds. There the six Krittika sisters found the glowing child Skanda and took him to their breasts, feeding fire with patient milk until he grew strong enough to ride against darkness. In reward they were lifted to the sky as a tight cluster of lamps. Through Agnidevi the star teaches that a sharp flame can shelter and raise what it lights.',
    src: 'Mahabharata, Vana Parva 213–219; Skanda Purana (retold through Agnidevi / Svaha).'
  },
  {
    name: 'Rohini',
    devi: 'Brahmani',
    kind: 'trad',
    story: 'Of the twenty-seven star-daughters Daksha gave in marriage to the Moon, Rohini was the one who held his whole heart, and he lingered night after night beside her red-lit cart. Her neglected sisters carried their sorrow to Daksha, whose curse wasted the Moon’s bright body until Shiva caught the fading crescent on his brow so it could wax and wane in turn. Seen beside Brahmani, the creative Devi who shapes living forms, Rohini’s stillness is not greed but warmth so rich the sky itself keeps returning to it.',
    src: 'Mahabharata, Shalya Parva 34; Matsya Purana 23 (Rohini’s own star-myth, retold alongside Brahmani).'
  },
  {
    name: 'Mrigashira',
    devi: 'Chandraghanta',
    kind: 'trad',
    story: 'In the oldest sky-tale, the creator took the shape of a stag to chase his own bright daughter of dawn when she fled as a red doe, until the wild archer Rudra stepped forward and loosed a single arrow through him. Both creatures stayed fixed overhead — the deer’s head still turning, the arrow never falling away — as a warning against grasping what asks to be met cleanly. Under the Moon’s cool glow and Chandraghanta’s steady bell, the star turns restless pursuit into gentle curiosity that knows when to listen.',
    src: 'Aitareya Brahmana 3.33; Shatapatha Brahmana 1.7.4 and 2.1.2 (Mrigashira’s own sky-myth, retold under Soma’s crescent glow and Chandraghanta).'
  },
  {
    name: 'Ardra',
    devi: 'Raudri',
    kind: 'own',
    story: 'When grief cracked open the bright hall of Daksha’s rite, Sati stepped into her own fire and left the world trembling, and from that storm rose Raudri, the fierce breath behind Rudra’s howling wind. One heavy teardrop gathered on her cheek before the thunder broke, holding all the rain the parched earth had forgotten how to ask for. Ardra does not punish for the sake of ruin; it washes away what has gone brittle and false. Once the gale passes through, the air smells sharply of fresh green.',
    src: 'Our own telling, grounded in Rudra’s weeping (Shatapatha Brahmana 6.1.3), Ardra’s teardrop symbol (Taittiriya Brahmana 1.5), and Sati/Raudri in the storm of Daksha’s sacrifice (Shiva Purana).'
  },
  {
    name: 'Punarvasu',
    devi: 'Aditi',
    kind: 'trad',
    story: 'Aditi, whose name means the Unbound, looked across an empty sky and cooked a simple pot of sacred rice, offering its steam to the four quarters so light might have sons to live in it. From the remainder she ate, she conceived the Adityas — the guardians who bring order, warmth, and open horizons back after every dark stretch. With a quiver of arrows slung over her shoulder, she remembers where every lost road leads home. Her star promises a second chance that arrives spacious, plain, and kind.',
    src: 'Rigveda 10.72; Shatapatha Brahmana 3.2.3; Taittiriya Brahmana 1.5 (myth of Punarvasu’s Vedic deity Aditi).'
  },
  {
    name: 'Pushya',
    devi: 'Tara',
    kind: 'own',
    story: 'When Brihaspati first arose among the gods, the old hymn says he joined himself to Tishya — the quiet star later called Pushya, the nourisher. In the clear hush before dawn, the compassionate Mahavidya Tara holds a steady lantern beside that cow-udder of plenty, guiding travellers across dark water without spilling a drop of warmth. She asks no grand vow, only the patient work of tending what is small until it can stand on its own. What rests inside Pushya’s shelter grows calm, well-fed, and sure of its footing.',
    src: 'Our own telling, grounded in Brihaspati uniting with Tishya/Pushya (Taittiriya Brahmana 3.1.1), Pushya’s cow-udder symbol of nourishment (Taittiriya Brahmana 1.5), and the Shakta Mahavidya Tara (distinct from Brihaspati’s wife Tara in the Puranas).'
  },
  {
    name: 'Ashlesha',
    devi: 'Kundalini (Naga-Shakti)',
    kind: 'trad',
    story: 'Kadru, dark mother of the serpents, wagered with her sister over the colour of the sky’s white horse and told her coiled sons to darken its tail so she would win. Later the Nagas spilled the stolen bowl of nectar across sharp blades of kusha grass and licked them eagerly, splitting their tongues forever yet keeping the taste of endless renewal in their memory. Through Kundalini, the coiled Naga-Shakti at the spine’s root, Ashlesha honours both the sting and the wisdom of shedding old skin.',
    src: 'Mahabharata, Adi Parva 16–34; Taittiriya Brahmana 1.5 (myth of Ashlesha’s Vedic deities, the serpents, retold beside Kundalini / Naga-Shakti).'
  },
  {
    name: 'Magha',
    devi: 'Matrikas',
    kind: 'own',
    story: 'In the lamplit hall of Magha sits the ancestral throne, not empty at all but crowded with the quiet footsteps of those who tended the hearth before our names were spoken. From its gold-rimmed edge step the Matrikas, the fierce and tender Mothers who carry the strength of an entire lineage in their arms. They ask no blind obedience; they only ask that the fire left in your care be kept honest and warm. Honour the hands that raised the roof, and the throne holds steady beneath you.',
    src: 'Our own telling, grounded in Magha’s throne of the Pitris (Taittiriya Brahmana 1.5) and the Matrikas stepping forth in battle (Devi Mahatmya 8).'
  },
  {
    name: 'Purva Phalguni',
    devi: 'Bhagamalini',
    kind: 'own',
    story: 'When the morning’s labour is finished, Bhagamalini garlands the front posts of a resting couch with jasmine and invites the tired heart to remember why joy is sacred. Lord Bhaga deals out fair shares of sweetness, yet it is the Devi who reminds us to open both hands and actually receive what is offered. Here pleasure is neither a sin nor a bargain, only the breath that makes courage worth keeping. Rest inside the music for an hour, and the world turns bright again.',
    src: 'Our own telling, grounded in Bhaga’s bed-frame symbol (Taittiriya Brahmana 1.5) and Bhagamalini, the Nitya of delight.'
  },
  {
    name: 'Uttara Phalguni',
    devi: 'Aparajita',
    kind: 'own',
    story: 'At the back legs of the same couch stands Aparajita, the Unconquered Devi, checking that the knot tied in daylight still holds once the lamps burn low. Aryaman keeps watch over oaths, friendship, and the open door where a stranger receives a warm bowl without asking. Her strength does not shout across the courtyard; it stays quietly in the beam that keeps the roof from sagging in winter. What is pledged cleanly beneath her sky outlasts the weather and grows truer with age.',
    src: 'Our own telling, grounded in Aryaman’s patronage of bonds and hospitality (Taittiriya Brahmana 1.5) and Aparajita, the Unconquered Devi.'
  },
  {
    name: 'Hasta',
    devi: 'Savitri',
    kind: 'trad',
    story: 'At the gods’ primordial sacrifice, the fierce offering-portion known as the prasitra was placed before the solar god Savitr, and its blazing force severed both of his hands. Rather than leave the giver of morning unarmed, the gods forged new hands for him out of pure gold, so he could stretch bright arms across dawn and rouse every living creature to its work. Through the solar Devi Savitri, Hasta’s open palm remembers that craft and blessing endure even after a scorching test. What is held cleanly in steady light turns ordinary labour into grace.',
    src: 'Kaushitaki Brahmana 6.13; Shatapatha Brahmana 1.7.4; Rigveda 1.35 (Vedic myth of Hasta’s deity Savitr and his golden hands, retold through the solar Devi Savitri).'
  },
  {
    name: 'Chitra',
    devi: 'Srishtikartri',
    kind: 'trad',
    story: 'When his daughter Saranyu could no longer endure Surya’s scorching rays, the divine smith Tvashtar set the Sun gently on his lathe and pared away a bright sliver of his heat, sending golden shavings scattering across the sky. From that same forge-fire came the jewel-sharp weapons placed in the Devi’s many hands to defend the worlds against Mahisha. Through Srishtikartri, the Maker who shapes chaos into beauty, Chitra shows that every careful cut can leave a brighter, kinder light behind.',
    src: 'Markandeya Purana 106; Devi Mahatmya 2.19–30 (myth of Chitra’s Vedic deity Tvashtar, retold through Srishtikartri, the Maker).'
  },
  {
    name: 'Swati',
    devi: 'Vayavi',
    kind: 'own',
    story: 'When Vayu sweeps lightly across the autumn sea, Vayavi rides the edge of a breeze that bends a young green shoot nearly to the soil without ever snapping its stem. Old poets said a single raindrop falling under Swati into a waiting oyster shell hardens silently into a luminous pearl. Independence here is not cold distance; it is knowing how to lean with the gust while keeping one clean drop safe inside. The heart that learns her balance travels lightly and gathers rare quiet.',
    src: 'Our own telling, grounded in Vayu and the young shoot (Taittiriya Brahmana 1.5), the Sanskrit poetic motif of the Swati raindrop pearl, and Vayavi.'
  },
  {
    name: 'Vishakha',
    devi: 'Indrani-Svaha',
    kind: 'own',
    story: 'Beneath a forked arch painted red and gold, Indrani and Svaha stand shoulder to shoulder — storm-queen holding the thunderbolt’s resolve, fire-bride tending the flame that carries every vow upward. Indra wants the crown and Agni wants the hearth, yet under Vishakha their twin powers braid into one patient aim. A long climb feels narrow only until the arch opens ahead into daylight. When will and devotion agree on the same gate, the threshold gladly parts.',
    src: 'Our own telling, grounded in the paired deities Indragni, Vishakha’s triumphal arch (Taittiriya Brahmana 1.5), and their Shaktis Indrani and Svaha.'
  },
  {
    name: 'Anuradha',
    devi: 'Aditi',
    kind: 'own',
    story: 'In dark still water where hurried feet lose their footing, Aditi opens a single clean lotus and blesses the promise Mitra keeps between friends. She is the spacious mother who lets every traveller carry a different lantern and still sit around the same fire at midnight. Anuradha does not demand easy sunlight before it blooms; it draws loyalty straight up through mud and distance. Where two hearts hold faith in silence, the lotus remembers the Sun even beneath clouds.',
    src: 'Our own telling, grounded in Mitra’s covenant of friendship, the lotus symbol (Taittiriya Brahmana 1.5), and Aditi, mother of Mitra and the Adityas.'
  },
  {
    name: 'Jyeshtha',
    devi: 'Aindri & Jyeshtha Devi (Dhumavati)',
    kind: 'trad',
    story: 'When gods and demons churned the milk-ocean for nectar, the dark Elder Sister Jyeshtha Devi rose ahead of gleaming Lakshmi, wearing widow’s smoke and carrying a broom rather than gold. No one rushed to invite her inward, so she asked for her own honest seat at the threshold — promising to watch the gate and keep the household humble and safe. Read alongside Aindri’s bright thunder and Dhumavati’s austere grace, her star teaches that what comes first, even dressed in ash, deserves respect and a lamp.',
    src: 'Linga Purana 2.6; Padma Purana, Brahma Khanda 9–10 (myth of the namesake goddess Jyeshtha Devi, paired with this star alongside Indra’s Shakti Aindri and Dhumavati).'
  },
  {
    name: 'Mula',
    devi: 'Mahakali (Nirriti)',
    kind: 'own',
    story: 'Out in the dry southwest where old paths fray, Nirriti loosens knotted cords so tired ground can finally breathe, and Mahakali holds a dark bundle of freshly pulled roots up to the moon. Nothing false survives her tug, yet she pulls only to see what is truly alive underneath the soil. Most people fear the uprooting until they smell the clean wet earth where a sturdier orchard can be planted. Strip the question down to its first fibre, and fear loses its name.',
    src: 'Our own telling, grounded in Nirriti’s hymns and southwest ground (Rigveda 10.59; Shatapatha Brahmana 7.2.1), Mula’s bundle of roots (Taittiriya Brahmana 1.5), and Mahakali.'
  },
  {
    name: 'Purva Ashadha',
    devi: 'Apah-Devi',
    kind: 'own',
    story: 'Before any wheel can cross the river, Apah-Devi sweeps a woven fan across the clear shallows and lets the invincible waters speak first. In the old hymns the waters are mothers who wash away stale speech, carry medicine in their cool drift, and wear down stone without ever losing their softness. A wave does not boast about its strength; it simply keeps returning until the shoreline takes its shape. Whatever begins cleanly in her stream moves onward with quiet, unconquerable grace.',
    src: 'Our own telling, grounded in the Vedic goddesses Apas, the cleansing invincible waters (Rigveda 10.9; Taittiriya Brahmana 1.5), and Apah-Devi.'
  },
  {
    name: 'Uttara Ashadha',
    devi: 'Vishvamatri',
    kind: 'own',
    story: 'At the foot of the stone ridge sits Vishvamatri, quiet mother of the ten Vishvedevas, resting one hand on a carved ivory tusk that never breaks beneath heavy weather. Her sons govern every wide assembly, yet she reminds them that lasting victory belongs to whoever remembers the whole village, not merely the loudest seat. Patience built this star slowly, ring by ring, until no sudden storm could overturn its weight. Aim for what stays good after the applause fades, and every god nods once.',
    src: 'Our own telling, grounded in Vishva, mother of the Vishvedevas (Vishnu Purana 1.15), the elephant’s tusk symbol (Taittiriya Brahmana 1.5), and Vishvamatri.'
  },
  {
    name: 'Shravana',
    devi: 'Sarasvati',
    kind: 'own',
    story: 'When Vishnu crossed the three worlds in three calm strides, the quiet sound of his steps rippled outward like a drumbeat across empty space — and Sarasvati cupped her hand behind her ear to catch every note before it faded. Shravana means hearing: not just words shouted in the market, but the thin true tune underneath silence, weather, and a friend’s pause. What is learned by patient listening stays far longer than anything seized in haste. Keep the ear clear, and the road speaks ahead of you.',
    src: 'Our own telling, grounded in Vishnu’s three strides (Rigveda 1.22; Bhagavata Purana 8.18–22) and Shravana ("Hearing") told through Sarasvati as sacred listening (Rigveda 1.3.10–12).'
  },
  {
    name: 'Dhanishta',
    devi: 'Vasundhara',
    kind: 'trad',
    story: 'When the eight bright Vasus stole sage Vasishtha’s wish-granting cow, his curse bound them to walk as mortal men on earth. Pleading for mercy, they asked Goddess Ganga to bear them as her own sons and release seven swiftly back into the sky, leaving only the eighth to walk a long life of duty as Bhishma. Beside Vasundhara, the rich Earth who holds treasure inside stone and drumbeat, Dhanishta keeps rhythm between heavenly promise and the real weight of living it out.',
    src: 'Mahabharata, Adi Parva 96–99; Taittiriya Brahmana 1.5 (myth of Dhanishta’s Vedic deities, the eight Vasus, retold alongside Vasundhara).'
  },
  {
    name: 'Shatabhisha',
    devi: 'Varuni',
    kind: 'own',
    story: 'Inside an empty chalk circle guarded by Varuna’s hundred physicians, Varuni rises from the sea carrying a cool dark cup brewed from patience, salt, and truth. Her circle shuts out idle chatter so whatever aches in the marrow can finally name itself plainly. Healing here is rarely sweetened to hide the taste; it clears the fog so the eye can see the shore again. Keep one quiet boundary unbroken, and the hundred remedies begin working before dawn.',
    src: 'Our own telling, grounded in Varuna’s hundred physicians (Rigveda 1.24.9; Taittiriya Brahmana 1.5) and Varuni rising from the churned ocean (Vishnu Purana 1.9).'
  },
  {
    name: 'Purva Bhadrapada',
    devi: 'Rudrani',
    kind: 'own',
    story: 'At the front rail of a wooden cot stands Rudrani, her gaze lit by the single fiery pillar of Aja Ekapada — the unborn force that holds sky and earth upright on one steady foot. Her spark burns hot enough to clear away half-measures, yet she lights the path only so a brave traveller can step cleanly to the other side. This star asks for one unblinking decision before the embers cool. Walk straight through the brightness, and the old shadow drops behind you.',
    src: 'Our own telling, grounded in Aja Ekapada’s one-footed pillar (Rigveda 10.65), the front of the funeral bed (Taittiriya Brahmana 1.5), and Rudrani.'
  },
  {
    name: 'Uttara Bhadrapada',
    devi: 'Kundalini of the Deep',
    kind: 'own',
    story: 'Far below the waves where storms never reach, Ahirbudhnya lies coiled in cool darkness, and Kundalini of the Deep breathes softly beside him along the back rail of the resting cot. Nothing hurries down in that quiet trench; every heavy raindrop eventually settles here and turns clear again. Where Purva Bhadrapada ignited the crossing, this star teaches the stillness that keeps the spirit whole after the fire has done its work. Trust the deep water beneath the planks; it knows how to hold you.',
    src: 'Our own telling, grounded in Ahirbudhnya, serpent of the depths (Rigveda 7.34.16; Taittiriya Brahmana 1.5), and Kundalini of the Deep.'
  },
  {
    name: 'Revati',
    devi: 'Annapurna',
    kind: 'trad',
    story: 'When sage Ritavac’s only son was born at the close of Revati and grew cruel, he learned from sage Garga that the star had shaped the boy’s ruin, and in wrath cursed Revati to fall from the sky onto Mount Kumuda — afterwards called Raivataka. Where her radiance pooled into a lotus lake, a bright maiden arose; sage Pramuca raised her as Revati, and when King Durgama wed her, the star returned to her seat in heaven and their son became Raivata, the fifth Manu. Beside Pushan who guards stray travellers home and Annapurna who keeps the hearth full, Revati closes the circle with return and enough food for the next road.',
    src: 'Markandeya Purana 75; Rigveda 1.42 (Revati’s own star-myth, retold beside Pushan and Annapurna).'
  }
];
