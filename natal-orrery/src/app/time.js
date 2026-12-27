// ---------- time helpers (pure: no page state, so check/tz.js loads this file on its own, with the OLD_ZONES table) ----------
// The time zone data in browsers leaves out much of the history before 1970: Stockholm has Berlin's. OLD_ZONES (src/data/old-zones.json,
// written by build-old-zones.py) holds the lost offsets. This gives the offset in seconds, or null where the browser is right.
let OLD_NAMES = null; // the names in lower case, because browsers take a zone name in any case
function oldOffset(ms, tz) {
  OLD_NAMES = OLD_NAMES || new Map(Object.entries(OLD_ZONES.zones).map(([name, i]) => [name.toLowerCase(), i]));
  const row = OLD_ZONES.old[OLD_NAMES.get(String(tz).toLowerCase())], t = ms / 1000;
  if (!row || t >= row[0]) return null;
  let off = row[1]; for (let i = 2; i < row.length && row[i] <= t; i += 2) off = row[i + 1];
  return off;
}
// The moment and zone to hand to Intl so that it shows the right local clock. Everything that shows a time in a zone goes through this.
function inZone(date, tz) { const off = oldOffset(+date, tz); return off == null ? [date, tz] : [new Date(+date + off * 1000), 'UTC']; }
function parts(date, tz) { const [d, timeZone] = inZone(date, tz), f = new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }); const o = {}; for (const p of f.formatToParts(d)) o[p.type] = p.value; return o; }
// seconds east of Greenwich
function offsetAt(date, tz) { const t = Math.floor(+date / 1000) * 1000, p = parts(new Date(t), tz); return (Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - t) / 1000; }
// "UTC", "UTC+2", "UTC-3:30", "UTC+1:19:32"
function offsetText(date, tz) {
  const off = offsetAt(date, tz), a = Math.abs(off), two = n => String(n).padStart(2, '0'), m = Math.floor(a % 3600 / 60), s = a % 60;
  return 'UTC' + (off ? (off < 0 ? '-' : '+') + Math.floor(a / 3600) + (m || s ? ':' + two(m) : '') + (s ? ':' + two(s) : '') : '');
}
// A repeated clock time (fall-back) resolves to its FIRST occurrence: every UTC offset in force within a day either side is tried, and the earliest instant whose wall clock reads the asked time wins. A skipped time (spring-forward) has no such instant and keeps the old iteration's answer.
function zonedToUtc(y, mo, d, h, mi, tz, sec = 0) {
  const w = Date.UTC(y, mo - 1, d, h, mi, sec), off = t => offsetAt(t, tz) * 1000;
  const hit = [off(w - 864e5), off(w), off(w + 864e5)].map(o => w - o).filter(t => off(t) === w - t).sort((a, b) => a - b);
  if (hit.length) return new Date(hit[0]);
  let g = w; for (let i = 0; i < 3; i++) g += w - (g + off(g)); return new Date(g);
}
function localInput(date, tz, withSec) { const p = parts(date, tz); return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}${withSec ? ':' + p.second : ''}`; }
