// ---------- TASK-130: Pillars together (BaZi year & cross-chart pillars for 2+ people, Advanced) ----------
// Reuse bzyTable directly; .bzy-stack is container-responsive for narrow desktop panes and phones
const bztTable = bzyTable;

const bztPillarShort = p => {
  const S = BZ.STEMS[p.s], B = BZ.BRANCHES[p.b];
  return `<span style="color:${BZ_COL[S[2]]}">${S[0]}</span><span style="color:${BZ_COL[B[3]]}">${B[0]}</span> ${S[1]} ${B[1]}`;
};

function bztActiveCard(title, sub, p) {
  const S = BZ.STEMS[p.s], B = BZ.BRANCHES[p.b];
  return `<div class="bzy-card">` +
    `<div class="tiny muted">${esc(title)}</div>` +
    `<div class="bzh" style="margin:2px 0"><span style="color:${BZ_COL[S[2]]}">${S[0]}</span><span style="color:${BZ_COL[B[3]]}">${B[0]}</span></div>` +
    `<div class="small"><strong>${S[1]} ${B[1]}</strong> · ${S[2]} ${B[2]}</div>` +
    `<div class="tiny muted">${esc(sub)}</div>` +
    `<div class="tiny" style="margin-top:4px">${NAYIN[p.nayin][0]} ${esc(NAYIN[p.nayin][1])}</div>` +
    `<div class="tiny muted" style="margin-top:4px">Hidden: ${BZ.HIDDEN[p.b].map(s => `<span style="color:${BZ_COL[BZ.STEMS[s][2]]}">${BZ.STEMS[s][0]}</span> ${BZ.STEMS[s][1]}`).join(', ')}</div>` +
    `</div>`;
}

function bztRelPills(rels, emptyTxt = 'No direct link') {
  if (!rels.length) return `<span class="tiny muted">${esc(emptyTxt)}</span>`;
  return `<span class="bzy-pills">${rels.map(r => `${bzyPill(r.label, r.tone)} <span class="tiny muted">${r.hanzi}</span>`).join(' ')}</span>`;
}

function bztEmptyCrossLines(A, B, cmp) {
  const lines = [];
  for (const h of cmp.emptyCross.aEmptyHitByB) {
    const br = BZ.BRANCHES[h.branch];
    const act = h.kind === 'fill' ? 'fills' : 'clashes';
    lines.push(`${esc(B.name)}'s ${esc(h.targetLabel)} (${bztPillarShort(h.target)}) ${act} ${esc(A.name)}'s Day emptiness (${br[0]} ${br[1]}).`);
  }
  for (const h of cmp.emptyCross.bEmptyHitByA) {
    const br = BZ.BRANCHES[h.branch];
    const act = h.kind === 'fill' ? 'fills' : 'clashes';
    lines.push(`${esc(A.name)}'s ${esc(h.targetLabel)} (${bztPillarShort(h.target)}) ${act} ${esc(B.name)}'s Day emptiness (${br[0]} ${br[1]}).`);
  }
  return lines;
}

