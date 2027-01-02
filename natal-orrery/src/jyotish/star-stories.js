// ---------- 27 star (nakshatra) stories told through the Devi ----------
// Each star uses its own traditional story where a classical source exists, retold in our own words;
// the rest are original tellings marked plainly as "Our own telling" (see src/data/star-stories.js).
const ssPill = kind => kind === 'trad' ? '<span class="pill m">Traditional story</span>' : '<span class="pill s ssown">Our own telling</span>';

function starChartMap() {
  const occ = {}, add = (i, label) => { (occ[i] = occ[i] || []).push(label); }, moonNaks = [];
  if (NAT.moon) {
    if (tu() && BIRTH) {
      const seen = new Set();
      [-12, -8, -4, 0, 4, 8, 12].forEach(h => {
        const i = E.nak(jySid('moon', new Date(BIRTH.date.getTime() + h * 3600e3))).i;
        if (!seen.has(i)) { seen.add(i); moonNaks.push(i); }
      });
      const mLab = moonNaks.length > 1 ? 'Moon (possible birth star)' : 'Moon (birth star)';
      moonNaks.forEach(i => add(i, mLab));
    } else {
      const i = E.nak(NAT.moon.sid).i;
      moonNaks.push(i);
      add(i, 'Moon (birth star)');
    }
  }
  const lagNak = !tu() && NAT.asc ? E.nak(NAT.asc.sid).i : null;
  if (lagNak != null) add(lagNak, 'Lagna');
  JY_PL.forEach(id => { if (id === 'moon' || !NAT[id]) return; add(E.nak(NAT[id].sid).i, nm(id)); });
  const order = [];
  const push = i => { if (i != null && !order.includes(i)) order.push(i); };
  moonNaks.forEach(push);
  push(lagNak);
  JY_PL.forEach(id => { if (id === 'moon' || !NAT[id]) return; push(E.nak(NAT[id].sid).i); });
  return { occ, order, moonNaks };
}

// Exact 13°20′ (800′) sidereal span per star, avoiding floating-point 19′ rounding from posShort(i * 40 / 3).
const ssSpan = i => {
  const fmt = k => { const tot = k * 800, s = Math.floor(tot / 1800), rem = tot % 1800; return `${String(Math.floor(rem / 60)).padStart(2, '0')}°${String(rem % 60).padStart(2, '0')}′ ${SIGNS[s % 12].slice(0, 3)}`; };
  return `${fmt(i)} to ${fmt(i + 1)}`;
};

function starStoryCard(i, opts = {}) {
  const st = STAR_STORIES[i]; if (!st) return '';
  const name = E.NAK[i], info = NAK_INFO[i] || ['', ''], pill = ssPill(st.kind);
  const srcLab = st.kind === 'trad' ? 'Source:' : 'Basis:';
  if (opts.compact) {
    return `<details class="ssfold"><summary><span>Story through the Devi: <strong>${esc(st.devi)}</strong></span>${pill}</summary><div class="ssfoldbody"><p class="ssbody">${esc(st.story)}</p><p class="sssrc"><strong>${srcLab}</strong> ${esc(st.src)}</p><p class="ssfoot"><button type="button" class="chip" data-openstarmyths>All 27 star stories</button></p></div></details>`;
  }
  const pts = opts.pts && opts.pts.length ? `<p class="sspts"><strong>In this chart:</strong> ${esc(opts.pts.join(', '))}</p>` : '';
  const birthPill = opts.birth ? ' <span class="pill c">Birth star</span>' : '';
  return `<article class="sstory" data-nak="${i}"><header class="sshead"><div class="sstitle"><span class="ssnum">${i + 1}</span><h4>${esc(name)}</h4><span class="ssdevi">${esc(st.devi)}</span></div><span class="sspills">${pill}${birthPill}</span></header><p class="ssmeta">Vedic deity: ${esc(info[0])} · Symbol: ${esc(info[1])} · Span: ${ssSpan(i)} (sidereal)</p>${pts}<p class="ssbody">${esc(st.story)}</p><p class="sssrc"><strong>${srcLab}</strong> ${esc(st.src)}</p></article>`;
}

document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-openstarmyths]'); if (!b) return;
  const e = toolList().find(x => x.id === 'jyotish:starmyths');
  if (e) findGo(e);
});

function starStoriesPane() {
  const { occ, order, moonNaks } = starChartMap();
  const tradCount = STAR_STORIES.filter(s => s.kind === 'trad').length;
  const ownCount = STAR_STORIES.length - tradCount;
  const view = ['chart', 'all', 'trad', 'own'].includes(V5.smView) ? V5.smView : 'chart';
  const idxs = view === 'chart' ? order
    : view === 'all' ? STAR_STORIES.map((_, i) => i)
    : STAR_STORIES.map((s, i) => s.kind === view ? i : -1).filter(i => i >= 0);

  let h = `<p class="lead">One short story for each of the 27 stars (nakshatras), told through the Devi in our own words. Each card says plainly whether it retells a <strong>Traditional story</strong> from a classical text or offers <strong>Our own telling</strong> drawn from the star’s Vedic deity, symbol, and Devi name.</p>`;
  if (!S.shakta) h += `<p class="small muted">These stories are told through the Devi even while the Classical Vedic lens is active; each card names the star’s classical Vedic deity beside her.</p>`;
  h += v5Chips('smView', [
    ['chart', `In this chart (${order.length})`],
    ['all', 'All 27 stars'],
    ['trad', `Traditional (${tradCount})`],
    ['own', `Our own telling (${ownCount})`]
  ], 'Show');
  if (tu()) {
    h += `<p class="note" role="note">${moonNaks.length > 1
      ? `Without a birth time the Moon crossed between ${esc(andList(moonNaks.map(i => E.NAK[i])))} during the birth day, so each is shown as a possible birth star. The rising sign is left out.`
      : `Without a birth time the rising sign is left out. The Moon stayed in ${esc(E.NAK[moonNaks[0]] || 'one star')} across the whole birth day.`}</p>`;
  }
  const moonSet = new Set(moonNaks);
  h += idxs.map(i => starStoryCard(i, { pts: occ[i] || [], birth: moonSet.has(i) })).join('') || '<p class="muted small">No stars match this filter.</p>';
  h += GUESS_S('starmyths', 'Stars are the 27 equal Lahiri sidereal divisions of 13°20′ from 0° Ashwini. ¶Labels¶A card marked Traditional story retells a myth linked to that star or its Vedic deity in the cited classical text, in fresh prose written for this page. A card marked Our own telling was composed for this page where no single traditional star-story stands alone; it draws on the star’s Vedic deity, symbol, and Shakta Devi pairing. ¶Lens¶The Devi names match the page’s Shakta star pairings; each card also lists the classical Vedic deity and symbol.');
  return box('Star stories: the 27 stars through the Devi', h);
}

mjSet('starmyths', 'Star stories', starStoriesPane);
JY_GROUPS[4][1].push('starmyths');
