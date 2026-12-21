// ---------- angle-lock badges (ported from v6.13): an outer-chart angle within 3° of an inner angle or planet ----------
const LOCK_ORB = 3;
function lockNames(L) {
  if (L.name === 'synastry') { const pb = L.partner; return [`${(pb && pb.rec && pb.rec.name) || 'Chart B'}'s`, `${(CUR && CUR.name) || 'Chart A'}'s`]; }
  return ({ transits: ['Transiting', 'natal'], progressed: ['Progressed', 'natal'], solararc: ['Solar arc', 'natal'], return: ['Natal', 'return'], draconic: ['Natal', 'draconic'] })[L.name] || ['Outer', 'inner'];
}
function angleLocks(L) {
  if (!L.outer) return [];
  const ang = list => { const o = []; const a = list.find(p => p.id === 'asc'), m = list.find(p => p.id === 'mc'); if (a) o.push(['AC', a.lon], ['DC', E.norm(a.lon + 180)]); if (m) o.push(['MC', m.lon], ['IC', E.norm(m.lon + 180)]); return o; };
  const outA = ang(L.outer); if (!outA.length) return [];
  const inA = ang(L.inner).map(([n, l]) => ({ label: n, lon: l, angle: true }));
  const inP = L.inner.filter(p => !['asc', 'mc'].includes(p.id) && !p.id.startsWith('lot_') && !p.id.startsWith('apo_') && !p.id.startsWith('pan_') && !p.id.startsWith('pdn_')).map(p => ({ label: nm(p.id), lon: p.lon, id: p.id }));
  const [on, inn] = lockNames(L), out = [];
  outA.forEach(([n, l]) => inA.concat(inP).forEach(t => { const d = Math.abs(E.norm(l - t.lon + 180) - 180); if (d <= LOCK_ORB) out.push({ angle: n, lon: l, target: t, orb: d, text: `${on} ${n} on ${inn} ${t.label} · ${orbFmt(d)}` }); }));
  return out.sort((a, b) => a.orb - b.orb);
}
function angleLockSVG(L, X, Y, r0, r1) {
  const lk = angleLocks(L); if (!lk.length) return '';
  const byAng = {}; lk.forEach(x => { (byAng[x.angle] = byAng[x.angle] || []).push(x); });
  let s = '<g class="locks">';
  Object.values(byAng).forEach(xs => {
    const l = xs[0].lon, bx = X(l, r1 - 7), by = Y(l, r1 - 7), tip = xs.map(x => x.text).join('\n');
    s += `<line x1="${f1(X(l, r0))}" y1="${f1(Y(l, r0))}" x2="${f1(X(l, r1 - 14))}" y2="${f1(Y(l, r1 - 14))}" stroke="var(--gold)" stroke-width="1" stroke-dasharray="1.5 4" opacity=".55" pointer-events="none"/>`;
    s += `<g tabindex="0" role="img" aria-label="${esc(tip)}" style="cursor:help"><title>${esc(tip)}</title><circle cx="${f1(bx)}" cy="${f1(by)}" r="8" fill="var(--panel)" stroke="var(--gold)" stroke-width="1"/><rect x="${f1(bx - 3.5)}" y="${f1(by - .5)}" width="7" height="5" rx="1" fill="var(--gold)"/><path d="M${f1(bx - 2.2)} ${f1(by - .5)} v-1.6 a2.2 2.2 0 0 1 4.4 0 v1.6" fill="none" stroke="var(--gold)" stroke-width="1.1"/></g>`;
  });
  return s + '</g>';
}
function angleLockReading(L) {
  const lk = angleLocks(L); if (!lk.length) return '';
  return `<h4>Angle locks</h4><ul>${lk.map(x => `<li><strong>${esc(x.text.split(' · ')[0])}</strong> <span class="mono tiny">${orbFmt(x.orb)}</span></li>`).join('')}</ul>` + GUESS_S('anglelock', `An angle of the outer chart (Ascendant, Descendant, Midheaven or IC) within ${LOCK_ORB}° of an angle or planet of the inner chart, by conjunction only.`);
}
