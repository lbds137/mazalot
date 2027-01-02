// ---------- TASK-124: The year and your pillars (BaZi annual & monthly interactions, Advanced) ----------
const bzyPill = (label, tone) => `<span class="pill ${tone}">${esc(label)}</span>`;
const bzyStemTxt = s => { const S = BZ.STEMS[s]; return `<span style="color:${BZ_COL[S[2]]}">${S[0]}</span> ${S[1]} (${S[3]} ${S[2]})`; };
const bzyBranchTxt = b => { const B = BZ.BRANCHES[b]; return `<span style="color:${BZ_COL[B[3]]}">${B[0]}</span> ${B[1]} (${B[2]})`; };
const bzyGodLine = (dm, s) => { const g = BZ.tenGod(dm, s); return `${esc(g.name)} <span class="tiny muted">${g.hanzi}</span>`; };
const bzyHiddenHTML = (dm, b) => BZ.hiddenWithGods(dm, b).map(h => {
  const S = BZ.STEMS[h.stem];
  const inner = `<span style="color:${BZ_COL[S[2]]}">${S[0]}</span> ${S[1]} · ${esc(h.tg.name)}`;
  return h.main ? `<strong>${inner}</strong>` : `<span class="tiny muted">${inner}</span>`;
}).join('<br>');

function bzyPillarCard(title, sub, p, dm, dayEmpty) {
  const S = BZ.STEMS[p.s], B = BZ.BRANCHES[p.b], isEmpty = dayEmpty.includes(p.b);
  return `<div class="bzy-card">` +
    `<div class="tiny muted">${esc(title)}</div>` +
    `<div class="bzh" style="margin:2px 0"><span style="color:${BZ_COL[S[2]]}">${S[0]}</span><span style="color:${BZ_COL[B[3]]}">${B[0]}</span></div>` +
    `<div class="small"><strong>${S[1]} ${B[1]}</strong> · ${S[2]} ${B[2]}</div>` +
    `<div class="tiny muted">${esc(sub)}</div>` +
    `<div class="small" style="margin-top:6px">Stem: ${bzyGodLine(dm, p.s)}</div>` +
    `<div class="tiny" style="margin-top:4px">${NAYIN[p.nayin][0]} ${esc(NAYIN[p.nayin][1])}</div>` +
    `<div class="small" style="margin-top:6px"><span class="tiny muted">Hidden:</span><br>${bzyHiddenHTML(dm, p.b)}</div>` +
    (isEmpty ? `<div class="bzy-pills" style="margin-top:6px">${bzyPill('Empty branch (Kong Wang)', 's')}</div>` : '') +
    `</div>`;
}

const bzyTable = (heads, rows) => `<div class="bzy-stack"><div class="tw"><table><thead><tr>${heads.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(row => {
  const [cells, attrs] = Array.isArray(row) && row.length === 2 && Array.isArray(row[0]) ? row : [row, ''];
  return `<tr${attrs ? ' ' + attrs : ''}>${cells.map((c, i) => `<td${i ? ` data-lab="${esc(heads[i])}"` : ''}>${c}</td>`).join('')}</tr>`;
}).join('')}</tbody></table></div></div>`;

const bzyPillarList = B => [['Hour', B.hr], ['Day', B.dy], ['Month', B.mo], ['Year', B.yr]].filter(([, p]) => p).map(([label, p]) => ({ label, p }));

function bzyBranchNote(r) {
  if (r.kind === 'harmony6') return `Binds toward ${r.element}.`;
  if (r.kind === 'half3') return `Missing ${BZ.BRANCHES[r.missing][0]} ${BZ.BRANCHES[r.missing][1]} (${BZ.BRANCHES[r.missing][2]}) for the full ${r.element} frame.`;
  if (r.kind === 'clash') return 'Opposite branches on the twelve-branch wheel; prompts change or movement.';
  if (r.kind === 'harm') return 'Hidden friction or crossed expectations between branches.';
  if (r.kind === 'destruction') return 'Subtle wear or rework of existing arrangements.';
  if (r.kind === 'punishment') return r.full ? (r.sub === 'self' ? 'Repeated branch turns pressure inward.' : 'Boundary or courtesy friction.') : `Missing ${BZ.BRANCHES[r.missing][0]} ${BZ.BRANCHES[r.missing][1]} (${BZ.BRANCHES[r.missing][2]}) for the full three-branch punishment.`;
  return '';
}