function bztPairHighlights(A, B, cmp) {
  const dm = cmp.dm;
  const dmStem = dm.stemRel
    ? `<span class="bzy-pills">${bzyPill(dm.stemRel.label, dm.stemRel.tone)} <span class="tiny muted">${dm.stemRel.hanzi}</span></span>`
    : '<span class="tiny muted">No stem combination or clash</span>';
  const dmCard = `<div class="bzy-card">` +
    `<div class="tiny muted">Day Masters</div>` +
    `<div class="small" style="margin:4px 0"><strong>${esc(A.name)}:</strong> ${bzyStemTxt(A.B.dy.s)}</div>` +
    `<div class="small" style="margin:4px 0"><strong>${esc(B.name)}:</strong> ${bzyStemTxt(B.B.dy.s)}</div>` +
    `<div style="margin:6px 0">${dmStem}</div>` +
    `<div class="tiny">${esc(A.name)} sees ${esc(B.name)} as <strong>${esc(dm.aSeesB.name)}</strong> <span class="muted">${dm.aSeesB.hanzi}</span></div>` +
    `<div class="tiny">${esc(B.name)} sees ${esc(A.name)} as <strong>${esc(dm.bSeesA.name)}</strong> <span class="muted">${dm.bSeesA.hanzi}</span></div>` +
    `</div>`;
  const emptyLines = bztEmptyCrossLines(A, B, cmp);
  const brCard = `<div class="bzy-card">` +
    `<div class="tiny muted">Day &amp; Year branches</div>` +
    `<div class="small" style="margin:4px 0"><strong>Day (spouse palace):</strong> ${bztBranchPair(A.B.dy.b, B.B.dy.b)}</div>` +
    `<div>${bztRelPills(cmp.dayBranchRels, 'No direct Day branch link')}</div>` +
    `<div class="small" style="margin:8px 0 4px"><strong>Year (zodiac):</strong> ${bztBranchPair(A.B.yr.b, B.B.yr.b)}</div>` +
    `<div>${bztRelPills(cmp.yearBranchRels, 'No direct Year branch link')}</div>` +
    (emptyLines.length ? `<div class="tiny" style="margin-top:8px;text-align:left"><strong>Empty-branch contacts:</strong><br>${emptyLines.join('<br>')}</div>` : '') +
    `</div>`;
  return `<div class="bzy-grid">${dmCard}${brCard}</div>`;
}

const bztBranchPair = (b1, b2) => {
  const B1 = BZ.BRANCHES[b1], B2 = BZ.BRANCHES[b2];
  return `<span style="color:${BZ_COL[B1[3]]}">${B1[0]}</span> ${B1[1]} × <span style="color:${BZ_COL[B2[3]]}">${B2[0]}</span> ${B2[1]}`;
};

function bztPairTable(A, B, cmp) {
  if (!cmp.pairs.length) {
    return `<p class="small muted">No direct stem or branch interactions between ${esc(A.name)} and ${esc(B.name)}.</p>`;
  }
  const rows = [];
  for (const x of cmp.pairs) {
    const aCol = `<strong>${esc(x.natalLabel)}</strong><br><span class="tiny">${bztPillarShort(x.natal)}</span>`;
    const bCol = `<strong>${esc(x.targetLabel)}</strong><br><span class="tiny">${bztPillarShort(x.target)}</span>`;
    if (x.stemRel) {
      const note = x.stemRel.element ? `Combines toward ${x.stemRel.element}.` : 'Direct opposition between heavenly stems.';
      rows.push([aCol, bCol, `<span class="bzy-pills">${bzyPill(x.stemRel.label, x.stemRel.tone)} <span class="tiny muted">${x.stemRel.hanzi}</span></span>`, esc(note)]);
    }
    for (const r of x.branchRels) {
      rows.push([aCol, bCol, `<span class="bzy-pills">${bzyPill(r.label, r.tone)} <span class="tiny muted">${r.hanzi}</span></span>`, esc(bzyBranchNote(r))]);
    }
  }
  return bztTable([`${A.name} pillar`, `${B.name} pillar`, 'Relation', 'Notes'], rows);
}

