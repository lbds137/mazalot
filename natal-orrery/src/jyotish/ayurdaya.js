// ---------- v5 item 7: Ayurdaya, the classical longevity arithmetic (BPHS), shown as arithmetic only ----------
const AYU_PINDA = { sun: 19, moon: 25, mars: 15, mercury: 12, jupiter: 15, venus: 21, saturn: 20 };
const AYU_NISARGA = { sun: 20, moon: 1, mars: 2, mercury: 9, jupiter: 18, venus: 20, saturn: 50 };
const AYU_MALEFIC = ['sun', 'mars', 'saturn'];
function ayurdaya() {
  return jyMemo('ayu', '', () => {
    const lag = signOfSid(NAT.asc.sid), ascDeg = NAT.asc.sid % 30;
    const benAspLag = ['jupiter', 'venus', 'mercury'].some(b => v5AspSign(b, lag) || v5Sgn(b) === lag);
    const rows = SB_G.map(g => {
      const sid = NAT[g].sid, s = v5Sgn(g), d = sbFold(sid - SB_EXDEG[g]), h = v5H(g), notes = [];
      const pinda0 = AYU_PINDA[g] * (360 - d) / 360, nis0 = AYU_NISARGA[g] * (360 - d) / 360;
      // reductions (haranas): the larger of astangata and shatru-kshetra, then vyayadi, then krurodaya
      let f = 1;
      if (v5Combust(g) && !['venus', 'saturn'].includes(g)) { f = 0.5; notes.push('combust: half lost (astangata)'); }
      const enemy = RULER[s] !== g && (SB_NAT[g][RULER[s]] || 0) < 0 && !NAT[g].retro;
      if (enemy) { if (f > 2 / 3) { f = 2 / 3; notes.push('enemy sign: a third lost (shatru-kshetra)'); } else notes.push('enemy sign (smaller loss, not applied)'); }
      if (h >= 7) { const full = 1 / (13 - h), loss = (AYU_MALEFIC.includes(g) ? full : full / 2); f *= 1 - loss; notes.push(`${ord(h)} house, visible half: ${AYU_MALEFIC.includes(g) ? '' : 'half of '}1/${13 - h} lost (vyayadi)`); }
      let kr = 0; if (AYU_MALEFIC.includes(g) && h === 1) { kr = (NAT.asc.sid / 360) * (benAspLag ? 0.5 : 1); notes.push(`malefic in the lagna: ${(kr * 100).toFixed(1)}% lost (krurodaya${benAspLag ? ', halved by a benefic aspect' : ''})`); }
      const pinda = pinda0 * f * (1 - kr), nis = nis0 * f * (1 - kr);
      // Amsayu: navamshas from Aries (mod 12) as years, raised (bharana) for exaltation, retrogression, own sign, vargottama
      const nav = (sid / (10 / 3)) % 12, d9 = E.varga(sid, 9).sign;
      let m = 1, mw = '';
      if (EXALT[g] === s || NAT[g].retro) { m = 3; mw = EXALT[g] === s ? 'exalted ×3' : 'retrograde ×3'; }
      else if (RULER[s] === g || RULER[d9] === g || d9 === s) { m = 2; mw = RULER[s] === g ? 'own sign ×2' : RULER[d9] === g ? 'own navamsha ×2' : 'vargottama ×2'; }
      const amsa = nav * m * (h >= 7 ? 1 - (AYU_MALEFIC.includes(g) ? 1 : 0.5) / (13 - h) : 1);
      return { g, d, pinda0, nis0, pinda, nis, nav, amsa, mw, notes };
    });
    const lagYrs = ascDeg / (10 / 3), lagAmsa = (NAT.asc.sid / (10 / 3)) % 12;
    const sum = k => rows.reduce((a, r) => a + r[k], 0);
    const tot = { pinda: sum('pinda') + lagYrs, nis: sum('nis') + lagYrs, amsa: sum('amsa') + lagAmsa };
    let pick = null; try { const SBD = shadbala().out, lagL = RULER[lag], cand = [['amsa', 'the lagna (by its lord)', SBD[lagL].ratio], ['pinda', 'the Sun', SBD.sun.ratio], ['nis', 'the Moon', SBD.moon.ratio]]; pick = cand.sort((a, b) => b[2] - a[2])[0]; } catch (e) { }
    return { rows, lagYrs, lagAmsa, tot, pick };
  });
}
function ayurdayaPane() {
  if (tu()) return jyNeedTime('Ayurdaya');
  if (S.redact) return box('Ayurdaya (classical arithmetic)', v5Need('Ayurdaya is hidden in public mode.'));
  const A = ayurdaya(), f = x => x.toFixed(2);
  let h = `<p class="note" role="note"><b>A traditional calculation, not a prediction.</b> Ayurdaya is the classical arithmetic by which the texts assign "years" to each graha. It is shown here as arithmetic and history only. It says nothing about any real lifespan.</p>`;
  h += `<p class="lead">Parashara gives three ways to add up the years: Pindayu (from the Sun's scheme), Nisargayu (the Moon's) and Amsayu (the lagna's, by navamshas). The text uses the one belonging to the strongest of lagna, Sun and Moon. Each graha's share is cut by the reductions (haranas) listed beside it.</p>`;
  h += `<div class="kv"><div><b>Pindayu total</b><span>${f(A.tot.pinda)}</span></div><div><b>Nisargayu total</b><span>${f(A.tot.nis)}</span></div><div><b>Amsayu total</b><span>${f(A.tot.amsa)}</span></div>${A.pick ? `<div><b>Method the text would use</b><span>${{ amsa: 'Amsayu', pinda: 'Pindayu', nis: 'Nisargayu' }[A.pick[0]]}: ${A.pick[1]} is strongest by shadbala ratio</span></div>` : ''}</div>`;
  h += table(['Graha', 'From exaltation', 'Pinda (base → after)', 'Nisarga (base → after)', 'Amsa', 'Reductions'], A.rows.map(r => tr([`<strong>${esc(nm(r.g))}</strong>`, r.d.toFixed(1) + '°', `${f(r.pinda0)} → <strong>${f(r.pinda)}</strong>`, `${f(r.nis0)} → <strong>${f(r.nis)}</strong>`, `${f(r.amsa)}${r.mw ? ` <span class="tiny">(${r.mw})</span>` : ''}`, `<span class="tiny">${r.notes.join('; ') || '—'}</span>`])).concat([tr(['<strong>Lagna</strong>', '—', f(A.lagYrs), f(A.lagYrs), f(A.lagAmsa), '<span class="tiny">navamshas risen in the lagna sign (Amsayu: counted from Aries, mod 12)</span>'])]));
  h += `<p class="tiny">Texts sort totals into bands: up to 32 years short (alpayu), 32 to 70 middle (madhyayu), 70 to 100 full (purnayu).</p>`;
  h += GUESS_S('ayurdaya', 'Sidereal (Lahiri), whole-sign houses. ¶Full years¶Pindayu full years: Sun 19, Moon 25, Mars 15, Mercury 12, Jupiter 15, Venus 21, Saturn 20; Nisargayu: Sun 20, Moon 1, Mars 2, Mercury 9, Jupiter 18, Venus 20, Saturn 50; each falls in a straight line to half at the debilitation point. ¶Reductions¶Reductions as in Santhanam\'s BPHS: combust (not Venus or Saturn) half, enemy sign a third unless retrograde (only the larger of these two applies), houses 12 to 7 lose 1, 1/2, 1/3, 1/4, 1/5, 1/6 for malefics and half that for benefics, a malefic in the lagna loses the fraction of the zodiac the lagna has covered (halved under a benefic aspect). ¶One house rule¶The rule that only the strongest of several grahas in one house is reduced is not applied. ¶Lagna years¶The lagna adds one year per navamsha risen in its sign. ¶Amsayu and choice¶Amsayu: one year per navamsha from Aries (mod 12), tripled when exalted or retrograde, doubled in own sign, own navamsha or vargottama, cut by the house rule. The text\'s choice of method is judged here by shadbala ratio, with the lagna represented by its lord.');
  return box('Ayurdaya (classical arithmetic)', h);
}
JY_SUBS.push(['ayurdaya', 'Ayurdaya']); JY_EXTRA.ayurdaya = ayurdayaPane;