function bzyTurnNote(Y, now) {
  const calLcTxt = fdate(Y.calLichun, 'Asia/Shanghai');
  const calCnyTxt = Y.calCny ? fdate(Y.calCny.date, 'UTC') : '';
  let turnMsg = `<strong>BaZi year turn vs lunar New Year:</strong> the BaZi year turns at <strong>Lichun</strong> (Start of Spring, Sun at 315°, around 4 February), not at the lunar New Year festival.`;
  if (calCnyTxt) {
    turnMsg += ` In ${Y.gy}, Lichun falls on <strong>${esc(calLcTxt)}</strong> (Beijing time), while the lunar New Year festival falls on <strong>${esc(calCnyTxt)}</strong>.`;
    if (now < Y.calLichun) {
      if (now >= Y.calCny.bjStart) {
        turnMsg += ` This date sits between the two: the lunar festival has begun, yet the BaZi year stays ${Y.Y} (${BZ.STEMS[Y.yr.s][0]}${BZ.BRANCHES[Y.yr.b][0]} ${BZ.STEMS[Y.yr.s][2]} ${BZ.BRANCHES[Y.yr.b][2]}) until Lichun opens ${Y.gy} (${BZ.STEMS[Y.nextYr.s][0]}${BZ.BRANCHES[Y.nextYr.b][0]} ${BZ.STEMS[Y.nextYr.s][2]} ${BZ.BRANCHES[Y.nextYr.b][2]}).`;
      } else {
        turnMsg += ` Because this date is before Lichun, the running BaZi year is still ${Y.Y} (${BZ.STEMS[Y.yr.s][0]}${BZ.BRANCHES[Y.yr.b][0]} ${BZ.STEMS[Y.yr.s][2]} ${BZ.BRANCHES[Y.yr.b][2]}) until ${Y.gy} (${BZ.STEMS[Y.nextYr.s][0]}${BZ.BRANCHES[Y.nextYr.b][0]} ${BZ.STEMS[Y.nextYr.s][2]} ${BZ.BRANCHES[Y.nextYr.b][2]}) begins.`;
      }
    } else if (now < Y.calCny.bjStart) {
      turnMsg += ` This date sits between the two: the BaZi year has already turned to ${Y.Y} (${BZ.STEMS[Y.yr.s][0]}${BZ.BRANCHES[Y.yr.b][0]} ${BZ.STEMS[Y.yr.s][2]} ${BZ.BRANCHES[Y.yr.b][2]}) even though the lunar festival has not yet arrived.`;
    }
  }
  return `<p class="note" role="note">${turnMsg}</p>`;
}

function bzyRelTable(pairs, targetTitle) {
  if (!pairs.length) return `<p class="small muted">No direct stem or branch interactions with ${esc(targetTitle)}.</p>`;
  const rows = [];
  for (const x of pairs) {
    const nCol = `<strong>${esc(x.natalLabel)}</strong><br><span class="tiny">${BZ.STEMS[x.natal.s][0]}${BZ.BRANCHES[x.natal.b][0]} ${BZ.STEMS[x.natal.s][1]} ${BZ.BRANCHES[x.natal.b][1]}</span>`;
    const tCol = `${BZ.STEMS[x.target.s][0]}${BZ.BRANCHES[x.target.b][0]} ${BZ.STEMS[x.target.s][1]} ${BZ.BRANCHES[x.target.b][1]}`;
    if (x.stemRel) {
      const note = x.stemRel.element ? `Combines toward ${x.stemRel.element}.` : 'Direct opposition between heavenly stems.';
      rows.push([nCol, tCol, `<span class="bzy-pills">${bzyPill(x.stemRel.label, x.stemRel.tone)} <span class="tiny muted">${x.stemRel.hanzi}</span></span>`, esc(note)]);
    }
    for (const r of x.branchRels) {
      rows.push([nCol, tCol, `<span class="bzy-pills">${bzyPill(r.label, r.tone)} <span class="tiny muted">${r.hanzi}</span></span>`, esc(bzyBranchNote(r))]);
    }
  }
  return bzyTable(['Your pillar', 'Active pillar', 'Relation', 'Notes'], rows);
}