function baziTogetherPane() {
  const others = CHARTS.filter(c => CUR && c.id !== CUR.id);
  if (!others.length) {
    return box('Pillars together', `<p>Only one chart (<strong>${esc(chartName(CUR, 'Unnamed'))}</strong>) is currently stored in this browser. Add or import a second chart to compare BaZi four pillars, Day Masters, Tai Sui contacts, and joint alliances across two or more people.</p><div class="controls"><button type="button" class="chip on" data-act="new">Enter partner birth data</button><button type="button" class="chip" data-act="import">Import partner .orrery.json</button><button type="button" class="chip" data-act="paste">Paste partner JSON</button></div>`);
  }
  const recs = [CUR, partnerRec(), ...groupRecs()].filter(Boolean);
  const people = recs.map(rec => {
    const B = baziFor(rec);
    return { rec, name: chartName(rec, chartNo(rec)), B, pillars: bzyPillarList(B), dayEmpty: BZ.emptyBranches(B.dy) };
  });
  const now = S.date || new Date();
  const Y = BZ.yearInfo(E.A, XC.lunarDate, now);
  const yrStartTxt = fdate(Y.start, 'Asia/Shanghai'), yrEndTxt = fdate(Y.end, 'Asia/Shanghai');
  const moStartTxt = fdate(Y.curMonth.start, 'Asia/Shanghai'), moEndTxt = fdate(Y.curMonth.end, 'Asia/Shanghai');

  const picker = !inPlaces() && !REL_LAYERS.includes(S.layer) ? `<div class="controls partnerrow">${partnerSel(others)}${groupSel(others)}</div>` : '';
  const namesTxt = andList(people.map(x => `<strong>${esc(x.name)}</strong>`));
  const lead = `<p class="lead">For ${namesTxt} on <strong>${esc(fdate(now, 'Asia/Shanghai'))}</strong> (Beijing time), the running BaZi year is <strong>${Y.Y} ${BZ.STEMS[Y.yr.s][0]}${BZ.BRANCHES[Y.yr.b][0]} (${BZ.STEMS[Y.yr.s][2]} ${BZ.BRANCHES[Y.yr.b][2]})</strong> and the solar month is <strong>${Y.curMonth.jie} · ${BZ.STEMS[Y.curMonth.p.s][0]}${BZ.BRANCHES[Y.curMonth.p.b][0]} (${BZ.STEMS[Y.curMonth.p.s][2]} ${BZ.BRANCHES[Y.curMonth.p.b][2]})</strong>.</p>`;
  const turnNote = bzyTurnNote(Y, now);
  const cards = `<div class="bzy-grid">` +
    bztActiveCard(`Running year · ${Y.Y}`, `${yrStartTxt} to ${yrEndTxt}`, Y.yr) +
    bztActiveCard(`Solar month · ${Y.curMonth.jie}`, `${moStartTxt} to ${moEndTxt}`, Y.curMonth.p) +
    `</div>`;

  // Tai Sui group summary
  const tsReports = people.map(p => ({ p, ts: BZ.taiSuiReport(p.pillars, Y.yr.b) }));
  const yrOffenders = tsReports.filter(x => x.ts.yearHit && x.ts.yearHit.offended);
  const secOffenders = tsReports.filter(x => !(x.ts.yearHit && x.ts.yearHit.offended) && x.ts.otherHits.length);
  let tsHTML = '';
  if (yrOffenders.length) {
    tsHTML = `<div class="bzy-warn" role="note"><div><strong>Tai Sui warnings for ${Y.Y} (${BZ.BRANCHES[Y.yr.b][0]} ${BZ.BRANCHES[Y.yr.b][2]}):</strong></div>` +
      yrOffenders.map(({ p, ts }) => {
        const yh = ts.yearHit;
        const tags = yh.offenses.map(o => `${bzyPill(o.name, o.tone)} <span class="tiny muted">${o.hanzi}</span>`).join(' ');
        const extra = ts.otherHits.length ? ` <span class="tiny muted">(Also: ${ts.otherHits.map(x => `${esc(x.label)} ${x.offenses.map(o => esc(o.name)).join(', ')}`).join('; ')})</span>` : '';
        return `<div class="small" style="margin-top:4px"><strong>${esc(p.name)}</strong> (${BZ.BRANCHES[yh.p.b][0]} ${BZ.BRANCHES[yh.p.b][2]}): <span class="bzy-pills">${tags}</span>${extra}</div>`;
      }).join('') + `</div>`;
  } else {
    tsHTML = `<p class="small"><strong>Tai Sui (Grand Duke):</strong> none of the birth years offend ${Y.Y} Tai Sui (${BZ.BRANCHES[Y.yr.b][0]} ${BZ.BRANCHES[Y.yr.b][2]}).</p>`;
  }
  if (secOffenders.length) {
    tsHTML += `<div class="bzy-warn" role="note"><p class="small" style="margin:0"><strong>Secondary Tai Sui contacts:</strong> ${secOffenders.map(({ p, ts }) => `<strong>${esc(p.name)}</strong> — ${ts.otherHits.map(x => `${esc(x.label)} (${x.offenses.map(o => `${bzyPill(o.name, o.tone)} <span class="tiny muted">${o.hanzi}</span>`).join(' ')})`).join(', ')}`).join(' · ')}</p></div>`;
  }

  const untimedPeople = people.filter(p => p.B.untimed);
  const untimedNote = untimedPeople.length
    ? v5Need(`Without a birth time for ${esc(andList(untimedPeople.map(p => p.name)))}, ${untimedPeople.length > 1 ? 'their hour pillars are' : 'that hour pillar is'} left out, so interactions involving ${untimedPeople.length > 1 ? 'those hour pillars' : 'that hour pillar'} are not shown.`)
    : '';

  // Side-by-side summary table
  const summaryRows = tsReports.map(({ p, ts }) => {
    const pLines = [['Year', p.B.yr], ['Month', p.B.mo], ['Day', p.B.dy], ['Hour', p.B.hr]].map(([lab, pil]) =>
      pil ? `<span class="tiny muted">${lab}:</span> ${bztPillarShort(pil)}` : `<span class="tiny muted">${lab}: —</span>`
    ).join('<br>');
    const dmCol = `<strong>${esc(p.name)}</strong><br><span class="tiny muted">DM:</span> ${bzyStemTxt(p.B.dy.s)}`;
    const tgCol = `<span class="tiny muted">Year:</span> ${bzyGodLine(p.B.dy.s, Y.yr.s)}<br><span class="tiny muted">${esc(Y.curMonth.jie)}:</span> ${bzyGodLine(p.B.dy.s, Y.curMonth.p.s)}`;
    const badges = [];
    if (ts.yearHit && ts.yearHit.offended) {
      for (const o of ts.yearHit.offenses) badges.push(bzyPill(o.name, o.tone));
    } else if (ts.yearHit && ts.yearHit.harmonies.length) {
      for (const r of ts.yearHit.harmonies) badges.push(bzyPill(`Year ${r.label}`, r.tone));
    } else {
      badges.push(`<span class="tiny muted">No Tai Sui offense</span>`);
    }
    if (p.dayEmpty.includes(Y.yr.b)) badges.push(bzyPill('Year fills empty', 'm'));
    else if (p.dayEmpty.some(eb => (eb + 6) % 12 === Y.yr.b)) badges.push(bzyPill('Year clashes empty', 'vs'));
    if (p.dayEmpty.includes(Y.curMonth.p.b)) badges.push(bzyPill('Month fills empty', 'm'));
    else if (p.dayEmpty.some(eb => (eb + 6) % 12 === Y.curMonth.p.b)) badges.push(bzyPill('Month clashes empty', 'vs'));
    return [dmCol, pLines, tgCol, `<span class="bzy-pills">${badges.join('')}</span>`];
  });
  const box1 = box('Pillars together', picker + lead + turnNote + cards + tsHTML + untimedNote + bztTable(['Person', 'Four pillars', 'Year & month Ten Gods', 'Tai Sui & empty'], summaryRows) + `<p class="tiny muted">Active year and month follow the date set in the Date control.</p>`);

  // Box 2: Each person's year and month contacts (folded per person, first open)
  const activeTargets = [{ label: `Year ${Y.Y}`, p: Y.yr }, { label: Y.curMonth.jie, p: Y.curMonth.p }];
  let totalContacts = 0;
  const personSections = people.map((p, idx) => {
    const pairs = BZ.comparePillars(p.pillars, activeTargets);
    const rows = [];
    for (const x of pairs) {
      const nCol = `<strong>${esc(x.natalLabel)}</strong><br><span class="tiny">${bztPillarShort(x.natal)}</span>`;
      const tCol = `${esc(x.targetLabel)}<br><span class="tiny">${bztPillarShort(x.target)}</span>`;
      if (x.stemRel) {
        const note = x.stemRel.element ? `Combines toward ${x.stemRel.element}.` : 'Direct opposition between heavenly stems.';
        rows.push([nCol, tCol, `<span class="bzy-pills">${bzyPill(x.stemRel.label, x.stemRel.tone)} <span class="tiny muted">${x.stemRel.hanzi}</span></span><br><span class="tiny">${esc(note)}</span>`]);
      }
      for (const r of x.branchRels) {
        rows.push([nCol, tCol, `<span class="bzy-pills">${bzyPill(r.label, r.tone)} <span class="tiny muted">${r.hanzi}</span></span><br><span class="tiny">${esc(bzyBranchNote(r))}</span>`]);
      }
    }
    totalContacts += rows.length;
    const body = rows.length
      ? bztTable(['Natal pillar', 'Active pillar', 'Relation & notes'], rows)
      : `<p class="small muted">No direct stem or branch interactions with ${Y.Y} or ${esc(Y.curMonth.jie)}.</p>`;
    return `<details class="bzt-person"${idx === 0 ? ' open' : ''}><summary><span>${esc(p.name)}</span><span class="tiny muted">${rows.length} ${rows.length === 1 ? 'contact' : 'contacts'}</span></summary>${body}</details>`;
  });
  const box2 = box("Each person's year and month contacts",
    totalContacts
      ? personSections.join('')
      : `<p class="small muted">No direct stem or branch interactions between these charts and ${Y.Y} or ${esc(Y.curMonth.jie)}.</p>`
  );

  // Box 3: Pairwise cross-chart comparison
  const toChart = p => ({ name: p.name, pillars: p.pillars, dy: p.B.dy, yr: p.B.yr });
  const pairItems = [];
  for (let i = 0; i < people.length; i++) {
    for (let j = i + 1; j < people.length; j++) {
      pairItems.push({ A: people[i], B: people[j], cmp: BZ.compareCharts(toChart(people[i]), toChart(people[j])) });
    }
  }
  let box3Body = '';
  if (pairItems.length === 1) {
    const { A, B, cmp } = pairItems[0];
    box3Body = bztPairHighlights(A, B, cmp) + bztPairTable(A, B, cmp);
  } else {
    const ovRows = pairItems.map(({ A, B, cmp }) => {
      const dmPart = cmp.dm.stemRel
        ? `<span class="bzy-pills">${bzyPill(cmp.dm.stemRel.label, cmp.dm.stemRel.tone)}</span><br><span class="tiny">${esc(cmp.dm.aSeesB.name)} / ${esc(cmp.dm.bSeesA.name)}</span>`
        : `<span class="tiny">${esc(cmp.dm.aSeesB.name)} / ${esc(cmp.dm.bSeesA.name)}</span>`;
      const brParts = [];
      if (cmp.dayBranchRels.length) brParts.push(`<span class="tiny muted">Day:</span> ${bztRelPills(cmp.dayBranchRels)}`);
      if (cmp.yearBranchRels.length) brParts.push(`<span class="tiny muted">Year:</span> ${bztRelPills(cmp.yearBranchRels)}`);
      const linkCount = cmp.pairs.reduce((s, x) => s + (x.stemRel ? 1 : 0) + x.branchRels.length, 0);
      return [`<strong>${esc(A.name)} × ${esc(B.name)}</strong>`, dmPart, brParts.length ? brParts.join('<br>') : '<span class="tiny muted">—</span>', `${linkCount} ${linkCount === 1 ? 'link' : 'links'}`];
    });
    const details = pairItems.map(({ A, B, cmp }, idx) => {
      const linkCount = cmp.pairs.reduce((s, x) => s + (x.stemRel ? 1 : 0) + x.branchRels.length, 0);
      return `<details class="bzt-pair"${idx === 0 ? ' open' : ''}><summary><span>${esc(A.name)} × ${esc(B.name)}</span><span class="tiny muted">${linkCount} ${linkCount === 1 ? 'link' : 'links'}</span></summary>${bztPairHighlights(A, B, cmp)}${bztPairTable(A, B, cmp)}</details>`;
    }).join('');
    box3Body = bztTable(['Pair', 'Day Masters', 'Day & Year branches', 'Links'], ovRows) + details;
  }
  const box3 = box('Between your charts: Day Masters, palaces and pillar links', box3Body);

  // Box 4: Joint alliances and completion dates
  const alliances = BZ.jointAlliances(people.map(p => ({ name: p.name, pillars: p.pillars })), Y);
  const holderTxt = a => a.holders.map(h => {
    const B = BZ.BRANCHES[h.b];
    const who = h.entries.map(e => `${esc(e.name)} (${esc(e.labels.join('/'))})`).join(', ');
    return `<span style="white-space:nowrap"><strong>${B[0]} ${B[1]}</strong></span>: ${who}`;
  }).join('<br>');
  const statusTxt = a => {
    if (a.status === 'joint-natal') return 'Formed across the charts';
    if (a.status === 'year') return `Completed by year ${Y.Y} (${BZ.BRANCHES[Y.yr.b][0]} ${BZ.BRANCHES[Y.yr.b][1]})`;
    return `Charts + ${a.month.jie} month (${BZ.BRANCHES[a.month.p.b][0]} ${BZ.BRANCHES[a.month.p.b][1]})`;
  };
  const aRows = alliances.map((a, idx) => {
    const cat = a.category === 'harmony3' ? 'Three Harmony' : a.category === 'meeting3' ? 'Seasonal Meeting' : 'Full Three Punishment';
    let dates = 'All year (birth charts)';
    if (a.status === 'year') dates = `${esc(yrStartTxt)} to ${esc(yrEndTxt)}`;
    else if (a.month) {
      dates = `${esc(fdate(a.start, 'Asia/Shanghai'))} to ${esc(fdate(a.end, 'Asia/Shanghai'))}`;
      if (!S.redact) dates += `<br>${dayBtn(a.start.getTime() + 36e5, 'Asia/Shanghai', 'bzt-' + idx)}`;
    }
    const cls = a.activeNow && a.month ? NOW_ROW : '';
    return [[`<span class="bzy-pills">${bzyPill(cat, a.tone)}</span><br><strong>${esc(a.name)}</strong><br><span class="tiny muted">${a.hanzi}</span>`, holderTxt(a), esc(statusTxt(a)), dates], cls];
  });
  const aHTML = alliances.length
    ? `<p class="small">Full three-branch harmonies, seasonal meetings and three-branch punishments formed only by combining two or more of these charts (with the running year or a solar month completing any missing branch). Highlighted rows are active on the chosen date.</p>` + bztTable(['Pattern', 'Branches & holders', 'How it completes', 'Dates (Beijing time)'], aRows)
    : `<p class="small muted">No joint three-branch alliance or three-branch punishment completes across these charts during BaZi year ${Y.Y}.</p>`;

  const method = GUESS_S('bazitogether',
    'Each chart uses the same BaZi pillar settings (solar or clock hour, Zi hour split or midnight) as the single-chart BaZi panel, and the active year and solar month change at Lichun (315° apparent solar longitude) and the twelve Jie terms in Beijing time (UTC+8). ¶Classical basis¶Day Master Ten Gods, stem combinations/clashes, Six Harmonies, Half-/Arched Alliances, Six Clashes, Six Harms, Punishments, Six Destructions, Kong Wang empty branches and Tai Sui follow Yuan Hai Zi Ping, Zi Ping Zhen Quan and San Ming Tong Hui vol. 2. ¶Group extension¶Classical He Hun compares two charts; extending pairwise links and joint three-branch completions to groups of three or more people is this tool\'s own interpretation.');

  return box1 + box2 + box3 + box('Joint alliances and completion dates', aHTML + method);
}

WS_SUBS.push(['bazitogether', 'Pillars together']); WS_PANE.bazitogether = baziTogetherPane;
