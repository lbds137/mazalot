// ---------- time helpers (pure: no page state, so check/tz.js loads this file on its own) ----------
function parts(date, tz) { const f = new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }); const o = {}; for (const p of f.formatToParts(date)) o[p.type] = p.value; return o; }
// A repeated clock time (fall-back) resolves to its FIRST occurrence: every UTC offset in force within a day either side is tried, and the earliest instant whose wall clock reads the asked time wins. A skipped time (spring-forward) has no such instant and keeps the old iteration's answer.
function zonedToUtc(y, mo, d, h, mi, tz, sec = 0) {
  const w = Date.UTC(y, mo - 1, d, h, mi, sec);
  const off = t => { const p = parts(new Date(t), tz); return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - t; };
  const hit = [off(w - 864e5), off(w), off(w + 864e5)].map(o => w - o).filter(t => off(t) === w - t).sort((a, b) => a - b);
  if (hit.length) return new Date(hit[0]);
  let g = w; for (let i = 0; i < 3; i++) g += w - (g + off(g)); return new Date(g);
}
function localInput(date, tz, withSec) { const p = parts(date, tz); return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}${withSec ? ':' + p.second : ''}`; }