function baziYearPane() {
  const B = baziData(), now = S.date || new Date();
  const Y = BZ.yearInfo(E.A, XC.lunarDate, now);
  const dm = B.dy.s;
  const natalList = bzyPillarList(B);
  const dayEmpty = BZ.emptyBranches(B.dy);
  const yearEmpty = BZ.emptyBranches(B.yr);
  const yrStartTxt = fdate(Y.start, 'Asia/Shanghai'), yrEndTxt = fdate(Y.end, 'Asia/Shanghai');
  const moStartTxt = fdate(Y.curMonth.start, 'Asia/Shanghai'), moEndTxt = fdate(Y.curMonth.end, 'Asia/Shanghai');

  // Box 1: Overview, year-turn note, active Year/Month cards, Tai Sui warning
  let lead = `<p class="lead">For <strong>${esc(fdate(now, 'Asia/Shanghai'))}</strong> (Beijing time), the running BaZi year is <strong>${Y.Y} ${BZ.STEMS[Y.yr.s][0]}${BZ.BRANCHES[Y.yr.b][0]} (${BZ.STEMS[Y.yr.s][2]} ${BZ.BRANCHES[Y.yr.b][2]})</strong> and the solar month is <strong>${Y.curMonth.jie} · ${BZ.STEMS[Y.curMonth.p.s][0]}${BZ.BRANCHES[Y.curMonth.p.b][0]} (${BZ.STEMS[Y.curMonth.p.s][2]} ${BZ.BRANCHES[Y.curMonth.p.b][2]})</strong>.</p>`;

  const turnNote = bzyTurnNote(Y, now);

  const cards = `<div class="bzy-grid">` +
    bzyPillarCard(`Running year · ${Y.Y}`, `${yrStartTxt} to ${yrEndTxt}`, Y.yr, dm, dayEmpty) +
    bzyPillarCard(`Solar month · ${Y.curMonth.jie}`, `${moStartTxt} to ${moEndTxt}`, Y.curMonth.p, dm, dayEmpty) +
    `</div>`;

  // Tai Sui warning block
  const ts = BZ.taiSuiReport(natalList, Y.yr.b);
  let tsHTML = '';
  const yh = ts.yearHit;
  if (yh && yh.offended) {
    const tags = yh.offenses.map(o => `${bzyPill(o.name, o.tone)} <span class="tiny muted">${o.hanzi}</span>`).join(' ');
    tsHTML = `<div class="bzy-warn" role="note"><div><strong>Tai Sui warning (birth year ${BZ.BRANCHES[yh.p.b][0]} ${BZ.BRANCHES[yh.p.b][2]}):</strong></div><div class="bzy-pills" style="margin-top:4px">${tags}</div><p class="small" style="margin:6px 0 0">${yh.offenses.map(o => esc(o.desc)).join(' ')}</p>`;
    if (ts.otherHits.length) {
      tsHTML += `<p class="tiny" style="margin:6px 0 0">Other natal pillars touching Tai Sui: ${ts.otherHits.map(x => `<strong>${esc(x.label)}</strong> (${BZ.BRANCHES[x.p.b][0]} ${BZ.BRANCHES[x.p.b][1]}: ${x.offenses.map(o => `${esc(o.name)}`).join(', ')})`).join('; ')}.</p>`;
    }
    tsHTML += `</div>`;
  } else {
    const harmTxt = yh && yh.harmonies.length ? ` Your birth year ${BZ.BRANCHES[yh.p.b][0]} ${BZ.BRANCHES[yh.p.b][2]} instead forms a ${yh.harmonies.map(r => `${r.label} (${r.hanzi})`).join(' and ')} with ${Y.Y}.` : '';
    tsHTML = `<p class="small"><strong>Tai Sui (Grand Duke):</strong> your birth year branch (${BZ.BRANCHES[yh.p.b][0]} ${BZ.BRANCHES[yh.p.b][2]}) does not offend ${Y.Y} Tai Sui (${BZ.BRANCHES[Y.yr.b][0]} ${BZ.BRANCHES[Y.yr.b][2]}).${esc(harmTxt)}</p>`;
    if (ts.otherHits.length) {
      tsHTML += `<div class="bzy-warn" role="note"><p class="small" style="margin:0"><strong>Secondary Tai Sui contacts:</strong> ${ts.otherHits.map(x => `<strong>${esc(x.label)}</strong> (${BZ.BRANCHES[x.p.b][0]} ${BZ.BRANCHES[x.p.b][1]}: ${x.offenses.map(o => `${bzyPill(o.name, o.tone)} <span class="tiny muted">${o.hanzi}</span>`).join(' ')})`).join(' · ')}</p></div>`;
    }
  }
  const untimed = tu() ? v5Need('Without a birth time, the hour pillar is left out, so interactions involving your hour pillar are not shown.') : '';
  const box1 = box('The year and your pillars', lead + turnNote + cards + tsHTML + untimed + `<p class="tiny muted">Active year and month follow the date set in the Date control.</p>`);

  // Box 2: Natal four pillars with Ten Gods, hidden stems & Kong Wang empty branches
  const emptyStatus = b => {
    const notes = [];
    if (dayEmpty.includes(b)) notes.push(bzyPill('Empty', 's'));
    if (dayEmpty.includes(b) && Y.yr.b === b) notes.push(bzyPill('filled by year', 'm'));
    else if (dayEmpty.includes(b) && (b + 6) % 12 === Y.yr.b) notes.push(bzyPill('clashed by year', 'vs'));
    if (dayEmpty.includes(b) && Y.curMonth.p.b === b) notes.push(bzyPill('filled by month', 'm'));
    else if (dayEmpty.includes(b) && (b + 6) % 12 === Y.curMonth.p.b) notes.push(bzyPill('clashed by month', 'vs'));
    return notes.length ? `<span class="bzy-pills">${notes.join('')}</span>` : '<span class="tiny muted">—</span>';
  };
  const natalRows = natalList.map(({ label, p }) => {
    const stemCell = `${bzyStemTxt(p.s)}<br>${label === 'Day' ? '<strong>Day Master</strong> <span class="tiny muted">日主</span>' : bzyGodLine(dm, p.s)}`;
    const brCell = `${bzyBranchTxt(p.b)}<br><span class="tiny muted">Hidden:</span><br>${bzyHiddenHTML(dm, p.b)}`;
    return [`<strong>${esc(label)}</strong>`, stemCell, brCell, emptyStatus(p.b)];
  });
  const emptyPairTxt = arr => arr.map(b => `${BZ.BRANCHES[b][0]} ${BZ.BRANCHES[b][1]} (${BZ.BRANCHES[b][2]})`).join(' & ');
  let kwSummary = `<p class="small"><strong>Empty branches (Kong Wang 空亡) from your Day pillar:</strong> ${esc(emptyPairTxt(dayEmpty))}.`;
  if (yearEmpty[0] !== dayEmpty[0] || yearEmpty[1] !== dayEmpty[1]) {
    kwSummary += ` <span class="muted">(From your Year pillar: ${esc(emptyPairTxt(yearEmpty))}.)</span>`;
  }
  const activeEmpty = [];
  if (dayEmpty.includes(Y.yr.b)) activeEmpty.push(`the running year branch (${BZ.BRANCHES[Y.yr.b][1]})`);
  if (dayEmpty.includes(Y.curMonth.p.b)) activeEmpty.push(`the current month branch (${BZ.BRANCHES[Y.curMonth.p.b][1]})`);
  if (activeEmpty.length) kwSummary += ` Notice that ${esc(andList(activeEmpty))} ${activeEmpty.length > 1 ? 'fall' : 'falls'} in your Day emptiness.`;
  kwSummary += `</p>`;
  const box2 = box('Your four pillars: Ten Gods, hidden stems and empty branches', bzyTable(['Pillar', 'Stem & Ten God', 'Branch & hidden stems', 'Empty'], natalRows) + kwSummary);

  // Box 3: Harmonies, clashes, harms and punishments
  const yearPairs = BZ.comparePillars(natalList, [{ label: `Year ${Y.Y}`, p: Y.yr }]);
  const moPairs = BZ.comparePillars(natalList, [{ label: Y.curMonth.jie, p: Y.curMonth.p }]);
  const box3 = box('Harmonies, clashes, harms and punishments',
    `<h4>With the running year (${Y.Y} ${BZ.STEMS[Y.yr.s][0]}${BZ.BRANCHES[Y.yr.b][0]})</h4>` +
    bzyRelTable(yearPairs, `${Y.Y}`) +
    `<h4>With the current solar month (${Y.curMonth.jie} ${BZ.STEMS[Y.curMonth.p.s][0]}${BZ.BRANCHES[Y.curMonth.p.b][0]})</h4>` +
    bzyRelTable(moPairs, `${Y.curMonth.jie} month`)
  );

  // Box 4: Alliance & three-punishment completion dates + Method and sources
  const alliances = BZ.allianceCompletions(natalList, Y);
  const statusLabel = a => {
    if (a.status === 'natal') return 'Already whole in birth chart';
    if (a.status === 'year') return `Completed by year ${Y.Y} (${BZ.BRANCHES[Y.yr.b][0]} ${BZ.BRANCHES[Y.yr.b][1]})`;
    if (a.status === 'month-natal') return `Natal pair + ${a.month.jie} month (${BZ.BRANCHES[a.month.p.b][0]} ${BZ.BRANCHES[a.month.p.b][1]})`;
    return `Natal + ${Y.Y} year + ${a.month.jie} month (${BZ.BRANCHES[a.month.p.b][0]} ${BZ.BRANCHES[a.month.p.b][1]})`;
  };
  const aRows = alliances.map((a, idx) => {
    const brs = a.triad.map((b, i) => `<span style="white-space:nowrap">${BZ.BRANCHES[b][0]} ${BZ.BRANCHES[b][1]}${i < a.triad.length - 1 ? ' ·' : ''}</span>`).join(' ');
    const cat = a.category === 'harmony3' ? 'Three Harmony' : a.category === 'meeting3' ? 'Seasonal Meeting' : 'Full Three Punishment';
    let dates = 'All year (birth chart)';
    if (a.status === 'year') dates = `${esc(yrStartTxt)} to ${esc(yrEndTxt)}`;
    else if (a.month) {
      dates = `${esc(fdate(a.start, 'Asia/Shanghai'))} to ${esc(fdate(a.end, 'Asia/Shanghai'))}`;
      if (!S.redact) dates += `<br>${dayBtn(a.start.getTime() + 36e5, 'Asia/Shanghai', 'bzy-' + idx)}`;
    }
    const cls = a.activeNow && a.month ? NOW_ROW : '';
    return [[`<span class="bzy-pills">${bzyPill(cat, a.tone)}</span><br><strong>${esc(a.name)}</strong><br><span class="tiny muted">${a.hanzi}</span>`, brs, esc(statusLabel(a)), dates], cls];
  });
  const aHTML = alliances.length
    ? `<p class="small">Full three-branch harmonies, seasonal meetings and three-branch punishments that are whole in your birth chart or complete during ${Y.Y}. Highlighted rows are active on the chosen date.</p>` + bzyTable(['Pattern', 'Branches', 'How it completes', 'Dates (Beijing time)'], aRows)
    : `<p class="small muted">No full three-branch alliance or three-branch punishment completes during BaZi year ${Y.Y}.</p>`;

  const method = GUESS_S('baziyear',
    'The BaZi year changes at Lichun (Start of Spring, Sun at 315° apparent longitude, around 4 February), not at the lunar New Year festival. Solar months open at the twelve Jie terms (315°, 345°, 15° and so on), using Beijing time (UTC+8) for the printed dates. ¶Ten Gods and hidden stems¶Each stem is read against your Day Master by Five-Element relation and polarity (same or opposite), following Zi Ping Zhen Quan. Hidden stems use the standard San Ming Tong Hui table, with the main qi shown bold. ¶Branch interactions¶Six Harmonies, Half-/Arched Alliances, Six Clashes, Six Harms, Punishments (Uncivil Zi–Mao, Ingratitude Yin–Si–Shen, Bullying Chou–Xu–Wei, and self-punishments Chen/Wu/You/Hai) and Six Destructions follow San Ming Tong Hui Vol. 2. ¶Empty branches and Tai Sui¶Kong Wang marks the two branches missing from the Day pillar\'s ten-day cycle (Xun). Tai Sui checks Zhi (same), Chong (opposite), Xing (punishment), Hai (harm) and Po (destruction) against the running year branch. Reading combinations or clashes as good or ill depends on the wider chart.');

  return box1 + box2 + box3 + box('Alliances and completion dates', aHTML + method);
}

WS_SUBS.push(['baziyear', 'The year and your pillars']); WS_PANE.baziyear = baziYearPane;
